// public/modules/tiempos/js/components/publicarVersion.js
// Ventana de publicar el borrador: se elige «Ajuste» o «Versión nueva» y el número lo pone el sistema.
import { h } from '../utils/dom.js';
import { ventana, campo } from './ui.js';
import { adminCambios, adminPublicar } from '../api/tiemposApi.js';
import { hoyISO } from '../utils/formato.js';

const TIPOS = [['ajuste', 'Ajuste', 'Correcciones a la tabla actual.'], ['nueva', 'Versión nueva', 'Una tabla nueva.']];

export async function publicarVersion({ alPublicar }) {
  let cambios; let siguientes;
  try { ({ cambios, siguientes } = await adminCambios()); } catch (e) { if (window.toast) window.toast.error('No se pudo revisar el borrador', e.message); return; }
  let tipo = 'ajuste';
  const opciones = TIPOS.map(([clave, titulo, ayuda]) => h('button', { class: 'tm-opcion-radio', type: 'button', role: 'radio', 'data-tipo': clave, onclick: () => elegir(clave) },
    h('span', { class: 'tm-radio', 'aria-hidden': 'true' }), h('span', null, h('strong', { text: `${titulo} · ${siguientes[clave]}` }), h('small', { text: ayuda }))));
  function elegir(clave) {
    tipo = clave;
    opciones.forEach(o => { const activa = o.getAttribute('data-tipo') === clave; o.classList.toggle('tm-opcion-radio--activa', activa); o.setAttribute('aria-checked', String(activa)); });
  }
  elegir(tipo);
  const fecha = h('input', { type: 'date', id: 'pub-fecha', value: hoyISO() });
  const nota = h('input', { type: 'text', id: 'pub-nota', maxlength: 255, placeholder: 'Ej. Ajuste de fundición y lanyard' });
  ventana({
    titulo: 'Publicar cambios', subtitulo: 'Al publicar, todos verán estos tiempos en la calculadora y en la tabla de referencia.', aceptar: 'Publicar',
    contenido: h('div', { class: 'tm-form' }, h('div', { class: 'tm-fila-2 tm-campo', role: 'radiogroup', 'aria-label': 'Tipo de publicación' }, opciones),
      campo('Fecha de la versión', fecha), campo('¿Qué cambió? (para el historial)', nota),
      h('div', { class: 'tm-nota' }, h('strong', { text: `${cambios.length} ${cambios.length === 1 ? 'cambio se publicará' : 'cambios se publicarán'}` }),
        h('ul', null, cambios.slice(0, 8).map(c => h('li', { text: `${c.objeto}: ${c.detalle}` })), cambios.length > 8 ? h('li', { text: `y ${cambios.length - 8} más` }) : null))),
    alAceptar: async () => {
      try {
        const r = await adminPublicar({ tipo, fecha: fecha.value, nota: nota.value });
        if (window.toast) window.toast.success('Cambios publicados', `La versión ${r.numero} ya está en uso.`);
        await alPublicar();
      } catch (error) { throw new Error(error.campos ? Object.values(error.campos)[0] : error.message); }
    }
  });
}
