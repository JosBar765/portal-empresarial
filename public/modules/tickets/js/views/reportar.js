// public/modules/tickets/js/views/reportar.js
// «Reportar» y la confirmación de envío. Si se cae la conexión, lo escrito se queda en pantalla para reintentar.
import { h, icono, montar } from '../utils/dom.js';
import * as api from '../api/ticketsApi.js';
import { chipEstado } from '../components/chips.js';
import { crearFormulario } from './formulario.js';
import { enlace, pantallaMensaje } from './estados.js';

export async function mostrarReportar(cont, params) {
  const de = Number(params.get('de')) || null;
  const anterior = de ? await api.detalle(de) : null;
  const form = crearFormulario({ anterior, alSumarse: (id) => { window.location.hash = `#/ticket/${id}`; } });
  const aviso = h('div', { class: 'tkt-aviso tkt-aviso--peligro', role: 'alert', hidden: true });
  const enviar = h('button', { class: 'btn btn--primary btn--lg tkt-enviar', type: 'button', text: 'Enviar ticket' });
  let texto = 'Enviar ticket';
  form.el.addEventListener('tkt:tipo', (e) => { texto = e.detail.compra ? 'Enviar a aprobación' : 'Enviar ticket'; enviar.textContent = texto; });

  enviar.addEventListener('click', async () => {
    if (form.ocupado()) return;
    aviso.hidden = true;
    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    try {
      const ticket = await form.enviar();
      if (ticket) { window.location.hash = `#/enviado/${ticket.id}`; return; }
      aviso.replaceChildren(icono('warning-outline'), h('span', { text: 'Revisa los campos marcados.' }));
      aviso.hidden = false;
    } catch (error) {
      aviso.replaceChildren(icono(error.sinConexion ? 'cloud-offline-outline' : 'warning-outline'),
        h('span', { text: error.sinConexion ? 'Sin conexión. Tu reporte NO se ha enviado todavía; lo que escribiste se conserva.' : error.message }));
      aviso.hidden = false;
      if (error.sinConexion) texto = 'Reintentar';
    }
    enviar.disabled = false;
    enviar.textContent = texto;
    aviso.scrollIntoView({ block: 'nearest' });
  });

  // El aviso de arriba se va cuando ya no queda ningún campo marcado.
  const revisarAviso = () => { if (!form.el.querySelector('.tkt-campo--error') && aviso.textContent === 'Revisa los campos marcados.') aviso.hidden = true; };
  form.el.addEventListener('input', revisarAviso);
  form.el.addEventListener('change', revisarAviso);
  form.el.querySelector('.tkt-form-lateral').append(h('div', { class: 'tkt-barra-fija' }, enviar));
  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Reportar' }), h('p', { text: 'Soporte IT recibe el aviso al enviar.' })), form.aviso),
    aviso, form.el);
  return { liberar: form.liberar };
}

export async function mostrarEnviado(cont, id) {
  const { ticket } = await api.detalle(id);
  const compra = ticket.estado === 'por_aprobar';
  montar(cont, pantallaMensaje({
    icono: 'checkmark-circle-outline', tono: 'exito', titulo: `Ticket ${ticket.correlativo} enviado`,
    texto: compra ? 'Gerencia ya recibió el aviso. Te notificaremos cuando decida.' : 'Soporte IT ya recibió el aviso. Te notificaremos cuando alguien lo tome.',
    acciones: [chipEstado(ticket), enlace('Reportar otro', '#/reportar', false), enlace('Ver mi ticket', `#/ticket/${id}`)]
  }));
  return {};
}
