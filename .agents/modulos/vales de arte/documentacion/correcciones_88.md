# Correcciones 88: reportes 5 «Talleres de Diseño y Cumplimiento» y 6 «Vendedores y Tiendas», con meta de cumplimiento

Fecha: 2026-11-27. Rama `feat/vales-reportes-gerencia`.

## Por qué

A gerencia no le resultan útiles los reportes 1 a 4. Se construyen el 5 y el 6 a su lado; los reportes 1 a 4 **siguen** y se quitarán más adelante, en un trabajo aparte.

## Qué cambia

- **Reporte 5** (`vales.reporte_cumplimiento_talleres`): por taller y diseñador, con tarjetas, tres gráficas (estado, cumplimiento y rechazos) y tabla plegable con búsqueda.
- **Reporte 6** (`vales.reporte_vendedores_tiendas`): por tienda y asesor, con tarjetas, volumen por tienda, cumplimiento de recepción y tabla plegable.
- **Meta de cumplimiento** común (90 por defecto), botón «Configuración» con `vales.configurar_reportes`.
- **Estado a la fecha de corte:** un período terminado se reconstruye desde `vale_historial` al final de su último día; uno en curso, a hoy.
- **Migración `reportes_gerencia`:** los tres permisos (solo Administrador) y el parámetro `vales.meta_cumplimiento`. No crea tablas.
- Rutas nuevas en `/api/vales/reportes`: `/cumplimiento-talleres`, `/vendedores-tiendas` (cada una con `/opciones`) y `/configuracion` (`GET` y `PUT`). Mismos límites por minuto y errores con referencia que los demás reportes.

Reglas completas: `flujo_vale_de_arte.md` §11.1. Piezas y trampas: `reportes_2_guia.md`.

## Interacciones de las gráficas (2026-11-28)

A pedido del dueño (sin mockup nuevo): las gráficas bajan de nivel según lo generado (reporte 5: taller, diseñador, semana; reporte 6: tienda, asesor, semana), cada vista de rechazos tiene título, subtítulo, tasa y colores propios, y hay texto emergente, leyenda que oculta series, línea «Mostrando:» y «Limpiar filtros». Reglas: `flujo_vale_de_arte.md` §11.1. De paso se corrigió el cambio de vista de «Rechazos», que no respondía porque buscaba en el nodo temporal ya vacío. Probado con datos inventados en una página estática (Chrome sin ventana, 1280 y 390 px), no en el portal.

## Filtros al instante (2026-11-28)

A pedido del dueño: presionar «Generar» tras cada selector era incómodo. «Generar» trae el período una vez; taller o tienda, persona, «Mostrar personal con 0 vales» y «Limpiar filtros» actúan al instante. El período, el reporte y la meta siguen exigiendo «Generar».

- `/cumplimiento-talleres` y `/vendedores-tiendas` ya no reciben filtros de taller, tienda, persona ni `incluirSinVales`: devuelven los hechos por vale dentro del alcance. Ya no hay 400 por una selección ajena, porque no se envía ninguna.
- El cálculo pasó del servidor a módulos puros del navegador. Se comparó contra las reglas anteriores del servidor con datos aleatorios (22 500 combinaciones, sin diferencias).
- Probado en Chrome sin ventana con datos inventados (1280 y 390 px), no en el portal.

## Cómo verificar

1. Sin BD ni servidor, en `scripts/reportes/`, con `node`: `probarReporteGerenciaHistorial.mjs`, `probarReporteGerenciaTalleres.mjs`, `probarReporteGerenciaVendedores.mjs`, `probarGerenciaFiltrado.mjs` y `probarGerenciaPantalla.mjs`. Además, en el portal, cambiar taller o tienda, persona y la casilla: las cifras cambian al instante, sin consultas.
2. En desarrollo: `npm run migrate`, cerrar sesión y volver a entrar (los permisos viajan en el token).
3. En «Reportes», generar el 5 y el 6 con un período cerrado y otro en curso; comparar tarjetas, gráficas y totales.
4. Alcance: un Encargado (solo sus talleres), un Supervisor (solo sus tiendas) y alguien sin permiso (403).
5. Cambiar la meta y comprobar el aviso de resultado viejo y los colores; probar 0, 101 y texto.
6. Revisar escritorio y celular.

## No verificado

El SQL de las consultas, la migración, los endpoints y la pantalla en el navegador **nunca se ejecutaron**. Las pruebas cubren solo reglas puras y HTML con datos de ejemplo.

## Límites conocidos y aplazados

- Excel de los reportes 5 y 6: aplazado. El PDF se hizo después (ver el apartado «PDF de los reportes 5 y 6»).
- Fecha de entrega, tienda, asesor y urgente son los actuales, y un vale eliminado desaparece también de un período cerrado, aunque la pantalla diga que sus cifras no cambian.
- Cambiar la meta recolorea también los períodos cerrados.

