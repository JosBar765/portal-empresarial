// src/modules/tickets/services/avisosService.js
// La campana del portal y el refresco en vivo. Un aviso que falla nunca deshace lo que ya se hizo.
const notificacionService = require('../../../core/notifications/notificacionService');
const socketManager = require('../../../core/websocket/socketManager');
const catalogoRepository = require('../repositories/catalogoRepository');

const unicos = (ids, sin) => [...new Set(ids.filter(id => id && id !== sin))];

class AvisosService {
  // `destinatarios` reciben aviso; `involucrados` (y ellos) solo refrescan su pantalla.
  async cambio({ ticketId, actorId = null, tipo, mensaje, destinatarios = [], involucrados = [], nivel = 'info' }) {
    try {
      const avisar = unicos(destinatarios, actorId);
      if (avisar.length) {
        await notificacionService.registrar(avisar, { modulo: 'tickets', tipo, referenciaTipo: 'ticket', referenciaId: ticketId, nivel, mensaje });
      }
      const refrescar = unicos([...destinatarios, ...involucrados], null);
      if (refrescar.length) socketManager.sendToRooms(refrescar.map(id => `usuario:${id}`), 'ticket_actualizado', { id: ticketId });
    } catch (error) {
      console.error('[Tickets] No se pudo avisar:', error.message);
    }
  }

  async general({ avisoId, actorId, destinatarios, mensaje, falla }) {
    try {
      const avisar = unicos(destinatarios, actorId);
      if (!avisar.length) return;
      await notificacionService.registrar(avisar, { modulo: 'tickets', tipo: 'ticket_aviso_general', referenciaTipo: 'aviso', referenciaId: avisoId, nivel: falla ? 'alerta' : 'info', mensaje });
    } catch (error) {
      console.error('[Tickets] No se pudo enviar el aviso general:', error.message);
    }
  }

  // A quiénes de IT les toca saber de un ticket sin dueño: a los presentes que quieren avisos; si es urgente, a todos los presentes.
  async equipoParaNuevo(prioridad) {
    const equipo = await catalogoRepository.equipo();
    const presentes = equipo.filter(t => !t.ausente);
    const base = presentes.length ? presentes : equipo;
    return base.filter(t => prioridad === 'urgente' || t.avisar_nuevos).map(t => t.id);
  }
}

module.exports = new AvisosService();
