// src/modules/tickets/services/reporteArchivoService.js
// El reporte para descargar: PDF A4 vertical (según el mockup) y CSV que abre en Excel.
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const reporteService = require('./reporteService');
const reglas = require('../reglas');
const { NOMBRE_ESTADO } = require('../constantes');

const ANCHO = 595;
const ALTO = 842;
const MARGEN = 36;
const CONTENIDO = ANCHO - MARGEN * 2;
const LIMITE = ALTO - 52;
const TINTA = rgb(0.06, 0.09, 0.16);
const TENUE = rgb(0.39, 0.45, 0.55);
const BORDE = rgb(0.8, 0.84, 0.9);
const FONDO = rgb(0.95, 0.96, 0.98);
const AZUL = rgb(0.15, 0.39, 0.92);
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const dia = (v) => `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}`;
const pct = (v) => (v === null ? '—' : `${v} %`);
// «34 min» o «5.2 h»
const duracion = (m) => (m === null ? '—' : (m < 60 ? `${m} min` : `${Math.round(m / 6) / 10} h`));
// Un día hábil son diez horas. Cero minutos hábiles: se pasó del plazo cuando ya había cerrado la jornada.
const atraso = (m) => (!m ? 'Tras el cierre' : (m >= 600 ? `${Math.round(m / 600)} d` : duracion(m)));

function periodo(desde, hasta) {
  const parte = (v) => ({ d: Number(v.slice(8, 10)), m: MESES[Number(v.slice(5, 7)) - 1], a: v.slice(0, 4) });
  const a = parte(desde);
  const b = parte(hasta);
  if (desde === hasta) return `${a.d} ${a.m} ${a.a}`;
  if (a.a !== b.a) return `${a.d} ${a.m} ${a.a} – ${b.d} ${b.m} ${b.a}`;
  return a.m === b.m ? `${a.d}–${b.d} ${b.m} ${b.a}` : `${a.d} ${a.m} – ${b.d} ${b.m} ${b.a}`;
}

// Un valor que empieza como fórmula se escribe como texto para que Excel no lo ejecute.
function celda(valor) {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
}

class ReporteArchivoService {
  async csv(usuario, query) {
    const r = await reporteService.datos(usuario, query);
    const horas = (m) => (m === null ? '' : (Math.round(m / 6) / 10).toFixed(1));
    const filas = [
      ['Ticket', 'Reportado', 'Estado', 'Prioridad', 'Categoría', 'Sede', 'Asunto', 'Solicitante', 'Técnico', 'Tomado', 'Resuelto', 'Plazo', 'A tiempo', 'Horas para tomar', 'Horas para resolver', 'Causa', 'Reaperturas', 'Calificación'],
      ...r.filas.map(t => [t.correlativo, t.creado_en, NOMBRE_ESTADO[t.estado], t.prioridad, t.categoria, t.sede, t.asunto, t.solicitante_nombre, t.tecnico,
        t.tomado_en, t.resuelto_en, t.vence_resolver, t.a_tiempo === null ? '' : (t.a_tiempo ? 'Sí' : 'No'), horas(t.min_tomar), horas(t.min_resolver), t.causa, t.reaperturas, t.calificacion])
    ];
    // La marca inicial hace que Excel lea los acentos.
    return { nombre: `reporte-it-${r.desde}-a-${r.hasta}.csv`, contenido: `﻿${filas.map(f => f.map(celda).join(',')).join('\r\n')}\r\n` };
  }

