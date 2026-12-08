// public/modules/tickets/js/views/estados.js
// Pantallas de mensaje: cargando, vacío, error y sin acceso.
import { h, icono, montar } from '../utils/dom.js';

export const enlace = (texto, href, primario = true) => h('a', { class: `btn ${primario ? 'btn--primary' : 'btn--ghost'}`, href, text: texto });
export const boton = (texto, alHacerClic, primario = true, extra = {}) =>
  h('button', { class: `btn ${primario ? 'btn--primary' : 'btn--ghost'}`, type: 'button', onclick: alHacerClic, ...extra }, texto);

export function pantallaMensaje({ icono: nombre = 'information-circle-outline', titulo, texto, acciones = [], tono = '' }) {
  return h('section', { class: 'tkt-card tkt-mensaje' },
    h('div', { class: `tkt-mensaje-icono ${tono ? `tkt-mensaje-icono--${tono}` : ''}`.trim() }, icono(nombre)),
    h('h2', { class: 'tkt-mensaje-titulo', text: titulo }),
    texto ? h('p', { class: 'tkt-mensaje-texto', text: texto }) : null,
    acciones.length ? h('div', { class: 'tkt-mensaje-acciones' }, acciones) : null);
}

export const vacio = ({ icono: nombre = 'file-tray-outline', titulo, texto, acciones = [] }) =>
  h('div', { class: 'tkt-vacio' }, icono(nombre), h('h3', { text: titulo }), texto ? h('p', { text: texto }) : null, acciones.length ? h('div', { class: 'tkt-mensaje-acciones' }, acciones) : null);

export const cargando = () => h('div', { class: 'tkt-cargando', role: 'status' },
  h('div', { class: 'tkt-esqueleto', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => h('span'))), h('p', { text: 'Cargando…' }));

export function sinAcceso(cont) {
  montar(cont, pantallaMensaje({ icono: 'lock-closed-outline', tono: 'peligro', titulo: 'No tienes acceso a esta sección', texto: 'Si lo necesitas, pídelo a quien coordina IT.', acciones: [enlace('Ir a mis tickets', '#/mis')] }));
  return {};
}

export function mostrarError(cont, error, reintentar) {
  if (error && error.status === 404) {
    montar(cont, pantallaMensaje({ icono: 'shield-outline', tono: 'peligro', titulo: 'No encontramos ese ticket', texto: 'Puede que no exista o que no sea tuyo.', acciones: [enlace('Ir a mis tickets', '#/mis')] }));
    return;
  }
  montar(cont, pantallaMensaje({
    icono: error && error.sinConexion ? 'cloud-offline-outline' : 'alert-circle-outline', tono: 'peligro',
    titulo: 'No se pudo cargar la información', texto: (error && error.message) || 'Revisa tu conexión e inténtalo de nuevo.',
    acciones: reintentar ? [boton('Reintentar', reintentar)] : []
  }));
}
