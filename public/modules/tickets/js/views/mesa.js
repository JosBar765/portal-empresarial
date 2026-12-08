// public/modules/tickets/js/views/mesa.js
// Lo que IT hace desde la bandeja: crear un ticket a nombre de alguien y publicar un aviso general.
import { state } from '../state.js';
import { h, icono, montar } from '../utils/dom.js';
import { hoyISO, sumarDias, fechaHora } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { abrirHoja } from '../components/modal.js';
import { linea, area, select, opciones } from '../components/campos.js';
import { crearFormulario } from './formulario.js';

export function aNombreDeAlguien(listo) {
  const form = crearFormulario({ aNombre: true });
  const crear = async (tomar) => {
    const ticket = await form.enviar(tomar);
    if (!ticket) return false;
    listo(ticket);
    return true;
  };
  abrirHoja({
    titulo: 'Nuevo ticket a nombre de alguien', subtitulo: 'Para quien llamó o no puede entrar al portal.', ancho: 'lg', alta: true,
    contenido: form.el,
    acciones: [
      { texto: 'Crear', tipo: 'secundario', alHacerClic: () => crear(false) },
      ...(state.catalogo.persona.equipo ? [{ texto: 'Crear y tomar', alHacerClic: () => crear(true) }] : [])
    ]
  });
}

export async function avisoGeneral() {
  const mensaje = area('Mensaje', { obligatorio: true, max: 300, placeholder: 'Mantenimiento de internet mañana de 12:00 a 13:00.' });
  const sede = select('¿A quién?', state.catalogo.sedes.map(s => ({ valor: s.id, texto: s.nombre })), { vacio: 'Todas las sedes' });
  const dia = linea('Mostrar hasta', { tipo: 'date', obligatorio: true, valor: sumarDias(hoyISO(), 1) });
  const hora = linea('Hora', { tipo: 'time', valor: '18:00' });
  const tipo = opciones('Tipo', [{ valor: 'informativo', texto: 'Informativo' }, { valor: 'falla', texto: 'Falla en curso' }], { valor: 'informativo' });
  const vigentes = h('div', { class: 'tkt-vigentes' });

  const pintar = (lista) => montar(vigentes, lista.length ? h('span', { class: 'tkt-etiqueta', text: 'Publicados ahora' }) : null,
    lista.map(a => h('div', { class: 'tkt-vigente' },
      h('span', { text: `${a.mensaje} · ${a.sede || 'Todas'} · hasta ${fechaHora(a.visible_hasta)}` }),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': `Quitar el aviso: ${a.mensaje}`,
        onclick: async () => { await api.quitarAviso(a.id); pintar(await api.avisos()); }
      }, icono('trash-outline'), 'Quitar'))));

  abrirHoja({
    titulo: 'Aviso general', subtitulo: 'Lo ven al entrar a Tickets IT y les llega a la campana.',
    contenido: h('div', { class: 'tkt-formulario-hoja' }, mensaje.el, sede.el, h('div', { class: 'tkt-rejilla' }, dia.el, hora.el), tipo.el, vigentes),
    acciones: [{
      texto: 'Publicar',
      alHacerClic: async () => {
        mensaje.error(mensaje.valor() ? '' : 'Escribe el mensaje.');
        dia.error(dia.valor() ? '' : 'Indica hasta cuándo se muestra.');
        if (!mensaje.valor() || !dia.valor()) return false;
        await api.publicarAviso({ mensaje: mensaje.valor(), sedeId: sede.valor(), tipo: tipo.valor(), hasta: `${dia.valor()} ${hora.valor() || '23:59'}` });
        window.toast?.success('Aviso publicado');
        return true;
      }
    }]
  });
  pintar(await api.avisos().catch(() => []));
}