  async pdf(usuario, query, { filtrosTexto }) {
    const r = await reporteService.datos(usuario, query);
    const incluir = (clave, defecto = true) => (query[clave] === undefined ? defecto : query[clave] === '1');
    const doc = await PDFDocument.create();
    doc.setTitle(`Reporte de soporte ${periodo(r.desde, r.hasta)}`);
    const normal = await doc.embedFont(StandardFonts.Helvetica);
    const negrita = await doc.embedFont(StandardFonts.HelveticaBold);
    const dibujables = new Set(normal.getCharacterSet());
    const seguro = (v) => [...String(v ?? '').replace(/[\r\n\t]+/g, ' ')].map(c => (dibujables.has(c.codePointAt(0)) ? c : '?')).join('');

    let pagina;
    let y;
    const escribir = (valor, x, arriba, { cuerpo = 9, bold = false, color = TINTA, derecha = false, ancho } = {}) => {
      const fuente = bold ? negrita : normal;
      let texto = seguro(valor);
      if (ancho && fuente.widthOfTextAtSize(texto, cuerpo) > ancho) {
        while (texto.length > 1 && fuente.widthOfTextAtSize(`${texto}...`, cuerpo) > ancho) texto = texto.slice(0, -1);
        texto = `${texto}...`;
      }
      pagina.drawText(texto, { x: derecha ? x - fuente.widthOfTextAtSize(texto, cuerpo) : x, y: ALTO - arriba - cuerpo * 0.82, size: cuerpo, font: fuente, color });
    };
    const caja = (x, arriba, ancho, alto, opciones) => pagina.drawRectangle({ x, y: ALTO - arriba - alto, width: ancho, height: alto, ...opciones });
    const hoja = (subtitulo) => {
      pagina = doc.addPage([ANCHO, ALTO]);
      escribir('MundiTrofeos S.A. · Soporte IT', MARGEN, 36, { color: TENUE });
      escribir('Reporte de soporte', MARGEN, 50, { cuerpo: 19, bold: true });
      escribir(periodo(r.desde, r.hasta), ANCHO - MARGEN, 40, { cuerpo: 13, bold: true, derecha: true });
      escribir(subtitulo, ANCHO - MARGEN, 58, { color: TENUE, derecha: true });
      caja(MARGEN, 85, CONTENIDO, 1.6, { color: TINTA });
      y = 99;
    };
    const caber = (alto) => { if (y + alto > LIMITE) hoja('Detalle'); };
    const titulo = (texto, sigue = 40) => { caber(27 + sigue); escribir(texto, MARGEN, y, { cuerpo: 12, bold: true }); y += 24; };

    hoja(`${filtrosTexto} · generado ${dia(reglas.ahora())}`);

    if (incluir('cifras')) {
      const c = r.cifras;
      const cajas = [['Recibidos', c.recibidos], ['Resueltos', c.resueltos], ['A tiempo', pct(c.a_tiempo)], ['Tomar', duracion(c.min_tomar)], ['Resolver', duracion(c.min_resolver)], ['Reabiertos', c.reabiertos]];
      const ancho = (CONTENIDO - 5 * 5) / 6;
      cajas.forEach(([rotulo, valor], i) => {
        const x = MARGEN + i * (ancho + 5);
        caja(x, y, ancho, 38, { borderColor: BORDE, borderWidth: 0.8 });
        escribir(rotulo, x + 7, y + 8, { cuerpo: 8, color: TENUE });
        escribir(valor, x + 7, y + 20, { cuerpo: 12, bold: true });
      });
      y += 52;
    }

    const barras = (nombre, lista) => {
      if (!lista.length) return;
      titulo(nombre, lista.length * 21);
      const maximo = Math.max(...lista.map(g => g.n));
      for (const g of lista) {
        caber(21);
        escribir(g.nombre, MARGEN, y, { ancho: 102 });
        const largo = Math.max(3, g.n / maximo * 317);
        caja(MARGEN + 110, y - 1, largo, 8, { color: AZUL });
        escribir(g.n, MARGEN + 118 + largo, y, { bold: true });
        y += 21;
      }
      y += 6;
    };
    if (incluir('graficas')) {
      barras('Tickets por sede', r.porSede);
      barras('Tickets por categoría', r.porCategoria);
      barras('Causas de lo resuelto', r.causas);
    }

    // columnas: [título, ancho, valor]
    const tabla = (nombre, columnas, filas, vacio) => {
      titulo(nombre);
      if (!filas.length) { escribir(vacio, MARGEN, y, { color: TENUE }); y += 28; return; }
      const fila = (celdas, { bold = false, fondo } = {}) => {
        if (fondo) caja(MARGEN, y, CONTENIDO, 18, { color: FONDO });
        let x = MARGEN;
        columnas.forEach(([, ancho], i) => { escribir(celdas[i], x + 8, y + 5, { bold, ancho: ancho - 10 }); x += ancho; });
        caja(MARGEN, y + 18, CONTENIDO, 0.6, { color: BORDE });
        y += 18;
      };
      const cabecera = () => fila(columnas.map(c => c[0]), { bold: true, fondo: true });
      cabecera();
      for (const f of filas) {
        if (y + 18 > LIMITE) { hoja('Detalle'); cabecera(); }
        fila(columnas.map(c => c[2](f)));
      }
      y += 14;
    };

    const detalle = incluir('tecnicos') || incluir('vencidos') || incluir('lista', false);
    if (detalle && (incluir('cifras') || incluir('graficas'))) hoja('Detalle');
    if (incluir('tecnicos')) {
      tabla('Por técnico', [['Técnico', 175, t => t.nombre], ['Tomados', 62, t => t.tomados], ['Resueltos', 65, t => t.resueltos], ['A tiempo', 62, t => pct(t.a_tiempo)], ['Promedio', 80, t => duracion(t.min_promedio)], ['Visitas', 79, t => t.visitas]], r.tecnicos, 'Nadie tomó tickets en este periodo.');
    }
    if (incluir('vencidos')) {
      tabla('Fuera de plazo', [['Ticket', 82, t => t.correlativo], ['Asunto', 185, t => t.asunto], ['Sede', 100, t => t.sede], ['Técnico', 100, t => t.tecnico || 'Sin técnico'], ['Atraso', 56, t => atraso(t.atraso)]], r.vencidos, 'Ningún ticket fuera de plazo.');
      if (r.abiertos.length) tabla('Todavía abiertos', [['Estado', 200, g => g.nombre], ['Tickets', 323, g => g.n]], r.abiertos, '');
    }
    if (incluir('lista', false)) {
      tabla('Lista de tickets', [['Ticket', 82, t => t.correlativo], ['Reportado', 70, t => dia(t.creado_en)], ['Asunto', 180, t => t.asunto], ['Sede', 96, t => t.sede], ['Estado', 95, t => NOMBRE_ESTADO[t.estado]]], r.filas, 'No hay tickets en este periodo.');
    }
    if (r.truncado) { caber(20); escribir('El reporte llegó al máximo de tickets; acorta el periodo para verlos todos.', MARGEN, y, { color: TENUE }); }

    const paginas = doc.getPages();
    paginas.forEach((p, i) => p.drawText(`Hoja ${i + 1} de ${paginas.length}`, { x: MARGEN, y: 28, size: 8, font: normal, color: TENUE }));
    return { nombre: `reporte-it-${r.desde}-a-${r.hasta}.pdf`, contenido: Buffer.from(await doc.save()) };
  }
}

module.exports = new ReporteArchivoService();
module.exports.celda = celda;
