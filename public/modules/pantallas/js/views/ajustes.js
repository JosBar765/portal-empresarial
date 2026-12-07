// public/modules/pantallas/js/views/ajustes.js
// Encabezado de la televisión, talleres, ubicaciones y categorías de anuncios.
import { state } from '../state.js';
import { $, esc, ion, icoPlantilla, avisar, intentar } from '../utils/dom.js';
import * as api from '../api/pantallasApi.js';

const lineas = (texto) => texto.split('\n').map(x => x.trim()).filter(Boolean);

// Editor de grupos (de talleres o de ubicaciones) con su cuadro de «sin grupo».
function editorGrupos({ caja, sueltos, boton, grupos, campo, ejemplo, unidad }) {
  const lista = grupos.map(g => ({ nombre: g.nombre, [campo]: g[campo].slice() }));
  const pintar = () => {
    caja.innerHTML = lista.map((g, i) => `<div class="grupo-ed" data-i="${i}">
      <div class="grupo-cab"><input data-g="nombre" value="${esc(g.nombre)}" placeholder="Nombre del grupo, ej.: ${ejemplo}" aria-label="Nombre del grupo">
        <button type="button" class="btn btn--danger btn--sm" data-quitar-grupo title="Quitar grupo (sus elementos pasan a «sin grupo»)" aria-label="Quitar grupo">${ion('trash-outline')}</button></div>
      <textarea data-g="miembros" rows="${Math.max(3, g[campo].length + 1)}" placeholder="${unidad} por línea" aria-label="${unidad} por línea">${esc(g[campo].join('\n'))}</textarea></div>`).join('');
  };
  pintar();
  boton.addEventListener('click', () => { lista.push({ nombre: '', [campo]: [] }); pintar(); $('.grupo-ed:last-child input', caja).focus(); });
  caja.addEventListener('input', (e) => {
    const g = lista[Number(e.target.closest('.grupo-ed').dataset.i)];
    if (e.target.dataset.g === 'nombre') g.nombre = e.target.value;
    if (e.target.dataset.g === 'miembros') g[campo] = lineas(e.target.value);
  });
  caja.addEventListener('click', (e) => {
    if (!e.target.closest('[data-quitar-grupo]')) return;
    const i = Number(e.target.closest('.grupo-ed').dataset.i);
    sueltos.value = [...new Set([...lineas(sueltos.value), ...lista[i][campo]])].join('\n');
    lista.splice(i, 1);
    pintar();
    state.sucio = true;
  });
  return () => lista.filter(g => g.nombre.trim() && g[campo].length);
}

