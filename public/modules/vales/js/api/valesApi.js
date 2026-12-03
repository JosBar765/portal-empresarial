import { ErrorReporte } from './errorReporte.js';

// Una función por endpoint de /api/vales. Cada una reproduce exactamente la
// semántica de verificación de errores que tenía su call site original en el
// app.js monolítico — algunas lanzan con el mensaje del servidor, otras con
// un mensaje fijo, y otras no verifican `res.ok` porque el llamador original
// las envolvía en un try/catch con un valor de respaldo. Esa diferencia se
// conserva a propósito.

// Si el servidor (o un intermediario delante de él, ej. un límite de tamaño
// de subida del hosting) responde con HTML en vez de JSON, `res.json()`
// truena con un mensaje crudo de parseo ("Unexpected token '<', ... is not
// valid JSON") que no le dice nada útil a quien está usando el formulario —
// se homogeniza acá a un mensaje claro, sin cambiar la revisión de `res.ok`
// que ya hace cada función.
async function leerJSON(res) {
  try {
    return await res.json();
  } catch {
    throw new Error(res.ok
      ? 'El servidor respondió en un formato inesperado.'
      : `Error del servidor (${res.status}). Si adjuntaste un archivo, es posible que sea demasiado grande.`);
  }
}

async function enviarPost(url) {
  const res = await fetch(url, { method: 'POST' });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

async function enviarJSON(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

async function enviarFormData(url, formData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

// Venta por orden de venta. El error conserva `codigo` y `numeroActual`: dicen si la OV cambió o ya se resolvió.
async function enviarVenta(url, metodo, numeroOv) {
  const res = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ numeroOv })
  });
  const data = await leerJSON(res);
  if (!res.ok) {
    throw Object.assign(new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.'), { codigo: data.codigo, numeroActual: data.numeroActual });
  }
  return data;
}
export const registrarVenta = (id, numeroOv) => enviarVenta(`/api/vales/${id}/venta`, 'POST', numeroOv);
export const corregirVenta = (id, numeroOv) => enviarVenta(`/api/vales/${id}/venta`, 'PUT', numeroOv);
export const borrarVenta = (id) => enviarVenta(`/api/vales/${id}/venta`, 'DELETE');
export const confirmarVenta = (id, numeroOv) => enviarVenta(`/api/vales/${id}/venta/confirmar`, 'POST', numeroOv);
export const rechazarVenta = (id, numeroOv) => enviarVenta(`/api/vales/${id}/venta/rechazar`, 'POST', numeroOv);

export async function obtenerCatalogos() {
  const res = await fetch('/api/vales/catalogos');
  return leerJSON(res);
}

export async function obtenerBuzon(qs) {
  const res = await fetch(`/api/vales?${qs.toString()}`);
  if (!res.ok) throw new Error('No se pudo cargar el buzón.');
  return leerJSON(res);
}

export async function obtenerMasVales(qs) {
  const res = await fetch(`/api/vales?${qs.toString()}`);
  if (!res.ok) throw new Error('No se pudo cargar más vales.');
  return leerJSON(res);
}

// Capacidad por día del mes visible, para el calendario de "Fecha de
// entrega" — analisis_correcciones_28.md.
export async function obtenerCapacidadEntrega(talleresIds, anio, mes) {
  const qs = new URLSearchParams({ talleres: talleresIds.join(','), anio, mes });
  const res = await fetch(`/api/vales/capacidad-entrega?${qs.toString()}`);
  if (!res.ok) throw new Error('No se pudo cargar la capacidad de los talleres.');
  return leerJSON(res);
}

