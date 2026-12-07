# Memoria de Josué: Incidencias

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#205](#m205) 2026-11-18 · Decisión: Buckets: quitada validación de Incidencias y renombradas variables de Vales
- [#402](#m402) 2026-12-04 · Error corregido: Corregido push de reasignación para quien reporta (Incidencias)

---

<a id="m205"></a>

## #205 Buckets: quitada validación de Incidencias y renombradas variables de Vales

*Decisión · 2026-11-18*

**What**: (1) Se quitó de src/config/env.js la validación que exigía que SUPABASE_STORAGE_BUCKET_INCIDENCIAS fuera distinto de los buckets de Vales. (2) Se renombraron SUPABASE_STORAGE_BUCKET a SUPABASE_STORAGE_BUCKET_VALES y SUPABASE_STORAGE_BUCKET_BORRADORES a SUPABASE_STORAGE_BUCKET_VALES_BORRADORES (env.js, scripts/ci/arranque.js con valores ci-bucket-vales y ci-bucket-vales-borradores, scripts/diagnosticar-supabase.js, .env.example, docs vigentes).
**Why**: En desarrollo el dueño usa un único bucket de pruebas para todos y la validación daba [FATAL]. Todos los buckets siguen las mismas reglas. Los watchers de retención borran por URL guardada en BD, nunca vacían el bucket.
**Where**: rama fix/quitar-validacion-bucket-incidencias (commits f11d1b65, e4332689, c3319e4b), pusheada; PR a dev lo abre el dueño.
**Learned**: Hay que renombrar las dos variables en el .env local y en staging y producción (Hostinger) ANTES del merge, o el servidor sale con [FATAL]. Se dejó sin tocar el historial (migración 10, correcciones_23/25, odd/tasks). Línea duplicada/contradictoria en reglas_entornos.md (65 y 66) detectada en la rama del módulo, sin resolver. rutaDeObjeto no valida que la URL pertenezca al bucket.

---

<a id="m402"></a>

## #402 Corregido push de reasignación para quien reporta (Incidencias)

*Error corregido · 2026-12-04*

**What**: On branch fix/incidencias-push-reasignacion (from dev 10d3ca35, not pushed) the reporter now gets type incidencia_cambio_tecnico in category 'avance' on reassignment. RED 1 fail first, then 138/138.
**Why**: buzon_asignacion requires incidencias.resolver, so a reporter-only user could never enable that push.
**Where**: flujoService.js, categorias.js, categorias.test.js, incidencias README
**Learned**: users with 'Avance' already enabled start receiving it. Other verification results (Vales bajas/por vencer push OK; real device delivery unverified) still stand.
