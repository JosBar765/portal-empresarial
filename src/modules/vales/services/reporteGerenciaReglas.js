// src/modules/vales/services/reporteGerenciaReglas.js
// Reglas puras (sin acceso a datos) que comparten los reportes 5 y 6: corte, días, porcentajes y meta de cumplimiento.
const { ErrorDeNegocio, esErrorInterno } = require('../../../core/utils/erroresHttp');

const META_POR_DEFECTO = 90;
const CLAVE_META = 'vales.meta_cumplimiento';
const ERROR_META = 'La meta de cumplimiento no es válida: debe ser un número entero de 1 a 100. Escribe, por ejemplo, 90.';

const fechaDe = (valor) => String(valor || '').slice(0, 10);

// Atraso por día calendario: solo cuentan las fechas, nunca la hora.
const diasEntre = (desde, hasta) => Math.max(0, Math.round((Date.parse(`${fechaDe(hasta)}T00:00:00Z`) - Date.parse(`${fechaDe(desde)}T00:00:00Z`)) / 864e5));

const sumarDias = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const lunesDe = (valor) => sumarDias(fechaDe(valor), -((new Date(`${fechaDe(valor)}T00:00:00Z`).getUTCDay() + 6) % 7));

// Lunes de cada semana que toca el período, en orden (también las semanas sin vales).
function semanasDelPeriodo({ desde, hasta }) {
  const semanas = [];
  for (let lunes = lunesDe(desde); lunes <= fechaDe(hasta); lunes = sumarDias(lunes, 7)) semanas.push(lunes);
  return semanas;
}

// Una sola persona elegida: sus semanas; un solo taller o tienda: sus personas; si no, por grupo.
function nivelGrafica(gruposSel, personasSel) {
  if (personasSel.size === 1) return 'semana';
  return gruposSel?.size === 1 ? 'persona' : 'grupo';
}

// Entero; entre 0 y 1 conserva decimales para que la pantalla pueda mostrar «<1%».
function porcentaje(parte, total) {
  if (!total) return null;
  const exacto = (parte / total) * 100;
  return exacto > 0 && exacto < 1 ? Math.max(0.01, Math.round(exacto * 100) / 100) : Math.round(exacto);
}

// Si el redondeo alcanzaría la meta o el 100% sin cumplirlos, se redondea hacia abajo.
function cumplimiento(aTiempo, total, meta) {
  const valor = porcentaje(aTiempo, total);
  if (valor === null || ![meta, 100].some(limite => valor >= limite && aTiempo * 100 < limite * total)) return valor;
  const exacto = (aTiempo * 100) / total;
  return exacto < 1 ? Math.floor(exacto * 100) / 100 : Math.floor(exacto);
}

// Solo el aviso de negocio pasa a 403; un fallo de la base sigue al manejador genérico.
const errorDeAcceso = (error) => (esErrorInterno(error) ? error : new ErrorDeNegocio(error.message, 403));

// Un período cerrado se fotografía al terminar su último día; uno en curso, hoy.
function corteDe({ hasta }, hoy) {
  const cerrado = !!hasta && hasta < hoy;
  return { corte: cerrado ? hasta : hoy, cerrado };
}

const enRango = (n) => Number.isInteger(n) && n >= 1 && n <= 100;

function validarMeta(valor) {
  const numero = typeof valor === 'number' ? valor : (typeof valor === 'string' && /^\d{1,3}$/.test(valor.trim()) ? Number(valor.trim()) : NaN);
  if (!enRango(numero)) throw new ErrorDeNegocio(ERROR_META, 400);
  return numero;
}

// Un valor ausente o dañado en la base no deja el reporte sin meta.
const metaGuardada = (valor) => (enRango(Number(valor)) ? Number(valor) : META_POR_DEFECTO);

module.exports = { META_POR_DEFECTO, CLAVE_META, fechaDe, diasEntre, lunesDe, semanasDelPeriodo, nivelGrafica, porcentaje, cumplimiento, errorDeAcceso, corteDe, validarMeta, metaGuardada };
