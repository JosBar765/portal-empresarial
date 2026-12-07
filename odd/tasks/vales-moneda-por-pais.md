# vales-moneda-por-pais

## Objetivo
La cotización de los vales deja de mostrar siempre «Q» (quetzal): cada vale usa la moneda del país de su tienda.

## Puntos con «Q» fija hoy
- `public/modules/vales/js/forms/valeForm.js:149` — label «Cotización (Q) *».
- `public/modules/vales/js/actions/supervisor.js:307` — detalle: `Q${...}`.
- `src/modules/vales/services/valePdfService.js:473` — PDF: `Q ${...}`.

## Decisión de diseño
- Moneda en la base: columnas nuevas en `paises` (símbolo y código ISO), migración `database/migrations/51_paises_moneda.sql` (aditiva, idempotente), sin hardcodear en el código.
- Valores iniciales (a confirmar por el dueño): Guatemala Q/GTQ, El Salvador $/USD, Honduras L/HNL, Nicaragua C$/NIO, Costa Rica ₡/CRC.
- Fuente de la moneda de un vale: país de `vale.tienda_id` (los MOD- heredan la tienda).

## Tareas
- [x] T1 Migración 51 + valores iniciales de los países existentes (archivo escrito; sin aplicar a ninguna BD).
- [x] T2 Backend: exponer la moneda del país en el catálogo (asesor) y en detalle/PDF del vale; formateo central.
- [x] T3 Frontend: label del formulario, detalle del supervisor y cualquier otro uso de «Q» (sin probar en navegador).
- [x] T4 PDF del vale con la moneda del vale.
- [x] T5 Documentación (`correcciones_74.md`, flujo) y commits `07411da1` (feat) y `9099a004` (docs); rama pusheada. Pendiente: `npm run migrate` y prueba en navegador/PDF por el usuario; moneda de Belice.

## Aceptación
- Un asesor de Guatemala ve «Q»; uno de otro país ve la moneda de su país, en formulario, detalle y PDF.
- Los vales ya creados muestran la moneda de su país (la cifra no cambia).
- Sin «Q» fija en código; el país sin moneda configurada cae a un texto neutro sin romper.

## Ruta y evidencia
(se completa por tarea)

## Progreso / próximo paso
Rama `feat/vales-moneda-por-pais` desde `dev`. Siguiente: escritor delegado T1–T4.
