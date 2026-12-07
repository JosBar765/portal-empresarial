# Cómo trabajábamos

Reglas y costumbres que vivían en la memoria local del asistente de IA y en la cabeza de Josué. Recogidas el **2026-12-07**. Las reglas oficiales siguen en `CLAUDE.md` y `.agents/reglas/`.

## Reglas del proyecto

- **Producción está en marcha desde el 2026-10-08.** Todo cambio de base va en una migración nueva en `database/migrations/`, idempotente y explicada en comentarios. Nunca en `schema.sql` ni `seed.sql`.
- **Acciones críticas solo en producción.** El motivo: se restauraban copias de producción en pruebas y una baja de vale desde ahí podía borrar archivos reales de Supabase.
- **Comentarios de código muy breves** (una línea, tres como máximo). El contexto va en `documentacion/correcciones_N.md`. Los comentarios existentes no se acortan.
- **Mensajes de error explicativos:** qué falló nombrando el campo, la regla con sus números y cómo corregirlo.
- **Estados con su nombre completo** («adjuntos rechazados»), nunca siglas.
- **Generador de Prompts:** nada de contenido de negocio ni límites en el código; van en `prompt_ajustes`, el esquema del producto y los recursos.
- **Todo cambio visual se revisa en escritorio y celular** (360 a 390 px): los supervisores usan el portal en el teléfono.

## Trabajar con un agente de IA

- El servidor local lo levanta la persona, no el agente.
- El agente no lee `.env`. Se asume que la base local es la de desarrollo.
- Migrar o borrar en la base local, solo con permiso para esa tarea.
- SQL en producción lo ejecuta siempre una persona.
- Que no suponga qué hay en `staging` o `main`: que lo compruebe en las ramas.
- Pruebas proporcionales al cambio: una o tres comprobaciones para un arreglo pequeño.

## Cómo se decidían las cosas

- Los cambios de diseño empiezan con un mockup en Figma aprobado antes de programar.
- Las reglas de negocio salen de gerencia y del dueño del producto: no se suponen.
- Los pizarrones o maquetas de gerencia sirven de guía de diseño, no como datos.

## Generador de Prompts y Gemini

- Los asesores usan el modelo gratuito (Flash-Lite), así que se prueba ahí.
- Ese modelo no está optimizado para muchas imágenes de referencia (máximo 14) y no las identifica por número: se describen por su función.

## Entorno local

- MySQL corre en Docker; la base se llama `munditrofeos`. MySQL usa UTC y la aplicación UTC-6.
- En la base local hay permisos concedidos a mano para probar: no la uses como referencia de los permisos reales.
- Trucos de Windows y de pruebas: notas [#23](plataforma.md#m23) y [#187](plataforma.md#m187).

## Ideas que ya se probaron y se descartaron

| Idea | Por qué no |
|---|---|
| Comprimir los PDF de propuestas en el servidor | La demora era la subida, no el tamaño. La rama se eliminó (nota #71). Si se retoma, comprimir en el navegador |
| Asistentes que puedan aprobar | Quedó en espera por la duda de que aprueben su propio trabajo |
| Código de emparejamiento para las televisiones | Descartado: abren su dirección sin inicio de sesión ni clave |
