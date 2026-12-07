// Prueba del PDF de los reportes 5 «Talleres de Diseño y Cumplimiento» y 6 «Vendedores y Tiendas» (carta apaisada).
// Genera PDF en memoria con las mismas cifras que filtran las pantallas, decodifica sus flujos de contenido y comprueba textos, páginas,
// encabezado y pie del machote, tabla con total y que nada se salga de los márgenes ni se encime. NO renderiza el PDF a imagen.
// Sin base de datos ni servidor. Sale con código distinto de 0 si algo falla:
//   node scripts/reportes/probarPdfGerencia.mjs
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const raiz = fileURLToPath(new URL('../../', import.meta.url)).replace(/\\/g, '/').replace(/\/$/, '');
const require = createRequire(raiz + '/package.json');
const pdfSvc = require(raiz + '/src/modules/vales/services/valeReportePdfService.js');
const gerenciaPdf = require(raiz + '/src/modules/vales/services/reporteGerenciaPdfService.js');
const { PDFDocument, StandardFonts, PDFName, PDFArray, decodePDFRawStream } = require(raiz + '/node_modules/pdf-lib');
const vistas = pathToFileURL(raiz + '/public/modules/vales/js/views/reportes2/').href;
const { filtrarTalleres, filtrarVendedores } = await import(vistas + 'gerenciaFiltrado.js');
const { textoPorcentaje } = await import(vistas + 'gerenciaFormato.js');

const MARGEN = 36; const TOL = 0.05;
const VERDE = [22 / 255, 163 / 255, 74 / 255]; const ROJO = [220 / 255, 38 / 255, 38 / 255];
const igual = (a, b) => a && a.every((v, i) => Math.abs(v - b[i]) < 0.01);

// ---- inspección del PDF -------------------------------------------------------------------------------------------------------------
const medidor = await PDFDocument.create();
const fuentesMedida = { normal: await medidor.embedFont(StandardFonts.Helvetica), negrita: await medidor.embedFont(StandardFonts.HelveticaBold) };

async function inspeccionar(buffer) {
  const doc = await PDFDocument.load(buffer);
  const paginas = doc.getPages().map((pagina) => {
    const fuentes = {};
    const dic = pagina.node.Resources().lookup(PDFName.of('Font'));
    for (const [nombre, ref] of dic.dict.entries()) fuentes[nombre.decodeText()] = doc.context.lookup(ref).lookup(PDFName.of('BaseFont')).decodeText();
    const c = pagina.node.Contents();
    const flujos = c instanceof PDFArray ? c.asArray().map(r => doc.context.lookup(r)) : [c];
    const contenido = flujos.map(f => Buffer.from(decodePDFRawStream(f).decode()).toString('latin1')).join('\n');
    const pila = []; let e = { tx: 0, ty: 0, fill: [0, 0, 0] };
    let puntos = []; let fuente = null; let tam = 0; let pos = [0, 0];
    const rects = []; const lineas = []; const textos = [];
    for (const l of contenido.split('\n').map(s => s.trim()).filter(Boolean)) {
      const p = l.split(/\s+/); const op = p[p.length - 1];
      if (op === 'q') pila.push({ ...e });
      else if (op === 'Q') e = pila.pop();
      else if (op === 'cm') { e.tx += Number(p[4]); e.ty += Number(p[5]); }
      else if (op === 'rg') e.fill = p.slice(0, 3).map(Number);
      else if (op === 'm' || op === 'l') puntos.push([Number(p[0]) + e.tx, Number(p[1]) + e.ty]);
      else if (op === 'f' || op === 'S') {
        const xs = puntos.map(q => q[0]); const ys = puntos.map(q => q[1]);
        const caja = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), fill: e.fill };
        (op === 'f' ? rects : lineas).push(caja); puntos = [];
      } else if (op === 'Tf') { fuente = fuentes[p[0].slice(1)]; tam = Number(p[1]); }
      else if (op === 'Tm') pos = [Number(p[4]) + e.tx, Number(p[5]) + e.ty];
      else if (op === 'Tj') {
        const texto = Buffer.from(l.replace(/^<|>\s*Tj$/g, ''), 'hex').toString('latin1');
        const negrita = /Bold/.test(fuente);
        const ancho = fuentesMedida[negrita ? 'negrita' : 'normal'].widthOfTextAtSize(texto, tam);
        textos.push({ texto, x: pos[0], y: pos[1], size: tam, negrita, fill: e.fill, ancho });
      }
    }
    const { width, height } = pagina.getSize();
    return { rects, lineas, textos, ancho: width, alto: height };
  });
  return { paginas, textos: paginas.flatMap(p => p.textos), rects: paginas.flatMap(p => p.rects) };
}

