// Reglas del reporte 5 «Talleres de Diseño y Cumplimiento» y de la meta de cumplimiento.
// Sin base de datos ni servidor:  node scripts/reportes/probarReporteGerenciaTalleres.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
// Corte y meta viven en el servidor; el cálculo, en el navegador.
const R = { ...require('../../src/modules/vales/services/reporteGerenciaReglas.js'), ...await import('../../public/modules/vales/js/views/reportes2/gerenciaReglas.js') };
const T = await import('../../public/modules/vales/js/views/reportes2/gerenciaTalleres.js');

let casos = 0;
const caso = (nombre, fn) => { try { fn(); casos++; } catch (error) { console.error(`[FALLO] ${nombre}`); throw error; } };

const fila = (tallerId, disenadorId, extra = {}) => ({ tallerId, disenadorId, retirada: false, aprobadaEn: null, rechazosIngreso: 0, propuestasRechazadas: [], ...extra });
const vale = (id, fechaEntrega, filas, extra = {}) => ({ id, fechaEntrega, filas, entregadoTallerEn: null, llegoAlAsesorEn: null, ...extra });
const entregado = (dia, llego = dia) => ({ entregadoTallerEn: `2026-10-${dia} 10:00:00`, llegoAlAsesorEn: `2026-10-${llego} 10:00:00` });
const nombresTaller = new Map([[1, 'Diseño'], [2, 'Protextil']]);
const nombresPersona = new Map([[7, 'Ana'], [8, 'Beto'], [9, 'Carla']]);
const construir = (vales, extra = {}) => T.construirReporteTalleres({ vales, corte: '2026-10-31', meta: 90, periodo: { desde: '2026-10-01', hasta: '2026-10-31' }, nombresTaller, nombresPersona, ...extra });

const VALES = [
  vale(1, '2026-10-10', [fila(1, 7, { rechazosIngreso: 3 })], entregado('09')), // a tiempo
  vale(2, '2026-10-10', [fila(1, 7), fila(2, 9)], entregado('13')),              // compartido: 3 días tarde en ambos
  vale(3, '2026-10-20', [fila(1, 8)]),                                           // pendiente atrasado
  vale(4, '2026-10-31', [fila(1, null)]),                                        // sin asignar, vence el día del corte
  vale(5, '2026-10-15', [fila(2, null, { rechazosIngreso: 1, propuestasRechazadas: [{ disenadorId: 9 }, { disenadorId: 9 }] })])
];

caso('tarjetas: unidad vale por taller y vales únicos aparte', () => {
  const t = construir(VALES).totales;
  assert.equal(t.asignados, 6);
  assert.equal(t.valesUnicos, 5);
  assert.equal(t.entregados, 3);
  assert.equal(t.efectividad, 50);
  assert.equal(t.pendientes, 3);
  assert.equal(t.pendientesAtrasados, 2); // el que vence el día del corte aún no está atrasado
  assert.equal(t.aTiempo, 1);
  assert.equal(t.atrasados, 2);
  assert.equal(t.porcentajeAtrasados, 66.67);
  assert.equal(t.cumplimiento, 33.33);
  assert.equal(t.meta, 90);
  assert.equal(t.diferenciaMeta, -56.67);
  assert.equal(t.promedioAtraso, 3);
  assert.equal(t.recibidos, 6);
  assert.equal(t.rechazosIngreso, 2);  // una vez por vale y taller
  assert.equal(t.propuestasRechazadas, 1);
});

caso('las filas suman los totales y entregados = a tiempo + atrasados', () => {
  const r = construir(VALES);
  const filas = [...r.talleres, r.sinAsignar];
  for (const clave of ['asignados', 'entregados', 'pendientes', 'pendientesAtrasados', 'aTiempo', 'atrasados', 'recibidos', 'rechazosIngreso', 'propuestasRechazadas']) {
    assert.equal(filas.reduce((s, f) => s + f[clave], 0), r.totales[clave], clave);
  }
  for (const f of [...filas, r.totales]) assert.equal(f.entregados, f.aTiempo + f.atrasados);
  for (const taller of r.talleres) {
    for (const clave of ['asignados', 'entregados', 'pendientes', 'aTiempo', 'atrasados']) {
      assert.equal(taller.disenadores.reduce((s, d) => s + d[clave], 0), taller[clave], `${taller.nombre} ${clave}`);
    }
  }
});

