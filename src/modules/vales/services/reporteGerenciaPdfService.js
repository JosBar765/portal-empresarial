// src/modules/vales/services/reporteGerenciaPdfService.js
// Dibujo del PDF de los reportes 5 «Talleres de Diseño y Cumplimiento» y 6 «Vendedores y Tiendas» (carta apaisada). Las cifras salen
// de los mismos módulos puros que la pantalla (se cargan con import()), así que el PDF no recalcula nada; aquí solo se dibuja.
// El encabezado, el pie y las utilidades de texto y tabla son los de valeReportePdfService, que le pasa su instancia (`svc`).
const path = require('path');
const { pathToFileURL } = require('url');
const { rgb } = require('pdf-lib');

const RUTA_VISTAS = path.join(__dirname, '../../../../public/modules/vales/js/views/reportes2/');
const MARGEN = 36; // el mismo margen de valeReportePdfService
const MAXIMO_IDS = 200;
const ES_REPORTE_GERENCIA = new Set(['cumplimiento-talleres', 'vendedores-tiendas']);

const color = (r, g, b) => rgb(r / 255, g / 255, b / 255);
// Los colores de la pantalla (reportesGerencia.css y global.css); coral y granate son mezclas de --color-danger.
const VERDE = color(22, 163, 74);
const AMBAR = color(217, 119, 6);
const ROJO = color(220, 38, 38);
const CORAL = color(232, 114, 114);
const GRANATE = color(148, 33, 39);
const BASE = color(37, 99, 235);
const CELESTE = color(44, 143, 177);
const TEXTO = color(15, 23, 42);
const GRIS = rgb(0.45, 0.48, 0.52);
const FONDO = rgb(0.95, 0.96, 0.97);
const FONDO_TOTAL = rgb(0.88, 0.9, 0.93);
const PISTA = rgb(0.91, 0.93, 0.95);
const EJE = rgb(0.72, 0.75, 0.8);
const BLANCO = rgb(1, 1, 1);
const TONOS = { verde: VERDE, ambar: AMBAR, rojo: ROJO, azul: BASE };

// ---- módulos de la pantalla -------------------------------------------------------------------------------------------------------------
let modulos = null;
// Los módulos son ES del navegador sin DOM; se cargan una vez. Si falla la carga no se queda guardado el error.
function cargarModulos() {
  if (!modulos) {
    modulos = Promise.all(['gerenciaFiltrado.js', 'gerenciaFormato.js', 'textosGerencia.js'].map(n => import(pathToFileURL(path.join(RUTA_VISTAS, n)).href)))
      .then(listas => Object.assign({}, ...listas))
      .catch((error) => { modulos = null; throw error; });
  }
  return modulos;
}

// ---- selección que llega por la consulta ------------------------------------------------------------------------------------------------
// Enteros positivos sin repetir y con tope; lo que no es válido se descarta (lo desconocido lo descarta además el filtro de la pantalla).
function idsDe(valor) {
  const partes = Array.isArray(valor) ? valor : String(valor ?? '').split(',');
  const ids = partes.map(p => String(p).trim()).filter(p => /^\d{1,9}$/.test(p)).map(Number).filter(n => n > 0);
  return [...new Set(ids)].slice(0, MAXIMO_IDS);
}
const esVerdadero = (valor) => valor === true || valor === 'true' || valor === '1';

const seleccionDeTalleres = (q = {}) => ({ tallerIds: idsDe(q.tallerIds), disenadorIds: idsDe(q.disenadorIds), incluirSinVales: esVerdadero(q.incluirSinVales) });
const seleccionDeVendedores = (q = {}) => ({ tiendaIds: idsDe(q.tiendaIds), asesorIds: idsDe(q.asesorIds), incluirSinVales: esVerdadero(q.incluirSinVales) });

