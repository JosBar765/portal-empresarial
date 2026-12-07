// public/modules/incidencias/js/views/lista.js
// «Mis incidencias» y «Por verificar»: las pestañas salen de lo que cada persona puede hacer (reportar, atender, verificar,
// consultar todo). Tabla en pantallas anchas y tarjetas en el celular; «Tomar» se hace desde el propio buzón.
import { h, icono, montar, sinRebote, conservarDesliz } from '../utils/dom.js';
import { listar, resumen as pedirResumen, tomar } from '../api/incidenciasApi.js';
import { chipPrioridad, chipEstado, chipTexto } from '../components/chips.js';
import { hace, antiguedad } from '../utils/formato.js';
import { state } from '../state.js';
import { cargando, mostrarError, vacio, botonEnlace } from './estados.js';

const ESTADOS_FILTRO = [
  ['abiertas', 'Abiertas'], ['en_buzon', 'En buzón'], ['en_proceso', 'En proceso'], ['en_espera', 'En espera'],
  ['en_verificacion', 'En verificación'], ['correccion_pedida', 'Corrección pedida'], ['cerrada', 'Cerradas'], ['descartada', 'Descartadas'], ['', 'Todas']
];

// Las pestañas que le tocan a esta persona. `estados`: lo que lista cada una; `conteo`: el número que lleva al lado.
function pestanasDe(permisos) {
  const tiene = (p) => permisos.includes(p);
  const tabs = [];
  if (tiene('incidencias.resolver')) {
    tabs.push(
      { id: 'buzon', etiqueta: 'Buzón', vista: 'buzon', conteo: r => r.buzon && r.buzon.total, orden: 'buzon' },
      { id: 'mias', etiqueta: 'Mías', vista: 'tecnico', estados: 'en_proceso,correccion_pedida,en_verificacion', conteo: r => r.tecnico && (r.tecnico.mias + r.tecnico.enVerificacion) },
      { id: 'espera', etiqueta: 'En espera', vista: 'tecnico', estados: 'en_espera', conteo: r => r.tecnico && r.tecnico.enEspera },
      { id: 'cerradas', etiqueta: 'Cerradas', vista: 'tecnico', estados: 'cerrada' });
  }
  // «En gestión»: lo que otra persona le pasó y aún no atiende; solo se ofrece a quien tiene algo o puede recibir (`condicion`).
  tabs.push({ id: 'gestion', etiqueta: 'En gestión', vista: 'gestion', estados: 'en_gestion', conteo: r => r.gestion && r.gestion.total, condicion: r => Boolean(r.gestion && (r.gestion.total > 0 || r.gestion.puedeRecibir)) });
  if (tiene('incidencias.verificar') || tiene('incidencias.asignar')) tabs.push({ id: 'tiendas', etiqueta: 'De mis tiendas', vista: 'tiendas', estados: 'abiertas', filtroEstado: true, conteo: r => r.tiendas && r.tiendas.abiertas });
  if (tiene('incidencias.ver_todas')) tabs.push({ id: 'todas', etiqueta: 'Todas', vista: 'todas', estados: 'abiertas', filtroEstado: true, conteo: r => r.todas && r.todas.abiertas });
  // Quien no puede reportar no tiene qué ver aquí, salvo que sea su única pestaña.
  if (tiene('incidencias.reportar') || !tabs.length) tabs.push({ id: 'reportadas', etiqueta: 'Reportadas por mí', vista: 'reportadas', filtroChips: true, conteo: r => r.reportadas && r.reportadas.abiertas });
  return tabs;
}

const SUBTITULO = {
  buzon: 'Toma del buzón las que vas a trabajar.',
  gestion: 'Aquí están las que te pasaron, para que decidas qué hacer con cada una.',
  mias: 'Lo que ya tomaste y sigue en marcha.',
  espera: 'Las que están detenidas por un motivo.',
  cerradas: 'Las que ya quedaron resueltas.',
  tiendas: 'Las incidencias de las tiendas a tu cargo.',
  todas: 'Consulta de toda la operación (no puedes cambiar nada).',
  reportadas: 'Aquí ves cómo va lo que reportaste.'
};

