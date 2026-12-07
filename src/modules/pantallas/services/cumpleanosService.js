// src/modules/pantallas/services/cumpleanosService.js
const cumpleanosRepository = require('../repositories/cumpleanosRepository');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const reglas = require('./reglas');
const { obtenerActor } = require('./actorService');
const { TEXTOS } = require('../constantes');

async function exigir(usuario, nivel) {
  const actor = await obtenerActor(usuario);
  reglas.exigirCumple(actor, nivel);
  return actor;
}

async function buscar(id) {
  const fila = await cumpleanosRepository.obtener(id);
  if (!fila) throw new ErrorDeNegocio(TEXTOS.cumpleNoExiste, 404);
  return fila;
}

const listar = () => cumpleanosRepository.listar();

async function crear(usuario, cuerpo) {
  await exigir(usuario, 'agregar');
  return buscar(await cumpleanosRepository.crear(reglas.normalizarCumple(cuerpo)));
}

async function importar(usuario, { filas, reemplazar } = {}) {
  const actor = await exigir(usuario, 'agregar');
  if (reemplazar && actor.permisoCumple !== 'completo') throw new ErrorDeNegocio(TEXTOS.cumpleSinReemplazo, 403);
  // Se valida todo antes de guardar.
  const validas = (Array.isArray(filas) ? filas : []).map(f => reglas.normalizarCumple(f || {}));
  reglas.exigirFilasParaReemplazar(validas, reemplazar);
  await cumpleanosRepository.importar(validas, !!reemplazar);
  return { ok: true, n: validas.length };
}

async function actualizar(usuario, id, cuerpo) {
  await exigir(usuario, 'completo');
  await buscar(id);
  await cumpleanosRepository.actualizar(id, reglas.normalizarCumple(cuerpo));
  return { ok: true };
}

async function eliminar(usuario, id) {
  await exigir(usuario, 'completo');
  await buscar(id);
  await cumpleanosRepository.eliminar(id);
  return { ok: true };
}

module.exports = { listar, crear, importar, actualizar, eliminar };