// ---- piezas de dibujo ---------------------------------------------------------------------------------------------------------------------
function crearPincel(svc, ctx) {
  const plano = (x) => String(x ?? '').replace(/−/g, '-'); // el signo menos no existe en las fuentes del PDF
  const ancho = (t, size, negrita = false) => (negrita ? ctx.fontBold : ctx.font).widthOfTextAtSize(svc.limpiar(plano(t)), size);
  const texto = (t, x, y, opciones) => svc._texto(ctx, plano(t), x, y, opciones);
  const aDerecha = (t, xDerecha, y, opciones = {}) => texto(t, xDerecha - ancho(t, opciones.size ?? 9, opciones.bold), y, opciones);
  const ajustar = (t, maximo, size, negrita = false) => svc._ajustar(ctx, plano(t), maximo, size, negrita);
  const rect = (x, y, w, h, c) => ctx.page.drawRectangle({ x, y, width: w, height: h, color: c });
  const derecha = MARGEN + ctx.anchoContenido;
  // Deja sitio para el bloque que sigue; si no cabe, abre otra página (así un título no queda solo al pie).
  const bloque = (alto) => svc._espacio(ctx, alto);
  const nombresDe = (lista) => Math.min(190, Math.max(40, ...lista.map(n => ancho(n, 7.5))));

  // Título de gráfica o tabla, con su subtítulo y la leyenda de colores ({ color, rotulo, linea }).
  const encabezadoGrafica = (titulo, sub, leyenda = []) => {
    svc._titulo(ctx, plano(titulo).toUpperCase());
    if (sub) { texto(sub, MARGEN, ctx.y, { size: 7.5, color: GRIS }); ctx.y -= 11; }
    if (leyenda.length) {
      let x = MARGEN;
      leyenda.forEach((item) => {
        if (item.linea) rect(x + 2.5, ctx.y - 1, 1.4, 8, item.color); else rect(x, ctx.y - 0.5, 7, 7, item.color);
        texto(item.rotulo, x + 10, ctx.y, { size: 7.5, color: GRIS });
        x += 10 + ancho(item.rotulo, 7.5) + 14;
      });
      ctx.y -= 12;
    }
  };

  // Tarjetas de cifras en una cuadrícula; `tarjetas`: [{ rotulo, valor, detalle, tono, tonoDetalle }].
  const tarjetas = (lista, porFila) => {
    const HUECO = 8; const ALTO = 42; const ancho1 = (ctx.anchoContenido - HUECO * (porFila - 1)) / porFila;
    for (let i = 0; i < lista.length; i += porFila) {
      bloque(ALTO + 6);
      lista.slice(i, i + porFila).forEach((t, k) => {
        const x = MARGEN + k * (ancho1 + HUECO); const base = ctx.y - ALTO;
        rect(x, base, ancho1, ALTO, FONDO);
        rect(x, base, 3, ALTO, TONOS[t.tono] || GRIS);
        texto(ajustar(t.rotulo, ancho1 - 16, 7), x + 10, ctx.y - 11, { size: 7, color: GRIS });
        texto(ajustar(String(t.valor), ancho1 - 16, 14, true), x + 10, ctx.y - 27, { size: 14, bold: true, color: TONOS[t.tono] || TEXTO });
        texto(ajustar(t.detalle, ancho1 - 16, 7), x + 10, ctx.y - 37, { size: 7, color: t.tonoDetalle ? TONOS[t.tonoDetalle] : GRIS });
      });
      ctx.y -= ALTO + 6;
    }
    ctx.y -= 4;
  };

  // Caja con el título y las viñetas, partidas en líneas del ancho de la caja.
  const diagnostico = (titulo, viñetas) => {
    const ANCHO_TEXTO = ctx.anchoContenido - 34; const LINEA = 10.5;
    const lineas = viñetas.map(v => svc._partirEnLineas(ctx, plano(v), ANCHO_TEXTO, 8));
    const alto = 12 + 12 + lineas.reduce((s, l) => s + l.length * LINEA, 0) + 6;
    bloque(alto + 8);
    rect(MARGEN, ctx.y - alto, ctx.anchoContenido, alto, FONDO);
    texto(titulo, MARGEN + 12, ctx.y - 16, { size: 8.5, bold: true });
    let y = ctx.y - 29;
    lineas.forEach((partes) => {
      rect(MARGEN + 14, y + 2.2, 2.6, 2.6, GRIS);
      partes.forEach((linea) => { texto(linea, MARGEN + 22, y, { size: 8 }); y -= LINEA; });
    });
    ctx.y -= alto + 10;
  };

  return { plano, ancho, texto, aDerecha, ajustar, rect, derecha, bloque, nombresDe, encabezadoGrafica, tarjetas, diagnostico };
}

