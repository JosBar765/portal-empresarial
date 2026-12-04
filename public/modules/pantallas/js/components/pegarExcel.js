// public/modules/pantallas/js/components/pegarExcel.js
// Ventana para pegar celdas copiadas de Excel en una tabla de la plantilla.
import { $, esc, avisar, avisarError } from '../utils/dom.js';
import { aColumnas } from '../utils/excel.js';
import { modal } from './modal.js';
import { filaUtil, grupos, todasUbicaciones } from './campos.js';

export function pegarExcel(campo, contenido, listo) {
  const columnas = campo.columnas.map(x => x.l).join(' | ');
  const m = modal({
    titulo: 'Pegar desde Excel', ancho: true,
    cuerpo: `<div class="pa pa-pegar"><p class="ayuda">En Excel selecciona las celdas (con o sin la fila de títulos), cópialas con <b>Ctrl+C</b> y pégalas aquí con <b>Ctrl+V</b>.<br>
      Las columnas deben ir en este orden: <b>${esc(columnas)}</b></p>
      <textarea class="pegado" rows="10" placeholder="Pega aquí…" aria-label="Datos pegados"></textarea>
      <p class="ayuda" data-info></p>
      <div class="chips"><label class="chip-op"><input type="radio" name="modo" value="agregar" checked>Agregar a las filas actuales</label>
        <label class="chip-op"><input type="radio" name="modo" value="reemplazar">Reemplazar todas las filas</label></div></div>`,
    pie: '<button type="button" class="btn btn--ghost" data-cerrar>Cancelar</button><button type="button" class="btn btn--primary" data-ok>Agregar filas</button>'
  });
  const detectar = () => {
    const filas = aColumnas($('.pegado', m.el).value, campo.columnas, { grupos: grupos(), ubicaciones: todasUbicaciones() });
    $('[data-info]', m.el).textContent = filas.length ? `Se detectaron ${filas.length} fila(s).` : '';
    return filas;
  };
  $('.pegado', m.el).addEventListener('input', detectar);
  $('[data-ok]', m.el).addEventListener('click', () => {
    const filas = detectar();
    if (!filas.length) { avisarError('No se detectaron filas. Copia las celdas en Excel y pégalas en el cuadro.'); return; }
    const reemplazar = $('input[name=modo]:checked', m.el).value === 'reemplazar';
    const actuales = (contenido.datos[campo.k] || []).filter(f => filaUtil(campo, f));
    contenido.datos[campo.k] = reemplazar ? filas : actuales.concat(filas);
    m.cerrar();
    listo();
    avisar(`${filas.length} fila(s) agregadas.`);
  });
}
