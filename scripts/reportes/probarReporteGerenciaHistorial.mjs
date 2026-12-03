// Reconstrucción del estado de un vale a una fecha de corte desde `vale_historial` (reportes de gerencia).
// Sin base de datos ni servidor:  node scripts/reportes/probarReporteGerenciaHistorial.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const H = require('../../src/modules/vales/services/reporteGerenciaHistorial.js');

let casos = 0;
const caso = (nombre, fn) => { try { fn(); casos++; } catch (error) { console.error(`[FALLO] ${nombre}`); throw error; } };

let serie = 0;
// Fila del historial: día del mes de octubre de 2026, taller (null = evento del vale), estados y diseñador.
const h = (dia, taller, anterior, nuevo, disenador = null) => ({
  id: ++serie, vale_id: 1, taller_id: taller, disenador_id: disenador, estado_anterior: anterior, estado_nuevo: nuevo,
  creado_en: `2026-10-${String(dia).padStart(2, '0')} 10:00:00`
});
const vale = (extra = {}) => ({ id: 1, estado: 'CREADO', autorizado_en: '2026-10-01 09:00:00', atraso_congelado_en: null, confirmado_en: null, ...extra });
const fila = (taller, extra = {}) => ({ id: taller * 10, vale_id: 1, taller_id: taller, disenador_id: null, estado: 'PENDIENTE_ASIGNACION', fecha_asignacion: null, atraso_congelado_en: null, actualizado_en: '2026-10-01 09:00:00', activo: 1, ...extra });
const autorizacion = () => h(1, null, 'ESPERANDO_AUTORIZACION', 'CREADO');
const asignar = (dia, taller, dis, desde = 'PENDIENTE_ASIGNACION') => h(dia, taller, desde, 'ASIGNADO', dis);
const aprobar = (dia, taller, dis) => h(dia, taller, 'EN_REVISION', 'APROBADO', dis);
const reabrir = (dia, taller) => h(dia, taller, 'APROBADO', 'PENDIENTE_ASIGNACION');
const reconstruir = (filas, historial, corte = '2026-10-31', extra = {}) => H.reconstruirVale({ vale: vale(extra), filas, historial, corte });

caso('autorizado solo desde la fecha de autorización', () => {
  const hist = [autorizacion()];
  assert.equal(reconstruir([fila(1)], hist, '2026-09-30').autorizado, false);
  assert.equal(reconstruir([fila(1)], hist, '2026-10-01').autorizado, true);
});

caso('sin autorizado_en se usa la fila de autorización del historial', () => {
  const r = reconstruir([fila(1)], [h(3, null, 'SOLICITANDO_MODIFICACION', 'MODIFICADO')], '2026-10-31', { autorizado_en: null });
  assert.equal(r.autorizadoEn, '2026-10-03 10:00:00');
  assert.ok(r.respaldos.includes('autorizacion_historial'));
});

caso('diseñador asignado al corte, con reasignación por desaprobación', () => {
  const hist = [autorizacion(), asignar(2, 1, 7), asignar(5, 1, 8, 'EN_REVISION')];
  assert.equal(reconstruir([fila(1)], hist, '2026-10-01').filas[0].disenadorId, null);
  assert.equal(reconstruir([fila(1)], hist, '2026-10-04').filas[0].disenadorId, 7);
  assert.equal(reconstruir([fila(1)], hist, '2026-10-05').filas[0].disenadorId, 8);
});

caso('entregado cuando TODOS los talleres aprobaron; la fecha es la última aprobación', () => {
  const hist = [autorizacion(), asignar(2, 1, 7), asignar(2, 2, 9), aprobar(3, 1, 7), aprobar(6, 2, 9), h(8, null, 'APROBADO_DEPARTAMENTO', 'PENDIENTE_CONFIRMACION')];
  const antes = reconstruir([fila(1), fila(2)], hist, '2026-10-05');
  assert.equal(antes.filas[0].aprobadaEn, '2026-10-03 10:00:00');
  assert.equal(antes.entregadoTallerEn, null);
  const despues = reconstruir([fila(1), fila(2)], hist, '2026-10-07');
  assert.equal(despues.entregadoTallerEn, '2026-10-06 10:00:00');
  assert.equal(despues.llegoAlAsesorEn, null);
  assert.equal(reconstruir([fila(1), fila(2)], hist, '2026-10-08').llegoAlAsesorEn, '2026-10-08 10:00:00');
});

caso('llegar al asesor es la primera vez: confirmar o pedir modificación no la mueve', () => {
  const hist = [autorizacion(), aprobar(3, 1, 7), h(3, null, 'CREADO', 'PENDIENTE_CONFIRMACION'), h(9, null, 'PENDIENTE_CONFIRMACION', 'RECIBIDO'), h(12, null, 'RECIBIDO', 'RECIBIDO')];
  assert.equal(reconstruir([fila(1)], hist).llegoAlAsesorEn, '2026-10-03 10:00:00');
});

