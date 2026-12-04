// public/modules/pantallas/js/views/pantallas.js
// Las televisiones: su dirección, su configuración y la cinta de avisos.
import { state } from '../state.js';
import { $, esc, ion, avisar, avisarError, intentar } from '../utils/dom.js';
import * as api from '../api/pantallasApi.js';
import { modal, confirmar } from '../components/modal.js';

const NUEVA = { nombre: '', slug: '', descripcion: '', orientacion: 'horizontal', tema: '#C8102E', cinta: '', duracion_def: 12, mostrar_reloj: true };
const direccion = (p) => `${window.location.origin}/tv/${p.slug}/${p.clave}`;

// Con su permiso, quien tiene la pantalla asignada puede cambiar la cinta.
const puedeCinta = () => state.yo.puede_editar;

function tarjetaHTML(p) {
  const cinta = p.cinta ? p.cinta.split('\n')[0] + (p.cinta.includes('\n') ? '…' : '') : '';
  return `<div class="tarjeta pant" style="--color:${esc(p.tema)}" data-id="${p.id}">
    <div><h3>${esc(p.nombre)}</h3>${p.descripcion ? `<p class="ayuda">${esc(p.descripcion)}</p>` : ''}</div>
    <div class="url"><input readonly value="${esc(direccion(p))}" aria-label="Dirección de ${esc(p.nombre)}">
      <button type="button" class="btn btn--ghost btn--sm" data-acc="copiar" title="Copiar dirección" aria-label="Copiar dirección">${ion('copy-outline')}</button>
      <a class="btn btn--ghost btn--sm" href="${esc(direccion(p))}" target="_blank" rel="noopener" title="Abrir" aria-label="Abrir la pantalla">${ion('open-outline')}</a></div>
    <div class="fila-meta"><span>${ion('tv-outline')}${p.orientacion === 'vertical' ? 'Vertical' : 'Horizontal'}</span>
      <span>${ion('albums-outline')}${p.n_contenidos} contenido(s) propios</span><span>${ion('time-outline')}${p.duracion_def} s por diapositiva</span></div>
    ${cinta ? `<p class="ayuda">${ion('megaphone-outline')} Cinta: ${esc(cinta)}</p>` : ''}
    <div class="acciones">
      ${puedeCinta() ? `<button type="button" class="btn btn--ghost btn--sm" data-acc="editar">${ion('create-outline')}${state.yo.es_admin ? 'Configurar' : 'Editar cinta'}</button>` : ''}
      <a class="btn btn--ghost btn--sm" href="#/contenidos/${p.id}">Ver contenidos</a>
      ${state.yo.es_admin ? `<button type="button" class="btn btn--ghost btn--sm" data-acc="clave">${ion('key-outline')}Cambiar clave</button>
        <button type="button" class="btn btn--danger btn--sm" data-acc="eliminar" title="Eliminar" aria-label="Eliminar">${ion('trash-outline')}</button>` : ''}
    </div></div>`;
}

