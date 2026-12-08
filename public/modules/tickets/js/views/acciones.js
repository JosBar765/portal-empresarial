// public/modules/tickets/js/views/acciones.js
// Las hojas de cada acción sobre un ticket. Todas llaman al servidor y avisan al terminar con `listo()`.
import { state } from '../state.js';
import { h } from '../utils/dom.js';
import { cuando } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { abrirHoja } from '../components/modal.js';
import { linea, area, select, opciones, nota } from '../components/campos.js';
import { selectorFotos } from '../components/fotos.js';
import { PRIORIDAD } from '../components/chips.js';
import { calendarioVisita } from './visita.js';
import { firmarEnPantalla } from './firma.js';

const lista = (nombre) => (state.catalogo.listas[nombre] || []).map(l => ({ valor: l.id, texto: l.texto }));

// Una hoja con un botón: valida, envía y avisa.
function hoja({ titulo, subtitulo, contenido, boton, peligro, cancelar = 'Cancelar', ancho, campos = [], enviar, listo }) {
  return abrirHoja({
    titulo, subtitulo, ancho, cancelar,
    contenido: h('div', { class: 'tkt-formulario-hoja' }, contenido),
    acciones: [{
      texto: boton, tipo: peligro ? 'peligro' : 'primario',
      alHacerClic: async () => {
        let mal = false;
        for (const [campo, mensaje] of campos) {
          const falta = !campo.valor();
          campo.error(falta ? mensaje : '');
          mal = mal || falta;
        }
        if (mal) return false;
        const respuesta = await enviar();
        if (respuesta === false) return false;
        listo(respuesta);
        return true;
      }
    }]
  });
}

// Un solo texto obligatorio (motivo, respuesta…).
function conTexto(t, ruta, listo, { titulo, subtitulo, etiqueta, campo = 'texto', boton, peligro, cancelar, placeholder }) {
  const texto = area(etiqueta, { obligatorio: true, max: 500, placeholder });
  hoja({ titulo, subtitulo, boton, peligro, cancelar, contenido: [texto.el], campos: [[texto, 'Escribe una explicación corta.']], enviar: () => api.accion(t.id, ruta, { [campo]: texto.valor() }), listo });
}

export const anular = (t, listo) => conTexto(t, 'anular', listo, { titulo: '¿Anular este ticket?', subtitulo: 'Queda en el historial. No se puede deshacer.', etiqueta: 'Motivo', campo: 'motivo', boton: 'Anular ticket', peligro: true, cancelar: 'No anular' });
export const devolver = (t, listo) => conTexto(t, 'devolver', listo, { titulo: 'Devolver a la bandeja', subtitulo: 'Quedará sin técnico y otro podrá tomarlo.', etiqueta: 'Motivo', campo: 'motivo', boton: 'Devolver' });
export const otraFecha = (t, listo) => conTexto(t, 'otra-fecha', listo, { titulo: 'Pedir otra fecha', subtitulo: 'IT recibirá tu mensaje y propondrá un nuevo horario.', etiqueta: '¿Cuándo puedes?', boton: 'Pedir otra fecha', placeholder: 'Jueves por la tarde' });
export const responder = (t, listo) => conTexto(t, 'responder', listo, { titulo: 'Responder a IT', etiqueta: 'Tu respuesta', boton: 'Enviar respuesta' });
export const sigueFallando = (t, listo) => conTexto(t, 'sigue-fallando', listo, { titulo: 'Sigue fallando', subtitulo: 'El ticket vuelve a IT y el plazo se reanuda.', etiqueta: '¿Qué pasa ahora?', boton: 'Devolver a IT' });
export const reabrir = (t, listo) => conTexto(t, 'reabrir', listo, { titulo: 'Reabrir el ticket', subtitulo: 'El ticket vuelve a IT.', etiqueta: '¿Qué pasa ahora?', boton: 'Reabrir' });
export const rechazar = (t, listo) => conTexto(t, 'rechazar', listo, { titulo: 'Rechazar la compra', subtitulo: 'Quien pidió verá el motivo.', etiqueta: 'Motivo', campo: 'motivo', boton: 'Rechazar compra', peligro: true });

export function aprobar(t, listo) {
  const comentario = area('Comentario (opcional)', { max: 500 });
  hoja({ titulo: '¿Aprobar la compra?', subtitulo: `${t.asunto} · pide ${t.solicitante_nombre}`, boton: 'Aprobar', contenido: [comentario.el], enviar: () => api.accion(t.id, 'aprobar', { comentario: comentario.valor() }), listo });
}

export function confirmar(t, listo) {
  const calificacion = opciones('¿Cómo fue la atención?', [{ valor: 'buena', texto: 'Buena' }, { valor: 'regular', texto: 'Regular' }, { valor: 'mala', texto: 'Mala' }], { valor: 'buena' });
  const comentario = area('Comentario (opcional)', { max: 500 });
  hoja({ titulo: 'Confirmar solución', subtitulo: 'Al confirmar, el ticket queda cerrado.', boton: 'Confirmar y cerrar', contenido: [calificacion.el, comentario.el], enviar: () => api.accion(t.id, 'confirmar', { calificacion: calificacion.valor(), comentario: comentario.valor() }), listo });
}

