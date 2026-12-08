// public/modules/tickets/js/views/agenda.js
// Agenda de visitas: la semana (en el celular, un día) o en lista, con filtro de técnico y sede.
import { state } from '../state.js';
import { h, icono, montar } from '../utils/dom.js';
import { hoyISO, sumarDias, diaSemana, diaMes, mayuscula, fechaVisita, soloNombre, MESES } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { abrirHoja } from '../components/modal.js';
import { select, nota } from '../components/campos.js';
import { chip } from '../components/chips.js';
import { listado, doble, pestanas, abrirTicket } from './lista.js';
import { vacio, boton } from './estados.js';
import { programarVisita } from './acciones.js';

const SITUACION = {
  programada: ['Programada', 'tkt-chip--estado-visita_programada'], hecha: ['Hecha', 'tkt-chip--en-tiempo'],
  no_hecha: ['No se hizo', 'tkt-chip--vencido'], cancelada: ['Cancelada', 'tkt-chip--neutro']
};
const estado = { modo: 'semana', dia: null, tecnicoId: '', sedeId: '' };

const lunesDe = (iso) => sumarDias(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));

async function programarDesdeAgenda(listo) {
  const abiertos = await api.listar({ vista: 'bandeja', pestana: 'abiertos' });
  const elegibles = abiertos.filter(t => ['en_atencion', 'visita_programada'].includes(t.estado) && t.atencion !== 'remota');
  const ticket = select('Ticket', elegibles.map(t => ({ valor: t.id, texto: `${t.correlativo} · ${t.asunto} · ${t.sede}` })),
    { obligatorio: true, ayuda: 'Solo tickets en atención, de sedes presenciales.' });
  abrirHoja({
    titulo: 'Programar visita',
    contenido: h('div', { class: 'tkt-formulario-hoja' }, elegibles.length ? ticket.el : nota('No hay tickets en atención de sedes presenciales.')),
    acciones: elegibles.length ? [{
      texto: 'Continuar',
      alHacerClic: async () => {
        const t = elegibles.find(x => String(x.id) === ticket.valor());
        if (!t) { ticket.error('Elige un ticket.'); return false; }
        setTimeout(() => programarVisita(t, listo));
        return true;
      }
    }] : []
  });
}

