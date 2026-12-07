// public/modules/pantallas/js/components/modal.js
import { $, esc, ion } from '../utils/dom.js';

export function modal({ titulo, cuerpo, pie = '', ancho = false, alCerrar }) {
  const fondo = document.createElement('div');
  fondo.className = 'modal-overlay visible pa';
  fondo.innerHTML = `<div class="modal-box ${ancho ? 'modal-lg' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
    <div class="modal-header"><h3>${esc(titulo)}</h3><button type="button" class="modal-close" data-cerrar aria-label="Cerrar">${ion('close-outline')}</button></div>
    <div class="modal-body">${cuerpo}</div>${pie ? `<div class="modal-footer">${pie}</div>` : ''}</div>`;
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  function cerrar() {
    fondo.remove();
    document.removeEventListener('keydown', tecla);
    alCerrar?.();
  }
  fondo.addEventListener('click', (e) => { if (e.target === fondo || e.target.closest('[data-cerrar]')) cerrar(); });
  document.addEventListener('keydown', tecla);
  ($('#modals-root') || document.body).append(fondo);
  setTimeout(() => $('input, textarea, select, .modal-footer button', fondo)?.focus(), 30);
  return { el: fondo, cerrar };
}

// Pregunta de sí o no; resuelve true solo si se confirma.
export function confirmar({ titulo, texto, aceptar = 'Aceptar', peligro = false }) {
  return new Promise((resolver) => {
    let respuesta = false;
    const m = modal({
      titulo,
      cuerpo: `<p>${esc(texto)}</p>`,
      pie: `<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button>
        <button type="button" class="btn ${peligro ? 'btn--danger' : 'btn--primary'}" data-si>${esc(aceptar)}</button>`,
      alCerrar: () => resolver(respuesta)
    });
    $('[data-si]', m.el).addEventListener('click', () => { respuesta = true; m.cerrar(); });
  });
}
