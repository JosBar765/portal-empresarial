// src/modules/tickets/reglas.js
// Reglas puras de Tickets IT (sin base de datos ni HTTP): quién puede hacer qué en cada estado, la prioridad y los plazos.
const calendario = require('../../core/calendario/calendarioLaboral');
const { ESTADO: E, EN_MANOS_DE_IT, ABIERTOS } = require('./constantes');

const MS_DIA = 24 * 60 * 60 * 1000;
const CON_TECNICO_ACTIVO = [E.EN_ATENCION, E.VISITA];

// `r` es la relación de la persona con el ticket (ver alcanceService).
const ACCIONES = Object.freeze({
  aprobar: { desde: [E.POR_APROBAR], puede: r => r.aprueba },
  rechazar: { desde: [E.POR_APROBAR], puede: r => r.aprueba },
  tomar: { desde: [E.NUEVO], puede: r => r.equipo },
  asignar: { desde: [E.NUEVO, ...EN_MANOS_DE_IT], puede: r => r.coordina },
  duplicado: { desde: [E.NUEVO], puede: r => r.equipo },
  // Quien reportó, solo mientras nadie lo trabaja; después, coordinación.
  anular: { desde: ABIERTOS, puede: (r, estado) => (r.solicitante && [E.POR_APROBAR, E.NUEVO].includes(estado)) || (r.coordina && estado !== E.POR_APROBAR) },
  programar_visita: { desde: CON_TECNICO_ACTIVO, puede: r => r.responsable },
  visita_no_hecha: { desde: [E.VISITA], puede: r => r.responsable },
  otra_fecha: { desde: [E.VISITA], puede: r => r.solicitante },
  espera: { desde: CON_TECNICO_ACTIVO, puede: r => r.responsable },
  reanudar: { desde: [E.EN_ESPERA], puede: r => r.responsable },
  responder: { desde: [E.EN_ESPERA], puede: r => r.solicitante },
  resolver: { desde: CON_TECNICO_ACTIVO, puede: r => r.responsable },
  devolver: { desde: CON_TECNICO_ACTIVO, puede: r => r.responsable },
  prioridad: { desde: [E.NUEVO, ...EN_MANOS_DE_IT], puede: r => r.equipo },
  confirmar: { desde: [E.RESUELTO], puede: r => r.solicitante },
  // La firma de conformidad (en pantalla o en la hoja impresa) cierra el ticket.
  firmar: { desde: [E.RESUELTO], puede: r => r.responsable || r.coordina },
  orden: { desde: [...CON_TECNICO_ACTIVO, E.EN_ESPERA, E.RESUELTO, E.CERRADO], puede: r => r.equipo || r.coordina || r.solicitante },
  sigue_fallando: { desde: [E.RESUELTO], puede: r => r.solicitante },
  reabrir: { desde: [E.CERRADO], puede: r => r.solicitante && r.reabrible },
  comentar: { desde: [...ABIERTOS, E.RESUELTO, E.CERRADO], puede: r => r.ve && !r.soloSigue }
});

const permite = (accion, relacion, estado) => Boolean(ACCIONES[accion] && ACCIONES[accion].desde.includes(estado) && ACCIONES[accion].puede(relacion, estado));
const accionesPosibles = (relacion, estado) => Object.keys(ACCIONES).filter(accion => permite(accion, relacion, estado));

function prioridadDeFalla(impacto, variosAfectados) {
  if (impacto === 'no_puedo_trabajar') return variosAfectados ? 'urgente' : 'alta';
  return impacto === 'a_medias' ? 'media' : 'baja';
}

const texto = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
const ahora = () => texto(calendario.ahoraUTC6().getTime());
const aMs = (valor) => Date.parse(`${String(valor).replace(' ', 'T')}Z`);

const sumarMinutos = (cfg, inicio, minutos) => calendario.sumarHorasLaborales(cfg, inicio, minutos / 60, cfg.paisGuatemalaId);
const minutosEntre = (cfg, desde, hasta) => calendario.minutosLaboralesRestantes(cfg, desde, hasta, cfg.paisGuatemalaId);
const esDiaLaboral = (cfg, iso) => calendario.esDiaLaboral(cfg, iso, cfg.paisGuatemalaId);

// Cierre del n-ésimo día laboral después de `inicio`.
function finDelDiaHabil(cfg, inicio, dias) {
  let dia = Date.parse(`${String(inicio).slice(0, 10)}T00:00:00Z`);
  let contados = 0;
  for (let i = 0; i < 400 && contados < dias; i += 1) {
    dia += MS_DIA;
    if (esDiaLaboral(cfg, texto(dia).slice(0, 10))) contados += 1;
  }
  const iso = texto(dia).slice(0, 10);
  const horario = cfg.horarios[((new Date(dia).getUTCDay() + 6) % 7) + 1];
  return texto(Date.parse(`${iso}T00:00:00Z`) + (horario && horario.laboral ? horario.fin : 18 * 60) * 60000);
}