// Mínima y días no disponibles (feriados, días sin recepción, hora máxima) de la fecha de entrega en un rango.
// `modificacion`: BASICA, MEDIA o AVANZADA para el vale MOD (mínimo en días hábiles; con `urgente`, el siguiente día disponible).
export async function obtenerFechasEntrega(talleresIds, desde, hasta, urgente = false, modificacion = null) {
  const qs = new URLSearchParams({ talleres: talleresIds.join(','), desde, hasta });
  if (urgente) qs.set('urgente', '1');
  if (modificacion) qs.set('modificacion', modificacion);
  const res = await fetch(`/api/vales/fechas-entrega?${qs.toString()}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudieron cargar las fechas de entrega disponibles.');
  return data;
}

// Información por día del calendario desplegable del Buzón: cupo (Supervisor) o cantidad de vales (Diseñador y Encargado).
export async function obtenerCalendarioBuzon(anio, mes) {
  const res = await fetch(`/api/vales/calendario-buzon?anio=${anio}&mes=${mes}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la información del calendario.');
  return data;
}

// Propuesta de un vale con su nota y enlaces: { tipo: 'taller' | 'general' | 'ultima', disenadorId }.
export async function obtenerPropuestaVale(id, { tipo = 'ultima', disenadorId = null } = {}) {
  const qs = new URLSearchParams({ tipo });
  if (disenadorId) qs.set('disenadorId', disenadorId);
  const res = await fetch(`/api/vales/${id}/propuesta?${qs.toString()}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la propuesta.');
  return data;
}

// Reportes de actividad de Reportes 2 (tienda, taller, diseñador, asesor), sus opciones de filtro y su PDF. Todo fallo sale como ErrorReporte.
async function pedirReporte(url, { etapa, ruta }) {
  let res;
  try { res = await fetch(url); } catch (error) { throw ErrorReporte.deRed(error, { etapa, reporte: ruta }); }
  return res;
}

async function jsonDeReporte(res, ruta, etapa) {
  if (res.ok) {
    try { return await res.json(); } catch { throw new ErrorReporte('', { status: res.status, codigo: 'REPORTE_RESPUESTA', etapa, reporte: ruta }); }
  }
  throw ErrorReporte.deRespuesta(res, await res.json().catch(() => null), { etapa, reporte: ruta });
}

export async function obtenerReporteActividad(ruta, qs) {
  const res = await pedirReporte(`/api/vales/reportes/${ruta}?${qs.toString()}`, { etapa: 'generar', ruta });
  return jsonDeReporte(res, ruta, 'generar');
}

// Opciones de los filtros del reporte (sin escanear vales): mismo formato { alcance, filtros } que trae el reporte completo.
export async function obtenerOpcionesReporte(ruta) {
  const res = await pedirReporte(`/api/vales/reportes/${ruta}/opciones`, { etapa: 'opciones', ruta });
  return jsonDeReporte(res, ruta, 'opciones');
}

export async function descargarReporteActividadPdf(ruta, qs) {
  const res = await pedirReporte(`/api/vales/reportes/${ruta}/pdf?${qs.toString()}`, { etapa: 'pdf', ruta });
  if (!res.ok) throw ErrorReporte.deRespuesta(res, await res.json().catch(() => null), { etapa: 'pdf', reporte: ruta });
  const disposicion = res.headers.get('Content-Disposition') || '';
  const nombre = (/filename="([^"]+)"/.exec(disposicion) || [])[1] || `reporte-${ruta}.pdf`;
  return { blob: await res.blob(), nombre };
}

// Metas de los reportes 5 y 6 (cumplimiento) y del 5 (efectividad).
async function pedirConfiguracionReportes(opciones) {
  let res;
  try { res = await fetch('/api/vales/reportes/configuracion', opciones); } catch { throw new Error('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'); }
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}
export const obtenerConfiguracionReportes = () => pedirConfiguracionReportes();
export const guardarConfiguracionReportes = ({ metaCumplimiento, metaEfectividad }) => pedirConfiguracionReportes({
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ metaCumplimiento, metaEfectividad })
});

export async function obtenerDisenadoresAsignables() {
  const res = await fetch('/api/vales/disenadores');
  return leerJSON(res);
}

export async function crearVale(formData) {
  const res = await fetch('/api/vales', { method: 'POST', body: formData });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo crear el vale de arte.');
  return data;
}

export function asignarDisenador(valeId, disenadorId) {
  return enviarJSON(`/api/vales/${valeId}/asignar`, { disenadorId });
}

export async function obtenerDetalleVale(valeId) {
  const res = await fetch(`/api/vales/${valeId}`);
  return leerJSON(res);
}

export function marcarPropuestaOtroVisto(valeId, tallerId) {
  return enviarPost(`/api/vales/${valeId}/propuestas-otros/${tallerId}/visto`);
}

export function revisarPropuesta(valeId, payload) {
  return enviarJSON(`/api/vales/${valeId}/revisar`, payload);
}

export function comenzarVale(valeId) {
  return enviarPost(`/api/vales/${valeId}/comenzar`);
}

export function entregarPropuesta(valeId, formData) {
  return enviarFormData(`/api/vales/${valeId}/entregar`, formData);
}

export function cancelarProceso(valeId) {
  return enviarPost(`/api/vales/${valeId}/cancelar-proceso`);
}

export function pausarVale(valeId) {
  return enviarPost(`/api/vales/${valeId}/pausar`);
}

export function reanudarVale(valeId) {
  return enviarPost(`/api/vales/${valeId}/reanudar`);
}

export function aprobarGeneral(valeId, formData) {
  return enviarFormData(`/api/vales/${valeId}/aprobar-general`, formData);
}

export function confirmarRecibido(valeId) {
  return enviarPost(`/api/vales/${valeId}/confirmar`);
}

export function solicitarModificacion(valeId, formData) {
  return enviarFormData(`/api/vales/${valeId}/solicitar-modificacion`, formData);
}

export function autorizarCreacion(valeId) {
  return enviarPost(`/api/vales/${valeId}/autorizar-creacion`);
}

export function rechazarCreacion(valeId, motivo) {
  return enviarJSON(`/api/vales/${valeId}/rechazar-creacion`, { motivo });
}

export function reenviarVale(valeId) {
  return enviarPost(`/api/vales/${valeId}/reenviar`);
}

export function marcarValeVisto(valeId) {
  return enviarPost(`/api/vales/${valeId}/visto`);
}

export function darDeBajaVale(valeId) {
  return enviarPost(`/api/vales/${valeId}/dar-de-baja`);
}

export function darDeBajaTallerVale(valeId, tallerId) {
  return enviarPost(`/api/vales/${valeId}/talleres/${tallerId}/baja`);
}

export function verificarAdjuntos(valeId) {
  return enviarJSON(`/api/vales/${valeId}/verificar-adjuntos`, {});
}

export function rechazarAdjuntos(valeId, tallerId, mensaje) {
  return enviarJSON(`/api/vales/${valeId}/rechazar-adjuntos`, { tallerId, mensaje });
}

export async function obtenerConversacion(valeId, tallerId, lado) {
  const res = await fetch(`/api/vales/${valeId}/mensajes?tallerId=${encodeURIComponent(tallerId)}${lado ? `&lado=${encodeURIComponent(lado)}` : ''}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la conversación.');
  return data;
}

export function enviarMensajeRechazo(valeId, tallerId, mensaje, lado) {
  return enviarJSON(`/api/vales/${valeId}/mensajes`, { tallerId, mensaje, ...(lado ? { lado } : {}) });
}

export function responderAdjuntos(valeId, tallerId, mensaje) {
  return enviarJSON(`/api/vales/${valeId}/responder-adjuntos`, { tallerId, mensaje });
}

export function corregirVale(valeId, formData) {
  return enviarFormData(`/api/vales/${valeId}/corregir`, formData);
}

// Rechazo de propuesta: el asesor dueño lo pide y conversa con cada taller, que acepta o rechaza.
export function solicitarRechazoPropuesta(valeId, talleres, mensaje) {
  return enviarJSON(`/api/vales/${valeId}/rechazos-propuesta`, { talleres, mensaje });
}

export async function listarRechazosPropuesta(valeId) {
  const res = await fetch(`/api/vales/${valeId}/rechazos-propuesta`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudieron cargar los rechazos de propuesta.');
  return data;
}

export async function obtenerConversacionRechazoPropuesta(valeId, rechazoId, lado) {
  const res = await fetch(`/api/vales/${valeId}/rechazos-propuesta/${rechazoId}/mensajes${lado ? `?lado=${encodeURIComponent(lado)}` : ''}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la conversación.');
  return data;
}

export function enviarMensajeRechazoPropuesta(valeId, rechazoId, mensaje, lado) {
  return enviarJSON(`/api/vales/${valeId}/rechazos-propuesta/${rechazoId}/mensajes`, { mensaje, ...(lado ? { lado } : {}) });
}

export function aceptarRechazoPropuesta(valeId, rechazoId, mensaje) {
  return enviarJSON(`/api/vales/${valeId}/rechazos-propuesta/${rechazoId}/aceptar`, { mensaje });
}

export function rechazarRechazoPropuesta(valeId, rechazoId, mensaje) {
  return enviarJSON(`/api/vales/${valeId}/rechazos-propuesta/${rechazoId}/rechazar`, { mensaje });
}

export function cancelarRechazoPropuesta(valeId, rechazoId) {
  return enviarPost(`/api/vales/${valeId}/rechazos-propuesta/${rechazoId}/cancelar`);
}

export function aprobarModificacion(valeId) {
  return enviarPost(`/api/vales/${valeId}/aprobar-modificacion`);
}

export function rechazarModificacion(valeId, motivo) {
  return enviarJSON(`/api/vales/${valeId}/rechazar-modificacion`, { motivo });
}

// Borradores de vale: privados de quien los crea (permiso vales.crear).
export async function listarBorradores() {
  const res = await fetch('/api/vales/borradores');
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudieron cargar los borradores.');
  return data;
}

// Al abrir la lista: los borradores por vencimiento dejan de ser «nuevos» (la insignia vuelve a cero).
export async function marcarBorradoresVistos() {
  const res = await fetch('/api/vales/borradores/vistos', { method: 'POST' });
  if (!res.ok) throw new Error('No se pudieron marcar los borradores como vistos.');
}

export async function obtenerBorrador(borradorId) {
  const res = await fetch(`/api/vales/borradores/${borradorId}`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo abrir el borrador.');
  return data;
}

export async function guardarBorrador(formData) {
  const res = await fetch('/api/vales/borradores', { method: 'POST', body: formData });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo guardar el borrador.');
  return data;
}

export async function actualizarBorrador(borradorId, formData) {
  const res = await fetch(`/api/vales/borradores/${borradorId}`, { method: 'PUT', body: formData });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo guardar el borrador.');
  return data;
}

export async function eliminarBorrador(borradorId) {
  const res = await fetch(`/api/vales/borradores/${borradorId}`, { method: 'DELETE' });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo eliminar el borrador.');
  return data;
}

export async function obtenerCargaTrabajo() {
  const res = await fetch('/api/vales/carga-trabajo');
  return leerJSON(res);
}

export async function obtenerAsignacionesDisenador(disenadorId) {
  const res = await fetch(`/api/vales/carga-trabajo/${disenadorId}`);
  return leerJSON(res);
}

// Integración con Proyectos: los datos del cliente llegan por la API con la sesión del asesor (nunca por la dirección) y,
// al crear el vale, se avisa para ligarlo a su empresa. El backend de Vales no depende de esto.
export async function obtenerPrefillProyectos(participacionId) {
  const res = await fetch(`/api/proyectos/participaciones/${encodeURIComponent(participacionId)}/prefill-vale`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudieron traer los datos de Proyectos.');
  return data;
}

export async function obtenerPrefillRecompra(clienteId) {
  const res = await fetch(`/api/proyectos/clientes-ganados/${encodeURIComponent(clienteId)}/prefill-vale`);
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudieron traer los datos de Proyectos.');
  return data;
}

export async function vincularValeProyectos(participacionId, valeId) {
  const res = await fetch(`/api/proyectos/participaciones/${encodeURIComponent(participacionId)}/vincular-vale`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valeId })
  });
  const data = await leerJSON(res);
  if (!res.ok) throw new Error(data.error || 'No se pudo ligar el vale a la empresa.');
  return data;
}