## Despliegue

La migración `reportes_gerencia` se aplica **sola al arrancar el servidor en staging y producción** (si falla, el servidor no arranca). Los permisos nuevos se asignan desde «Roles y Permisos» a quien corresponda y cada persona debe cerrar sesión e iniciarla de nuevo.

## Auditoría de filtros (2026-11-28)

- Con un diseñador elegido, la vista de rechazos al ingreso muestra las semanas de todo su taller (antes de asignar no hay diseñador) y la tarjeta lo aclara.
- Con dos o más personas elegidas, las gráficas van por persona, sumando sus talleres o tiendas (reportes 5 y 6).
- Pendiente de decisión: «Mostrar personal con 0 vales» incluye a quien figura en un taller solo por vales pasados.
- La comparación «Recibidos vs. rechazados al ingreso» de la gráfica queda oculta por decisión del dueño (`VISTAS_VISIBLES` en `cumplimientoTalleresVista.js`); el cálculo, la tarjeta y la columna siguen.
- Reporte 5: los talleres generales van primero y los de Diseño Local después (el menú del filtro mantiene su orden propio).
- El aviso de período cerrado ya no promete que las cifras no cambian.
- En celular las tarjetas se ven como los contadores del Buzón.
- La gráfica de rechazos ya no muestra la barra «Sin asignar».
- Los rechazos al ingreso tampoco se muestran en la tarjeta (ahora «Propuestas rechazadas») ni en la tabla; el cálculo se conserva.
- «Mostrar personal con 0 vales» (reporte 5) solo agrega al personal actual de cada taller.

## % Efectividad con meta propia (2026-12-02)

A pedido del dueño, el reporte 5 suma la tarjeta «% Efectividad» (entregados sobre asignados) tras «Entregados», que ahora dice «De N asignados». Tiene su meta (`vales.meta_efectividad`, 90 por defecto), mismos colores y mismo redondeo que el cumplimiento, y se configura en el mismo modal.

- Migración `meta_efectividad`: agrega solo el parámetro, sin pisar uno existente. El código usa 90 si falta.
- `GET` y `PUT /api/vales/reportes/configuracion` llevan `metaCumplimiento` y `metaEfectividad`; el `PUT` valida cada una (entero de 1 a 100, `400` si no) y guarda las enviadas. El reporte 5 devuelve además `metaEfectividad`; el 6 sigue usando solo la de cumplimiento.
- La columna «Progreso %» usa el mismo cálculo, así que coincide con la tarjeta. Nueve tarjetas: cinco columnas en pantalla ancha.
- No verificado: la migración, los endpoints y la pantalla en el navegador (solo reglas puras y HTML de ejemplo).
- La tarjeta «Pendientes» del reporte 5 muestra también cuántos están al día (como el tablero de gerencia).

- Reporte 6: las tiendas se identifican por su código (por ejemplo en el filtro, las barras y la tabla), no por el nombre largo de empresa y subdivisión; el orden es por código.

- Reporte 6: un vale vencido que todavía no llegó al asesor cuenta como «con atraso»; «Sin recibir en plazo» queda solo para los que aún no vencen. El cumplimiento y el % de atrasados van sobre los medidos (recibidos más vencidos sin recibir). Un vale que volvió a «Aprobado por departamento» después de llegar al asesor deja de contar como recibido (reportes 5 y 6).

- Reporte 6: la gráfica pasa a llamarse «Recepción a tiempo» y una nota aclara que su % no es comparable con el cumplimiento del reporte 5, que sigue midiendo solo lo entregado.

- Migración `permisos_reportes_gerencia`: el rol Gerente recibe los permisos de los reportes 5 y 6 (sin configurar metas) y los cuatro reportes anteriores quedan como históricos, solo para el Administrador (se quitan de `rol_permisos` a los demás roles; no se borra nada).

## PDF de los reportes 5 y 6

- «Descargar PDF» funciona en ambos: carta apaisada, encabezado y pie del machote (sin el texto «Confidencial» de la pizarra de gerencia), tarjetas, diagnóstico ejecutivo, gráficas y tabla con total general. Rutas `cumplimiento-talleres/pdf` y `vendedores-tiendas/pdf`, mismo permiso y alcance que cada reporte; los filtros elegidos en pantalla viajan por la consulta.
- Las reglas no se duplican: el PDF usa los mismos módulos de agregación que la pantalla. El de pantalla y el PDF comparten textos (`textosGerencia.js`, sección `pdf`).
- Los PDF de los reportes 1 al 4 no cambiaron (probado comparando su contenido antes y después).
- Verificado con la cuenta de gerencia: el botón descarga (200) y envía los filtros locales; las cifras del PDF coinciden con la pantalla en noviembre. No probado en celular ni en un lector de PDF distinto del render de prueba.
