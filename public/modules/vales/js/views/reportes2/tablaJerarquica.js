// Tabla jerárquica plegable con búsqueda (grupo → personas): tabla en pantallas anchas y tarjetas en angostas.
import { escapeHtml } from '../../utils/formato.js';
import { vistaJerarquia } from './gerenciaFormato.js';
import { TEXTOS_GERENCIA as T } from './textosGerencia.js';

const celdaDe = (celda) => `<td${celda.clase ? ` class="${celda.clase}"` : ''}>${celda.html ?? escapeHtml(celda.texto)}</td>`;

// El nombre del grupo es el botón de plegar solo si tiene a quién plegar.
const nombreGrupo = (g, i) => (g.hijos.length
  ? `<button type="button" class="rger-plegar" data-plegar="${i}" aria-expanded="true"><ion-icon name="chevron-down-outline" aria-hidden="true"></ion-icon><span>${escapeHtml(g.nombre)}</span></button>`
  : `<span class="rger-plegar rger-plegar--solo">${escapeHtml(g.nombre)}</span>`);

const datosDe = (datos) => `<dl class="rger-datos">${datos.map(d => `<div><dt>${escapeHtml(d.rotulo)}</dt><dd${d.clase ? ` class="${d.clase}"` : ''}>${escapeHtml(d.texto)}</dd></div>`).join('')}</dl>`;

const marca = (m) => (m ? `<strong${m.clase ? ` class="${m.clase}"` : ''}>${escapeHtml(m.texto)}</strong>` : '');

// `grupos`: [{ nombre, hijos: [{ nombre, ... }], ... }]; `total`: fila de totales.
// `columnas`: [{ titulo, celda(fila, nivel) => { texto | html, clase } }]; nivel = grupo | hijo | total.
// `tarjeta`: { marca(fila), datos(fila) => [{ rotulo, texto, clase }], resumen(hijo) }.
export function htmlTablaJerarquica({ grupos, total, columnas, tarjeta, textos }) {
  const celdas = (fila, nivel) => columnas.map(c => celdaDe(c.celda(fila, nivel))).join('');
  const filas = grupos.map((g, i) => `<tr class="rger-fila-grupo" data-g="${i}"><th scope="row">${nombreGrupo(g, i)}</th>${celdas(g, 'grupo')}</tr>
    ${g.hijos.map((h, j) => `<tr class="rger-fila-hijo" data-h="${i}-${j}"><th scope="row">${escapeHtml(h.nombre)}</th>${celdas(h, 'hijo')}</tr>`).join('')}`).join('');
  const tarjetas = grupos.map((g, i) => `<li class="rger-ficha" data-g="${i}">
      <div class="rger-ficha-cab">${nombreGrupo(g, i)}${marca(tarjeta.marca(g))}</div>
      ${datosDe(tarjeta.datos(g))}
      ${g.hijos.length ? `<ul class="rger-ficha-hijos">${g.hijos.map((h, j) => `<li data-h="${i}-${j}"><div><span class="rger-ficha-nombre">${escapeHtml(h.nombre)}</span><span class="rger-ficha-resumen">${escapeHtml(tarjeta.resumen(h))}</span></div>${marca(tarjeta.marca(h))}</li>`).join('')}</ul>` : ''}
    </li>`).join('');
  return `<section class="rger-jerarquia" aria-label="${escapeHtml(textos.titulo)}">
    <header class="rger-jerarquia-cab">
      <div><h3>${escapeHtml(textos.titulo)}</h3><p>${escapeHtml(textos.sub)}</p></div>
      <div class="rger-jerarquia-acciones">
        <input type="search" class="rger-buscar" placeholder="${escapeHtml(textos.buscar)}" aria-label="${escapeHtml(textos.buscar)}" autocomplete="off">
        <button type="button" class="btn btn--ghost btn--sm" data-todo="expandir">${escapeHtml(T.expandirTodo)}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-todo="colapsar">${escapeHtml(T.colapsarTodo)}</button>
      </div>
    </header>
    <div class="rger-tabla-caja" tabindex="0" role="region" aria-label="${escapeHtml(textos.titulo)}">
      <table class="rger-tabla">
        <thead><tr><th scope="col">${escapeHtml(textos.columnaNombre)}</th>${columnas.map(c => `<th scope="col">${escapeHtml(c.titulo)}</th>`).join('')}</tr></thead>
        <tbody>${filas}</tbody>
        <tfoot><tr><th scope="row">${escapeHtml(T.totalGeneral)}</th>${celdas(total, 'total')}</tr></tfoot>
      </table>
    </div>
    <ul class="rger-fichas">${tarjetas}
      <li class="rger-ficha rger-ficha--total"><div class="rger-ficha-cab"><span class="rger-plegar rger-plegar--solo">${escapeHtml(T.totalGeneral)}</span>${marca(tarjeta.marca(total))}</div>${datosDe(tarjeta.datos(total))}</li>
    </ul>
    <p class="rger-sin-coincidencias" role="status" hidden>${escapeHtml(textos.sinCoincidencias)}</p>
  </section>`;
}

// Abre expandida. Mientras se busca, plegar se recuerda aparte para no esconder coincidencias ni perder lo plegado antes.
export function conectarTablaJerarquica(raiz, grupos) {
  const seccion = raiz.querySelector('.rger-jerarquia');
  if (!seccion) return;
  const buscar = seccion.querySelector('.rger-buscar');
  const plegados = new Set();
  const plegadosBusqueda = new Set();
  const activos = () => (buscar.value.trim() ? plegadosBusqueda : plegados);
  const aplicar = () => {
    const vista = vistaJerarquia(grupos, { busqueda: buscar.value, plegados: activos() });
    vista.forEach((g, i) => {
      seccion.querySelectorAll(`[data-g="${i}"]`).forEach(el => { el.hidden = !g.visible; });
      seccion.querySelectorAll(`[data-plegar="${i}"]`).forEach(b => b.setAttribute('aria-expanded', String(g.abierto)));
      g.hijos.forEach((ver, j) => seccion.querySelectorAll(`[data-h="${i}-${j}"]`).forEach(el => { el.hidden = !ver; }));
    });
    seccion.querySelector('.rger-sin-coincidencias').hidden = vista.some(g => g.visible);
  };
  buscar.addEventListener('input', () => { plegadosBusqueda.clear(); aplicar(); });
  seccion.addEventListener('click', (e) => {
    const plegar = e.target.closest('[data-plegar]');
    const todo = e.target.closest('[data-todo]');
    if (plegar) {
      const i = Number(plegar.dataset.plegar);
      const conjunto = activos();
      if (!conjunto.delete(i)) conjunto.add(i);
    } else if (todo) {
      activos().clear();
      if (todo.dataset.todo === 'colapsar') grupos.forEach((g, i) => { if (g.hijos.length) activos().add(i); });
    } else return;
    aplicar();
  });
}
