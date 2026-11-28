// src/modules/vales/services/reporteGerenciaReglas.js
// Reglas puras del servidor para los reportes 5 y 6: acceso, corte y meta. El cálculo vive en el navegador (views/reportes2/gerencia*.js).
const { ErrorDeNegocio, esErrorInterno } = require('../../../core/utils/erroresHttp');

const META_POR_DEFECTO = 90;
const CLAVE_META = 'vales.meta_cumplimiento';
const ERROR_META = 'La meta de cumplimiento no es válida: debe ser un número entero de 1 a 100. Escribe, por ejemplo, 90.';

const fechaDe = (valor) => String(valor || '').slice(0, 10);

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

module.exports = { META_POR_DEFECTO, CLAVE_META, fechaDe, errorDeAcceso, corteDe, validarMeta, metaGuardada };
