// Piezas puras de la pantalla de los reportes 5 y 6 (formato, color, búsqueda y HTML). Sin base de datos ni navegador:
// node scripts/reportes/probarGerenciaPantalla.mjs
import assert from 'node:assert/strict';

const base = new URL('../../public/modules/vales/js/views/reportes2/', import.meta.url);
const F = await import(new URL('gerenciaFormato.js', base).href);
const { htmlCumplimientoTalleres } = await import(new URL('cumplimientoTalleresVista.js', base).href);

let casos = 0;
const caso = (nombre, fn) => { fn(); casos++; console.log(`ok - ${nombre}`); };

caso('porcentajes con dos decimales, <0.01% y raya', () => {
  assert.equal(F.textoPorcentaje(79), '79.00%');
  assert.equal(F.textoPorcentaje(0), '0.00%');
  assert.equal(F.textoPorcentaje(0.4), '0.40%');
  assert.equal(F.textoPorcentaje(0.004), '<0.01%');
  assert.equal(F.textoPorcentaje(null), '—');
  assert.equal(F.textoPorcentaje(undefined), '—');
});

caso('días y diferencia contra la meta', () => {
  assert.equal(F.textoDias(1), '1 día');
  assert.equal(F.textoDias(2), '2 días');
  assert.equal(F.textoDias(null), '—');
  assert.equal(F.textoDiferencia(-11), '−11.00 puntos');
  assert.equal(F.textoDiferencia(1), '+1.00 punto');
  assert.equal(F.textoDiferencia(0), '0.00 puntos');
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
  totales: { ...cifra(), meta: 90, diferenciaMeta: -40, metaEfectividad: 80, diferenciaMetaEfectividad: -30 },
  talleres: [{ id: 1, nombre: '<b>Taller</b>', ...cifra(), disenadores: [{ id: 7, nombre: 'Ana "A"', ...cifra({ recibidos: null, rechazosIngreso: null }) }] }],
  sinAsignar: { id: 0, nombre: 'Sin asignar', ...cifra({ cumplimiento: null, promedioAtraso: null }) },
  nivel: 'grupo', sujeto: null, resumenFiltros: ['Talleres: Todos', 'Diseñadores: <Todos>'],
  ingreso: [{ id: 1, nombre: '<b>Taller</b>', recibidos: 5, rechazosIngreso: 1 }],
  grafica: [{ id: 1, nombre: '<b>Taller</b>', total: 4, aTiempo: 1, atrasados: 1, pendientesEnTiempo: 1, pendientesAtrasados: 1, cumplimiento: 50, recibidos: 5, rechazosIngreso: 1, conPropuesta: 2, propuestasRechazadas: 0 },
    { id: 0, nombre: 'Sin asignar', total: 1, aTiempo: 0, atrasados: 0, pendientesEnTiempo: 1, pendientesAtrasados: 0, cumplimiento: null, recibidos: null, rechazosIngreso: null, conPropuesta: 0, propuestasRechazadas: 0 }]
};
const periodo = { tipo: 'mes', fecha: '2026-10-01' };

caso('HTML: la tarjeta de efectividad va tras Entregados con su meta y su color', () => {
  const tarjetas = (extra = {}) => {
    const h = htmlCumplimientoTalleres({ ...datos, totales: { ...datos.totales, ...extra } }, periodo);
    return h.slice(h.indexOf('rger-tarjetas'), h.indexOf('rger-par-graficas'));
  };
  const html = tarjetas();
  assert.ok(html.indexOf('>Entregados<') < html.indexOf('% Efectividad') && html.indexOf('% Efectividad') < html.indexOf('>Pendientes<'));
  assert.ok(html.includes('De 4 asignados') && !html.includes('de efectividad'));
  assert.ok(html.includes('Meta 80.00% · −30.00 puntos'));
  const colorDe = (h) => (/rger-tono--(\w+)">[^<]*<\/span>\s*<span class="rger-tarjeta-detalle">Meta 80.00%/.exec(h) || [])[1];
  assert.equal(colorDe(tarjetas()), 'rojo');                                                    // 50 < 70
  assert.equal(colorDe(tarjetas({ efectividad: 75, diferenciaMetaEfectividad: -5 })), 'ambar'); // desde 70
  assert.equal(colorDe(tarjetas({ efectividad: 80, diferenciaMetaEfectividad: 0 })), 'verde');  // en la meta
  const vacia = tarjetas({ efectividad: null, asignados: 0, diferenciaMetaEfectividad: null });
  assert.ok(vacia.includes('De 0 asignados') && vacia.includes('>Meta 80.00%</span>') && !colorDe(vacia));
});

caso('HTML: nueve tarjetas, texto del servidor escapado, corte y total', () => {
  const html = htmlCumplimientoTalleres(datos, periodo);
  assert.equal((html.match(/class="rger-tarjeta"/g) || []).length, 9);
  assert.ok(!html.includes('<b>Taller</b>'));
  assert.ok(html.includes('&lt;b&gt;Taller&lt;/b&gt;'));
  assert.ok(html.includes('Datos al 31/10/2026'));
  assert.ok(html.includes('Total general'));
  // Los rechazos al ingreso no se muestran en ninguna parte.
  assert.ok(!/rechazados al ingreso|rechazo al ingreso/i.test(html));
  assert.ok(html.includes('Propuestas rechazadas'));
  assert.ok(!/\son[a-z]+=/i.test(html));
});

caso('HTML: la comparación al ingreso está oculta; la de propuestas usa su base y no hay selector', () => {
  const html = htmlCumplimientoTalleres(datos, periodo, { vista: 'ingreso' });
  assert.ok(!html.includes('data-panel-rechazos="ingreso"') && !html.includes('data-vista-rechazos'));
  assert.ok(html.includes('data-panel-rechazos="propuesta">'));
  const panel = html.split('data-panel-rechazos="propuesta"')[1].split('</ul>')[0];
  assert.ok(!panel.includes('Sin asignar') && panel.includes('Vales con propuesta entregada: 2'));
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

caso('HTML: cada filtro es una pastilla y las cifras quedan solo en los contadores', () => {
  const html = htmlCumplimientoTalleres({ ...datos, periodo: { ...datos.periodo, titulo: 'Fecha de entrega: Octubre 2026' } }, periodo);
  assert.deepEqual([...html.matchAll(/<li class="rger-pastilla">([^<]*)<\/li>/g)].map(m => m[1]), ['Talleres: Todos', 'Diseñadores: &lt;Todos&gt;', 'Fecha de entrega: Octubre 2026']);
  assert.ok(!/asignaciones|vales? únicos?/.test(html.slice(html.indexOf('rger-mostrando'), html.indexOf('rger-tarjetas'))));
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
  resumenFiltros: ['Tiendas: Todas', 'Asesores: Todos'],
  grafica: {
    nivel: 'grupo', sujeto: null,
    items: [{ id: 1, nombre: '<i>MTC</i>', creados: 73, urgentes: 19, modificaciones: 18 }],
    recepcion: { total: 236, aTiempo: 173, atrasados: 52, noRecibidos: 11 }
  }
};

caso('R6: cinco tarjetas, resumen, recepción sobre recibidos y texto escapado', () => {
  const html = htmlVendedoresTiendas(datosVend, periodo);
  assert.equal((html.match(/class="rger-tarjeta"/g) || []).length, 5);
  for (const texto of ['52 / 11', '225 vencidos o recibidos<', '77.00% de 225 vencidos o recibidos', '23.00% de 225 vencidos o recibidos', '24.00% de los creados',
    'sobre los 225 vales vencidos o recibidos', '173 · 77.00%', '52 · 23.00%', '11 vales', 'Total general', 'Recibidos a tiempo', 'Pendientes aún en plazo', 'Modificaciones']) {
    assert.ok(html.includes(texto), texto);
  }
  assert.ok(!html.includes('<i>MTC</i>'));
  assert.ok(html.includes('&lt;i&gt;MTC&lt;/i&gt;'));
  assert.ok(!/son[a-z]+=/i.test(html));
});

caso('R6: la columna a tiempo se colorea con la meta general', () => {
  const html = htmlVendedoresTiendas(datosVend, periodo);
  assert.ok(html.includes('<td class="rger-tono--ambar">81.00%</td>'));
  assert.ok(html.includes('<td class="rger-tono--verde">96.00%</td>'));
  assert.ok(html.includes('<td class="rger-tono--rojo">65.00%</td>'));
  assert.ok(htmlVendedoresTiendas({ ...datosVend, totales: { ...datosVend.totales, meta: 80 } }, periodo).includes('<td class="rger-tono--verde">81.00%</td>'));
});

caso('R6: sin recibidos muestra raya y lo dice; sin tiendas es el estado vacío', () => {
  const nada = vendedor({ creados: 0, aTiempo: 0, atrasados: 0, recibidos: 0, urgentes: 0, modificaciones: 0, cumplimiento: null, porcentajeAtrasados: null, porcentajeUrgentes: null, porcentajeModificaciones: null });
  const html = htmlVendedoresTiendas({ ...datosVend, totales: { ...nada, meta: 90 }, grafica: { nivel: 'grupo', items: [], recepcion: { total: 0, aTiempo: 0, atrasados: 0, noRecibidos: 0 } } }, periodo);
  assert.ok(html.includes('Sin vales vencidos o recibidos'));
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

caso('semana, tasa y cumplimiento para los textos emergentes', () => {
  assert.equal(F.nombreSemana('2026-09-28'), 'Sem 28/09');
  assert.equal(F.textoTasa(1, 5), '20.00%');
  assert.equal(F.textoTasa(2, 3), '66.67%');
  assert.equal(F.textoTasa(1, 400), '0.25%');
  assert.equal(F.textoTasa(0, 0), '—');
  assert.equal(F.tipCumplimiento({ cumplimiento: 85, aTiempo: 17, atrasados: 3 }), '85.00% (17 a tiempo de 20 entregados)');
  assert.equal(F.tipCumplimiento({ cumplimiento: null, aTiempo: 0, atrasados: 0 }), '— (0 a tiempo de 0 entregados)');
});

caso('R5: «Pendientes» muestra atrasados y al día', () => {
  const html = htmlCumplimientoTalleres(datos, periodo);
  assert.ok(html.includes('1 atrasado · 1 al día'));
});

const enNivel = (nivel, sujeto, grafica = datos.grafica, extra = {}) => htmlCumplimientoTalleres({ ...datos, nivel, sujeto, grafica, ...extra }, periodo);

caso('R5: títulos por nivel, nota de ingreso y semanas rotuladas', () => {
  const grupo = enNivel('grupo', null);
  for (const t of ['Estado de vales por taller', '% Cumplimiento por taller', 'Rechazos por taller']) assert.ok(grupo.includes(t), t);
  const persona = enNivel('persona', 'Taller <A>');
  for (const t of ['Estado de vales por diseñador', '% Cumplimiento por diseñador', 'Rechazos por diseñador · Taller &lt;A&gt;']) assert.ok(persona.includes(t), t);
  const lunes = { ...datos.grafica[0], id: '2026-09-28', nombre: null };
  const semana = enNivel('semana', 'Ana', [lunes], { ingreso: [lunes], disenadorIds: [7] });
  assert.ok(!/ingreso (del|de todo)/i.test(semana));
  assert.ok(enNivel('persona', null).includes('Rechazos por diseñador<'));
  for (const t of ['Evolución semanal — Ana', '% Cumplimiento semanal', 'Semanal · Ana', 'Sem 28/09']) assert.ok(semana.includes(t), t);
});

caso('R5: la vista de rechazos con su título, su tasa y sus colores', () => {
  const html = htmlCumplimientoTalleres({ ...datos, totales: { ...datos.totales, porcentajePropuestasRechazadas: 0, propuestasRechazadas: 0, conPropuesta: 2 } }, periodo);
  const panel = (clave) => html.split(`data-panel-rechazos="${clave}"`)[1].split('</ul>')[0];
  assert.ok(panel('propuesta').includes('Tasa de propuestas rechazadas: 0.00% (0 de 2)'));
  assert.ok(panel('propuesta').includes('rger-color--verde') && panel('propuesta').includes('rger-color--rojo'));
  assert.ok(panel('propuesta').includes('<h4'));
});

caso('interacciones: emergentes sin title, leyendas como botones, «Mostrando» y «Limpiar filtros»', () => {
  const html = htmlCumplimientoTalleres(datos, periodo);
  assert.ok(html.includes('data-tip="&lt;b&gt;Taller&lt;/b&gt;\nEntregados a tiempo: 1\nEntregados atrasados: 1\nPendientes en tiempo: 1\nPendientes atrasados: 1"'));
  assert.ok(html.includes('50.00% (1 a tiempo de 2 entregados)'));
  assert.ok(html.includes('Tasa: 0.00%'));
  assert.ok(!/<li[^>]*\stitle=/.test(html));
  assert.ok(/<button type="button" data-serie="verde" aria-pressed="true"/.test(html));
  assert.ok(html.includes('Mostrando:') && html.includes('Diseñadores: &lt;Todos&gt;') && !html.includes('4 asignaciones'));
  assert.ok(html.includes('data-limpiar') && html.includes('Limpiar filtros'));
  const vacio = htmlCumplimientoTalleres({ ...datos, talleres: [], sinAsignar: null, grafica: [] }, periodo);
  assert.ok(vacio.includes('data-limpiar'));
});

caso('R6: título del volumen por nivel y línea «Mostrando»', () => {
  const con = (nivel, sujeto, items) => htmlVendedoresTiendas({ ...datosVend, grafica: { ...datosVend.grafica, nivel, sujeto, items } }, periodo);
  assert.ok(con('grupo', null, datosVend.grafica.items).includes('Volumen comercial por tienda'));
  assert.ok(con('persona', 'MTC', datosVend.grafica.items).includes('Asesores — MTC'));
  const semana = con('semana', 'Ana', [{ id: '2026-10-05', creados: 2, urgentes: 0, modificaciones: 1 }]);
  assert.ok(semana.includes('Evolución semanal — Ana') && semana.includes('Sem 05/10'));
  assert.ok(semana.includes('Mostrando:') && semana.includes('Tiendas: Todas') && semana.includes('data-limpiar'));
  assert.ok(semana.includes('data-tip="Sem 05/10\nCreados: 2\nUrgentes: 0\nModificaciones: 1"'));
});

console.log(`${casos} casos correctos`);
