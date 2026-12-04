// public/modules/pantallas/js/components/richText.js
// Editor de texto con formato: fuentes, tamaños y colores se guardan como clases seguras (rf-, rt-, rc-).
import { esc, icoPlantilla, avisarError } from '../utils/dom.js';

const ARCOIRIS = 'conic-gradient(#f87171,#facc15,#4ade80,#60a5fa,#c084fc,#f87171)';

export function ricoHTML(f, valor, obligatorio) {
  const R = window.RICO;
  const html = valor ? window.Plantillas.limpiarHTML(valor, !!f.linea) : '';
  const lista = (k, titulo, ops) => `<select data-rico="${k}" title="${titulo}" aria-label="${titulo}"><option value="">${titulo}</option>${ops.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select>`;
  const boton = (k, icono, titulo) => `<button type="button" class="rb" data-rico="${k}" title="${titulo}" aria-label="${titulo}">${icoPlantilla(icono)}</button>`;
  return `<div data-campo="${f.k}"><span class="etiqueta">${esc(f.l)}${obligatorio}</span>
    <div class="rico ${f.linea ? 'linea' : ''}">
      <div class="rico-barra">
        ${lista('fuente', 'Fuente', R.fuentes)}${lista('tam', 'Tamaño', R.tamanos)}
        <span class="sep"></span>${boton('bold', 'negrita', 'Negrita')}${boton('italic', 'cursiva', 'Cursiva')}${boton('underline', 'subrayado', 'Subrayado')}
        <span class="sep"></span><span class="rico-colores">${R.colores.map(([v, hex, l]) => `<button type="button" data-rico="color" data-v="${v}" title="${l}" aria-label="${l}" style="--c:${hex || ARCOIRIS}"></button>`).join('')}</span>
        ${f.linea ? '' : `<span class="sep"></span>${boton('lista', 'listaV', 'Lista con viñetas')}${boton('izq', 'izq', 'Alinear a la izquierda')}${boton('centrar', 'centrar', 'Centrar')}`}
        <span class="sep"></span>${boton('limpiar', 'borrador', 'Quitar formato al texto seleccionado')}
      </div>
      <div class="rico-area rf-sans" contenteditable="true" spellcheck="true" role="textbox" aria-label="${esc(f.l)}" data-k="${f.k}" data-rico-area ${f.linea ? 'data-linea' : ''} data-ph="${esc(f.ph || '')}">${html}</div>
    </div></div>`;
}

// Devuelve la función que suelta los eventos del documento al salir de la vista.
export function activarEditorTexto(raiz) {
  let rango = null;
  let area = null;
  const alCambiarSeleccion = () => {
    const s = getSelection();
    if (!s.rangeCount || !s.anchorNode) return;
    const a = (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement)?.closest('[data-rico-area]');
    if (a && raiz.contains(a)) { rango = s.getRangeAt(0).cloneRange(); area = a; }
  };
  document.addEventListener('selectionchange', alCambiarSeleccion);

  const restaurar = (destino) => {
    if (!rango || area !== destino) return false;
    destino.focus();
    const s = getSelection(); s.removeAllRanges(); s.addRange(rango);
    return true;
  };
  function envolver(a, prefijo, clase) {
    document.execCommand('styleWithCSS', false, false);
    document.execCommand('fontName', false, 'zzmarca');
    const nuevos = [];
    a.querySelectorAll('font[face="zzmarca"]').forEach(f => {
      f.querySelectorAll('span').forEach(sp => {
        [...sp.classList].forEach(x => x.startsWith(prefijo) && sp.classList.remove(x));
        if (!sp.classList.length) sp.replaceWith(...sp.childNodes);
      });
      let sp = document.createElement('span'); sp.className = clase; sp.append(...f.childNodes); f.replaceWith(sp);
      // Si ocupa todo un span existente se cambia su clase, para no acumular tamaños.
      const padre = sp.parentElement;
      if (padre && padre.tagName === 'SPAN' && padre !== a && padre.textContent === sp.textContent) {
        [...padre.classList].forEach(x => x.startsWith(prefijo) && padre.classList.remove(x));
        padre.classList.add(clase); sp.replaceWith(...sp.childNodes); sp = padre;
      }
      nuevos.push(sp);
    });
    // Deja seleccionado el mismo texto para aplicar otro formato encima.
    if (nuevos.length) {
      const r = document.createRange();
      r.setStartBefore(nuevos[0]); r.setEndAfter(nuevos[nuevos.length - 1]);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
  }
  function aplicar(barra, comando, valor) {
    const a = barra.closest('.rico').querySelector('[data-rico-area]');
    if (!restaurar(a)) a.focus();
    const s = getSelection();
    if (['fuente', 'tam', 'color', 'limpiar'].includes(comando) && (s.isCollapsed || !a.contains(s.anchorNode))) {
      avisarError('Primero selecciona (sombrea) el texto al que quieres dar formato.');
      return;
    }
    document.execCommand('styleWithCSS', false, false);
    if (comando === 'bold' || comando === 'italic' || comando === 'underline') document.execCommand(comando);
    else if (comando === 'lista') document.execCommand('insertUnorderedList');
    else if (comando === 'centrar') document.execCommand('justifyCenter');
    else if (comando === 'izq') document.execCommand('justifyLeft');
    else if (comando === 'limpiar') document.execCommand('insertText', false, s.toString());
    else if (comando === 'fuente') envolver(a, 'rf-', valor);
    else if (comando === 'tam') envolver(a, 'rt-', valor);
    else if (comando === 'color') envolver(a, 'rc-', valor);
    alCambiarSeleccion();
    a.dispatchEvent(new Event('input', { bubbles: true }));
  }
  raiz.addEventListener('mousedown', (e) => { if (e.target.closest('button[data-rico]')) e.preventDefault(); });
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-rico]');
    if (!b) return;
    e.preventDefault();
    aplicar(b.closest('.rico-barra'), b.dataset.rico, b.dataset.v);
  });
  raiz.addEventListener('change', (e) => {
    const lista = e.target.closest('select[data-rico]');
    if (!lista || !lista.value) return;
    aplicar(lista.closest('.rico-barra'), lista.dataset.rico, lista.value);
    lista.value = '';
  });
  // Pegar siempre como texto plano.
  raiz.addEventListener('paste', (e) => {
    const a = e.target.closest?.('[data-rico-area]');
    if (!a) return;
    e.preventDefault();
    let texto = e.clipboardData.getData('text/plain');
    if (a.hasAttribute('data-linea')) texto = texto.replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertText', false, texto);
  });
  return () => document.removeEventListener('selectionchange', alCambiarSeleccion);
}
