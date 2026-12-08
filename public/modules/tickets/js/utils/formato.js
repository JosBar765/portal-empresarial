// public/modules/tickets/js/utils/formato.js
// El servidor entrega las fechas como «AAAA-MM-DD HH:MM:SS» en hora de Guatemala (UTC-6).
const OFFSET = 6 * 60 * 60 * 1000;
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const instante = (s) => Date.parse(`${String(s).replace(' ', 'T')}${String(s).length === 10 ? 'T00:00:00' : ''}-06:00`);
export const hoyISO = () => new Date(Date.now() - OFFSET).toISOString().slice(0, 10);
export const sumarDias = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const diaSemana = (iso) => DIAS[new Date(`${iso.slice(0, 10)}T00:00:00Z`).getUTCDay()];
export const diaMes = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '');
export const hora = (s) => (s ? s.slice(11, 16) : '');
export const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// «08/12 09:14»
export const fechaHora = (s) => (s ? `${diaMes(s)} ${hora(s)}` : '');
// «Mié 09/12 · 10:00»
export const fechaVisita = (s) => (s ? `${mayuscula(diaSemana(s))} ${diaMes(s)} · ${hora(s)}` : '');

// «hoy 13:14», «mañana 09:00», «14/12 18:00»
export function cuando(s) {
  if (!s) return '';
  const dia = s.slice(0, 10);
  if (dia === hoyISO()) return `hoy ${hora(s)}`;
  if (dia === sumarDias(hoyISO(), 1)) return `mañana ${hora(s)}`;
  return fechaHora(s);
}

export function hace(s) {
  const minutos = Math.floor((Date.now() - instante(s)) / 60000);
  if (!(minutos >= 1)) return 'hace un momento';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 24 * 60) return `hace ${Math.floor(minutos / 60)} h`;
  return fechaHora(s);
}

export const duracion = (minutos) => {
  const m = Math.max(0, Math.round(minutos || 0));
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h`;
};

export function iniciales(nombre) {
  const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '--';
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

export const soloNombre = (nombre) => String(nombre || '').trim().split(/\s+/)[0] || '';
