// public/modules/tickets/js/views/bandeja.js
// «Bandeja de soporte»: contadores, pestañas, filtros y la lista ordenada por lo que vence primero.
import { state } from '../state.js';
import { h, icono, montar, sinRebote, conservarDesliz } from '../utils/dom.js';
import { hace, soloNombre } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { chipPrioridad, chipPlazo, chipEstado, PRIORIDAD } from '../components/chips.js';
import { listado, doble, pestanas, abrirTicket } from './lista.js';
import { vacio, boton } from './estados.js';
import { tomar } from './acciones.js';
import { aNombreDeAlguien, avisoGeneral } from './mesa.js';
import { abrirHoja } from '../components/modal.js';
import { select } from '../components/campos.js';

// Los filtros se conservan al entrar a un ticket y volver.
const filtros = { pestana: 'sin_tomar', q: '', sedeId: '', categoriaId: '', prioridad: '', estado: '', tecnicoId: '', soloVencidos: false };
const VACIO = {
  sin_tomar: ['No hay tickets sin tomar', 'Cuando entre uno, te llegará un aviso.'],
  mios: ['No tienes tickets en atención', 'Toma uno de «Sin tomar».'],
  abiertos: ['No hay tickets abiertos'],
  cerrados: ['No hay tickets cerrados']
};

const CLAVES = ['sedeId', 'categoriaId', 'prioridad', 'estado', 'tecnicoId'];
const PESTANA = { sin_tomar: 'Sin tomar', mios: 'Míos', abiertos: 'Abiertos', cerrados: 'Cerrados' };

const asunto = (t) => (t.afectados ? `${t.asunto} · ${t.afectados + 1} afectados` : t.asunto);

