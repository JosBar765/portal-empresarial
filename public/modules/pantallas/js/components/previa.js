// public/modules/pantallas/js/components/previa.js
// Vista previa: la misma página de la televisión dentro de un marco, alimentada por mensajes.
import { state } from '../state.js';
import { $ } from '../utils/dom.js';

const MOTIVOS = {
  cumpleanos: 'no hay cumpleañeros en el periodo elegido (revisa la pestaña Cumpleaños).',
  descarga: 'no hay descargas con fecha de hoy en adelante.',
  actividad: 'la fecha de la actividad ya pasó.',
  imagen: 'falta subir la imagen.'
};
const EJEMPLO = { nombre: 'Pantalla de ejemplo', tema: '#C8102E', orientacion: 'horizontal', duracion_def: 12, mostrar_reloj: true };

export function crearPrevia(raiz, { contenido, pantallas, cumpleanos }) {
  const marco = $('.previa-marco', raiz);
  const iframe = $('iframe', marco);
  const lista = $('#pa-previa-pantalla', raiz);
  const nota = $('#pa-previa-nota', raiz);
  let espera;

  const elegida = () => pantallas.find(p => p.id === Number(lista.value)) || EJEMPLO;
  const escalar = () => {
    const vertical = elegida().orientacion === 'vertical';
    marco.classList.toggle('vertical', vertical);
    iframe.width = vertical ? 1080 : 1920;
    iframe.height = vertical ? 1920 : 1080;
    iframe.style.transform = `scale(${marco.clientWidth / iframe.width})`;
  };
  function pintar() {
    if (!document.body.contains(marco)) return;
    escalar();
    const pantalla = elegida();
    const datos = {
      pantalla: { ...pantalla, duracion_def: 6 },
      empresa: state.ajustes.empresa, logo: state.ajustes.logo, categorias: state.ajustes.categorias, grupos: state.ajustes.grupos,
      contenidos: [{ ...contenido, id: 0, activo: true, duracion: 6 }], cumpleanos
    };
    iframe.contentWindow?.postMessage({ tipo: 'previa', datos }, window.location.origin);
    const paginas = window.Plantillas.renderizar(datos.contenidos[0], {
      ahora: new Date(), cumpleanos, categorias: datos.categorias, grupos: datos.grupos, tema: pantalla.tema, vertical: pantalla.orientacion === 'vertical'
    });
    nota.innerHTML = paginas.length
      ? (paginas.length > 1 ? `<p class="ayuda">Esta diapositiva tiene ${paginas.length} páginas; se muestran una tras otra.</p>` : '')
      : `<div class="nota-previa">Con los datos actuales esta diapositiva no aparecería en pantalla: ${MOTIVOS[contenido.tipo] || 'faltan datos.'}</div>`;
  }
  const alMensaje = (e) => { if (e.origin === window.location.origin && e.data?.tipo === 'previa-lista') pintar(); };
  window.addEventListener('message', alMensaje);
  const observador = new ResizeObserver(escalar);
  observador.observe(marco);
  lista.addEventListener('change', pintar);
  const propia = contenido.pantallas.find(id => pantallas.some(p => p.id === id));
  if (propia) lista.value = propia;
  escalar();

  return {
    pintar,
    pintarLuego: () => { clearTimeout(espera); espera = setTimeout(pintar, 350); },
    liberar: () => { window.removeEventListener('message', alMensaje); observador.disconnect(); clearTimeout(espera); }
  };
}