// Todo lo dibujado queda entre los márgenes y nada de texto se encima con otro (el pie va a 18 pt y es lo único bajo el margen inferior).
function ordenado(info, etiqueta) {
  info.paginas.forEach((pag, i) => {
    const donde = `${etiqueta} p${i + 1}`;
    for (const r of [...pag.rects, ...pag.lineas]) {
      assert.ok(r.x0 >= MARGEN - TOL && r.x1 <= pag.ancho - MARGEN + TOL, `${donde}: figura fuera de margen X ${r.x0.toFixed(1)}-${r.x1.toFixed(1)}`);
      assert.ok(r.y0 >= MARGEN - 10 - TOL && r.y1 <= pag.alto - MARGEN + 6 + TOL, `${donde}: figura fuera de margen Y ${r.y0.toFixed(1)}-${r.y1.toFixed(1)}`);
    }
    const cuerpo = pag.textos.filter(t => !/^Vales de Arte/.test(t.texto));
    for (const t of cuerpo) {
      assert.ok(t.x >= MARGEN - TOL && t.x + t.ancho <= pag.ancho - MARGEN + TOL, `${donde}: texto fuera de margen X «${t.texto}» ${t.x.toFixed(1)}-${(t.x + t.ancho).toFixed(1)}`);
      assert.ok(t.y >= MARGEN - 10 - TOL && t.y <= pag.alto - MARGEN + TOL, `${donde}: texto fuera de margen Y «${t.texto}» ${t.y.toFixed(1)}`);
    }
    for (let a = 0; a < cuerpo.length; a += 1) {
      for (let b = a + 1; b < cuerpo.length; b += 1) {
        const A = cuerpo[a]; const B = cuerpo[b];
        const dx = Math.min(A.x + A.ancho, B.x + B.ancho) - Math.max(A.x, B.x);
        const dy = Math.min(A.y + A.size * 0.7, B.y + B.size * 0.7) - Math.max(A.y, B.y);
        assert.ok(!(dx > 0.8 && dy > 0.8), `${donde}: textos encimados «${A.texto}» y «${B.texto}»`);
      }
    }
  });
}

// ---- datos de prueba (la misma forma que entrega el servidor; las cifras salen de los filtros de la pantalla) ----------------------------
const periodo = { desde: '2026-10-01', hasta: '2026-10-31', corte: '2026-10-31', cerrado: true, etiqueta: 'Octubre 2026', titulo: 'Fecha de entrega: Octubre 2026', etiquetaCorte: 'Datos al 31/10/2026' };
const fila = (tallerId, disenadorId, rechazadas = []) => ({ tallerId, disenadorId, retirada: false, rechazosIngreso: 1, propuestasRechazadas: rechazadas.map(id => ({ disenadorId: id })) });

function datosTalleres(nTalleres = 3, nDis = 2) {
  const talleres = Array.from({ length: nTalleres }, (_, k) => ({ id: k + 1, nombre: `Taller ${k + 1}`, paises: ['Guatemala'], local: k === nTalleres - 1 }));
  const disenadores = []; const personas = []; const vales = []; let v = 0;
  talleres.forEach((t) => {
    for (let k = 0; k < nDis; k += 1) {
      const id = t.id * 100 + k;
      disenadores.push({ id, nombre: `Diseñadora ${t.id}-${k}`, tallerIds: [t.id] });
      personas.push({ id, nombre: `Diseñadora ${t.id}-${k}` });
      [['2026-10-05', '2026-10-05', '2026-10-05'], ['2026-10-10', '2026-10-09', '2026-10-14'], ['2026-10-12', null, null], ['2026-10-20', null, null]].forEach(([entrega, taller, asesor], i) => {
        vales.push({ id: ++v, fechaEntrega: entrega, entregadoTallerEn: taller, llegoAlAsesorEn: asesor, filas: [fila(t.id, i === 3 ? null : id, i === 1 ? [id] : [])] });
      });
    }
  });
  return { titulo: 'Talleres de Diseño y Cumplimiento', alcance: 'todas', periodo, meta: 90, metaEfectividad: 85, filtros: { talleres, disenadores }, personal: disenadores.map(d => ({ id: d.id, tallerIds: d.tallerIds })), personas, vales };
}

