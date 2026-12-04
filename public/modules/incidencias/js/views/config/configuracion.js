// public/modules/incidencias/js/views/config/configuracion.js
// «Configuración»: nueve pestañas (países, catálogos, prioridades, técnicos, verificadores, destinos, equipos, roles y permisos, parámetros) y,
// arriba, lo que conviene mirar antes de abrir el módulo a más gente (técnicos, verificadores, países encendidos).
import { h, icono, montar } from '../../utils/dom.js';
import { estado as pedirEstado } from '../../api/configApi.js';
import { confirmar } from '../../components/modal.js';
import { cargando, mostrarError } from '../estados.js';
import { mostrarPaises } from './paises.js';
import { mostrarCatalogos } from './catalogos.js';
import { mostrarPrioridades } from './prioridades.js';
import { mostrarTecnicos } from './tecnicos.js';
import { mostrarVerificadores } from './verificadores.js';
import { mostrarDestinos } from './destinos.js';
import { mostrarEquipos } from './equipos.js';
import { mostrarRoles } from './roles.js';
import { mostrarParametros } from './parametros.js';
import { abrirHistorial } from './historial.js';

const PESTANAS = [
  ['paises', 'Países', mostrarPaises], ['catalogos', 'Catálogos', mostrarCatalogos], ['prioridades', 'Prioridades', mostrarPrioridades],
  ['tecnicos', 'Técnicos', mostrarTecnicos], ['verificadores', 'Verificadores', mostrarVerificadores], ['destinos', 'Destinos', mostrarDestinos], ['equipos', 'Equipos', mostrarEquipos], ['roles', 'Roles y permisos', mostrarRoles], ['parametros', 'Parámetros', mostrarParametros]
];

// Pendientes de arriba: texto corto en una línea (la explicación va al pasar el cursor) y la pestaña donde se arregla.
function avisosDe(e) {
  const lista = [];
  const n = e.tiendasSinVerificador;
  if (e.paisesHabilitados === 0) lista.push({ texto: 'Ningún país está encendido', detalle: 'Nadie puede reportar incidencias.', pestana: 'paises' });
  if (e.rolesQueConfiguran === 0) lista.push({ texto: 'Ningún rol puede configurar', detalle: 'Ningún rol puede configurar Incidencias.', pestana: 'roles' });
  if (e.tecnicosActivos === 0) lista.push({ texto: 'Todavía no hay técnicos', detalle: 'Las incidencias quedarán en el buzón sin nadie que las tome.', pestana: 'tecnicos' });
  if (n > 0) lista.push({ texto: `${n} tienda${n === 1 ? '' : 's'} sin verificador`, detalle: 'Sus cierres los verá quien tenga permiso de verificar.', pestana: 'verificadores' });
  if (e.rolesQueVerifican === 0) lista.push({ texto: 'Ningún rol puede verificar', detalle: 'Nadie podrá aprobar un cierre.', pestana: 'roles' });
  return lista;
}

export async function mostrarConfiguracion(cont, { pestana } = {}) {
  const actual = PESTANAS.find(p => p[0] === pestana) || PESTANAS[0];
  const zonaAvisos = h('div', { class: 'inc-config-avisos' });
  const panel = h('div', { class: 'inc-config-panel', id: 'config-panel', role: 'tabpanel' });
  const sesion = { vista: null, vivo: true, generales: [], propios: [] };

  // Con cambios sin guardar se pregunta antes de salir de la pestaña. Devuelve si se puede salir.
  async function puedeSalir() {
    if (!(sesion.vista && sesion.vista.sinGuardar && sesion.vista.sinGuardar())) return true;
    if (!(await confirmar({ titulo: '¿Salir sin guardar?', mensaje: 'Hiciste cambios que todavía no se guardan. Si sales de esta pestaña, se pierden.', aceptar: 'Salir sin guardar', peligro: true }))) return false;
    sesion.vista.descartar && sesion.vista.descartar();
    return true;
  }
  const irA = (id) => { window.location.hash = `#/configuracion/${id}`; };

  const pills = h('nav', { class: 'inc-config-pestanas', 'aria-label': 'Secciones de la configuración' },
    PESTANAS.map(([id, texto]) => {
      const a = h('a', { class: `inc-pestana${id === actual[0] ? ' inc-pestana--activa' : ''}`, href: `#/configuracion/${id}`, 'aria-current': id === actual[0] ? 'page' : null, text: texto });
      a.addEventListener('click', async (e) => {
        if (id === actual[0] || !(sesion.vista && sesion.vista.sinGuardar && sesion.vista.sinGuardar())) return;
        e.preventDefault();
        if (await puedeSalir()) irA(id);
      });
      return a;
    }));

  // En el celular las pestañas se vuelven una lista desplegable.
  const selector = h('select', { 'aria-label': 'Sección de la configuración' }, PESTANAS.map(([id, texto]) => h('option', { value: id, text: texto, selected: id === actual[0] })));
  selector.addEventListener('change', async () => {
    if (await puedeSalir()) irA(selector.value); else selector.value = actual[0];
  });

  function dibujarAvisos() {
    const lista = [...sesion.propios, ...sesion.generales].slice(0, 4);
    montar(zonaAvisos, lista.length ? h('div', { class: 'inc-banner inc-banner--atencion', role: 'status' }, icono('alert-circle-outline'),
      lista.map(a => h('span', { class: 'inc-alerta-punto', title: a.detalle }, `${a.texto} `,
        a.alHacerClic ? h('button', { class: 'inc-alerta-accion', type: 'button', onclick: a.alHacerClic }, a.accion)
          : (a.pestana !== actual[0] ? h('a', { href: `#/configuracion/${a.pestana}`, text: 'Revisar' }) : null)))) : null);
  }
  // La pestaña abierta suma sus propios pendientes a la misma línea.
  const avisar = (propios) => { sesion.propios = propios; dibujarAvisos(); };

  async function cargarAvisos() {
    try { sesion.generales = avisosDe(await pedirEstado()); } catch (error) { sesion.generales = []; }
    dibujarAvisos();
  }

  montar(cont,
    h('div', { class: 'inc-pagina-titulo inc-config-titulo' }, h('h1', { text: 'Configuración' }), h('label', { class: 'inc-config-selector' }, h('span', { text: 'Configuración ›' }), selector),
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', title: 'Historial de cambios', onclick: () => abrirHistorial() }, icono('time-outline'), h('span', { text: 'Historial de cambios' }))),
    pills, zonaAvisos, panel);
  cargarAvisos();
  montar(panel, cargando('Cargando…'));
  try {
    sesion.vista = await actual[2](panel, { alCambiar: cargarAvisos, avisar });
  } catch (error) {
    mostrarError(panel, error, () => mostrarConfiguracion(cont, { pestana: actual[0] }));
  }
  return {
    liberar: () => { sesion.vivo = false; if (sesion.vista && sesion.vista.liberar) sesion.vista.liberar(); }
  };
}
