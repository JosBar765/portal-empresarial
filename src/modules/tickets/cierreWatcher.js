// src/modules/tickets/cierreWatcher.js
// Cierra los tickets resueltos que nadie confirmó dentro del plazo. Revisa al arrancar y cada 15 minutos.
// Los avisos «por vencer» y «vencido» a IT llegan en la fase 4.
const db = require('../../config/database');
const calendarioService = require('../../core/calendario/calendarioService');
const tickets = require('./repositories/ticketRepository');
const avisos = require('./services/avisosService');
const parametros = require('./parametros');
const reglas = require('./reglas');
const { ESTADO } = require('./constantes');

const INTERVALO_MS = 15 * 60 * 1000;

// Devuelve cuántos cerró. `ahora` se puede fijar para probarlo.
async function cerrarVencidos(ahora = reglas.ahora()) {
  const [cfg, config, resueltos] = await Promise.all([calendarioService.cargar(), parametros.valores(), tickets.resueltos()]);
  let cerrados = 0;
  for (const t of resueltos) {
    if (reglas.aMs(ahora) < reglas.aMs(reglas.venceConfirmacion(cfg, t.resuelto_en, config.dias_cierre_automatico))) continue;
    const hecho = await db.transaccion(async (tx) => {
      const filas = await tickets.actualizarSi(tx, t.id, { estado: ESTADO.RESUELTO, tecnicoId: t.tecnico_id }, { estado: ESTADO.CERRADO, cerrado_en: ahora });
      if (filas) await tickets.insertarEvento(tx, { ticketId: t.id, tipo: 'cierre', texto: 'Se cerró solo: no hubo respuesta en el plazo.' });
      return filas > 0;
    });
    if (!hecho) continue;
    cerrados += 1;
    await avisos.cambio({
      ticketId: t.id, tipo: 'ticket_cerrado', destinatarios: [t.solicitante_id], involucrados: [t.tecnico_id],
      mensaje: `${t.correlativo} se cerró. Si el problema sigue, puedes reabrirlo.`
    });
  }
  return cerrados;
}

async function revisar() {
  try {
    const n = await cerrarVencidos();
    if (n) console.log(`[CierreTickets] Cerrados por falta de respuesta: ${n}.`);
  } catch (error) {
    console.error('[CierreTickets] No se pudo revisar:', error.message);
  }
}

function iniciar() {
  db.listo.then(revisar, () => {});
  setInterval(revisar, INTERVALO_MS);
}

module.exports = { iniciar, cerrarVencidos };
