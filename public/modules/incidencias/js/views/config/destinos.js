// public/modules/incidencias/js/views/config/destinos.js
// Destinos: los roles cuyas personas pueden recibir una incidencia que alguien les pasa (supervisores, gerencia…). Los técnicos
// que cubren la tienda siempre pueden recibirlas. Cada interruptor se guarda al momento.
import { h, montarSinSaltar } from '../../utils/dom.js';
import * as api from '../../api/configApi.js';
import { interruptor, nota } from '../../components/campos.js';
import { aviso, avisarError, tablaConfig, encabezadoPestana } from './comun.js';

export async function mostrarDestinos(cont, { alCambiar } = {}) {
  let datos = await api.destinos();

  function dibujar() {
    montarSinSaltar(cont,
      encabezadoPestana('Destinos', 'Elige quién puede recibir una incidencia cuando alguien se la pasa.'),
      datos.vacia ? nota('No hay ningún rol elegido: solo se podrá pasar a técnicos que cubran la tienda.', 'peligro') : null,
      tablaConfig({
        columnas: ['Rol', 'Personas activas', 'Puede atenderlas', 'Recibe'],
        filas: datos.roles.map(r => ({ celdas: [
          h('strong', { text: r.nombre }), String(r.personas),
          r.puedeAtender ? h('span', { class: 'inc-chip inc-chip--ok', text: 'Sí' }) : h('span', { class: 'inc-chip inc-chip--neutro', text: 'Solo pasa y comenta' }),
          h('div', { class: 'inc-destino-recibe' }, h('span', { class: 'inc-solo-celular', text: 'Recibe incidencias' }), interruptor({ activo: r.recibe, etiqueta: `${r.nombre}: ${r.recibe ? 'recibe' : 'no recibe'}`, alCambiar: async (nuevo) => {
            try {
              datos = await api.guardarDestinos([{ rolId: r.id, recibe: nuevo }]);
              aviso('success', nuevo ? 'Ahora puede recibir' : 'Ya no recibe', r.nombre);
              if (alCambiar) alCambiar();
              setTimeout(dibujar, 0);
            } catch (error) { avisarError(error); throw error; }
          } }))] })),
        vacio: 'No hay roles.'
      }),
      nota('Los técnicos siempre pueden recibirlas si cubren la tienda. Si no eliges ningún rol, solo se podrá pasar a técnicos.'));
  }
  dibujar();
  return {};
}