// ---- gráficas (barras horizontales: crecen a lo largo de la página y siguen en la hoja siguiente si no caben) ------------------------------
function graficaApilada(p, svc, ctx, { titulo, sub, barras, segmentos, textoTotal }) {
  const ALTO = 15;
  p.bloque(30 + 24 + Math.min(barras.length, 3) * ALTO);
  p.encabezadoGrafica(titulo, sub, segmentos.map(s => ({ color: s.color, rotulo: s.rotulo })));
  const nombreW = p.nombresDe(barras.map(b => b.nombre));
  const maximo = Math.max(1, ...barras.map(b => b.total));
  const reserva = p.ancho(textoTotal(maximo), 7.5, true) + 8;
  const x0 = MARGEN + nombreW + 8; const pista = ctx.anchoContenido - nombreW - 8 - reserva;
  barras.forEach((b) => {
    svc._espacio(ctx, ALTO);
    const yBarra = ctx.y - ALTO + 3; const base = yBarra + 1.8;
    p.aDerecha(p.ajustar(b.nombre, nombreW, 7.5), MARGEN + nombreW, base, { size: 7.5 });
    let x = x0;
    segmentos.forEach((s) => {
      const valor = b[s.clave];
      if (!(valor > 0)) return;
      const w = Math.max(valor / maximo * pista, 1.5);
      p.rect(x, yBarra, w, 9, s.color);
      // La cifra va dentro del tramo solo si cabe.
      if (w >= p.ancho(String(valor), 6.5, true) + 3) p.texto(String(valor), x + (w - p.ancho(String(valor), 6.5, true)) / 2, yBarra + 2.4, { size: 6.5, bold: true, color: BLANCO });
      x += w;
    });
    p.texto(textoTotal(b.total), x + 4, base, { size: 7.5, bold: true });
    ctx.y -= ALTO;
  });
  ctx.y -= 8;
}

// Porcentaje por grupo con la línea de la meta; `items`: [{ nombre, valor, nivel (verde|ambar|rojo|'') , texto }].
function graficaConMeta(p, svc, ctx, { titulo, sub, items, meta, rotuloMeta }) {
  const ALTO = 15;
  p.bloque(30 + 24 + Math.min(items.length, 3) * ALTO);
  p.encabezadoGrafica(titulo, sub, [{ color: TEXTO, rotulo: rotuloMeta, linea: true }]);
  const nombreW = p.nombresDe(items.map(i => i.nombre));
  const reserva = p.ancho('100.00%', 7.5, true) + 8;
  const x0 = MARGEN + nombreW + 8; const pista = ctx.anchoContenido - nombreW - 8 - reserva;
  items.forEach((i) => {
    svc._espacio(ctx, ALTO);
    const yBarra = ctx.y - ALTO + 3; const base = yBarra + 1.8;
    p.aDerecha(p.ajustar(i.nombre, nombreW, 7.5), MARGEN + nombreW, base, { size: 7.5 });
    p.rect(x0, yBarra, pista, 9, PISTA);
    if (i.valor > 0) p.rect(x0, yBarra, Math.max(i.valor / 100 * pista, 1.5), 9, TONOS[i.nivel] || GRIS);
    // La línea de la meta se dibuja fila por fila: así sigue completa aunque la gráfica cruce de página.
    const xMeta = x0 + Math.min(meta, 100) / 100 * pista;
    ctx.page.drawLine({ start: { x: xMeta, y: ctx.y - ALTO + 1 }, end: { x: xMeta, y: ctx.y + 1 }, thickness: 1.2, color: TEXTO });
    p.aDerecha(i.texto, p.derecha, base, { size: 7.5, bold: true });
    ctx.y -= ALTO;
  });
  ctx.y -= 8;
}

