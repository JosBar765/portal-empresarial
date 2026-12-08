// public/modules/tickets/js/components/campos.js
// Campos de formulario: cada uno entrega `el`, `valor()` y `error(texto)`.
import { h, icono } from '../utils/dom.js';

let n = 0;

function envolver(etiqueta, control, { obligatorio = false, ayuda } = {}) {
  const id = control.id || (control.id = `tkt-c${++n}`);
  const rotulo = h('label', { for: id, text: `${etiqueta}${obligatorio ? ' *' : ''}` });
  const mensaje = h('p', { class: 'tkt-campo-error', id: `${id}-error`, hidden: true });
  const el = h('div', { class: 'tkt-campo' }, rotulo, control, ayuda ? h('p', { class: 'tkt-tenue', text: ayuda }) : null, mensaje);
  const campo = {
    el,
    control,
    valor: () => control.value.trim(),
    poner: (v) => { control.value = v === null || v === undefined ? '' : String(v); },
    rotulo: (texto, req = obligatorio) => { rotulo.textContent = `${texto}${req ? ' *' : ''}`; },
    error(texto) {
      el.classList.toggle('tkt-campo--error', Boolean(texto));
      mensaje.hidden = !texto;
      mensaje.textContent = texto || '';
      control.setAttribute('aria-invalid', String(Boolean(texto)));
      if (texto) control.setAttribute('aria-describedby', mensaje.id); else control.removeAttribute('aria-describedby');
    }
  };
  // Al corregir el campo, su mensaje se quita sin esperar a otro envío.
  const corregido = () => { if (el.classList.contains('tkt-campo--error') && campo.valor()) campo.error(''); };
  control.addEventListener('input', corregido);
  control.addEventListener('change', corregido);
  return campo;
}

export function linea(etiqueta, { tipo = 'text', max, placeholder = '', valor = '', modo, ...resto } = {}) {
  const input = h('input', { type: tipo, maxlength: max, placeholder, autocomplete: 'off', inputmode: modo });
  input.value = valor || '';
  return envolver(etiqueta, input, resto);
}

export function area(etiqueta, { filas = 3, max, placeholder = '', valor = '', ...resto } = {}) {
  const control = h('textarea', { rows: filas, maxlength: max, placeholder });
  control.value = valor || '';
  return envolver(etiqueta, control, resto);
}

const opcion = (o) => h('option', { value: String(o.valor), text: o.texto });

// `opciones`: [{ valor, texto, grupo? }]
export function select(etiqueta, opciones, { vacio = 'Elige una opción', valor = '', ...resto } = {}) {
  const control = h('select', {});
  const campo = envolver(etiqueta, control, resto);
  campo.opciones = (lista, elegido = '') => {
    const grupos = [...new Set(lista.filter(o => o.grupo).map(o => o.grupo))];
    control.replaceChildren(...[
      vacio === null ? null : h('option', { value: '', text: vacio }),
      ...lista.filter(o => !o.grupo).map(opcion),
      ...grupos.map(g => h('optgroup', { label: g }, lista.filter(o => o.grupo === g).map(opcion)))
    ].filter(Boolean));
    campo.poner(elegido);
    if (control.selectedIndex < 0) control.selectedIndex = 0;
  };
  campo.opciones(opciones, valor);
  return campo;
}

// Botones de opción en tarjeta. `opciones`: [{ valor, texto, detalle? }]
export function opciones(etiqueta, lista, { valor = '', obligatorio = false, columna = false, alCambiar } = {}) {
  const nombre = `tkt-r${++n}`;
  const entradas = lista.map(o => h('input', { type: 'radio', name: nombre, value: String(o.valor), checked: String(o.valor) === String(valor) }));
  const mensaje = h('p', { class: 'tkt-campo-error', hidden: true });
  const el = h('fieldset', { class: 'tkt-campo' },
    h('legend', { text: `${etiqueta}${obligatorio ? ' *' : ''}` }),
    h('div', { class: `tkt-opciones${columna ? ' tkt-opciones--columna' : ''}` }, lista.map((o, i) => h('label', { class: 'tkt-opcion' }, entradas[i],
      h('span', { class: 'tkt-opcion-cuerpo' }, h('strong', { text: o.texto }), o.detalle ? h('small', { text: o.detalle }) : null)))),
    mensaje);
  if (alCambiar) el.addEventListener('change', alCambiar);
  const error = (texto) => { el.classList.toggle('tkt-campo--error', Boolean(texto)); mensaje.hidden = !texto; mensaje.textContent = texto || ''; };
  el.addEventListener('change', () => error(''));
  return {
    el,
    valor: () => (entradas.find(e => e.checked) || {}).value || '',
    error
  };
}

export function casilla(texto, marcada = false) {
  const input = h('input', { type: 'checkbox', checked: marcada });
  return { el: h('label', { class: 'tkt-casilla' }, input, h('span', { text: texto })), control: input, valor: () => input.checked };
}

export const nota = (texto, tipo = 'info') => h('div', { class: `tkt-aviso tkt-aviso--${tipo}` },
  icono(tipo === 'peligro' || tipo === 'atencion' ? 'warning-outline' : 'information-circle-outline'), h('span', { text: texto }));

// Marca los campos vacíos y devuelve si todo está bien. `reglas`: [[campo, mensaje, condicion?]]
export function validar(reglas) {
  let primero = null;
  for (const [campo, mensaje, condicion] of reglas) {
    const mal = condicion === undefined ? !campo.valor() : !condicion;
    campo.error(mal ? mensaje : '');
    if (mal && !primero) primero = campo;
  }
  if (primero) (primero.control || primero.el.querySelector('input')).focus();
  return !primero;
}
