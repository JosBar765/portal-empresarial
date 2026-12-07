// src/modules/pantallas/services/ajustesService.js
// Ajustes generales, contexto de quien entra y accesos por persona.
const ajustesRepository = require('../repositories/ajustesRepository');
const personaRepository = require('../repositories/personaRepository');
const pantallaRepository = require('../repositories/pantallaRepository');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero } = require('../../../core/utils/validar');
const reglas = require('./reglas');
const imagenService = require('./imagenService');
const { obtenerActor } = require('./actorService');
const { NIVEL_CUMPLE, TEXTOS } = require('../constantes');

const LISTAS = { talleres: [], grupos: [], ubicaciones: { grupos: [], sueltas: [] }, categorias: [] };

async function leer() {
  const guardados = await ajustesRepository.leer();
  const ajustes = { empresa: guardados.empresa || '', logo: guardados.logo || '' };
  for (const [clave, vacio] of Object.entries(LISTAS)) {
    try { ajustes[clave] = JSON.parse(guardados[clave]); } catch { ajustes[clave] = vacio; }
  }
  return ajustes;
}

async function guardar(cuerpo) {
  const antes = await leer();
  const cambios = reglas.normalizarAjustes(cuerpo);
  await ajustesRepository.guardar(Object.entries(cambios).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  if ('logo' in cambios) await imagenService.limpiar({ logo: antes.logo }, { logo: cambios.logo });
  return leer();
}

async function contexto(usuario) {
  const actor = await obtenerActor(usuario);
  return {
    usuario: {
      id: actor.id, nombre: actor.nombre, es_admin: actor.esAdmin, puede_editar: actor.puedeEditar,
      permiso_cumple: actor.permisoCumple, pantallas: actor.pantallas
    },
    ajustes: await leer()
  };
}

async function listarAccesos() {
  const [usuarios, cumples, asignaciones] = await Promise.all([
    personaRepository.listarConAcceso(), personaRepository.todosLosPermisosCumple(), personaRepository.todasLasAsignaciones()
  ]);
  const cumpleDe = new Map(cumples.map(c => [c.usuario_id, c.permiso_cumple]));
  return usuarios.map(u => ({
    ...u,
    permiso_cumple: u.es_admin ? 'completo' : (cumpleDe.get(u.id) || 'ninguno'),
    pantallas: u.es_admin ? [] : asignaciones.filter(a => a.usuario_id === u.id).map(a => a.pantalla_id)
  }));
}

async function guardarAcceso(usuarioId, cuerpo = {}) {
  const persona = await personaRepository.obtenerConAcceso(usuarioId);
  if (!persona) throw new ErrorDeNegocio(TEXTOS.usuarioSinModulo, 404);
  if (persona.es_admin) throw new ErrorDeNegocio(TEXTOS.usuarioAdmin, 400);
  const existentes = new Set(await pantallaRepository.ids());
  const pantallas = [...new Set((Array.isArray(cuerpo.pantallas) ? cuerpo.pantallas : []).map(aEntero).filter(p => existentes.has(p)))];
  const permiso = Object.hasOwn(NIVEL_CUMPLE, cuerpo.permiso_cumple) ? cuerpo.permiso_cumple : 'agregar';
  await personaRepository.guardar(usuarioId, permiso, pantallas);
  return { ok: true };
}

module.exports = { leer, guardar, contexto, listarAccesos, guardarAcceso };