// Una fila por grupo con una barra por serie, todas en la misma escala; `series`: [{ clave, color, rotulo }].
// `columna` (opcional) imprime a la derecha un texto por grupo.
function graficaDeSeries(p, svc, ctx, { titulo, sub, grupos, series, columna = null, aviso = null }) {
  const BARRA = 6.5; const HUECO = 2; const ALTO = series.length * (BARRA + HUECO) + 12;
  p.bloque(30 + 24 + (aviso ? 12 : 0) + Math.min(grupos.length, 2) * ALTO);
  p.encabezadoGrafica(titulo, sub, series.map(s => ({ color: s.color, rotulo: s.rotulo })));
  if (aviso) { p.texto(aviso.texto, MARGEN, ctx.y, { size: 8, bold: true, color: aviso.color }); ctx.y -= 12; }
  const nombreW = p.nombresDe(grupos.map(g => g.nombre));
  const maximo = Math.max(1, ...grupos.flatMap(g => series.map(s => g[s.clave])));
  const reservaColumna = columna ? Math.max(...grupos.map(g => p.ancho(columna(g), 7.5))) + 10 : 0;
  const reservaValor = p.ancho(String(maximo), 6.5, true) + 8;
  const x0 = MARGEN + nombreW + 8; const pista = ctx.anchoContenido - nombreW - 8 - reservaColumna - reservaValor;
  grupos.forEach((g) => {
    svc._espacio(ctx, ALTO);
    p.aDerecha(p.ajustar(g.nombre, nombreW, 7.5), MARGEN + nombreW, ctx.y - ALTO / 2 - 1.5, { size: 7.5 });
    // Eje fino del grupo: ancla las barras y los ceros, que no tienen barra.
    p.rect(x0 - 0.6, ctx.y - ALTO + 3, 0.6, ALTO - 6, EJE);
    series.forEach((s, k) => {
      const yBarra = ctx.y - 6 - (k + 1) * BARRA - k * HUECO;
      const valor = g[s.clave];
      // La cifra se centra en la altura de su barra; un cero va en gris junto al eje.
      const w = valor > 0 ? Math.max(valor / maximo * pista, 1.5) : 0;
      if (w) p.rect(x0, yBarra, w, BARRA, s.color);
      p.texto(String(valor), x0 + w + 4, yBarra + (BARRA - 4.7) / 2, { size: 6.5, bold: true, color: valor > 0 ? undefined : GRIS });
    });
    if (columna) p.aDerecha(columna(g), p.derecha, ctx.y - ALTO / 2 - 1.5, { size: 7.5, color: GRIS });
    ctx.y -= ALTO;
  });
  ctx.y -= 8;
}

// ---- tabla jerárquica con total general ---------------------------------------------------------------------------------------------------
// `columnas`: [{ titulo, celda(f), ancho (proporción, 1 por omisión) }]; una celda es texto o `{ semaforo: { texto, tono } }`.
function tablaJerarquica(p, svc, ctx, { titulo, columnaNombre, grupos, total, textoTotal, columnas }) {
  svc._espacio(ctx, 30 + 44 + 15);
  svc._titulo(ctx, p.plano(titulo).toUpperCase());
  const cabecera = [{ label: columnaNombre, ancho: 3.6 }, ...columnas.map(c => ({ label: c.titulo, ancho: c.ancho || 1, centro: true }))];
  const filas = []; const estilos = {};
  const agregar = (nombre, f, estilo) => {
    if (estilo) estilos[filas.length] = estilo;
    filas.push([nombre, ...columnas.map(c => c.celda(f))]);
  };
  grupos.forEach((g) => {
    agregar(g.nombre, g, { negrita: true, fondo: FONDO });
    // Sangría con espacios: la celda se recorta con puntos suspensivos si el nombre no cabe.
    (g.hijos || []).forEach(h => agregar(`     ${h.nombre}`, h, null));
  });
  agregar(textoTotal, total, { negrita: true, fondo: FONDO_TOTAL });
  // La cabecera se repite en cada página (lo hace _tabla) y las filas de grupo y de total van en negrita.
  svc._tabla(ctx, cabecera, filas, { altoFila: 15, tamano: 7.5, estilos, cabeceraMultilinea: true });
}

