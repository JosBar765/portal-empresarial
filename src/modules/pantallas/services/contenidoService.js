// src/modules/pantallas/services/contenidoService.js
const contenidoRepository = require('../repositories/contenidoRepository');
const pantallaRepository = require('../repositories/pantallaRepository');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const reglas = require('./reglas');
const imagenService = require('./imagenService');
const { obtenerActor } = require('./actorService');
const { LARGOS, TEXTOS } = require('../constantes');

const conEdicion = (actor, c) => ({ ...c, editable: reglas.puedeModificar(actor, c) });
const autorDe = (actor) => Array.from(actor.nombre || '').slice(0, LARGOS.AUTOR).join('') || null;

async function buscar(actor, id, paraModificar) {
  const c = await contenidoRepository.obtener(id);
  if (!c) throw new ErrorDeNegocio(TEXTOS.contenidoNoExiste, 404);
  if (!reglas.puedeVer(actor, c)) throw new ErrorDeNegocio(TEXTOS.sinAccesoContenido, 403);
  if (paraModificar) {
    reglas.exigirEdicion(actor);
    if (!reglas.puedeModificar(actor, c)) throw new ErrorDeNegocio(TEXTOS.contenidoAjeno, 403);
  }
  return c;
}

// Limpia lo que llegó, revisa los destinos pedidos y descarta pantallas que ya no existen.
async function preparar(actor, cuerpo) {
  const c = reglas.normalizarContenido(cuerpo);
  reglas.validarDestinos(actor, c);
  const existentes = new Set(await pantallaRepository.ids());
  return { ...c, pantallas: c.pantallas.filter(p => existentes.has(p)), autor: autorDe(actor) };
}

const leer = async (actor, id) => conEdicion(actor, await contenidoRepository.obtener(id));

async function listar(usuario) {
  const actor = await obtenerActor(usuario);
  const todos = await contenidoRepository.listar();
  return todos.filter(c => reglas.puedeVer(actor, c)).map(c => conEdicion(actor, c));
}

async function obtener(usuario, id) {
  const actor = await obtenerActor(usuario);
  return conEdicion(actor, await buscar(actor, id, false));
}

async function crear(usuario, cuerpo) {
  const actor = await obtenerActor(usuario);
  reglas.exigirEdicion(actor);
  const id = await contenidoRepository.crear(await preparar(actor, cuerpo), actor.id);
  return leer(actor, id);
}

async function actualizar(usuario, id, cuerpo) {
  const actor = await obtenerActor(usuario);
  const antes = await buscar(actor, id, true);
  const c = await preparar(actor, cuerpo);
  await contenidoRepository.actualizar(id, c);
  await imagenService.limpiar(antes.datos, c.datos);
  return leer(actor, id);
}

// La copia nace apagada y solo en las pantallas de quien la hace.
async function duplicar(usuario, id) {
  const actor = await obtenerActor(usuario);
  reglas.exigirEdicion(actor);
  const original = await buscar(actor, id, false);
  const copia = reglas.normalizarContenido({
    ...original,
    titulo: `${original.titulo} (copia)`,
    activo: false,
    todas: actor.esAdmin && original.todas,
    pantallas: actor.esAdmin ? original.pantallas : original.pantallas.filter(p => actor.pantallas.includes(p))
  });
  const nuevoId = await contenidoRepository.crear({ ...copia, autor: autorDe(actor) }, actor.id);
  return leer(actor, nuevoId);
}

async function cambiarActivo(usuario, id, cuerpo = {}) {
  const actor = await obtenerActor(usuario);
  await buscar(actor, id, true);
  if ('activo' in cuerpo) await contenidoRepository.cambiarActivo(id, !!cuerpo.activo);
  return leer(actor, id);
}

async function mover(usuario, id, direccion, enPantalla) {
  if (!['subir', 'bajar'].includes(direccion)) throw new ErrorDeNegocio(TEXTOS.direccionInvalida, 400);
  const actor = await obtenerActor(usuario);
  await buscar(actor, id, true);
  const todos = await contenidoRepository.listar();
  const visibles = todos.filter(c => reglas.puedeVer(actor, c)).map(c => c.id);
  const cambios = reglas.reordenar(todos, reglas.enVista(visibles, enPantalla), id, direccion === 'subir' ? -1 : 1);
  if (cambios.length) await contenidoRepository.guardarOrden(cambios);
  return { ok: true };
}

async function eliminar(usuario, id) {
  const actor = await obtenerActor(usuario);
  const c = await buscar(actor, id, true);
  reglas.exigirApagado(c);
  if (!await contenidoRepository.eliminarApagado(id)) reglas.exigirApagado({ ...c, activo: true });
  await imagenService.limpiar(c.datos, {});
  return { ok: true };
}

module.exports = { listar, obtener, crear, actualizar, duplicar, cambiarActivo, mover, eliminar };
