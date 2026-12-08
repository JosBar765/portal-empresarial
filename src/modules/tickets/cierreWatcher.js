// src/modules/tickets/cierreWatcher.js
// Cierra los tickets resueltos que nadie confirmó y avisa a IT de los plazos: sin tomar, por vencer y vencido.
// Revisa al arrancar y cada 5 minutos (el plazo para tomar un urgente es de 30).
const db = require('../../config/database');
const calendarioService = require('../../core/calendario/calendarioService');
const tickets = require('./repositories/ticketRepository');
const catalogo = require('./repositories/catalogoRepository');
const configRepository = require('./repositories/configRepository');
const ticketService = require('./services/ticketService');
const avisos = require('./services/avisosService');
const parametros = require('./parametros');
const reglas = require('./reglas');
const { ESTADO } = require('./constantes');

const INTERVALO_MS = 5 * 60 * 1000;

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

// Devuelve cuántos avisos salieron. Cada plazo se avisa una sola vez.
async function avisarPlazos(ahora = reglas.ahora()) {
  const [config, filas, equipo] = await Promise.all([
    parametros.valores(), tickets.listar({ estados: [ESTADO.NUEVO, ESTADO.EN_ATENCION, ESTADO.VISITA] }), catalogo.equipo()
  ]);
  const coordinan = equipo.filter(e => e.coordina).map(e => e.id);
  let enviados = 0;
  for (const t of await ticketService._conSemaforo(filas, config, ahora)) {
    const s = t.semaforo;
    if (!s || !s.vence) continue;
    const sinTomar = t.estado === ESTADO.NUEVO;
    let aviso = null;
    if (sinTomar && s.situacion === 'vencido') {
      const destinatarios = t.prioridad === 'urgente' ? [...(await avisos.equipoParaNuevo('urgente')), ...coordinan] : coordinan;
      aviso = { columna: 'aviso_tomar', tipo: 'ticket_sin_tomar', nivel: 'alerta', destinatarios, mensaje: `${t.correlativo} sigue sin tomar: «${t.asunto}».` };
    } else if (!sinTomar && s.situacion === 'por_vencer') {
      aviso = { columna: 'aviso_por_vencer', tipo: 'ticket_por_vencer', destinatarios: [t.tecnico_id], mensaje: `${t.correlativo} está por vencer: «${t.asunto}».` };
    } else if (!sinTomar && s.situacion === 'vencido') {
      aviso = { columna: 'aviso_vencido', tipo: 'ticket_vencido', nivel: 'alerta', destinatarios: [t.tecnico_id, ...coordinan], mensaje: `${t.correlativo} venció: «${t.asunto}».` };
    }
    if (!aviso || !(await tickets.marcarAviso(t.id, aviso.columna, s.vence))) continue;
    const { columna, ...envio } = aviso;
    await avisos.cambio({ ticketId: t.id, involucrados: [t.tecnico_id], ...envio });
    enviados += 1;
  }
  return enviados;
}

// Un solo resumen por día hábil, a partir de las 8:00.
async function resumenDiario(ahora = reglas.ahora()) {
  const [config, cfg] = await Promise.all([parametros.valores(), calendarioService.cargar()]);
  const hoy = ahora.slice(0, 10);
  if (!config.aviso_resumen || ahora.slice(11, 13) < '08' || !reglas.esDiaLaboral(cfg, hoy)) return false;
  const [anterior] = await catalogo.parametros(`${parametros.PREFIJO}resumen_enviado`);
  if (anterior && anterior.valor === hoy) return false;
  await configRepository.guardarParametro(`${parametros.PREFIJO}resumen_enviado`, hoy);
  const [equipo, filas] = await Promise.all([catalogo.equipo(), tickets.listar({ estados: [ESTADO.NUEVO, ESTADO.EN_ATENCION, ESTADO.VISITA], limite: 1000 })]);
  const lista = await ticketService._conSemaforo(filas, config, ahora);
  const sinTomar = lista.filter(t => t.estado === ESTADO.NUEVO).length;
  const vencidos = lista.filter(t => t.semaforo && t.semaforo.situacion === 'vencido').length;
  for (const t of equipo.filter(e => !e.ausente)) {
    await avisos.resumen([t.id], `Resumen de hoy: ${sinTomar} sin tomar, ${vencidos} vencidos y ${t.visitas_hoy} visitas tuyas.`);
  }
  return true;
}

async function revisar() {
  try {
    const n = await cerrarVencidos();
    if (n) console.log(`[CierreTickets] Cerrados por falta de respuesta: ${n}.`);
    await avisarPlazos();
    await resumenDiario();
  } catch (error) {
    console.error('[CierreTickets] No se pudo revisar:', error.message);
  }
}

function iniciar() {
  db.listo.then(revisar, () => {});
  setInterval(revisar, INTERVALO_MS);
}

module.exports = { iniciar, cerrarVencidos, avisarPlazos, resumenDiario };