// ---- reporte 5 ----------------------------------------------------------------------------------------------------------------------------
function dibujarTalleres(p, svc, ctx, reporte, m) {
  const T = m.TEXTOS_CUMPLIMIENTO; const G = m.TEXTOS_GERENCIA; const P = T.pdf;
  const t = reporte.totales; const pct = m.textoPorcentaje;
  const grupos = [...reporte.talleres, ...(reporte.sinAsignar ? [reporte.sinAsignar] : [])].map(g => ({ ...g, hijos: g.disenadores || [] }));
  encabezadoCorte(p, ctx, reporte, G, T.resumen(t.asignados, t.valesUnicos));
  if (!grupos.length) return vacio(p, ctx, G);

  p.tarjetas([
    { rotulo: T.asignados, valor: t.asignados, detalle: T.valesUnicos(t.valesUnicos) },
    { rotulo: T.entregados, valor: t.entregados, detalle: T.deAsignados(t.asignados) },
    { rotulo: T.efectividad, valor: pct(t.efectividad), tono: m.nivelCumplimiento(t.efectividad, t.metaEfectividad), detalle: T.meta(t.metaEfectividad, m.textoDiferencia(t.diferenciaMetaEfectividad)) },
    { rotulo: T.pendientes, valor: t.pendientes, detalle: T.pendientesDetalle(t.pendientesAtrasados, t.pendientes - t.pendientesAtrasados), tonoDetalle: t.pendientesAtrasados ? 'rojo' : '' },
    { rotulo: T.aTiempo, valor: t.aTiempo, tono: 'verde', detalle: T.deEntregados(t.entregados) },
    { rotulo: T.atrasados, valor: t.atrasados, tono: 'rojo', detalle: t.porcentajeAtrasados === null ? T.sinEntregados : T.porcentajeDeEntregados(pct(t.porcentajeAtrasados)) },
    { rotulo: T.cumplimiento, valor: pct(t.cumplimiento), tono: m.nivelCumplimiento(t.cumplimiento, t.meta), detalle: T.meta(t.meta, m.textoDiferencia(t.diferenciaMeta)) },
    { rotulo: T.promedio, valor: m.textoDias(t.promedioAtraso), detalle: T.promedioDetalle },
    { rotulo: T.rechazos, valor: t.propuestasRechazadas, detalle: t.porcentajePropuestasRechazadas === null ? T.sinPropuestas : T.rechazosDetalle(pct(t.porcentajePropuestasRechazadas)) }
  ], 5);

  // Tres viñetas con los números de los totales.
  const efectividad = t.asignados
    ? `${P.efectividad(pct(t.efectividad), t.entregados, t.asignados, t.metaEfectividad)}; ${t.cumplimiento === null ? P.sinEntregados : P.cumplimiento(pct(t.cumplimiento), t.meta)}.`
    : P.sinAsignados;
  const atrasos = !t.pendientes && !t.atrasados
    ? P.sinPendientesNiAtrasos
    : `${P.pendientes(t.pendientes, t.pendientesAtrasados)} y ${P.entregasConAtraso(t.atrasados)}${t.promedioAtraso === null ? '' : `; ${P.atrasoPromedio(m.textoDias(t.promedioAtraso))}`}.`;
  const rechazos = t.porcentajePropuestasRechazadas === null ? P.sinPropuestas : P.rechazadas(t.propuestasRechazadas, t.conPropuesta, pct(t.porcentajePropuestasRechazadas));
  p.diagnostico(G.pdf.diagnostico, [efectividad, atrasos, rechazos]);

  // Las gráficas de la pantalla; el rechazo al ingreso está oculto allí y tampoco se imprime.
  const nivel = reporte.nivel || 'grupo';
  const titulos = T.titulos[nivel](reporte.sujeto);
  const barras = nivel === 'semana' ? reporte.grafica.map(g => ({ ...g, nombre: m.nombreSemana(g.id) })) : reporte.grafica;
  graficaApilada(p, svc, ctx, {
    titulo: titulos.estado, sub: nivel === 'semana' ? T.estadoSubSemana : T.estadoSub, barras,
    segmentos: [{ clave: 'aTiempo', color: VERDE }, { clave: 'atrasados', color: CORAL }, { clave: 'pendientesEnTiempo', color: AMBAR }, { clave: 'pendientesAtrasados', color: GRANATE }]
      .map(s => ({ ...s, rotulo: T.segmentos[s.clave] })),
    textoTotal: T.total
  });
  // «Sin asignar» no puede entregar: no entra en la gráfica de cumplimiento ni en la de propuestas.
  const conEntregas = barras.filter(g => g.id !== 0).map(g => ({ nombre: g.nombre, valor: g.cumplimiento, nivel: m.nivelCumplimiento(g.cumplimiento, t.meta), texto: pct(g.cumplimiento) }));
  if (conEntregas.length) graficaConMeta(p, svc, ctx, { titulo: titulos.cumplimiento, sub: T.cumplimientoSub(t.meta), items: conEntregas, meta: t.meta, rotuloMeta: T.lineaMeta(t.meta) });
  const vista = T.vistas.propuesta;
  const pares = barras.filter(g => g.id !== 0).map(g => ({ nombre: g.nombre, base: g.conPropuesta, rechazo: g.propuestasRechazadas }));
  if (pares.length) {
    graficaDeSeries(p, svc, ctx, {
      titulo: titulos.rechazos, sub: `${vista.titulo}. ${vista.sub}`, grupos: pares,
      series: [{ clave: 'base', color: VERDE, rotulo: vista.base }, { clave: 'rechazo', color: ROJO, rotulo: vista.rechazo }],
      columna: (g) => T.tipTasa(m.textoTasa(g.rechazo, g.base)),
      aviso: { texto: T.textoTasa(vista.tasa, pct(t.porcentajePropuestasRechazadas), t.propuestasRechazadas, t.conPropuesta), color: ROJO }
    });
  }

  const N = (campo, tono) => (f) => (f[campo] > 0 && tono ? { semaforo: { texto: String(f[campo]), tono } } : String(f[campo] ?? m.RAYA));
  const C = T.columnas;
  const nivelDe = (f) => m.nivelCumplimiento(f.cumplimiento, t.meta);
  tablaJerarquica(p, svc, ctx, {
    titulo: T.tablaTitulo, columnaNombre: T.columnaNombre, grupos, total: t, textoTotal: G.totalGeneral.toUpperCase(),
    columnas: [
      { titulo: C.asignados, celda: N('asignados') },
      { titulo: C.entregados, celda: N('entregados') },
      { titulo: C.pendientes, celda: N('pendientes') },
      { titulo: C.pendientesAtrasados, celda: N('pendientesAtrasados', 'rojo') },
      { titulo: C.progreso, celda: (f) => pct(f.efectividad) },
      { titulo: C.aTiempo, celda: N('aTiempo', 'verde') },
      { titulo: C.atrasados, celda: N('atrasados', 'rojo') },
      { titulo: C.promedio, celda: (f) => m.textoDias(f.promedioAtraso) },
      { titulo: C.cumplimiento, ancho: 1.4, celda: (f) => (nivelDe(f) ? { semaforo: { texto: pct(f.cumplimiento), tono: nivelDe(f) } } : pct(f.cumplimiento)) },
      { titulo: C.propuestasRechazadas, celda: N('propuestasRechazadas') }
    ]
  });
}

