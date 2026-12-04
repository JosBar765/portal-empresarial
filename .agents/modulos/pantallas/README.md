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
- **Avisos:** el módulo no envía notificaciones.

## Dónde vive

| Qué | Dónde |
|---|---|
| Tablas, ajustes iniciales y permisos | migración `pantallas_nucleo` |
| Registro en el portal | `src/core/permissions/modulesCatalog.js` |
| Interfaz | `public/modules/pantallas/` |
