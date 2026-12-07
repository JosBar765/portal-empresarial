# vales-filtro-tiendas-multiple

## Objetivo
Selección múltiple de tiendas (checkbox) en el filtro de tienda de Buzón y Trabajo realizado, para que los supervisores (p. ej. Centro América, que rotan de país) vean vales de varias tiendas a la vez.

## Alcance
- Componente compartido `public/js/menuCascada.js`: opción `multiple` (desactivada por defecto).
- `public/js/filtroCascada.js` y `public/modules/vales/utils/filtroTiendas.js`: valor como lista y parámetros de consulta.
- `public/modules/vales/js/layout/toolbar.js`, `views/buzon.js`: activar `multiple`, estado y persistencia en `localStorage`.
- Fuera de alcance: Admin (Usuarios/Tiendas) y Reportes siguen con selección única.

## Restricciones
- Sin mockup en Figma: el dueño aprueba sobre la implementación (autorizado por el usuario).
- Vanilla JS, tokens de `global.css`, sin renombrar ids/clases/`data-*`, mantener CRLF.
- Backend ya acepta `tiendaIds`; verificar tope en `idsDeFiltro`.
- Pruebas proporcionales; el servidor local lo levanta el usuario.

## Tareas
- [x] T1 Verificar que Trabajo realizado comparta el filtro con Buzón y el tope de `tiendaIds` en backend.
- [x] T2 (sin probar en navegador; CSS pendiente en public/css/menu-cascada.css) `multiple` en `crearMenuCascada`/`crearFiltroTiendas` (checkbox, padres país/grupo con estado indeterminado, "Todas").
- [x] T3 Valor como lista en `filtroCascada` + `paramsDeTienda` + persistencia.
- [x] T4 Activar en toolbar/buzón/trabajo realizado.
- [x] T5 Documentar en módulo vales (`correcciones_73.md`) y commit `0e382ed5` (CSS de casillas incluido). Pendiente: probar en navegador.

## Aceptación
- Se pueden marcar varias tiendas y el buzón lista solo vales de ellas.
- Admin y Reportes no cambian.
- La selección se recuerda y se limpia si una tienda ya no existe en el catálogo.

## Ruta y evidencia
(se completa por tarea)

## Progreso / próximo paso
Rama `feat/vales-filtro-tiendas-multiple` desde `dev`. Siguiente: T1 + T2 con un escritor delegado.
