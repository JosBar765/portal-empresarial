// Una función por endpoint de /api/admin. Cada una reproduce exactamente la
// semántica de verificación de errores que tenía su call site original en el
// app.js monolítico — algunas lanzan con el mensaje del servidor, otras no
// verifican `res.ok` en absoluto. Esa diferencia se conserva a propósito
// (mismo criterio documentado en public/modules/vales/js/api/valesApi.js).
//
// Dos endpoints (`GET /usuarios` y `GET /roles`) tenían call sites con
// validación DISTINTA entre sí — una pestaña verificaba `res.ok` y lanzaba,
// otras no. Para no uniformizar ese comportamiento, sus funciones devuelven
// `{ res, data }` en vez de decidir ellas mismas: cada call site valida (o
// no) exactamente como hacía antes.

async function enviarConBody(url, method, payload) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

async function enviarSinBody(url, method) {
  const res = await fetch(url, { method });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

// ---- Usuarios ----
export async function listarUsuariosRaw() {
  const res = await fetch('/api/admin/usuarios');
  const data = await res.json();
  return { res, data };
}

export function toggleActivoUsuario(usuarioId, activo) {
  return enviarConBody(`/api/admin/usuarios/${usuarioId}/activo`, 'PATCH', { activo });
}

export async function listarDominiosCorreo() {
  const res = await fetch('/api/admin/usuarios/dominios');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data.dominios;
}

export function guardarDominiosCorreo(dominios) {
  return enviarConBody('/api/admin/usuarios/dominios', 'PUT', { dominios });
}

export function guardarUsuario(usuarioId, payload) {
  return enviarConBody(usuarioId ? `/api/admin/usuarios/${usuarioId}` : '/api/admin/usuarios', usuarioId ? 'PUT' : 'POST', payload);
}

// ---- Roles y permisos ----
export async function listarRolesRaw() {
  const res = await fetch('/api/admin/roles');
  const data = await res.json();
  return { res, data };
}

export function toggleActivoRol(rolId, activo) {
  return enviarConBody(`/api/admin/roles/${rolId}/activo`, 'PATCH', { activo });
}

export function guardarRol(rolId, payload) {
  return enviarConBody(rolId ? `/api/admin/roles/${rolId}` : '/api/admin/roles', rolId ? 'PUT' : 'POST', payload);
}

export async function listarPermisos() {
  const res = await fetch('/api/admin/permisos');
  return res.json();
}

export async function listarPermisosDeRol(rolId) {
  const res = await fetch(`/api/admin/roles/${rolId}/permisos`);
  return res.json();
}

export function actualizarPermisosDeRol(rolId, permisoIds) {
  return enviarConBody(`/api/admin/roles/${rolId}/permisos`, 'PUT', { permisoIds });
}

// ---- Tiendas ----
export async function listarTiendas() {
  const res = await fetch('/api/admin/tiendas');
  return res.json();
}

export async function obtenerOrganizacion() {
  const res = await fetch('/api/admin/organizacion');
  return res.json();
}

export function guardarTienda(tiendaId, payload) {
  return enviarConBody(tiendaId ? `/api/admin/tiendas/${tiendaId}` : '/api/admin/tiendas', tiendaId ? 'PUT' : 'POST', payload);
}

export async function listarPersonalDeTienda(tiendaId) {
  const res = await fetch(`/api/admin/tiendas/${tiendaId}/personal`);
  return res.json();
}

export function agregarPersonalATienda(tiendaId, usuarioId) {
  return enviarConBody(`/api/admin/tiendas/${tiendaId}/personal`, 'POST', { usuarioId: Number(usuarioId) });
}

export function quitarPersonalDeTienda(tiendaId, usuarioId) {
  return enviarSinBody(`/api/admin/tiendas/${tiendaId}/personal/${usuarioId}`, 'DELETE');
}

// ---- Supervisión especial de un asesor ----
export async function obtenerSupervisionAsesor(asesorId) {
  const res = await fetch(`/api/admin/asesores/${asesorId}/supervisores`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la supervisión del asesor. Inténtalo de nuevo.');
  return data;
}

export function guardarSupervisionAsesor(asesorId, supervisorIds) {
  return enviarConBody(`/api/admin/asesores/${asesorId}/supervisores`, 'PUT', { supervisorIds });
}

// ---- Talleres ----
export async function listarTalleres() {
  const res = await fetch('/api/admin/talleres');
  return res.json();
}

export function crearTaller(payload) {
  return enviarConBody('/api/admin/talleres', 'POST', payload);
}

export function toggleActivoTaller(tallerId, activo) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/activo`, 'PATCH', { activo });
}

export async function listarPersonalDeTaller(tallerId) {
  const res = await fetch(`/api/admin/talleres/${tallerId}/personal`);
  return res.json();
}

export function asignarEncargadoTaller(tallerId, usuarioId) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/encargado`, 'POST', { usuarioId: Number(usuarioId) });
}

