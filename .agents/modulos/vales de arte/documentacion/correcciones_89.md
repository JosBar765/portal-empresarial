# Correcciones 89: reportes de tiendas y asesores con las palabras de gerencia

Fecha: 2026-12-07. Rama `feat/vales-reportes-terminos`.

## Por qué

Todos los reportes deben hablar la misma jerga (manda la de los reportes 5 y 6) y la gráfica por asesor debe leerse mejor.

## Qué cambia

- **Gráfica por asesor** (pantalla y PDF): el tramo azul también lleva su cifra en blanco, el total va en la punta de la barra y el porcentaje en la columna derecha. La gráfica por tienda lleva la misma disposición: total en la punta y porcentaje a la derecha.
- **Nombres** en los reportes de tiendas y asesores (no cambia ningún cálculo ni clave interna):

| Antes | Ahora |
|---|---|
| Ingresados | Vales creados |
| Entregados | Recibidos |
| Sin atraso | Recibidos a tiempo |
| Con atraso (de los entregados) | Recibidos con atraso |
| Por vencer | Pendientes aún en plazo |

- Los filtros por categoría de «Recibidos» no repiten el grupo («Recibidos a tiempo», no «Recibidos: Recibidos a tiempo»).
- Los reportes de talleres y diseñadores conservan sus palabras: `textos.js` parte de una base común y el servidor distingue por tipo (`ES_REPORTE_RECIBIDOS`).

«Vales creados» cuenta lo mismo que antes «Ingresados»: autorizados con entrega en el período.

## Verificación

`node scripts/ci/sintaxis.js` y `node scripts/reportes/probar*.mjs`. Gráfica revisada con datos inventados en una página estática (375 y 800 px) y en un PDF de muestra; falta probar en el portal.
