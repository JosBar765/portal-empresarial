// public/modules/pantallas/js/views/contenidos.js
// Lista de contenidos con filtros y acciones, y la elección de plantilla para uno nuevo.
import { state } from '../state.js';
import { $, esc, ion, icoPlantilla, avisar, avisarError, intentar } from '../utils/dom.js';
import { sinAcentos } from '../utils/excel.js';
import { ESTADOS, estadoContenido, resumenProgramacion, nombresPantallas } from '../utils/formato.js';
import * as api from '../api/pantallasApi.js';
import { confirmar } from '../components/modal.js';

function filaHTML(c, pantallas) {
  const tipo = window.TIPOS[c.tipo] || { nombre: c.tipo, icono: 'info', color: '#666' };
  const [estado, clase] = estadoContenido(c);
  return `<div class="fila" data-id="${c.id}">
    <div class="tipo-ico" style="background:${tipo.color}">${icoPlantilla(tipo.icono)}</div>
    <div class="fila-cuerpo"><div class="fila-tit"><a href="#/contenido/${c.id}">${esc(c.titulo)}</a><span class="etq ${clase}">${estado}</span>
      ${c.editable ? '' : '<span class="etq" title="No puedes cambiarlo">Solo lectura</span>'}</div>
      <div class="fila-meta"><span>${tipo.nombre}</span><span>${ion('tv-outline')}${esc(nombresPantallas(c, pantallas))}</span>
      <span>${ion('calendar-outline')}${esc(resumenProgramacion(c))}</span>${c.autor ? `<span>${ion('create-outline')}${esc(c.autor)}</span>` : ''}</div></div>
    <div class="orden">${c.editable ? '<button type="button" data-acc="subir" title="Subir" aria-label="Subir">▲</button><button type="button" data-acc="bajar" title="Bajar" aria-label="Bajar">▼</button>' : ''}</div>
    <div class="acciones">
      ${c.editable ? `<label class="interruptor" title="${c.activo ? 'Ocultar de las pantallas' : 'Mostrar en las pantallas'}"><input type="checkbox" data-acc="activo" aria-label="Mostrar en las pantallas" ${c.activo ? 'checked' : ''}><span></span></label>
        <a class="btn btn--ghost btn--sm" href="#/contenido/${c.id}">${ion('create-outline')}Editar</a>`
    : `<a class="btn btn--ghost btn--sm" href="#/contenido/${c.id}">${ion('eye-outline')}Ver</a>`}
      ${state.yo.puede_editar ? `<button type="button" class="btn btn--ghost btn--sm" data-acc="duplicar" title="Duplicar en mis pantallas" aria-label="Duplicar">${ion('copy-outline')}</button>` : ''}
      ${c.editable ? `<button type="button" class="btn btn--danger btn--sm" data-acc="eliminar" title="${c.activo ? 'Apágalo antes de eliminarlo' : 'Eliminar'}" aria-label="Eliminar">${ion('trash-outline')}</button>` : ''}
    </div></div>`;
}

