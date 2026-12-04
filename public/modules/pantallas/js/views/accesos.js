// public/modules/pantallas/js/views/accesos.js
// Qué pantallas maneja cada usuario del módulo y qué puede hacer con los cumpleaños.
import { $, $$, esc, ion, avisar, intentar } from '../utils/dom.js';
import * as api from '../api/pantallasApi.js';
import { modal } from '../components/modal.js';

const NIVELES = [['ninguno', 'Solo ver'], ['agregar', 'Solo agregar'], ['completo', 'Agregar, editar y borrar']];
const nombreNivel = (n) => NIVELES.find(([v]) => v === n)?.[1] || '';

function editarAcceso(u, pantallas, alGuardar) {
  const m = modal({
    titulo: `Acceso: ${u.nombre}`, ancho: true,
    cuerpo: `<div class="pa pa-form-modal">
      ${u.puede_editar ? '' : '<div class="nota-previa">Este usuario solo tiene permiso de ver: aunque le asignes pantallas, no podrá cambiar nada.</div>'}
      <div><span class="etiqueta">Pantallas que puede manejar <small>(verá y podrá agregar o borrar contenido solo en estas)</small></span>
        <div class="chips">${pantallas.length ? pantallas.map(p => `<label class="chip-op"><input type="checkbox" value="${p.id}" ${u.pantallas.includes(p.id) ? 'checked' : ''}>${esc(p.nombre)}</label>`).join('')
    : '<p class="ayuda">Aún no hay pantallas creadas.</p>'}</div></div>
      <label>Lista de cumpleaños<select id="pa-nivel">${NIVELES.map(([v, l]) => `<option value="${v}" ${u.permiso_cumple === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`,
    pie: '<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button><button type="button" class="btn btn--primary" data-ok>Guardar</button>'
  });
  $('[data-ok]', m.el).addEventListener('click', intentar(async () => {
    await api.guardarAcceso(u.id, {
      pantallas: $$('.chips input:checked', m.el).map(x => Number(x.value)),
      permiso_cumple: $('#pa-nivel', m.el).value
    });
    m.cerrar();
    avisar('Acceso guardado.');
    await alGuardar();
  }));
}

export async function mostrarAccesos(cont) {
  let [usuarios, pantallas] = await Promise.all([api.listarAccesos(), api.listarPantallas()]);
  cont.innerHTML = `<div class="pa">
    <div class="cabecera"><h1>Accesos</h1>
      <p class="sub">Aquí se reparte el trabajo dentro de Pantallas. Los usuarios y sus permisos se crean en Administración Central.
        Un administrador del módulo maneja todo.</p></div>
    <div class="tarjeta pa-tabla-env" id="pa-accesos"></div></div>`;
  const lista = $('#pa-accesos', cont);
  const pantallasDe = (u) => (u.es_admin ? '<span class="tenue">Todas</span>'
    : u.pantallas.map(id => pantallas.find(p => p.id === id)?.nombre).filter(Boolean).map(n => `<span class="etq">${esc(n)}</span>`).join(' ')
      || '<span class="etq aviso">Ninguna</span>');
  const pintar = () => {
    lista.innerHTML = usuarios.length ? `<table class="data-table"><thead><tr><th>Usuario</th><th>Puede</th><th>Pantallas</th><th>Cumpleaños</th><th></th></tr></thead><tbody>
      ${usuarios.map(u => `<tr data-id="${u.id}"><td><b>${esc(u.nombre)}</b><br><span class="tenue">${esc(u.email)}</span></td>
        <td><span class="etq ${u.es_admin ? 'ok' : ''}">${u.es_admin ? 'Administrar' : u.puede_editar ? 'Editar' : 'Solo ver'}</span></td>
        <td>${pantallasDe(u)}</td><td>${u.es_admin ? '<span class="tenue">Completo</span>' : nombreNivel(u.permiso_cumple)}</td>
        <td class="pa-acc">${u.es_admin ? '' : `<button type="button" class="btn btn--ghost btn--sm" data-acc="editar">${ion('create-outline')}Editar</button>`}</td></tr>`).join('')}</tbody></table>`
      : `<div class="pa-vacio">${ion('people-outline')}<p>Ningún usuario tiene acceso a Pantallas todavía.</p></div>`;
  };
  pintar();
  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('button[data-acc]');
    if (!boton) return;
    const u = usuarios.find(x => x.id === Number(boton.closest('tr').dataset.id));
    editarAcceso(u, pantallas, async () => { usuarios = await api.listarAccesos(); pintar(); });
  });
}