export function asignar(t, equipo, listo) {
  const tecnico = opciones('Técnico', equipo.filter(e => e.id !== t.tecnico_id).map(e => ({
    valor: e.id,
    texto: `${e.nombre}${e.id === state.user.id ? ' (tú)' : ''}${e.ausente ? ' · ausente' : ''}`,
    detalle: `${e.abiertos} abierto${e.abiertos === 1 ? '' : 's'}${e.visitas_hoy ? ` · ${e.visitas_hoy} visita${e.visitas_hoy === 1 ? '' : 's'} hoy` : ''}`
  })), { obligatorio: true, columna: true });
  const notaInterna = linea('Nota para quien lo recibe', { max: 500, placeholder: 'Opcional' });
  hoja({ titulo: 'Asignar ticket', subtitulo: 'Se muestra cuántos tiene abiertos cada uno.', boton: 'Asignar', contenido: [tecnico.el, notaInterna.el], campos: [[tecnico, 'Elige a quién se lo pasas.']], enviar: () => api.accion(t.id, 'asignar', { tecnicoId: tecnico.valor(), nota: notaInterna.valor() }), listo });
}

export function prioridad(t, nueva, listo) {
  const nivel = opciones('Prioridad', state.catalogo.prioridades.filter(p => p.codigo !== t.prioridad)
    .map(p => ({ valor: p.codigo, texto: p.nombre, detalle: `resolver en ${p.minutos_resolver / 60} h` })), { valor: nueva, obligatorio: true, columna: true });
  const motivo = area('Motivo', { obligatorio: true, max: 500 });
  hoja({ titulo: 'Cambiar prioridad', subtitulo: `Ahora es ${(PRIORIDAD[t.prioridad] || 'sin definir').toLowerCase()}. El plazo se recalcula desde que se reportó.`, boton: 'Cambiar', contenido: [nivel.el, motivo.el], campos: [[nivel, 'Elige la prioridad.'], [motivo, 'Escribe por qué cambia.']], enviar: () => api.accion(t.id, 'prioridad', { prioridad: nivel.valor(), motivo: motivo.valor() }), listo });
}

export function programarVisita(t, listo) {
  const calendario = calendarioVisita({ tecnicoId: t.tecnico_id, ticketId: t.id });
  const mensaje = linea('Mensaje para quien reportó', { max: 500, placeholder: 'Ten el equipo a mano.' });
  hoja({
    titulo: t.estado === 'visita_programada' ? 'Cambiar la visita' : 'Programar visita',
    subtitulo: [t.sede, t.area, t.ubicacion].filter(Boolean).join(' · '),
    boton: 'Programar y avisar', contenido: [calendario.el, mensaje.el],
    enviar: () => {
      if (!calendario.valor()) { calendario.error('Elige el día y la hora.'); return false; }
      return api.accion(t.id, 'visita', { ...calendario.valor(), mensaje: mensaje.valor() });
    },
    listo
  });
}

export function visitaNoHecha(t, listo) {
  const motivo = opciones('¿Por qué?', lista('motivo_sin_visita'), { obligatorio: true, columna: true });
  const detalle = linea('Detalle', { max: 500, placeholder: 'Opcional' });
  hoja({ titulo: 'No se pudo hacer la visita', subtitulo: 'El ticket vuelve a En atención y se avisa a quien reportó.', boton: 'Registrar', contenido: [motivo.el, detalle.el], campos: [[motivo, 'Elige el motivo.']], enviar: () => api.accion(t.id, 'visita-no-hecha', { motivoId: motivo.valor(), detalle: detalle.valor() }), listo });
}

export function espera(t, listo) {
  const motivo = select('¿Qué se espera?', lista('motivo_espera'), { obligatorio: true });
  const mensaje = area('Mensaje para quien reportó', { obligatorio: true, max: 500 });
  const revisar = linea('Revisar el', { tipo: 'date', ayuda: 'Para volver a verlo ese día.' });
  hoja({ titulo: 'Poner en espera', subtitulo: 'El reloj se detiene hasta reanudar.', boton: 'Poner en espera', contenido: [motivo.el, mensaje.el, revisar.el], campos: [[motivo, 'Elige qué se espera.'], [mensaje, 'Escribe un mensaje para quien reportó.']], enviar: () => api.accion(t.id, 'espera', { motivoId: motivo.valor(), mensaje: mensaje.valor(), revisar: revisar.valor() }), listo });
}

