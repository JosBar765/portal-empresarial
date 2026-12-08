// public/modules/tickets/js/views/compras.js
// «Compras por aprobar» (gerencia): pendientes con sus botones, y lo ya aprobado o rechazado.
import { h, montar, conservarDesliz } from '../utils/dom.js';
import { diaMes } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { chipEstado } from '../components/chips.js';
import { listado, doble, pestanas, abrirTicket } from './lista.js';
import { vacio, boton } from './estados.js';
import { aprobar, rechazar } from './acciones.js';

let pestana = 'pendientes';

export async function mostrarCompras(cont) {
  let grupos = { pendientes: [], aprobadas: [], rechazadas: [] };
  const zonaPestanas = h('div', {});
  const zonaLista = h('div', { class: 'tkt-lista' });

  function dibujar() {
    montar(zonaPestanas, pestanas([
      { valor: 'pendientes', texto: 'Pendientes', numero: grupos.pendientes.length },
      { valor: 'aprobadas', texto: 'Aprobadas', numero: grupos.aprobadas.length },
      { valor: 'rechazadas', texto: 'Rechazadas', numero: grupos.rechazadas.length }
    ], pestana, (v) => { pestana = v; dibujar(); }));
    const filas = grupos[pestana];
    const pendientes = pestana === 'pendientes';
    const necesita = (t) => (t.necesita_para ? diaMes(t.necesita_para) : 'Cuanto antes');
    const botones = (t) => h('div', { class: 'tkt-botones' }, boton('Ver', () => abrirTicket(t.id), false),
      pendientes ? [boton('Rechazar', () => rechazar(t, cargar), false), boton('Aprobar', () => aprobar(t, cargar))] : null);
    conservarDesliz(zonaLista, () => montar(zonaLista, !filas.length
      ? vacio({ icono: 'cart-outline', titulo: pendientes ? 'No hay compras esperando' : 'No hay compras aquí', texto: pendientes ? 'Te avisaremos cuando llegue una.' : undefined })
      : listado(filas, {
        etiqueta: 'Compras de equipo',
        columnas: [
          { titulo: 'Código', celda: t => doble(t.correlativo, diaMes(t.creado_en)) },
          { titulo: 'Equipo y motivo', celda: t => doble(t.asunto, t.descripcion) },
          { titulo: 'Pide', celda: t => doble(t.solicitante_nombre, [t.sede, t.area].filter(Boolean).join(' · ')) },
          { titulo: 'Se necesita', celda: necesita },
          ...(pendientes ? [] : [{ titulo: 'Estado', celda: chipEstado }])
        ],
        accion: botones,
        tarjeta: t => [
          h('small', { class: 'tkt-tenue', text: `${t.correlativo} · ${diaMes(t.creado_en)}` }),
          h('strong', { text: t.asunto }),
          h('span', { text: t.descripcion || '' }),
          h('span', { class: 'tkt-tenue', text: `${t.solicitante_nombre} · ${t.sede} · Se necesita: ${necesita(t)}` })
        ]
      })));
  }

  async function cargar() {
    const [pendientes, aprobadas, rechazadas] = await Promise.all(['', 'aprobadas', 'rechazadas'].map(estado => api.listar({ vista: 'compras', estado })));
    grupos = { pendientes, aprobadas, rechazadas };
    dibujar();
  }

  await cargar();
  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Compras por aprobar' }), h('p', { text: 'Al aprobar, pasan a la bandeja de IT.' }))),
    zonaPestanas, zonaLista);
  return { refrescar: () => { if (!document.querySelector('.modal-overlay')) cargar().catch(() => {}); } };
}
