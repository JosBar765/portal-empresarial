// Piezas puras de la pantalla de los reportes 5 y 6 (formato, color, búsqueda y HTML). Sin base de datos ni navegador:
// node scripts/reportes/probarGerenciaPantalla.mjs
import assert from 'node:assert/strict';

const base = new URL('../../public/modules/vales/js/views/reportes2/', import.meta.url);
const F = await import(new URL('gerenciaFormato.js', base).href);
const { htmlCumplimientoTalleres } = await import(new URL('cumplimientoTalleresVista.js', base).href);

let casos = 0;
const caso = (nombre, fn) => { fn(); casos++; console.log(`ok - ${nombre}`); };

caso('porcentajes enteros, <1% y raya', () => {
  assert.equal(F.textoPorcentaje(79), '79%');
  assert.equal(F.textoPorcentaje(0), '0%');
  assert.equal(F.textoPorcentaje(0.4), '<1%');
  assert.equal(F.textoPorcentaje(null), '—');
  assert.equal(F.textoPorcentaje(undefined), '—');
});

caso('días y diferencia contra la meta', () => {
  assert.equal(F.textoDias(1), '1 día');
  assert.equal(F.textoDias(2), '2 días');
  assert.equal(F.textoDias(null), '—');
  assert.equal(F.textoDiferencia(-11), '−11 puntos');
  assert.equal(F.textoDiferencia(1), '+1 punto');
  assert.equal(F.textoDiferencia(0), '0 puntos');
  assert.equal(F.textoDiferencia(null), '');
});

caso('color: verde desde la meta, ámbar desde 70, rojo debajo', () => {
  assert.equal(F.nivelCumplimiento(90, 90), 'verde');
  assert.equal(F.nivelCumplimiento(89, 90), 'ambar');
  assert.equal(F.nivelCumplimiento(70, 90), 'ambar');
  assert.equal(F.nivelCumplimiento(69, 90), 'rojo');
  assert.equal(F.nivelCumplimiento(0.5, 90), 'rojo');
  assert.equal(F.nivelCumplimiento(65, 60), 'verde');
  assert.equal(F.nivelCumplimiento(null, 90), '');
});

const grupos = [
  { nombre: 'Diseño', hijos: [{ nombre: 'Ana López' }, { nombre: 'Beto' }] },
  { nombre: 'Protextil', hijos: [{ nombre: 'Carla' }] },
  { nombre: 'Sin asignar', hijos: [] }
];

caso('sin búsqueda todo se ve, salvo lo plegado', () => {
  assert.deepEqual(F.vistaJerarquia(grupos, { plegados: new Set([1]) }), [
    { visible: true, abierto: true, hijos: [true, true] },
    { visible: true, abierto: false, hijos: [false] },
    { visible: true, abierto: true, hijos: [] }
  ]);
});

caso('buscar ignora tildes; el taller trae a todos y el diseñador solo a sí mismo', () => {
  const porHijo = F.vistaJerarquia(grupos, { busqueda: 'lopez' });
  assert.deepEqual(porHijo.map(g => g.visible), [true, false, false]);
  assert.deepEqual(porHijo[0].hijos, [true, false]);
  const porGrupo = F.vistaJerarquia(grupos, { busqueda: 'DISENO' });
  assert.deepEqual(porGrupo[0].hijos, [true, true]);
  assert.equal(F.vistaJerarquia(grupos, { busqueda: 'zzz' }).some(g => g.visible), false);
});