export async function mostrarAgenda(cont) {
  if (!estado.dia) estado.dia = hoyISO();
  let visitas = [];
  let turno = 0;
  const { sedes, equipo = [] } = state.catalogo;
  const cabecera = h('div', { class: 'tkt-agenda-cabeza' });
  const zonaModo = h('div', {});
  const zona = h('div', { class: 'tkt-agenda' });

  const selector = (clave, etiqueta, lista) => {
    const control = h('select', { class: 'tkt-select-filtro', 'aria-label': etiqueta }, lista.map(([v, texto]) => h('option', { value: v, text: texto })));
    control.value = estado[clave];
    control.addEventListener('change', () => { estado[clave] = control.value; cargar(); });
    return control;
  };
  const mover = (dias) => { estado.dia = sumarDias(estado.dia, dias); cargar(); };

  const tarjeta = (v) => h('button', { type: 'button', class: `tkt-visita-tarjeta tkt-visita-tarjeta--${v.situacion}`, onclick: () => abrirTicket(v.ticket_id) },
    h('strong', { text: `${v.programada_para.slice(11, 16)} · ${v.asunto}` }),
    h('span', { text: `${soloNombre(v.tecnico)} · ${v.sede}${v.area ? `, ${v.area}` : ''}` }),
    h('span', { class: 'tkt-solo-celular', text: `${v.solicitante_nombre}${v.telefono ? ` · ${v.telefono}` : ''}` }),
    v.situacion === 'programada' ? null : chip(...SITUACION[v.situacion]));

  function dibujar() {
    const lunes = lunesDe(estado.dia);
    const dias = Array.from({ length: 6 }, (_, i) => sumarDias(lunes, i));
    const sabado = dias[5];
    const titulo = lunes.slice(5, 7) === sabado.slice(5, 7)
      ? `Semana del ${Number(lunes.slice(8))} al ${Number(sabado.slice(8))} de ${MESES[Number(sabado.slice(5, 7)) - 1]}`
      : `Semana del ${diaMes(lunes)} al ${diaMes(sabado)}`;
    montar(cabecera, h('h2', { text: titulo }),
      h('div', { class: 'tkt-botones' },
        boton([icono('chevron-back-outline'), 'Anterior'], () => mover(-7), false),
        boton('Hoy', () => { estado.dia = hoyISO(); cargar(); }, false),
        boton(['Siguiente', icono('chevron-forward-outline')], () => mover(7), false)));
    montar(zonaModo, pestanas([{ valor: 'semana', texto: 'Semana' }, { valor: 'lista', texto: 'Lista' }], estado.modo, (v) => { estado.modo = v; dibujar(); }));

    if (estado.modo === 'lista') {
      montar(zona, !visitas.length ? vacio({ icono: 'calendar-outline', titulo: 'Sin visitas esta semana' }) : listado(visitas.map(v => ({ ...v, id: v.ticket_id })), {
        etiqueta: 'Visitas de la semana',
        columnas: [
          { titulo: 'Fecha y hora', celda: v => fechaVisita(v.programada_para) },
          { titulo: 'Ticket', celda: v => doble(v.correlativo, v.asunto) },
          { titulo: 'Sede y área', celda: v => doble(v.sede, v.area) },
          { titulo: 'Persona', celda: v => doble(v.solicitante_nombre, v.telefono) },
          { titulo: 'Técnico', celda: v => v.tecnico },
          { titulo: 'Situación', celda: v => chip(...SITUACION[v.situacion]) }
        ],
        tarjeta: v => [
          h('small', { class: 'tkt-tenue', text: `${fechaVisita(v.programada_para)} · ${v.correlativo}` }),
          h('strong', { text: v.asunto }),
          h('span', { class: 'tkt-tenue', text: `${v.sede} · ${v.solicitante_nombre} · ${soloNombre(v.tecnico)}` }),
          h('div', { class: 'tkt-fila-chips' }, chip(...SITUACION[v.situacion]))
        ]
      }));
      return;
    }
    const elegido = dias.includes(estado.dia) ? estado.dia : dias[0];
    montar(zona,
      h('div', { class: 'tkt-dias' }, dias.map(d => h('button', {
        type: 'button', class: `tkt-dia${d === elegido ? ' tkt-dia--activo' : ''}`, 'aria-pressed': String(d === elegido),
        onclick: () => { estado.dia = d; dibujar(); }
      }, h('span', { text: mayuscula(diaSemana(d)) }), h('strong', { text: String(Number(d.slice(8))) })))),
      h('div', { class: 'tkt-semana' }, dias.map(d => {
        const delDia = visitas.filter(v => v.programada_para.startsWith(d));
        return h('section', { class: `tkt-columna${d === elegido ? ' tkt-columna--elegida' : ''}${d === hoyISO() ? ' tkt-columna--hoy' : ''}` },
          h('h3', { text: `${mayuscula(diaSemana(d))} ${Number(d.slice(8))}` }),
          delDia.length ? delDia.map(tarjeta) : h('p', { class: 'tkt-tenue', text: 'Sin visitas' }));
      })));
  }

  async function cargar() {
    const miTurno = ++turno;
    const lunes = lunesDe(estado.dia);
    try {
      const lista = await api.agenda({ desde: lunes, hasta: sumarDias(lunes, 6), tecnicoId: estado.tecnicoId, sedeId: estado.sedeId });
      if (miTurno !== turno) return;
      visitas = lista.filter(v => v.situacion !== 'cancelada');
      dibujar();
    } catch (error) {
      if (miTurno !== turno) return;
      montar(zona, vacio({ icono: 'cloud-offline-outline', titulo: 'No se pudo cargar la información', texto: error.message, acciones: [boton('Reintentar', cargar)] }));
    }
  }

  await cargar();
  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Agenda de visitas' })),
      boton([icono('add-outline'), 'Programar'], () => programarDesdeAgenda(() => cargar()))),
    cabecera,
    h('div', { class: 'tkt-filtros' }, zonaModo,
      selector('tecnicoId', 'Técnico', [['', 'Técnico: todos'], ...equipo.map(e => [String(e.id), e.nombre])]),
      selector('sedeId', 'Sede', [['', 'Sede: todas'], ...sedes.filter(s => s.atencion !== 'remota').map(s => [String(s.id), s.nombre])])),
    zona);
  return { refrescar: () => { if (!document.querySelector('.modal-overlay')) cargar(); } };
}