// Plazos con los que nace un ticket. `prioridad` es la fila de ticket_prioridades; sin ella (compras) no hay plazo.
function plazos(cfg, inicio, categoria, prioridad) {
  if (!prioridad) return { venceTomar: null, venceResolver: null };
  const venceTomar = sumarMinutos(cfg, inicio, prioridad.minutos_tomar);
  if (categoria.tipo === 'falla') return { venceTomar, venceResolver: sumarMinutos(cfg, inicio, prioridad.minutos_resolver) };
  if (!categoria.plazo_cantidad) return { venceTomar, venceResolver: null };
  const venceResolver = categoria.plazo_unidad === 'dias'
    ? finDelDiaHabil(cfg, inicio, categoria.plazo_cantidad)
    : sumarMinutos(cfg, inicio, categoria.plazo_cantidad * 60);
  return { venceTomar, venceResolver };
}

// Al detener el reloj: lo que faltaba. null = ya estaba vencido (o no tiene plazo) y su fecha no se mueve.
function minutosAlDetener(cfg, momento, venceResolver) {
  if (!venceResolver) return null;
  // El calendario cuenta minutos enteros: se redondea a favor, para que una pausa nunca le quite segundos al plazo.
  const desde = texto(Math.floor(aMs(momento) / 60000) * 60000);
  const hasta = texto(Math.ceil(aMs(venceResolver) / 60000) * 60000);
  const faltan = minutosEntre(cfg, desde, hasta);
  return faltan > 0 ? faltan : null;
}

const reanudarPlazo = (cfg, momento, venceResolver, minutosRestantes) =>
  (minutosRestantes ? sumarMinutos(cfg, momento, minutosRestantes) : venceResolver);

// «en_tiempo», «por_vencer», «vencido» o «detenido»; null cuando no hay plazo que mirar.
function semaforo(cfg, momento, ticket, minutosTotales, porcentaje) {
  if (ticket.estado === E.EN_ESPERA) return { situacion: 'detenido', vence: null };
  const vence = ticket.estado === E.NUEVO ? ticket.vence_tomar : ticket.vence_resolver;
  if (!vence || ![E.NUEVO, ...CON_TECNICO_ACTIVO].includes(ticket.estado)) return null;
  if (aMs(momento) >= aMs(vence)) return { situacion: 'vencido', vence };
  const faltan = minutosEntre(cfg, momento, vence);
  const umbral = (minutosTotales || 0) * porcentaje / 100;
  return { situacion: faltan <= umbral ? 'por_vencer' : 'en_tiempo', vence, minutos: faltan };
}

// Una visita se programa a futuro, en día laboral y dentro del horario.
function errorDeVisita(cfg, momento, fechaHora) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:00$/.test(fechaHora) || Number.isNaN(aMs(fechaHora))) return 'Elige la fecha y la hora de la visita.';
  if (aMs(fechaHora) <= aMs(momento)) return 'La visita debe ser en el futuro.';
  const iso = fechaHora.slice(0, 10);
  if (!esDiaLaboral(cfg, iso)) return 'Ese día no es laboral. Elige otro.';
  const horario = cfg.horarios[((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7) + 1];
  const minuto = Number(fechaHora.slice(11, 13)) * 60 + Number(fechaHora.slice(14, 16));
  return minuto >= horario.ini && minuto < horario.fin ? null : 'Esa hora está fuera del horario laboral.';
}

// Horario de un día para el calendario de visitas: { laboral, ini, fin } en minutos desde la medianoche.
function horarioDe(cfg, iso) {
  const h = cfg.horarios[((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7) + 1];
  return esDiaLaboral(cfg, iso) ? { laboral: true, ini: h.ini, fin: h.fin } : { laboral: false };
}

// Se cierra solo al terminar el n-ésimo día laboral posterior a la resolución.
const venceConfirmacion = (cfg, resueltoEn, dias) => finDelDiaHabil(cfg, resueltoEn, dias);

const finDeReapertura = (cerradoEn, dias) => texto(aMs(cerradoEn) + dias * MS_DIA);

const dentroDeReapertura = (momento, cerradoEn, dias) => Boolean(cerradoEn) && aMs(momento) - aMs(cerradoEn) <= dias * MS_DIA;

module.exports = {
  ACCIONES, permite, accionesPosibles, prioridadDeFalla, ahora, aMs, plazos, sumarMinutos, minutosAlDetener, reanudarPlazo,
  semaforo, errorDeVisita, horarioDe, venceConfirmacion, finDeReapertura, dentroDeReapertura, finDelDiaHabil, minutosEntre, esDiaLaboral
};