const VACIO = {
  gestion: ['No tienes incidencias por decidir', 'Cuando alguien te pase una incidencia, aparecerá aquí.'],
  buzon: ['No hay incidencias en el buzón', 'Cuando alguien reporte algo en las tiendas que cubres, aparecerá aquí.'],
  mias: ['No tienes incidencias en marcha', 'Toma una del buzón para empezar.'],
  espera: ['Nada en espera', 'Las incidencias que detengas por un motivo aparecerán aquí.'],
  cerradas: ['Aún no hay incidencias cerradas', null],
  tiendas: ['No hay incidencias en tus tiendas con ese filtro', null],
  todas: ['No hay incidencias con ese filtro', null],
  reportadas: ['Aún no has reportado incidencias', 'Si ves un equipo dañado o un problema en tu tienda, repórtalo con una foto y lo atiende el equipo correcto.']
};

function tarjetasDe(tab, r) {
  const t = (titulo, valor, nota, clase = '') => ({ titulo, valor, nota, clase });
  if (tab.id === 'reportadas' && r.reportadas) {
    return [t('Abiertas', r.reportadas.abiertas, 'Las que siguen sin cerrarse'), t('En proceso', r.reportadas.enProceso, 'Un técnico trabaja en ellas'),
      t('En verificación', r.reportadas.enVerificacion, 'Esperando que las revisen'), t('Cerradas', r.reportadas.cerradas, 'Gracias por reportar')];
  }
  if (['buzon', 'mias', 'espera', 'cerradas'].includes(tab.id) && r.buzon) {
    const b = r.buzon;
    return [
      t('En el buzón', b.total, 'Esperan que alguien las tome'),
      t('Prioridad crítica', b.criticas, b.critica ? `${b.critica.titulo} · ${hace(b.critica.creadaEn)}` : 'Ninguna por ahora', b.criticas ? 'inc-kpi--alerta' : ''),
      t('Más antigua', b.masAntigua ? antiguedad(b.masAntigua.creadaEn) : '—', b.masAntigua ? b.masAntigua.titulo : 'El buzón está al día'),
      t('Sin avance', r.tecnico ? r.tecnico.sinAvance : 0, 'Incidencias tuyas que no avanzan', r.tecnico && r.tecnico.sinAvance ? 'inc-kpi--alerta' : '')];
  }
  if (tab.id === 'tiendas' && r.tiendas) {
    return [t('En buzón', r.tiendas.enBuzon, 'Esperan que un técnico la tome'), t('En proceso', r.tiendas.enProceso, 'Un técnico trabaja en ellas'),
      t('En espera', r.tiendas.enEspera, 'Detenidas por un motivo'), t('Por verificar', r.verificar ? r.verificar.pendientes : 0, 'Esperan tu aprobación', r.verificar && r.verificar.pendientes ? 'inc-kpi--alerta' : '')];
  }
  if (tab.id === 'todas' && r.todas) return [t('Abiertas', r.todas.abiertas, 'En todas las tiendas'), t('Total', r.todas.total, 'Desde que arrancó el módulo')];
  return [];
}

