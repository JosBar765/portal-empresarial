// public/modules/pantallas/js/views/cumpleanos.js
// Lista de cumpleaños: según el nivel de cada quien se consulta, se agrega o se administra.
import { state } from '../state.js';
import { $, esc, ion, avisar, avisarError, intentar } from '../utils/dom.js';
import { sinAcentos, leerCumpleanos } from '../utils/excel.js';
import * as api from '../api/pantallasApi.js';
import { modal, confirmar } from '../components/modal.js';

const mayuscula = (s) => s[0].toUpperCase() + s.slice(1);

function editarPersona(persona, alGuardar) {
  const p = persona || { nombre: '', dia: 1, mes: new Date().getMonth() + 1, area: '' };
  const dias = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${p.dia === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('');
  const meses = window.Plantillas.MESES.map((x, i) => `<option value="${i + 1}" ${p.mes === i + 1 ? 'selected' : ''}>${mayuscula(x)}</option>`).join('');
  const m = modal({
    titulo: persona ? 'Editar persona' : 'Agregar persona',
    cuerpo: `<div class="pa pa-form-modal"><label>Nombre<input id="pa-persona" value="${esc(p.nombre)}"></label>
      <div class="tres"><label>Día<select id="pa-dia">${dias}</select></label><label>Mes<select id="pa-mes">${meses}</select></label>
        <label>Área<input id="pa-area" value="${esc(p.area || '')}" list="pa-areas"><datalist id="pa-areas">${(state.ajustes.talleres || []).map(t => `<option value="${esc(t)}">`).join('')}</datalist></label></div></div>`,
    pie: '<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button><button type="button" class="btn btn--primary" data-ok>Guardar</button>'
  });
  $('[data-ok]', m.el).addEventListener('click', intentar(async () => {
    await api.guardarCumpleanos(persona?.id, {
      nombre: $('#pa-persona', m.el).value, dia: Number($('#pa-dia', m.el).value), mes: Number($('#pa-mes', m.el).value), area: $('#pa-area', m.el).value
    });
    m.cerrar();
    avisar('Guardado.');
    await alGuardar();
  }));
}

function importarPersonas(alGuardar) {
  const m = modal({
    titulo: 'Pegar lista de cumpleaños', ancho: true,
    cuerpo: `<div class="pa pa-form-modal"><p class="ayuda">Copia de Excel tres columnas en este orden: <b>Nombre | Fecha de nacimiento | Área</b>.<br>
      La fecha puede ser 15/03/1990, 15/03 o «15 de marzo». El año no se guarda.</p>
      <textarea class="pegado" rows="10" placeholder="Pega aquí…" aria-label="Datos pegados"></textarea>
      <p class="ayuda" data-info></p>
      ${state.yo.permiso_cumple === 'completo' ? '<label class="check"><input type="checkbox" data-reemplazar> Reemplazar toda la lista actual</label>' : ''}</div>`,
    pie: '<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button><button type="button" class="btn btn--primary" data-ok>Importar</button>'
  });
  const leer = () => {
    const { validas, malas, total } = leerCumpleanos($('.pegado', m.el).value);
    const aviso = malas.length ? ` <span class="pa-error">${malas.length} fila(s) con fecha no reconocida: ${esc(malas.slice(0, 3).join('; '))}${malas.length > 3 ? '…' : ''}</span>` : '';
    $('[data-info]', m.el).innerHTML = total ? `${validas.length} persona(s) listas.${aviso}` : '';
    return validas;
  };
  $('.pegado', m.el).addEventListener('input', leer);
  $('[data-ok]', m.el).addEventListener('click', intentar(async () => {
    const filas = leer();
    if (!filas.length) { avisarError('No se detectaron personas. Revisa que las columnas sean Nombre, Fecha y Área.'); return; }
    const reemplazar = !!$('[data-reemplazar]', m.el)?.checked;
    if (reemplazar && !await confirmar({ titulo: 'Reemplazar la lista', texto: 'Se borrará la lista actual y quedará solo la que pegaste.', aceptar: 'Reemplazar', peligro: true })) return;
    const { n } = await api.importarCumpleanos(filas, reemplazar);
    m.cerrar();
    avisar(`${n} persona(s) importadas.`);
    await alGuardar();
  }));
}

export async function mostrarCumpleanos(cont) {
  let personas = await api.listarCumpleanos();
  const nivel = state.yo.permiso_cumple;
  const MESES = window.Plantillas.MESES;
  const mesActual = new Date().getMonth() + 1;
  const nota = nivel === 'agregar' ? '<br><b>Tu usuario puede agregar personas, pero no editarlas ni borrarlas.</b>'
    : nivel === 'ninguno' ? '<br><b>Tu usuario solo puede ver esta lista.</b>' : '';
  cont.innerHTML = `<div class="pa">
    <div class="cabecera"><h1>Cumpleaños</h1>
      ${nivel !== 'ninguno' ? `<button type="button" class="btn btn--ghost" id="pa-importar">${ion('clipboard-outline')}Pegar lista desde Excel</button>
        <button type="button" class="btn btn--primary" id="pa-agregar">${ion('add-outline')}Agregar persona</button>` : ''}
      <p class="sub">Lista de colaboradores. Solo se guarda el día y el mes. Para mostrarlos, crea un contenido de tipo «Cumpleaños».${nota}</p></div>
    <div class="filtros"><input type="search" id="pa-buscar" placeholder="Buscar nombre o área…" aria-label="Buscar">
      <select id="pa-filtro-mes" aria-label="Mes"><option value="">Todos los meses</option>${MESES.map((x, i) => `<option value="${i + 1}" ${i + 1 === mesActual ? 'selected' : ''}>${mayuscula(x)}</option>`).join('')}</select></div>
    <div class="tarjeta pa-tabla-env" id="pa-personas"></div></div>`;
  const lista = $('#pa-personas', cont);
  const pintar = () => {
    const q = sinAcentos($('#pa-buscar', cont).value);
    const mes = Number($('#pa-filtro-mes', cont).value);
    const visibles = personas.filter(p => (!mes || p.mes === mes) && (!q || sinAcentos(`${p.nombre} ${p.area || ''}`).includes(q)));
    lista.innerHTML = visibles.length ? `<table class="data-table"><thead><tr><th>Nombre</th><th>Cumpleaños</th><th>Área</th><th></th></tr></thead><tbody>
      ${visibles.map(p => `<tr data-id="${p.id}"><td><b>${esc(p.nombre)}</b></td><td>${p.dia} de ${MESES[p.mes - 1]}</td><td>${esc(p.area || '')}</td>
        <td class="pa-acc">${nivel === 'completo' ? `<button type="button" class="btn btn--ghost btn--sm" data-acc="editar">${ion('create-outline')}Editar</button>
          <button type="button" class="btn btn--danger btn--sm" data-acc="eliminar" title="Quitar" aria-label="Quitar">${ion('trash-outline')}</button>` : ''}</td></tr>`).join('')}</tbody></table>`
      : `<div class="pa-vacio">${ion('gift-outline')}<p>${personas.length ? 'Nadie cumple años en ese filtro.' : 'La lista está vacía. Agrega personas o pega la lista desde Excel.'}</p></div>`;
  };
  const recargar = async () => { personas = await api.listarCumpleanos(); pintar(); };
  pintar();
  cont.querySelector('.filtros').addEventListener('input', pintar);
  $('#pa-agregar', cont)?.addEventListener('click', () => editarPersona(null, recargar));
  $('#pa-importar', cont)?.addEventListener('click', () => importarPersonas(recargar));
  lista.addEventListener('click', intentar(async (e) => {
    const boton = e.target.closest('button[data-acc]');
    if (!boton) return;
    const p = personas.find(x => x.id === Number(boton.closest('tr').dataset.id));
    if (boton.dataset.acc === 'editar') { editarPersona(p, recargar); return; }
    if (!await confirmar({ titulo: 'Quitar de la lista', texto: `¿Quitar a ${p.nombre} de la lista?`, aceptar: 'Quitar', peligro: true })) return;
    await api.eliminarCumpleanos(p.id);
    await recargar();
  }));
}
