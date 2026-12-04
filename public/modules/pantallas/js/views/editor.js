// public/modules/pantallas/js/views/editor.js
// Crear o editar un contenido: campos de la plantilla, pantallas, programación y vista previa.
import { state } from '../state.js';
import { $, $$, esc, ion, icoPlantilla, avisar, avisarError, intentar } from '../utils/dom.js';
import { DIAS_CORTOS } from '../utils/formato.js';
import * as api from '../api/pantallasApi.js';
import { confirmar } from '../components/modal.js';
import { campoHTML, opciones, grupos, todasUbicaciones, filaVacia, valorInicial, resumenMulti, marcarParciales, sincronizarGrupos } from '../components/campos.js';
import { activarEditorTexto } from '../components/richText.js';
import { pegarExcel } from '../components/pegarExcel.js';
import { crearPrevia } from '../components/previa.js';
import { datosParaGuardar } from '../utils/tablas.js';

function plantillaNueva(tipo, pantallas) {
  const c = {
    tipo, titulo: '', datos: {}, activo: true, todas: false, pantallas: pantallas.length === 1 ? [pantallas[0].id] : [],
    dias: [], desde: '', hasta: '', hora_desde: '', hora_hasta: '', duracion: null, orden: 0, editable: true
  };
  for (const f of window.TIPOS[tipo].campos) c.datos[f.k] = valorInicial(f);
  return c;
}

function formularioHTML(c, tipo, pantallas, cumpleanos) {
  const esAdmin = state.yo.es_admin;
  const marcas = (valores, marcado) => valores.map(([v, l]) => `<label class="chip-op"><input type="checkbox" value="${v}" ${marcado(v) ? 'checked' : ''}>${esc(l)}</label>`).join('');
  return `<form class="tarjeta" id="pa-form" autocomplete="off" novalidate>
    <div class="seccion"><h3><span class="num">1</span>Contenido</h3>
      ${tipo.ayuda ? `<p class="ayuda">${esc(tipo.ayuda)}</p>` : ''}
      <div class="campos" id="pa-campos">${tipo.campos.map(f => campoHTML(f, c.datos[f.k], cumpleanos)).join('')}</div>
      <datalist id="dl-talleres">${[...grupos().map(g => g.nombre), ...opciones('@talleres')].map(t => `<option value="${esc(t)}">`).join('')}</datalist>
      <datalist id="dl-areas">${opciones('@areas', cumpleanos).map(t => `<option value="${esc(t)}">`).join('')}</datalist>
    </div>
    <div class="seccion"><h3><span class="num">2</span>¿En qué pantallas?</h3>
      ${esAdmin ? `<label class="check"><input type="checkbox" id="pa-todas" ${c.todas ? 'checked' : ''}> Todas las pantallas (incluso las que se creen después)</label>`
    : '<p class="ayuda">Solo aparecen las pantallas que tienes asignadas.</p><input type="checkbox" id="pa-todas" hidden>'}
      <div class="chips" id="pa-pantallas">${pantallas.length ? marcas(pantallas.map(p => [p.id, p.nombre]), id => c.pantallas.includes(id))
    : `<p class="ayuda">${esAdmin ? 'Aún no hay pantallas. Créalas en la sección Pantallas.' :'No tienes pantallas asignadas. Pide a un administrador que te las asigne.'}</p>`}</div>
    </div>
    <div class="seccion"><h3><span class="num">3</span>¿Cuándo se muestra?</h3>
      <p class="ayuda">Deja vacío para mostrarlo siempre. Al pasar la fecha final deja de mostrarse solo.</p>
      <div class="dos"><label>Mostrar desde<input type="date" id="pa-desde" value="${c.desde || ''}"></label>
        <label>Mostrar hasta<input type="date" id="pa-hasta" value="${c.hasta || ''}"></label></div>
      <span class="etiqueta">Días de la semana <small>(ninguno marcado = todos los días)</small></span>
      <div class="chips" id="pa-dias">${marcas([1, 2, 3, 4, 5, 6, 0].map(d => [d, DIAS_CORTOS[d]]), d => c.dias.includes(d))}</div>
      <div class="tres"><label>Desde la hora<input type="time" id="pa-hora-desde" value="${c.hora_desde || ''}"></label>
        <label>Hasta la hora<input type="time" id="pa-hora-hasta" value="${c.hora_hasta || ''}"></label>
        <label>Segundos en pantalla<input type="number" id="pa-duracion" min="3" max="300" placeholder="Igual que la pantalla" value="${c.duracion || ''}"></label></div>
    </div>
    <div class="seccion"><h3><span class="num">4</span>Nombre interno</h3>
      <label>Nombre para encontrarlo en la lista<input id="pa-titulo" maxlength="200" value="${esc(c.titulo)}" placeholder="Se llena solo con el título"></label>
      <label class="check"><input type="checkbox" id="pa-activo" ${c.activo ? 'checked' : ''}> Mostrar en pantalla (desmarca para guardarlo como borrador)</label>
    </div>
    <div class="pie-editor"><a class="btn btn--ghost" href="#/contenidos">Cancelar</a><button class="btn btn--primary" type="submit">Guardar</button></div>
  </form>`;
}

