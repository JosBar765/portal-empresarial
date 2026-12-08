// src/modules/tickets/services/ordenPdfService.js
// «Orden de soporte» en A4 vertical, con las medidas del mockup. Sin resolver sale con los espacios en blanco para
// llenar a mano; si ya se firmó en pantalla, lleva la firma.
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const ANCHO = 595;
const ALTO = 842;
const MARGEN = 36;
const CONTENIDO = ANCHO - MARGEN * 2;
const TINTA = rgb(0.06, 0.09, 0.16);
const TENUE = rgb(0.39, 0.45, 0.55);
const BORDE = rgb(0.8, 0.84, 0.9);
const FONDO = rgb(0.95, 0.96, 0.98);

const PRIORIDAD = { urgente: 'Urgente', alta: 'Alta', media: 'Media', baja: 'Baja' };
const MODALIDAD = { remoto: 'Remoto (AnyDesk)', presencial: 'Presencial', telefono: 'Por teléfono' };

// «AAAA-MM-DD HH:MM:SS» -> «dd/mm/aaaa HH:MM»
const fecha = (v) => (v ? `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}${v.length > 10 ? ` ${v.slice(11, 16)}` : ''}` : '');

function partir(texto, medir, ancho, maxLineas) {
  const lineas = [];
  for (const parrafo of String(texto || '').split(/\r?\n/)) {
    let actual = '';
    for (let palabra of parrafo.split(/\s+/).filter(Boolean)) {
      while (medir(palabra) > ancho) {
        let n = palabra.length;
        while (n > 1 && medir(palabra.slice(0, n)) > ancho) n -= 1;
        if (actual) { lineas.push(actual); actual = ''; }
        lineas.push(palabra.slice(0, n));
        palabra = palabra.slice(n);
      }
      const junto = actual ? `${actual} ${palabra}` : palabra;
      if (actual && medir(junto) > ancho) { lineas.push(actual); actual = palabra; } else actual = junto;
    }
    if (actual) lineas.push(actual);
  }
  if (lineas.length <= maxLineas) return lineas;
  const visibles = lineas.slice(0, maxLineas);
  visibles[maxLineas - 1] = `${visibles[maxLineas - 1].slice(0, -3)}...`;
  return visibles;
}

