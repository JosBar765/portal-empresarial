// Reglas del reporte 6 «Vendedores y Tiendas».
// Sin base de datos ni servidor:  node scripts/reportes/probarReporteGerenciaVendedores.mjs
import assert from 'node:assert/strict';
const V = await import('../../public/modules/vales/js/views/reportes2/gerenciaVendedores.js');

let casos = 0;
const caso = (nombre, fn) => { try { fn(); casos++; } catch (error) { console.error(`[FALLO] ${nombre}`); throw error; } };

const vale = (id, tiendaId, asesorId, extra = {}) => ({ id, tiendaId, asesorId, fechaEntrega: '2026-10-10', llegoAlAsesorEn: null, urgente: false, esMod: false, ...extra });
const llego = (dia) => ({ llegoAlAsesorEn: `2026-10-${dia} 23:00:00` });
const nombresTienda = new Map([[1, 'Zona 10'], [2, 'Antigua']]);
const nombresPersona = new Map([[7, 'Beto'], [8, 'Ana'], [9, 'Carla'], [10, 'Dora']]);
const construir = (vales, extra = {}) => V.construirReporteVendedores({ vales, meta: 90, periodo: { desde: '2026-10-01', hasta: '2026-10-31' }, nombresTienda, nombresPersona, ...extra });

const VALES = [
  vale(1, 1, 7, llego('10')),                                  // el mismo día de entrega: a tiempo
  vale(2, 1, 7, { ...llego('11'), urgente: true }),            // tarde
  vale(3, 1, 8, { esMod: true }),                              // no recibido
  vale(4, 2, 7, { ...llego('09'), urgente: true, esMod: true }),
  vale(5, 2, 9)
];

const CIFRAS = ['creados', 'aTiempo', 'atrasados', 'noRecibidos', 'recibidos', 'urgentes', 'modificaciones'];
const sumar = (filas, clave) => filas.reduce((s, f) => s + f[clave], 0);

caso('totales: recibidos, atraso por día calendario y porcentajes', () => {
  const t = construir(VALES).totales;
  assert.deepEqual(CIFRAS.map(c => t[c]), [5, 2, 1, 2, 3, 2, 2]);
  assert.equal(t.cumplimiento, 66.67);
  assert.equal(t.porcentajeAtrasados, 33.33);
  assert.equal(t.porcentajeUrgentes, 40);
  assert.equal(t.porcentajeModificaciones, 40);
  assert.equal(t.meta, 90);
  assert.equal(t.diferenciaMeta, -23.33);
});

caso('asesores suman su tienda, tiendas suman los totales y las tres partes suman los creados', () => {
  const r = construir(VALES);
  for (const clave of CIFRAS) {
    assert.equal(sumar(r.tiendas, clave), r.totales[clave], clave);
    for (const t of r.tiendas) assert.equal(sumar(t.asesores, clave), t[clave], `${t.nombre} ${clave}`);
  }
  for (const f of [r.totales, ...r.tiendas, ...r.tiendas.flatMap(t => t.asesores)]) {
    assert.equal(f.aTiempo + f.atrasados + f.noRecibidos, f.creados);
  }
});

caso('orden por nombre y asesor repetido en cada tienda donde vendió', () => {
  const r = construir(VALES);
  assert.deepEqual(r.tiendas.map(t => t.nombre), ['Antigua', 'Zona 10']);
  assert.deepEqual(r.tiendas[1].asesores.map(a => a.nombre), ['Ana', 'Beto']);
  assert.deepEqual(r.tiendas[0].asesores.map(a => a.id), [7, 9]);
});

caso('sin recibidos o sin vales no hay porcentaje', () => {
  const r = construir([vale(1, 1, 7)]);
  assert.equal(r.totales.cumplimiento, null);
  assert.equal(r.totales.porcentajeAtrasados, null);
  assert.equal(r.totales.diferenciaMeta, null);
  assert.equal(r.totales.porcentajeUrgentes, 0);
  assert.equal(construir([]).totales.porcentajeUrgentes, null);
});

caso('menos de 1% lleva dos decimales', () => {
  const muchos = Array.from({ length: 300 }, (_, i) => vale(i + 1, 1, 7, { urgente: i === 0 }));
  assert.equal(construir(muchos).totales.porcentajeUrgentes, 0.33);
});

caso('cumplimiento: un 89.5% no se muestra como la meta de 90', () => {
  const vales = Array.from({ length: 200 }, (_, i) => vale(i + 1, 1, 7, llego(i < 179 ? '10' : '11')));
  const r = construir(vales);
  for (const f of [r.totales, r.tiendas[0], r.tiendas[0].asesores[0]]) assert.equal(f.cumplimiento, 89.5);
  assert.equal(r.totales.porcentajeAtrasados, 10.5);
});

caso('filtros de tienda y asesor acotan filas y totales', () => {
  assert.equal(construir(VALES, { tiendaSel: new Set([2]) }).totales.creados, 2);
  const r = construir(VALES, { asesorSel: new Set([7]) });
  assert.equal(r.totales.creados, 3);
  assert.deepEqual(r.tiendas.flatMap(t => t.asesores.map(a => a.id)), [7, 7]);
});

