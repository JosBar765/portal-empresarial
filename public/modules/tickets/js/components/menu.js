// public/modules/tickets/js/components/menu.js
// Botón con una lista desplegable (Más, Respuestas rápidas, Prioridad). Se cierra al elegir, con Escape o al tocar fuera.
import { h, icono } from '../utils/dom.js';

export function menu(texto, elementos, { clase = 'btn btn--ghost', arriba = false } = {}) {
  const lista = h('div', { class: `tkt-menu-lista${arriba ? ' tkt-menu-lista--arriba' : ''}`, role: 'menu', hidden: true });
  const boton = h('button', { class: clase, type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, texto, icono('chevron-down-outline'));
  const raiz = h('div', { class: 'tkt-menu' }, boton, lista);
  const fuera = (e) => { if (!raiz.contains(e.target)) cerrar(); };
  const tecla = (e) => { if (e.key === 'Escape') { cerrar(); boton.focus(); } };
  function cerrar() {
    lista.hidden = true;
    boton.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', fuera);
    document.removeEventListener('keydown', tecla);
  }
  lista.append(...elementos.map(e => h('button', { class: `tkt-menu-item${e.peligro ? ' tkt-menu-item--peligro' : ''}`, type: 'button', role: 'menuitem', text: e.texto, onclick: () => { cerrar(); e.alElegir(); } })));
  boton.addEventListener('click', () => {
    if (!lista.hidden) { cerrar(); return; }
    lista.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    document.addEventListener('click', fuera);
    document.addEventListener('keydown', tecla);
  });
  return raiz;
}