// `datos`: { ticket, causa, visita, firma (Buffer PNG o null) }
async function generar({ ticket: t, causa, visita, firma }) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Orden de soporte ${t.correlativo}`);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const negrita = await doc.embedFont(StandardFonts.HelveticaBold);
  const dibujables = new Set(normal.getCharacterSet());
  const seguro = (v) => [...String(v ?? '').replace(/\t/g, ' ')].map(c => (dibujables.has(c.codePointAt(0)) ? c : '?')).join('');
  const pagina = doc.addPage([ANCHO, ALTO]);

  // `arriba` se mide desde el borde superior, como en el mockup.
  const escribir = (valor, x, arriba, { cuerpo = 9, bold = false, color = TINTA, derecha = false, centro = false } = {}) => {
    const fuente = bold ? negrita : normal;
    const texto = seguro(valor);
    const ancho = fuente.widthOfTextAtSize(texto, cuerpo);
    pagina.drawText(texto, { x: derecha ? x - ancho : (centro ? x - ancho / 2 : x), y: ALTO - arriba - cuerpo * 0.82, size: cuerpo, font: fuente, color });
  };
  const caja = (x, arriba, ancho, alto, opciones) => pagina.drawRectangle({ x, y: ALTO - arriba - alto, width: ancho, height: alto, ...opciones });
  const linea = (x, arriba, ancho, grosor = 0.8) => caja(x, arriba, ancho, grosor, { color: TINTA });
  const unaLinea = (valor, ancho) => partir(seguro(valor), v => normal.widthOfTextAtSize(v, 9), ancho, 1)[0] || '';

  escribir('MundiTrofeos S.A. · Soporte IT', MARGEN, 36, { color: TENUE });
  escribir('Orden de soporte', MARGEN, 50, { cuerpo: 19, bold: true });
  escribir(t.correlativo, ANCHO - MARGEN, 40, { cuerpo: 13, bold: true, derecha: true });
  escribir(`Reportado ${fecha(t.creado_en)}`, ANCHO - MARGEN, 58, { color: TENUE, derecha: true });
  linea(MARGEN, 85, CONTENIDO, 1.6);

  let y = 99;
  const titulo = (texto) => { escribir(texto, MARGEN, y, { cuerpo: 12, bold: true }); y += 27; };
  // Filas de dos pares «rótulo · valor»; una fila con un solo par ocupa todo el ancho.
  const tabla = (filas) => {
    const alto = filas.length * 21 + 2;
    filas.forEach((fila, i) => {
      const arriba = y + 1 + i * 21;
      if (i % 2 === 0) caja(MARGEN + 1, arriba, CONTENIDO - 2, 21, { color: FONDO });
      const ancha = fila.length === 2;
      escribir(fila[0], MARGEN + 9, arriba + 6, { bold: true, color: TENUE });
      escribir(unaLinea(fila[1], ancha ? 420 : 165), MARGEN + 97, arriba + 6);
      if (!ancha) {
        escribir(fila[2], MARGEN + 270, arriba + 6, { bold: true, color: TENUE });
        escribir(unaLinea(fila[3], 160), MARGEN + 358, arriba + 6);
      }
    });
    caja(MARGEN, y, CONTENIDO, alto, { borderColor: BORDE, borderWidth: 0.8 });
    y += alto + 12;
  };
  const cuadro = (texto, alto) => {
    caja(MARGEN, y, CONTENIDO, alto, { borderColor: BORDE, borderWidth: 0.8 });
    partir(seguro(texto).trim(), v => normal.widthOfTextAtSize(v, 10), CONTENIDO - 18, Math.floor((alto - 12) / 13))
      .forEach((renglon, i) => escribir(renglon, MARGEN + 9, y + 10 + i * 13, { cuerpo: 10 }));
    y += alto + 12;
  };

  titulo('Solicitante');
  tabla([
    ['Nombre', t.solicitante_nombre, 'Teléfono', t.telefono || ''],
    ['Sede', t.sede, 'Área', [t.area, t.ubicacion].filter(Boolean).join(', ')]
  ]);

  titulo('Ticket');
  tabla([
    ['Categoría', t.categoria, 'Prioridad', PRIORIDAD[t.prioridad] || ''],
    ['Técnico', t.tecnico || '', 'Atención', MODALIDAD[t.modalidad] || (t.atencion === 'remota' ? 'Remota' : 'Presencial')],
    ['Asunto', t.asunto]
  ]);
  cuadro(t.descripcion, 44);

  const resuelto = Boolean(t.resuelto_en);
  titulo('Trabajo realizado');
  cuadro(resuelto ? t.solucion : '', resuelto ? 64 : 120);
  let plazo = fecha(t.vence_resolver);
  if (resuelto && t.vence_resolver) plazo = t.resuelto_en <= t.vence_resolver ? 'Cumplido' : 'Fuera de plazo';
  tabla([
    ['Causa', causa || '', 'Resuelto', fecha(t.resuelto_en)],
    ['Visita', fecha(visita), 'Plazo', plazo]
  ]);

  titulo('Repuestos o equipo entregado');
  cuadro(t.repuestos, 44);

  titulo('Conformidad');
  const columna = 246.5;
  const derecha = MARGEN + 276.5;
  if (firma) {
    const imagen = await doc.embedPng(firma);
    const escala = Math.min(200 / imagen.width, 52 / imagen.height);
    const [w, h] = [imagen.width * escala, imagen.height * escala];
    pagina.drawImage(imagen, { x: MARGEN + (columna - w) / 2, y: ALTO - y - 54 + (54 - h) / 2, width: w, height: h });
  }
  // Firmada en pantalla, IT no firma aparte: lo cerró desde su cuenta.
  if (firma) escribir('Cerrado desde su cuenta', derecha + columna / 2, y + 22, { color: TENUE, centro: true });
  else if (t.estado === 'cerrado' && !t.firmado_en) escribir('Cerrado sin firma', MARGEN + columna / 2, y + 22, { color: TENUE, centro: true });
  linea(MARGEN, y + 58, columna);
  linea(derecha, y + 58, columna);
  escribir(firma ? `${t.firma_nombre} · recibe conforme` : 'Nombre y firma de quien recibe', MARGEN + columna / 2, y + 64, { color: TENUE, centro: true });
  escribir(t.tecnico ? `${t.tecnico} · Soporte IT` : 'Soporte IT', derecha + columna / 2, y + 64, { color: TENUE, centro: true });
  y += 86;
  if (firma) escribir(`Firmada en pantalla el ${fecha(t.firmado_en)}.`, MARGEN, y, { cuerpo: 8, color: TENUE });
  else if (t.firmado_en) escribir(`Firmada en papel por ${t.firma_nombre}; la hoja quedó en el ticket.`, MARGEN, y, { cuerpo: 8, color: TENUE });
  else if (t.estado !== 'cerrado') escribir('Después de firmar, sube una foto de la hoja al ticket.', MARGEN, y, { cuerpo: 8, color: TENUE });

  return Buffer.from(await doc.save());
}

module.exports = { generar };