export async function mostrarBandeja(cont) {
  let filas = [];
  let resumen = {};
  let turno = 0;
  const { sedes, categorias, equipo = [] } = state.catalogo;
  const zonaKpis = h('div', { class: 'tkt-kpis' });
  const zonaPestanas = h('div', {});
  const zonaLista = h('div', { class: 'tkt-lista' });

  const selector = (clave, etiqueta, opciones) => {
    const control = h('select', { class: 'tkt-select-filtro', 'aria-label': etiqueta, 'data-filtro': clave },
      opciones.map(([valor, texto]) => h('option', { value: valor, text: texto })));
    control.value = filtros[clave];
    control.addEventListener('change', () => { filtros[clave] = control.value; contarFiltros(); cargar(); });
    return control;
  };
  const buscador = h('input', { class: 'tkt-buscador', type: 'search', placeholder: window.matchMedia('(max-width: 640px)').matches ? 'Buscar ticket' : 'Código, asunto, persona o AnyDesk', 'aria-label': 'Buscar' });
  buscador.value = filtros.q;
  buscador.addEventListener('input', sinRebote(() => { filtros.q = buscador.value.trim(); cargar(); }, 300));
  const selectores = [
    selector('sedeId', 'Sede', [['', 'Sede: todas'], ['remotas', 'Todas las Trofex'], ...sedes.map(s => [String(s.id), s.nombre])]),
    selector('categoriaId', 'Categoría', [['', 'Categoría: todas'], ...categorias.map(c => [String(c.id), c.nombre])]),
    selector('prioridad', 'Prioridad', [['', 'Prioridad: todas'], ...Object.entries(PRIORIDAD)]),
    selector('estado', 'Estado', [['', 'Estado: según la pestaña'], ['nuevo', 'Nuevo'], ['en_atencion', 'En atención'], ['visita_programada', 'Visita programada'], ['en_espera', 'En espera'], ['resuelto', 'Resuelto'], ['cerrado', 'Cerrado'], ['anulado', 'Anulado']]),
    selector('tecnicoId', 'Técnico', [['', 'Técnico: todos'], ['sin', 'Sin técnico'], ...equipo.map(e => [String(e.id), e.nombre])])
  ];
  const botonFiltros = h('button', { type: 'button', class: 'btn btn--ghost tkt-solo-celular', 'aria-haspopup': 'dialog' });
  const barra = h('div', { class: 'tkt-filtros tkt-filtros--bandeja' }, buscador, botonFiltros, selectores);
  const contarFiltros = () => {
    const n = CLAVES.filter(k => filtros[k]).length;
    montar(botonFiltros, icono('options-outline'), `Filtros (${n})`);
  };
  // En celular los filtros se eligen en una hoja y se aplican juntos.
  botonFiltros.addEventListener('click', () => {
    const campos = selectores.map((control) => {
      const clave = control.dataset.filtro;
      const [todos, ...resto] = Array.from(control.options, o => ({ valor: o.value, texto: o.text }));
      const vacio = clave === 'estado' ? PESTANA[filtros.pestana] : (clave === 'tecnicoId' ? 'Todos' : 'Todas');
      return [clave, select(control.getAttribute('aria-label'), resto, { vacio: todos.valor === '' ? vacio : null, valor: filtros[clave] })];
    });
    const aplicar = (valores) => {
      Object.assign(filtros, { soloVencidos: false }, valores);
      selectores.forEach(s => { s.value = filtros[s.dataset.filtro]; });
      contarFiltros();
      cargar();
    };
    abrirHoja({
      titulo: 'Filtros', cancelar: null,
      contenido: h('div', { class: 'tkt-formulario-hoja' }, campos.map(([, campo]) => campo.el)),
      acciones: [
        { texto: 'Limpiar', tipo: 'secundario', alHacerClic: async () => { aplicar(Object.fromEntries(CLAVES.map(k => [k, '']))); } },
        { texto: 'Aplicar', alHacerClic: async () => { aplicar(Object.fromEntries(campos.map(([k, campo]) => [k, campo.valor()]))); } }
      ]
    });
  });

  function irA(cambios) {
    Object.assign(filtros, { estado: '', soloVencidos: false }, cambios);
    selectores.forEach(s => { s.value = filtros[s.dataset.filtro]; });
    contarFiltros();
    cargar();
  }

  const kpi = (titulo, valor, alElegir, { alerta, activo } = {}) => h('button', {
    type: 'button', class: `tkt-kpi${alerta && valor ? ' tkt-kpi--alerta' : ''}${activo ? ' tkt-kpi--activo' : ''}`, onclick: alElegir
  }, h('span', { class: 'tkt-kpi-titulo', text: titulo }), h('span', { class: 'tkt-kpi-valor', text: String(valor ?? 0) }));

  function dibujar() {
    montar(zonaKpis,
      kpi('Sin tomar', resumen.sin_tomar, () => irA({ pestana: 'sin_tomar' }), { activo: filtros.pestana === 'sin_tomar' }),
      kpi('En atención', resumen.en_atencion, () => irA({ pestana: 'abiertos', estado: 'en_atencion' }), { activo: filtros.estado === 'en_atencion' }),
      kpi('En espera', resumen.en_espera, () => irA({ pestana: 'abiertos', estado: 'en_espera' }), { activo: filtros.estado === 'en_espera' }),
      kpi('Visitas hoy', resumen.visitas_hoy, () => { window.location.hash = '#/agenda'; }),
      kpi('Vencidos', resumen.vencidos, () => irA({ pestana: 'abiertos', soloVencidos: true }), { alerta: true, activo: filtros.soloVencidos }));
    montar(zonaPestanas, pestanas([
      { valor: 'sin_tomar', texto: 'Sin tomar', numero: resumen.sin_tomar },
      { valor: 'mios', texto: 'Míos' },
      { valor: 'abiertos', texto: 'Todos abiertos' },
      { valor: 'cerrados', texto: 'Cerrados' }
    ], filtros.pestana, (v) => irA({ pestana: v })));

    const lista = filtros.soloVencidos ? filas.filter(t => t.semaforo && t.semaforo.situacion === 'vencido') : filas;
    const filtrado = filtros.q || filtros.sedeId || filtros.categoriaId || filtros.prioridad || filtros.estado || filtros.tecnicoId || filtros.soloVencidos;
    const [titulo, texto] = filtrado ? ['Nada coincide con los filtros', 'Quita alguno para ver más.'] : VACIO[filtros.pestana];
    const limpiar = () => { buscador.value = ''; irA({ q: '', sedeId: '', categoriaId: '', prioridad: '', tecnicoId: '' }); };
    conservarDesliz(zonaLista, () => montar(zonaLista, !lista.length
      ? vacio({ titulo, texto, acciones: filtrado ? [boton('Limpiar filtros', limpiar, false)] : [] })
      : listado(lista, {
        etiqueta: 'Tickets de la bandeja',
        columnas: [
          { titulo: 'Código', celda: t => doble(t.correlativo, hace(t.creado_en)) },
          { titulo: 'Asunto', celda: t => doble(asunto(t), t.categoria) },
          { titulo: 'Sede y área', celda: t => doble(t.sede, t.atencion === 'remota' ? 'Remota' : t.area) },
          { titulo: 'Prioridad', celda: t => chipPrioridad(t.prioridad) || '—' },
          { titulo: 'Plazo', celda: t => chipPlazo(t) || '—' },
          { titulo: 'Estado / técnico', celda: t => h('div', { class: 'tkt-doble' }, chipEstado(t), t.tecnico ? h('small', { text: t.tecnico }) : null) }
        ],
        accion: t => (t.estado === 'nuevo' && state.catalogo.persona.equipo
          ? boton('Tomar', async (e) => {
            const pulsado = e.currentTarget;
            pulsado.disabled = true;
            try {
              await tomar(t, (r) => { if (r) abrirTicket(t.id); else cargar(); });
            } catch (error) {
              window.toast?.error('No se pudo tomar', error.message);
              pulsado.disabled = false;
            }
          })
          : boton('Abrir', () => abrirTicket(t.id), false)),
        tarjeta: t => [
          h('small', { class: 'tkt-tenue', text: `${t.correlativo} · ${hace(t.creado_en)}` }),
          h('strong', { text: asunto(t) }),
          h('span', { class: 'tkt-tenue', text: [t.sede, t.atencion === 'remota' ? 'remota' : t.area, soloNombre(t.tecnico)].filter(Boolean).join(' · ') }),
          h('div', { class: 'tkt-fila-chips' }, t.estado === 'nuevo' ? chipPrioridad(t.prioridad) : chipEstado(t), chipPlazo(t))
        ]
      })));
  }

  async function cargar() {
    const miTurno = ++turno;
    try {
      const { soloVencidos, ...consulta } = filtros;
      const [lista, r] = await Promise.all([api.listar({ vista: 'bandeja', ...consulta }), api.resumen()]);
      if (miTurno !== turno) return;
      filas = lista;
      resumen = r.bandeja || {};
      dibujar();
    } catch (error) {
      if (miTurno !== turno) return;
      montar(zonaLista, vacio({ icono: 'cloud-offline-outline', titulo: 'No se pudo cargar la información', texto: error.message, acciones: [boton('Reintentar', cargar)] }));
    }
  }

  contarFiltros();
  await cargar();
  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Bandeja de soporte' })),
      h('div', { class: 'tkt-botones' },
        boton([icono('megaphone-outline'), 'Aviso general'], () => avisoGeneral(), false),
        boton([icono('add-outline'), 'A nombre de alguien'], () => aNombreDeAlguien((t) => abrirTicket(t.id))))),
    zonaKpis, zonaPestanas, barra, zonaLista);
  return { refrescar: () => { if (!document.querySelector('.modal-overlay')) cargar(); } };
}