export async function duplicado(t, listo) {
  let abiertos;
  try { abiertos = await api.listar({ vista: 'bandeja', pestana: 'abiertos' }); } catch (error) { window.toast?.error('No se pudo cargar la lista', error.message); return; }
  const otros = abiertos.filter(o => o.id !== t.id);
  const principal = select('Ticket principal', otros.map(o => ({ valor: o.correlativo, texto: `${o.correlativo} · ${o.asunto}`, grupo: o.sede_id === t.sede_id ? `En ${t.sede}` : 'Otras sedes' }))
    .sort((a, b) => (a.grupo === 'Otras sedes') - (b.grupo === 'Otras sedes')), { obligatorio: true, vacio: otros.length ? 'Elige el ticket' : 'No hay otro ticket abierto' });
  hoja({ titulo: 'Marcar como duplicado', subtitulo: 'Quien reportó seguirá el ticket principal.', boton: 'Marcar duplicado', contenido: [principal.el], campos: [[principal, 'Elige el ticket principal.']], enviar: () => api.accion(t.id, 'duplicado', { correlativo: principal.valor() }), listo });
}

export function resolver(t, listo) {
  const clave = api.claveDeOperacion();
  const modalidad = opciones('¿Cómo se atendió?', [{ valor: 'remoto', texto: 'Remoto (AnyDesk)' }, { valor: 'presencial', texto: 'Presencial' }, { valor: 'telefono', texto: 'Por teléfono' }], { valor: t.atencion === 'remota' ? 'remoto' : 'presencial', obligatorio: true });
  const solucion = area('¿Qué se hizo?', { obligatorio: true, max: 4000 });
  const causa = select('Causa', lista('causa'), { vacio: 'Sin indicar', ayuda: 'Sirve para el reporte de IT.' });
  const repuestos = linea('Repuestos o materiales', { max: 255, placeholder: 'Opcional' });
  const fotos = selectorFotos({ max: 3, etiqueta: 'Foto de cómo quedó (opcional)' });
  // Solo en una atención presencial hay alguien enfrente para firmar.
  const rotulo = () => (modalidad.valor() === 'presencial' ? 'Resolver y firmar' : 'Resolver');
  const inicial = rotulo();
  const abierta = hoja({
    titulo: 'Resolver ticket', boton: inicial, contenido: [modalidad.el, solucion.el, causa.el, repuestos.el, fotos.el],
    campos: [[modalidad, 'Indica cómo se atendió.'], [solucion, 'Escribe qué se hizo.']],
    enviar: () => api.accion(t.id, 'resolver', api.conArchivos({ modalidad: modalidad.valor(), solucion: solucion.valor(), causaId: causa.valor(), repuestos: repuestos.valor(), idempotencyKey: clave }, fotos.archivos())),
    listo: (respuesta) => {
      listo(respuesta);
      // La firma se abre cuando la hoja anterior ya se cerró; sin firma, se confirma que se avisó.
      if (modalidad.valor() === 'presencial') setTimeout(() => firmarEnPantalla(respuesta.ticket, listo), 0);
      else window.toast?.success('Ticket resuelto', `Se avisó a ${t.solicitante_nombre}.`);
    }
  });
  const enviar = abierta.el.querySelector(`[data-accion="${inicial}"]`);
  modalidad.el.addEventListener('change', () => { enviar.textContent = enviar.dataset.original = rotulo(); });
}

export function contacto(t, propio, listo) {
  const telefono = linea('Teléfono', { obligatorio: true, max: 30, valor: t.telefono, modo: 'tel' });
  const anydesk = linea('AnyDesk', { max: 30, valor: t.anydesk, placeholder: 'Opcional' });
  const ubicacion = linea(propio ? '¿Dónde estás?' : '¿Dónde está?', { max: 160, valor: t.ubicacion });
  hoja({
    titulo: propio ? 'Tus datos de contacto' : 'Datos de contacto', subtitulo: propio ? 'Se recuerdan para tu próximo reporte.' : undefined,
    boton: 'Guardar', contenido: [telefono.el, anydesk.el, ubicacion.el], campos: [[telefono, 'Escribe un teléfono.']],
    enviar: () => api.accion(t.id, 'contacto', { telefono: telefono.valor(), anydesk: anydesk.valor(), ubicacion: ubicacion.valor() }), listo
  });
}

// «Alguien lo tomó antes».
export async function tomar(t, listo) {
  try {
    listo(await api.accion(t.id, 'tomar'));
  } catch (error) {
    if (error.status !== 409) throw error;
    const actual = await api.detalle(t.id).catch(() => null);
    abrirHoja({
      titulo: 'Ya lo tomaron', cancelar: 'Volver a la bandeja',
      contenido: nota(actual && actual.ticket.tecnico ? `${actual.ticket.tecnico} tomó ${t.correlativo}.` : 'El ticket cambió mientras lo veías.', 'atencion'),
      acciones: [{ texto: 'Ver ticket', alHacerClic: async () => { window.location.hash = `#/ticket/${t.id}`; } }]
    });
    listo(null);
  }
}

export const plazoTexto = (t) => (t.vence_resolver ? `Resolver antes de ${cuando(t.vence_resolver)}` : '');
