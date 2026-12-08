// public/modules/tickets/js/components/chips.js
import { h } from '../utils/dom.js';
import { duracion } from '../utils/formato.js';

export const PRIORIDAD = { urgente: 'Urgente', alta: 'Alta', media: 'Media', baja: 'Baja' };

export const chip = (texto, clase = 'tkt-chip--neutro') => h('span', { class: `tkt-chip ${clase}`, text: texto });
export const chipPrioridad = (codigo) => (codigo ? chip(PRIORIDAD[codigo], `tkt-chip--${codigo}`) : null);
export const chipEstado = (t) => chip(t.estado_nombre, `tkt-chip--estado-${t.estado}`);

// «Tomar en 10 min», «En tiempo · 2 h», «Vencido», «Reloj detenido»
export function chipPlazo(t) {
  const s = t.semaforo;
  if (!s) return null;
  if (s.situacion === 'detenido') return chip('Reloj detenido');
  const tomar = t.estado === 'nuevo';
  if (s.situacion === 'vencido') return chip(tomar ? 'Sin tomar a tiempo' : 'Vencido', 'tkt-chip--vencido');
  if (s.situacion === 'por_vencer') return chip(`${tomar ? 'Tomar en' : 'Por vencer ·'} ${duracion(s.minutos)}`, 'tkt-chip--por-vencer');
  return chip(`${tomar ? 'Tomar en' : 'En tiempo ·'} ${duracion(s.minutos)}`, 'tkt-chip--en-tiempo');
}
