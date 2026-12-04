// src/modules/pantallas/services/pantallaService.js
const crypto = require('crypto');
const pantallaRepository = require('../repositories/pantallaRepository');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const reglas = require('./reglas');
const { obtenerActor } = require('./actorService');
const { TEXTOS } = require('../constantes');

// Parte secreta de la dirección que abre la televisión.
const nuevaClave = () => crypto.randomBytes(16).toString('hex');

async function buscar(id) {
  const pantalla = await pantallaRepository.obtener(id);
  if (!pantalla) throw new ErrorDeNegocio(TEXTOS.pantallaNoExiste, 404);
  return pantalla;
}

async function listar(usuario) {
  const actor = await obtenerActor(usuario);
  return (await pantallaRepository.listar()).filter(p => actor.pantallas.includes(p.id));
}

async function crear(cuerpo = {}) {
  const datos = reglas.normalizarPantalla(cuerpo);
  const slug = reglas.slugLibre(cuerpo.slug || cuerpo.nombre, await pantallaRepository.slugs());
  return buscar(await pantallaRepository.crear({ ...datos, slug, clave: nuevaClave() }));
}

// Quien no administra solo cambia la cinta de avisos de sus pantallas.
async function actualizar(usuario, id, cuerpo = {}) {
  const actor = await obtenerActor(usuario);
  const actual = await buscar(id);
  if (!actor.esAdmin) {
    reglas.exigirEdicion(actor);
    if (!actor.pantallas.includes(id)) throw new ErrorDeNegocio(TEXTOS.noTienesPantalla, 403);
    await pantallaRepository.guardarCinta(id, reglas.normalizarPantalla(cuerpo).cinta);
    return buscar(id);
  }
  const slug = cuerpo.slug && cuerpo.slug !== actual.slug
    ? reglas.slugLibre(String(cuerpo.slug), await pantallaRepository.slugs(id))
    : actual.slug;
  await pantallaRepository.actualizar(id, { ...reglas.normalizarPantalla(cuerpo), slug });
  return buscar(id);
}

// La dirección anterior deja de funcionar.
async function regenerarClave(id) {
  await buscar(id);
  await pantallaRepository.guardarClave(id, nuevaClave());
  return buscar(id);
}

async function eliminar(id) {
  await buscar(id);
  await pantallaRepository.eliminar(id);
  return { ok: true };
}

module.exports = { listar, crear, actualizar, regenerarClave, eliminar };