const cifra = (extra = {}) => ({
  asignados: 4, valesUnicos: 3, entregados: 2, efectividad: 50, pendientes: 2, pendientesAtrasados: 1, aTiempo: 1, atrasados: 1,
  porcentajeAtrasados: 50, cumplimiento: 50, promedioAtraso: 2, recibidos: 5, rechazosIngreso: 1, porcentajeRechazosIngreso: 0.4,
  propuestasRechazadas: 0, porcentajePropuestasRechazadas: 0, ...extra
});
const datos = {
  periodo: { cerrado: true, etiquetaCorte: 'Datos al 31/10/2026' },
  totales: { ...cifra(), meta: 90, diferenciaMeta: -40 },
  talleres: [{ id: 1, nombre: '<b>Taller</b>', ...cifra(), disenadores: [{ id: 7, nombre: 'Ana "A"', ...cifra({ recibidos: null, rechazosIngreso: null }) }] }],
  sinAsignar: { id: 0, nombre: 'Sin asignar', ...cifra({ cumplimiento: null, promedioAtraso: null }) },
  grafica: [{ id: 1, nombre: '<b>Taller</b>', total: 4, aTiempo: 1, atrasados: 1, pendientesEnTiempo: 1, pendientesAtrasados: 1, cumplimiento: 50, recibidos: 5, rechazosIngreso: 1, conPropuesta: 2, propuestasRechazadas: 0 },
    { id: 0, nombre: 'Sin asignar', total: 1, aTiempo: 0, atrasados: 0, pendientesEnTiempo: 1, pendientesAtrasados: 0, cumplimiento: null, recibidos: null, rechazosIngreso: null, conPropuesta: 0, propuestasRechazadas: 0 }]
};
const periodo = { tipo: 'mes', fecha: '2026-10-01' };

caso('HTML: ocho tarjetas, texto del servidor escapado, corte y total', () => {
  const html = htmlCumplimientoTalleres(datos, periodo);
  assert.equal((html.match(/class="rger-tarjeta"/g) || []).length, 8);
  assert.ok(!html.includes('<b>Taller</b>'));
  assert.ok(html.includes('&lt;b&gt;Taller&lt;/b&gt;'));
  assert.ok(html.includes('Datos al 31/10/2026'));
  assert.ok(html.includes('Total general'));
  assert.ok(html.includes('&lt;1%'));
  assert.ok(!/\son[a-z]+=/i.test(html));
});

caso('HTML: rechazos al ingreso sin «Sin asignar»; la vista de propuestas usa su base', () => {
  const html = htmlCumplimientoTalleres(datos, periodo);
  const panel = (clave) => html.split(`data-panel-rechazos="${clave}"`)[1].split('</ul>')[0];
  assert.ok(!panel('ingreso').includes('Sin asignar'));
  assert.ok(panel('propuesta').includes('Sin asignar'));
  assert.ok(panel('propuesta').includes('Vales con propuesta entregada 2'));
});

caso('HTML: período en curso no anuncia corte cerrado', () => {
  const html = htmlCumplimientoTalleres({ ...datos, periodo: { cerrado: false, etiquetaCorte: 'Datos al 05/10/2026' } }, periodo);
  assert.ok(html.includes('Período en curso'));
  assert.ok(!html.includes('Período cerrado'));
});

caso('HTML: sin talleres ni sin asignar es el estado vacío; fuera del mes ofrece verlo', () => {
  const vacio = { ...datos, talleres: [], sinAsignar: null, grafica: [] };
  assert.ok(!htmlCumplimientoTalleres(vacio, periodo).includes('rep2-ver-mes'));
  const html = htmlCumplimientoTalleres(vacio, { tipo: 'dia', fecha: '2026-10-01' });
  assert.ok(html.includes('rep2-ver-mes'));
  assert.ok(!html.includes('rger-tarjeta'));
});

const { htmlVendedoresTiendas } = await import(new URL('vendedoresTiendasVista.js', base).href);

