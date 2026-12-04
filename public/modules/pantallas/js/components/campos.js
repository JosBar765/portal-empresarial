// public/modules/pantallas/js/components/campos.js
// HTML de cada tipo de campo de las plantillas (texto, tabla, imagen, selección múltiple…).
import { state } from '../state.js';
import { esc, ion } from '../utils/dom.js';
import { ricoHTML } from './richText.js';

export const grupos = () => state.ajustes.grupos || [];
export const todasUbicaciones = () => {
  const u = state.ajustes.ubicaciones || {};
  return [...(u.grupos || []).flatMap(g => g.ubicaciones), ...(u.sueltas || [])];
};

export function opciones(op, cumpleanos = []) {
  if (op === '@talleres') return state.ajustes.talleres || [];
  if (op === '@categorias') return (state.ajustes.categorias || []).map(c => c.nombre);
  if (op === '@areas') {
    const areas = new Set(state.ajustes.talleres || []);
    cumpleanos.forEach(p => p.area && areas.add(p.area.trim()));
    return [...areas];
  }
  return Array.isArray(op) ? op : [];
}

export const filaVacia = (campo) => Object.fromEntries(campo.columnas.map(c => [c.k, c.t === 'multi' ? [] : (c.def ?? '')]));
export function valorInicial(campo) {
  if (campo.t === 'tabla') return [filaVacia(campo)];
  if (campo.t === 'multi') return [];
  return campo.def ?? '';
}
// Una fila cuenta si tiene algo escrito en alguna columna que no sea de lista (las listas traen valor por defecto).
export const filaUtil = (campo, fila) => campo.columnas.some(col => col.t !== 'select' && String(fila?.[col.k] ?? '').trim() !== '');

// Una sola ubicación, ordenada por grupo.
function selectUbicacion(attrs, valor) {
  const u = state.ajustes.ubicaciones || {};
  const gs = u.grupos || [];
  const sueltas = u.sueltas || [];
  const op = (x) => `<option value="${esc(x)}" ${x === valor ? 'selected' : ''}>${esc(x)}</option>`;
  const sinGrupo = !sueltas.length ? '' : gs.length ? `<optgroup label="Sin grupo">${sueltas.map(op).join('')}</optgroup>` : sueltas.map(op).join('');
  return `<select ${attrs}><option value="">—</option>
    ${gs.map(g => `<optgroup label="${esc(g.nombre)}">${g.ubicaciones.map(op).join('')}</optgroup>`).join('')}${sinGrupo}
    ${valor && !todasUbicaciones().includes(valor) ? `<option value="${esc(valor)}" selected>${esc(valor)} (ya no está en la lista)</option>` : ''}</select>`;
}