export function quitarEncargadoTaller(tallerId) {
  return enviarSinBody(`/api/admin/talleres/${tallerId}/encargado`, 'DELETE');
}

export function agregarDisenadorATaller(tallerId, usuarioId) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/disenadores`, 'POST', { usuarioId: Number(usuarioId) });
}

export function quitarDisenadorDeTaller(tallerId, usuarioId) {
  return enviarSinBody(`/api/admin/talleres/${tallerId}/disenadores/${usuarioId}`, 'DELETE');
}

export function actualizarLimiteDiarioTaller(tallerId, limiteDiario) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/limite-diario`, 'PUT', { limiteDiario });
}

export function actualizarHoraMaximaTaller(tallerId, horaMaxima) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/hora-maxima`, 'PUT', { horaMaxima });
}

// Tiendas que atiende un taller de Diseño Local.
export async function listarTiendasDeLocal(tallerId) {
  const res = await fetch(`/api/admin/talleres/${tallerId}/tiendas`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar las tiendas del taller.');
  return data;
}

export function agregarTiendaALocal(tallerId, tiendaId) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/tiendas`, 'POST', { tiendaId: Number(tiendaId) });
}

export function quitarTiendaDeLocal(tallerId, tiendaId) {
  return enviarSinBody(`/api/admin/talleres/${tallerId}/tiendas/${tiendaId}`, 'DELETE');
}

// Propuestas compartidas entre talleres.
export async function listarGruposPropuestasCompartidas() {
  const res = await fetch('/api/admin/talleres/propuestas-compartidas');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar los talleres.');
  return data;
}

export function actualizarComparteDePropuestas(tallerId, comparte) {
  return enviarConBody(`/api/admin/talleres/${tallerId}/comparte-propuestas`, 'PUT', { comparte });
}

// ---- Crear Vale de Arte (PDF) ----
// multipart: sin Content-Type a mano, el navegador pone el boundary.
async function enviarFormData(url, formData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

export async function opcionesValePdf() {
  const res = await fetch('/api/admin/vale-pdf/opciones');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

export async function listarValePdfGenerados() {
  const res = await fetch('/api/admin/vale-pdf');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

export function generarValePdf(formData) {
  return enviarFormData('/api/admin/vale-pdf', formData);
}

// ---- Horarios y feriados ----
async function obtenerJson(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

export function obtenerHorarios() {
  return obtenerJson('/api/admin/horarios');
}

export function guardarHorarios(dias) {
  return enviarConBody('/api/admin/horarios', 'PUT', { dias });
}

export function obtenerParametrosHorario() {
  return obtenerJson('/api/admin/horarios/parametros');
}

export function guardarComparteDisenoLocal(paisId, comparte) {
  return enviarConBody(`/api/admin/horarios/paises/${paisId}/comparte-diseno-local`, 'PUT', { comparte });
}

export function guardarTopeBorradores(maxBorradoresPorUsuario) {
  return enviarConBody('/api/admin/horarios/parametros', 'PUT', { maxBorradoresPorUsuario });
}

export function guardarParametrosHorario(horasVencimientoVale) {
  return enviarConBody('/api/admin/horarios/parametros', 'PUT', { horasVencimientoVale });
}

export function guardarRetencionArchivos(diasRetencionPdfAdjuntos, diasRetencionPropuestas) {
  return enviarConBody('/api/admin/horarios/retencion', 'PUT', { diasRetencionPdfAdjuntos, diasRetencionPropuestas });
}

export function listarPaisesHorarios() {
  return obtenerJson('/api/admin/horarios/paises');
}

export function listarFeriados(paisId) {
  return obtenerJson(`/api/admin/feriados?paisId=${encodeURIComponent(paisId)}`);
}

export function crearFeriado(payload) {
  return enviarConBody('/api/admin/feriados', 'POST', payload);
}

export function actualizarFeriado(feriadoId, payload) {
  return enviarConBody(`/api/admin/feriados/${feriadoId}`, 'PUT', payload);
}

export function eliminarFeriado(feriadoId) {
  return enviarSinBody(`/api/admin/feriados/${feriadoId}`, 'DELETE');
}

// ---- Mantenimiento ----
export async function obtenerMantenimiento() {
  const res = await fetch('/api/admin/mantenimiento');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción. Inténtalo de nuevo.');
  return data;
}

export function actualizarMantenimiento(payload) {
  return enviarConBody('/api/admin/mantenimiento', 'PUT', payload);
}
