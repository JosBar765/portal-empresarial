# PDF de los reportes 5 y 6 (Vales de Arte)

Rama: `feat/vales-reportes-gerencia-pdf` (sale de `feat/vales-reportes-gerencia`). Entrega: el dueño decide push y PR.

## Objetivo
Que «Descargar PDF» funcione en el reporte 5 «Talleres de Diseño y Cumplimiento» y en el 6 «Vendedores y Tiendas», mostrando lo que ya tenemos en pantalla (no copia exacta de las imágenes de la pizarra de gerencia).

## Decisiones del dueño
- Encabezado: el original del machote de Vales de Arte (`_encabezado`: logo, título, período y «Generado: … por …», más la línea de filtros).
- Pie: el del machote («Vales de Arte · Página X de Y»). NO lleva «Confidencial — Gerencia de Operaciones…».
- Contenido por reporte (guía: imágenes de la pizarra): tarjetas con las cifras de pantalla, «Diagnóstico ejecutivo» de 3 viñetas armadas con los números, las gráficas de pantalla, y tabla jerárquica (taller→diseñador / tienda→asesor) con total general.
- Se muestra lo que tenemos: sin cifras que el portal no mide (borradores, eliminados, rechazos del supervisor).

## Decisiones técnicas (propuestas por el agente, no confirmadas por el dueño)
- Horizontal (carta apaisada) solo para estos dos PDF; los de los reportes 1 al 4 no cambian. Las imágenes son apaisadas y las tablas tienen 10+ columnas.
- Sin bloque de firmas («Jefe Inmediato»): las imágenes no lo traen.
- El servidor reutiliza los módulos puros `gerenciaFiltrado.js`, `gerenciaTalleres.js`, `gerenciaVendedores.js`, `gerenciaReglas.js` con `import()` dinámico (ya lo hacen las pruebas); así las cifras del PDF son las de pantalla. No importar módulos con DOM ni rutas `/js/...`.
- Alcance por permiso: el PDF pide los datos al servicio con `req.user`; la selección de filtros llega por query, se valida y se acota con `vigentes()`.
- Mismos permisos que el reporte; sin permiso nuevo.

## Reglas a respetar
CRLF; comentarios de una línea; textos en archivo central (`textosGerencia.js`) y no sueltos; estados en palabras completas; todo texto del PDF pasa por `limpiar()`; no leer `.env`; el servidor local lo levanta el dueño.

## Tareas
- [x] T1 Infraestructura del PDF: `valeReportePdfService` acepta página apaisada sin cambiar los PDF 1-4; `TITULOS_PDF` con los dos tipos nuevos; encabezado y pie del machote.
- [x] T2 Reporte 5: servicio + ruta `GET /api/vales/reportes/cumplimiento-talleres/pdf` + controlador + botón en pantalla; contenido: tarjetas, diagnóstico, gráficas, tabla con total.
- [x] T3 Reporte 6: ídem con `/vendedores-tiendas/pdf`.
- [x] T4 Pruebas `scripts/reportes/probarPdfGerencia.mjs` (textos, sin «Confidencial», cifras = pantalla) y verificación visual del PDF.
- [x] T5 Documentación (guía de reportes, flujo §11.1, permisos/rutas, changelog `correcciones_88.md`) y `FILTROS_LOGUEABLES`.

## Checks
`node scripts/ci/sintaxis.js`; pruebas de `scripts/reportes/` (gerencia y PDF); PDF de los reportes 1-4 sin cambios (`probarPdfDisenadores.mjs`, `probarTextosPantallaPdf.mjs`); ver el PDF real con la cuenta de gerencia.

## Progreso
T1-T5 hechas y verificadas: pruebas de PDF y de reportes en verde, PDF de los reportes 1-4 sin cambios, PDF real generado con la cuenta de gerencia (descarga 200, filtros locales viajan, cifras = pantalla). Pendiente: celular y lector de PDF real; push y PR del dueño.
