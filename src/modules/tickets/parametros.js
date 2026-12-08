// src/modules/tickets/parametros.js
// Parámetros del módulo, guardados en `parametros_sistema` con el prefijo `tickets.`; si falta la fila manda `defecto`.
const catalogoRepository = require('./repositories/catalogoRepository');

const PREFIJO = 'tickets.';

const PARAMETROS = [
  { clave: 'dias_cierre_automatico', defecto: 3, min: 1, max: 30, etiqueta: 'Cerrar solo si no responden (días hábiles)' },
  { clave: 'dias_reapertura', defecto: 7, min: 0, max: 60, etiqueta: 'Permitir reabrir durante (días)' },
  { clave: 'porcentaje_por_vencer', defecto: 25, min: 5, max: 90, etiqueta: 'Avisar «por vencer» cuando falte (%)' },
  { clave: 'fotos_por_envio', defecto: 3, min: 1, max: 10, etiqueta: 'Archivos por envío' },
  { clave: 'reportes_por_usuario', defecto: 20, min: 1, max: 200, etiqueta: 'Reportes por persona en 24 horas' }
];

function convertir(def, valor) {
  const n = Number(valor);
  return valor !== undefined && valor !== null && Number.isInteger(n) && n >= def.min && n <= def.max ? n : def.defecto;
}

async function valores() {
  const filas = await catalogoRepository.parametros(PREFIJO);
  const guardados = new Map(filas.map(f => [f.clave.slice(PREFIJO.length), f.valor]));
  return Object.fromEntries(PARAMETROS.map(def => [def.clave, convertir(def, guardados.get(def.clave))]));
}

module.exports = { PREFIJO, PARAMETROS, convertir, valores };