// ---- reporte 6 ----------------------------------------------------------------------------------------------------------------------------
function dibujarVendedores(p, svc, ctx, reporte, m) {
  const T = m.TEXTOS_VENDEDORES; const G = m.TEXTOS_GERENCIA; const P = T.pdf;
  const t = reporte.totales; const pct = m.textoPorcentaje;
  const grupos = reporte.tiendas.map(g => ({ ...g, hijos: g.asesores }));
  encabezadoCorte(p, ctx, reporte, G, T.resumen(t.creados));
  if (!grupos.length) return vacio(p, ctx, G);

  const sobre = (valor, texto, sinDato) => (valor === null ? sinDato : texto(pct(valor), t.recibidos));
  p.tarjetas([
    { rotulo: T.creados, valor: t.creados, detalle: T.baseCreados(t.recibidos) },
    { rotulo: T.aTiempo, valor: t.aTiempo, tono: 'verde', detalle: sobre(t.cumplimiento, T.deRecibidos, T.sinRecibidos) },
    { rotulo: T.atrasoSinRecibir, valor: `${t.atrasados} / ${t.noRecibidos}`, tono: 'rojo', detalle: sobre(t.porcentajeAtrasados, T.deRecibidosConAtraso, T.sinRecibidos) },
    { rotulo: T.urgentes, valor: t.urgentes, tono: 'ambar', detalle: sobre(t.porcentajeUrgentes, T.deCreados, T.sinCreados) },
    { rotulo: T.modificaciones, valor: t.modificaciones, tono: 'azul', detalle: sobre(t.porcentajeModificaciones, T.deCreados, T.sinCreados) }
  ], 5);

  const vinietas = !t.creados
    ? [P.sinCreados]
    : [
      `${P.creados(t.creados)}${t.recibidos ? P.medidos(t.aTiempo, pct(t.cumplimiento), t.atrasados) : P.sinMedidos}`,
      t.noRecibidos ? P.sinRecibir(t.noRecibidos) : P.sinRecibirNinguno,
      P.urgentesModificaciones(t.urgentes, pct(t.porcentajeUrgentes), t.modificaciones, pct(t.porcentajeModificaciones))
    ];
  p.diagnostico(G.pdf.diagnostico, vinietas);

  const { nivel = 'grupo', sujeto, items, recepcion } = reporte.grafica;
  const barras = nivel === 'semana' ? items.map(g => ({ ...g, nombre: m.nombreSemana(g.id) })) : items;
  graficaDeSeries(p, svc, ctx, {
    titulo: T.volumenTitulos[nivel](sujeto), sub: T.volumenSub, grupos: barras,
    series: [{ clave: 'creados', color: BASE }, { clave: 'urgentes', color: AMBAR }, { clave: 'modificaciones', color: CELESTE }].map(s => ({ ...s, rotulo: T.series[s.clave] }))
  });

  // Recepción: a tiempo y con atraso van sobre los recibidos; sin recibir es un conteo y su barra va sobre los creados.
  const recibidos = recepcion.aTiempo + recepcion.atrasados;
  const filas = [
    { nombre: T.recepcion.aTiempo, valor: recepcion.aTiempo, maximo: recibidos, color: VERDE, texto: `${recepcion.aTiempo} · ${pct(t.cumplimiento)}` },
    { nombre: T.recepcion.atrasados, valor: recepcion.atrasados, maximo: recibidos, color: CORAL, texto: `${recepcion.atrasados} · ${pct(t.porcentajeAtrasados)}` },
    { nombre: T.recepcion.noRecibidos, valor: recepcion.noRecibidos, maximo: recepcion.total, color: AMBAR, texto: T.vales(recepcion.noRecibidos) }
  ];
  graficaDeRecepcion(p, svc, ctx, { titulo: T.recepcionTitulo, sub: T.recepcionSub(recibidos), filas });

  const N = (campo, tono) => (f) => (f[campo] > 0 && tono ? { semaforo: { texto: String(f[campo]), tono } } : String(f[campo] ?? m.RAYA));
  const C = T.columnas;
  const nivelDe = (f) => m.nivelCumplimiento(f.cumplimiento, t.meta);
  tablaJerarquica(p, svc, ctx, {
    titulo: T.tablaTitulo, columnaNombre: T.columnaNombre, grupos, total: t, textoTotal: G.totalGeneral.toUpperCase(),
    columnas: [
      { titulo: C.creados, celda: N('creados') },
      { titulo: C.aTiempo, celda: N('aTiempo', 'verde') },
      { titulo: C.atrasados, celda: N('atrasados', 'rojo') },
      { titulo: C.noRecibidos, celda: N('noRecibidos', 'ambar') },
      { titulo: C.cumplimiento, celda: (f) => (nivelDe(f) ? { semaforo: { texto: pct(f.cumplimiento), tono: nivelDe(f) } } : pct(f.cumplimiento)) },
      { titulo: C.urgentes, celda: N('urgentes') },
      { titulo: C.modificaciones, celda: N('modificaciones') }
    ]
  });
}