function opcionesHTML(op, valor, vacio) {
  return (vacio != null ? `<option value="">${esc(vacio)}</option>` : '') + op.map(o => {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    return `<option value="${esc(v)}" ${String(valor) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  }).join('');
}

export const resumenMulti = (valores, vacio) => (valores.length
  ? esc(window.Plantillas.compactar(valores, grupos()).map(x => x.t).join(', '))
  : `<span class="tenue">${esc(vacio || 'Elegir…')}</span>`);

function multiHTML(attrs, op, valor, vacio, cumpleanos) {
  const elegidos = window.Plantillas.lista(valor);
  const lista = opciones(op, cumpleanos).map(o => (Array.isArray(o) ? o : [o, o]));
  for (const x of elegidos) if (!lista.some(([v]) => v === x)) lista.push([x, x]);
  const caja = ([v, l]) => `<label class="check"><input type="checkbox" value="${esc(v)}" ${elegidos.includes(v) ? 'checked' : ''}>${esc(l)}</label>`;
  const gs = (op === '@talleres' || op === '@areas') ? grupos() : [];
  let cuerpo = lista.map(caja).join('');
  if (gs.length) {
    // Marcar un grupo marca todos sus talleres.
    const enGrupo = new Set(gs.flatMap(g => g.talleres));
    cuerpo = gs.map(g => {
      const n = g.talleres.filter(t => elegidos.includes(t)).length;
      const estado = n === 0 ? '' : n === g.talleres.length ? 'checked' : 'data-parcial';
      return `<div class="multi-grupo"><label class="check grupo"><input type="checkbox" data-grupo="${esc(g.nombre)}" ${estado}><b>${esc(g.nombre)}</b><small>todo el grupo</small></label>
        <div class="multi-miembros">${g.talleres.map(t => caja([t, t])).join('')}</div></div>`;
    }).join('');
    const sueltos = lista.filter(([v]) => !enGrupo.has(v));
    if (sueltos.length) cuerpo += `<div class="multi-grupo"><div class="multi-sin">Sin grupo</div><div class="multi-miembros">${sueltos.map(caja).join('')}</div></div>`;
  }
  return `<details class="multi" data-multi ${attrs} data-vacio="${esc(vacio || 'Elegir…')}">
    <summary>${resumenMulti(elegidos, vacio)}</summary>
    <div class="multi-pop">${cuerpo}${typeof op === 'string' ? '<input class="multi-otro" placeholder="Otro… (escribe y Enter)">' : ''}</div></details>`;
}

// La lista de una celda va junto a su botón, hacia arriba si abajo no cabe.
export function ubicarListaDeTabla(multi) {
  const lista = multi.querySelector('.multi-pop');
  const boton = multi.getBoundingClientRect();
  const margen = 8;
  lista.style.maxHeight = '';
  const alto = lista.offsetHeight;
  const abajo = window.innerHeight - boton.bottom - margen;
  const arriba = boton.top - margen;
  const haciaArriba = alto > abajo && arriba > abajo;
  const altoFinal = Math.min(alto, haciaArriba ? arriba : abajo);
  lista.style.maxHeight = `${altoFinal}px`;
  lista.style.top = `${haciaArriba ? boton.top - altoFinal - 4 : boton.bottom + 4}px`;
  lista.style.left = `${Math.max(margen, Math.min(boton.left, document.documentElement.clientWidth - lista.offsetWidth - margen))}px`;
}

// El estado «a medias» de un grupo solo se puede poner con JavaScript.
export const marcarParciales = (raiz) => raiz.querySelectorAll('input[data-grupo][data-parcial]').forEach(x => { x.indeterminate = true; x.removeAttribute('data-parcial'); });
export function sincronizarGrupos(multi) {
  multi.querySelectorAll('input[data-grupo]').forEach(g => {
    const miembros = [...g.closest('.multi-grupo').querySelectorAll('.multi-miembros input[type=checkbox]')];
    const n = miembros.filter(x => x.checked).length;
    g.checked = n > 0 && n === miembros.length;
    g.indeterminate = n > 0 && n < miembros.length;
  });
}

function celdaHTML(k, columna, valor, fila, cumpleanos) {
  const attrs = `data-tabla="${k}" data-r="${fila}" data-c="${columna.k}" aria-label="${esc(columna.l)}, fila ${fila + 1}"`;
  if (columna.t === 'multi') return multiHTML(attrs, columna.op, valor, columna.vacio, cumpleanos);
  if (columna.op === '@ubicaciones') return selectUbicacion(attrs, valor ?? '');
  if (columna.t === 'select' && (typeof columna.op === 'string' || columna.libre)) {
    return `<input type="text" ${attrs} value="${esc(valor ?? '')}" list="dl-${typeof columna.op === 'string' ? columna.op.slice(1) : ''}" placeholder="Elige o escribe">`;
  }
  if (columna.t === 'select') return `<select ${attrs}>${opcionesHTML(columna.op, valor ?? '', '')}</select>`;
  const tipo = { date: 'date', time: 'time', number: 'number' }[columna.t] || 'text';
  return `<input type="${tipo}" ${attrs} value="${esc(valor ?? '')}" ${tipo === 'number' ? 'step="any" class="corta"' : ''}>`;
}

export function campoHTML(f, valor, cumpleanos = []) {
  const corto = ['date', 'time', 'number', 'select', 'color'].includes(f.t) || f.corto;
  const obligatorio = f.req ? ' <small>(obligatorio)</small>' : '';
  const v = esc(valor ?? '');
  const envolver = (dentro) => `<div class="${corto ? 'corto' : ''}" data-campo="${f.k}">${dentro}</div>`;
  switch (f.t) {
    case 'textarea': return envolver(`<label>${esc(f.l)}${obligatorio}<textarea data-k="${f.k}" rows="5" placeholder="${esc(f.ph || '')}">${v}</textarea></label>`);
    case 'number': case 'date': case 'time': case 'color':
      return envolver(`<label>${esc(f.l)}${obligatorio}<input type="${f.t}" data-k="${f.k}" value="${v}"></label>`);
    case 'rico': return ricoHTML(f, valor, obligatorio);
    case 'multi': return envolver(`<span class="etiqueta">${esc(f.l)}${obligatorio}</span>${multiHTML(`data-k="${f.k}"`, f.op, valor, f.vacio, cumpleanos)}`);
    case 'select': {
      if (f.op === '@ubicaciones') return envolver(`<label>${esc(f.l)}${obligatorio}${selectUbicacion(`data-k="${f.k}"`, valor ?? '')}</label>`);
      if (f.op === '@categorias') {
        const lista = [...opciones('@categorias')];
        if (valor && !lista.includes(valor)) lista.push(valor); // categoría que ya se borró de Ajustes
        return envolver(`<label>${esc(f.l)}${obligatorio}<select data-k="${f.k}">${opcionesHTML(lista, valor)}</select>
          ${state.yo.es_admin ? '<small>Las categorías se administran en Ajustes.</small>' : ''}</label>`);
      }
      if (typeof f.op === 'string' || f.libre) {
        return envolver(`<label>${esc(f.l)}${obligatorio}<input data-k="${f.k}" value="${v}" list="dl-${typeof f.op === 'string' ? f.op.slice(1) : ''}" placeholder="${esc(f.vacio || 'Escribe o elige')}"></label>`);
      }
      return envolver(`<label>${esc(f.l)}${obligatorio}<select data-k="${f.k}">${opcionesHTML(f.op, valor)}</select></label>`);
    }
    case 'imagen':
      return `<div data-campo="${f.k}" data-img="${f.k}"><span class="etiqueta">${esc(f.l)}${obligatorio}</span>
        <div class="img-campo">${valor ? `<img src="${v}" alt="">` : ''}
          <label class="btn btn--ghost btn--sm">${ion('image-outline')}${valor ? 'Cambiar' : 'Subir imagen'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden></label>
          ${valor ? `<button type="button" class="btn btn--danger btn--sm" data-t="quitarImg" data-k="${f.k}">Quitar</button>` : ''}
          <span class="ayuda"></span></div></div>`;
    case 'tabla': {
      const filas = Array.isArray(valor) ? valor : [];
      return `<div data-campo="${f.k}"><span class="etiqueta">${esc(f.l)}</span>
        <div class="tabla-ed-env"><table class="tabla-ed"><thead><tr><th></th>${f.columnas.map(c => `<th>${esc(c.l)}</th>`).join('')}<th></th></tr></thead>
        <tbody>${filas.map((fila, r) => `<tr><td class="n">${r + 1}</td>${f.columnas.map(c => `<td>${celdaHTML(f.k, c, fila[c.k], r, cumpleanos)}</td>`).join('')}
          <td class="x"><button type="button" class="pa-icono" data-t="quitar" data-k="${f.k}" data-r="${r}" title="Quitar fila" aria-label="Quitar fila">${ion('close-outline')}</button></td></tr>`).join('')}
        </tbody></table></div>
        <div class="tabla-acc">
          <button type="button" class="btn btn--ghost btn--sm" data-t="agregar" data-k="${f.k}">${ion('add-outline')}Agregar fila</button>
          <button type="button" class="btn btn--ghost btn--sm" data-t="pegar" data-k="${f.k}">${ion('clipboard-outline')}Pegar desde Excel</button>
          <button type="button" class="btn btn--ghost btn--sm" data-t="vaciar" data-k="${f.k}">Vaciar tabla</button>
        </div></div>`;
    }
    default:
      return envolver(`<label>${esc(f.l)}${obligatorio}<input data-k="${f.k}" value="${v}" placeholder="${esc(f.ph || '')}"></label>`);
  }
}