function datosVendedores(nTiendas = 3, nAses = 2) {
  const tiendas = Array.from({ length: nTiendas }, (_, k) => ({ id: k + 1, nombre: `T-${String(k + 1).padStart(2, '0')}`, codigo: `T-${k + 1}`, pais_nombre: 'Guatemala', departamento_nombre: null }));
  const asesores = []; const vales = []; let v = 0;
  tiendas.forEach((t) => {
    for (let k = 0; k < nAses; k += 1) {
      const id = t.id * 100 + k;
      asesores.push({ id, nombre: `Asesor ${t.id}-${k}`, tiendaId: t.id });
      [['2026-10-05', '2026-10-05', false, false], ['2026-10-10', '2026-10-14', true, false], ['2026-10-12', null, false, true], ['2026-10-31', null, false, false]].forEach(([entrega, llego, urgente, esMod]) => {
        vales.push({ id: ++v, tiendaId: t.id, asesorId: id, fechaEntrega: entrega, llegoAlAsesorEn: llego, urgente, esMod });
      });
    }
  });
  return { titulo: 'Vendedores y Tiendas', alcance: 'todas', periodo, meta: 90, filtros: { tiendas, asesores }, personas: asesores.map(a => ({ id: a.id, nombre: a.nombre })), vales };
}

const generar = (reporte) => pdfSvc.generar(reporte, { generadoPor: 'Gerente Prueba', ahora: '02/12/2026 10:00' });
const r5 = (sel, datos = datosTalleres()) => ({ ...filtrarTalleres(datos, sel), tipo: 'cumplimiento-talleres' });
const r6 = (sel, datos = datosVendedores()) => ({ ...filtrarVendedores(datos, sel), tipo: 'vendedores-tiendas' });

let checks = 0;
const prueba = async (nombre, fn) => { await fn(); checks++; console.log('OK  ', nombre); };
const tiene = (info, texto) => assert.ok(info.textos.some(t => t.texto === texto), `falta el texto «${texto}»`);
const plano = (info) => info.textos.map(t => t.texto).join(' ').replace(/\s+/g, ' ');
const incluye = (info, parte) => assert.ok(plano(info).includes(parte), `falta «${parte}» en el PDF`);

function afirmarComunes(info, titulo, etiqueta) {
  // Carta apaisada solo en estos PDF; encabezado y pie del machote; ninguna cifra rota.
  info.paginas.forEach((p, i) => assert.deepEqual([p.ancho, p.alto], [792, 612], `${etiqueta} p${i + 1}: debe ser carta apaisada`));
  tiene(info, titulo);
  incluye(info, 'Generado: 02/12/2026 10:00 por Gerente Prueba');
  incluye(info, 'Fecha de entrega: Octubre 2026');
  const total = info.paginas.length;
  info.paginas.forEach((p, i) => assert.ok(p.textos.some(t => t.texto === `Vales de Arte  ·  Página ${i + 1} de ${total}`), `${etiqueta}: falta el pie de la página ${i + 1}`));
  const todo = plano(info);
  for (const malo of ['Confidencial', 'Gerencia de Operaciones', 'undefined', 'NaN', 'null', 'Jefe Inmediato']) assert.ok(!todo.includes(malo), `${etiqueta}: no debe decir «${malo}»`);
  // El logo del machote y la línea de filtros (en negrita, como en los reportes de actividad).
  assert.ok(info.textos.some(t => t.negrita && /^(Talleres|Taller|País): /.test(t.texto) || t.negrita && /^(Tiendas|Tienda|País): /.test(t.texto)), `${etiqueta}: la línea de filtros va en negrita`);
  ordenado(info, etiqueta);
}

