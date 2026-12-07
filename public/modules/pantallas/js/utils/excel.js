// public/modules/pantallas/js/utils/excel.js
// Pegado desde Excel (texto separado por tabulaciones). Misma conducta que el panel original.
const pad = n => String(n).padStart(2, '0');
export const sinAcentos = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Filas y celdas; respeta comillas de celdas con saltos de línea.
export function filas(texto) {
  const out = []; let fila = [], celda = '', comillas = false;
  texto = String(texto || '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (comillas) {
      if (ch === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (ch === '"') comillas = false;
      else celda += ch;
    } else if (ch === '"' && celda === '') comillas = true;
    else if (ch === '\t') { fila.push(celda); celda = ''; }
    else if (ch === '\n') { fila.push(celda); out.push(fila); fila = []; celda = ''; }
    else celda += ch;
  }
  if (celda !== '' || fila.length) { fila.push(celda); out.push(fila); }
  return out.map(f => f.map(c => c.trim())).filter(f => f.some(c => c !== ''));
}

// 15/12/2026, 15-12-26, 2026-12-15, 15 dic 2026 o número de serie de Excel → AAAA-MM-DD.
export function fecha(v, anioPorDefecto) {
  v = String(v || '').trim();
  if (!v) return '';
  let m;
  if ((m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if ((m = v.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/))) {
    let y = m[3] ? Number(m[3]) : (anioPorDefecto || new Date().getFullYear());
    if (y < 100) y += 2000;
    return `${y}-${pad(m[2])}-${pad(m[1])}`;
  }
  if ((m = sinAcentos(v).match(/^(\d{1,2})\s*(?:de\s*)?([a-z]{3})[a-z]*\.?\s*(?:de\s*)?(\d{4})?$/))) {
    const mes = MESES.indexOf(m[2]) + 1;
    if (mes) return `${m[3] || anioPorDefecto || new Date().getFullYear()}-${pad(mes)}-${pad(m[1])}`;
  }
  if (/^\d{5}(\.\d+)?$/.test(v)) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(v)) * 86400000);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }
  return '';
}

// 8:00, 08:00 a. m., 2:30 pm, 14:30 o fracción de Excel → HH:MM.
export function hora(v) {
  v = sinAcentos(v).replace(/\s+/g, '');
  if (!v) return '';
  if (/^0?\.\d+$/.test(v)) { const min = Math.round(Number(v) * 1440); return `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`; }
  const m = v.match(/^(\d{1,2})(?::(\d{2}))?(?::\d{2})?(a\.?m\.?|p\.?m\.?)?$/);
  if (!m) return '';
  let h = Number(m[1]); const min = Number(m[2] || 0);
  if (m[3]?.startsWith('p') && h < 12) h += 12;
  if (m[3]?.startsWith('a') && h === 12) h = 0;
  return h < 24 && min < 60 ? `${pad(h)}:${pad(min)}` : '';
}

export function opcion(v, op) {
  const s = sinAcentos(v);
  if (!s) return '';
  for (const o of op) {
    const [val, etq] = Array.isArray(o) ? o : [o, o];
    if (sinAcentos(val) === s || sinAcentos(etq) === s) return val;
  }
  for (const o of op) { // coincidencia parcial: "lun" → Lunes
    const [val, etq] = Array.isArray(o) ? o : [o, o];
    if (sinAcentos(etq).startsWith(s) || s.startsWith(sinAcentos(etq))) return val;
  }
  return '';
}

// "Metal, Pintura y Cromo" → lista; el nombre de un grupo se cambia por sus talleres.
export function multiple(v, op, grupos = []) {
  const partes = String(v || '').split(/\s*(?:,|;|\/|\+|\sy\s)\s*/i).map(x => x.trim()).filter(Boolean);
  return [...new Set(partes.flatMap(x => {
    const g = grupos.find(gr => sinAcentos(gr.nombre) === sinAcentos(x));
    if (g && !Array.isArray(op)) return g.talleres;
    return [Array.isArray(op) ? (opcion(x, op) || x) : x];
  }))];
}

export function numero(v) {
  const s = String(v || '').replace(/[%\sQ$,]/g, '');
  return s === '' || isNaN(Number(s)) ? '' : Number(s);
}

// Filas pegadas → objetos según las columnas de la tabla.
export function aColumnas(texto, columnas, { grupos = [], ubicaciones = [] } = {}) {
  let lineas = filas(texto);
  if (!lineas.length) return [];
  // Si la primera fila parece encabezado, se omite.
  const enc = lineas[0].map(sinAcentos);
  if (columnas.some((c, i) => enc[i] && (enc[i] === sinAcentos(c.l) || enc[i] === sinAcentos(c.k)))) lineas = lineas.slice(1);
  return lineas.map(f => {
    const o = {};
    columnas.forEach((c, i) => {
      const v = f[i] ?? '';
      o[c.k] = c.t === 'date' ? fecha(v) : c.t === 'time' ? hora(v) : c.t === 'number' ? numero(v)
        : c.t === 'multi' ? multiple(v, c.op, grupos)
        : c.op === '@ubicaciones' ? (opcion(v, ubicaciones) || v)
        : c.t === 'select' && Array.isArray(c.op) && !c.libre ? (opcion(v, c.op) || (c.def ?? '')) : v;
    });
    return o;
  });
}

// Lista de cumpleaños pegada: Nombre | Fecha de nacimiento | Área. El año no se guarda.
export function leerCumpleanos(texto) {
  let lineas = filas(texto);
  if (lineas[0] && /nombre/i.test(lineas[0][0])) lineas = lineas.slice(1);
  const validas = [], malas = [];
  for (const f of lineas) {
    const iso = fecha(f[1], 2000);
    const [, mes, dia] = iso.split('-').map(Number);
    // Mismo rango que exige el servidor.
    if (!f[0] || !(mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31)) { malas.push(f.join(' ')); continue; }
    validas.push({ nombre: f[0], dia, mes, area: f[2] || '' });
  }
  return { validas, malas, total: lineas.length };
}
