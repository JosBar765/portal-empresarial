// public/modules/tickets/js/app.js
// Orquestador de Tickets IT: sesión, avisos en vivo, menú y rutas (#/mis, #/reportar, #/ticket/:id, #/bandeja, #/agenda, #/compras, #/reporte, #/config).
import { state } from './state.js';
import { $, montar } from './utils/dom.js';
import { iniciales } from './utils/formato.js';
import * as api from './api/ticketsApi.js';
import { seguirAltoEncabezado, wireAccountMenu, wireSidebar, ajustarMenu, ordenarMenu, marcarActivo, mostrarContador } from './layout/shell.js';
import { mostrarMis } from './views/mis.js';
import { mostrarReportar, mostrarEnviado } from './views/reportar.js';
import { mostrarDetalle } from './views/detalle.js';
import { mostrarBandeja } from './views/bandeja.js';
import { mostrarAgenda } from './views/agenda.js';
import { mostrarCompras } from './views/compras.js';
import { mostrarReporte } from './views/reporte.js';
import { mostrarConfig } from './views/config.js';
import { cargando, mostrarError, sinAcceso } from './views/estados.js';
import { cerrarHojas } from './components/modal.js';

const esIT = () => state.catalogo.persona.equipo || state.catalogo.persona.coordina;
const inicio = () => (esIT() ? 'bandeja' : 'mis');

// #/ticket/12?x=1 → { nombre: 'ticket', id: 12, params }
function leerRuta() {
  const [camino, consulta = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
  const [nombre = '', param = ''] = camino.split('/');
  return { nombre: nombre || inicio(), id: /^\d+$/.test(param) ? Number(param) : null, params: new URLSearchParams(consulta) };
}

async function abrir() {
  const { nombre, id, params } = leerRuta();
  if (state.vista && state.vista.liberar) state.vista.liberar();
  state.vista = null;
  const cont = $('#panel-content');
  const persona = state.catalogo.persona;
  window.scrollTo({ top: 0 });
  document.body.classList.toggle('tkt-fija', ['mis', 'bandeja', 'compras'].includes(nombre));
  const activo = { ticket: inicio(), enviado: 'reportar' }[nombre] || nombre;
  marcarActivo(activo);
  montar(cont, cargando());
  try {
    let vista;
    if (nombre === 'mis') vista = await mostrarMis(cont);
    else if (nombre === 'reportar') vista = (state.user.permissions || []).includes('tickets.reportar') ? await mostrarReportar(cont, params) : sinAcceso(cont);
    else if (nombre === 'enviado' && id) vista = await mostrarEnviado(cont, id);
    else if (nombre === 'ticket' && id) vista = await mostrarDetalle(cont, id);
    else if (nombre === 'bandeja') vista = esIT() ? await mostrarBandeja(cont) : sinAcceso(cont);
    else if (nombre === 'agenda') vista = esIT() ? await mostrarAgenda(cont) : sinAcceso(cont);
    else if (nombre === 'compras') vista = persona.aprueba ? await mostrarCompras(cont) : sinAcceso(cont);
    else if (nombre === 'reporte') vista = persona.reportes || persona.coordina ? await mostrarReporte(cont) : sinAcceso(cont);
    else if (nombre === 'config') vista = persona.configura ? await mostrarConfig(cont) : sinAcceso(cont);
    else { window.location.hash = `#/${inicio()}`; return; }
    state.vista = vista || {};
  } catch (error) {
    mostrarError(cont, error, abrir);
  }
  actualizarContadores();
}

async function actualizarContadores() {
  if (!esIT() && !state.catalogo.persona.aprueba) return;
  try {
    const r = await api.resumen();
    mostrarContador('bandeja', r.bandeja ? r.bandeja.sin_tomar : 0);
    mostrarContador('compras', r.compras ? r.compras.pendientes : 0);
  } catch (e) { /* los números se quedan como estaban */ }
}

function alAbrirAviso(aviso) {
  if (aviso.referencia_tipo === 'ticket' && aviso.referencia_id) window.location.hash = `#/ticket/${aviso.referencia_id}`;
  else if (aviso.referencia_tipo === 'aviso') window.location.hash = '#/mis';
}

function iniciarSocket() {
  if (typeof io === 'undefined') return;
  state.socket = io({ query: { userId: state.user.id } });
  window.centroNotificaciones?.iniciar({ socket: state.socket, modulo: 'tickets', alAbrir: alAbrirAviso });
  window.avisoMantenimiento?.iniciar({ socket: state.socket, rolId: state.user.rolId });
  state.socket.on('connect', () => state.socket.emit('register_module', [`role_${state.user.rolId}`]));
  // Otra persona cambió algo: la pantalla abierta se actualiza sola.
  let pendiente = null;
  state.socket.on('ticket_actualizado', (datos) => {
    clearTimeout(pendiente);
    pendiente = setTimeout(() => {
      const vista = state.vista;
      if (vista && vista.refrescar && (!vista.id || vista.id === datos.id)) vista.refrescar();
      actualizarContadores();
    }, 600);
  });
  state.socket.on('permisos_actualizados', () => window.location.reload());
  state.socket.on('sesion_revocada', async () => { try { await api.logout(); } catch (e) { /* redirige de todas formas */ } window.location.href = '/login/?expired=true'; });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const datos = await api.sessionCheck();
    if (!datos.autenticado) { window.location.href = '/login/?expired=true'; return; }
    state.user = datos.user;
    if (!(state.user.permissions || []).includes('tickets.ver')) { window.location.href = '/dashboard/'; return; }
    $('#user-display-name').textContent = state.user.nombre;
    $('#user-display-role').textContent = state.user.rolNombre;
    $('#account-dropdown-name').textContent = state.user.nombre;
    $('#account-dropdown-role').textContent = state.user.rolNombre;
    $('#account-avatar').textContent = iniciales(state.user.nombre);
  } catch (error) {
    window.location.href = '/login/?error=conexion';
    return;
  }
  seguirAltoEncabezado();
  wireAccountMenu();
  wireSidebar();
  $('#logout-btn').addEventListener('click', async () => {
    try { await api.logout(); } catch (error) { /* redirige de todas formas */ }
    window.location.href = '/login/';
  });
  try {
    state.catalogo = await api.formulario();
  } catch (error) {
    mostrarError($('#panel-content'), error, () => window.location.reload());
    return;
  }
  ajustarMenu(state.catalogo.persona);
  ordenarMenu(state.catalogo.persona);
  iniciarSocket();
  window.addEventListener('hashchange', () => { cerrarHojas(); abrir(); });
  await abrir();
  window.centroNotificaciones?.abrirPendiente();
});