export async function mostrarContenidos(cont, filtroPantalla) {
  let [contenidos, pantallas] = await Promise.all([api.listarContenidos(), api.listarPantallas()]);
  const nuevo = state.yo.puede_editar ? `<a class="btn btn--primary" href="#/nuevo">${ion('add-outline')}Nuevo contenido</a>` : '';
  cont.innerHTML = `<div class="pa">
    <div class="cabecera"><h1>Contenidos</h1>${nuevo}
      <p class="sub">Todo lo que se muestra en las pantallas. Usa el interruptor para mostrar u ocultar sin borrar.</p></div>
    <div class="filtros">
      <input type="search" id="pa-buscar" placeholder="Buscar…" aria-label="Buscar">
      <select id="pa-pantalla" aria-label="Pantalla"><option value="">Todas las pantallas</option>${pantallas.map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select>
      <select id="pa-tipo" aria-label="Tipo"><option value="">Todos los tipos</option>${Object.entries(window.TIPOS).map(([k, t]) => `<option value="${k}">${t.nombre}</option>`).join('')}</select>
      <select id="pa-estado" aria-label="Estado"><option value="">Cualquier estado</option>${ESTADOS.map(e => `<option>${e}</option>`).join('')}</select>
    </div>
    <div class="tarjeta lista" id="pa-lista"></div></div>`;
  const lista = $('#pa-lista', cont);
  if (filtroPantalla) $('#pa-pantalla', cont).value = filtroPantalla;

  const pintar = () => {
    const q = sinAcentos($('#pa-buscar', cont).value);
    const pantalla = Number($('#pa-pantalla', cont).value);
    const tipo = $('#pa-tipo', cont).value;
    const estado = $('#pa-estado', cont).value;
    if (!contenidos.length) {
      lista.innerHTML = `<div class="pa-vacio">${ion('albums-outline')}<p>Todavía no hay contenidos.</p>${state.yo.puede_editar ? `<a class="btn btn--primary" href="#/nuevo">${ion('add-outline')}Crear el primero</a>` : ''}</div>`;
      return;
    }
    const visibles = contenidos.filter(c => (!q || sinAcentos(`${c.titulo} ${JSON.stringify(c.datos)}`).includes(q))
      && (!pantalla || c.todas || c.pantallas.includes(pantalla)) && (!tipo || c.tipo === tipo) && (!estado || estadoContenido(c)[0] === estado));
    lista.innerHTML = visibles.length ? visibles.map(c => filaHTML(c, pantallas)).join('') : '<div class="pa-vacio">No hay contenidos con esos filtros.</div>';
  };
  pintar();
  cont.querySelector('.filtros').addEventListener('input', pintar);

  lista.addEventListener('click', intentar(async (e) => {
    const boton = e.target.closest('button[data-acc]');
    if (!boton) return;
    const id = Number(boton.closest('.fila').dataset.id);
    const c = contenidos.find(x => x.id === id);
    const accion = boton.dataset.acc;
    if (accion === 'eliminar') {
      if (c.activo) { avisarError(`«${c.titulo}» está encendido. Apágalo antes de eliminarlo.`); return; }
      if (!await confirmar({ titulo: 'Eliminar contenido', texto: `¿Eliminar «${c.titulo}»? Esta acción no se puede deshacer.`, aceptar: 'Eliminar', peligro: true })) return;
      await api.eliminarContenido(id);
      contenidos = contenidos.filter(x => x.id !== id);
      avisar('Contenido eliminado.');
    } else if (accion === 'duplicar') {
      const copia = await api.duplicarContenido(id);
      avisar('Copia creada (apagada). Revísala y actívala.');
      window.location.hash = `#/contenido/${copia.id}`;
      return;
    } else {
      // Se intercambia con el vecino que se ve: los filtros ocultan filas.
      await api.moverContenido(id, accion, [...lista.querySelectorAll('.fila')].map(f => Number(f.dataset.id)));
      contenidos = await api.listarContenidos();
    }
    pintar();
  }));

  lista.addEventListener('change', async (e) => {
    if (e.target.dataset.acc !== 'activo') return;
    const id = Number(e.target.closest('.fila').dataset.id);
    try {
      const guardado = await api.activarContenido(id, e.target.checked);
      contenidos[contenidos.findIndex(x => x.id === id)] = guardado;
      avisar(guardado.activo ? 'Ahora se muestra en pantalla.' : 'Oculto de las pantallas.');
    } catch (error) {
      avisarError(error.message);
    }
    pintar();
  });
}

export function mostrarTipos(cont) {
  if (!state.yo.puede_editar) { window.location.hash = '#/contenidos'; return; }
  const sinPantallas = !state.yo.es_admin && !state.yo.pantallas.length;
  cont.innerHTML = `<div class="pa">
    <a class="pa-volver" href="#/contenidos">${ion('arrow-back-outline')}Contenidos</a>
    <div class="cabecera"><h1>¿Qué quieres mostrar?</h1></div>
    ${sinPantallas ? '<div class="nota-previa">Tu usuario no tiene pantallas asignadas: podrás guardar borradores, pero no se verán en ninguna TV. Pide a un administrador que te asigne pantallas.</div>' : ''}
    <div class="tipos">${Object.entries(window.TIPOS).map(([k, t]) => `
      <a class="tipo-op" href="#/contenido/nuevo/${k}"><span class="tipo-ico" style="background:${t.color}">${icoPlantilla(t.icono)}</span>
        <span><b>${t.nombre}</b><span class="d">${t.descripcion}</span></span></a>`).join('')}</div></div>`;
}
