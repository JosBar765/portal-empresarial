// public/modules/tickets/js/views/firma.js
// La conformidad de quien recibe: firma con el dedo o el mouse, o la hoja impresa que luego se sube.
import { h } from '../utils/dom.js';
import * as api from '../api/ticketsApi.js';
import { abrirHoja } from '../components/modal.js';
import { linea, validar } from '../components/campos.js';
import { reducirImagen } from '../utils/imagen.js';

const enCelular = () => window.matchMedia('(max-width: 640px)').matches;
export const rutaOrden = (t) => `/api/tickets/${t.id}/orden`;
export const abrirOrden = (t) => window.open(rutaOrden(t), '_blank', 'noopener');

export const enlaceOrden = (t, texto = 'Ver orden de soporte (PDF)') => h('a', { class: 'btn btn--ghost tkt-ver-orden', href: rutaOrden(t), target: '_blank', rel: 'noopener', text: texto });

// En el celular se comparte el PDF (WhatsApp, imprimir…); donde no se puede, se abre.
export async function compartirOrden(t) {
  if (!navigator.canShare) { abrirOrden(t); return; }
  try {
    const res = await fetch(rutaOrden(t));
    if (!res.ok) throw new Error('No se pudo preparar la orden.');
    const archivo = new File([await res.blob()], `${t.correlativo}.pdf`, { type: 'application/pdf' });
    if (!navigator.canShare({ files: [archivo] })) { window.location.assign(rutaOrden(t)); return; }
    await navigator.share({ files: [archivo], title: `Orden de soporte ${t.correlativo}` });
  } catch (error) {
    if (error.name !== 'AbortError') window.toast?.error('No se pudo compartir', error.message);
  }
}

// Los trazos se guardan como puntos: se redibujan si cambia el tamaño y se exportan recortados.
function lienzo() {
  const trazos = [];
  let actual = null;
  const canvas = h('canvas', { class: 'tkt-firma-lienzo', role: 'img', 'aria-label': 'Área para firmar. Sin mouse ni pantalla táctil, usa «Firmará en papel».' });
  const marco = h('div', { class: 'tkt-firma' }, canvas, h('span', { class: 'tkt-firma-guia', 'aria-hidden': 'true', text: 'Firma aquí' }));

  const pintar = (ctx, lista, dx = 0, dy = 0) => {
    ctx.lineWidth = 2.5;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    for (const puntos of lista) {
      ctx.beginPath();
      ctx.moveTo(puntos[0][0] - dx, puntos[0][1] - dy);
      for (const [x, y] of puntos.slice(1)) ctx.lineTo(x - dx, y - dy);
      ctx.stroke();
    }
  };
  const redibujar = () => {
    const escala = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width) return;
    canvas.width = Math.round(width * escala);
    canvas.height = Math.round(height * escala);
    const ctx = canvas.getContext('2d');
    ctx.scale(escala, escala);
    pintar(ctx, trazos);
    marco.classList.toggle('tkt-firma--usada', trazos.length > 0);
  };
  const punto = (e) => {
    const caja = canvas.getBoundingClientRect();
    return [e.clientX - caja.left, e.clientY - caja.top];
  };
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const p = punto(e);
    actual = [p, [p[0] + 0.5, p[1] + 0.5]];
    trazos.push(actual);
    redibujar();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!actual) return;
    actual.push(punto(e));
    const ctx = canvas.getContext('2d');
    pintar(ctx, [actual.slice(-2)]);
  });
  ['pointerup', 'pointercancel'].forEach(ev => canvas.addEventListener(ev, () => { actual = null; }));
  new ResizeObserver(redibujar).observe(canvas);

  return {
    el: marco,
    // Un toque suelto no es una firma.
    hayFirma: () => trazos.reduce((n, t) => n + t.length, 0) > 8,
    borrar: () => { trazos.length = 0; actual = null; redibujar(); },
    imagen: () => new Promise((resolver) => {
      const puntos = trazos.flat();
      const x = puntos.map(p => p[0]);
      const y = puntos.map(p => p[1]);
      const [minX, minY] = [Math.min(...x) - 6, Math.min(...y) - 6];
      const salida = document.createElement('canvas');
      salida.width = Math.round((Math.max(...x) - minX + 6) * 2);
      salida.height = Math.round((Math.max(...y) - minY + 6) * 2);
      const ctx = salida.getContext('2d');
      ctx.scale(2, 2);
      pintar(ctx, trazos, minX, minY);
      salida.toBlob(blob => resolver(new File([blob], 'firma.png', { type: 'image/png' })), 'image/png');
    })
  };
}