function editarPantalla(pantalla, alGuardar) {
  const p = pantalla || NUEVA;
  const soloCinta = !state.yo.es_admin;
  const opcion = (v, l) => `<option value="${v}" ${p.orientacion === v ? 'selected' : ''}>${l}</option>`;
  const m = modal({
    titulo: pantalla ? `Pantalla: ${p.nombre}` : 'Nueva pantalla',
    cuerpo: `<div class="pa pa-form-modal">${soloCinta ? '' : `
      <div class="dos"><label>Nombre<input id="pa-nombre" maxlength="100" value="${esc(p.nombre)}" placeholder="Ej.: Entrada de fábrica"></label>
        <label>Nombre en la dirección<input id="pa-slug" value="${esc(p.slug)}" placeholder="Se genera del nombre"></label></div>
      <label>Descripción <small>(opcional)</small><input id="pa-desc" value="${esc(p.descripcion || '')}" placeholder="Ej.: TV LG en la entrada de la planta"></label>
      <div class="tres"><label>Orientación<select id="pa-orientacion">${opcion('horizontal', 'Horizontal')}${opcion('vertical', 'Vertical')}</select></label>
        <label>Segundos por diapositiva<input type="number" id="pa-segundos" min="5" max="120" value="${p.duracion_def}"></label>
        <label>Color<input type="color" id="pa-tema" value="${esc(p.tema)}"></label></div>
      <label class="check"><input type="checkbox" id="pa-reloj" ${p.mostrar_reloj ? 'checked' : ''}> Mostrar fecha y hora</label>`}
      <label>Cinta de avisos <small>(texto que corre abajo; un aviso por línea; vacío = sin cinta)</small>
        <textarea id="pa-cinta" rows="4" placeholder="Ej.: Recuerda usar tu equipo de protección personal">${esc(p.cinta || '')}</textarea></label></div>`,
    pie: '<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button><button type="button" class="btn btn--primary" data-ok>Guardar</button>'
  });
  $('[data-ok]', m.el).addEventListener('click', intentar(async () => {
    const v = (s) => $(s, m.el);
    const cuerpo = soloCinta ? { cinta: v('#pa-cinta').value } : {
      nombre: v('#pa-nombre').value.trim(), slug: v('#pa-slug').value.trim(), descripcion: v('#pa-desc').value,
      orientacion: v('#pa-orientacion').value, duracion_def: Number(v('#pa-segundos').value), tema: v('#pa-tema').value,
      mostrar_reloj: v('#pa-reloj').checked, cinta: v('#pa-cinta').value
    };
    if (!soloCinta && !cuerpo.nombre) { avisarError('Escribe un nombre para la pantalla.'); return; }
    await api.guardarPantalla(pantalla?.id, cuerpo);
    m.cerrar();
    avisar('Pantalla guardada.');
    await alGuardar();
  }));
}

export async function mostrarPantallas(cont) {
  let pantallas = await api.listarPantallas();
  cont.innerHTML = `<div class="pa">
    <div class="cabecera"><h1>Pantallas</h1>${state.yo.es_admin ? `<button type="button" class="btn btn--primary" id="pa-nueva">${ion('add-outline')}Nueva pantalla</button>` : ''}
      <p class="sub">Cada pantalla tiene su dirección. Ábrela en el navegador de la TV o de la Raspberry Pi.</p></div>
    <div id="pa-pantallas-lista"></div></div>`;
  const lista = $('#pa-pantallas-lista', cont);
  const pintar = () => {
    lista.innerHTML = pantallas.length ? `<div class="pantallas">${pantallas.map(tarjetaHTML).join('')}</div>`
      : `<div class="tarjeta pa-vacio">${ion('tv-outline')}<p>${state.yo.es_admin ? 'No hay pantallas. Crea la primera, por ejemplo «Entrada de fábrica».' : 'No tienes pantallas asignadas. Pide a un administrador que te las asigne.'}</p></div>`;
  };
  const recargar = async () => { pantallas = await api.listarPantallas(); pintar(); };
  pintar();
  $('#pa-nueva', cont)?.addEventListener('click', () => editarPantalla(null, recargar));

  lista.addEventListener('click', intentar(async (e) => {
    const boton = e.target.closest('button[data-acc]');
    if (!boton) return;
    const tarjeta = boton.closest('[data-id]');
    const p = pantallas.find(x => x.id === Number(tarjeta.dataset.id));
    const accion = boton.dataset.acc;
    if (accion === 'copiar') {
      try {
        await navigator.clipboard.writeText(direccion(p));
        avisar('Dirección copiada.');
      } catch (error) {
        // Sin HTTPS el navegador no deja copiar: se deja el texto seleccionado.
        $('.url input', tarjeta).select();
        avisarError('El navegador no permitió copiar. La dirección quedó seleccionada: cópiala con Ctrl+C.');
      }
    }
    if (accion === 'editar') editarPantalla(p, recargar);
    if (accion === 'clave') {
      if (!await confirmar({ titulo: 'Cambiar la clave', texto: `La dirección actual de «${p.nombre}» dejará de funcionar y habrá que abrir la nueva en la TV.`, aceptar: 'Cambiar clave', peligro: true })) return;
      await api.cambiarClave(p.id);
      avisar('Clave cambiada. Abre la dirección nueva en la TV.');
      await recargar();
    }
    if (accion === 'eliminar') {
      if (!await confirmar({ titulo: 'Eliminar pantalla', texto: `¿Eliminar la pantalla «${p.nombre}»? La TV que la usa dejará de mostrar contenido.`, aceptar: 'Eliminar', peligro: true })) return;
      await api.eliminarPantalla(p.id);
      avisar('Pantalla eliminada.');
      await recargar();
    }
  }));
}
