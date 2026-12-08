// public/modules/tickets/js/views/visita.js
// Calendario del mes y horas para una visita: domingos, feriados y fechas pasadas apagados; marca lo que el técnico ya tiene.
import { h, icono, montar } from '../utils/dom.js';
import { MESES, mayuscula, sumarDias, diaSemana, diaMes } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';

const hhmm = (minutos) => `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

export function calendarioVisita({ tecnicoId, ticketId }) {
  let mes = null;
  let elegido = '';
  let hora = '';
  let datos = { dias: [], ahora: '' };
  let ocupadas = [];
  const cabecera = h('div', { class: 'tkt-cal-cabecera' });
  const rejilla = h('div', { class: 'tkt-cal-rejilla' });
  const horas = h('div', { class: 'tkt-cal-horas' });
  const aviso = h('div', { class: 'tkt-aviso tkt-aviso--atencion', hidden: true });
  const mensaje = h('p', { class: 'tkt-campo-error', role: 'alert', hidden: true });
  const el = h('div', { class: 'tkt-cal' }, cabecera, rejilla, h('p', { class: 'tkt-tenue', text: 'Domingos, feriados y fechas pasadas: apagados.' }), horas, aviso, mensaje);

  const disponible = (d) => d.laboral && (d.fecha > datos.ahora.slice(0, 10) || (d.fecha === datos.ahora.slice(0, 10) && hhmm(d.fin - 60) > datos.ahora.slice(11, 16)));
  const moverMes = (n) => {
    const [a, m] = mes.split('-').map(Number);
    cargar(new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7));
  };

  function dibujarHoras() {
    const dia = datos.dias.find(d => d.fecha === elegido);
    const delDia = ocupadas.filter(v => v.programada_para.startsWith(elegido));
    aviso.hidden = !delDia.length;
    if (delDia.length) montar(aviso, icono('warning-outline'), h('span', { text: `Ese día ya hay ${delDia.map(v => `una visita a las ${v.programada_para.slice(11, 16)} en ${v.sede}`).join(' y ')}.` }));
    if (!dia) { montar(horas); return; }
    const lista = [];
    for (let m = dia.ini; m < dia.fin; m += 60) {
      const valor = hhmm(m);
      if (elegido === datos.ahora.slice(0, 10) && valor <= datos.ahora.slice(11, 16)) continue;
      const tomada = delDia.some(v => v.programada_para.slice(11, 13) === valor.slice(0, 2));
      lista.push(h('button', { type: 'button', class: `tkt-cal-hora${valor === hora ? ' tkt-cal-hora--activa' : ''}`, 'aria-pressed': String(valor === hora), text: tomada ? `${valor} · ocupado` : valor, onclick: () => { hora = valor; mensaje.hidden = true; dibujarHoras(); } }));
    }
    montar(horas, h('span', { class: 'tkt-etiqueta', text: `Hora · ${mayuscula(diaSemana(elegido))} ${diaMes(elegido)}` }), h('div', { class: 'tkt-cal-lista' }, lista));
  }

  function dibujar() {
    const [a, m] = mes.split('-').map(Number);
    montar(cabecera,
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': 'Mes anterior', disabled: mes <= datos.ahora.slice(0, 7), onclick: () => moverMes(-1) }, icono('chevron-back-outline')),
      h('strong', { text: `${mayuscula(MESES[m - 1])} ${a}` }),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': 'Mes siguiente', onclick: () => moverMes(1) }, icono('chevron-forward-outline')));
    const huecos = (new Date(`${mes}-01T00:00:00Z`).getUTCDay() + 6) % 7;
    montar(rejilla,
      ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(d => h('span', { class: 'tkt-cal-dia-nombre', text: d })),
      Array.from({ length: huecos }, () => h('span')),
      datos.dias.map(d => h('button', {
        type: 'button', class: `tkt-cal-dia${d.fecha === elegido ? ' tkt-cal-dia--activo' : ''}`, disabled: !disponible(d), 'aria-pressed': String(d.fecha === elegido),
        text: String(Number(d.fecha.slice(8))), onclick: () => { elegido = d.fecha; hora = ''; mensaje.hidden = true; dibujar(); }
      })));
    dibujarHoras();
  }

  async function cargar(nuevo) {
    try {
      datos = await api.disponibilidad(nuevo);
      mes = nuevo;
      const visitas = await api.agenda({ desde: `${nuevo}-01`, hasta: sumarDias(`${nuevo}-28`, 3), tecnicoId });
      ocupadas = visitas.filter(v => v.situacion === 'programada' && v.ticket_id !== ticketId);
      dibujar();
    } catch (error) {
      mensaje.textContent = error.message;
      mensaje.hidden = false;
    }
  }

  cargar(new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7));
  return {
    el,
    valor: () => (elegido && hora ? { fecha: elegido, hora } : null),
    error: (texto) => { mensaje.textContent = texto; mensaje.hidden = false; }
  };
}
