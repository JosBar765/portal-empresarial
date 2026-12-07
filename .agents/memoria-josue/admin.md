# Memoria de Josué: Administración Central

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#3](#m3) 2026-10-08 · Decisión: Plan admin-generar-vale
- [#6](#m6) 2026-10-10 · Decisión: Plan fase 2: horarios aplicados a vales (odd/horarios-laborales/tasks)
- [#7](#m7) 2026-10-10 · Decisión: Plan: mantenimiento-cuenta-regresiva (odd/mantenimiento-cuenta-regresiva/tasks)
- [#27](#m27) 2026-10-13 · Decisión: Plan: acciones-frontend-por-permisos (odd/acciones-frontend-por-permisos/tasks)
- [#41](#m41) 2026-10-14 · Descubrimiento: PROD (dump 12/10): permisos reales difieren del seed.sql
- [#73](#m73) 2026-10-16 · Decisión: Plan: buzon-atrasados-en-tabla (odd/buzon-atrasados-en-tabla/tasks)
- [#79](#m79) 2026-10-19 · Decisión: Eventos de WebSocket: reportes manual, destinatarios sin caché, mejoras por rol en Trabajo
- [#111](#m111) 2026-10-22 · Decisión: Feature rendimiento-admin-gerente: tareas y decisión
- [#112](#m112) 2026-10-22 · Decisión: Rendimiento global Administrador/Gerente implementado
- [#162](#m162) 2026-11-05 · Decisión: Plan: fix-permisos (odd/fix-permisos/tasks)
- [#163](#m163) 2026-11-05 · Decisión: fix/permisos: estado final, 9 commits, vales.crear aplicable a cualquier rol (2026-11-05)
- [#164](#m164) 2026-11-05 · Decisión: fix/permisos: inconsistencias de los chats resueltas y probadas (2026-11-06)
- [#165](#m165) 2026-11-06 · Decisión: fix/permisos: supervisor agrupado en vales.supervisar, verificado (2026-11-06)
- [#167](#m167) 2026-11-06 · Decisión: fix/permisos2: verificación completa de casos de uso contra dev (2026-11-06)
- [#168](#m168) 2026-11-06 · Decisión: fix/permisos2 pusheada a origin con la empresa en Mis vales y documentación (2026-11-06)
- [#169](#m169) 2026-11-07 · Decisión: Continuación en otra PC: estado de fix/permisos2 y pendientes (2026-11-07)
- [#190](#m190) 2026-11-14 · Descubrimiento: ODD supervisar-por-permiso: notificaciones y tienda extra probadas; corrección /api/auth/session
- [#262](#m262) 2026-11-25 · Descubrimiento: Desactivar usuario borra su sesión; no bloquea un nuevo login tras reactivar
- [#263](#m263) 2026-11-25 · Error corregido: Corregido: sendToUser avisa a todas las pestañas del usuario

---

<a id="m3"></a>

## #3 Plan admin-generar-vale

*Decisión · 2026-10-08*

What: plan for feature/admin-generar-vale in portal-empresarial. File odd/tasks/admin-generar-vale.md is the source of truth.
Why: admin tab to regenerate a vale PDF with arbitrary fields (e.g. corrected fecha_entrega), password re-confirmation (own limiter 5 fails/15min), upload to Supabase, show link, audit table; user updates vales.pdf_url by hand.
Where: valePdfService (accept buffers), src/modules/admin, public/modules/admin, new permission admin.vales.generar.
Status: planned, T1-T3 pending.

---

<a id="m6"></a>

## #6 Plan fase 2: horarios aplicados a vales (odd/horarios-laborales/tasks)

*Decisión · 2026-10-10*

Phase 2 decisions (user-approved): three 24h plazos (vale en espera, MOD-, adjuntos tras primer rechazo) become N working hours, N editable integer 1-48 (default 4); counted only inside each weekday's working hours (Saturday 08-12 counts), skipping non-working days and holidays of the vale's country; warning at 25% of plazo remaining (replaces 6h); displayed countdown = remaining working time, frozen outside hours. Delivery date: new per-weekday flag recibe_vales (Sat=no), per-taller hora_maxima_recepcion (default 12:00, edited in Gestionar Talleres), most restrictive taller wins for multi-taller vales, holidays of vale country block delivery, min date = next valid day. Country: Diseño/UV3D/Protextil = Guatemala, Diseño Local = its tienda's country (tienda->departamento->pais); UTC-6 fixed. Remove all weekday/time restrictions on actions; keep authorize-reject-if-delivery-date-expired. Atraso stays calendar days. Seed: L-V 08-18 recibe yes, Sat 08-12 no recibe, Sun no laboral, feriado GT 20/10 anual. Modify database script horarios_laborales.sql (nothing imported in prod yet); remind user to import it BEFORE deploying code and to check no pending-to-expire vales. Tasks T5-T10 in odd/tasks/horarios-laborales.md, branch feature/horarios-laborales.

---

<a id="m7"></a>

## #7 Plan: mantenimiento-cuenta-regresiva (odd/mantenimiento-cuenta-regresiva/tasks)

*Decisión · 2026-10-10*

Maintenance mode gets a 10-minute countdown (option A): users keep working with a countdown banner; at zero the gate blocks and all non-admin (rol 1 exempt) sessions are deleted and sockets told sesion_revocada. Admin can cancel. Countdown persisted in DB (new column(s), script database/04_mantenimiento_cuenta_regresiva.sql, import before deploy), 10 min fixed constant. Maintenance page gets a Cerrar sesion button (logout must work while blocked). Branch feature/mantenimiento-cuenta-regresiva, plan odd/tasks/mantenimiento-cuenta-regresiva.md. Tasks T1 sql, T2 backend, T3 frontend, T4 docs+verification with shortened timers.

---

<a id="m27"></a>

## #27 Plan: acciones-frontend-por-permisos (odd/acciones-frontend-por-permisos/tasks)

*Decisión · 2026-10-13*

Archivo: odd/tasks/acciones-frontend-por-permisos.md. Rama feature/acciones-frontend-por-permisos PUSHEADA a origin (6 commits sobre dev, último a0396d4); el usuario abre el PR hacia dev (no confirmado si ya lo abrió). NO subir a PROD sin orden del dueño.
**Hecho T1-T5**: puede() en public/modules/vales/js/permisos.js decide por permiso (13 acciones + supervisar); Rendimiento por vales.ver_gerencia (sidebar.js, buzon.js, socket.js); 'visto' por vales.supervisar (backend src/modules/vales/services/valeVistoService.js: ÚNICO cambio de backend); docs correcciones_53_acciones_por_permisos.md; script scripts/permisos/equivalenciaAcciones.js (trae la lógica antigua copiada, marcada transitoria: borrar cuando esté en PROD).
**Verificación**: navegador con todos los roles (consola limpia); solo el Administrador pierde 9 botones de escritura (esperado: daban 403; retira la excepción de correcciones_31). Contra permisos de PROD (dump 12/10): ningún rol necesita permisos que falten; consulta SQL de comprobación entregada al usuario.
**Decisiones del dueño**: el buzón por rol NO será configurable; contadores por rol se quedan; el backend sigue exigiendo rol/dueño/relación en varias acciones (tabla en correcciones_53). Fuera de alcance: ROLES_CON_SIDEBAR, pestañas admin con rolId===1, esAccionDeTrabajoVisible, vales.editar sin uso.

---

<a id="m41"></a>

## #41 PROD (dump 12/10): permisos reales difieren del seed.sql

*Descubrimiento · 2026-10-14*

**What**: Comparación de permisos/roles del dump de PROD del 12/10 (~/Downloads/u849264315_portal4_BACKUP_12102026.sql, hecho ANTES de la migración 05 de asistentes: tabla roles sin hereda_de_rol_id, solo 10 roles) contra database/seed.sql.
**Learned**: (1) PROD tiene permisos 29 admin.vales.generar y 30 admin.horarios.gestionar (asignados al Administrador) que NO están en seed.sql (solo en los scripts 01 y 03). (2) El Gerente (rol 8) tiene vales.ver_gerencia Y vales.ver_reportes en PROD; el seed no le da ver_reportes. (3) El Asesor en PROD NO tiene vales.verificar_adjuntos (solo la BD local de pruebas lo tiene) y sí tiene vales.editar (sin uso en el código). (4) Roles 4,5,6,7,9,10 tienen asignar/revisar/trabajar según lo esperado. (5) El formato del dump (int(11), current_timestamp()) indica que PROD es MariaDB. (6) PROD actual YA NO es igual a ese dump (migración 05 y cambios posteriores). Consulta SQL de comprobación de permisos por rol entregada al usuario (roles con permisos faltantes para que la UI por permisos no cambie).
**Where**: database/seed.sql, database/01_...05_*.sql; rama feature/acciones-frontend-por-permisos.

---

<a id="m73"></a>

## #73 Plan: buzon-atrasados-en-tabla (odd/buzon-atrasados-en-tabla/tasks)

*Decisión · 2026-10-16*

Archivo: odd/tasks/buzon-atrasados-en-tabla.md (fuente de verdad). Rama fix/ordenamiento-aparicion-vales, NO pusheada. Estado 2026-10-16: REDISEÑO en curso (T4-T8 pendientes; T1-T3b hechas y superadas).
**Decisiones del usuario**: sin títulos de sección; con cualquier filtro de fecha en el Buzón cada usuario ve sus ARRASTRADOS (vales que siguen pendientes en su buzón con entrega anterior al inicio del período, aunque el atraso esté congelado, p. ej. 'Por confirmar' del asesor) ARRIBA ordenados por días de atraso desc, y debajo los del período con la jerarquía del rol. Todos los roles (asistentes = encargados). Trabajo realizado sin arrastrados. Administrador y Gerente se separan en Buzón (en curso) y Trabajo realizado (RECIBIDO/CONFIRMADO, contadores del asesor). Reportes no se toca. Se revisa cada vista con el usuario rol por rol.
**Tareas**: T4 backend arrastrados; T5 frontend sin encabezados; T6 backend admin/gerente split; T7 frontend sidebar+contadores; T8 docs + revisión por rol.
**Learned**: probar con roles de trabajo (el admin mezcla pendientes y terminados); verificar quién está logueado en la pestaña (el usuario cambia de usuario).

---

<a id="m79"></a>

## #79 Eventos de WebSocket: reportes manual, destinatarios sin caché, mejoras por rol en Trabajo

*Decisión · 2026-10-19*

**What**: En perf/buzon-prefiltro-sql: (1) Recarga por evento del navegador: agrupada (400 ms sin reiniciar el temporizador), diferida con pestaña oculta (visibilitychange) y respuestas viejas descartadas con contador (socket.js, views/buzon.js; fe97db7). (2) Reportes ya NO se recarga con los eventos de WebSocket (cargarBuzon devolvía cargarReportes en vista reportes): se actualiza con su botón «Actualizar» (reportes.js ya lo tenía) y se agregó el texto «Los reportes no se actualizan solos…». (3) Cachear destinatarios de notificaciones DESCARTADO: listarDeTaller ~1,1 ms y listarConPermiso ~0,9 ms (perf DB), en segundo plano; la sala de fusión tiene 2 destinatarios; el costo mayor son los INSERT secuenciales por destinatario que el caché no quita; riesgo de datos viejos. (4) Reconexiones masivas (puedeUnirseASala consulta la BD por sala) solo importan en despliegues: no se toca. La sala de administradores sigue recibiendo todos los eventos (decisión del usuario: no tocar). (5) Mejoras de consultas por rol tras la medición: Trabajo del encargado/asistentes con propuestas en lote (92a586d, 2,0×), Trabajo del diseñador acotado por ventana + propuestas en lote (a01ed77, 5,8×), Buzón del diseñador en una consulta (5fd81c9, 1,2×); todos con A/B del mismo momento sin diferencias.
**Why**: reducir carga con alto flujo de eventos; cada evento recargaba la vista activa de cada usuario conectado, incluido Reportes (consultas pesadas).
**Where**: public/modules/vales/js/socket.js, views/buzon.js, views/reportes.js; propuestaRepository.obtenerUltimasPorValesYDisenadores; valeBuzonService.js.
**Learned**: Socket.IO no repite un evento a un socket que está en varias salas destino. Una consulta por fila (obtenerUltimaPorValeYDisenador) a 133 filas cuesta ~27 ms con pool de 10 vs ~2 ms en una sola consulta. Pendiente: informe final (T6), corrida final A/B cuando el usuario quiera, prueba visual del usuario.

---

<a id="m111"></a>

## #111 Feature rendimiento-admin-gerente: tareas y decisión

*Decisión · 2026-10-22*

What: Pestaña Rendimiento de Reportes de Vales también para Administrador y Gerente. Decisión del usuario (opción 1): una pestaña con dos tablas globales, «Vales por asesor» (creados vs autorizados) y «Asignaciones por diseñador» (asignados vs entregados). Why: hoy _rendimiento devuelve null salvo taller y supervisor. Where: odd/tasks/rendimiento-admin-gerente.md, rama feat/rendimiento-admin-gerente desde dev c4be89a. Tareas: T1 backend (valeReporteGruposService, valeService), T2 frontend (reportes.js, gráfica/tabla), T3 PDF, T4 docs. Estado: iniciado, writer delegado.

---

<a id="m112"></a>

## #112 Rendimiento global Administrador/Gerente implementado

*Decisión · 2026-10-22*

What: commit eddfd0e en feat/rendimiento-admin-gerente (local, sin push). grupos.rendimiento para Administrador/Gerente = { clave:'global', bloques:[asesores, disenadores] }; Supervisor/Encargado sin cambios. Where: valeReporteGruposService (_bloqueAsesores/_bloqueDisenadores), valeReportePdfService, reportes.js, flujo_vale_de_arte.md, correcciones_55.md. Verificado: node --check, servicio con rol 1 y 8, PDF generado. Sin probar: render en navegador, regresión Supervisor/Encargado con datos reales. Learned: el alcance administrador es también el default del Gerente; el filtro Semana/Mes cerrados existe en backend (valeReporteService:318) y frontend (reportes.js) y deben ir alineados.

---

<a id="m162"></a>

## #162 Plan: fix-permisos (odd/fix-permisos/tasks)

*Decisión · 2026-11-05*

Mirror de odd/tasks/fix-permisos.md (2026-11-05, GRUPO ASESOR HECHO Y PROBADO). Rama fix/permisos (desde dev), commit b3ef7d4, sin push; el PR a dev lo hace el dueño. Fusionados en vales.crear: vales.corregir, vales.confirmar, vales.solicitar_modificacion, vales.rechazar_propuesta (migración 27_permisos_asesor_en_crear.sql, borra los 4). vales.dar_de_baja queda atómico. Backend: routes.js + valeRechazoPropuestaService.js (chequeo de dueño asesor_id intacto); etiqueta de idempotencia de valeCorreccionService.js:131 renombrada a vales.correccion. Frontend permisos.js decide crear/confirmar/solicitarModificacion/corregir/rechazarPropuesta por vales.crear. Docs: flujo_vale_de_arte.md.
BD local: npm run migrate aplicó también 24, 25, 26. Roles 2 y 3 eran los únicos con los cinco permisos. Servidor reiniciado en :3000 (npm run dev = node --watch).
Prueba: 1 vale (id 9206) con ventas1@ (supervisor con fila en asesores, clave <redactado>): crear→autorizar propio→flujo→rechazar/cancelar propuesta→confirmar→solicitar modificación, sin 403 de permiso; negativos OK (encargado 403, ventas2 403 en vale ajeno).
Pendiente: scripts/security/pruebas-fase1.js:142 cita vales.confirmar (obsoleto); falta borrar permisos sin uso (vales.editar, vales.responder_modificacion_basica) y grupos encargado de taller y supervisor (otra pasada); dar de baja una MOD en dev no borra Storage y un segundo MOD del mismo vale da 500 por nombre ocupado (no es de permisos); usuarios deben re-loguear tras migrar.

---

<a id="m163"></a>

## #163 fix/permisos: estado final, 9 commits, vales.crear aplicable a cualquier rol (2026-11-05)

*Decisión · 2026-11-05*

ESTADO FINAL (2026-11-05): rama fix/permisos terminada y probada, 11 commits sin push; el PR a dev lo hace el dueño. vales.crear es aplicable a CUALQUIER rol salvo que la fila en asesores se inserta a mano (decisión del dueño) y hace falta vales.ver; vales.dar_de_baja queda aparte; el admin NO tiene Mis vales (decisión del dueño).
Commits: b3ef7d4 fusiona corregir/confirmar/solicitar_modificacion/rechazar_propuesta en vales.crear (migración 27); c2f285c supervisor ve vales de cualquier usuario con asesores+vales.crear; 2ab48bc gates de dueño por permiso+asesor_id; 0f297a7 dueño ve sus acciones en el buzón; 1e21d3b catálogo/cupo por tienda de asesores; f20d17c vista Mis vales (vista=mios); 0145511 sin fila en asesores solo talleres generales; 0da8d17 Trabajo realizado mezclado (encargado/asistente/diseñador ven sus propios vales confirmados con Solicitar modificación); 398805d dueño-encargado de otro taller usa el chat de adjuntos y la fila fusionada conserva mod_en_tramite; 8b575b0 pruebas-fase1.js usa vales.crear; 632ddf9 migración 28 retira vales.editar y vales.responder_modificacion_basica.
Pruebas: dev vs fix/permisos idénticos para asesor, encargados, Diseño Local, diseñador, admin; gerente, encargado (rol 4) y diseñador (rol 6) con vales.crear crearon vales y operaron como dueños de punta a punta; arreglos de 398805d y migración 28 verificados contra el servidor; regresión sin 5xx ni errores de consola.
Pendiente menor: seed.sql sigue insertando vales.editar en instalaciones nuevas (la 28 lo retira); encargado sin taller ni aprobar_general no ve sus propios vales en Trabajo realizado; permisos viajan en el JWT (re-login tras cambiar); al desplegar correr migraciones 27 y 28 justo antes; BD local tiene vales de prueba 9204-9231.

---

<a id="m164"></a>

## #164 fix/permisos: inconsistencias de los chats resueltas y probadas (2026-11-06)

*Decisión · 2026-11-05*

RESUELTO Y PROBADO (2026-11-06), rama fix/permisos, 15 commits sin push; último b287f16. Commits nuevos: 9b94fa6 (backend: parámetro lado=ASESOR en los chats de adjuntos y de rechazo de propuesta, honrado solo si es dueño; cancelar rechazo se decide por dueño; listar/hilosVisibles combinan con «o»), 1409437 (frontend: ladoDeChat(v) por petición según state.vista==='mios' o v._propio; sin «(P)» en filas propias; texto «o dalo de baja» solo con vales.dar_de_baja; visto del supervisor por id), b287f16 (valesApi.js reenvía lado). Probado contra el servidor: encargado/asistente dueños de vale a su propio taller y a otro taller, diseñador dueño con vale asignado a otro, supervisor reenviar+autorizar su propio vale (con F5), lado ignorado si no es dueño, chats siguen enviando lado tras F5 y tras reconexión de socket. NO probado: baja con/sin vales.dar_de_baja en esta tanda, texto del modal con el gerente, creación por el formulario de la UI (se creó por API), escribir de ventas2 en chat con ronda abierta.
Pendiente que sigue: parche Diseño Local (odd/tasks/parche-diseno-local.md); seed.sql sigue insertando vales.editar (la 28 lo retira); encargado sin taller ni aprobar_general no ve sus vales propios en Trabajo realizado; contadores de taller en Trabajo realizado de encargado/diseñador (esperado); al desplegar correr migraciones 27 y 28 y relogin por JWT. Vales de prueba en BD local hasta 9254.

---

<a id="m165"></a>

## #165 fix/permisos: supervisor agrupado en vales.supervisar, verificado (2026-11-06)

*Decisión · 2026-11-06*

Rama fix/permisos, 18 commits sin push, HEAD b05c247. Supervisor agrupado en vales.supervisar (solo rol 3): 420d380 migración 29 (da supervisar a quien tenga autorizar_creacion o aprobar_modificacion y borra esos dos; en producción solo el rol 3 los tenía, verificado en respaldo del 2026-11-06 que además muestra solo los 13 roles estándar y que rol 3 tiene ver_reportes pero no ver_historial), 2673a30 backend (helper esSupervisor por permiso, obtenerSupervisoresDeAsesor sin rol_id=3, rol 3 sin permiso → vista de asesor, guardia en crearRol/actualizarPermisosRol: 400 si vales.supervisar en rol distinto de 3), b05c247 frontend (rolVista, panel de roles bloquea el permiso). Gates por rol dejados a propósito: alta del supervisor y asignación de tiendas (fila supervisores, supervisor_tiendas) por rol 3.
Verificado por API contra el código anterior b287f16 con la misma BD: Carlos, Benjamin y gerente iguales en todos los endpoints; flujo autorizar/rechazar creación igual; sockets y notificaciones iguales; aprobar modificación OK; rol 3 sin permiso ve solo sus vales; guardia de admin 400/200; 0 diferencias entre obtenerSupervisoresDeAsesor viejo y nuevo para 50 asesores. NO probado visualmente (decisión del dueño).
Al desplegar: correr migraciones 27, 28 y 29 justo antes; relogin por JWT. Pendiente: parche Diseño Local (odd/tasks/parche-diseno-local.md); comportamiento preexistente: /visto de un supervisor sin cobertura responde 200 y lo ignora en silencio.

---

<a id="m167"></a>

## #167 fix/permisos2: verificación completa de casos de uso contra dev (2026-11-06)

*Decisión · 2026-11-06*

fix/permisos2, HEAD f6d8879, 26 commits sobre dev, sin push; el dueño mergeará la última versión. Contenido: todo fix/permisos más: vales.supervisar (rol 3), vales.gestionar_taller (roles 4,5,7,9,10,11,12,13; la migración 30 solo lo da a quien tenga asignar o revisar), cupo del calendario solo por vales.ver_cupo (migración 31 se lo da al rol 2). Migraciones nuevas 27 a 31 (28 retira vales.editar y vales.responder_modificacion_basica).
Verificación completa contra dev (guion uc_suite.js, 15 casos de uso, 1567 pasos por pasada, mismo guion y misma BD, solo API): UC4 a UC11 idénticos al 100% (HTTP, estados, mensajes, eventos de socket, notificaciones guardadas). Diferencias todas esperadas: vista=mios (nueva; 403 sin vales.crear; en dev una vista desconocida caía en buzon), mensajes de 403 de rol a permiso, listas de permisos del panel admin, y efectos de que el gerente local tiene vales.crear (talleres reducidos a 3 generales, aparece en reportes del supervisor): dato solo de la BD local, en producción vales.crear está solo en roles 2 y 3. Cupo del calendario idéntico (asesor y supervisor lo ven; gerente no, como en dev). No cubierto por el guion: lado de los chats del dueño-encargado (probado aparte), UC13 sin sección propia (sockets comparados dentro de las acciones).
Hallazgos menores: el parámetro limit del buzón no se respeta (paginación fija de 50); /visto de un supervisor sin cobertura responde 200 y lo ignora (preexistente).
Al desplegar: correr las migraciones 27, 28, 29, 30 y 31 justo antes del código y pedir relogin a todos (permisos en el JWT). BD local con ~60 vales de prueba (ids 9289 a 9348). Pendiente: parche Diseño Local (odd/tasks/parche-diseno-local.md).

---

<a id="m168"></a>

## #168 fix/permisos2 pusheada a origin con la empresa en Mis vales y documentación (2026-11-06)

*Decisión · 2026-11-06*

fix/permisos2 PUSHEADA a origin el 2026-11-06 a pedido del dueño, HEAD 02166a3, 29 commits sobre origin/dev (fix/permisos queda como respaldo local, no pusheada). El PR a dev lo abre el dueño (<enlace privado>). Commits finales: d1efe0d la empresa del cliente (o nombre) aparece bajo el correlativo en Mis vales y en filas propias de cualquier rol (views/buzon.js empresaDeFila: rolVista en ROLES_CON_EMPRESA o state.vista === 'mios' o v._propio); 02166a3 documentación: .agents/modulos/vales de arte/documentacion/permisos_por_permiso.md (permisos agrupados, reglas, vistas, despliegue, verificación) y README del módulo actualizado. Antes: 970bdb6 pruebas manuales de seguridad con vales.gestionar_taller. Verificación completa previa: ver decision/fix-permisos2-veredicto-final (CI A y B, copia de producción, 15 casos de uso vs dev, watchers, admin, pantalla). Pendiente: probar de nuevo en pantalla el cambio de la empresa (solo node --check hecho); parche Diseño Local; el dueño quiere continuar con más pruebas luego. Al desplegar: migraciones 27 a 31 justo antes del código, relogin, staging primero.

---

<a id="m169"></a>

## #169 Continuación en otra PC: estado de fix/permisos2 y pendientes (2026-11-07)

*Decisión · 2026-11-07*

PARA RETOMAR EN OTRA PC (actualizado 2026-11-09). Rama fix/permisos2 pusheada a origin (HEAD 02166a3, 29 commits sobre origin/dev 2832c71; dev no avanzó). fix/permisos es solo local y subconjunto: se puede borrar. PR a dev lo abre el dueño; luego staging con migraciones 27 a 31 justo antes del código y relogin de todos. Resumen técnico en la rama: .agents/modulos/vales de arte/documentacion/permisos_por_permiso.md. Permisos: vales.crear (cualquier rol con fila en asesores administra sus vales), vales.supervisar (rol 3), vales.gestionar_taller (roles 4,5,7,9,10,11,12,13), vales.ver_cupo (calendario; asesor por migración 31); aprobar_general, trabajar y dar_de_baja aparte.
VERIFICADO: CI A y B en retencion_test (base vacía, quedó vacía), migraciones sobre copia del respaldo de producción, 15 casos de uso por API vs dev (idénticos salvo diferencias esperadas), watchers, administración, pantalla de roles principales, borradores (límites idénticos a los del vale), rechazos de creación, de adjuntos y de propuesta, bajas, modificaciones BÁSICA/MEDIA/AVANZADA, rechazo de MOD por el supervisor y rechazos dentro del taller sobre un MOD con asistente, encargado y diseñador (tanda C: sin 500 ni errores JS).
HALLAZGOS MENORES (ninguno atribuido a los permisos; no verificados contra dev salvo indicación): (1) 500 en DESARROLLO al re-pedir una modificación tras rechazo o baja: correlativo MOD-<original> reutilizado y Storage no borra fuera de producción (supabaseStorage.js sin cambios vs dev); (2) POST /visto de supervisor sin cobertura responde 200 y no registra nada (preexistente); (3) en Desaprobar propuesta el texto de confirmación incluye la etiqueta completa de la opción; (4) tras aceptar un rechazo de propuesta, el MOD pierde el prefijo «Modificado ·»; (5) «Desaprobar y reasignar» no tiene campo de mensaje; (6) chips de rechazo de adjuntos pisan el texto escrito; (7) «Cancelar proceso» del diseñador deja el MOD en «En revisión» sin propuesta y el asistente puede aprobarlo (revisar qué hace el backend); (8) tras «Cancelar rechazo» el modal queda abierto con botones viejos; (9) contador «Rechazos» del asistente/encargado no se movió con las acciones.
NO CUBIERTO: adjuntos dentro de un borrador, tercera ronda de rechazo cancelada por el asesor, baja desde el supervisor, datos reales de producción (solo estructura de permisos).
ENTORNO LOCAL (no viaja por git): BD munditrofeos en Docker con ~50 vales de prueba (9289 a 9397) y migraciones 01 a 31; en otra PC importar BD, npm run migrate y cuentas de database/users.sql. Archivos sin versionar que NO viajan: odd/tasks/fix-permisos.md y odd/tasks/parche-diseno-local.md (espejos en Engram). .engram/ (export de engram sync) quedó sin versionar: el dueño decide cómo llevarlo (copiar la carpeta); no pushear a fix/permisos2 para no contaminar el PR a dev.
SIGUIENTE TEMA (2026-11-09): talleres de Diseño Local por país: todas las tiendas de El Salvador usan el Local de San Salvador (SSV); el dueño quiere un modelo configurable de qué Local usa cada tienda (un taller por país o por grupo de tiendas), sin hardcodeo y sin romper producción. Pendiente de diseño; parche Diseño Local (odd/tasks/parche-diseno-local.md) relacionado.

---

<a id="m190"></a>

## #190 ODD supervisar-por-permiso: notificaciones y tienda extra probadas; corrección /api/auth/session

*Descubrimiento · 2026-11-14*

What: prueba de notificaciones (socket vale_evento + tabla notificaciones) con <correo> en el rol nuevo (rol 42) y una tienda extra (tienda 1, asignada desde el panel), comparada con ventas1 (rol 3). Resultado: simétrico; 12 notificaciones guardadas por vale con los mismos destinatarios y textos; el actor no recibe su propia notificación de autorización. supervisor1 restaurado al rol 3 y a las tiendas 14-27.
Learned: (1) /api/auth/me NO existe; la sesión es GET /api/auth/session ({autenticado,user:{rolId,rolNombre,modulosPermitidos,permissions}}). Un script que lea /api/auth/me compara respuestas vacías sin error: verificar siempre que la comparación no sea vacía. (2) Permisos reales: rol nuevo = rol 3 (8) + viaticos.ver + viaticos.gestionar, y modulosPermitidos suma 'viaticos'. (3) En Chrome, un intento fallido que ya creó un socket deja escuchas duplicadas: cerrar window.__s antes de repetir. (4) Notificaciones guardadas: tabla notificaciones (usuario_id, modulo, vale_id, tipo, nivel, mensaje); destinatarios = salas supervisor:<id> resueltas por obtenerSupervisoresDeAsesor (por permiso) + administradores + talleres.

---

<a id="m262"></a>

## #262 Desactivar usuario borra su sesión; no bloquea un nuevo login tras reactivar

*Descubrimiento · 2026-11-25*

**What**: Desactivar un usuario borra su fila de sesiones_activas en el acto; tras reactivarlo, si el dueño vuelve a entrar, otro login recibe ACTIVE_SESSION_EXISTS. Cambiar la contraseña cierra la sesión e impide que vuelva.
**Why**: El usuario desactivaba cuentas para entrar a verificar información y veía «sesión activa».
**Where**: adminService.establecerActivoUsuario/actualizarUsuario, authController.loginPost, socketManager.sendToUser.
**Learned**: socketManager.sendToUser guarda un solo socket por usuario, así que el aviso sesion_revocada llega a una sola pestaña.

---

<a id="m263"></a>

## #263 Corregido: sendToUser avisa a todas las pestañas del usuario

*Error corregido · 2026-11-25*

**What**: sendToUser delega en sendToUsers (sala usuario:<id>) y se eliminó el mapa activeConnections. Rama fix/aviso-sesion-todas-las-pestanas desde origin/dev, sin commit al guardar.
**Why**: El aviso sesion_revocada llegaba solo a la última pestaña conectada.
**Where**: src/core/websocket/socketManager.js
**Learned**: node --check correcto; sin probar en navegador. La revisión nativa se detuvo en managed_assets_outdated (requiere gentle-ai sync --agent claude-code).
