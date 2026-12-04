# Módulo Pantallas (`pantallas`)

Señalización digital para las televisiones de la planta: anuncios, cumpleaños, actividades, descarga de material, limpieza, métricas, ranking, órdenes importantes e imágenes.

> **Estado:** funciones portadas en la rama `module/pantallas`; comprobaciones pendientes en `odd/tasks/modulo-pantallas.md`.
> **Origen:** sistema «Pantallas de Planta» entregado por gerencia (Express y SQLite).

## Diferencias con el original

| Original | En el portal |
|---|---|
| Ingreso, usuarios, contraseñas y roles propios | Los del portal; el reparto de pantallas y cumpleaños queda en «Accesos» |
| Un editor nuevo puede agregar cumpleaños | Sin registro en «Accesos» solo consulta |
| No hay usuario de solo consulta | `pantallas.ver` no cambia nada |
| Televisión en `/p/<pantalla>` | `/tv/<pantalla>` |
| Elimina un contenido encendido | Primero se apaga |
| Imágenes de hasta 15 MB en disco | Hasta 10 MB en el bucket del módulo; se borran solo en producción |
| Diseño propio, trato de «usted» | Diseño del portal, trato de «tú» (la televisión no cambia) |
| — | Ajustes también avisa si sales sin guardar |
| Datos de ejemplo, respaldo, usuarios por consola e instalación en servidor propio | No se portan; el kiosco de Raspberry sí |

## Reglas

- **Diseño:** el panel usa el diseño del portal; lo que se ve en la televisión (lienzo y 9 plantillas) queda idéntico al original.
- **Televisión:** no pide sesión y es de solo lectura. Su dirección es corta y sin clave (decisión de gerencia): quien la conozca o la adivine ve lo mismo que la televisión.
- **Permisos:** `pantallas.ver` (consultar), `pantallas.editar` (contenidos y cinta de sus pantallas), `pantallas.administrar` (pantallas, ajustes, accesos y todos los contenidos). La migración solo los asigna al Administrador. No hay rol propio.
- **Por persona:** las pantallas asignadas y el permiso de cumpleaños se guardan en el módulo. Sin registro: ninguna pantalla y cumpleaños en solo lectura.
- **Imágenes:** hasta 10 MB (JPG, PNG, WEBP o GIF), en un bucket propio; en la base solo la URL.
- **Eliminar:** un contenido se apaga antes de eliminarlo. Pantallas y cumpleaños se eliminan con confirmación.
- **Archivos:** se borran solo cuando ya nada los usa, y solo en producción.
- **Consultar:** con solo `pantallas.ver` no se cambia nada, ni los cumpleaños.
- **Contenidos:** ve los de sus pantallas, los de «todas» (si tiene alguna) y sus borradores sin pantalla; cambia solo si todas las pantallas del contenido son suyas. Solo el administrador publica en «todas».
- **Cinta:** quien edita cambia la cinta de sus pantallas; el resto de la pantalla, el administrador.
- **Cumpleaños:** `agregar` solo añade; `completo` además cambia, borra y reemplaza la lista al importar (reemplazar exige al menos una persona).
- **Avisos:** el módulo no envía notificaciones.

## API del panel (`/api/pantallas`)

| Ruta | Para qué |
|---|---|
| `GET /contexto` | Quién entra y los ajustes |
| `PUT /ajustes`, `GET /accesos`, `PUT /accesos/:id` | Administración |
| `/pantallas` | Pantallas |
| `/contenidos`, `/:id/duplicar`, `/:id/mover` | Contenidos (`PATCH` enciende o apaga) |
| `/cumpleanos`, `POST /cumpleanos/importar` | Cumpleaños |
| `POST /subir` (campo `archivo`) | Imagen al bucket |

## Panel: contenidos

- Rutas por hash: `#/contenidos[/<pantalla>]`, `#/nuevo`, `#/contenido/<id>`, `#/contenido/nuevo/<tipo>`.
- La lista filtra, ordena, enciende, duplica y elimina; un contenido encendido se apaga antes de eliminarlo.
- El orden de la lista es el de la televisión. Con filtros, subir y bajar intercambian con el vecino que se ve.
- No se guarda mientras una imagen se está subiendo.
- El editor arma el formulario desde `public/tv/comun/tipos.js`; la vista previa es la misma página de la televisión.
- Con solo `pantallas.ver`, o con pantallas ajenas, el contenido se abre en solo lectura.
- Salir con cambios sin guardar pide confirmación.

## Panel: pantallas, cumpleaños, accesos y ajustes

- `#/pantallas`: copiar o abrir la dirección de la televisión; administrar crea, configura y elimina; editar cambia solo la cinta.
- `#/cumpleanos`: las acciones dependen del nivel de cada usuario; pegar desde Excel usa Nombre, Fecha y Área.
- `#/accesos` y `#/ajustes`: solo `pantallas.administrar`. Usuarios y permisos se crean en Administración Central.
- Copiar la dirección necesita HTTPS o `localhost`; si no, queda seleccionada.

## Televisión

- Dirección: `/tv/<pantalla>`, sin sesión y de solo lectura; sus datos salen de `GET /api/tv/<pantalla>`.
- `comun` y `js` no se usan como dirección corta: son carpetas de la televisión.
- Cambiar la dirección corta de la pantalla deja sin efecto la dirección anterior: la televisión detiene la rotación y borra su copia guardada.
- Revisa cambios cada 30 segundos, se recarga cada 12 horas y, sin conexión, sigue con la última copia.
- `/tv/?vista=previa` es la vista previa que usa el panel (recibe el contenido por mensaje).
- Plantillas, íconos, estilos y fuentes en `public/tv/comun/` son los del original; solo cambia la ruta de las fuentes.
- Raspberry: `bash scripts/pantallas/kiosco/instalar-kiosco.sh <dirección completa>`. La televisión necesita internet.

## Configuración

- Variable obligatoria `SUPABASE_STORAGE_BUCKET_PANTALLAS`: bucket **público**, distinto en cada entorno. Sin ella el servidor no inicia.

## Verificación

- Reglas y pegado desde Excel: `node --test scripts/pantallas/reglas.test.js scripts/pantallas/excel.test.js`.
- API sobre una base desechable: `scripts/pantallas/verificar-api.js` (instrucciones en su cabecera).

## Dónde vive

| Qué | Dónde |
|---|---|
| Tablas, ajustes iniciales y permisos | migración `pantallas_nucleo` |
| Registro en el portal | `src/core/permissions/modulesCatalog.js` |
| Interfaz | `public/modules/pantallas/` |
| Televisión | `public/tv/` y `src/modules/pantallas/rutasPublicas.js` |
| Servidor | `src/modules/pantallas/` (reglas puras en `services/reglas.js`) |
