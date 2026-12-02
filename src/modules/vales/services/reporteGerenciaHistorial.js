// src/modules/vales/services/reporteGerenciaHistorial.js
// Reconstrucción pura del estado de un vale a una fecha de corte desde `vale_historial` (solo inserta): las columnas
// del diseñador y del atraso se limpian al reabrir, así que solo sirven de respaldo cuando no hay ninguna fila.
const { fechaDe } = require('./reporteGerenciaReglas');

const LLEGO_AL_ASESOR = ['PENDIENTE_CONFIRMACION', 'RECIBIDO', 'CONFIRMADO'];
const ESPERA_AUTORIZACION = ['ESPERANDO_AUTORIZACION', 'SOLICITANDO_MODIFICACION'];
const AUTORIZADO = ['CREADO', 'MODIFICADO'];

const esAsignacion = (h) => h.estado_nuevo === 'ASIGNADO';
const esAprobacion = (h) => h.estado_nuevo === 'APROBADO';
// Solo un rechazo de propuesta aceptado saca a un taller de «Aprobado» hacia «Por asignar».
const esReapertura = (h) => h.estado_anterior === 'APROBADO' && h.estado_nuevo === 'PENDIENTE_ASIGNACION';

// `historial`: filas del taller en orden de id. `vigente(fecha)`: dentro del corte.
function reconstruirFila(fila, historial, vigente, respaldos) {
  let disenadorId = null;
  let propuso = null;
  let aprobadaEn = null;
  const propuestasRechazadas = [];
  let rechazosIngreso = 0;
  for (const h of historial.filter(x => vigente(x.creado_en))) {
    if (h.estado_nuevo === 'ADJUNTOS_RECHAZADOS') rechazosIngreso += 1;
    if ((esAsignacion(h) || esAprobacion(h)) && h.disenador_id) disenadorId = h.disenador_id;
    if (esAprobacion(h)) {
      aprobadaEn = h.creado_en;
      propuso = h.disenador_id || disenadorId;
    }
    if (esReapertura(h)) {
      propuestasRechazadas.push({ disenadorId: propuso || disenadorId, en: h.creado_en });
      disenadorId = null;
      aprobadaEn = null;
      propuso = null;
    }
  }
  if (fila.disenador_id && !historial.some(h => (esAsignacion(h) || esAprobacion(h)) && h.disenador_id)
    && (!fila.fecha_asignacion || vigente(fila.fecha_asignacion))) {
    disenadorId = fila.disenador_id;
    respaldos.add('disenador_columna');
  }
  if (fila.estado === 'APROBADO' && !historial.some(esAprobacion)) {
    const momento = fila.atraso_congelado_en || fila.actualizado_en;
    if (momento && vigente(momento)) {
      aprobadaEn = momento;
      respaldos.add('aprobacion_columna');
    }
  }
  // Un taller quitado no recibe más eventos: el último es el de su baja.
  const ultimo = historial[historial.length - 1];
  const retirada = !Number(fila.activo) && (!ultimo || vigente(ultimo.creado_en));
  return { tallerId: fila.taller_id, retirada, disenadorId: retirada ? null : disenadorId, aprobadaEn, rechazosIngreso, propuestasRechazadas };
}

// `vale`: { estado, autorizado_en, atraso_congelado_en, confirmado_en }; `filas`: sus `vale_talleres` (también las quitadas);
// `historial`: sus filas de `vale_historial` (todas, no solo hasta el corte); `corte`: 'AAAA-MM-DD' incluido.
function reconstruirVale({ vale, filas, historial, corte }) {
  const vigente = (momento) => !!momento && fechaDe(momento) <= corte;
  const ordenado = [...historial].sort((a, b) => a.id - b.id);
  const generales = ordenado.filter(h => h.taller_id == null);
  const respaldos = new Set();

  let autorizadoEn = vale.autorizado_en || null;
  if (!autorizadoEn) {
    const h = generales.find(x => ESPERA_AUTORIZACION.includes(x.estado_anterior) && AUTORIZADO.includes(x.estado_nuevo));
    if (h) {
      autorizadoEn = h.creado_en;
      respaldos.add('autorizacion_historial');
    }
  }

  const resultado = filas.map(f => reconstruirFila(f, ordenado.filter(h => h.taller_id === f.taller_id), vigente, respaldos));

  // Un vale compartido se entrega para todos a la vez: hacen falta todos sus talleres aprobados.
  const activas = resultado.filter(f => !f.retirada);
  const entregadoTallerEn = activas.length && activas.every(f => f.aprobadaEn)
    ? activas.map(f => f.aprobadaEn).sort().pop() : null;

  // Primera llegada al asesor posterior al último rechazo aceptado (que descongela el atraso) o a la última vez que el vale
  // volvió a «Aprobado por departamento» (si volvió después de llegar, esa llegada ya no vale).
  const ultimaReapertura = ordenado.filter(h => h.taller_id != null && esReapertura(h) && vigente(h.creado_en)).pop();
  const ultimoRegreso = generales.filter(h => h.estado_nuevo === 'APROBADO_DEPARTAMENTO' && vigente(h.creado_en)).pop();
  const barrera = Math.max(ultimaReapertura ? ultimaReapertura.id : 0, ultimoRegreso ? ultimoRegreso.id : 0);
  const llegada = generales.find(h => LLEGO_AL_ASESOR.includes(h.estado_nuevo) && vigente(h.creado_en) && h.id > barrera);
  let llegoAlAsesorEn = llegada ? llegada.creado_en : null;
  if (!llegada && LLEGO_AL_ASESOR.includes(vale.estado) && !generales.some(h => LLEGO_AL_ASESOR.includes(h.estado_nuevo))) {
    const momento = vale.atraso_congelado_en || vale.confirmado_en;
    if (momento && vigente(momento)) {
      llegoAlAsesorEn = momento;
      respaldos.add('llegada_columna');
    }
  }

  return { autorizado: vigente(autorizadoEn), autorizadoEn, filas: resultado, entregadoTallerEn, llegoAlAsesorEn, respaldos: [...respaldos] };
}

module.exports = { reconstruirVale };