const vendedor = (extra = {}) => ({
  creados: 31, aTiempo: 20, atrasados: 11, noRecibidos: 0, urgentes: 7, modificaciones: 7, recibidos: 31,
  cumplimiento: 65, porcentajeAtrasados: 35, porcentajeUrgentes: 23, porcentajeModificaciones: 23, ...extra
});
const totalesVend = vendedor({ creados: 236, aTiempo: 173, atrasados: 52, noRecibidos: 11, urgentes: 57, modificaciones: 54, recibidos: 225, cumplimiento: 77, porcentajeAtrasados: 23, porcentajeUrgentes: 24 });
const datosVend = {
  periodo: { cerrado: true, etiquetaCorte: 'Datos al 31/10/2026' },
  totales: { ...totalesVend, meta: 90, diferenciaMeta: -13 },
  tiendas: [{ id: 1, nombre: '<i>MTC</i>', ...vendedor({ cumplimiento: 81 }), asesores: [{ id: 5, nombre: 'Asesor "2"', ...vendedor({ cumplimiento: 96 }) }, { id: 6, nombre: 'Asesor 1', ...vendedor() }] }],
  grafica: {
    tiendas: [{ id: 1, nombre: '<i>MTC</i>', creados: 73, urgentes: 19, modificaciones: 18 }],
    recepcion: { total: 236, aTiempo: 173, atrasados: 52, noRecibidos: 11 }
  }
};

caso('R6: cinco tarjetas, resumen, recepción sobre recibidos y texto escapado', () => {
  const html = htmlVendedoresTiendas(datosVend, periodo);
  assert.equal((html.match(/class="rger-tarjeta"/g) || []).length, 5);
  for (const texto of ['236 vales creados', '52 / 11', '77% de los recibidos', '23% de los recibidos con atraso', '24% de los creados',
    'sobre los 225 vales recibidos', '173 · 77%', '52 · 23%', '11 vales', 'Total general', 'Recibidos sin atraso', 'Modificaciones']) {
    assert.ok(html.includes(texto), texto);
  }
  assert.ok(!html.includes('<i>MTC</i>'));
  assert.ok(html.includes('&lt;i&gt;MTC&lt;/i&gt;'));
  assert.ok(!/son[a-z]+=/i.test(html));
});

caso('R6: la columna a tiempo se colorea con la meta general', () => {
  const html = htmlVendedoresTiendas(datosVend, periodo);
  assert.ok(html.includes('<td class="rger-tono--ambar">81%</td>'));
  assert.ok(html.includes('<td class="rger-tono--verde">96%</td>'));
  assert.ok(html.includes('<td class="rger-tono--rojo">65%</td>'));
  assert.ok(htmlVendedoresTiendas({ ...datosVend, totales: { ...datosVend.totales, meta: 80 } }, periodo).includes('<td class="rger-tono--verde">81%</td>'));
});

caso('R6: sin recibidos muestra raya y lo dice; sin tiendas es el estado vacío', () => {
  const nada = vendedor({ creados: 0, aTiempo: 0, atrasados: 0, recibidos: 0, urgentes: 0, modificaciones: 0, cumplimiento: null, porcentajeAtrasados: null, porcentajeUrgentes: null, porcentajeModificaciones: null });
  const html = htmlVendedoresTiendas({ ...datosVend, totales: { ...nada, meta: 90 }, grafica: { tiendas: [], recepcion: { total: 0, aTiempo: 0, atrasados: 0, noRecibidos: 0 } } }, periodo);
  assert.ok(html.includes('Sin vales recibidos'));
  assert.ok(html.includes('Sin vales creados'));
  assert.ok(html.includes('0 · —'));
  const vacio = htmlVendedoresTiendas({ ...datosVend, tiendas: [] }, periodo);
  assert.ok(vacio.includes('rep-estado') && !vacio.includes('rger-tarjeta'));
});

caso('meta: solo un entero de 1 a 100', () => {
  assert.equal(F.leerMeta(' 90 '), 90);
  assert.equal(F.leerMeta('1'), 1);
  assert.equal(F.leerMeta('100'), 100);
  for (const malo of ['', '0', '101', '90.5', '-5', '1e2', 'abc', null]) assert.equal(F.leerMeta(malo), null, String(malo));
});

console.log(`${casos} casos correctos`);
