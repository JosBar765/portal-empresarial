# Módulo Pantallas (`pantallas`)

Señalización digital para las televisiones de la planta: anuncios, cumpleaños, actividades, descarga de material, limpieza, métricas, ranking, órdenes importantes e imágenes.

> **Estado:** en construcción en la rama `module/pantallas`. Avance en `odd/tasks/modulo-pantallas.md`.
> **Origen:** sistema «Pantallas de Planta» entregado por gerencia (Express y SQLite). Se conservan todas sus funciones.

## Reglas

- **Diseño:** el panel usa el diseño del portal; lo que se ve en la televisión (lienzo y 9 plantillas) queda idéntico al original.
- **Televisión:** no pide sesión; su dirección lleva una clave imposible de adivinar que se puede regenerar. Es de solo lectura.
- **Permisos:** `pantallas.ver` (consultar), `pantallas.editar` (contenidos y cinta de sus pantallas), `pantallas.administrar` (pantallas, ajustes, accesos y todos los contenidos). La migración solo los asigna al Administrador. No hay rol propio.
- **Por persona:** las pantallas asignadas y el permiso de cumpleaños se guardan en el módulo. Sin registro: ninguna pantalla y cumpleaños en solo lectura.
- **Imágenes:** hasta 10 MB (JPG, PNG, WEBP o GIF), en un bucket propio; en la base solo la URL.
- **Eliminar:** un contenido se apaga antes de eliminarlo. Pantallas y cumpleaños se eliminan con confirmación.
- **Archivos:** se borran solo cuando ya nada los usa, y solo en producción.
- **Consultar:** con solo `pantallas.ver` no se cambia nada, ni los cumpleaños.
- **Contenidos:** ve los de sus pantallas, los de «todas» (si tiene alguna) y sus borradores sin pantalla; cambia solo si todas las pantallas del contenido son suyas. Solo el administrador publica en «todas».
- **Cinta:** quien edita cambia la cinta de sus pantallas; el resto de la pantalla, el administrador.
- **Cumpleaños:** `agregar` solo añade; `completo` además cambia, borra y reemplaza la lista al importar.
- **Avisos:** el módulo no envía notificaciones.

## API del panel (`/api/pantallas`)

| Ruta | Para qué |
|---|---|
| `GET /contexto` | Quién entra y los ajustes |
| `PUT /ajustes`, `GET /accesos`, `PUT /accesos/:id` | Administración |
| `/pantallas`, `POST /pantallas/:id/clave` | Pantallas y nueva clave de televisión |
| `/contenidos`, `/:id/duplicar`, `/:id/mover` | Contenidos (`PATCH` enciende o apaga) |
| `/cumpleanos`, `POST /cumpleanos/importar` | Cumpleaños |
| `POST /subir` (campo `archivo`) | Imagen al bucket |

## Configuración

- Variable obligatoria `SUPABASE_STORAGE_BUCKET_PANTALLAS`: bucket **público**, distinto en cada entorno. Sin ella el servidor no inicia.

## Verificación

- Reglas: `node --test scripts/pantallas/reglas.test.js`.
- API sobre una base desechable: `scripts/pantallas/verificar-api.js` (instrucciones en su cabecera).

## Dónde vive

| Qué | Dónde |
|---|---|
| Tablas, ajustes iniciales y permisos | migración `pantallas_nucleo` |
| Registro en el portal | `src/core/permissions/modulesCatalog.js` |
| Interfaz | `public/modules/pantallas/` |
| Servidor | `src/modules/pantallas/` (reglas puras en `services/reglas.js`) |