export async function mostrarLista(cont, { vista = 'mis', tab: tabPedida } = {}) {
  const permisos = state.user.permissions || [];
  const esVerificar = vista === 'verificar';
  const tabs = esVerificar
    ? [{ id: 'verificar', etiqueta: 'Por verificar', vista: 'verificar', conteo: r => r.verificar && r.verificar.pendientes }]
    : pestanasDe(permisos);
  const guardada = state.tab && tabs.some(t => t.id === state.tab) ? state.tab : null;
  const tabInicial = (tabPedida && tabs.find(t => t.id === tabPedida)) || tabs.find(t => t.id === guardada) || tabs.find(t => !t.condicion) || tabs[0];
  const sesion = { tab: tabInicial, q: '', estado: tabInicial.estados || '', tiendaId: '', prioridadId: '', opciones: null, pagina: 1, items: [], hayMas: false, total: 0, resumen: null, cargando: false, turno: 0, vivo: true };

  const buscador = h('input', { type: 'search', class: 'inc-buscador', placeholder: 'Buscar por título o número INC-…', 'aria-label': 'Buscar incidencias', autocomplete: 'off' });
  const zonaTabs = h('div', { class: 'inc-tabs', role: 'tablist', 'aria-label': 'Listas de incidencias' });
  const zonaKpi = h('div', { class: 'inc-kpis' });
  const zonaFiltros = h('div', { class: 'inc-filtros' });
  const zonaLista = h('div', { class: 'inc-lista' });
  const subtitulo = h('p');
  const titulo = h('h1', { text: esVerificar ? 'Por verificar' : 'Mis incidencias' });

  // `silencioso`: un aviso en vivo actualiza la lista sin taparla con el «Cargando…» ni mover a quien la está leyendo.
  async function cargar({ reiniciar = true, silencioso = false } = {}) {
    // Un filtro o una pestaña nuevos mandan sobre lo que venga en camino; «Cargar más» sí espera su turno.
    if (!reiniciar && sesion.cargando) return;
    const turno = ++sesion.turno;
    const pagina = reiniciar ? 1 : sesion.pagina + 1;
    sesion.cargando = true;
    if (reiniciar && !silencioso) montar(zonaLista, cargando('Cargando incidencias…'));
    let sobra = false;
    try {
      const [datos, res] = await Promise.all([
        listar({ vista: sesion.tab.vista, estado: sesion.estado, q: sesion.q, tiendaId: sesion.tiendaId, prioridadId: sesion.prioridadId, conOpciones: silencioso || !sesion.opciones ? 1 : '', pagina, limite: 20 }),
        reiniciar || !sesion.resumen ? pedirResumen() : Promise.resolve(sesion.resumen)
      ]);
      if (!sesion.vivo || turno !== sesion.turno) return;
      if (datos.opciones) sesion.opciones = datos.opciones;
      sobra = Boolean(datos.opciones) && quitarFiltrosSinResultados();
      if (!sobra) {
        sesion.pagina = pagina;
        sesion.resumen = res;
        sesion.items = reiniciar ? datos.items : sesion.items.concat(datos.items);
        sesion.hayMas = datos.hayMas;
        sesion.total = datos.total;
        if (silencioso || !reiniciar) conservarDesliz(zonaLista, dibujar); else dibujar();
      }
    } catch (error) {
      if (sesion.vivo && turno === sesion.turno) mostrarError(zonaLista, error, () => cargar());
    } finally {
      if (turno === sesion.turno) sesion.cargando = false;
    }
    if (sobra) await cargar({ silencioso });
  }

  // Si lo filtrado dejó de existir en la lista, el filtro se quita: si no, se vería «Todas» sin serlo.
  function quitarFiltrosSinResultados() {
    const quitados = [['tiendaId', 'tiendas'], ['prioridadId', 'prioridades']]
      .filter(([campo, lista]) => sesion[campo] && !sesion.opciones[lista].some(o => String(o.id) === sesion[campo]));
    quitados.forEach(([campo]) => { sesion[campo] = ''; });
    return quitados.length > 0;
  }

  function dibujarTabs() {
    // Una pestaña con condición solo se muestra cuando la condición se cumple (o es la que se está viendo).
    const visibles = tabs.filter(t => !t.condicion || t.id === sesion.tab.id || (sesion.resumen && t.condicion(sesion.resumen)));
    montar(zonaTabs, visibles.map(tab => {
      const n = sesion.resumen ? tab.conteo && tab.conteo(sesion.resumen) : null;
      return h('button', { class: `inc-tab${tab.id === sesion.tab.id ? ' inc-tab--activa' : ''}`, type: 'button', role: 'tab', 'aria-selected': String(tab.id === sesion.tab.id),
        onclick: () => cambiarTab(tab) }, tab.etiqueta, n || n === 0 ? h('span', { class: 'inc-tab-numero', text: String(n) }) : null);
    }));
    zonaTabs.hidden = visibles.length < 2;
    // En el celular la fila se desliza: la pestaña activa siempre queda a la vista.
    const activa = zonaTabs.querySelector('.inc-tab--activa');
    if (activa && zonaTabs.scrollWidth > zonaTabs.clientWidth) zonaTabs.scrollLeft = Math.max(0, activa.offsetLeft - 16);
  }

  function cambiarTab(tab) {
    if (tab.id === sesion.tab.id) return;
    sesion.tab = tab; sesion.estado = tab.estados || ''; sesion.q = ''; buscador.value = '';
    sesion.tiendaId = ''; sesion.prioridadId = ''; sesion.opciones = null;
    state.tab = tab.id;
    try { sessionStorage.setItem('incidencias:tab', tab.id); } catch (e) { /* solo comodidad */ }
    cargar();
  }

  // Un filtro solo se ofrece si hay entre qué elegir (o si ya está puesto).
  function filtroDe(campo, lista, todas, etiqueta, texto) {
    if (lista.length < 2 && !sesion[campo]) return null;
    const sel = h('select', { class: 'inc-select-filtro', 'aria-label': etiqueta, 'data-filtro': campo, onchange: () => { sesion[campo] = sel.value; cargar(); } },
      h('option', { value: '', text: todas }),
      lista.map(o => h('option', { value: String(o.id), text: texto(o), selected: String(o.id) === sesion[campo] })));
    return sel;
  }

  // Redibujar mueve los controles: quien está escribiendo o eligiendo no pierde el foco.
  function ponerFiltros(...controles) {
    const activo = document.activeElement;
    const campo = activo && zonaFiltros.contains(activo) ? activo.dataset.filtro : null;
    const op = sesion.opciones || { tiendas: [], prioridades: [] };
    montar(zonaFiltros, ...controles,
      filtroDe('tiendaId', op.tiendas, 'Todas las tiendas', 'Filtrar por tienda', t => `${t.codigo} · ${t.empresa}`),
      filtroDe('prioridadId', op.prioridades, 'Toda prioridad', 'Filtrar por prioridad', p => `${p.codigo} · ${p.nombre}`));
    if (activo === buscador) buscador.focus();
    else if (campo) zonaFiltros.querySelector(`[data-filtro="${campo}"]`)?.focus();
  }

  // Sin cambios no se recrean: un aviso en vivo no cierra la lista que alguien tiene desplegada.
  let filtrosDibujados = '';
  function dibujarFiltros() {
    const tab = sesion.tab;
    const firma = JSON.stringify([tab.id, sesion.estado, sesion.tiendaId, sesion.prioridadId, sesion.opciones]);
    if (firma === filtrosDibujados) return;
    filtrosDibujados = firma;
    if (tab.filtroChips) {
      const opciones = [['', 'Todas'], ['abiertas', 'Abiertas'], ['en_verificacion', 'En verificación'], ['cerrada', 'Cerradas']];
      ponerFiltros(h('div', { class: 'inc-chips-filtro', role: 'group', 'aria-label': 'Filtrar por estado' },
        opciones.map(([valor, texto]) => h('button', { class: `inc-filtro${sesion.estado === valor ? ' inc-filtro--activo' : ''}`, type: 'button', 'aria-pressed': String(sesion.estado === valor), onclick: () => { sesion.estado = valor; cargar(); } }, texto))), buscador);
    } else if (tab.filtroEstado) {
      const sel = h('select', { class: 'inc-select-filtro', 'aria-label': 'Filtrar por estado', onchange: () => { sesion.estado = sel.value; cargar(); } },
        ESTADOS_FILTRO.map(([valor, texto]) => h('option', { value: valor, text: texto, selected: valor === sesion.estado })));
      ponerFiltros(sel, buscador);
    } else {
      ponerFiltros(buscador);
    }
  }

  function dibujarKpis() {
    const tarjetas = sesion.resumen ? tarjetasDe(sesion.tab, sesion.resumen) : [];
    montar(zonaKpi, tarjetas.map(k => h('div', { class: `inc-kpi ${k.clase}`.trim() },
      h('span', { class: 'inc-kpi-titulo', text: k.titulo }), h('strong', { class: 'inc-kpi-valor', text: String(k.valor) }), h('span', { class: 'inc-kpi-nota', text: k.nota }))));
    zonaKpi.hidden = !tarjetas.length;
  }

  async function alTomar(item, boton) {
    boton.disabled = true;
    boton.replaceChildren(icono('sync-outline', 'spin-animation'), 'Tomando…');
    try {
      await tomar(item.id);
      window.toast && window.toast.success('Incidencia tomada', `${item.correlativo} ahora es tuya.`);
      window.location.hash = `#/incidencia/${item.id}`;
    } catch (error) {
      window.toast && window.toast.error('No se pudo tomar', error.message);
      cargar();
    }
  }

  const botonTomar = (item) => {
    const b = h('button', { class: 'btn btn--primary btn--sm inc-tomar', type: 'button', 'aria-label': `Tomar ${item.correlativo}` }, icono('play-outline'), 'Tomar');
    b.addEventListener('click', (e) => { e.stopPropagation(); alTomar(item, b); });
    return b;
  };
  const ubicacion = (i) => `${i.tienda.codigo}${i.zona ? ` · ${i.zona}` : ''}`;
  const abrir = (i) => { window.location.hash = `#/incidencia/${i.id}`; };
  const enBuzon = () => sesion.tab.id === 'buzon';
  const conTecnico = () => ['tiendas', 'todas'].includes(sesion.tab.id);

  function fila(i) {
    const celdas = [
      h('td', { class: 'inc-celda-numero', text: i.correlativo }),
      h('td', { class: 'inc-celda-titulo', title: i.titulo }, h('strong', { text: i.titulo }), h('span', { class: 'inc-tenue', text: i.categoria })),
      h('td', { class: 'inc-celda-ubicacion', title: ubicacion(i), text: ubicacion(i) }),
      h('td', null, chipPrioridad(i.prioridad)),
      enBuzon()
        ? h('td', null, i.especialidad === 'tuya' ? chipTexto('Tu especialidad', 'inc-chip--exito') : chipTexto('Otra especialidad', 'inc-chip--neutro'))
        : h('td', null, h('div', { class: 'inc-fila-chips' }, chipEstado(i.estado, i.estadoEtiqueta), i.sinAvance ? chipTexto('Sin avance', 'inc-chip--alerta') : null)),
      conTecnico() ? h('td', { text: i.tecnico ? i.tecnico.nombre : '—' }) : null,
      h('td', { class: `inc-tiempo${enBuzon() && i.prioridad.orden <= 1 ? ' inc-tiempo--alerta' : ''}`, text: enBuzon() ? hace(i.creadaEn) : hace(i.actualizadaEn) }),
      h('td', { class: 'inc-celda-accion' }, enBuzon() ? botonTomar(i) : h('span', { class: 'inc-flecha', 'aria-hidden': 'true' }, icono('chevron-forward-outline')))
    ];
    const tr = h('tr', { class: `inc-fila${i.prioridad.orden <= 1 && ['en_buzon', 'en_proceso'].includes(i.estado) ? ' inc-fila--critica' : ''}`, tabindex: '0', role: 'link', 'aria-label': `${i.correlativo}: ${i.titulo}` }, celdas);
    tr.addEventListener('click', () => abrir(i));
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') abrir(i); });
    return tr;
  }

  function tarjeta(i) {
    const art = h('article', { class: `inc-tarjeta${i.prioridad.orden <= 1 && ['en_buzon', 'en_proceso'].includes(i.estado) ? ' inc-tarjeta--critica' : ''}`, tabindex: '0', role: 'link', 'aria-label': `${i.correlativo}: ${i.titulo}` },
      h('div', { class: 'inc-tarjeta-fila' }, chipPrioridad(i.prioridad), h('span', { class: 'inc-tiempo', text: enBuzon() ? `Llegó ${hace(i.creadaEn)}` : hace(i.actualizadaEn) })),
      h('strong', { class: 'inc-tarjeta-titulo', text: i.titulo }),
      h('span', { class: 'inc-tenue', text: `${i.correlativo} · ${ubicacion(i)}` }),
      h('div', { class: 'inc-fila-chips' },
        enBuzon() ? (i.especialidad === 'tuya' ? chipTexto('Tu especialidad', 'inc-chip--exito') : chipTexto('Otra especialidad', 'inc-chip--neutro')) : chipEstado(i.estado, i.estadoEtiqueta),
        i.sinAvance ? chipTexto('Sin avance', 'inc-chip--alerta') : null,
        conTecnico() && i.tecnico ? chipTexto(i.tecnico.nombre, 'inc-chip--neutro') : null),
      enBuzon() ? botonTomar(i) : null);
    art.addEventListener('click', () => abrir(i));
    art.addEventListener('keydown', (e) => { if (e.key === 'Enter') abrir(i); });
    return art;
  }

  function dibujarLista() {
    if (!sesion.items.length) {
      const [t, texto] = VACIO[sesion.tab.id] || ['No hay incidencias', null];
      const hayFiltro = sesion.q || sesion.tiendaId || sesion.prioridadId || (sesion.estado && sesion.estado !== (sesion.tab.estados || ''));
      montar(zonaLista, vacio({ icono: sesion.tab.id === 'reportadas' ? 'file-tray-outline' : 'checkmark-done-outline', titulo: hayFiltro ? 'No encontramos incidencias con ese filtro' : t, texto: hayFiltro ? 'Prueba con otra búsqueda o quita el filtro.' : texto,
        acciones: sesion.tab.id === 'reportadas' && !hayFiltro && permisos.includes('incidencias.reportar') ? [botonEnlace('Reportar incidencia', '#/reportar', true, 'add-outline')] : [] }));
      return;
    }
    const cabecera = ['Número', 'Incidencia', 'Ubicación', 'Prioridad', enBuzon() ? 'Especialidad' : 'Estado', conTecnico() ? 'Técnico' : null, enBuzon() ? 'Llegó' : 'Actualizada', ''].filter(x => x !== null);
    const tabla = h('div', { class: 'inc-tabla-contenedor' }, h('table', { class: 'inc-tabla' },
      h('thead', null, h('tr', null, cabecera.map(c => h('th', { scope: 'col', text: c })))), h('tbody', null, sesion.items.map(fila))));
    const mas = sesion.hayMas ? h('button', { class: 'btn btn--ghost inc-cargar-mas', type: 'button', onclick: () => cargar({ reiniciar: false }) }, `Cargar más (${sesion.items.length} de ${sesion.total})`) : null;
    montar(zonaLista, tabla, h('div', { class: 'inc-tarjetas' }, sesion.items.map(tarjeta)), mas,
      enBuzon() ? h('p', { class: 'inc-nota', text: 'Cada incidencia la atiende un solo técnico: quien la toma primero se queda con ella y queda anotado en el historial.' }) : null);
  }

  function dibujar() {
    subtitulo.textContent = esVerificar ? 'Incidencias resueltas que esperan tu aprobación.' : (SUBTITULO[sesion.tab.id] || '');
    dibujarTabs(); dibujarKpis(); dibujarFiltros(); dibujarLista();
  }

  buscador.addEventListener('input', sinRebote(() => { sesion.q = buscador.value.trim(); cargar(); }, 350));
  const encabezado = h('div', { class: 'inc-pagina-titulo' }, h('div', null, titulo, subtitulo),
    permisos.includes('incidencias.reportar') && !esVerificar ? (() => { const b = botonEnlace('Reportar incidencia', '#/reportar', true, 'add-outline'); b.classList.add('inc-fab'); return b; })() : null);
  montar(cont, encabezado, zonaTabs, zonaKpi, zonaFiltros, zonaLista);
  subtitulo.textContent = esVerificar ? 'Incidencias resueltas que esperan tu aprobación.' : (SUBTITULO[sesion.tab.id] || '');
  dibujarTabs();
  dibujarFiltros();
  await cargar();
  return {
    liberar: () => { sesion.vivo = false; },
    refrescar: () => cargar({ reiniciar: true, silencioso: true })
  };
}
