// public/modules/pantallas/js/api/pantallasApi.js
// Un fetch por ruta de /api/pantallas; el error trae el mensaje del servidor.
const BASE = '/api/pantallas';

async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const opciones = { method: metodo, headers: {} };
  if (cuerpo instanceof FormData) opciones.body = cuerpo;
  else if (cuerpo !== undefined) { opciones.headers['Content-Type'] = 'application/json'; opciones.body = JSON.stringify(cuerpo); }
  let res;
  try {
    res = await fetch(BASE + ruta, opciones);
  } catch (e) {
    throw new Error('No hay conexión. Revisa tu señal e inténtalo de nuevo.');
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok || datos === null) {
    const error = new Error((datos && datos.error) || 'Algo salió mal. Inténtalo de nuevo en unos minutos.');
    error.status = res.status;
    throw error;
  }
  return datos;
}

export const sessionCheck = () => fetch('/api/auth.php?action=session_check').then(r => r.json());
export const logout = () => fetch('/api/auth.php?action=logout');

export const obtenerContexto = () => pedir('/contexto');
export const listarPantallas = () => pedir('/pantallas');
export const listarCumpleanos = () => pedir('/cumpleanos');
export const guardarCumpleanos = (id, cuerpo) => pedir(id ? `/cumpleanos/${id}` : '/cumpleanos', { metodo: id ? 'PUT' : 'POST', cuerpo });
export const importarCumpleanos = (filas, reemplazar) => pedir('/cumpleanos/importar', { metodo: 'POST', cuerpo: { filas, reemplazar } });
export const eliminarCumpleanos = (id) => pedir(`/cumpleanos/${id}`, { metodo: 'DELETE' });
export const guardarPantalla = (id, cuerpo) => pedir(id ? `/pantallas/${id}` : '/pantallas', { metodo: id ? 'PUT' : 'POST', cuerpo });
export const cambiarClave = (id) => pedir(`/pantallas/${id}/clave`, { metodo: 'POST', cuerpo: {} });
export const eliminarPantalla = (id) => pedir(`/pantallas/${id}`, { metodo: 'DELETE' });
export const listarAccesos = () => pedir('/accesos');
export const guardarAcceso = (id, cuerpo) => pedir(`/accesos/${id}`, { metodo: 'PUT', cuerpo });
export const guardarAjustes = (cuerpo) => pedir('/ajustes', { metodo: 'PUT', cuerpo });
export const listarContenidos = () => pedir('/contenidos');
export const obtenerContenido = (id) => pedir(`/contenidos/${id}`);
export const guardarContenido = (id, cuerpo) => pedir(id ? `/contenidos/${id}` : '/contenidos', { metodo: id ? 'PUT' : 'POST', cuerpo });
export const activarContenido = (id, activo) => pedir(`/contenidos/${id}`, { metodo: 'PATCH', cuerpo: { activo } });
export const duplicarContenido = (id) => pedir(`/contenidos/${id}/duplicar`, { metodo: 'POST', cuerpo: {} });
export const moverContenido = (id, direccion) => pedir(`/contenidos/${id}/mover`, { metodo: 'POST', cuerpo: { direccion } });
export const eliminarContenido = (id) => pedir(`/contenidos/${id}`, { metodo: 'DELETE' });

export async function subirImagen(archivo) {
  if (archivo.size > 10 * 1024 * 1024) throw new Error('La imagen pesa más de 10 MB. Redúcela y vuelve a subirla.');
  const formulario = new FormData();
  formulario.append('archivo', archivo);
  return (await pedir('/subir', { metodo: 'POST', cuerpo: formulario })).url;
}