caso('Sin asignar es un grupo aparte y los rechazos quedan en su taller', () => {
  const r = construir(VALES);
  assert.equal(r.sinAsignar.asignados, 2);
  assert.deepEqual([r.sinAsignar.recibidos, r.sinAsignar.rechazosIngreso, r.sinAsignar.porcentajeRechazosIngreso], [null, null, null]);
  assert.equal(r.sinAsignar.propuestasRechazadas, 0);
  const protextil = r.talleres.find(t => t.id === 2);
  assert.equal(protextil.asignados, 1);
  assert.equal(protextil.recibidos, 2);
  assert.equal(protextil.rechazosIngreso, 1);
  assert.equal(protextil.propuestasRechazadas, 1);
  const carla = protextil.disenadores.find(d => d.id === 9);
  assert.equal(carla.propuestasRechazadas, 1);
  assert.equal(carla.rechazosIngreso, null);
});

caso('gráfica por taller, con Sin asignar al final', () => {
  const { grafica } = construir(VALES);
  assert.deepEqual(grafica.map(g => g.id), [1, 2, 0]);
  assert.deepEqual(grafica[0], { id: 1, nombre: 'Diseño', total: 3, aTiempo: 1, atrasados: 1, pendientesEnTiempo: 0, pendientesAtrasados: 1, cumplimiento: 50, recibidos: 4, rechazosIngreso: 1, conPropuesta: 2, propuestasRechazadas: 0 });
});

caso('entregado al taller pero sin llegar al asesor: el atraso sigue hasta el corte', () => {
  const t = construir([vale(1, '2026-10-10', [fila(1, 7)], { entregadoTallerEn: '2026-10-09 10:00:00' })]).totales;
  assert.equal(t.atrasados, 1);
  assert.equal(t.promedioAtraso, 21);
});

caso('taller quitado: solo cuenta como recibido y rechazado al ingreso', () => {
  const r = construir([vale(1, '2026-10-10', [fila(1, 7), fila(2, null, { retirada: true, rechazosIngreso: 1 })], entregado('09'))]);
  assert.equal(r.totales.asignados, 1);
  assert.equal(r.totales.recibidos, 2);
  assert.equal(r.talleres.find(t => t.id === 2).asignados, 0);
  assert.equal(r.talleres.find(t => t.id === 2).rechazosIngreso, 1);
  assert.equal(r.sinAsignar, null);
});

caso('filtro de taller: acota las filas pero la entrega sigue siendo la del vale completo', () => {
  const r = construir(VALES, { tallerSel: new Set([2]) });
  assert.deepEqual(r.talleres.map(t => t.id), [2]);
  assert.equal(r.totales.asignados, 2);
  assert.equal(r.totales.atrasados, 1);
  assert.equal(construir(VALES, { tallerSel: new Set() }).totales.asignados, 0);
});

caso('filtro de diseñador: sin grupo Sin asignar; el rechazo va a quien hizo la propuesta', () => {
  const r = construir(VALES, { disSel: new Set([9]) });
  assert.equal(r.sinAsignar, null);
  assert.equal(r.totales.asignados, 1);
  assert.equal(r.totales.propuestasRechazadas, 1);
  assert.deepEqual(r.talleres.map(t => t.id), [2]);
  assert.deepEqual(r.talleres[0].disenadores.map(d => d.id), [9]);
});

const rechazada = (id, taller, disenadorId) => vale(id, '2026-10-20', [fila(taller, null, { propuestasRechazadas: [{ disenadorId }] })]);

caso('% de propuestas rechazadas: sobre los vales que alguna vez entregaron propuesta', () => {
  const r = construir([rechazada(1, 1, 7), rechazada(2, 1, 7), vale(3, '2026-10-10', [fila(1, 7)], entregado('09'))]);
  for (const f of [r.totales, r.talleres[0], r.talleres[0].disenadores[0]]) assert.equal(f.porcentajePropuestasRechazadas, 66.67);
  assert.deepEqual([r.grafica[0].conPropuesta, r.grafica[0].propuestasRechazadas], [3, 2]);
});

caso('vale entregado y además rechazado antes cuenta una vez; cada diseñador, el suyo', () => {
  const r = construir([vale(1, '2026-10-10', [fila(1, 8, { propuestasRechazadas: [{ disenadorId: 7 }] })], entregado('09'))]);
  const [ana, beto] = r.talleres[0].disenadores;
  assert.deepEqual([r.totales.porcentajePropuestasRechazadas, r.talleres[0].porcentajePropuestasRechazadas], [100, 100]);
  assert.deepEqual([ana.porcentajePropuestasRechazadas, beto.porcentajePropuestasRechazadas], [100, 0]);
  const mismo = construir([vale(1, '2026-10-10', [fila(1, 7, { propuestasRechazadas: [{ disenadorId: 7 }] })], entregado('09'))]);
  assert.equal(mismo.talleres[0].disenadores[0].porcentajePropuestasRechazadas, 100);
});