function graficaDeRecepcion(p, svc, ctx, { titulo, sub, filas }) {
  const ALTO = 15;
  p.bloque(30 + 12 + filas.length * ALTO);
  p.encabezadoGrafica(titulo, sub);
  const nombreW = p.nombresDe(filas.map(f => f.nombre));
  const reserva = Math.max(...filas.map(f => p.ancho(f.texto, 7.5, true))) + 10;
  const x0 = MARGEN + nombreW + 8; const pista = ctx.anchoContenido - nombreW - 8 - reserva;
  filas.forEach((f) => {
    svc._espacio(ctx, ALTO);
    const yBarra = ctx.y - ALTO + 3; const base = yBarra + 1.8;
    p.aDerecha(p.ajustar(f.nombre, nombreW, 7.5), MARGEN + nombreW, base, { size: 7.5 });
    const w = f.valor > 0 && f.maximo > 0 ? Math.max(Math.min(f.valor / f.maximo, 1) * pista, 1.5) : 0;
    if (w) p.rect(x0, yBarra, w, 9, f.color);
    p.texto(f.texto, x0 + w + 4, base, { size: 7.5, bold: true });
    ctx.y -= ALTO;
  });
  ctx.y -= 8;
}

// ---- piezas comunes -----------------------------------------------------------------------------------------------------------------------
// Estado del corte (como el aviso de la pantalla) y, a la derecha, el resumen de lo que se imprime.
function encabezadoCorte(p, ctx, reporte, G, resumen) {
  const periodo = reporte.periodo;
  const corte = periodo.cerrado ? `${periodo.etiquetaCorte} · ${G.corteCerrado}` : `${G.corteEnCurso}: ${G.corteEnCursoDetalle}.`;
  p.texto(corte, MARGEN, ctx.y - 2, { size: 7.5, bold: true, color: GRIS });
  p.aDerecha(resumen, p.derecha, ctx.y - 2, { size: 7.5, color: GRIS });
  ctx.y -= 16;
}

function vacio(p, ctx, G) {
  p.bloque(50);
  p.texto(G.vacioTitulo, MARGEN, ctx.y - 10, { size: 11, bold: true });
  p.texto(G.vacioTexto, MARGEN, ctx.y - 26, { size: 9, color: GRIS });
  ctx.y -= 40;
}

// Dibuja el cuerpo del reporte (el encabezado de página ya lo imprimió el servicio del PDF).
async function dibujarReporteGerencia(svc, ctx, reporte) {
  const m = await cargarModulos();
  const p = crearPincel(svc, ctx);
  if (reporte.tipo === 'cumplimiento-talleres') dibujarTalleres(p, svc, ctx, reporte, m);
  else dibujarVendedores(p, svc, ctx, reporte, m);
}

module.exports = { dibujarReporteGerencia, cargarModulos, seleccionDeTalleres, seleccionDeVendedores, ES_REPORTE_GERENCIA };
