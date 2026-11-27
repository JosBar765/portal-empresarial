// src/modules/vales/services/reporteGerenciaReglas.js
// Reglas puras (sin acceso a datos) que comparten los reportes 5 y 6: corte, días, porcentajes y meta de cumplimiento.
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');

const META_POR_DEFECTO = 90;
const CLAVE_META = 'vales.meta_cumplimiento';
const ERROR_META = 'La meta de cumplimiento no es válida: debe ser un número entero de 1 a 100. Escribe, por ejemplo, 90.';

const fechaDe = (valor) => String(valor || '').slice(0, 10);

// Atraso por día calendario: solo cuentan las fechas, nunca la hora.
const diasEntre = (desde, hasta) => Math.max(0, Math.round((Date.parse(`${fechaDe(hasta)}T00:00:00Z`) - Date.parse(`${fechaDe(desde)}T00:00:00Z`)) / 864e5));

// Entero; entre 0 y 1 conserva decimales para que la pantalla pueda mostrar «<1%».
function porcentaje(parte, total) {
  if (!total) return null;
  const exacto = (parte / total) * 100;
  return exacto > 0 && exacto < 1 ? Math.max(0.01, Math.round(exacto * 100) / 100) : Math.round(exacto);
}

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

module.exports = { META_POR_DEFECTO, CLAVE_META, fechaDe, diasEntre, porcentaje, corteDe, validarMeta, metaGuardada };
