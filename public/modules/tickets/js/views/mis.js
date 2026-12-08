// public/modules/tickets/js/views/mis.js
// «Mis tickets»: aviso de IT, lo que espera tu confirmación y la lista con Abiertos · Cerrados · Todos.
import { state } from '../state.js';
import { h, icono, montar, sinRebote, conservarDesliz } from '../utils/dom.js';
import { diaMes, hora, fechaVisita } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { chipEstado, chip } from '../components/chips.js';
import { listado, doble, pestanas, abrirTicket } from './lista.js';
import { vacio, enlace, boton } from './estados.js';

const CERRADOS = ['cerrado', 'anulado'];
let pestana = 'abiertos';

export async function mostrarMis(cont) {
  let filas = [];
  let avisos = [];
  const buscador = h('input', { class: 'tkt-buscador', type: 'search', placeholder: 'Código o asunto', 'aria-label': 'Buscar por código o asunto' });
  const zonaAvisos = h('div', {});
  const zonaPestanas = h('div', {});
  const zonaLista = h('div', { class: 'tkt-lista' });

  const estado = (t) => {
    if (t.estado === 'resuelto' && t.solicitante_id === state.user.id) return chip('Resuelto: confirma', 'tkt-chip--estado-resuelto');
    if (t.estado === 'en_espera' && t.solicitante_id === state.user.id) return chip('Espera tu respuesta', 'tkt-chip--estado-en_espera');
    return chipEstado(t);
  };

  function dibujar() {
    const abiertos = filas.filter(t => !CERRADOS.includes(t.estado));
    const cerrados = filas.filter(t => CERRADOS.includes(t.estado));
    montar(zonaPestanas, pestanas([
      { valor: 'abiertos', texto: 'Abiertos', numero: abiertos.length },
      { valor: 'cerrados', texto: 'Cerrados', numero: cerrados.length },
      { valor: 'todos', texto: 'Todos', numero: filas.length }
    ], pestana, (v) => { pestana = v; dibujar(); }));

    const sede = state.catalogo.contacto.sede_id;
    const porConfirmar = filas.filter(t => t.estado === 'resuelto' && t.solicitante_id === state.user.id);
    montar(zonaAvisos,
      avisos.filter(a => !a.sede_id || a.sede_id === sede).map(a => h('div', { class: `tkt-aviso tkt-aviso--${a.tipo === 'falla' ? 'peligro' : 'info'}` },
        icono('megaphone-outline'), h('span', { text: `Aviso de IT: ${a.mensaje}` }))),
      porConfirmar.slice(0, 2).map(t => h('div', { class: 'tkt-aviso tkt-aviso--atencion tkt-aviso--accion' },
        icono('checkmark-done-outline'), h('span', { text: `${t.correlativo} quedó resuelto. ¿Ya funciona?` }),
        boton('Revisar', () => abrirTicket(t.id)))));

    const q = buscador.value.trim().toLowerCase();
    const base = pestana === 'abiertos' ? abiertos : (pestana === 'cerrados' ? cerrados : filas);
    const lista = q ? base.filter(t => `${t.correlativo} ${t.asunto}`.toLowerCase().includes(q)) : base;
    conservarDesliz(zonaLista, () => montar(zonaLista, !filas.length
      ? vacio({ icono: 'happy-outline', titulo: 'Todavía no has reportado nada', texto: 'Cuando algo falle, repórtalo aquí y sigue su avance.', acciones: [enlace('Reportar un problema', '#/reportar')] })
      : (!lista.length ? vacio({ titulo: 'No hay tickets aquí', texto: q ? 'Prueba con otro texto.' : undefined }) : listado(lista, {
        etiqueta: 'Mis tickets',
        columnas: [
          { titulo: 'Código', celda: t => doble(t.correlativo, `${diaMes(t.creado_en)} · ${hora(t.creado_en)}`) },
          { titulo: 'Asunto', celda: t => doble(t.asunto, t.categoria) },
          { titulo: 'Estado', celda: estado },
          { titulo: 'Sede y área', celda: t => doble(t.sede, t.area) },
          { titulo: 'Técnico', celda: t => t.tecnico || '—' },
          { titulo: 'Visita', celda: t => (t.estado === 'visita_programada' ? fechaVisita(t.visita) : '—') }
        ],
        tarjeta: t => [
          h('small', { class: 'tkt-tenue', text: `${t.correlativo} · ${diaMes(t.creado_en)} ${hora(t.creado_en)}` }),
          h('strong', { text: t.asunto }),
          h('span', { class: 'tkt-tenue', text: [t.sede, t.area, t.tecnico].filter(Boolean).join(' · ') }),
          h('div', { class: 'tkt-fila-chips' }, estado(t), t.estado === 'visita_programada' ? chip(fechaVisita(t.visita)) : null)
        ]
      }))));
  }

  async function cargar() {
    [filas, avisos] = await Promise.all([api.listar({ vista: 'mios' }), api.avisos().catch(() => [])]);
    filas.sort((a, b) => b.id - a.id);
    dibujar();
  }

  buscador.addEventListener('input', sinRebote(dibujar, 200));
  await cargar();
  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Mis tickets' })), h('a', { class: 'btn btn--primary tkt-fab', href: '#/reportar' }, icono('add-outline'), 'Reportar')),
    zonaAvisos, zonaPestanas, h('div', { class: 'tkt-filtros' }, buscador), zonaLista);
  return { refrescar: () => cargar().catch(() => {}) };
}