caso('rechazo aceptado: reabre, descarga el diseñador y carga el rechazo a quien hizo la propuesta', () => {
  const hist = [
    autorizacion(), asignar(2, 1, 7), aprobar(3, 1, 7), h(3, null, 'CREADO', 'PENDIENTE_CONFIRMACION'),
    h(4, 1, 'PENDIENTE_CONFIRMACION', 'PENDIENTE_CONFIRMACION', 7), reabrir(5, 1), h(5, null, 'PENDIENTE_CONFIRMACION', 'CREADO'),
    asignar(6, 1, 8), aprobar(10, 1, 8), h(10, null, 'CREADO', 'PENDIENTE_CONFIRMACION')
  ];
  const antes = reconstruir([fila(1)], hist, '2026-10-04');
  assert.equal(antes.entregadoTallerEn, '2026-10-03 10:00:00');
  assert.deepEqual(antes.filas[0].propuestasRechazadas, []);
  const reabierto = reconstruir([fila(1)], hist, '2026-10-05');
  assert.equal(reabierto.entregadoTallerEn, null);
  assert.equal(reabierto.llegoAlAsesorEn, null);
  assert.equal(reabierto.filas[0].disenadorId, null);
  assert.deepEqual(reabierto.filas[0].propuestasRechazadas.map(p => p.disenadorId), [7]);
  const final = reconstruir([fila(1)], hist, '2026-10-31');
  assert.equal(final.filas[0].disenadorId, 8);
  assert.equal(final.llegoAlAsesorEn, '2026-10-10 10:00:00');
  assert.deepEqual(final.filas[0].propuestasRechazadas.map(p => p.disenadorId), [7]);
});

caso('rechazos de ingreso: cuenta cada vez hasta el corte', () => {
  const hist = [autorizacion(), h(2, 1, 'VERIFICANDO_ADJUNTOS', 'ADJUNTOS_RECHAZADOS'), h(3, 1, 'ADJUNTOS_RECHAZADOS', 'ADJUNTOS_RESPONDIDOS'), h(4, 1, 'ADJUNTOS_RESPONDIDOS', 'ADJUNTOS_RECHAZADOS')];
  assert.equal(reconstruir([fila(1)], hist, '2026-10-02').filas[0].rechazosIngreso, 1);
  assert.equal(reconstruir([fila(1)], hist, '2026-10-31').filas[0].rechazosIngreso, 2);
});

caso('taller quitado: retirado solo desde su último evento y fuera de la entrega', () => {
  const hist = [autorizacion(), h(2, 2, 'VERIFICANDO_ADJUNTOS', 'ADJUNTOS_RECHAZADOS'), aprobar(3, 1, 7), h(6, null, 'CREADO', 'PENDIENTE_CONFIRMACION'), h(6, 2, 'CREADO', 'PENDIENTE_CONFIRMACION')];
  const filas = [fila(1), fila(2, { activo: 0 })];
  const antes = reconstruir(filas, hist, '2026-10-05');
  assert.equal(antes.filas[1].retirada, false);
  assert.equal(antes.entregadoTallerEn, null);
  const despues = reconstruir(filas, hist, '2026-10-06');
  assert.equal(despues.filas[1].retirada, true);
  assert.equal(despues.entregadoTallerEn, '2026-10-03 10:00:00');
});

caso('sin historial: se usan las columnas actuales, siempre que no pasen del corte', () => {
  const filas = [fila(1, { estado: 'APROBADO', disenador_id: 7, fecha_asignacion: '2026-10-02 08:00:00', atraso_congelado_en: '2026-10-04 08:00:00' })];
  const extra = { estado: 'RECIBIDO', atraso_congelado_en: '2026-10-04 08:00:00' };
  const r = reconstruir(filas, [], '2026-10-31', extra);
  assert.equal(r.filas[0].disenadorId, 7);
  assert.equal(r.entregadoTallerEn, '2026-10-04 08:00:00');
  assert.equal(r.llegoAlAsesorEn, '2026-10-04 08:00:00');
  assert.deepEqual([...r.respaldos].sort(), ['aprobacion_columna', 'disenador_columna', 'llegada_columna']);
  const antes = reconstruir(filas, [], '2026-10-01', extra);
  assert.equal(antes.filas[0].disenadorId, null);
  assert.equal(antes.entregadoTallerEn, null);
  assert.equal(antes.llegoAlAsesorEn, null);
});

caso('con historial posterior al corte no se recurre a las columnas', () => {
  const filas = [fila(1, { estado: 'APROBADO', disenador_id: 7, atraso_congelado_en: '2026-10-02 08:00:00' })];
  const r = reconstruir(filas, [asignar(20, 1, 7), aprobar(21, 1, 7)], '2026-10-10');
  assert.equal(r.filas[0].disenadorId, null);
  assert.equal(r.filas[0].aprobadaEn, null);
});

caso('vale sin filas de taller ni historial: no entregado y sin fallar', () => {
  const r = reconstruir([], []);
  assert.equal(r.entregadoTallerEn, null);
  assert.deepEqual(r.filas, []);
});

console.log(`Reconstrucción desde el historial: ${casos} casos correctos.`);