function editorCategorias(caja, boton) {
  let lista = (state.ajustes.categorias || []).map(c => ({ ...c }));
  const pintar = () => {
    caja.innerHTML = lista.map((c, i) => `<div class="cat-fila" data-i="${i}">
      <span class="cat-muestra" style="--c:${esc(c.color || '#C8102E')}">${icoPlantilla(c.icono || 'megafono')}</span>
      <input data-c="nombre" value="${esc(c.nombre)}" placeholder="Nombre de la categoría" aria-label="Nombre de la categoría">
      <label class="check"><input type="checkbox" data-c="usaColor" ${c.color ? 'checked' : ''}>Color propio</label>
      <input type="color" data-c="color" value="${esc(c.color || '#7c3aed')}" ${c.color ? '' : 'disabled'} aria-label="Color">
      <select data-c="icono" aria-label="Icono">${window.ICONOS_CATEGORIA.map(([v, l]) => `<option value="${v}" ${(c.icono || 'megafono') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <button type="button" class="btn btn--danger btn--sm" data-quitar title="Quitar" aria-label="Quitar categoría">${ion('trash-outline')}</button></div>`).join('')
      || '<p class="ayuda">No hay categorías. Agrega al menos una.</p>';
  };
  pintar();
  boton.addEventListener('click', () => { lista.push({ nombre: '', color: '', icono: 'megafono' }); pintar(); $('.cat-fila:last-child input', caja).focus(); });
  caja.addEventListener('click', (e) => {
    const quitar = e.target.closest('[data-quitar]');
    if (!quitar) return;
    lista.splice(Number(quitar.closest('.cat-fila').dataset.i), 1);
    pintar();
    state.sucio = true;
  });
  caja.addEventListener('input', (e) => {
    const fila = e.target.closest('.cat-fila');
    if (fila && e.target.dataset.c === 'nombre') lista[Number(fila.dataset.i)].nombre = e.target.value;
  });
  caja.addEventListener('change', (e) => {
    const fila = e.target.closest('.cat-fila');
    const campo = e.target.dataset.c;
    if (!fila || campo === 'nombre') return;
    const c = lista[Number(fila.dataset.i)];
    if (campo === 'icono') c.icono = e.target.value;
    if (campo === 'color') c.color = e.target.value;
    if (campo === 'usaColor') c.color = e.target.checked ? $('[data-c=color]', fila).value : '';
    pintar();
  });
  return {
    valor: () => lista.filter(c => c.nombre.trim()),
    recargar: () => { lista = (state.ajustes.categorias || []).map(c => ({ ...c })); pintar(); }
  };
}

export function mostrarAjustes(cont) {
  const a = state.ajustes;
  let logo = a.logo || '';
  const ubicaciones = { grupos: a.ubicaciones?.grupos || [], sueltas: a.ubicaciones?.sueltas || [] };
  const enGrupo = new Set((a.grupos || []).flatMap(g => g.talleres));
  const sinGrupo = (a.talleres || []).filter(t => !enGrupo.has(t));

  cont.innerHTML = `<div class="pa">
    <div class="cabecera"><h1>Ajustes</h1></div>
    <form class="tarjeta pa-ajustes" autocomplete="off">
      <div class="seccion"><h3>Encabezado de las pantallas</h3>
        <label>Nombre que aparece arriba<input id="pa-empresa" value="${esc(a.empresa || '')}"></label>
        <div><span class="etiqueta">Logo <small>(un PNG con fondo transparente se ve mejor sobre el fondo oscuro)</small></span>
          <div class="img-campo" id="pa-logo"></div></div></div>
      <div class="seccion"><h3>Talleres y departamentos</h3>
        <p class="ayuda">Aparecen en Órdenes, Descargas, Métricas, Ranking y Cumpleaños. Puedes agruparlos: al elegir un grupo se marcan
          todos sus talleres, y también se puede elegir un taller suelto. Escribe un taller por línea.</p>
        <div id="pa-grupos" class="grupos-ed"></div>
        <div><button type="button" class="btn btn--ghost btn--sm" id="pa-grupo-nuevo">${ion('add-outline')}Agregar grupo</button></div>
        <label>Talleres sin grupo<textarea id="pa-talleres" rows="${Math.max(4, sinGrupo.length + 1)}">${esc(sinGrupo.join('\n'))}</textarea></label></div>
      <div class="seccion"><h3>Ubicaciones</h3>
        <p class="ayuda">Aparecen en la columna «Origen» de Órdenes importantes, ordenadas por grupo. En cada orden se elige una sola ubicación.
          Escribe una ubicación por línea.</p>
        <div id="pa-ubi-grupos" class="grupos-ed"></div>
        <div><button type="button" class="btn btn--ghost btn--sm" id="pa-ubi-nuevo">${ion('add-outline')}Agregar grupo de ubicaciones</button></div>
        <label>Ubicaciones sin grupo<textarea id="pa-ubicaciones" rows="${Math.max(3, ubicaciones.sueltas.length + 1)}">${esc(ubicaciones.sueltas.join('\n'))}</textarea></label></div>
      <div class="seccion"><h3>Categorías de anuncios</h3>
        <p class="ayuda">Aparecen en la lista «Categoría» de los anuncios. El color se usa en la etiqueta y los detalles del anuncio;
          sin color, se usa el color de cada pantalla.</p>
        <div id="pa-categorias" class="cat-lista"></div>
        <div><button type="button" class="btn btn--ghost btn--sm" id="pa-cat-nueva">${ion('add-outline')}Agregar categoría</button></div></div>
      <div class="pie-editor"><button type="submit" class="btn btn--primary">Guardar ajustes</button></div>
    </form></div>`;

  const form = $('form', cont);
  const talleresSueltos = $('#pa-talleres', cont);
  const ubicacionesSueltas = $('#pa-ubicaciones', cont);
  const grupos = editorGrupos({ caja: $('#pa-grupos', cont), sueltos: talleresSueltos, boton: $('#pa-grupo-nuevo', cont), grupos: a.grupos || [], campo: 'talleres', ejemplo: 'Fábrica', unidad: 'Un taller' });
  const gruposUbicacion = editorGrupos({ caja: $('#pa-ubi-grupos', cont), sueltos: ubicacionesSueltas, boton: $('#pa-ubi-nuevo', cont), grupos: ubicaciones.grupos, campo: 'ubicaciones', ejemplo: 'Capital', unidad: 'Una ubicación' });
  const categorias = editorCategorias($('#pa-categorias', cont), $('#pa-cat-nueva', cont));
  state.limpiezas.push(() => { state.sucio = false; });
  form.addEventListener('input', () => { state.sucio = true; });

  const cajaLogo = $('#pa-logo', cont);
  const pintarLogo = () => {
    cajaLogo.innerHTML = `${logo ? `<img src="${esc(logo)}" alt="" class="logo">` : ''}
      <label class="btn btn--ghost btn--sm">${ion('image-outline')}${logo ? 'Cambiar' : 'Subir logo'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden></label>
      ${logo ? '<button type="button" class="btn btn--danger btn--sm" data-quitar-logo>Quitar</button>' : ''}`;
  };
  pintarLogo();
  cajaLogo.addEventListener('change', intentar(async (e) => {
    if (!e.target.files?.[0]) return;
    logo = await api.subirImagen(e.target.files[0]);
    state.sucio = true;
    pintarLogo();
  }));
  cajaLogo.addEventListener('click', (e) => {
    if (!e.target.closest('[data-quitar-logo]')) return;
    logo = '';
    state.sucio = true;
    pintarLogo();
  });

  form.addEventListener('submit', intentar(async (e) => {
    e.preventDefault();
    state.ajustes = await api.guardarAjustes({
      empresa: $('#pa-empresa', cont).value, logo,
      talleres: lineas(talleresSueltos.value),
      grupos: grupos(),
      ubicaciones: { grupos: gruposUbicacion(), sueltas: lineas(ubicacionesSueltas.value) },
      categorias: categorias.valor()
    });
    categorias.recargar();
    state.sucio = false;
    avisar('Ajustes guardados.');
  }));
}