caso('el filtro de diseñador no cambia recibidos ni rechazos al ingreso del taller', () => {
  const sin = construir(VALES).talleres.find(t => t.id === 2);
  const r = construir(VALES, { disSel: new Set([9]) });
  for (const f of [r.talleres[0], r.totales]) {
    assert.deepEqual([f.recibidos, f.rechazosIngreso, f.porcentajeRechazosIngreso], [sin.recibidos, sin.rechazosIngreso, sin.porcentajeRechazosIngreso]);
  }
  const diseno = construir(VALES, { disSel: new Set([8]) });
  assert.deepEqual(diseno.talleres.map(t => [t.id, t.recibidos, t.rechazosIngreso]), [[1, 4, 1]]);
});

caso('cumplimiento: el redondeo nunca alcanza la meta ni el 100% sin cumplirlos', () => {
  assert.equal(R.cumplimiento(179, 200, 90), 89.5);
  assert.equal(R.cumplimiento(17999, 20000, 90), 89.99); // 89.995 no llega a 90
  assert.equal(R.cumplimiento(9, 10, 90), 90);
  assert.equal(R.cumplimiento(199, 200, 90), 99.5);
  assert.equal(R.cumplimiento(19999, 20000, 100), 99.99); // 99.995 no es 100
  assert.equal(R.cumplimiento(200, 200, 90), 100);
  assert.equal(R.cumplimiento(2, 3, 90), 66.67);
  assert.equal(R.cumplimiento(0, 0, 90), null);
  const vales = Array.from({ length: 200 }, (_, i) => vale(i + 1, '2026-10-10', [fila(1, 7)], entregado(i ? '09' : '13')));
  const r = construir(vales, { meta: 100 });
  for (const f of [r.totales, r.talleres[0], r.talleres[0].disenadores[0], r.grafica[0]]) assert.equal(f.cumplimiento, 99.5);
  assert.equal(r.totales.diferenciaMeta, -0.5);
});

caso('acceso: solo el aviso de negocio pasa a 403; un fallo de la base se conserva', () => {
  const aviso = R.errorDeAcceso(new Error('El taller no tiene un encargado.'));
  assert.deepEqual([aviso.name, aviso.status, aviso.message], ['ErrorDeNegocio', 403, 'El taller no tiene un encargado.']);
  const base = Object.assign(new Error("Table 'x' doesn't exist"), { code: 'ER_NO_SUCH_TABLE', sqlState: '42S02' });
  assert.equal(R.errorDeAcceso(base), base);
});

caso('personal con cero vales solo si se pide', () => {
  const personal = [{ id: 8, tallerIds: [2] }];
  assert.ok(!construir(VALES).talleres.find(t => t.id === 2).disenadores.some(d => d.id === 8));
  const beto = construir(VALES, { personal }).talleres.find(t => t.id === 2).disenadores.find(d => d.id === 8);
  assert.equal(beto.asignados, 0);
  assert.equal(beto.cumplimiento, null);
  assert.deepEqual(construir([], { personal }).talleres.map(t => t.id), [2]);
});

caso('sin vales: cifras en cero y porcentajes nulos', () => {
  const r = construir([]);
  assert.deepEqual([r.totales.asignados, r.totales.cumplimiento, r.totales.promedioAtraso, r.totales.diferenciaMeta], [0, null, null, null]);
  assert.deepEqual([r.talleres, r.grafica, r.sinAsignar], [[], [], null]);
});

caso('porcentajes con dos decimales; entre 0 y 0.01 se conserva para mostrar «<0.01%»', () => {
  assert.equal(R.porcentaje(0, 0), null);
  assert.equal(R.porcentaje(0, 5), 0);
  assert.equal(R.porcentaje(2, 3), 66.67);
  assert.equal(R.porcentaje(1, 400), 0.25);
  assert.equal(R.porcentaje(1, 100000), 0.001);
});

