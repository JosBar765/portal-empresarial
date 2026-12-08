// public/modules/tickets/js/views/lista.js
// Tabla en la computadora y tarjetas en el celular, a partir de las mismas filas.
import { h } from '../utils/dom.js';

export const abrirTicket = (id) => { window.location.hash = `#/ticket/${id}`; };

// columnas: [{ titulo, celda(t) }] · tarjeta(t): lo que se ve en el celular · accion(t): botón opcional
export function listado(filas, { columnas, tarjeta, accion, etiqueta }) {
  const conClic = (nodo, t) => {
    nodo.addEventListener('click', (e) => { if (!e.target.closest('button, a')) abrirTicket(t.id); });
    nodo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === nodo) abrirTicket(t.id); });
    return nodo;
  };
  const tabla = h('div', { class: 'tkt-tabla-contenedor', role: 'region', 'aria-label': etiqueta, tabindex: '0' },
    h('table', { class: 'tkt-tabla' },
      h('thead', {}, h('tr', {}, columnas.map(c => h('th', { scope: 'col', text: c.titulo })), accion ? h('th', { scope: 'col' }, h('span', { class: 'tkt-oculto', text: 'Acciones' })) : null)),
      h('tbody', {}, filas.map(t => conClic(h('tr', { class: 'tkt-fila', tabindex: '0' },
        columnas.map(c => h('td', {}, c.celda(t))), accion ? h('td', { class: 'tkt-celda-accion' }, accion(t)) : null), t)))));
  const tarjetas = h('ul', { class: 'tkt-tarjetas' }, filas.map(t => conClic(h('li', { class: 'tkt-tarjeta', tabindex: '0' }, tarjeta(t), accion ? accion(t) : null), t)));
  return [tabla, tarjetas];
}

// Dos renglones en una celda: el dato y su detalle.
export const doble = (principal, detalle) => h('div', { class: 'tkt-doble' }, h('strong', { text: principal || '—' }), detalle ? h('small', { text: detalle }) : null);

export function pestanas(lista, activa, alElegir) {
  return h('div', { class: 'tkt-tabs', role: 'tablist' }, lista.map(p => h('button', {
    type: 'button', role: 'tab', class: `tkt-tab${p.valor === activa ? ' tkt-tab--activa' : ''}`, 'aria-selected': String(p.valor === activa), onclick: () => alElegir(p.valor)
  }, p.texto, p.numero === undefined ? null : h('span', { class: 'tkt-tab-numero', text: String(p.numero) }))));
}
