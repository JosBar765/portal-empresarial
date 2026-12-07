# Reportes 1 y 2: términos de gerencia y gráfica por asesor

Rama: `feat/vales-reportes-terminos` (desde `origin/dev`). Entrega: un solo PR (`single-pr`).

## Objetivo y motivo
Todos los reportes deben hablar la misma jerga; manda la de los reportes 5 y 6. Además, la gráfica del reporte 2 debe leerse mejor.

## Decisiones del dueño
- Sin maqueta en Figma para este cambio.
- Cambian nombres, no cálculos.

## Alcance
- Gráfica «por asesor» (reporte 2), pantalla y PDF: cifra blanca también en el tramo de no urgentes; total en la punta de la barra; porcentaje en la columna derecha.
- Términos en reportes 1 y 2 (comparten textos), pantalla y PDF:
  - Ingresados → Vales creados («Vales creados por asesor / por tienda»)
  - Entregados → Recibidos
  - Sin atraso → Recibidos a tiempo
  - Con atraso (dentro de Recibidos) → Recibidos con atraso
  - Por vencer → Pendientes aún en plazo
  - Atrasados y Urgentes: sin cambio.
- Reportes 3 y 4: sin cambios en T2 (los cambia T4). Reportes 5 y 6: términos sin cambios.

## Restricciones
DOM ids, clases y `data-*` estables; claves internas sin renombrar; conservar fin de línea CRLF.

## Tareas
- [x] T1 Gráfica por asesor (pantalla y PDF). Ruta: escritor delegado.
- [x] T3 Gráfica por tienda (reporte 1): total en la punta y porcentaje en la columna. Ruta: en línea.
- [x] T2 Términos en reportes 1 y 2 (pantalla, PDF, documentación). Ruta: escritor delegado.

- [x] T4 Términos en reportes 3 y 4 (pantalla y PDF): tarjeta Ingresados → Vales únicos; Por vencer → Pendientes en tiempo; Atrasados → Pendientes atrasados; Sin atraso → Entregados a tiempo; Con atraso/tarde → Entregados atrasados; Efectividad → % Efectividad; Entregas a tiempo → % Cumplimiento; T → Entregados atrasados. Ruta: escritor delegado.
- [x] T5 Todos los porcentajes de los reportes 1 a 6 (pantalla y PDF) con dos decimales siempre. Ruta: escritor delegado.
- [x] T6 Gráficas de reportes 3 y 4: cifra blanca dentro de cada barra (pantalla y PDF). Ruta: en línea.

## Verificación
`node scripts/ci/sintaxis.js` y `node scripts/reportes/probar*.mjs`. Prueba visual: pendiente (la hace el dueño o con su servidor local).

## Siguiente paso
Prueba visual del dueño y PR a `dev`. Sintaxis y `probar*.mjs` en verde.
