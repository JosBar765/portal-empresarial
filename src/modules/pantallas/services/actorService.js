// src/modules/pantallas/services/actorService.js
// La persona con lo que el módulo sabe de ella: nivel, pantallas asignadas y permiso de cumpleaños.
const personaRepository = require('../repositories/personaRepository');
const pantallaRepository = require('../repositories/pantallaRepository');
const { actorDe } = require('./reglas');

async function obtenerActor(usuario) {
  const [permisoCumple, asignadas, todas] = await Promise.all([
    personaRepository.permisoCumple(usuario.id),
    personaRepository.asignadas(usuario.id),
    pantallaRepository.ids()
  ]);
  return actorDe(usuario, permisoCumple, asignadas, todas);
}

module.exports = { obtenerActor };