caso('un alcance sin tiendas no muestra nada', () => {
  const r = construir(VALES, { tiendaSel: new Set(), personal: [{ id: 10, tiendaId: 1 }] });
  assert.deepEqual(r.tiendas, []);
  assert.equal(r.totales.creados, 0);
});

caso('personal sin vales: respeta filtros y no duplica', () => {
  const personal = [{ id: 10, tiendaId: 2 }, { id: 7, tiendaId: 1 }, { id: 8, tiendaId: null }];
  const r = construir(VALES, { personal });
  assert.deepEqual(r.tiendas[0].asesores.map(a => [a.id, a.creados]), [[7, 1], [9, 1], [10, 0]]);
  assert.equal(r.tiendas[1].creados, 3);
  assert.equal(r.totales.creados, 5);
  assert.deepEqual(construir([], { personal, tiendaSel: new Set([1]), asesorSel: new Set([10]) }).tiendas, []);
});

caso('gráficas: por tienda y recepción global', () => {
  const r = construir(VALES);
  assert.deepEqual([r.grafica.nivel, r.grafica.sujeto], ['grupo', null]);
  assert.deepEqual(r.grafica.items, [
    { id: 2, nombre: 'Antigua', creados: 2, urgentes: 1, modificaciones: 1 },
    { id: 1, nombre: 'Zona 10', creados: 3, urgentes: 1, modificaciones: 1 }
  ]);
  assert.deepEqual(r.grafica.recepcion, { total: 5, aTiempo: 2, atrasados: 1, noRecibidos: 2 });
});

const PLANTILLA = [
  { id: 7, nombre: 'Beto', tiendaId: 1 }, { id: 8, nombre: 'Ana', tiendaId: 1 }, { id: 10, nombre: 'Dora', tiendaId: 1 },
  { id: 9, nombre: 'Carla', tiendaId: 2 }
];
const barras = (items) => items.map(i => [i.nombre, i.creados, i.urgentes, i.modificaciones]);

caso('una sola tienda: gráfica por asesor, todos, que suma las tarjetas; la tabla no cambia', () => {
  const r = construir(VALES, { tiendaSel: new Set([1]), plantilla: PLANTILLA });
  assert.deepEqual([r.grafica.nivel, r.grafica.sujeto], ['persona', 'Zona 10']);
  assert.deepEqual(barras(r.grafica.items), [['Ana', 1, 0, 1], ['Beto', 2, 1, 0], ['Dora', 0, 0, 0]]);
  assert.deepEqual(r.tiendas[0].asesores.map(a => a.id), [8, 7]);
  for (const clave of ['creados', 'urgentes', 'modificaciones']) assert.equal(sumar(r.grafica.items, clave), r.totales[clave], clave);
  const elegidos = construir(VALES, { tiendaSel: new Set([1]), asesorSel: new Set([7, 10]), plantilla: PLANTILLA });
  assert.deepEqual(elegidos.grafica.items.map(i => i.nombre), ['Beto', 'Dora']);
});

caso('un solo asesor: evolución semanal que suma las tarjetas y cruza de mes', () => {
  const vales = [...VALES, vale(6, 1, 7, { fechaEntrega: '2026-10-01', urgente: true })];
  const r = construir(vales, { asesorSel: new Set([7]), periodo: { desde: '2026-10-01', hasta: '2026-10-14' } });
  assert.deepEqual([r.grafica.nivel, r.grafica.sujeto], ['semana', 'Beto']);
  assert.deepEqual(r.grafica.items.map(i => [i.id, i.creados, i.urgentes]), [['2026-09-28', 1, 1], ['2026-10-05', 3, 2], ['2026-10-12', 0, 0]]);
  for (const clave of ['creados', 'urgentes', 'modificaciones']) assert.equal(sumar(r.grafica.items, clave), r.totales[clave], clave);
  assert.equal(r.grafica.recepcion.total, r.totales.creados);
});

caso('varios asesores sin elegir tienda: una barra por asesor, sumando todas sus tiendas', () => {
  const r = construir(VALES, { asesorSel: new Set([7, 9]), plantilla: PLANTILLA });
  assert.deepEqual([r.grafica.nivel, r.grafica.sujeto], ['persona', null]);
  assert.deepEqual(barras(r.grafica.items), [['Beto', 3, 2, 1], ['Carla', 1, 0, 0]]);
});

caso('vencido sin recibir cuenta con atraso; sin recibir queda solo para los que siguen en plazo', () => {
  const periodo = { desde: '2026-10-01', hasta: '2026-10-31', corte: '2026-10-20' };
  const t = construir([
    vale(1, 1, 7, llego('10')),                                // a tiempo
    vale(2, 1, 7),                                             // entrega el 10, corte el 20: vencido sin recibir
    vale(3, 1, 7, { fechaEntrega: '2026-10-20' }),             // entrega el día del corte: todavía en plazo
    vale(4, 1, 7, { fechaEntrega: '2026-10-25' })              // entrega futura: en plazo
  ], { periodo }).totales;
  assert.deepEqual([t.creados, t.aTiempo, t.atrasados, t.noRecibidos], [4, 1, 1, 2]);
  assert.equal(t.cumplimiento, 50);
  assert.equal(t.porcentajeAtrasados, 50);
});

console.log(`OK: ${casos} casos`);