caso('corte: último día de un período cerrado; hoy si sigue corriendo', () => {
  assert.deepEqual(R.corteDe({ desde: '2026-10-01', hasta: '2026-10-31' }, '2026-11-27'), { corte: '2026-10-31', cerrado: true });
  assert.deepEqual(R.corteDe({ desde: '2026-11-01', hasta: '2026-11-30' }, '2026-11-27'), { corte: '2026-11-27', cerrado: false });
  assert.deepEqual(R.corteDe({ desde: '2026-11-27', hasta: '2026-11-27' }, '2026-11-27'), { corte: '2026-11-27', cerrado: false });
});

caso('meta: entero de 1 a 100', () => {
  assert.equal(R.validarMeta(1), 1);
  assert.equal(R.validarMeta('100'), 100);
  for (const mala of [0, 101, 89.5, '', null, undefined, 'abc', true, [90]]) assert.throws(() => R.validarMeta(mala), /1 a 100/, String(mala));
  assert.equal(R.metaGuardada(null), 90);
  assert.equal(R.metaGuardada('xx'), 90);
  assert.equal(R.metaGuardada('85'), 85);
});

caso('efectividad: entregados sobre asignados, con su propia meta y el redondeo del cumplimiento', () => {
  const t = construir(VALES, { metaEfectividad: 60 }).totales; // 3 de 6
  assert.deepEqual([t.efectividad, t.metaEfectividad, t.diferenciaMetaEfectividad], [50, 60, -10]);
  assert.equal(t.meta, 90); // la meta de cumplimiento no se mezcla con la de efectividad
  assert.equal(construir(VALES).totales.metaEfectividad, 90); // sin dato, 90 por defecto
  const de = (entregados, total, extra) => construir(Array.from({ length: total }, (_, i) => vale(i + 1, '2026-10-10', [fila(1, 7)], i < entregados ? entregado('09') : {})), extra).totales;
  const t57 = de(57, 89, { metaEfectividad: 64 });
  assert.deepEqual([t57.efectividad, t57.diferenciaMetaEfectividad], [64.04, 0.04]);
  assert.equal(de(179, 200).efectividad, 89.5);
  assert.equal(de(179, 200, { metaEfectividad: 100 }).efectividad, 89.5);
  assert.equal(de(199, 200, { metaEfectividad: 100 }).efectividad, 99.5);
  assert.equal(de(199, 200).efectividad, 99.5);
  assert.equal(de(199, 200).diferenciaMetaEfectividad, 9.5);
  const nada = construir([]).totales;
  assert.deepEqual([nada.efectividad, nada.diferenciaMetaEfectividad], [null, null]);
});

caso('configuración: cada meta se valida de 1 a 100 y se guardan solo las enviadas', () => {
  assert.equal(R.CLAVE_META_EFECTIVIDAD, 'vales.meta_efectividad');
  assert.deepEqual(R.cambiosDeConfiguracion({ metaCumplimiento: 85, metaEfectividad: '70' }), [['vales.meta_cumplimiento', 85], ['vales.meta_efectividad', 70]]);
  assert.deepEqual(R.cambiosDeConfiguracion({ metaEfectividad: 70 }), [['vales.meta_efectividad', 70]]);
  assert.deepEqual(R.cambiosDeConfiguracion({ metaCumplimiento: 80 }), [['vales.meta_cumplimiento', 80]]);
  for (const mala of [{}, { metaEfectividad: 0 }, { metaEfectividad: 101 }, { metaCumplimiento: 85, metaEfectividad: 'x' }, { metaCumplimiento: 0, metaEfectividad: 70 }]) {
    assert.throws(() => R.cambiosDeConfiguracion(mala), /1 a 100/, JSON.stringify(mala));
  }
  assert.throws(() => R.cambiosDeConfiguracion({ metaEfectividad: 150 }), (e) => e.status === 400 && /efectividad/.test(e.message));
  assert.equal(R.metaEfectividadGuardada(null), 90);
  assert.equal(R.metaEfectividadGuardada('0'), 90);
  assert.equal(R.metaEfectividadGuardada('75'), 75);
});

const OCTUBRE = { desde: '2026-10-01', hasta: '2026-10-31' };
const suma = (items, clave) => items.reduce((s, i) => s + i[clave], 0);
const CLAVES_BARRA = [['total', 'asignados'], ['aTiempo', 'aTiempo'], ['atrasados', 'atrasados'], ['conPropuesta', 'conPropuesta'], ['propuestasRechazadas', 'propuestasRechazadas']];

