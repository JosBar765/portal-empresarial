// src/modules/tickets/constantes.js
const PERMISO = Object.freeze({
  VER: 'tickets.ver', REPORTAR: 'tickets.reportar', ATENDER: 'tickets.atender', COORDINAR: 'tickets.coordinar',
  APROBAR: 'tickets.aprobar', REPORTES: 'tickets.reportes', CONFIGURAR: 'tickets.configurar'
});

const ESTADO = Object.freeze({
  POR_APROBAR: 'por_aprobar', NUEVO: 'nuevo', EN_ATENCION: 'en_atencion', VISITA: 'visita_programada',
  EN_ESPERA: 'en_espera', RESUELTO: 'resuelto', CERRADO: 'cerrado', ANULADO: 'anulado'
});

const NOMBRE_ESTADO = Object.freeze({
  por_aprobar: 'Por aprobar', nuevo: 'Nuevo', en_atencion: 'En atención', visita_programada: 'Visita programada',
  en_espera: 'En espera', resuelto: 'Resuelto', cerrado: 'Cerrado', anulado: 'Anulado'
});

// Estados en los que un técnico lo tiene entre manos, y todos los que todavía no terminan.
const EN_MANOS_DE_IT = [ESTADO.EN_ATENCION, ESTADO.VISITA, ESTADO.EN_ESPERA];
const ABIERTOS = [ESTADO.POR_APROBAR, ESTADO.NUEVO, ...EN_MANOS_DE_IT];

const IMPACTOS = ['no_puedo_trabajar', 'a_medias', 'puede_esperar'];
const PRIORIDADES = ['urgente', 'alta', 'media', 'baja'];
const CANALES = ['portal', 'llamada', 'mensaje', 'en_persona'];
const MODALIDADES = ['remoto', 'presencial', 'telefono'];
const CALIFICACIONES = ['buena', 'regular', 'mala'];

module.exports = { PERMISO, ESTADO, NOMBRE_ESTADO, EN_MANOS_DE_IT, ABIERTOS, IMPACTOS, PRIORIDADES, CANALES, MODALIDADES, CALIFICACIONES };
