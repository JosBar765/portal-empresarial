// Dominios de correo permitidos al crear o cambiar usuarios (una línea en Gestionar Usuarios).
import { state } from '../state.js';
import { escapeHtml } from '../utils/formato.js';
import { guardarDominiosCorreo } from '../api/adminApi.js';

export function renderDominiosCorreo(cont) {
  const puede = Boolean(state.user && (state.user.rolId === 1 || (state.user.permissions || []).includes('admin.usuarios.gestionar')));
  // Si no se pudieron leer no se muestra una lista vacía: parecería que se acepta cualquiera y al guardar se perdería la real.
  if (!state.dominiosCorreo) {
    cont.innerHTML = '<h3>Dominios de correo permitidos</h3><p>No se pudieron cargar. Recarga la página para verlos o cambiarlos.</p>';
    return;
  }
  const dominios = state.dominiosCorreo;
  cont.innerHTML = `
    <h3 title="Solo se pueden crear o cambiar correos con estos dominios. Sin dominios en la lista, se acepta cualquiera.">Dominios de correo permitidos</h3>
    <div class="dominios-fila">
      ${dominios.map(d => `<span class="dominio-ficha">${escapeHtml(d)}${puede ? `<button type="button" data-dominio="${escapeHtml(d)}" aria-label="Quitar ${escapeHtml(d)}">×</button>` : ''}</span>`).join('') || '<span class="dominios-vacio">Se acepta cualquier dominio.</span>'}
      ${puede ? '<button type="button" class="dominios-agregar" aria-expanded="false">+ Agregar</button><form class="dominios-nuevo" hidden><input type="text" placeholder="nuevo-dominio.com" aria-label="Dominio nuevo" maxlength="80" autocomplete="off"><button type="submit" class="btn btn--ghost btn--sm">Agregar</button></form>' : ''}
    </div>
    <p class="dominios-nota">Solo se aplica a correos nuevos o cambiados.</p>
  `;
  if (!puede) return;

  // La lista se guarda completa: mientras tanto no se admite otro cambio, que partiría de la lista vieja.
  const bloquear = (si) => cont.querySelectorAll('button, input').forEach(el => { el.disabled = si; });

  async function guardar(lista, mensaje) {
    bloquear(true);
    try {
      state.dominiosCorreo = (await guardarDominiosCorreo(lista)).dominios;
      window.toast.success('Dominios actualizados', mensaje);
      renderDominiosCorreo(cont);
    } catch (error) {
      window.toast.error('No se pudo guardar', error.message);
      bloquear(false);
    }
  }

  cont.querySelectorAll('[data-dominio]').forEach(boton => boton.addEventListener('click', () => {
    const quitado = boton.dataset.dominio;
    const resto = dominios.filter(d => d !== quitado);
    const aviso = resto.length ? `¿Quitar el dominio ${quitado}?` : `¿Quitar el dominio ${quitado}? Sin dominios en la lista se aceptará cualquier correo.`;
    if (confirm(aviso)) guardar(resto, quitado);
  }));
  const abrir = cont.querySelector('.dominios-agregar');
  abrir.addEventListener('click', () => {
    const form = cont.querySelector('form');
    form.hidden = false;
    abrir.hidden = true;
    abrir.setAttribute('aria-expanded', 'true');
    form.querySelector('input').focus();
  });
  cont.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nuevo = e.target.querySelector('input').value.trim();
    if (nuevo) guardar([...dominios, nuevo], nuevo);
  });
}