// ---- (a) reporte 5 completo ---------------------------------------------------------------------------------------------------------
await prueba('(a) reporte 5: apaisado, encabezado y pie del machote, tarjetas, diagnóstico, gráficas y tabla con total', async () => {
  const reporte = r5({});
  const info = await inspeccionar(await generar(reporte));
  afirmarComunes(info, 'REPORTE DE TALLERES DE DISEÑO Y CUMPLIMIENTO', '(a)');
  const t = reporte.totales;
  for (const rotulo of ['Asignados', 'Entregados', '% Efectividad', 'Pendientes', 'Entregados a tiempo', 'Entregados atrasados', '% Cumplimiento', 'Atraso promedio', 'Propuestas rechazadas']) tiene(info, rotulo);
  tiene(info, String(t.asignados)); tiene(info, textoPorcentaje(t.efectividad)); tiene(info, textoPorcentaje(t.cumplimiento));
  incluye(info, `Meta ${textoPorcentaje(t.meta)}`); incluye(info, `Meta ${textoPorcentaje(t.metaEfectividad)}`);
  // Diagnóstico de tres viñetas armado con los números.
  tiene(info, 'Diagnóstico ejecutivo');
  incluye(info, `Efectividad de entrega de ${textoPorcentaje(t.efectividad)} (${t.entregados} de ${t.asignados} asignados) frente a la meta de ${textoPorcentaje(t.metaEfectividad)}; cumplimiento de ${textoPorcentaje(t.cumplimiento)} frente a la meta de ${textoPorcentaje(t.meta)}.`);
  incluye(info, `Hay ${t.pendientes} pendientes (${t.pendientesAtrasados} atrasados)`);
  incluye(info, `Propuestas rechazadas: ${t.propuestasRechazadas} de ${t.conPropuesta} (${textoPorcentaje(t.porcentajePropuestasRechazadas)}).`);
  // Las gráficas de la pantalla (estado, cumplimiento con meta y propuestas rechazadas) y no el rechazo al ingreso, oculto en pantalla.
  for (const g of ['Estado de vales por taller', '% Cumplimiento por taller', 'Rechazos por taller']) tiene(info, g.toUpperCase());
  incluye(info, 'Con propuesta vs. propuestas rechazadas');
  incluye(info, `Línea de meta: ${textoPorcentaje(t.meta)}`);
  for (const oculto of ['Recibidos vs. rechazados al ingreso', 'Rechazados al ingreso', 'ingreso']) assert.ok(!plano(info).includes(oculto), `no debe imprimir «${oculto}»`);
  assert.ok(info.rects.some(r => igual(r.fill, VERDE)) && info.rects.some(r => igual(r.fill, ROJO)), 'barras con los colores de la pantalla');
  // Tabla: cabecera, jerarquía taller -> diseñador y fila de total con las cifras de los totales.
  tiene(info, 'Taller / Diseñador');
  for (const n of ['Taller 1', 'Diseñadora 1-0', 'Taller 3']) incluye(info, n);
  const total = info.textos.find(x => x.texto === 'TOTAL GENERAL' && x.negrita);
  assert.ok(total, 'falta la fila TOTAL GENERAL');
  const fila = info.textos.filter(x => Math.abs(x.y - total.y) < 1.5).map(x => x.texto);
  for (const cifra of [String(t.asignados), String(t.entregados), String(t.aTiempo), textoPorcentaje(t.cumplimiento)]) assert.ok(fila.includes(cifra), `el total debe traer ${cifra}: ${fila.join('|')}`);
});

// ---- (b) reporte 6 completo ---------------------------------------------------------------------------------------------------------
await prueba('(b) reporte 6: tarjetas, diagnóstico, volumen y recepción, tabla tienda -> asesor con total', async () => {
  const reporte = r6({});
  const info = await inspeccionar(await generar(reporte));
  afirmarComunes(info, 'REPORTE DE VENDEDORES Y TIENDAS', '(b)');
  const t = reporte.totales;
  for (const rotulo of ['Vales creados', 'Recibidos a tiempo', 'Con atraso / Pendientes aún en plazo', 'Urgentes', 'Modificaciones']) tiene(info, rotulo);
  tiene(info, `${t.atrasados} / ${t.noRecibidos}`);
  tiene(info, 'Diagnóstico ejecutivo');
  incluye(info, `Se crearon ${t.creados} vales: ${t.aTiempo} recibidos a tiempo (${textoPorcentaje(t.cumplimiento)} de los vencidos o recibidos) y ${t.atrasados} con atraso.`);
  incluye(info, `${t.noRecibidos} vales siguen pendientes, aún en plazo.`);
  incluye(info, `Urgentes: ${t.urgentes} (${textoPorcentaje(t.porcentajeUrgentes)} de los creados); modificaciones: ${t.modificaciones} (${textoPorcentaje(t.porcentajeModificaciones)}).`);
  for (const g of ['Volumen comercial por tienda', 'Recepción a tiempo']) tiene(info, g.toUpperCase());
  for (const s of ['Creados', 'Urgentes', 'Modificaciones', 'Recibidos a tiempo', 'Con atraso', 'Pendientes aún en plazo']) assert.ok(info.textos.some(x => x.texto === s), `falta la leyenda ${s}`);
  tiene(info, 'Tienda / Asesor');
  for (const n of ['T-01', 'Asesor 1-0', 'T-03']) incluye(info, n);
  const total = info.textos.find(x => x.texto === 'TOTAL GENERAL' && x.negrita);
  assert.ok(total, 'falta la fila TOTAL GENERAL');
  const fila = info.textos.filter(x => Math.abs(x.y - total.y) < 1.5).map(x => x.texto);
  for (const cifra of [String(t.creados), String(t.aTiempo), String(t.urgentes), textoPorcentaje(t.cumplimiento)]) assert.ok(fila.includes(cifra), `el total debe traer ${cifra}: ${fila.join('|')}`);
});