export async function mostrarEditor(cont, id, tipoNuevo) {
  const [pantallas, cumpleanos] = await Promise.all([api.listarPantallas(), api.listarCumpleanos()]);
  let c;
  if (id) c = await api.obtenerContenido(id);
  else {
    if (!window.TIPOS[tipoNuevo] || !state.yo.puede_editar) { window.location.hash = '#/nuevo'; return; }
    c = plantillaNueva(tipoNuevo, pantallas);
  }
  const tipo = window.TIPOS[c.tipo];
  const soloLectura = c.editable === false;
  let tituloManual = !!id;

  cont.innerHTML = `<div class="pa">
    <a class="pa-volver" href="#/contenidos">${ion('arrow-back-outline')}Contenidos</a>
    <div class="cabecera"><span class="tipo-ico" style="background:${tipo.color}">${icoPlantilla(tipo.icono)}</span>
      <h1>${!id ? 'Nuevo' : soloLectura ? 'Ver' : 'Editar'}: ${tipo.nombre.toLowerCase()}</h1></div>
    <div class="editor">
      ${formularioHTML(c, tipo, pantallas, cumpleanos)}
      <div class="previa-col">
        <div class="previa-barra">${ion('eye-outline')}<span>Vista previa en</span>
          <select id="pa-previa-pantalla" aria-label="Pantalla de la vista previa">${pantallas.map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('') || '<option value="">Pantalla de ejemplo</option>'}</select></div>
        <div class="previa-marco"><iframe src="/tv/?vista=previa" width="1920" height="1080" tabindex="-1" title="Vista previa"></iframe></div>
        <div id="pa-previa-nota"></div>
      </div>
    </div></div>`;

  const form = $('#pa-form', cont);
  const previa = crearPrevia(cont, { contenido: c, pantallas, cumpleanos });
  state.limpiezas.push(previa.liberar, activarEditorTexto(form), () => { state.sucio = false; });
  marcarParciales(form);

  if (!todasUbicaciones().length && tipo.campos.some(f => f.columnas?.some(col => col.op === '@ubicaciones'))) {
    $('#pa-campos', form).insertAdjacentHTML('afterbegin', `<div class="nota-previa">Aún no hay ubicaciones para la columna «Origen».
      ${state.yo.es_admin ? 'Agrégalas en Ajustes → Ubicaciones.' : 'Pide a un administrador que las agregue en Ajustes.'}</div>`);
  }
  if (soloLectura) {
    const motivo = state.yo.puede_editar
      ? 'Este contenido también se muestra en pantallas que no tienes asignadas, por eso solo puedes verlo. Si necesitas un cambio, usa «Duplicar» para hacer tu propia copia o pide a un administrador que lo cambie.'
      : 'Tu usuario solo puede consultar. Para cambiar algo necesitas el permiso «Editar contenidos de Pantallas».';
    form.insertAdjacentHTML('afterbegin', `<div class="nota-previa">${motivo}</div>`);
    $$('input, select, textarea, button', form).forEach(x => { x.disabled = true; });
    $$('[contenteditable]', form).forEach(x => { x.contentEditable = 'false'; });
    $$('.rico-barra', form).forEach(x => { x.hidden = true; });
    $('.pie-editor', form).innerHTML = '<a class="btn btn--ghost" href="#/contenidos">Volver</a>';
  }

  // El nombre interno se llena solo mientras nadie lo escriba.
  const tituloAutomatico = () => {
    if (tituloManual) return;
    const d = c.datos;
    const base = window.Plantillas.textoPlano(d.titulo) || (d.metrica ? `${tipo.nombre} · ${d.metrica}` : d.taller ? `${tipo.nombre} · ${d.taller}` : tipo.nombre);
    $('#pa-titulo', form).value = base + (d.periodo ? ` · ${d.periodo}` : '');
  };
  $('#pa-titulo', form).addEventListener('input', (e) => { tituloManual = !!e.target.value.trim(); });
  tituloAutomatico();

  const repintarCampo = (k) => {
    const f = tipo.campos.find(x => x.k === k);
    $(`[data-campo="${k}"]`, form).outerHTML = campoHTML(f, c.datos[k], cumpleanos);
    marcarParciales(form);
  };
  const cambio = () => { state.sucio = true; };
  let subiendo = 0;

  form.addEventListener('input', (e) => {
    const el = e.target;
    if (el.type === 'file') return;
    if (el.matches('[data-rico-area]')) {
      cambio();
      c.datos[el.dataset.k] = window.Plantillas.textoPlano(el.innerHTML) ? window.Plantillas.limpiarHTML(el.innerHTML, el.hasAttribute('data-linea')) : '';
      tituloAutomatico(); previa.pintarLuego(); return;
    }
    if (el.matches('select[data-rico]')) return;
    cambio();
    const multi = el.closest('[data-multi]');
    if (multi) {
      if (el.classList.contains('multi-otro')) return;
      if (el.dataset.grupo) $$('.multi-miembros input[type=checkbox]', el.closest('.multi-grupo')).forEach(x => { x.checked = el.checked; });
      // Un taller que está en dos grupos se marca igual en ambos.
      else if (el.type === 'checkbox') $$('input[type=checkbox]:not([data-grupo])', multi).forEach(x => { if (x.value === el.value) x.checked = el.checked; });
      sincronizarGrupos(multi);
      const valores = [...new Set($$('input[type=checkbox]:not([data-grupo]):checked', multi).map(x => x.value))];
      if (multi.dataset.tabla) c.datos[multi.dataset.tabla][Number(multi.dataset.r)][multi.dataset.c] = valores;
      else c.datos[multi.dataset.k] = valores;
      $('summary', multi).innerHTML = resumenMulti(valores, multi.dataset.vacio);
      previa.pintarLuego(); return;
    }
    if (el.dataset.tabla) {
      const columna = tipo.campos.find(f => f.k === el.dataset.tabla).columnas.find(x => x.k === el.dataset.c);
      c.datos[el.dataset.tabla][Number(el.dataset.r)][el.dataset.c] = columna.t === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value;
    } else if (el.dataset.k) {
      c.datos[el.dataset.k] = el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value;
      tituloAutomatico();
    }
    previa.pintarLuego();
  });

  // Enter no guarda; en una selección múltiple agrega «Otro».
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const el = e.target;
    if (el.classList.contains('multi-otro')) {
      e.preventDefault();
      const valor = el.value.trim();
      if (!valor) return;
      let caja = $$('input[type=checkbox]:not([data-grupo])', el.closest('.multi-pop')).find(x => x.value === valor);
      if (!caja) {
        el.insertAdjacentHTML('beforebegin', `<label class="check"><input type="checkbox" value="${esc(valor)}">${esc(valor)}</label>`);
        caja = el.previousElementSibling.querySelector('input');
      }
      caja.checked = true;
      el.value = '';
      caja.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (el.matches('[data-rico-area][data-linea]') || el.tagName === 'INPUT') e.preventDefault();
  });

  form.addEventListener('change', intentar(async (e) => {
    const el = e.target;
    if (el.type !== 'file' || !el.files[0]) return;
    const caja = el.closest('[data-img]');
    const k = caja.dataset.img;
    $('.ayuda', caja).textContent = 'Subiendo…';
    cambio();
    subiendo++;
    try {
      const url = await api.subirImagen(el.files[0]);
      if (!form.isConnected) return; // ya se salió del editor
      c.datos[k] = url;
    } catch (error) {
      $('.ayuda', caja).textContent = '';
      el.value = '';
      throw error;
    } finally {
      subiendo--;
    }
    repintarCampo(k); previa.pintar();
  }));

  form.addEventListener('click', intentar(async (e) => {
    const boton = e.target.closest('button[data-t]');
    if (!boton) return;
    e.preventDefault();
    const { k, t: accion } = boton.dataset;
    const campo = tipo.campos.find(f => f.k === k);
    const listo = () => { cambio(); repintarCampo(k); previa.pintar(); };
    if (accion === 'quitarImg') { c.datos[k] = ''; listo(); return; }
    const filas = c.datos[k] = Array.isArray(c.datos[k]) ? c.datos[k] : [];
    if (accion === 'pegar') { pegarExcel(campo, c, listo); return; }
    if (accion === 'agregar') filas.push(filaVacia(campo));
    if (accion === 'quitar') filas.splice(Number(boton.dataset.r), 1);
    if (accion === 'vaciar') {
      if (!await confirmar({ titulo: 'Vaciar tabla', texto: '¿Borrar todas las filas de la tabla?', aceptar: 'Borrar filas', peligro: true })) return;
      c.datos[k] = [filaVacia(campo)];
    }
    listo();
    if (accion === 'agregar') $(`[data-campo="${k}"] tbody tr:last-child input, [data-campo="${k}"] tbody tr:last-child select`, form)?.focus();
  }));

  // Pantallas, «todas» y días también cuentan como cambio.
  form.addEventListener('change', (e) => { if (e.target.closest('#pa-pantallas, #pa-todas, #pa-dias')) cambio(); });

  form.addEventListener('submit', intentar(async (e) => {
    e.preventDefault();
    if (soloLectura) return;
    if (subiendo) { avisarError('Espera a que termine de subir la imagen y vuelve a guardar.'); return; }
    for (const f of tipo.campos) {
      const vacio = f.t === 'rico' ? !window.Plantillas.textoPlano(c.datos[f.k]) : !String(c.datos[f.k] || '').trim();
      if (f.req && vacio) {
        avisarError(`Falta llenar: ${f.l}.`);
        $(`[data-campo="${f.k}"] input, [data-campo="${f.k}"] textarea, [data-campo="${f.k}"] [data-rico-area]`, form)?.focus();
        return;
      }
    }
    const cuerpo = {
      tipo: c.tipo, datos: datosParaGuardar(tipo.campos, c.datos),
      titulo: $('#pa-titulo', form).value.trim() || tipo.nombre,
      todas: $('#pa-todas', form).checked,
      pantallas: $$('#pa-pantallas input:checked', form).map(x => Number(x.value)),
      desde: $('#pa-desde', form).value, hasta: $('#pa-hasta', form).value,
      dias: $$('#pa-dias input:checked', form).map(x => Number(x.value)),
      hora_desde: $('#pa-hora-desde', form).value, hora_hasta: $('#pa-hora-hasta', form).value,
      duracion: Number($('#pa-duracion', form).value) || null,
      activo: $('#pa-activo', form).checked, orden: c.orden ?? 0
    };
    if (cuerpo.desde && cuerpo.hasta && cuerpo.hasta < cuerpo.desde) { avisarError('La fecha «hasta» es anterior a «desde». Corrige una de las dos.'); return; }
    if (!cuerpo.todas && !cuerpo.pantallas.length
      && !await confirmar({ titulo: 'Sin pantalla', texto: 'No elegiste ninguna pantalla: se guardará pero no se verá en ningún lado.', aceptar: 'Guardar así' })) return;
    const boton = $('.pie-editor button[type=submit]', form);
    boton.disabled = true;
    try {
      await api.guardarContenido(id, cuerpo);
    } finally {
      boton.disabled = false;
    }
    state.sucio = false;
    avisar('Guardado. Las pantallas se actualizan en menos de un minuto.');
    window.location.hash = '#/contenidos';
  }));
}
