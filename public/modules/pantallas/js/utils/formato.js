// public/modules/pantallas/js/utils/formato.js
// Estado y programación de un contenido, como los resume la lista.
export const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const ESTADOS = ['En pantalla', 'Programado', 'Fuera de horario', 'Vencido', 'Apagado', 'Sin pantalla'];

const hoyISO = () => window.Plantillas.isoLocal(new Date());
const fechaTexto = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${window.Plantillas.MESES[m - 1].slice(0, 3)} ${y}`;
};

export function estadoContenido(c) {
  const hoy = hoyISO();
  if (!c.activo) return ['Apagado', ''];
  if (c.hasta && hoy > c.hasta) return ['Vencido', 'error'];
  if (c.desde && hoy < c.desde) return ['Programado', 'aviso'];
  if (!c.todas && !c.pantallas.length) return ['Sin pantalla', 'aviso'];
  return window.Plantillas.visibleAhora(c, new Date()) ? ['En pantalla', 'ok'] : ['Fuera de horario', 'aviso'];
}

export function resumenProgramacion(c) {
  const partes = [];
  if (c.desde && c.hasta) partes.push(`${fechaTexto(c.desde)} – ${fechaTexto(c.hasta)}`);
  else if (c.desde) partes.push(`Desde ${fechaTexto(c.desde)}`);
  else if (c.hasta) partes.push(`Hasta ${fechaTexto(c.hasta)}`);
  if (c.dias?.length && c.dias.length < 7) partes.push(c.dias.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DIAS_CORTOS[d]).join(' '));
  if (c.hora_desde || c.hora_hasta) partes.push(`${c.hora_desde || '00:00'}–${c.hora_hasta || '24:00'}`);
  return partes.join(' · ') || 'Siempre';
}

export function nombresPantallas(c, pantallas) {
  if (c.todas) return 'Todas las pantallas';
  const nombres = c.pantallas.map(id => pantallas.find(p => p.id === id)?.nombre).filter(Boolean);
  const otras = c.pantallas.length - nombres.length;
  if (otras) nombres.push(`${otras} pantalla${otras > 1 ? 's' : ''} más`);
  return nombres.length ? nombres.join(', ') : 'Ninguna pantalla (borrador)';
}