// ---- (c) tabla larga: la cabecera se repite en cada página ---------------------------------------------------------------------------
await prueba('(c) tabla larga: varias páginas, la cabecera se repite y el pie cuenta las páginas', async () => {
  for (const [nombre, reporte, cabecera, filaFinal] of [
    ['reporte 5', r5({}, datosTalleres(5, 14)), 'Taller / Diseñador', 'Diseñadora 5-13'],
    ['reporte 6', r6({}, datosVendedores(5, 14)), 'Tienda / Asesor', 'Asesor 5-13']
  ]) {
    const info = await inspeccionar(await generar(reporte));
    assert.ok(info.paginas.length >= 3, `${nombre}: se esperaban varias páginas`);
    const conCabecera = info.paginas.map(p => p.textos.some(t => t.texto === cabecera));
    const primera = conCabecera.indexOf(true);
    const ultimaConFilas = info.paginas.map((p, i) => (p.textos.some(t => /^\s*(Diseñadora|Asesor) \d-\d+/.test(t.texto)) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    for (let i = primera; i <= ultimaConFilas; i += 1) assert.ok(conCabecera[i], `${nombre}: falta la cabecera de la tabla en la página ${i + 1}`);
    assert.ok(ultimaConFilas > primera, `${nombre}: la tabla debe continuar en otra página`);
    assert.ok(plano(info).includes(filaFinal), `${nombre}: falta la última fila`);
    tiene(info, 'TOTAL GENERAL');
    ordenado(info, `(c) ${nombre}`);
  }
});

// ---- (d) niveles de la gráfica y filtros: por persona y por semana ------------------------------------------------------------------
await prueba('(d) un taller baja a diseñadores y un diseñador a semanas; el filtro va en el encabezado', async () => {
  let info = await inspeccionar(await generar(r5({ tallerIds: [1] })));
  tiene(info, 'ESTADO DE VALES POR DISEÑADOR');
  incluye(info, 'Taller: Taller 1');
  info = await inspeccionar(await generar(r5({ disenadorIds: [100] })));
  tiene(info, 'EVOLUCIÓN SEMANAL - DISEÑADORA 1-0');
  incluye(info, 'Sem 05/10'); incluye(info, 'Diseñador: Diseñadora 1-0');
  ordenado(info, '(d) r5 semana');
  info = await inspeccionar(await generar(r6({ tiendaIds: [2] })));
  tiene(info, 'ASESORES - T-02');
  info = await inspeccionar(await generar(r6({ asesorIds: [100] })));
  incluye(info, 'Sem 05/10'); incluye(info, 'Asesor: Asesor 1-0');
  ordenado(info, '(d) r6 semana');
});

// ---- (e) reportes vacíos y casos extremos ------------------------------------------------------------------------------------------------
await prueba('(e) sin vales: PDF válido con el aviso de vacío, sin cifras rotas; singular y plural; sin entregas', async () => {
  let info = await inspeccionar(await generar(r5({}, { ...datosTalleres(), vales: [] })));
  afirmarComunes(info, 'REPORTE DE TALLERES DE DISEÑO Y CUMPLIMIENTO', '(e) r5 vacío');
  tiene(info, 'Sin vales con entrega en este período');
  info = await inspeccionar(await generar(r6({}, { ...datosVendedores(), vales: [] })));
  afirmarComunes(info, 'REPORTE DE VENDEDORES Y TIENDAS', '(e) r6 vacío');
  tiene(info, 'Sin vales con entrega en este período');
  // Un solo vale pendiente: singular y «—» donde no hay dato.
  const uno = datosTalleres(1, 1); uno.vales = [uno.vales[2]];
  info = await inspeccionar(await generar(r5({}, uno)));
  afirmarComunes(info, 'REPORTE DE TALLERES DE DISEÑO Y CUMPLIMIENTO', '(e) un vale');
  incluye(info, 'Hay 1 pendiente (1 atrasado)'); incluye(info, 'Sin propuestas entregadas');
  const uno6 = datosVendedores(1, 1); uno6.vales = [uno6.vales[3]];
  info = await inspeccionar(await generar(r6({}, uno6)));
  afirmarComunes(info, 'REPORTE DE VENDEDORES Y TIENDAS', '(e) un vale 6');
  incluye(info, 'Se creó 1 vale'); incluye(info, '1 vale sigue pendiente, aún en plazo.');
});

// ---- (f) nombres largos y caracteres fuera de Latin-1 -------------------------------------------------------------------------------
await prueba('(f) nombres larguísimos se acortan y los caracteres no soportados no rompen el PDF', async () => {
  const d = datosTalleres(2, 1);
  d.filtros.talleres[0].nombre = 'Taller de diseño con un nombre larguísimo '.repeat(6) + '→ ✓';
  d.personas[0].nombre = 'Diseñadora Ñandú '.repeat(8);
  const info = await inspeccionar(await generar(r5({}, d)));
  afirmarComunes(info, 'REPORTE DE TALLERES DE DISEÑO Y CUMPLIMIENTO', '(f)');
});

// ---- (g) regresión: los reportes 1 a 4 siguen verticales y sin cambios de diseño --------------------------------------------------------
await prueba('(g) un PDF de actividad sigue en carta vertical con su pie y firmas', async () => {
  const reporte = {
    tipo: 'actividad-tienda', rol: 'tienda', titulo: 'Actividad de tiendas', periodo: { etiqueta: 'Octubre 2026', titulo: 'Fecha de entrega: Octubre 2026' },
    resumenFiltros: ['Todas'], evaluados: [], tablas: [], incluirDesglose: false,
    contadores: { ingresados: 4, urgentes: { total: 1, porcentaje: 25 }, sinEntregar: 1, atrasados: { total: 1, anteriores: 0, actuales: 1 }, recibidos: { total: 2, conAtraso: 1, sinAtraso: 1 }, porTienda: [{ id: 1, nombre: 'T1', total: 4, urgentes: 1 }] }
  };
  const info = await inspeccionar(await generar(reporte));
  info.paginas.forEach(p => assert.deepEqual([p.ancho, p.alto], [612, 792]));
  tiene(info, 'REPORTE DE ACTIVIDAD DE TIENDAS'); tiene(info, 'Jefe Inmediato');
});

// ---- (h) la consulta del PDF: ids válidos y casilla booleana ----------------------------------------------------------------------------
await prueba('(h) la selección que llega por la consulta se valida', async () => {
  assert.deepEqual(gerenciaPdf.seleccionDeTalleres({ tallerIds: '1,2,x,-3,0,2,1.5', disenadorIds: ['5', '6'], incluirSinVales: 'true' }), { tallerIds: [1, 2], disenadorIds: [5, 6], incluirSinVales: true });
  assert.deepEqual(gerenciaPdf.seleccionDeTalleres({}), { tallerIds: [], disenadorIds: [], incluirSinVales: false });
  assert.deepEqual(gerenciaPdf.seleccionDeVendedores({ tiendaIds: '7', asesorIds: ' 8 , 9 ', incluirSinVales: 'false' }), { tiendaIds: [7], asesorIds: [8, 9], incluirSinVales: false });
  assert.deepEqual(gerenciaPdf.seleccionDeVendedores({ tiendaIds: '1'.repeat(400) }).tiendaIds.length <= 200, true);
});

console.log(`\nTODO OK (${checks} bloques). El PDF NO se vio renderizado: solo se comprobaron textos, colores, páginas y márgenes decodificando el contenido.`);
