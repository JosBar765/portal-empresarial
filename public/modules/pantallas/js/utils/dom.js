// public/modules/pantallas/js/utils/dom.js
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => window.Plantillas.esc(s);
// Ícono de interfaz del portal (Ionicons) y el de cada plantilla (el mismo de la televisión).
export const ion = (nombre) => `<ion-icon name="${nombre}" aria-hidden="true"></ion-icon>`;
export const icoPlantilla = (nombre) => window.icono(nombre);

export const avisar = (mensaje) => window.toast.success('Listo', mensaje);
export const avisarError = (mensaje) => window.toast.error('No se pudo completar', mensaje);
// El botón queda deshabilitado mientras se envía: un doble clic no repite la petición.
export const alPulsar = (boton, fn) => boton.addEventListener('click', async () => {
  boton.disabled = true;
  try { await fn(); } catch (e) { avisarError(e.message); } finally { boton.disabled = false; }
});
// Envuelve un manejador para que su error se vea en pantalla.
export const intentar = (fn) => async (...args) => { try { return await fn(...args); } catch (e) { avisarError(e.message); return undefined; } };