caso('semanas: de lunes a domingo, cubren el período aunque crucen mes o año', () => {
  assert.equal(R.lunesDe('2026-11-01'), '2026-10-26');
  assert.equal(R.lunesDe('2027-01-01'), '2026-12-28');
  assert.equal(R.lunesDe('2026-10-05 23:00:00'), '2026-10-05');
  assert.deepEqual(R.semanasDelPeriodo(OCTUBRE), ['2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26']);
  assert.deepEqual(R.semanasDelPeriodo({ desde: '2026-10-10', hasta: '2026-10-10' }), ['2026-10-05']);
});

caso('nivel de las gráficas: una persona manda sobre un solo grupo', () => {
  assert.equal(R.nivelGrafica(null, new Set()), 'grupo');
  assert.equal(R.nivelGrafica(new Set([1, 2]), new Set([7, 8])), 'persona');
  assert.equal(R.nivelGrafica(null, new Set([7, 8])), 'persona');
  assert.equal(R.nivelGrafica(new Set([1, 2]), new Set()), 'grupo');
  assert.equal(R.nivelGrafica(new Set([1]), new Set()), 'persona');
  assert.equal(R.nivelGrafica(new Set([1]), new Set([7, 8])), 'persona');
  assert.equal(R.nivelGrafica(null, new Set([7])), 'semana');
});

caso('sin acotar: gráficas por taller y rechazos al ingreso por taller', () => {
  const r = construir(VALES);
  assert.deepEqual([r.nivel, r.sujeto], ['grupo', null]);
  assert.deepEqual(r.ingreso.map(g => g.id), [1, 2]);
});

caso('un solo taller: gráficas por diseñador (con Sin asignar) que suman las tarjetas', () => {
  const r = construir(VALES, { tallerSel: new Set([1]) });
  assert.deepEqual([r.nivel, r.sujeto], ['persona', 'Diseño']);
  assert.deepEqual(r.grafica.map(g => g.nombre), ['Ana', 'Beto', 'Sin asignar']);
  for (const [barra, total] of CLAVES_BARRA) assert.equal(suma(r.grafica, barra), r.totales[total], barra);
  assert.deepEqual(r.ingreso.map(g => [g.id, g.recibidos, g.rechazosIngreso]), [[1, 4, 1]]);
});

caso('un solo diseñador: evolución semanal que suma las tarjetas; ingreso sigue por taller', () => {
  const r = construir(VALES, { disSel: new Set([7]), periodo: OCTUBRE });
  assert.deepEqual([r.nivel, r.sujeto], ['semana', 'Ana']);
  assert.deepEqual(r.grafica.map(g => g.id), ['2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26']);
  assert.deepEqual(r.grafica.map(g => g.total), [0, 2, 0, 0, 0]);
  assert.equal(r.grafica[1].cumplimiento, 50);
  assert.equal(r.grafica[0].cumplimiento, null);
  for (const [barra, total] of CLAVES_BARRA) assert.equal(suma(r.grafica, barra), r.totales[total], barra);
  // Ingreso: semanas de todo su taller (antes de asignar no hay diseñador); suman la tarjeta.
  assert.deepEqual(r.ingreso.map(g => g.id), r.grafica.map(g => g.id));
  assert.deepEqual(r.ingreso.map(g => g.recibidos), [0, 2, 0, 1, 1]);
  for (const clave of ['recibidos', 'rechazosIngreso']) assert.equal(suma(r.ingreso, clave), r.totales[clave], clave);
  const carla = construir(VALES, { disSel: new Set([9]), periodo: OCTUBRE });
  for (const [barra, total] of CLAVES_BARRA) assert.equal(suma(carla.grafica, barra), carla.totales[total], barra);
});

caso('varios diseñadores sin elegir taller: gráficas por diseñador que suman las tarjetas', () => {
  const r = construir(VALES, { disSel: new Set([7, 9]) });
  assert.deepEqual([r.nivel, r.sujeto], ['persona', null]);
  assert.deepEqual(r.grafica.map(g => g.nombre), ['Ana', 'Carla']);
  for (const [barra, total] of CLAVES_BARRA) assert.equal(suma(r.grafica, barra), r.totales[total], barra);
  assert.deepEqual(r.ingreso.map(g => g.id), [1, 2]);
});

caso('los talleres generales van primero y los de Diseño Local después', () => {
  const r = construir(VALES, { locales: new Set([1]) });
  assert.deepEqual(r.talleres.map(t => t.id), [2, 1]);
  assert.deepEqual(r.grafica.map(g => g.id), [2, 1, 0]);
});

console.log(`Reporte de talleres y meta: ${casos} casos correctos.`);
