// public/modules/pantallas/js/app.js
// Orquestador de Pantallas: sesión, menú y rutas (#/contenidos, #/pantallas, #/cumpleanos, #/accesos, #/ajustes).
import { state } from './state.js';
import { $, esc, ion, avisarError } from './utils/dom.js';
import { sessionCheck, logout, obtenerContexto } from './api/pantallasApi.js';
import { seguirAltoEncabezado, wireAccountMenu, wireSidebar, marcarActivo } from './layout/shell.js';
import { confirmar } from './components/modal.js';
import { mostrarContenidos, mostrarTipos } from './views/contenidos.js';
import { mostrarEditor } from './views/editor.js';
import { mostrarPantallas } from './views/pantallas.js';
import { mostrarCumpleanos } from './views/cumpleanos.js';
import { mostrarAccesos } from './views/accesos.js';
import { mostrarAjustes } from './views/ajustes.js';
import { ubicarListaDeTabla } from './components/campos.js';

const iniciales = (nombre) => String(nombre || '').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
let rutaActual = window.location.hash;

// Secciones del menú; las marcadas solo existen para quien administra el módulo.
const SECCIONES = {
  pantallas: { mostrar: mostrarPantallas },
  cumpleanos: { mostrar: mostrarCumpleanos },
  accesos: { mostrar: mostrarAccesos, admin: true },
  ajustes: { mostrar: mostrarAjustes, admin: true }
};

async function abrir() {
  rutaActual = window.location.hash;
  state.limpiezas.splice(0).forEach(limpiar => limpiar());
  const [base = 'contenidos', a, b] = window.location.hash.replace(/^#\/?/, '').split('/');
  // Se reemplaza el contenedor para soltar los eventos de la vista anterior.
  const anterior = $('#panel-content');
  const cont = anterior.cloneNode(false);
  anterior.replaceWith(cont);
  window.scrollTo({ top: 0 });
  const seccion = SECCIONES[base] && (!SECCIONES[base].admin || state.yo.es_admin) ? SECCIONES[base] : null;
  marcarActivo(seccion ? base : 'contenidos');
  try {
    if (seccion) await seccion.mostrar(cont);
    else if (base === 'nuevo') mostrarTipos(cont);
    else if (base === 'contenido') await mostrarEditor(cont, a === 'nuevo' ? null : Number(a), b);
    else await mostrarContenidos(cont, base === 'contenidos' ? a : undefined);
  } catch (error) {
    cont.innerHTML = `<div class="pa pa-vacio">${ion('alert-circle-outline')}<p>${esc(error.message)}</p>
      <a class="btn btn--primary" href="#/contenidos">Volver a Contenidos</a></div>`;
  }
}

// Con cambios sin guardar se pregunta antes de salir del editor.
async function alCambiarRuta() {
  if (window.location.hash === rutaActual) return;
  if (state.sucio) {
    const destino = window.location.hash;
    history.replaceState(null, '', rutaActual || '#/contenidos');
    if (!await confirmar({ titulo: 'Cambios sin guardar', texto: 'Si sales ahora se pierden los cambios.', aceptar: 'Salir sin guardar', peligro: true })) return;
    state.sucio = false;
    history.replaceState(null, '', destino);
  }
  await abrir();
}

function iniciarSocket() {
  if (typeof io === 'undefined') return;
  state.socket = io({ query: { userId: state.user.id } });
  window.centroNotificaciones?.iniciar({ socket: state.socket, modulo: 'pantallas' });
  window.avisoMantenimiento?.iniciar({ socket: state.socket, rolId: state.user.rolId });
  state.socket.on('connect', () => state.socket.emit('register_module', [`role_${state.user.rolId}`]));
  state.socket.on('permisos_actualizados', () => window.location.reload());
  state.socket.on('sesion_revocada', async () => { try { await logout(); } catch (e) { /* redirige de todas formas */ } window.location.href = '/login/?expired=true'; });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const datos = await sessionCheck();
    if (!datos.autenticado) { window.location.href = '/login/?expired=true'; return; }
    state.user = datos.user;
    if (!(state.user.permissions || []).includes('pantallas.ver')) { window.location.href = '/dashboard/'; return; }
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
    try { await logout(); } catch (error) { /* redirige de todas formas */ }
    window.location.href = '/login/';
  });
  iniciarSocket();
  try {
    const contexto = await obtenerContexto();
    state.yo = contexto.usuario;
    state.ajustes = contexto.ajustes;
    document.querySelectorAll('.sidebar-item[data-admin]').forEach(a => { a.hidden = !state.yo.es_admin; });
  } catch (error) {
    avisarError(error.message);
    return;
  }
  window.addEventListener('hashchange', alCambiarRuta);
  window.addEventListener('beforeunload', (e) => { if (state.sucio) { e.preventDefault(); e.returnValue = ''; } });
  // Cierra las listas de selección múltiple al hacer clic fuera.
  document.addEventListener('click', (e) => document.querySelectorAll('details.multi[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  // «toggle» y «scroll» no burbujean: se escuchan en la fase de captura.
  const ubicarAbiertas = () => document.querySelectorAll('.tabla-ed details.multi[open]').forEach(ubicarListaDeTabla);
  document.addEventListener('toggle', (e) => { if (e.target.matches?.('.tabla-ed details.multi[open]')) ubicarListaDeTabla(e.target); }, true);
  window.addEventListener('scroll', (e) => { if (!e.target.closest?.('.multi-pop')) ubicarAbiertas(); }, true);
  window.addEventListener('resize', ubicarAbiertas);
  await abrir();
});
