// src/modules/pantallas/services/televisionService.js
// Lo que recibe una televisión: su pantalla y lo que está encendido en ella.
const crypto = require('crypto');
const pantallaRepository = require('../repositories/pantallaRepository');
const contenidoRepository = require('../repositories/contenidoRepository');
const cumpleanosRepository = require('../repositories/cumpleanosRepository');
const ajustesService = require('./ajustesService');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { TEXTOS } = require('../constantes');

// La clave se compara en tiempo constante.
const mismaClave = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Solo lo que dibuja la televisión: sin autor, destinos ni quién lo creó.
const publico = ({ pantallas, autor, creado_por, actualizado_en, ...resto }) => resto;

async function obtener(slug, clave) {
  const p = await pantallaRepository.obtenerPorSlug(String(slug));
  if (!p || !mismaClave(String(clave), p.clave)) throw new ErrorDeNegocio(TEXTOS.televisionNoExiste, 404);
  const contenidos = (await contenidoRepository.listarParaPantalla(p.id)).map(publico);
  const usaCumpleanos = contenidos.some(c => c.tipo === 'cumpleanos');
  const ajustes = await ajustesService.leer();
  return {
    pantalla: {
      nombre: p.nombre, slug: p.slug, orientacion: p.orientacion, tema: p.tema, cinta: p.cinta,
      duracion_def: p.duracion_def, mostrar_reloj: p.mostrar_reloj
    },
    empresa: ajustes.empresa,
    logo: ajustes.logo,
    categorias: ajustes.categorias,
    grupos: ajustes.grupos,
    contenidos,
    cumpleanos: usaCumpleanos
      ? (await cumpleanosRepository.listar()).map(({ nombre, dia, mes, area }) => ({ nombre, dia, mes, area }))
      : []
  };
}

module.exports = { obtener };
