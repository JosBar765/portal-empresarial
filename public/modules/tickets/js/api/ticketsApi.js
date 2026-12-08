// public/modules/tickets/js/api/ticketsApi.js
// Un fetch por ruta de /api/tickets. El error conserva el estado y el mensaje del servidor.
const BASE = '/api/tickets';

export async function pedir(url, opciones) {
  let res;
  try {
    res = await fetch(url, opciones);
  } catch (e) {
    const error = new Error('No hay conexión. Revisa tu señal e inténtalo de nuevo.');
    error.sinConexion = true;
    throw error;
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok || datos === null) {
    const error = new Error((datos && datos.error) || 'Algo salió mal. Inténtalo de nuevo en unos minutos.');
    error.status = res.status;
    throw error;
  }
  return datos;
}

const enJson = (metodo, cuerpo) => ({ method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo || {}) });
const consulta = (params) => {
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, v); });
  const texto = q.toString();
  return texto ? `?${texto}` : '';
};

// Un envío con archivos: los campos vacíos no viajan.
export function conArchivos(campos, archivos = []) {
  const f = new FormData();
  Object.entries(campos).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '' && v !== false) f.append(k, String(v)); });
  archivos.forEach(a => f.append('fotos', a, a.name));
  return f;
}

export const claveDeOperacion = () => `tkt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const sessionCheck = () => fetch('/api/auth.php?action=session_check').then(r => r.json());
export const logout = () => fetch('/api/auth.php?action=logout');

export const formulario = () => pedir(`${BASE}/formulario`);
export const personas = (q) => pedir(`${BASE}/personas${consulta({ q })}`);
export const similares = (params) => pedir(`${BASE}/similares${consulta(params)}`);
export const plazo = (params) => pedir(`${BASE}/plazo${consulta(params)}`);
export const resumen = () => pedir(`${BASE}/resumen`);
export const listar = (params) => pedir(`${BASE}${consulta(params)}`);
export const detalle = (id) => pedir(`${BASE}/${id}`);
export const crear = (formData) => pedir(BASE, { method: 'POST', body: formData });

// `ruta` es la acción del servidor (tomar, asignar, visita…). Con FormData viaja como archivos.
export const accion = (id, ruta, cuerpo) => pedir(`${BASE}/${id}/${ruta}`,
  cuerpo instanceof FormData ? { method: 'POST', body: cuerpo } : enJson('POST', cuerpo));

export const agenda = (params) => pedir(`${BASE}/agenda${consulta(params)}`);
export const disponibilidad = (mes) => pedir(`${BASE}/disponibilidad${consulta({ mes })}`);
export const avisos = () => pedir(`${BASE}/avisos`);
export const publicarAviso = (cuerpo) => pedir(`${BASE}/avisos`, enJson('POST', cuerpo));
export const quitarAviso = (id) => pedir(`${BASE}/avisos/${id}`, { method: 'DELETE' });

export const reporte = (params) => pedir(`${BASE}/reporte${consulta(params)}`);
// `formato` es pdf o csv. Se pide con fetch para poder mostrar el error en vez de bajar un archivo roto.
export async function descargarReporte(formato, params) {
  const res = await fetch(`${BASE}/reporte.${formato}${consulta(params)}`);
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'No se pudo generar el archivo.');
  const nombre = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre ? nombre[1] : `reporte-it.${formato}`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export const config = () => pedir(`${BASE}/config`);
export const guardarConfig = (parte, cuerpo) => pedir(`${BASE}/config/${parte}`, enJson('POST', cuerpo));
export const quitarConfig = (parte, id) => pedir(`${BASE}/config/${parte}/${id}`, { method: 'DELETE' });
export const registrarAusencia = (cuerpo) => pedir(`${BASE}/ausencias`, enJson('POST', cuerpo));
export const quitarAusencia = (id) => pedir(`${BASE}/ausencias/${id}`, { method: 'DELETE' });
