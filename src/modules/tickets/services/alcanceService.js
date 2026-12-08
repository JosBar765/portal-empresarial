// src/modules/tickets/services/alcanceService.js
// Quién es cada persona en el módulo y qué relación tiene con un ticket. Atender exige permiso Y estar en el equipo IT.
const catalogoRepository = require('../repositories/catalogoRepository');
const { PERMISO } = require('../constantes');

const tiene = (usuario, permiso) => (usuario.permissions || []).includes(permiso);

class AlcanceService {
  async persona(usuario) {
    const ficha = await catalogoRepository.tecnico(usuario.id);
    const equipo = tiene(usuario, PERMISO.ATENDER) && Boolean(ficha && ficha.activo);
    const coordinaEquipo = equipo && Boolean(ficha.coordina);
    return {
      equipo,
      coordina: tiene(usuario, PERMISO.COORDINAR) || coordinaEquipo,
      aprueba: tiene(usuario, PERMISO.APROBAR),
      reportes: tiene(usuario, PERMISO.REPORTES) || equipo,
      configura: tiene(usuario, PERMISO.CONFIGURAR) || coordinaEquipo
    };
  }

  relacion(persona, usuario, ticket, { afectado = false, reabrible = false } = {}) {
    const solicitante = ticket.solicitante_id === usuario.id;
    const participa = solicitante || ticket.creado_por === usuario.id || persona.equipo || persona.coordina
      || (persona.aprueba && Boolean(ticket.requiere_aprobacion));
    return {
      ...persona,
      solicitante,
      afectado,
      reabrible,
      responsable: persona.equipo && ticket.tecnico_id === usuario.id,
      ve: participa || afectado,
      // Solo pulsó «A mí también»: sigue el avance sin ver los datos ni la conversación de quien reportó.
      soloSigue: afectado && !participa
    };
  }
}

module.exports = new AlcanceService();
module.exports.tiene = tiene;
