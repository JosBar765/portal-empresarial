// Interacciones de las gráficas de los reportes 5 y 6: texto emergente, leyenda que oculta series y «Limpiar filtros».
// Todo se engancha dentro de `raiz` (.rger): el contenedor donde se pinta es temporal.
import { razon } from './gerenciaFormato.js';

const MARGEN_SUPERIOR = 72; // alto del encabezado fijo: si no cabe arriba, sale debajo

function conectarEmergentes(raiz) {
  const emergente = document.createElement('div');
  emergente.className = 'rger-tip';
  emergente.setAttribute('role', 'tooltip');
  emergente.hidden = true;
  raiz.appendChild(emergente);
  let actual = null;

  const ocultar = () => { emergente.hidden = true; actual = null; };
  const mostrar = (grupo) => {
    emergente.replaceChildren(...grupo.dataset.tip.split('\n').map((texto, i) => {
      const linea = document.createElement(i ? 'span' : 'strong');
      linea.textContent = texto;
      return linea;
    }));
    actual = grupo;
    emergente.style.left = '0px'; // medir sin que el borde derecho lo comprima
    emergente.hidden = false;
    const base = raiz.getBoundingClientRect();
    const caja = grupo.getBoundingClientRect();
    const centrado = caja.left - base.left + (caja.width - emergente.offsetWidth) / 2;
    const arriba = caja.top - emergente.offsetHeight - 6;
    emergente.style.left = `${Math.max(0, Math.min(centrado, base.width - emergente.offsetWidth))}px`;
    emergente.style.top = `${(arriba >= MARGEN_SUPERIOR ? arriba : caja.bottom + 6) - base.top}px`;
  };
  const alApuntar = (e) => {
    const grupo = e.target.closest('[data-tip]');
    if (grupo) mostrar(grupo); else ocultar();
  };

  raiz.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') alApuntar(e); });
  raiz.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ocultar(); });
  raiz.addEventListener('click', alApuntar);
  raiz.addEventListener('focusin', alApuntar);
  raiz.addEventListener('focusout', ocultar);
  raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape') ocultar(); });
  // Enfocar con teclado puede desplazar la gráfica: se recoloca en vez de esconderse.
  raiz.addEventListener('scroll', () => { if (actual && actual === document.activeElement) mostrar(actual); else ocultar(); }, true);
}

function conectarLeyendas(raiz) {
  raiz.addEventListener('click', (e) => {
    const boton = e.target.closest('button[data-serie]');
    if (!boton) return;
    const grafica = boton.closest('.rger-graf');
    const ver = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', String(ver));
    grafica.querySelectorAll(`[data-parte="${boton.dataset.serie}"]`).forEach(el => el.classList.toggle('rger-oculta', !ver));
    // La columna apilada se encoge a lo visible, en la misma escala.
    grafica.querySelectorAll('.rger-pila[data-max]').forEach((pila) => {
      const visible = [...pila.children].filter(t => !t.classList.contains('rger-oculta')).reduce((suma, t) => suma + Number(t.dataset.valor), 0);
      pila.style.setProperty('--razon', razon(visible, Number(pila.dataset.max)));
    });
  });
}

export function conectarInteracciones(raiz, { limpiar }) {
  conectarEmergentes(raiz);
  conectarLeyendas(raiz);
  // Limpiar repinta el reporte: el foco pasa al botón nuevo.
  raiz.querySelector('[data-limpiar]')?.addEventListener('click', () => {
    limpiar();
    if (!raiz.isConnected) document.querySelector('.rger [data-limpiar]')?.focus({ preventScroll: true });
  });
}