export function firmarEnPantalla(t, listo) {
  const clave = api.claveDeOperacion();
  const nombre = linea('Nombre de quien firma', { obligatorio: true, max: 150, valor: t.solicitante_nombre });
  const firma = lienzo();
  const falta = h('p', { class: 'tkt-campo-error', role: 'alert', hidden: true, text: 'Falta la firma.' });
  firma.el.addEventListener('pointerdown', () => { falta.hidden = true; });
  const hoja = abrirHoja({
    titulo: 'Firma de conformidad',
    subtitulo: enCelular() ? `${t.correlativo} · ${t.solucion || t.asunto}` : 'Entrega el equipo a quien recibe.',
    cancelar: null,
    contenido: h('div', { class: 'tkt-formulario-hoja' }, nombre.el, firma.el, falta),
    acciones: [
      { texto: 'Borrar', tipo: 'secundario', alHacerClic: async () => { firma.borrar(); return false; } },
      { texto: 'Firmará en papel', tipo: 'secundario', alHacerClic: () => {
        abrirOrden(t);
        window.toast?.success('Imprime la orden', 'Cuando la firmen, súbela desde «Más» → «Subir hoja firmada».');
        return true;
      } },
      { texto: enCelular() ? 'Guardar y cerrar' : 'Guardar firma y cerrar', alHacerClic: async () => {
        const bien = validar([[nombre, 'Escribe el nombre de quien firma.']]);
        falta.hidden = firma.hayFirma();
        if (!bien || !firma.hayFirma()) return false;
        listo(await api.accion(t.id, 'firma', api.conArchivos({ medio: 'pantalla', nombre: nombre.valor(), idempotencyKey: clave }, [await firma.imagen()])));
        window.toast?.success('Ticket cerrado', 'La firma quedó guardada en la orden.');
        return true;
      } }
    ]
  });
  hoja.el.classList.add('tkt-hoja--firma');
}

export function subirHoja(t, listo) {
  const clave = api.claveDeOperacion();
  const nombre = linea('Nombre de quien firmó', { obligatorio: true, max: 150, valor: t.solicitante_nombre });
  const archivo = linea('Foto o PDF de la hoja firmada', { tipo: 'file', obligatorio: true });
  archivo.control.accept = 'image/jpeg,image/png,image/webp,application/pdf';
  abrirHoja({
    titulo: 'Subir hoja firmada', subtitulo: 'Al guardarla, el ticket queda cerrado.',
    contenido: h('div', { class: 'tkt-formulario-hoja' }, nombre.el, archivo.el),
    acciones: [{ texto: 'Guardar y cerrar', alHacerClic: async () => {
      const elegido = archivo.control.files[0];
      if (!validar([[nombre, 'Escribe quién firmó.'], [archivo, 'Elige la foto o el PDF de la hoja.', Boolean(elegido)]])) return false;
      listo(await api.accion(t.id, 'firma', api.conArchivos({ medio: 'papel', nombre: nombre.valor(), idempotencyKey: clave }, [await reducirImagen(elegido)])));
      window.toast?.success('Ticket cerrado', 'La hoja firmada quedó en el ticket.');
      return true;
    } }]
  });
}
