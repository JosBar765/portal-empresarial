# Memoria de Josué: Plataforma (despliegue, entornos, CI, seguridad, notificaciones)

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#8](#m8) 2026-10-12 · Descubrimientos de sesión: Sesión del 2026-10-12
- [#21](#m21) 2026-10-13 · Arquitectura: Despliegue a PRODUCCIÓN 2026-10-12: 7 PR (#75–#81) y migración 05
- [#22](#m22) 2026-10-13 · Decisión: (DESCARTADO) Pendientes del despliegue 2026-10-12
- [#23](#m23) 2026-10-13 · Descubrimiento: Trucos y trampas del entorno de desarrollo (Windows, Docker, navegador)
- [#24](#m24) 2026-10-13 · Descubrimientos de sesión: Sesión del 2026-10-13
- [#39](#m39) 2026-10-14 · Decisión: Plan: notificaciones-push (odd/notificaciones-push/tasks)
- [#42](#m42) 2026-10-14 · Descubrimientos de sesión: Sesión del 2026-10-14
- [#43](#m43) 2026-10-14 · Aprendizaje: Qué son las claves VAPID y cómo se usan en el push del portal
- [#60](#m60) 2026-10-15 · Decisión: Merge de cambios-sebas en dev resuelto (rama merge/sebas-en-dev, sin push)
- [#75](#m75) 2026-10-17 · Regla de trabajo: Regla: toda rama nueva sale de origin/dev actualizado, nunca encadenada ni de la rama actual
- [#80](#m80) 2026-10-19 · Decisión: Notificaciones: INSERT en lote y retención de 30 días desde la emisión
- [#81](#m81) 2026-10-19 · Decisión: perf/buzon-prefiltro-sql pusheada: no mergeable a dev tal cual (regresión con modificación básica)
- [#85](#m85) 2026-10-19 · Decisión: perf/buzon-prefiltro-dev pusheada; rama de prueba perf/buzon-prefiltro-sql eliminada
- [#87](#m87) 2026-10-19 · Decisión: fix/selector-ventana-tiempo implementada y verificada visualmente (sin push)
- [#93](#m93) 2026-10-19 · Decisión: Sesión 2026-10-19: ramas, decisiones, cambios y resultados (índice)
- [#94](#m94) 2026-10-19 · Regla de trabajo: Reglas operativas acordadas con el usuario (sesión 2026-10-19)
- [#95](#m95) 2026-10-19 · Descubrimientos de sesión: Sesión del 2026-10-19
- [#99](#m99) 2026-10-21 · Decisión: Sesión 2026-10-21: retención de archivos, borradores y merge de todo a dev (PROD pendiente)
- [#104](#m104) 2026-10-22 · Decisión: Sesión 2026-10-21 (tarde): ramas nuevas, estado y reglas — índice
- [#105](#m105) 2026-10-22 · Descubrimientos de sesión: Sesión del 2026-10-22
- [#106](#m106) 2026-10-22 · Decisión: Regla de plataforma: acciones críticas solo en NODE_ENV=production (entorno staging nuevo)
- [#107](#m107) 2026-10-22 · Decisión: Sesión 2026-10-22: entorno staging, rulesets, reorganización de docs y CLAUDE.md compacto
- [#108](#m108) 2026-10-22 · Descubrimiento: phpMyAdmin pierde ROW_COUNT() entre sentencias: scripts SQL de producción sin depender de él
- [#109](#m109) 2026-10-22 · Decisión: Pipeline de despliegue: CI, ejecutor de migraciones, refresco de staging y marca de entorno (2026-10-22/23)
- [#110](#m110) 2026-10-22 · Descubrimientos de sesión: Sesión del 2026-10-22
- [#116](#m116) 2026-10-23 · Regla de trabajo: Regla: una rama por cambio, todas independientes, sin dependencias entre sí
- [#119](#m119) 2026-10-23 · Descubrimientos de sesión: Sesión del 2026-10-23
- [#120](#m120) 2026-10-23 · Decisión: Sesión 2026-10-23: índice de las 8 ramas pusheadas (todas pendientes de PR a dev)
- [#126](#m126) 2026-10-26 · Descubrimientos de sesión: Sesión del 2026-10-26
- [#128](#m128) 2026-10-26 · Descubrimientos de sesión: Sesión del 2026-10-26
- [#138](#m138) 2026-10-29 · Decisión: Versionado de estáticos: postinstall con NODE_ENV (reemplaza Build command)
- [#139](#m139) 2026-10-29 · Descubrimiento: Hostinger: cómo se sirve y se despliega el portal (CDN hcdn, public_html, logs)
- [#141](#m141) 2026-10-29 · Descubrimientos de sesión: Sesión del 2026-10-29
- [#144](#m144) 2026-10-31 · Regla de trabajo: Pushes a staging y main los avisa el usuario
- [#146](#m146) 2026-11-02 · Descubrimiento: Vales: gotchas de la sesión 2026-11-02 (permisos por rol, migraciones pendientes, modales anidados)
- [#148](#m148) 2026-11-02 · Descubrimientos de sesión: Sesión del 2026-11-02
- [#154](#m154) 2026-11-03 · Descubrimientos de sesión: Sesión del 2026-11-03
- [#161](#m161) 2026-11-05 · Regla de trabajo: schema.sql y seed.sql son solo el estado inicial; la fuente de verdad son las migraciones
- [#171](#m171) 2026-11-10 · Descubrimiento: Staging: refrescar revierte migraciones; reiniciar antes de probar
- [#181](#m181) 2026-11-13 · Descubrimientos de sesión: Sesión del 2026-11-13
- [#185](#m185) 2026-11-13 · Decisión: Ajustes menores de Buzón, supervisión y notificaciones (2026-11-13)
- [#186](#m186) 2026-11-13 · Configuración: Despliegue de las 6 ramas de 2026-11-13: pasos a mano en staging y producción
- [#187](#m187) 2026-11-13 · Descubrimiento: Trucos y límites de prueba descubiertos (sesión 2026-11-10 a 2026-11-13)
- [#193](#m193) 2026-11-14 · Descubrimientos de sesión: Sesión del 2026-11-14
- [#197](#m197) 2026-11-16 · Descubrimientos de sesión: Sesión del 2026-11-16
- [#202](#m202) 2026-11-17 · Descubrimientos de sesión: Sesión del 2026-11-17
- [#210](#m210) 2026-11-19 · Descubrimientos de sesión: Sesión del 2026-11-19
- [#249](#m249) 2026-11-24 · Configuración: CI sintaxis: scripts .mjs se parsean como módulos ES; dev local migrado
- [#250](#m250) 2026-11-24 · Descubrimientos de sesión: Sesión del 2026-11-24
- [#254](#m254) 2026-11-25 · Descubrimiento: Notificaciones a dispositivos: estado de la rama pausada verificado (2026-11-25)
- [#255](#m255) 2026-11-25 · Decisión: Notificaciones a dispositivos: decisiones del dueño (2026-11-25)
- [#256](#m256) 2026-11-25 · Decisión: Mockup de notificaciones a dispositivos APROBADO por el dueño (2026-11-25)
- [#257](#m257) 2026-11-25 · Decisión: Categorías de notificaciones: ajustes del dueño y mockup actualizado (2026-11-25)
- [#258](#m258) 2026-11-25 · Decisión: Avisos excluidos de categorías quedan solo en la campana
- [#259](#m259) 2026-11-25 · Decisión: Aprobada excepción: push en development y staging con VAPID por entorno (2026-11-25)
- [#260](#m260) 2026-11-25 · Arquitectura: ODD notificaciones-dispositivos: T1-T5 implementadas, falta prueba real
- [#264](#m264) 2026-11-25 · Error corregido: Fix: activar avisos fallaba por tabla push_suscripciones vieja en la BD local
- [#265](#m265) 2026-11-25 · Descubrimiento: Prueba local de push en Vales: flujo, rechazos y atraso (2026-11-25)
- [#266](#m266) 2026-11-25 · Decisión: PR #221 (notificaciones a dispositivos) y #222 (aviso de sesión) abiertas a dev
- [#267](#m267) 2026-11-25 · Decisión: Registros de diagnóstico del push agregados y subidos a la PR #221
- [#268](#m268) 2026-11-25 · Arquitectura: Notificaciones a dispositivos: cómo funcionan y cómo configurarlas
- [#269](#m269) 2026-11-25 · Patrón: Runbook: no llegan las notificaciones al dispositivo (diagnóstico)
- [#270](#m270) 2026-11-25 · Descubrimientos de sesión: Sesión del 2026-11-25
- [#271](#m271) 2026-11-25 · Error corregido: ODD notificaciones-confiabilidad: F1-F5 implementadas (sin push)
- [#272](#m272) 2026-11-25 · Decisión: PR #224: confiabilidad de notificaciones abierta a dev
- [#273](#m273) 2026-11-25 · Error corregido: Bug: abrir la app desde el inicio del celular cierra la sesión (cookies borradas sin haberlas recibido)
- [#274](#m274) 2026-11-25 · Error corregido: Login conserva el módulo de destino (notificación con app cerrada abría el dashboard)
- [#275](#m275) 2026-11-25 · Arquitectura: ODD notificaciones-abrir-registro: A1-A5 implementadas, falta A6
- [#276](#m276) 2026-11-25 · Descubrimiento: Apertura del registro desde avisos: implementada y probada en navegador (falta clic real, sin push)
- [#277](#m277) 2026-11-25 · Decisión: PR #229: abrir el registro desde la notificación, clic real confirmado en escritorio
- [#278](#m278) 2026-11-25 · Descubrimientos de sesión: Sesión del 2026-11-25
- [#283](#m283) 2026-11-25 · Descubrimientos de sesión: Sesión del 2026-11-25
- [#307](#m307) 2026-11-26 · Arquitectura: ODD vales-notificaciones-por-tienda: B1-B4 implementadas, falta B5 (sin push)
- [#314](#m314) 2026-11-26 · Descubrimientos de sesión: Sesión del 2026-11-26
- [#315](#m315) 2026-11-26 · Descubrimiento: Verified admin store change (C2) and push store filter by code
- [#319](#m319) 2026-11-26 · Descubrimiento: Pushed cancel-after-delivery branch
- [#321](#m321) 2026-11-26 · Descubrimientos de sesión: Sesión del 2026-11-26
- [#326](#m326) 2026-11-27 · Descubrimientos de sesión: Sesión del 2026-11-27
- [#340](#m340) 2026-11-27 · Descubrimiento: Verified OV push, admin view and collision fix; quote suggestion pending
- [#345](#m345) 2026-11-27 · Descubrimiento: Merged-branch end-to-end tests of OV and supervisor visibility passed
- [#346](#m346) 2026-11-27 · Descubrimientos de sesión: Sesión del 2026-11-27
- [#347](#m347) 2026-11-27 · Descubrimientos de sesión: Sesión del 2026-11-27
- [#392](#m392) 2026-12-04 · Descubrimientos de sesión: Sesión del 2026-12-04
- [#397](#m397) 2026-12-04 · Descubrimiento: Análisis de notificaciones: bugs abiertos (avisos largos, watchers, campana)
- [#398](#m398) 2026-12-04 · Error corregido: Fix: avisos largos se perdían y la campana no recargaba al reconectar
- [#401](#m401) 2026-12-04 · Decisión: Notificaciones: todo en staging; falta prueba en dispositivos y pase a main
- [#403](#m403) 2026-12-04 · Descubrimientos de sesión: Sesión del 2026-12-04
- [#404](#m404) 2026-12-04 · Patrón: Cómo arrancar un módulo nuevo del portal: lecturas, puntos de registro y trampas

---

<a id="m8"></a>

## #8 Sesión del 2026-10-12

*Descubrimientos de sesión · 2026-10-12*

- Admin (rol 1) NO tiene `vales.crear`: `/api/vales/fechas-entrega` y `capacidad-entrega` le dan 403 (esperado); probar con un asesor.
- MySQL Docker: NOW() en UTC, la app usa UTC-6; ediciones manuales de fechas deben pasar por la conexión de la app.
- Un backup restaurado trae `sesiones_activas` → login 409; se arregla con DELETE FROM sesiones_activas en la base nueva.
- El modal de adjuntos del asesor se CIERRA (no se actualiza en vivo) cuando cambia el estado del vale; aceptado.
- Scripts de prueba en el scratchpad temporal (lib.js, cleanup.js, escena.js...) NO son persistentes.

---

<a id="m21"></a>

## #21 Despliegue a PRODUCCIÓN 2026-10-12: 7 PR (#75–#81) y migración 05

*Arquitectura · 2026-10-13*

What: el 2026-10-12 el usuario desplegó a PRODUCCIÓN lo mergeado en dev (origin/dev = fb6410b, PR #75–#81, verificado: el árbol de dev == suma exacta de las 7 ramas; main estaba en b05cb11 antes de promover). Ramas/PR: #75 fix/modal-confirmacion-creacion-vale (modal de confirmación de creación muestra cliente, teléfono, correo, talleres, fecha de entrega, urgente; escapeHtml); #76 fix/datepicker-scroll-modal (el calendario sigue al campo con scroll, se cierra si el campo sale de la zona visible); #77 feature/contador-notificaciones-pestana ('(N) título' en la pestaña, public/js/notificaciones.js, solo Vales y Admin); #78 fix/flujo-rechazo-taller (mensaje por defecto 'Solventado' y aviso en negrita de mensajes TEMPORALES en rechazo/respuesta/chat); #79 fix/calculo-atraso-vale (atraso por día de calendario UTC-6, ver decision/atraso-dia-calendario); #80 fix/correlativo-documentos-supabase (archivos de Storage nombrados con el correlativo, ver pattern/nombres-archivos-supabase); #81 feature/asistentes-por-taller (roles de asistente por tipo de taller con roles.hereda_de_rol_id, ver architecture/asistentes-por-taller y decision/asistente-*). ÚNICA migración: database/05_asistentes_por_taller.sql (columna roles.hereda_de_rol_id + 3 roles nuevos por NOMBRE, permisos copiados del padre; idempotente, importar ANTES del código). Pasos que hizo el usuario: backup, base nueva, importar 05, desplegar; re-login de usuarios (el permiso viaja en el JWT; modo mantenimiento con cuenta regresiva sirve para cerrar sesiones). Why: dejar registro de qué hay en producción. Learned: al merge de los PR GitHub borró las ramas remotas (los refs origin/<rama> ya no existen; verificar con ramas locales); orden recomendado en dev: de menor a mayor riesgo; asistentes en ventana aparte. Caché/CDN: la BD no se cachea (API con Cache-Control no-store tras authenticateJWT; /modules y /dashboard también); lo público cacheable es /js, /css, /assets, /login; de este despliegue solo cambió /js/notificaciones.js. Los pendientes que quedaban se descartaron el 2026-10-13 (sin trabajo pendiente). Relacionado: [[commits-en-espanol]] [[asistente-roles-por-taller]].

---

<a id="m22"></a>

## #22 (DESCARTADO) Pendientes del despliegue 2026-10-12

*Decisión · 2026-10-13*

DESCARTADO por el usuario el 2026-10-13: todos los pendientes y postergados que se listaban acá ya fueron descartados o no tienen importancia. No hay trabajo pendiente derivado de esta lista. Ignorar este registro; no retomar ninguno de sus puntos salvo que el usuario lo pida de nuevo.

---

<a id="m23"></a>

## #23 Trucos y trampas del entorno de desarrollo (Windows, Docker, navegador)

*Descubrimiento · 2026-10-13*

What: aprendizajes no obvios del entorno (sesión 2026-10-12). Windows/Git Bash: no hay python, sd, fd, bat ni pdftoppm; 'cat > archivo' sin stdin se cuelga (usar la herramienta Write); execSync con comillas simples falla en cmd.exe → usar execFileSync('docker', [args]); hashes bcrypt con $ por 'docker exec sh -c' se rompen (usar archivo .sql o UNHEX). Fin de línea: la mayoría de archivos son CRLF pero valeRepository.js es LF; editar con scripts Node (reemplazo literal con callback) y verificar con regex /(?<!\r)\n/ (rg \r$ engaña). BD dev: contenedor portal_empresarial_mysql, base munditrofeos, clave root en $MYSQL_ROOT_PASSWORD; .env no se puede leer desde Claude (usar node con src/config/env). Sesiones: un login con sesión previa da 409 → DELETE FROM sesiones_activas WHERE usuario_id=X; al terminar pruebas dejar las sesiones limpias para que el usuario pueda entrar. Instancia temporal: 'PORT=3100 node src/server.js' (las variables de entorno pisan al .env); cuidado con atrasoWatcher que sella atraso_notificado_en y con adjuntosWatcher que BORRA vales con adjuntos rechazados al vencer adjuntos_vence_en (extender el plazo en datos de prueba). Navegador (extensión Chrome): requiere /chrome en la sesión y elegir navegador; el primer clic de login a veces no entra: no navegar justo después, esperar 4-5 s y reintentar; cookies separadas entre localhost y 127.0.0.1; file:// bloqueado; capturar pantalla del visor de PDF cuelga (verificar el PDF inflando streams con zlib). Supabase: duplicado = HTTP 400 'The resource already exists' (no 409). Engram: guardar con el MISMO topic_key hace upsert y PISA el contenido anterior (me pasó con nombres de archivos): usar topic_keys distintos o mem_update. Git: GitHub borra las ramas remotas al mergear; verificar contenido de dev comparando el árbol (git rev-parse HEAD^{tree}) contra las ramas fusionadas en una copia detached; git merge-tree --write-tree sirve para detectar conflictos entre pares. Flujo del usuario: ramas desde dev, él hace los PR, yo hago push solo cuando lo pide; confirmar siempre que la rama salga de dev y no de otra rama encadenada.

---

<a id="m24"></a>

## #24 Sesión del 2026-10-13

*Descubrimientos de sesión · 2026-10-13*

- La BD no se cachea (API no-store tras authenticateJWT); solo /js, /css, /assets, /login son estáticos públicos; el despliegue solo cambió /js/notificaciones.js.
- Supabase: duplicado = HTTP 400 'already exists'. GitHub borra las ramas remotas al mergear. Mismo topic_key en Engram PISA el contenido.
- Detalle de trucos del entorno: dev/gotchas-entorno-windows.

---

<a id="m39"></a>

## #39 Plan: notificaciones-push (odd/notificaciones-push/tasks)

*Decisión · 2026-10-14*

Archivo: odd/tasks/notificaciones-push.md (estado, pendientes y cómo retomar). Rama feature/notificaciones-push PUSHEADA y PAUSADA (5 commits, último 5c2144a). NO subir a PROD sin orden.
**Diseño**: camino A (notificación del sistema vía service worker cuando la pestaña está oculta) + camino B (Web Push con web-push y claves VAPID; el servidor SIEMPRE envía y el SW lo omite solo si hay ventana visible y enfocada; el tag notif-<id> evita duplicados con A; no se usa 'solo si no hay sockets' porque en móvil el socket congelado cuenta ~45 s como conectado). Un solo interruptor por dispositivo en la campana. VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY/VAPID_SUBJECT son OPCIONALES (sin ellas el push queda apagado). Tabla push_suscripciones (database/06_push_suscripciones.sql, importar ANTES de desplegar). Endurecimiento: máx. 10 envíos simultáneos, timeout 8 s, resumen horario en log. Sin cache offline en el SW. Suscripción por endpoint se reasigna al último usuario y se borra al cerrar sesión.
**Verificado**: pruebas offline 14/14; Chrome de escritorio: manifest, /sw.js, push/config, fila 'Avisos en este dispositivo' en la campana.
**PENDIENTE**: aceptar el permiso del navegador (diálogo fuera de la página; si no aparece, revisar activar()), push real con pestaña oculta (leer registration.getNotifications()), supresión con pestaña visible, baja de suscripción al cerrar sesión, estado bloqueado, Android/iOS reales, salida HTTPS de Hostinger. DECISIÓN ABIERTA: no enviar push de alertas de atraso fuera del horario laboral (en PROD hay alertas a 00h, 04h, 06h). Íconos salen de un isotipo de 80 px (borrosos). .env.example no se pudo editar: documentar VAPID_* a mano.
**Dimensionamiento (dump PROD 12/10, ~30 personas)**: 980 notificaciones en 6 días; día pico 468 (27 personas); hora pico 79; minuto pico 17; 2.25 destinatarios por evento (máx 5); 95 alertas. Proyección lineal a ~150 usuarios: ~2300/día, ~400/hora, ~85/min en el pico (≈170 envíos/min con 2 dispositivos): la carga no es problema; riesgos: ráfagas de alertas, avisos de madrugada, fatiga.

---

<a id="m42"></a>

## #42 Sesión del 2026-10-14

*Descubrimientos de sesión · 2026-10-14*

- Compresión de PDF: ~70% del peso de los PDF del diseñador es PieceInfo de Illustrator (se quita sin pérdida visual); bug de sharp que emite JPEG de 3 canales para imágenes grises dañaba las máscaras SMask (corregido con toColourspace('b-w') + verificación de canales). Ver notas discovery/compresion-pdf-propuestas y backlog/compresion-pdf-propuestas.
- Permisos: requirePermission no tiene bypass de admin; el Administrador no tiene permisos de escritura de vales. PROD (dump 12/10) tiene admin.vales.generar y admin.horarios.gestionar fuera del seed, Gerente con ver_reportes, y es MariaDB (nota discovery/permisos-prod-vs-seed).
- Backend sigue exigiendo rol/dueño/relación en varias acciones además del permiso (tabla en correcciones_53).
- Cambio de rol por BD se aplica al renovar el token de acceso (≤15 min), sin relogin.
- Un vale puede tener talleres en vales.talleres_solicitados (CSV) y en filas vale_talleres.activo; adjuntosWatcher borra el vale completo si vence un plazo con ADJUNTOS_RECHAZADOS (ver runbook discovery/quitar-taller-de-vale-por-bd).
- Push: el servidor debe enviar SIEMPRE y el service worker decide (el socket de una pestaña congelada en móvil cuenta ~45 s como conectado).

---

<a id="m43"></a>

## #43 Qué son las claves VAPID y cómo se usan en el push del portal

*Aprendizaje · 2026-10-14*

**What**: Explicación (a petición del usuario, 'solo para conocimiento') de las claves VAPID usadas por la rama feature/notificaciones-push.
**Qué son**: par de claves criptográficas (pública y privada) con las que el SERVIDOR se identifica ante los servicios de push (Google FCM, Mozilla, Apple). VAPID = Voluntary Application Server Identification, RFC 8292. No requiere registro ni cuenta de Google.
**Cómo funcionan**: (1) se generan UNA vez con `npx web-push generate-vapid-keys`; (2) al pulsar 'Activar' en la campana, el navegador crea la suscripción ASOCIADA a la clave pública (el portal la entrega en GET /api/notificaciones/push/config; es pública); (3) cada push que envía el servidor se firma con la clave privada y el servicio de push comprueba que coincide con la pública de esa suscripción.
**Para qué sirven**: solo tu servidor puede enviar avisos a esas suscripciones (aunque alguien conozca el endpoint no puede hacer spam sin la privada); y el `VAPID_SUBJECT` (mailto: o URL) le dice al servicio de push quién envía y cómo contactarte si hay abuso.
**Lo que NO son**: no cifran el contenido del mensaje (eso lo hace otro par de claves por suscripción, p256dh/auth, que genera el navegador; RFC 8291); no se registran en ningún sitio.
**Cuidados**: la clave PRIVADA es un secreto como JWT_SECRET: solo en las variables de entorno del servidor, nunca en el repo. NO cambiar el par una vez que hay suscripciones: las existentes dejan de servir y cada persona tendría que volver a activar los avisos; generarlo una sola vez para PROD y guardarlo.
**En este proyecto**: variables OPCIONALES VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY y VAPID_SUBJECT (src/config/env.js expone config.push); si faltan, el push queda apagado y la interfaz oculta el interruptor, el resto del portal funciona igual. En pruebas locales se arrancan con claves desechables en el entorno del proceso (comando en odd/tasks/notificaciones-push.md); una suscripción hecha con unas claves no sirve si se reinicia con otras. Ver también la nota odd/notificaciones-push/tasks.

---

<a id="m60"></a>

## #60 Merge de cambios-sebas en dev resuelto (rama merge/sebas-en-dev, sin push)

*Decisión · 2026-10-15*

> Reemplazada por la nota #61.

**What**: Rama local merge/sebas-en-dev (desde origin/dev 5adc04c, commit de merge 276405c, sin upstream ni push). Se mezcló origin/cambios-sebas (1 commit de AndrewUMG: cantidad mín 1, adjuntos obligatorios, urgente manual con mín hoy+3 días, asesor en vista del Encargado, atraso del taller congelado al entregar propuesta).
**Conflictos (4)**: valeCreacionService (se conserva cola por idempotency key crearVale->_crearVale + validación de adjuntos al inicio de _crearVale), valeBuzonService (enriquecerParaFila + propuesta_taller_extra), valeReporteService (estructura nueva de dev + regla de atraso congelado en _listado), flujo_vale_de_arte.md (ambos textos).
**Verified**: flujo real con PDF 29/29, e2e_sebas 20/20, concurrencia 6/6, navegador (modal urgente/calendario, buzón del Encargado con asesor), sin errores de consola. Script 06_atraso_taller.sql aplicado 2 veces en BD local sin error.
**Learned**: cambios-sebas partió de dev ANTES de la reestructura de reportes; la vista Encargado de la tabla unificada ya oculta el atraso cuando el taller terminó. Reportes del Encargado/Diseñador con la regla nueva no se probaron por UI. Los e2e viejos (e2e_merge, e2e_reportes_roles) fallan por expectativas desactualizadas, no por regresión.
**Pendiente**: el dueño decide push/PR a dev; importar 06_atraso_taller (atraso_taller) en PROD antes de main, además de reportes_gerente, quitar_rendimiento, cupo_talleres, propuesta_nota_enlaces; el nombre 06_ choca con 06_quitar_rendimiento (se citan por nombre). Plan en odd/tasks/merge-sebas-en-dev.md.

---

<a id="m75"></a>

## #75 Regla: toda rama nueva sale de origin/dev actualizado, nunca encadenada ni de la rama actual

*Regla de trabajo · 2026-10-17*

**What**: Cada vez que el usuario pida crear una rama, SIEMPRE sale de origin/dev (la rama limpia), nunca de la rama actual ni encadenada sobre otra rama de feature, y dev debe estar actualizado antes de crearla.
**How to apply (pasos)**:
1. `git fetch origin` y comparar `dev` local con `origin/dev`. Si el `dev` local está atrasado, actualizarlo SIN cambiar de rama con `git fetch origin dev:dev` (solo fast-forward; antes comprobar que no tenga commits propios: `git rev-list --count origin/dev..dev` debe dar 0).
2. Crear con `git switch -c <rama> --no-track origin/dev`. Sin `--no-track`, git deja la rama siguiendo a origin/dev y un `git push` accidental iría a dev. Comprobar con `git log --oneline -1` (debe ser el tip de origin/dev) y que `@{u}` no esté configurado.
3. NO pushear hasta que el usuario lo pida; el push se hace con `git push -u origin <misma rama>` y se verifica que local y remota coinciden y cuántos commits lleva sobre origin/dev.
4. Si la rama la crea el usuario o ya existe, antes del primer cambio verifico su base (`git merge-base <rama> origin/dev` y qué commits trae que no estén en dev) y se lo digo.
**Why**: el usuario lo pidió explícitamente (2026-10-19): «cada vez que te indique que crees una rama, tiene que ser de origin/dev, asegúrate que dev esté siempre actualizado». Su `dev` local estaba atrasado (e61d502 vs origin/dev ab9cef0) y las ramas encadenadas generan conflictos (p. ej. rendimiento vs selector de ventana tocan toolbar.js/state.js/index.html). Una rama de prueba construida sobre otra (perf/buzon-prefiltro-sql) obligó a rehacerla limpia desde dev.
**Learned**: en Git Bash de Windows, `git show rama:ruta` falla por conversión de rutas: usar `MSYS2_ARG_CONV_EXCL="*"`.

---

<a id="m80"></a>

## #80 Notificaciones: INSERT en lote y retención de 30 días desde la emisión

*Decisión · 2026-10-19*

**What**: En perf/buzon-prefiltro-sql, el centro de notificaciones (src/core/notifications) ahora registra con UN solo INSERT multi-fila + UNA sola relectura (notificacionRepository.crearParaUsuarios devuelve Map usuario_id → fila con la misma forma que crear(), sin usuario_id) y emite notificacion_nueva por usuario; antes eran INSERT + SELECT por destinatario en serie. La limpieza (notificacionLimpieza.js, cada 6 h y al arrancar) borra TODA notificación emitida hace más de 30 días (creado_en), leída o no (purgarAntiguas); antes solo las leídas hace más de 60 días y las no leídas nunca expiraban.
**Why**: pedido del usuario: reducir escrituras por evento y no llenar la BD; el servicio es compartido por futuros módulos, así que el cambio queda dentro del servicio/repositorio sin tocar a los llamadores (hoy solo vales/events.js).
**Where**: src/core/notifications/{notificacionRepository,notificacionService,notificacionLimpieza}.js. Sin cambios de esquema; la purga recorre la tabla (sin índice por creado_en) cada 6 h, aceptable con retención de 30 días.
**Learned**: la relectura usa id >= insertId + usuario + módulo + mensaje en vez de asumir ids consecutivos (innodb_autoinc_lock_mode=2 en MySQL 8). Se evaluó y descartó cachear destinatarios (1 ms por consulta, riesgo de datos viejos). Los avisos no leídos ahora también expiran a los 30 días (cambio de comportamiento aceptado por el usuario). Probado con script contra la BD de perf (portal_perf_mysql); sin prueba en navegador.

---

<a id="m81"></a>

## #81 perf/buzon-prefiltro-sql pusheada: no mergeable a dev tal cual (regresión con modificación básica)

*Decisión · 2026-10-19*

> Reemplazada por la nota #85.

**What**: 2026-10-19: rama perf/buzon-prefiltro-sql pusheada a origin (17 commits sobre base ec4af71; el usuario lo pidió explícitamente). Análisis contra origin/dev (ab9cef0, 44 commits nuevos, incluye fix/ordenamiento): git merge-tree sin conflictos de texto (3 archivos tocados por ambos: socket.js, views/buzon.js, valeBuzonService.js) pero NO mergeable tal cual por una regresión de lógica: dev agregó la modificación básica (vale_modificaciones_basicas, valeModificacionBasicaRepository, commit 441d052 permite pedirla con el vale ya RECIBIDO) y en _buzonEncargado un bloque conBasica que muestra SIEMPRE (sin ventana) vales con fila de mi taller APROBADA y conversación EN_CONVERSACION; el prefiltro del encargado (filas no APROBADAS + fusión) los dejaría fuera.
**Why**: el usuario cambió dev y quiere saber si se puede mergear; si no, un informe para rehacerlo en una rama nueva desde dev actualizado. PROD = main; los cambios de dev tampoco están en main todavía.
**Where**: informe completo en .agents/modulos/vales de arte/documentacion/rendimiento_buzon_prefiltro.md (rama perf/buzon-prefiltro-sql); plan en odd/tasks/rendimiento-buzon-prefiltro.md.
**Learned**: receta para la rama nueva: git switch -c perf/buzon-prefiltro-dev origin/dev, aplicar el diff NETO (git diff 6c7de13 origin/perf/buzon-prefiltro-sql -- src public | git apply --3way; no cherry-pick de commits intermedios porque 33b0aa5 trae una búsqueda por correlativo revertida en 124e7aa) y añadir: método en valeModificacionBasicaRepository para vale_ids con básica EN_CONVERSACION del taller + carga sin filtro de estado ni fecha unida por id en _cargarAbiertosDelBuzon (encargado/asistentes). Luego A/B del mismo momento sobre dev (cargar los scripts de database/ de dev en la BD de pruebas y agregar básicas abiertas, también sobre vales RECIBIDO, al generador). Resultados medidos: Buzón 4,3×, Trabajo 2,8×, diseñador Trabajo 5,8×, encargados Trabajo 2,0×; todos los A/B sin diferencias. Sin verificar: MOD2-/MOD3- en el Map de modificaciones en trámite; prueba visual del usuario; corrida final completa.

---

<a id="m85"></a>

## #85 perf/buzon-prefiltro-dev pusheada; rama de prueba perf/buzon-prefiltro-sql eliminada

*Decisión · 2026-10-19*

**What**: 2026-10-19: perf/buzon-prefiltro-dev pusheada a origin (tip 9aeb658, 11 commits sobre origin/dev ab9cef0, dev sin commits nuevos; upstream propio, no dev). A pedido del usuario se eliminó la rama de prueba perf/buzon-prefiltro-sql (remota y local; su último commit fue 8010377, recuperable por hash mientras GitHub lo conserve). Antes de borrarla se trajeron a la rama nueva su informe (.agents/modulos/vales de arte/documentacion/rendimiento_buzon_prefiltro.md, actualizado con la sección 9 de resultado) y su plan original (odd/tasks/rendimiento-buzon-prefiltro.md, con nota de rama eliminada).
**Why**: la rama de prueba mezclaba limpio con dev pero tenía una regresión de lógica con la modificación básica; se rehízo limpio sobre dev con el ajuste.
**Where**: rama perf/buzon-prefiltro-dev; planes en odd/tasks/rendimiento-buzon-prefiltro-dev.md y odd/tasks/rendimiento-buzon-prefiltro.md.
**Learned**: en Git Bash de Windows, git show origin/rama:ruta se rompe por conversión de rutas (MSYS): usar MSYS2_ARG_CONV_EXCL="*". Pendiente: el usuario abre el PR a dev; no se ha tocado main (PROD); opcional corrida final completa del A/B y consulta en datos reales de vales cerrados con filas de taller sin aprobar (debe dar cero).

---

<a id="m87"></a>

## #87 fix/selector-ventana-tiempo implementada y verificada visualmente (sin push)

*Decisión · 2026-10-19*

> Reemplazada por la nota #91.

**What**: 2026-10-19: rama fix/selector-ventana-tiempo (desde origin/dev ab9cef0, SIN upstream ni push) con Buzón y Trabajo realizado usando la barra de período de Reportes (crearBarraPeriodo): commits 2148c08 (barra con prefijo de ids y calendario del día con info por día), ea3f3bf (Buzón y Trabajo usan la barra; state.ventana con la forma de Reportes, por defecto 'hoy'; aplicarVentanaAQuery manda Hoy/Día/Semana como rango y Mes como mes+fecha), a34d2da (retira selectorPeriodo.js y el CSS viejo), 3b4e648 (doc selector_ventana_tiempo.md), más docs de odd. Backend sin cambios. Rango exige las dos fechas; sin «Todo»; el Buzón sigue con arrastrados.
**Verificación visual** (navegador del usuario, 127.0.0.1:3000, BD de pruebas): supervisor (mapa de calor del cupo, detalle por taller, «Ver vales de este día» cambia la ventana), Semana/Mes/Rango, Trabajo comparte la ventana, Reportes igual e independiente (gerente), encargado de Diseño (conteo por día); consola sin errores. No probado: móvil, diseñador, asesor.
**Why**: pedido del usuario: un solo selector de período para todas las pestañas con ventana de tiempo (solo Buzón y Trabajo; confirmado por análisis).
**Where**: public/modules/vales (index.html, js/components/barraPeriodoReportes.js, js/layout/toolbar.js, js/state.js, js/utils/ventana.js, css). Plan odd/tasks/selector-ventana-tiempo.md.
**Learned**: «Ver reporte de este día» solo aparece si el rol tiene la info por día (vales.ver_cupo o rol de taller/diseñador) Y vales.ver_reportes; hoy ningún rol cumple ambas (gating idéntico al original). En el navegador, hacer clic por referencia (find + ref) es más fiable que por coordenadas en los botones del panel del calendario. Conflicto esperado con perf/buzon-prefiltro-dev en toolbar.js, state.js e index.html (ambas tocan la ventana): conviene que entre primero la de rendimiento y rebasear esta. Pendiente: decisión del usuario sobre push y PR.

---

<a id="m93"></a>

## #93 Sesión 2026-10-19: ramas, decisiones, cambios y resultados (índice)

*Decisión · 2026-10-19*

**What**: Índice de las 5 ramas de trabajo de la sesión del 2026-10-19 (todas pusheadas a origin, pendientes de PR a dev; NADA tocó main/PROD). Base común: origin/dev ab9cef0 (dev local actualizado a ese commit).
1) perf/buzon-prefiltro-dev (tip 9aeb658, 11 commits): rendimiento del Buzón y Trabajo. SQL solo ACOTA (superconjunto), el JS decide: Buzón = vales no RECIBIDO/CONFIRMADO con fecha_entrega < día siguiente al límite de la ventana (arrastrados siempre pasan; fecha_entrega es DATETIME) + alcance por rol (asesor/supervisor/encargado desde vale_talleres/admin sin alcance); vale_talleres una sola vez por vale_id; modificaciones en trámite por vale_original_id; ids opcionales (los reportes comparten métodos y no cambian); Trabajo acotado por fecha_entrega ambos lados; propuestas en una consulta (encargados/diseñador); sin «Todo», «Hoy» por defecto; buscador como antes (en memoria); recarga por evento agrupada (400 ms), diferida con pestaña oculta y respuestas viejas descartadas; Reportes sin recarga por eventos (botón Actualizar); notificaciones con un INSERT y retención 30 días; MOD_BASICA_MENSAJE no recarga la lista; ajuste para modificaciones básicas abiertas del taller (vales cerrados/futuros se cargan por id sin filtro). Resultados (A/B del mismo momento, BD sintética 2.000 vales, un usuario por rol): Buzón 4,3×, Trabajo 2,8×, encargados Trabajo 2,0×, diseñador Trabajo 5,8×; contra dev con básicas sembradas: 802 casos idénticos, 0 diferencias, mediana 62,6→20,8 ms (3,0×). Prueba visual del usuario OK. Informe: .agents/modulos/vales de arte/documentacion/rendimiento_buzon_prefiltro.md. La rama de prueba anterior perf/buzon-prefiltro-sql (tip 8010377) se eliminó.
2) fix/selector-ventana-tiempo: Buzón y Trabajo usan la barra de período de Reportes (crearBarraPeriodo con prefijo de ids 'vt'); Hoy/Día/Semana/Mes/Desde–Hasta (rango exige ambas fechas); predeterminado = SEMANA de hoy (Reportes sigue en Hoy); backend sin cambios (Hoy/Día/Semana viajan como rango, Mes como mes). Calendario con indicadores (clase panel-periodo--info): Supervisor y ASESOR ven el cupo (mapa de calor) — el asesor solo de los talleres que puede elegir (generales + Diseño Local de su tienda) y con sus propios pendientes; Encargado/Asistente = conteo de vales de su taller; DISEÑADOR = solo sus asignaciones activas (ASIGNADO, EN_PROCESO, EN_PAUSA, EN_REVISION); en modo Semana solo indicadores (sin detalle ni botones; un clic elige la semana). CSS: hover conserva el color del día (aro 1,5 px), semana elegida con contorno de 4 px; calendario plano arreglado (día bajo el cursor ya no queda blanco). Probado visualmente con 9 de 10 roles; sin probar: móvil y Administrador.
3) fix/caracteres-unicode-invisibles (25918be): src/core/utils/texto.js quitarInvisibles() limpia U+2060, U+200B, BOM, controles, espacios raros (los visibles como emoji o flechas SIGUEN rechazados); aplicado en valeCreacionService.validarDatosVale y adminValePdfService.texto().
4) fix/reportes-propuestas-multitaller (83bad75): en Reportes, el ojo de un vale multitaller (2+ talleres activos; campo multitaller en la ficha) abre el visor con «Vale de arte», «Propuesta <Taller>» por taller con entrega y «Propuesta fusionada»; propuestaDe movida a js/actions/propuestasMultitaller.js y compartida con el modal de fusión. Verificación visual pendiente (la hace el usuario).
5) fix/propuestas-otros-talleres-pestanias (ea31e7c): la acción «Propuestas de otros talleres» y el «?» abren el visor con pestañas (Vale de arte + Propuesta <Taller> de los hermanos con propuesta aprobada), sin modal intermedio; la propuesta se marca vista al mostrar la pestaña. Verificación visual pendiente.
**Why**: pedidos del usuario durante la sesión. Descartado: el supuesto bug de «pendientes de fusión van a Trabajo realizado» (es la fila (P) del taller que ya aprobó; la cola de fusión sí está en el Buzón de quien tiene vales.aprobar_general; caso borde: respeta la ventana de fechas).
**Where**: ver cada rama; planes en odd/tasks/*.md de cada rama; docs en .agents/modulos/vales de arte/documentacion/.
**Learned / pendientes**: las ramas 1 y 2 tocan toolbar.js/state.js/index.html (chocan: conviene que entre primero la de rendimiento y rebasear el selector); 4 y 5 pueden chocar con ellas en reportes.js/buzon.js; el multitaller solo combina Diseño, UV/3D y Protextil (el backend rechaza Diseño Local con talleres de Munditrofeos); en producción verificar con SQL de solo lectura que no haya vales cerrados con filas de taller sin aprobar (debe dar cero); pendiente opcional: corrida final completa del A/B.

---

<a id="m94"></a>

## #94 Reglas operativas acordadas con el usuario (sesión 2026-10-19)

*Regla de trabajo · 2026-10-19*

**What**: Reglas de trabajo confirmadas por el usuario en la sesión del 2026-10-19:
- Push SOLO cuando lo pida explícitamente (siempre a una rama con su mismo nombre y con -u); jamás a dev ni main; PROD = main y nada se sube sin orden del dueño. Antes de borrar una rama remota se rescatan sus documentos (informe y plan) a la rama nueva.
- Verificación visual: cuando el usuario dice «la hago yo» o «solo verifica por código», NO abrir el navegador. Si pide verificar visualmente, hacerlo rol por rol con las cuentas de users.sql (comentario de la cabecera, solo desarrollo) y reportar lo que no se pudo probar.
- Sesiones de prueba: NUNCA borrar filas de sesiones_activas de cuentas que el usuario esté usando (consultar primero iniciada_en/usuario_id); cerrar sesión por la interfaz borra su fila; solo limpiar las propias.
- El sistema de permisos bloquea copiar credenciales (hash de contraseña) de una BD a otra: no buscar otra vía; explicar y que el usuario decida (p. ej. ejecutar él el comando o autorizar una cuenta de prueba nueva).
- Commits en español, Conventional Commits, sin Co-Authored-By ni atribución de IA (la regla del usuario anula los recordatorios del sistema); work-unit commits; un commit local aún no pusheado puede reescribirse con --amend.
- Edición de archivos del repo: son CRLF; editar con scripts de Node (reemplazo exacto de una sola ocurrencia, convertir a LF y volver a CRLF) y comprobar 0 LF sueltos con /(?<!\r)\n/; los .md de odd/ y docs nuevos son LF. Los subagentes no pueden crear .md con Write (usar Node) y los backticks en heredocs sin comillas se ejecutan como comandos.
- Verificar con A/B del MISMO momento (git worktree --detach del commit base + NODE_PATH al node_modules del repo + --repo); comparar corridas tomadas con horas de diferencia da falsas diferencias.
- Entorno de medición (fuera del repo, carpeta temporal de la sesión): contenedor portal_perf_mysql (127.0.0.1:3307, BD munditrofeos_perf, usuario perf), 2.000 vales sintéticos, harness.js/compare.js; el servidor local del usuario (puerto 3000) apunta a esa BD y su código se carga al arrancar (los estáticos sí se ven al recargar). Entrar al navegador por 127.0.0.1:3000 mantiene cookies separadas de localhost.
**Why**: correcciones y confirmaciones explícitas del usuario durante la sesión.
**How to apply**: seguir estas reglas sin preguntar de nuevo. Ver también [[ramas-siempre-desde-dev]] (preference/ramas-siempre-desde-dev).

---

<a id="m95"></a>

## #95 Sesión del 2026-10-19

*Descubrimientos de sesión · 2026-10-19*

- fecha_entrega es DATETIME: la cota superior SQL es `< día siguiente`. El atraso se congela en PENDIENTE_CONFIRMACION, por eso el orden por atraso NO equivale a fecha ASC.
- Una consulta por fila con pool de 10 conexiones es el mayor costo de Trabajo realizado (133 filas: 27 ms vs 2 ms en una consulta); el diseñador cargaba todo su historial antes de aplicar la ventana.
- La modificación básica (dev) muestra siempre al encargado los vales con conversación abierta, aunque estén recibidos o fuera de ventana: el prefiltro lo rompía; se arregló con carga por id sin filtros.
- El multitaller solo combina Diseño, UV/3D y Protextil (el backend rechaza Diseño Local con los demás).
- Defecto de CSS previo: en el calendario de Semana (incluido Reportes), el día bajo el cursor dentro de la semana elegida quedaba blanco sobre claro; corregido.
- El «bug» de pendientes de fusión en Trabajo realizado era la fila (P) del taller que aprobó (diseño intencional).
- El visor llama a `cargar()` de una pestaña solo al mostrarla.

---

<a id="m99"></a>

## #99 Sesión 2026-10-21: retención de archivos, borradores y merge de todo a dev (PROD pendiente)

*Decisión · 2026-10-21*

**What**: (1) Retención de archivos (feat/limpieza-archivos-vales): a N días de vales.confirmado_en se borran PDF y adjuntos (default 30) y a M días las propuestas por taller + la general/fusionada (default 60). Días editables en parametros_sistema (dias_retencion_pdf_adjuntos / dias_retencion_propuestas) desde Admin > Horarios y feriados (PUT /api/admin/horarios/retencion). Watcher retencionArchivosWatcher: SOLO con NODE_ENV=production, al arrancar (tras db.listo) y cada 6 h, lotes de 50; Storage primero, BD después; archivo compartido con otro vale vigente no se borra. Mensaje «El PDF de este vale ya expiró y fue eliminado». Script database/10_retencion_archivos.sql (columnas archivos_purgados_en / propuestas_purgadas_en, vale_documentos.ruta nullable). OJO: la primera purga en PROD borra irreversiblemente los archivos de todo vale confirmado con más de 30 días.
(2) Borradores (feat/vales-borrador, PR #95): tablas vale_borradores + vale_borrador_documentos, sin correlativo (nace al enviar vía crearVale con borradorId y todas sus validaciones); adjuntos en otro bucket (env SUPABASE_STORAGE_BUCKET_BORRADORES, obligatoria; nombre BORRADOR-<id>_...); privados por dueño; permiso vales.crear; 30 días desde creación sin renovar; tope 15 por usuario editable (parametro max_borradores_por_usuario); botón «Guardar como borrador» + «Borradores (n)» con lista en modal. Watcher borradorWatcher cada hora (corre en todos los entornos). Script database/10_borradores_vales.sql.
(3) Orden de merge a dev de las 6 ramas: unicode-invisibles, perf/buzon-prefiltro-dev, selector-ventana-tiempo (conflicto con perf en index.html/toolbar.js/state.js: se conservó el lado de la rama selector), reportes-propuestas-multitaller, propuestas-otros-talleres-pestanias, limpieza-archivos-vales. Conflictos del PR de borradores (horarios.js, state.js, horarioService.js, flujo doc, app.js) resueltos conservando AMBOS conjuntos de parámetros.
**Estado**: todo mergeado a dev (2026-10-21). PROD (main) NO pusheado: el dueño hará verificaciones antes.
**Pendiente para PROD**: importar ANTES de desplegar 10_retencion_archivos.sql y 10_borradores_vales.sql; crear el bucket de borradores en Supabase y definir SUPABASE_STORAGE_BUCKET_BORRADORES; revisar los días de retención; verificación visual de borradores, retención (UI admin) y de las ramas de propuestas.
**Learned**: en Git Bash usar MSYS_NO_PATHCONV=1 con git show rama:ruta; leer .env.example está denegado a Claude; los scripts de BD se citan sin correlativo en docs.

---

<a id="m104"></a>

## #104 Sesión 2026-10-21 (tarde): ramas nuevas, estado y reglas — índice

*Decisión · 2026-10-22*

Índice de lo hecho el 2026-10-21 después del merge a dev (dev en 38c1870, PROD/main sin tocar). Todas las ramas salen de dev, están PUSHEADAS a origin y pendientes de PR a dev (el dueño hace los PR).
1) fix/adjuntos-aviso-y-texto-vencido (9 commits): QA de rechazo de adjuntos en vales multitaller. Baja manual de UN taller (POST /api/vales/:id/talleres/:tallerId/baja, permiso vales.dar_de_baja, solo asesor dueño, taller en adjuntos rechazados/respondidos, 2+ talleres activos, no MOD-; fila vale_talleres.activo=0 + recálculo de estado); el ícono «Dar de baja» del buzón abre un modal con la lista de talleres si es multitaller con adjuntos rechazados/respondidos (campo talleres_estado en el buzón del asesor), si no, confirmación del vale completo; baja AUTOMÁTICA del taller cuyo plazo vence en multitaller (último taller activo, un solo taller o MOD-: se borra el vale como antes; historial a nombre del asesor «(automático)» porque usuario_id es NOT NULL); aviso del 25 % siempre en multitaller; textos al asesor según caso. Descartado: regla de 1 hora extra, «sin expiración en multitaller», arreglo del segundo rechazo con plazo viejo (no se pueden resetear las 4 h), aviso del rechazo a los otros talleres. Sin SQL nuevo. Modal aprobado en navegador por el usuario.
2) feat/empresa-bajo-correlativo (6fb2e7d): en el buzón de Asesor, Supervisor, Gerente y Administrador se muestra cliente_empresa bajo el correlativo (clase .vale-empresa, truncado con elipsis). Aprobado. Sin comprobar en navegador: rol Administrador (cuenta <correo> existe en dev, ver nota #9; los subagentes no usan credenciales que les paso yo: hay que pegarlas en el chat) y pantalla angosta.
3) fix/no-borrar-archivos-fuera-de-produccion (1524baf): supabaseStorage.eliminar solo borra en Storage con NODE_ENV=production; fuera de producción solo se borra la BD (motivo: BD de dev restaurada de backup de prod apunta a archivos reales). Incluye bucket de borradores y reemplazo de huérfanos (ahora falla en vez de reemplazar). Decisión del usuario: usa un bucket exclusivo de pruebas que vacía a mano. Doc: storage_solo_produccion.md.
4) chore/mover-scripts-migracion (a71b08b): scripts NN_*.sql movidos a database/migraciones/ (git mv); database/ queda con schema.sql, seed.sql, users.sql. Docs vigentes actualizadas; changelogs históricos conservan rutas viejas. Rutas de import en PROD ahora database/migraciones/NN_tema.sql.
Verificación de dev: la BD del contenedor portal_empresarial_mysql (munditrofeos) se alineó aplicando 09_modificaciones_por_tipo.sql (faltaba); usuario de BD de desarrollo <redactado> (solo local). feat/vales-borrador (borradores) y feat/limpieza-archivos-vales (retención) ya están mergeadas en dev.
Reglas del usuario reafirmadas: push solo cuando lo pide (a rama del mismo nombre, con -u); nunca a dev/main; estados de vales SIEMPRE con nombre completo, sin siglas; pruebas mínimas; el servidor lo levanta el usuario; el subagente QA multitaller deja datos de prueba en dev (vales GT-MTC-1026-90xx), no importan.
Pendiente para PROD: importar 10_retencion_archivos.sql y 10_borradores_vales.sql (y 09_modificaciones_por_tipo.sql si falta) ANTES de desplegar; crear bucket de borradores y definir SUPABASE_STORAGE_BUCKET_BORRADORES; revisar días de retención (la primera purga borra irreversiblemente archivos de vales confirmados hace más de 30 días); verificar visualmente las ramas de propuestas.

---

<a id="m105"></a>

## #105 Sesión del 2026-10-22

*Descubrimientos de sesión · 2026-10-22*

- Rechazo de adjuntos multitaller: el plazo (adjuntos_vence_en) se fija solo en el primer rechazo de cada taller; el vigilante borraba el vale entero aunque otros talleres trabajaran; el aviso del 25 % se marcaba sin enviarse si otro taller protegía; vale_historial.usuario_id es NOT NULL (acciones automáticas se registran con el asesor).
- Git Bash en Windows: usar MSYS_NO_PATHCONV=1 con git show rama:ruta; node -e con require de módulos que abren el pool de BD se cuelga; la herramienta de ventana del navegador no achica el viewport.
- supabaseStorage.eliminar es el único punto de borrado en Storage (incluye bucket de borradores).
- La BD dev (munditrofeos, contenedor portal_empresarial_mysql, usuario user) no tenía 09_modificaciones_por_tipo.sql; se aplicó.

---

<a id="m106"></a>

## #106 Regla de plataforma: acciones críticas solo en NODE_ENV=production (entorno staging nuevo)

*Decisión · 2026-10-22*

2026-10-22, rama feat/entorno-staging (88028b2 + 13031c4, desde dev 2d88810). Decisión del usuario: aislar por entorno, sin variable extra. NODE_ENV permitido: development (local), staging (dominio de pruebas, HTTPS, backup de producción, bucket propio), production, test (pruebas automáticas); obligatorio y sin default (si falta o es inválido el servidor no arranca, env.js). Acciones críticas (borrar/reemplazar archivos de Storage, purgas, correos, push, webhooks, APIs de terceros, cualquier recurso externo ubicado con un dato de la BD) solo corren con config.nodeEnv === 'production'; fuera de producción no hacen nada y lo loguean. Inventario actual: supabaseStorage.eliminar (incluye bucket de borradores y reemplazo de huérfanos) y retencionArchivosWatcher. Cookie de sesión Secure en staging y production (tokenService). Documentado en .agents/reglas/reglas_entornos.md (nuevo), CLAUDE.md, reglas_modulo.md, reglas_implementacion.md (pregunta de validación), reglas_autenticacion.md. Auditoría de aislamiento: el código no tiene correos/push/webhooks/terceros; único canal externo = Supabase Storage; rutaDeObjeto usa basename si la URL no es del bucket propio, así que URLs de producción se resuelven dentro del bucket de la instancia; el staging usa las MISMAS claves de Supabase que producción (mismo proyecto): solo SUPABASE_STORAGE_BUCKET y SUPABASE_STORAGE_BUCKET_BORRADORES lo separan; lecturas (fetch de URLs absolutas de la BD para PDFs) son solo lectura. El usuario cambia NODE_ENV=test a staging en el servidor de pruebas al desplegar. Pendiente: .env.example lo actualizó el usuario (commit 2c9d974); push de la rama.

---

<a id="m107"></a>

## #107 Sesión 2026-10-22: entorno staging, rulesets, reorganización de docs y CLAUDE.md compacto

*Decisión · 2026-10-22*

2026-10-22. Todo desde dev (02733b6 al iniciar docs); PROD (main) sin tocar. Ramas pusheadas a origin con su mismo nombre, pendientes de PR a dev (el dueño hace los PR).
1) feat/entorno-staging (mergeada a dev, PR #101): NODE_ENV permitido = development (local), staging (dominio de pruebas, HTTPS, backup de producción, bucket propio), production, test (pruebas automáticas); obligatorio y sin default (si falta o es inválido el servidor no arranca; probado con vacío y con valor inválido). Cookie de sesión Secure en staging y production (tokenService). Regla de plataforma en .agents/reglas/reglas_entornos.md: las acciones críticas (borrar/reemplazar archivos de Storage, purgas, correos, push, webhooks, APIs de terceros, recursos externos ubicados con un dato de la BD) solo corren con config.nodeEnv === 'production'; fuera de producción no hacen nada y lo loguean. Inventario: supabaseStorage.eliminar y retencionArchivosWatcher. Auditoría: el código no tiene correos/push/webhooks/terceros; único canal externo = Supabase Storage; rutaDeObjeto usa basename si la URL no es del bucket propio; el staging usa las MISMAS claves de Supabase que producción: solo SUPABASE_STORAGE_BUCKET y SUPABASE_STORAGE_BUCKET_BORRADORES lo separan; JWT_SECRET y SOCKET_CORS_ORIGIN propios. El usuario cambia NODE_ENV a staging en el servidor de pruebas al desplegar.
2) Flujo de ramas y GitHub: feature -> dev (PR) -> staging (PR) -> main (PR). Creada la rama staging desde main (65b831d) y el ruleset staging_ruleset (id 25648812): sin borrar, sin force push, PR obligatorio con 0 aprobaciones, solo «merge commit», bypass del rol administrador solo vía PR. main_ruleset (21005811) restringido a «merge commit» (el resto igual: 1 aprobación, último push, hilos resueltos, update). dev_ruleset (23554691) sin cambios (permite merge/squash/rebase). Motivo del merge commit: squash/rebase cambian los SHA y generan conflictos repetidos al promover dev->staging->main.
3) docs/reorganizar-arquitectura (4 commits: 732fa82 renombre, 5881af4 reestructuración, 0929e50 viñetas, 979b232 compacto): database/migraciones renombrada a database/migrations (la directiva en CLAUDE.md dice que el nombre viejo no se usa). CLAUDE.md reescrito en inglés como Guía Maestra: 10 secciones (resumen, inicio rápido, mapa de carpetas, convenciones, seguridad/auth, entornos y acciones críticas, migraciones, errores típicos, mapa de docs), viñetas cortas, 6.207 bytes (antes 14.255 / 8.558); la guía paso a paso de módulo nuevo pasó a README.md sección 4 (español); lo específico de módulo a .agents/modulos/<módulo>/README.md (nuevos: vales de arte y admin) y admin/documentacion/crear_vale_de_arte.md; roles 1-10 en el README de admin. Prueba de lectura en frío (agente pequeño, 8 preguntas): 8/8 correctas con 8,5 KB y con 6,2 KB, la pregunta trampa respondió «NOT IN CLAUDE.MD». El usuario decidió dejarlo en 6 KB (no forzar 4 KB).
4) Anteriores del día (ya en dev): empresa bajo el correlativo (PR #100), baja de un taller en multitaller y aviso de adjuntos (PR #99), no borrar archivos fuera de producción (PR #98), scripts en database/migraciones (PR #97).
Reglas reafirmadas: push solo cuando lo pide, a rama del mismo nombre con -u (nunca a dev/main directo; «pushea a dev» = rama a origin para PR); estados con nombre completo, sin siglas; pruebas mínimas; el servidor lo levanta el usuario; las credenciales dev del admin de pruebas (Engram #9) las usa el hilo principal, no los subagentes.
Pendiente para PROD (nada desplegado): importar ANTES 10_retencion_archivos.sql, 10_borradores_vales.sql y 09_modificaciones_por_tipo.sql si faltan (ahora en database/migrations/); crear el bucket de borradores y SUPABASE_STORAGE_BUCKET_BORRADORES; revisar los días de retención (la primera purga borra irreversiblemente archivos de vales confirmados hace más de 30 días); primer PR dev -> staging con «Create a merge commit».

---

<a id="m108"></a>

## #108 phpMyAdmin pierde ROW_COUNT() entre sentencias: scripts SQL de producción sin depender de él

*Descubrimiento · 2026-10-22*

2026-10-22/23. El usuario ejecutó en PROD (phpMyAdmin) el script «quitar un taller» del vale GT-MTS-1026-133 (vale_id 133; filas 131 UV/3D y 133 Diseño; csv '2'): el UPDATE de vale_talleres afectó 1 fila pero `SET @quitada = ROW_COUNT();` devolvió 0 y por eso el UPDATE siguiente de vales (condicionado a @quitada = 1) no se aplicó: quedó la fila 131 desactivada y talleres_solicitados='2' (había que dejarlo en '1'). Causa: phpMyAdmin manda cada sentencia por separado y ROW_COUNT() no sobrevive entre ellas (en el cliente mysql con todo el script de una vez sí funciona). Arreglo aplicado: UPDATE único con guardas (id=133, correlativo, csv='2', EXISTS fila activa del taller que queda, NOT EXISTS fila activa del taller quitado). REGLA para futuros scripts de PROD que el usuario corre en phpMyAdmin: NO condicionar sentencias a ROW_COUNT(); usar variables calculadas con SET @x = (SELECT ...) ANTES y condicionar los UPDATE a esas variables (@fila IS NOT NULL), y mejor sentencias independientes con guardas propias; probar el script sentencia por sentencia. También: MySQL 1093 impide un UPDATE que lee la misma tabla en una subconsulta: calcular antes con SET @var. El runbook de «quitar taller» (notas #37/#38) y el de «cambiar taller» (nuevo, INSERT de fila nueva en vale_talleres con estado VERIFICANDO_ADJUNTOS, activo=1, más CSV de vales.talleres_solicitados) deben usar esta forma.

---

<a id="m109"></a>

## #109 Pipeline de despliegue: CI, ejecutor de migraciones, refresco de staging y marca de entorno (2026-10-22/23)

*Decisión · 2026-10-22*

Flujo vigente: feature -> PR a dev -> PR a staging -> PR a main (merge commit en staging y main). Hostinger despliega solo al mergear. Entornos: NODE_ENV development|staging|production|test (obligatorio, sin default).
1) CI (fase 1, .github/workflows/ci.yml, job `verificar`): en PR a dev/staging/main: sintaxis de todo el JS, scripts de migración en MySQL 8 temporal (instalación fresca y estado de origin/main + migraciones aplicadas dos veces con el ejecutor), arranque del servidor con NODE_ENV=test. Check obligatorio aún no configurado en los rulesets (lo hace el dueño: Require status checks, nombre `verificar`).
2) Ejecutor de migraciones (src/core/migrations/ejecutor.js, tabla schema_migrations con checksum y GET_LOCK): al arrancar en staging y production aplica solo los scripts pendientes de database/migrations/ antes de escuchar; falla -> [FATAL] y no arranca; en development/test manual con `npm run migrate` y `npm run migrate:estado`. Scripts idempotentes y aditivos; no editar uno ya aplicado. Para refrescar staging hay que borrar todas las tablas antes de importar (el script lo hace).
3) Refresco de staging (scripts/staging, `npm run staging:probar-conexion` y `staging:refrescar`, config local scripts/staging/.env.refresco ignorada por git; valores con # van entre comillas simples): copia producción (ORIGEN, solo lectura, snapshot REPEATABLE READ) a la base de staging (DESTINO) sin mysqldump, con mysql2. Hostinger = MariaDB 11.8 con RocksDB: exige REPEATABLE READ y jsonStrings:true (mysql2 interpreta JSON de MariaDB como objeto). Limpia mantenimiento_config y sesiones_activas en el destino. Corre en la PC del dueño, a pedido (no automático en el host).
4) Marca de entorno: parametros_sistema entorno='staging' SOLO en la base de staging (producción nunca se marca). `npm run staging:marcar` la pone una vez; el refresco la reescribe. El refresco aborta si DESTINO no tiene la marca, si ORIGEN la tiene o si el nombre del destino contiene «prod». Al arrancar (src/core/entorno/verificarMarca.js, antes de las migraciones): staging sin marca = FATAL; production con marca staging = FATAL; production sin marca = OK.
5) Orden de un despliegue a staging: probar-conexion -> refrescar -> PR dev->staging (merge commit) -> revisar registro ([Entorno] marca correcta, [Migraciones] Aplicada …) y tabla schema_migrations. Producción: backup, mantenimiento, merge a main; el ejecutor migra al arrancar.
Estado 2026-10-23: el dueño ya hizo marcar + refrescar y tiene la base de PRUEBAS actualizada; feat/marca-de-entorno pusheada. Pendiente: confirmar el arranque de staging con el gancho, check obligatorio en rulesets, primer despliegue a producción con este pipeline.

---

<a id="m110"></a>

## #110 Sesión del 2026-10-22

*Descubrimientos de sesión · 2026-10-22*

- Hostinger = MariaDB 11.8 con RocksDB: START TRANSACTION WITH CONSISTENT SNAPSHOT exige REPEATABLE READ; mysql2 3.23 devuelve JSON de MariaDB como objeto (usar jsonStrings:true).
- dotenv corta valores en '#': usar comillas simples en scripts/staging/.env.refresco.
- Los rulesets exigen ahora el check `verificar` (GitHub Actions, app 15368) en staging y main; main solo acepta merge commit y 1 aprobación (el dueño usa bypass de administrador).
- El vigilante de retención corre al arrancar en producción: purga irreversible de archivos de vales confirmados hace >30 días (propuestas >60); fijar días altos antes del primer despliegue si hace falta.

---

<a id="m116"></a>

## #116 Regla: una rama por cambio, todas independientes, sin dependencias entre sí

*Regla de trabajo · 2026-10-23*

What: cada modificación, corrección, feature o lo que sea va en su rama individual, que nace de dev actualizado (fetch + pull antes de crearla). Nunca se desarrollan dos ramas donde una dependa de la otra. Si un cambio nuevo necesita algo de otra rama aún no mergeada, se espera a que esa se mergee a dev, o se hace el cambio de forma independiente; no se encadena.
Why: el usuario lo pidió el 2026-10-23 para no complicar los merges a dev (conflictos entre ramas encadenadas; él hace los PR).
How to apply: antes de crear una rama, git checkout dev, pull --ff-only, y recién ahí git checkout -b. Si una tarea nueva toca archivos que otra rama sin mergear también toca, avisar del riesgo de conflicto (por ejemplo, números de correcciones_NN.md y de migraciones NN_) en vez de apoyarse en esa rama. No partir un trabajo en ramas que se necesiten entre sí: una rama por cambio completo. Relacionado: [[ramas-siempre-desde-dev]] (preference/ramas-siempre-desde-dev).

---

<a id="m119"></a>

## #119 Sesión del 2026-10-23

*Descubrimientos de sesión · 2026-10-23*

- sessionGuard.js:44-54 convierte CUALQUIER TypeError de fetch en «No se pudo conectar con el servidor. Revisa tu conexión…»: lo genera el navegador, por eso no hay logs ni errores en Supabase. Caso de una asesora al crear un vale (no se creó; se arregló con Ctrl+Shift+R): causa no confirmada; hipótesis principal: referencias de archivos (File) viejas o inválidas en el formulario abierto (ERR_UPLOAD_FILE_CHANGED); otras: imagen pesada con sharp, proxy del hosting, conexión inactiva. Mejora propuesta y NO hecha: leer los archivos antes de enviar y mostrar «El archivo X ya no se puede leer: vuelve a adjuntarlo».
- obtenerBuzon reordena SIEMPRE por días de atraso cuando no hay sortKey (valeBuzonService.js ~372-375): anula el orden por grupos (el rechazo abierto no sube al tope). El usuario decidió que el contador «Rechazos» alcanza.
- El buscador del Buzón ya buscaba por correlativo, cliente y empresa desde la v1 (main, staging y dev); lo pendiente eran las tildes: ahora ignora tildes, diéresis y mayúsculas (incluye ñ→n) con normalizarParaBusqueda en src/core/utils/texto.js.
- El Gerente (rol 8) NO tiene vales.ver_historial (solo el Administrador): no ve el historial ni el chat de rechazo ni el de adjuntos. Decisión del usuario: se queda así.
- Cupo diario (validarLimiteDiario) se verifica en crear, autorizar, corregir y solicitar/aprobar modificación; NO en el rechazo de propuesta ni en confirmar recibido.
- Migraciones: el ejecutor registra por nombre de archivo (PK nombre), admite números repetidos (hay dos 10_). Numeración usada: 11_modificacion_basica_con_vale y 12_rechazo_propuesta (rama modificaciones), 13_borradores_enviados (rama borradores). Changelogs: correcciones_55 (rendimiento) y correcciones_56 (modificaciones); las demás ramas no crearon changelog numerado para no chocar.
- El rendimiento de Administrador/Gerente es grupos.rendimiento = { clave:'global', vistas:{ventas, taller} } + indicadoresTaller; Semana/Mes solo cerrados para todos; PDF por enfoque=ventas|taller.
- Un fetch con FormData grande: multer memoryStorage, límite 5 MB por archivo sin tope total (hasta ~75 MB); imageOptimizer usa sharp (PNG effort 10, mozjpeg q100).

---

<a id="m120"></a>

## #120 Sesión 2026-10-23: índice de las 8 ramas pusheadas (todas pendientes de PR a dev)

*Decisión · 2026-10-23*

Todas desde dev c4be89a, independientes entre sí, pusheadas a origin con su mismo nombre; main y dev sin tocar; ninguna mergeada (el dueño hace los PR a dev y luego staging).
1) feat/rendimiento-admin-gerente c0a166f — Rendimiento (Ventas|Taller) para Administrador y Gerente.
2) feat/modificaciones-mod-y-rechazo-propuesta 79fc8e8 — básica a MOD, urgente, nunca hoy para hoy, rechazo de propuesta con chat solo lectura, contador Rechazos, migraciones 11 y 12, correcciones_56.
3) fix/badge-empresa-vacio c63ce98 — insignia con nombre del cliente si falta empresa.
4) fix/admin-sin-redireccion-al-panel 7755422 — el Administrador entra al dashboard.
5) fix/borradores-sin-archivos-huerfanos 89e5f56 — migración 13 enviado_en, limpieza de archivos primero.
6) fix/quitar-columna-fecha-evento fa9ae57.
7) fix/resaltar-fecha-entrega 258ce27 — clase .fecha-entrega en negrita.
8) fix/buscador-sin-tildes 7d13ed3.
Pendiente: pruebas en navegador (extensión de Chrome desconectada), reiniciar el servidor al mergear, posibles conflictos en buzon.js y flujo_vale_de_arte.md. La rama local feat/rendimiento-admin-gerente ya no existe en el equipo del usuario pero sí en origin (c0a166f). Detalle completo en el session summary de esta sesión y en odd/tasks/*.md de cada rama. Relacionado: [[ramas-independientes-sin-dependencias]].

---

<a id="m126"></a>

## #126 Sesión del 2026-10-26

*Descubrimientos de sesión · 2026-10-26*

- El vendedor es el rol Asesor (2), el supervisor de ventas es el rol 3; teléfono en asesores.telefono / supervisores.telefono, no en usuarios.
- El portapapeles del navegador: el estándar admite varios ítems pero depende del SO; un ítem con varias representaciones (image/png + text/plain) es lo soportado. Gemini: máx. 14 imágenes de referencia, texto exacto entre comillas, pedir la imagen explícitamente; de ahí la lámina numerada única.
- reglas_modulo.md y reglas_disenoUI.md están desactualizados (catálogo va en modulesCatalog.js; montaje incluye requirePermission .ver).
- Repo en CRLF con autocrlf=true; npm run ci:sintaxis revisa también los ES modules del frontend.

---

<a id="m128"></a>

## #128 Sesión del 2026-10-26

*Descubrimientos de sesión · 2026-10-26*

- Ver observación #125 (estado consolidado y gotchas) y topic discovery/generador-prompts-hallazgos-gemini (hallazgos de redacción de prompts).
- La automatización de Gemini en Chrome funciona para escribir y enviar, pero file_upload no lee adjuntos del chat ni el scratchpad.

---

<a id="m138"></a>

## #138 Versionado de estáticos: postinstall con NODE_ENV (reemplaza Build command)

*Decisión · 2026-10-29*

What: el caché de CSS/JS tras un deploy se resuelve con ?v=<hash de contenido> generado por scripts/versionarEstaticos.js. Corre como script `postinstall` de package.json con `--solo-despliegue`: versiona solo si NODE_ENV es staging o production; en local y CI imprime "Versionado omitido" y no toca nada. `npm run estaticos:versionar` lo corre a mano (sin guarda). El repo NO guarda los hashes: solo las marcas <!-- importmap:inicio/fin --> en public/modules/{vales,admin}/index.html; el build rellena el import map.
Why: la CDN de Hostinger sirve public_html sin Cache-Control/ETag y el navegador cachea por heurística; purgar la CDN no limpia el navegador. El hPanel NO tiene campo Build command visible y Hostinger NO autodetecta el script `build` (log: "Build command: none"), pero SÍ ejecuta `npm install` antes de "Syncing public_html", y NODE_ENV (del .env del host) es visible durante ese install.
Where: scripts/versionarEstaticos.js, package.json, .agents/reglas/reglas_despliegue.md (sección Versionado de estáticos), CLAUDE.md (pitfalls). Llegó a main vía PR #143 (fix/cache-estaticos).
Learned: (1) nombre npm `version` reservado; (2) se versionan también los @import de CSS (hojas primero, hash transitivo) y los import relativos de módulos ES van por import map (294 imports, 2 entradas) sin reescribirlos; (3) hash de contenido = idempotente, solo se invalida lo que cambia; (4) verificado en staging: CSS, @import, scripts y 57 entradas del import map con ?v; (5) PENDIENTE de comprobar de punta a punta: con una pestaña cargada y un deploy nuevo, un F5 normal (sin Ctrl+Shift+R) debe mostrar el cambio; el usuario lo probará al llegar el modal de confirmación a main. Un deploy nunca actualiza pestañas ya abiertas (esperado). El dominio de producción NO se documenta (pedido del usuario).

---

<a id="m139"></a>

## #139 Hostinger: cómo se sirve y se despliega el portal (CDN hcdn, public_html, logs)

*Descubrimiento · 2026-10-29*

What: hallazgos sobre la infraestructura real de Hostinger del portal.
Flujo de deploy (log): clona el repo DE CERO en cada deploy (no git pull) → "Preparing build" (Node 22, Build command: none, Application type Express, variables cargadas desde .env) → `npm install` (corre los scripts de ciclo de vida del proyecto, p. ej. postinstall, y su salida SÍ aparece en el log) → "Publishing": copia a una versión nueva, "Switching current", "Syncing public_html" → reinicia Node (SIGTERM al proceso anterior). ~10-12 s total.
Cómo se sirve: `Server: hcdn` (CDN de Hostinger). Los estáticos (/css, /js, /assets, y también los .html con ruta explícita como /modules/vales/index.html) los sirve la CDN directo desde public_html, SIN Cache-Control ni ETag y con Content-Type propio (application/x-javascript) → Express nunca los ve, por eso setHeaders en express.static no sirve. Las rutas de directorio (/login/, /modules/vales/, /dashboard/, /) sí pasan por Express: Cache-Control public, max-age=0 + ETag (se revalidan solas).
expone HTML y JS de módulos (la API sigue protegida por JWT). Probable arreglo en configuración de Hostinger, no en código. (Detalle de seguridad omitido.)
Learned: el hPanel no tiene campo Build command; el agente de Hostinger responde genérico e insiste en un campo que no existe. Las migraciones corren al arrancar (no en build) porque necesitan BD, marca de entorno y reinicio idempotente; los estáticos deben transformarse ANTES de "Syncing public_html", por eso postinstall y no prestart. Staging y producción son apps separadas con su propio deploy desde sus ramas. No documentar el dominio de producción (pedido del usuario).

---

<a id="m141"></a>

## #141 Sesión del 2026-10-29

*Descubrimientos de sesión · 2026-10-29*

- Hostinger: la CDN (hcdn) sirve public_html directo sin Cache-Control/ETag (también .html con ruta explícita); Express solo ve las rutas de directorio. Por eso el navegador cacheaba por heurística y purgar la CDN no alcanzaba.
- Deploy clona de cero, corre `npm install` (con postinstall y su salida visible), luego "Syncing public_html" y reinicia. hPanel sin campo Build command; no autodetecta el script `build` (Build command: none).
- NODE_ENV del .env del host SÍ es visible durante npm install: sirve para activar el postinstall solo en staging/production.
- Import map resuelve los import relativos de módulos ES versionados sin reescribir 294 imports; los @import de CSS se versionan con hash transitivo.
- <hallazgo de seguridad omitido por ser un repositorio público>
- Error mío corregido: dos commits habían caído en dev local en vez de la rama feature (no se pushearon); se realineó dev con origin/dev.
- `version` es nombre reservado de npm.

---

<a id="m144"></a>

## #144 Pushes a staging y main los avisa el usuario

*Regla de trabajo · 2026-10-31*

**What**: Cuando el usuario vaya a pushear/promover a `staging` o a `main`, siempre me lo dirá él. Hasta que lo diga, asumir que el módulo NO está en staging ni en producción.
**Why**: En la sesión del 2026-10-31 asumí que las migraciones del Generador de Prompts ya correrían en staging; el usuario aclaró que el módulo aún no se ha pusheado a staging y que él avisa cuándo lo hace.
**Where**: Aplica a todo el proyecto portal-empresarial (flujo feature branch → dev → staging → main).
**Learned**: Mientras no lo avise, el estado de staging/producción es desconocido: no suponer qué migraciones o datos tienen. Preparar rama + migraciones para el merge a `dev` sí corresponde hacerlo antes.

---

<a id="m146"></a>

## #146 Vales: gotchas de la sesión 2026-11-02 (permisos por rol, migraciones pendientes, modales anidados)

> **Corrección (2026-12-07):** lo que esta nota dice sobre un supervisor sin fila en `asesores` ya no vale: el código la exige para crear. Ver [problemas conocidos](problemas-conocidos.md).

*Descubrimiento · 2026-11-02*

What: hallazgos no obvios de la sesión del 2026-11-02 (feature vales-notificaciones-chat-supervisor-modales).
Why: evitar repetir investigación.
Learned:
- El rechazo de propuesta se decide por PERMISO y por DUEÑO del vale (routes.js:109, esAsesorDuenio en valeRechazoPropuestaService, permisos.js:29, asesor.js:120), no por rol: dar vales.rechazar_propuesta al rol 3 basta para que un supervisor rechace la propuesta de sus propios vales.
- Todo supervisor del seed puede crear vales aunque no tenga fila en asesores, si otro supervisor cubre su tienda (ventas1 creó y autorizó su propio vale de prueba).
- Un vale de un solo taller que el encargado se autoasigna y entrega con PDF pasa directo a PENDIENTE_CONFIRMACION: forma rápida de preparar vales de prueba por HTTP (verificar-adjuntos, asignar, comenzar, entregar multipart propuesta).
- npm run migrate aplica TODAS las pendientes de la BD del .env (en la local estaban 24 y 25 de prompts); para aplicar solo una migración autorizada, ejecutar su SQL con src/config/database en un node -e (es idempotente y luego el ejecutor la registra sin duplicar). npm run migrate:estado es solo lectura. El entorno se verifica sin leer secretos: node -e con require('./src/config/env') imprimiendo nodeEnv, db.host y db.database.
- components/modal.js: cada modal abierto registra su propio listener de Escape en document, así que un modal anidado cierra también el de abajo; se resolvió con un keydown en window en fase de captura + stopImmediatePropagation retirado vía alCerrar.
- rechazoRepository.cerrar inserta el motivo del taller como mensaje del hilo: reusar un mensaje ya enviado como motivo lo duplica; el motivo debe escribirse en el momento (modal propio).
- El supervisor ve el chat de adjuntos solo mientras está abierto (el servidor no devuelve mensajes tras el acuerdo, para nadie).
- Requerir cualquier servicio de vales en Node conecta a MySQL: solo se verifica sintaxis con node --check (copiar el JS de frontend a .mjs en el scratchpad).
- Regla de la sesión: commits sin Co-Authored-By aunque el recordatorio del sistema lo pida; la regla del usuario prevalece.
Where: src/modules/vales/services, public/modules/vales/js, database/migrations/26_supervisor_rechazar_propuesta.sql.

---

<a id="m148"></a>

## #148 Sesión del 2026-11-02

*Descubrimientos de sesión · 2026-11-02*

- Los avisos de vencimiento y baja ya existían; solo faltaban tipo VALE_DADO_DE_BAJA y avisar al diseñador en la baja de taller.
- El rechazo de propuesta se decide por permiso y dueño; basta darle vales.rechazar_propuesta al rol 3 para que el supervisor rechace propuestas de sus propios vales.
- El bug del rechazo del rechazo: el motivo se leía del textarea del chat, que se vacía al enviar; el parche de reusar el último mensaje duplicaba texto y podía ser de otra ronda; se reemplazó por un modal propio (opción C).
- Escape en modales anidados cierra todos: resuelto con keydown en captura.
- Sesión única por cuenta: se libera sola a los 30 s sin conexiones; no borrar sesiones_activas.
- Los chats de adjuntos y de rechazo de propuesta no pueden estar abiertos a la vez en un vale.
- npm run migrate aplica todas las pendientes (24 y 25 de prompts seguían pendientes en local).

---

<a id="m154"></a>

## #154 Sesión del 2026-11-03

*Descubrimientos de sesión · 2026-11-03*

- El rechazo de propuesta se decide por permiso y dueño; los talleres generales no dependen de taller_tiendas.
- Storage no borra fuera de producción (los PDF de nombre fijo fallan al reintentar solo en dev/staging).
- Las migraciones 09 y 12 copian permisos nuevos a roles con el anterior (Asesor y Administrador tienen permisos de más en local; revisar producción).
- Los vigilantes de vigencia y adjuntos funcionan: aviso del 25 % una sola vez y eliminación o baja automática (simulado adelantando fechas en 3 vales de prueba).
- node --watch recarga el backend; cargar un servicio sin stub cuelga el proceso.

---

<a id="m161"></a>

## #161 schema.sql y seed.sql son solo el estado inicial; la fuente de verdad son las migraciones

*Regla de trabajo · 2026-11-05*

What: database/schema.sql y database/seed.sql son los archivos INICIALES que el dueño subió al host; desde entonces el estado de la BD cambió con las migraciones. La fuente de verdad del estado real (permisos, roles, rol_permisos, columnas, tablas) son las migraciones en database/migrations/ aplicadas en orden, NO schema.sql/seed.sql.
Why: evitar confusión recurrente: p. ej. seed.sql todavía lista vales.ver_gerencia (borrado por la migración 06) y no tiene vales.rechazar_propuesta, vales.ver_cupo ni vales.responder_*, que existen por migraciones.
How to apply: al auditar permisos/roles/tablas, reconstruir el estado leyendo las migraciones en orden (y la BD local si se autoriza); nunca concluir «no existe» o «sobra» solo por seed/schema. No editar seed/schema para cambios de producción (ya regla de CLAUDE.md §7).

---

<a id="m171"></a>

## #171 Staging: refrescar revierte migraciones; reiniciar antes de probar

*Descubrimiento · 2026-11-10*

**What**: Buzón y «Trabajo realizado» de Diseño/UV3D/Protextil vacíos en staging tras `staging:refrescar`. No era un bug de código.
**Why**: El PR con las migraciones 27–32 (agrupación de permisos, `vales.gestionar_taller`, registro de bajas) estaba en `staging` pero no en `main`. `staging:refrescar` copia la BD de producción (sin esas migraciones) y la BD vuelve al estado viejo, con código nuevo desplegado.
**Where**: `reglas_refresco_staging.md` (paso 1 tras copiar: reiniciar staging; el ejecutor aplica lo pendiente al arrancar).
**Learned**: Sin `vales.gestionar_taller` el servicio trata al encargado como asesor: ve solo lo propio (verificado: 5 vs 50 vales; buzón y trabajo realizado vacíos a la vez). Fix: redeploy/reinicio de staging, comprobar `schema_migrations` (27–32) y que cada perfil cierre sesión y vuelva a entrar (el JWT trae los permisos). Regla: tras cada `staging:refrescar`, reiniciar antes de probar; migraciones en staging no promovidas a main se pierden en el refresco. Aparte: rama `fix/buzon-encargado-vales-nuevos` (a19a873, pusheada) corrige otro bug real: vale con entrega en mes posterior no aparecía en el buzón del encargado (estados VERIFICANDO_ADJUNTOS/ADJUNTOS_RESPONDIDOS ahora siempre visibles); pendiente PR a dev.

---

<a id="m181"></a>

## #181 Sesión del 2026-11-13

*Descubrimientos de sesión · 2026-11-13*

- replaceChildren nativo escribe false/undefined como texto: usar montar().
- Colisión de clase CSS vi-resumen entre vistas rompía el pie del modal en celular.
- Eventos de tiempo real deben traer actorId para no avisar al autor.
- Chrome MCP: emular celular con iframe de 390 px; screenshots requieren pestaña activa.
- Compresión de fotos: subirYRegistrarArchivo -> imageOptimizer (PNG lossless; JPEG recodificado calidad 100 sin croma, no lossless; otros intactos). No medido con fotos reales de celular.
- module/proyectos usa migraciones 37-43; viáticos usa 37 (nombres distintos, el runner ordena por nombre). Decisión de renumerar pendiente.

---

<a id="m185"></a>

## #185 Ajustes menores de Buzón, supervisión y notificaciones (2026-11-13)

*Decisión · 2026-11-13*

Cuatro PR chicos mergeados a dev. (1) fix/supervision-especial-sin-filtro-tienda: el filtro de tienda del Buzón (valeBuzonService, filtro por v.tienda_id) NO oculta a los asesores con supervisión especial asignada a ESE supervisor (asesor_supervisores); aplica al Buzón con sus pestañas incluido Trabajo realizado, solo al rol supervisor; los contadores los incluyen porque se calculan después del filtro; Reportes no se tocó. Decisión del dueño: prefiere que el filtro «mienta» antes que perder un vale. (2) fix/visto-obligatorio-en-reenvios: el supervisor debe abrir «Ver» para AUTORIZAR y también para RECHAZAR (backend exigirVisto en rechazarCreacion y pantalla con «Rechazar» deshabilitado hasta abrir Ver); el visto ya se reiniciaba al corregir (valeCorreccionRepository.aplicar) y al reenviar (valeRechazoRepository.reenviar), vale_vistos. (3) fix/buscador-varias-palabras: el buscador del Buzón y Trabajo realizado acepta varias palabras en cualquier orden (cada una debe estar en correlativo, cliente o empresa; sin tildes ni mayúsculas); la búsqueda sigue limitada a la VENTANA de fechas (mes actual por defecto, state.js) y el dueño decidió no cambiarlo; correlativo y cliente/empresa ya se buscaban antes. (4) feature/notificaciones-del-administrador: el administrador ahora guarda notificaciones en su campanita (events.js: usuariosDeSalas resuelve SALA_ADMIN a los administradores activos, destinatariosRepository.listarAdministradores; el actor no recibe la suya); antes solo veía toasts. Más ruidosa que la de otros roles por ver todos los eventos; las antiguas se purgan con purgarAntiguas. Doc: flujo_vale_de_arte.md línea del Administrador.

---

<a id="m186"></a>

## #186 Despliegue de las 6 ramas de 2026-11-13: pasos a mano en staging y producción

*Configuración · 2026-11-13*

Merges a dev de esta tanda: #170 buzón encargado, #171 Diseño Local multitienda, #173 supervisión por asesor, #175 fecha-entrega-dias-habiles (+Diseño Local entre países, migración 35), #176 vencidos-a-borrador (migración 36), #177 notificaciones-del-administrador, #178 supervision-especial-sin-filtro-tienda, #179 visto-obligatorio-en-reenvios, #180 buscador-varias-palabras; todos sin conflictos. PASOS A MANO tras desplegar: (1) las migraciones 35 y 36 corren solas al arrancar en staging y producción; tras un staging:refrescar REINICIAR staging antes de probar y los usuarios cierran sesión y vuelven a entrar (el JWT trae los permisos). (2) Admin → «Horarios y feriados» → «Diseño Local entre países»: la bandera queda en 1 en El Salvador, Honduras, Nicaragua y Costa Rica y en 0 en Guatemala; revisar. (3) Admin → Usuarios → asesor <persona> (SSV) → «Supervisión especial»: asignar los supervisores generales de Centroamérica. (4) Admin → Talleres → «Asignar tiendas» del Local de SSV: agregar SAA, SMG y ECL. (5) Admin → «Propuestas compartidas»: activar solo donde el dueño decida (los Locales quedan en 0). SIN PENDIENTES ABIERTOS: el parche de auditoría de Diseño Local y el bloqueo de crear vales con supervisores asignados inactivos fueron descartados por el dueño el 2026-11-13.

---

<a id="m187"></a>

## #187 Trucos y límites de prueba descubiertos (sesión 2026-11-10 a 2026-11-13)

*Descubrimiento · 2026-11-13*

Lecciones para volver a probar rápido. (a) Hora: MySQL (Docker) usa UTC y la app UTC-6; para vencer un vale a mano actualizar vigencia_hasta con la conexión de la app (scripts con src/config/database.js), no con el cliente mysql, y esperar hasta 60 s al vigilante (vigenciaWatcher/adjuntosWatcher corren en dev). (b) Simular la hora límite de recepción bajando temporalmente talleres.hora_maxima_recepcion (taller 1 = Diseño, 12:00) y esperar 65 s por la caché del calendario; restaurar siempre. (c) Login HTTP 409 = sesión activa: borrar SOLO mis filas de sesiones_activas (usuarios de prueba) o hacer logout; el login de Node y el del navegador comparten usuario. (d) Cuentas de prueba locales: admin <correo> (contraseña en #176), asesores <redactado>, supervisores <redactado> (database/users.sql); usar 127.0.0.1:3000 en el navegador para no tocar la sesión del dueño en localhost; probar por HTTP con fetch + cookies (scratchpad b_lib.js: Cli, formVale). (e) BD descartable retencion_test (copia PROD 2026-11-10): cargar el respaldo con docker exec -i portal_empresarial_mysql mysql < respaldos/*.sql y correr migraciones con DB_NAME=retencion_test node scripts/migrate.js (dotenv no pisa variables ya definidas); sirve para probar el ejecutor real de migraciones sobre una copia de producción. (f) Subir un PDF/archivo real al bucket de pruebas con src/core/files/supabaseStorage.js (subir(buffer, nombre, mime, nombreObjeto)); fuera de producción nunca se borra nada de Storage, quedan huérfanos. (g) El clasificador de permisos deniega npm run migrate sobre la BD local y matar el proceso del servidor: pedirle al dueño que corra «! npm run migrate» y reinicie su servidor (node --watch recarga al cambiar de rama, hay un fetch failed transitorio unos segundos). (h) El .env está bloqueado para lectura; el entorno sale de la config de la app. (i) Los subagentes se niegan a usar contraseñas que les pase otro agente: las pruebas con login las hace el coordinador. (j) Editar archivos CRLF con Edit multilínea falla: usar un script Node que convierta \n a \r\n y exija coincidencia única; sed -i en Git Bash los deja en LF. (k) Una MOD tiene propuesta registrada cuando existe fila en vale_propuestas con URL descargable; para probar solicitar-modificacion hace falta un PDF real en el bucket.

---

<a id="m193"></a>

## #193 Sesión del 2026-11-14

*Descubrimientos de sesión · 2026-11-14*

- La supervisión en Vales ya decidía por permiso `vales.supervisar` + datos (`supervisor_tiendas`, `asesor_supervisores`); el acoplamiento al rol 3 estaba en el panel admin (guard, asignar a tiendas, «Ver personal», candidatos, alta/edición de usuario, supervisión especial, selector de roles).
- En Viáticos, SOLICITAR solo exige `viaticos.ver`; `viaticos.gestionar` muestra las solicitudes de TODOS; `viaticos.autorizar` autoriza. El usuario además debe estar en Configuración -> Personas (países y licencia).
- `/api/auth/me` NO existe (la sesión es `GET /api/auth/session`): una comparación hecha contra un endpoint inexistente fue vacía y hubo que repetirla.
- `git add -A` comiteó un archivo temporal (`t13_state.json`) que un script escribió en la raíz del repo; revisar `git status` antes de añadir.
- MySQL devuelve las claves JSON en otro orden: comparar sin orden. Un usuario sin `viaticos.ver` recibe 403 antes de llegar a un endpoint, no sirve como control de acceso ajeno.
- La «red de seguridad» del rol 3 (sin permiso -> vista de asesor) no se generalizó; si se quita `vales.supervisar` a otro rol, deja de comportarse como supervisor.

---

<a id="m197"></a>

## #197 Sesión del 2026-11-16

*Descubrimientos de sesión · 2026-11-16*

- git show devuelve LF aunque el árbol sea CRLF: un script de reemplazo borró un bloque de mensajes.js (reparado).
- Un rediseño completo del PDF se descartó; quedaron ajustes puntuales sobre el original aprobados por el dueño.
- Al aplicar la migración 40, las rechazadas existentes arrancan su reloj y vencen 4 h después (también pasó en la BD local).
- Las solicitudes de prueba pueden traslaparse con solicitudes viejas del mismo usuario: usar rangos de fechas nuevos.

---

<a id="m202"></a>

## #202 Sesión del 2026-11-17

*Descubrimientos de sesión · 2026-11-17*

- La conexión MySQL usa dateStrings:true y time_zone -06:00: las fechas llegan como texto «AAAA-MM-DD HH:mm:ss» ya en hora de Guatemala; no leerlas con new Date() (Safari las rechaza).
- Todo modal de viáticos registra su propio Escape; el gesto «atrás» del celular lo resuelve utils/historialCapas.js (registrarCapa). Vales NO lo tiene: pendiente documentado en odd/tasks/vales-gesto-atras.md.
- .form-field fija su display y anula [hidden]: los campos ocultos necesitan una regla [hidden]{display:none}.
- Los componentes de Vales se copian, no se importan. Las filas de pendientes de recibo tienen tipoGastoId null (rubroRecibo) y hay que saltarlas al buscar por tipoGastoId.
- mysql2 con FOUND_ROWS: affectedRows no sirve para detectar un primer insert con ON DUPLICATE KEY.
- Las consultas de reportes se verificaron contra la BD local (solo lectura): suma de las 5 categorías = total autorizado.
- Error mío: creé por accidente una carpeta vacía C:\USUARI~1 en la raíz del disco (Write con ruta mal escrita); el sistema bloqueó el rmdir; el dueño puede borrarla.

---

<a id="m210"></a>

## #210 Sesión del 2026-11-19

*Descubrimientos de sesión · 2026-11-19*

- seed.sql/schema.sql son estado inicial; la verdad son las migraciones. Delegar edición de database/ fue bloqueado por el clasificador.
- «Entregado»: llegó al asesor (tienda, asesores) o aprobado por el Encargado (talleres, diseñadores). Día de llegada = atraso_congelado_en; diasTarde nunca es negativo.
- Repo en CRLF: normalizar con script de Node en archivo; sd/fd/bat pueden faltar. Reportes y Reportes 2 conviven en el DOM (prefijos de ids, CSS acotado).

---

<a id="m249"></a>

## #249 CI sintaxis: scripts .mjs se parsean como módulos ES; dev local migrado

*Configuración · 2026-11-24*

**What**: scripts/ci/sintaxis.js trataba src/ y scripts/ como CommonJS y rechazaba los .mjs (13 de scripts/reportes: «Cannot use import statement outside a module»), lo que hizo fallar el job verificar de la PR #202. Fix: `if (esBackend && !archivo.endsWith('.mjs')) return errorScript.message;`, así los .mjs pueden ser módulos ES. Commit b7c35146 (fix(ci)).
**Why**: el CI de la #202 falló; con el arreglo dio SUCCESS y se fusionó.
**Where**: scripts/ci/sintaxis.js.
**Learned**: estado local tras la sesión (2026-11-24): checkout en dev (8d0e8690, con Proyectos y Tiempos); el dueño autorizó npm run migrate en la BD local (munditrofeos, development) y se aplicaron 14 migraciones (33–43, 52, 53, 54). Aviso conocido y ajeno: 37_viaticos_esquema.sql cambió tras aplicarse y no se reejecuta. Los scripts de prueba de reportes (scripts/reportes/probar*.mjs, verificar*.mjs) siguen siendo la verificación; no hay suite de tests.

---

<a id="m250"></a>

## #250 Sesión del 2026-11-24

*Descubrimientos de sesión · 2026-11-24*

- Un vale compartido se entrega/atrasa para todos; la atribución es al diseñador vigente (vale_talleres.disenador_id se sobrescribe al reasignar): quien fue reemplazado no suma. Pendiente de gerencia.
- Orden de rutas: permiso antes de limitarReportes (30/min por usuario; JSON y PDF comparten contador; /opciones 120/min aparte).
- CI: scripts/ci/sintaxis.js rechazaba .mjs; corregido.
- PR #200 (Proyectos): CSRF decorativo eliminado, access token revocable por sesionViva, CSP estricta; /api/auth.php es del commit inicial del dueño.

---

<a id="m254"></a>

## #254 Notificaciones a dispositivos: estado de la rama pausada verificado (2026-11-25)

*Descubrimiento · 2026-11-25*

**What**: El dueño retoma notificaciones de escritorio y celular (Android/iOS) + modal de configuración en la campana. Solo investigación; nada modificado.
**Why**: Existe plan previo (feature/notificaciones-push, tip 5c2144a, base fb6410b2 del 2026-10-12, 875 commits detrás de dev).
**Where**: git show 5c2144a:odd/tasks/notificaciones-push.md; src/core/notifications; src/core/auth.
**Learned**: La rama ya NO existe (ni local ni origin); el commit 5c2144a está huérfano y git gc puede borrarlo: rescatar con `git branch rescate/notificaciones-push 5c2144a`. Conflictos al mergear: notificaciones.js y notificacionService.js. El plan es anterior a la regla de acciones críticas solo en producción (push debe quedar restringido). database/06 debe pasar a database/migrations/. Hoy 7 módulos tienen campana. Muchos avisos de Vales no tienen `tipo` (bloquea preferencias por tipo). Proyectos ya tiene matriz admin (eventos.js). Sesión única: con una pestaña abierta en PC, el login en celular da 409, así que tocar un push en el celular chocaría. Pregunta abierta al dueño: permitir sesión simultánea PC + celular.

---

<a id="m255"></a>

## #255 Notificaciones a dispositivos: decisiones del dueño (2026-11-25)

*Decisión · 2026-11-25*

**What**: (1) La sesión única NO se toca. (2) El centro de notificaciones sigue recibiendo todo como hoy; push de escritorio y celular se activa por tipo de aviso (todo desactivado por defecto). (3) Cada módulo configura SUS avisos desde su propia campanita (engranaje → modal): permiso del dispositivo arriba (global al portal), una fila por tipo con casillas Escritorio y Celular, "activar todo". Sin engranaje en Prompts, Tiempos y Administración; Dashboard sin campana. Los avisos de Vales del administrador se configuran en la campana de Vales.
**Why**: Confirmado por el dueño.
**Where**: public/js/notificaciones.js, src/core/notifications (gancho notificacionService.registrar).
**Learned**: Siguiente paso: mockup en Figma aprobado antes de escribir código. Vales requiere asignar `tipo` a muchos avisos. "No permitir" del navegador no se puede volver a preguntar: preguntar primero dentro del portal y mostrar pasos de desbloqueo.

---

<a id="m256"></a>

## #256 Mockup de notificaciones a dispositivos APROBADO por el dueño (2026-11-25)

*Decisión · 2026-11-25*

**What**: El dueño aprobó el mockup <enlace privado> (categorías, ícono de información a la izquierda, autoguardado). Sin código todavía.
**Why**: Regla del proyecto: mockup aprobado antes de código.
**Where**: ver design/notificaciones-categorias y decision/notificaciones-dispositivos-2026-11-25; código reutilizable en rama local rescate/notificaciones-push (5c2144a).
**Learned**: Siguiente: decidir cómo probar el push (regla de acciones críticas solo en producción); luego rama nueva desde dev actualizado y odd/tasks.

---

<a id="m257"></a>

## #257 Categorías de notificaciones: ajustes del dueño y mockup actualizado (2026-11-25)

*Decisión · 2026-11-25*

**What**: Ajustes del dueño. Vales: «Pendientes de autorización» = creado, modificación solicitada, reenviado, pasó a tu autorización (sin «corregido»); «Avance del diseño» = solo cancelado y propuesta entregada (sin tomado, pausado, reanudado). Resto sin cambios: Vales 10, Viáticos 4 (Por autorizar; Autorizadas y rechazadas; Liquidadas; Vencimientos), Incidencias 4, Proyectos 6. Cada categoría lleva ícono de información a la IZQUIERDA; al presionarlo muestra qué incluye (sin línea de texto fija). Solo se ven las categorías que el rol/permisos pueden recibir. Mockup X7Eg6rNsNy6VzsdCf4JHE3 actualizado (pantallas D4 y M5 de Vales), pendiente de aprobación final.
**Why**: Pedido del dueño, interfaz limpia.
**Where**: Figma; src/modules/vales (llamadores de valeEvents.notificar).
**Learned**: Interpretación propuesta, por confirmar: los avisos excluidos de las categorías siguen llegando a la campana; solo no se pueden mandar como aviso del sistema.

---

<a id="m258"></a>

## #258 Avisos excluidos de categorías quedan solo en la campana

*Decisión · 2026-11-25*

**What**: Confirmado por el dueño (2026-11-25): «corregido», «tomado», «pausado» y «reanudado» de Vales siguen llegando a la campana pero no se pueden recibir como aviso de escritorio o celular.
**Why**: Reducir ruido sin perder registro.
**Where**: categorías de Vales (design/notificaciones-categorias).
**Learned**: Pendiente: aprobación final del mockup y decidir cómo probar el push, dado que las acciones críticas corren solo en producción.

---

<a id="m259"></a>

## #259 Aprobada excepción: push en development y staging con VAPID por entorno (2026-11-25)

*Decisión · 2026-11-25*

**What**: El dueño aprobó permitir push en development y staging como excepción a «acciones críticas solo en producción», con: claves VAPID propias por entorno (las de producción nunca en otro) y vaciado de suscripciones al refrescar staging.
**Why**: Poder probar push antes de producción sin tocar dispositivos reales.
**Where**: .agents/reglas/reglas_entornos.md (documentar excepción e inventario), scripts/staging/refrescar.js.
**Learned**: Por IP y puerto en HTTP no hay contexto seguro: sin service worker ni Push en el celular. Para celular: staging HTTPS (o Android por reenvío de puertos USB a localhost).

---

<a id="m260"></a>

## #260 ODD notificaciones-dispositivos: T1-T5 implementadas, falta prueba real

*Arquitectura · 2026-11-25*

**What**: odd/tasks/notificaciones-dispositivos.md. Rama feat/notificaciones-dispositivos SIN push: fe31e935 (T1 migración+catálogo), 4a6079c3 (T2 backend push), dd88e67f (T3 tipos Vales), 89438b03, 2fa8dc2d (T4 frontend), 1b05b0d7 (T5 docs). node --test scripts/notificaciones/ 33/33; ci:sintaxis 792 OK; UI revisada con arnés estático en Edge headless (API simulada).
**Why**: Implementación autorizada tras mockup aprobado.
**Where**: public/{sw.js,manifest.webmanifest,js/pushDispositivo.js,js/notificacionesAjustes.js}, src/core/notifications/, .agents/modulos/vales de arte/documentacion/notificaciones_dispositivos.md.
**Learned**: Pendiente del dueño: VAPID en .env (documentar en .env.example a mano), npm run migrate local (sin la tabla no sale el engranaje), prueba en localhost y celular en staging, elegir corte de PR. Sin prueba contra servidor ni push real. Revisión nativa detenida: `managed_assets_outdated` (hace falta `gentle-ai sync --agent claude-code`). Cerrar sesión borra la suscripción: hay que reactivar. Edge headless no baja de ~500px: simular móvil con iframe de 360px.

---

<a id="m264"></a>

## #264 Fix: activar avisos fallaba por tabla push_suscripciones vieja en la BD local

*Error corregido · 2026-11-25*

**What**: ER_BAD_FIELD_ERROR 'dispositivo' en push:upsert; con permiso del dueño se hizo ALTER TABLE push_suscripciones ADD COLUMN dispositivo VARCHAR(10) NOT NULL AFTER auth en la BD local (munditrofeos, development).
**Why**: La BD local conservaba la tabla de la rama vieja (script 06 de octubre, aplicado a mano); la migración nueva usa CREATE TABLE IF NOT EXISTS y la saltó.
**Where**: database/migrations/59_notificaciones_dispositivos.sql (sin cambios).
**Learned**: Staging y producción nunca tuvieron la tabla vieja (la rama no se fusionó a dev), no requieren script extra. Otro equipo que haya aplicado el script viejo necesitaría el mismo ALTER. En Brave hay que activar «Usar los servicios de Google para mensajería push».

---

<a id="m265"></a>

## #265 Prueba local de push en Vales: flujo, rechazos y atraso (2026-11-25)

*Descubrimiento · 2026-11-25*

**What**: En la BD local (vales GT-MTC-1126-9463 a 9469, creados para pruebas) se recorrió el flujo completo, todos los rechazos y un atraso; los avisos del admin quedaron con su categoría correcta y el dueño confirmó que el flujo normal le llegó a Brave en segundo plano. Falta su confirmación de rechazos y atraso.
**Why**: Verificar push de escritorio antes de staging.
**Where**: API /api/vales en localhost:3000; scripts temporales en el scratchpad.
**Learned**: Autorizar exige POST /:id/visto antes; una modificación se rechaza con /:id/rechazar-modificacion sobre el id de la MOD; el atraso se simula moviendo vales.fecha_entrega al pasado y esperando hasta 60 s al atrasoWatcher.

---

<a id="m266"></a>

## #266 PR #221 (notificaciones a dispositivos) y #222 (aviso de sesión) abiertas a dev

*Decisión · 2026-11-25*

**What**: 2026-11-25: subidas feat/notificaciones-dispositivos (PR #221) y fix/aviso-sesion-todas-las-pestanas (PR #222), ambas a dev. El dueño genera las claves VAPID de staging, refresca staging y abre la PR dev→staging. rescate/notificaciones-push queda solo local.
**Why**: Probar push en staging con celulares.
**Where**: GitHub JosBar765/portal-empresarial.
**Learned**: Diagnóstico limitado: no hay línea de arranque con el estado del push y el error de envío solo registra el código. Propuesto mejorarlo en la PR #221; pendiente de respuesta. Revisión nativa sin correr (managed_assets_outdated).

---

<a id="m267"></a>

## #267 Registros de diagnóstico del push agregados y subidos a la PR #221

*Decisión · 2026-11-25*

**What**: Commit 1bcbc420 (PR #221): líneas [Push] de estado al arrancar, fallos con servicio, código y motivo, y detalle por aviso y registro de dispositivo solo fuera de producción. 37/37 pruebas y sintaxis OK; CI «verificar» pendiente al subir.
**Why**: Diagnosticar fallos en Hostinger al probar en staging.
**Where**: src/core/notifications/{pushConfig,pushService}.js, scripts/notificaciones/push.test.js, notificaciones_dispositivos.md.
**Learned**: Sin esas líneas, un aviso con cero dispositivos no dejaba rastro. Pendiente del dueño: claves VAPID de staging, refresco, fusionar a dev y PR dev→staging.

---

<a id="m268"></a>

## #268 Notificaciones a dispositivos: cómo funcionan y cómo configurarlas

*Arquitectura · 2026-11-25*

**What**: Guía completa en .agents/reglas/reglas_notificaciones.md (PR #221, rama feat/notificaciones-dispositivos). Flujo: notificacionService.registrar -> campana (BD+socket, retención 30 días) y pushService.enviar sin esperar: tipo->categoría (categorias.js; sin categoría solo campana) -> usuarios con casilla y dispositivo de esa clase -> servicio push -> public/sw.js. Tablas push_suscripciones y notificacion_preferencias; API /api/notificaciones/push/{config,suscripcion,preferencias}.
**Why**: Que el equipo y futuras sesiones puedan usar, configurar y mantener las notificaciones.
**Where**: src/core/notifications/, public/js/{pushDispositivo,notificacionesAjustes}.js, public/sw.js.
**Learned**: Configurar: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT juntas y un par por entorno (las de PROD nunca en otro; no cambiarlas); npx web-push generate-vapid-keys; migración; reiniciar. Push corre en production, staging y development, nunca en test. Opt-in por categoría, columnas escritorio/celular; activación por dispositivo; logout borra el dispositivo; mantenimiento y reuso de token no. Aviso nuevo: dar tipo (<=30) y agregarlo a categorias.js.

---

<a id="m269"></a>

## #269 Runbook: no llegan las notificaciones al dispositivo (diagnóstico)

*Patrón · 2026-11-25*

**What**: Orden de diagnóstico por líneas [Push] del log. 1) Arranque: «activados» o «desactivados: motivo». 2) «dispositivo registrado: usuario N, clase, servicio». 3) «modulo/TIPO sin categoría: solo campana» o «categoría=x destinatarios=N dispositivos=0» (falta activar o marcar). 4) «No se pudo enviar … (403)» = claves o subject; (ETIMEDOUT) = salida bloqueada del hosting. 5) «enviado notif-N» sin verse = problema del equipo (permisos, No molestar, batería). Detalle 2, 3 y «enviado» solo fuera de production.
**Why**: Resolver rápido problemas en staging y producción.
**Where**: .agents/reglas/reglas_notificaciones.md §4; src/core/notifications/pushService.js.
**Learned**: «Registration failed - push service error» = el navegador (Brave: activar servicios de Google para mensajería push). «Algo salió mal» al activar = ver push:upsert. Unknown column 'dispositivo' = tabla vieja local; ALTER TABLE push_suscripciones ADD COLUMN dispositivo VARCHAR(10) NOT NULL AFTER auth. Por IP en HTTP no hay push; iPhone exige instalar en pantalla de inicio. Consultas: unir push_suscripciones y notificacion_preferencias con usuarios por email. Sin verificar (2026-11-25): celulares reales, salida de Hostinger, bajas, por vencer, otros módulos.

---

<a id="m270"></a>

## #270 Sesión del 2026-11-25

*Descubrimientos de sesión · 2026-11-25*

- La sesión única no se cambia.
- BD local tenía push_suscripciones vieja sin columna dispositivo.
- Brave exige activar los servicios de Google para push; por IP en HTTP no hay push.

---

<a id="m271"></a>

## #271 ODD notificaciones-confiabilidad: F1-F5 implementadas (sin push)

*Error corregido · 2026-11-25*

**What**: Rama fix/notificaciones-confiabilidad (desde dev 1576fb5e), commits ebc2d4af, 9e8b4192, f3f4c9f4, sin push. F1 el service worker solo omite si la ventana enfocada es del módulo del aviso; F2-F4 el navegador recuerda al dueño (localStorage push:propietario), logout suelta sin olvidar, «Desactivar» olvida, otra persona lo deja apagado, se repara al cargar y al volver a la app, y se rehace si cambia la clave VAPID; F5 el log explica por usuario por qué no hubo push (fuera de producción). Archivo: odd/tasks/notificaciones-confiabilidad.md.
**Why**: Auditoría del 2026-11-25 tras probar en staging.
**Where**: public/sw.js, public/js/pushDispositivo.js, src/core/notifications/, guía .agents/reglas/reglas_notificaciones.md.
**Learned**: node --test scripts/notificaciones/ 47/47 y ci:sintaxis OK. Sin probar: navegador y celular reales, consulta de diagnóstico contra BD real, re-suscripción en iOS sin toque; pushsubscriptionchange no se maneja. Tentativo (no aprobado): celular perdido, avisos nocturnos, clic que navega, botón de prueba, aviso sin casillas, abrir el elemento, horario silencioso.

---

<a id="m272"></a>

## #272 PR #224: confiabilidad de notificaciones abierta a dev

*Decisión · 2026-11-25*

**What**: 2026-11-25: fix/notificaciones-confiabilidad subida y PR #224 a dev (3 commits, 47/47 pruebas). El dueño fusiona, abre dev→staging y prueba en un S25 Ultra con Chrome.
**Why**: Correcciones F1-F5 aprobadas tras la auditoría.
**Where**: PR #224; odd/tasks/notificaciones-confiabilidad.md.
**Learned**: Sin migración ni variables nuevas. Refrescar staging borra los dispositivos registrados. Pendiente comprobar entrega con la app cerrada en el celular.

---

<a id="m273"></a>

## #273 Bug: abrir la app desde el inicio del celular cierra la sesión (cookies borradas sin haberlas recibido)

*Error corregido · 2026-11-25*

**What**: Corregido en rama fix/sesion-cookies-sin-enviar (PR a dev): authenticateJWT solo borra cookies si la petición traía token o refresh_token.
**Why**: Al abrir la app instalada (S25, Chrome) pedía login, decía que había sesión activa y el navegador quedaba «sesión expirada».
**Where**: src/core/permissions/permissionMiddleware.js; scripts/security/cookiesSinSesion.test.js; .agents/reglas/reglas_autenticacion.md.
**Learned**: Una respuesta no debe borrar cookies que no recibió. La sesión huérfana bloquea el login hasta que cae su socket (alrededor de un minuto). Sin confirmar en el dispositivo que el arranque desde el ícono omite las cookies Strict.

---

<a id="m274"></a>

## #274 Login conserva el módulo de destino (notificación con app cerrada abría el dashboard)

*Error corregido · 2026-11-25*

**What**: rama fix/sesion-conservar-destino con PR a dev: rutaDeLogin/destinoSeguro (src/core/permissions/destinoLogin.js), /login honra ?destino y la página usa destinoTrasLogin. Solo /modules/<nombre>/ y /dashboard/.
**Why**: Prueba en S25: con la app cerrada, tocar la notificación abría el dashboard.
**Where**: src/app.js, permissionMiddleware.js, public/login/index.html, scripts/security/destinoLogin.test.js.
**Learned**: Falta confirmar en el celular (hipótesis: el arranque no envía cookies Strict). Pruebas del dueño en staging: app cerrada y tras reiniciar recibe, logout/login, otro usuario, PC en otro módulo y enlace de WhatsApp: pasaron. Pendientes: tras 1-2 h y iPhone.

---

<a id="m275"></a>

## #275 ODD notificaciones-abrir-registro: A1-A5 implementadas, falta A6

*Arquitectura · 2026-11-25*

**What**: Rama feat/notificaciones-abrir-registro (41e82967, bad0470e, c5f40680, f8570fc3; sin push). Push abre /modules/<x>/?aviso=<id>; GET /api/notificaciones/:id (solo dueño); el SW manda mensaje a la ventana ya en el módulo; el login conserva solo aviso=<n>; Vales (GET /api/vales/:id/ubicacion) y Viáticos (GET /api/viaticos/solicitudes/:id/ubicacion) ubican el registro; Incidencias y Proyectos reutilizan alAbrir. Módulos llaman centroNotificaciones.abrirPendiente() al terminar de cargar.
**Why**: El dueño pidió abrir el registro desde campana y push en los cuatro módulos.
**Where**: odd/tasks/notificaciones-abrir-registro.md; public/js/notificaciones.js; public/sw.js.
**Learned**: Viáticos antiguos sin referencia no abren nada. Verificado: 55+8 pruebas, sintaxis y localizadores en solo lectura. Falta A6: navegador en localhost y clic real del dueño.

---

<a id="m276"></a>

## #276 Apertura del registro desde avisos: implementada y probada en navegador (falta clic real, sin push)

*Descubrimiento · 2026-11-25*

**What**: rama feat/notificaciones-abrir-registro (sin push). En Chrome local: Vales por URL ?aviso, mensaje del service worker y campana OK; vale eliminado muestra aviso; aviso ajeno 404; Viáticos OK con aviso simulado en el navegador. Incidencias solo la ruta (sin registros locales); Proyectos sin verificar (la cuenta de pruebas no tiene permisos).
**Why**: El dueño pidió probarlo desde su computadora.
**Where**: odd/tasks/notificaciones-abrir-registro.md.
**Learned**: Se puede probar la acción de un módulo sin escribir en la BD interceptando fetch de /api/notificaciones/<id> y disparando el mensaje 'abrir-aviso'.

---

<a id="m277"></a>

## #277 PR #229: abrir el registro desde la notificación, clic real confirmado en escritorio

*Decisión · 2026-11-25*

**What**: 2026-11-25: PR #229 (feat/notificaciones-abrir-registro) a dev. El dueño confirmó que al tocar la notificación en su PC se muestra el vale.
**Why**: Cerrar el flujo de abrir lo que nombra un aviso.
**Where**: GitHub PR #229.
**Learned**: Pendiente en staging: S25 con la app cerrada, Incidencias con una real, Proyectos, aviso de Viáticos generado de verdad; además prueba tras 1-2 h e iPhone.

---

<a id="m278"></a>

## #278 Sesión del 2026-11-25

*Descubrimientos de sesión · 2026-11-25*

- Una respuesta no debe borrar cookies que no recibió (sesión huérfana al abrir la app instalada).
- El login debe conservar el destino y ?aviso.
- El service worker no debe omitir avisos por otra ventana del portal en otro módulo.

---

<a id="m283"></a>

## #283 Sesión del 2026-11-25

*Descubrimientos de sesión · 2026-11-25*

- El aviso de atraso solo miraba lo pendiente: moverlo de hora silenciaba atrasos entregados temprano.
- Hay un archivo suelto «d» (salida de git branch) en la raíz, sin seguimiento.

---

<a id="m307"></a>

## #307 ODD vales-notificaciones-por-tienda: B1-B4 implementadas, falta B5 (sin push)

*Arquitectura · 2026-11-26*

**What**: Rama feat/vales-notificaciones-por-tienda. Campana, contador, resumen, toast, sonido y push de Vales siguen las tiendas marcadas por el supervisor (selección guardada en servidor); bloque plegable «N sin leer en M tiendas que no ves». Documento completo: odd/tasks/vales-notificaciones-por-tienda.md.
**Why**: Historia de usuario de un supervisor rotativo.
**Where**: migración notificaciones_por_tienda; src/core/notifications/{alcanceSql,alcanceRepository}.js; valeFiltroAvisosService; GET/PUT /api/vales/filtro-avisos; public/js/{alcanceAvisos,notificaciones}.js.
**Learned**: Hasta aplicar la migración (npm run migrate) las notificaciones fallan en un servidor con esta rama. Tiendas reasignadas por el admin se limpian al abrir Vales. En este Bash los heredoc con apóstrofes fallan: escribir con Write, y no reutilizar nombres de scripts del scratchpad (un docs.js viejo se ejecutó y duplicó líneas en CLAUDE.md; revertido).

---

<a id="m314"></a>

## #314 Sesión del 2026-11-26

*Descubrimientos de sesión · 2026-11-26*

- `asesor_id` NULL needs `<=>` in the visibility rule; plain `=` hid unread notifications.
- `tiendas` has no `nombre` column (codigo + empresa + subdivision).

---

<a id="m315"></a>

## #315 Verified admin store change (C2) and push store filter by code

*Descubrimiento · 2026-11-26*

**What**: C2 verified over the local API with supervisor regional@ (admin add/remove store) and push filter verified 11/11 with pushService.enviar, fake sender, inside a rolled-back transaction (db.query patched to tx.query).
**Why**: Owner asked to close story 1 checks; real-device push postponed.
**Where**: feat/vales-notificaciones-por-tienda; odd/tasks/vales-notificaciones-por-tienda.md.
**Learned**: Removing supervisor_tiendas does not drop a store that stays covered through a special-supervision advisor. Pending: device push, push branch + PR to dev.

---

<a id="m319"></a>

## #319 Pushed cancel-after-delivery branch

*Descubrimiento · 2026-11-26*

**What**: 2026-11-27: PR #236, #237, #238 open to dev; branch fix/vales-cancelar-tras-entregar (migration 62) pushed, PR not opened yet.
**Why**: Owner asked to commit and push.
**Where**: GitHub JosBar765/portal-empresarial.
**Learned**: Merge-tree against the three PR branches had no conflicts; two-workshop cancel verified live.

---

<a id="m321"></a>

## #321 Sesión del 2026-11-26

*Descubrimientos de sesión · 2026-11-26*

- Designer "cannot cancel twice" is really the rule that blocks cancel once that designer ever delivered a proposal for the voucher; the lead cannot reassign while it is in process (reassign only through disapproval).
- Allowing cancel naively would let the lead approve the old rejected proposal («Revisar propuesta» takes the latest one).
- Sessions left open by a crashed test script free themselves ~30 s without sockets.

---

<a id="m326"></a>

## #326 Sesión del 2026-11-27

*Descubrimientos de sesión · 2026-11-27*

- Verdict: mergeable. Merge simulation of origin/staging (52452ae1) with 301aefa4 and with 1ce63184 had no conflicts.
- Live remote `dev` is d7004d0c (PR #241 merged 2026-11-27 09:16 local); local `dev` and `origin/dev` were still at 301aefa4.
- Scope: PRs #236 to #241 (Vales and notifications). CI green on the PRs; no CI run listed for the dev commit 301aefa4.
- New migrations: 60_notificaciones_por_tienda, 61_notificaciones_tienda_de_eliminados, 62_propuestas_anuladas. Read, not executed. They run at server start in staging.
- No changes in src/config, package.json or package-lock.json. `.env.example` was not checked (commands including it were denied by permissions).

---

<a id="m340"></a>

## #340 Verified OV push, admin view and collision fix; quote suggestion pending

*Descubrimiento · 2026-11-27*

**What**: Third round: collision fix verified live (3/3 'ya fue resuelta'); admin read-only and notified; desktop push verified (register and reject arrive, correct/delete do not); local gerentezona13 password reset to the seed value. Notes committed on feat/vales-registro-venta-ov, not pushed.
**Why**: Owner asked to test the rest and fix discrepancies.
**Where**: odd/tasks/vales-registro-venta-ov.md.
**Learned**: Notification.requestPermission needs the owner's click; reg.getNotifications() verifies displayed pushes. The owner's Chrome stays subscribed (admin claude, Ventas desktop) and receives only while that account has logged in. Admin receives the owner-directed rejection text. Open: quote suggestion offers money amounts (needs a minimum-digit rule from the owner); PR not opened.

---

<a id="m345"></a>

## #345 Merged-branch end-to-end tests of OV and supervisor visibility passed

*Descubrimiento · 2026-11-27*

**What**: Temporary merge (deleted) of both branches: 122 vales/notification tests + 8 security tests pass; full lifecycle via API passed; two real supervisors on one OV resolve once; modifying a sold voucher is not blocked; advisor report 238 to 239 matches a direct count. Test voucher GT-MTC-1126-9475 left sold.
**Why**: Owner asked to test everything not yet tested.
**Where**: feat/vales-registro-venta-ov, fix/vales-supervisor-ve-supervisores (neither pushed).
**Learned**: node --test needs a glob for scripts/security. Untestable locally: phone push (needs HTTPS), staging, production volume; CI migration/startup checks run on the PR.

---

<a id="m346"></a>

## #346 Sesión del 2026-11-27

*Descubrimientos de sesión · 2026-11-27*

- Excluding supervisor-advisors from listarAsesoresPorSupervisor was intentional (c2f285c4) but let supervisors authorize vouchers they could not see.
- Tests importing vales services must stub config/env and config/database.

---

<a id="m347"></a>

## #347 Sesión del 2026-11-27

*Descubrimientos de sesión · 2026-11-27*

- listarAsesoresPorSupervisor excluded every supervisor-advisor on purpose (c2f285c4), so supervisors could authorize vouchers they could not list or open.
- The cotizacion field mixes money and OV codes (DECIMAL 10,2, max 8 integer digits); no money metrics are reliable.
- Importing vales services connects to the database; tests must stub config/env and config/database.
- A local test script logging in with an account closes the browser session of that account (single session).

---

<a id="m392"></a>

## #392 Sesión del 2026-12-04

*Descubrimientos de sesión · 2026-12-04*

- Revisar solo algunas páginas del PDF dejó pasar barras agrupadas mal dibujadas.
- Un vale puede regresar a APROBADO_DEPARTAMENTO después de llegar al asesor; esa llegada ya no cuenta.

---

<a id="m397"></a>

## #397 Análisis de notificaciones: bugs abiertos (avisos largos, watchers, campana)

*Descubrimiento · 2026-12-04*

**What**: Read-only audit of portal notifications; nothing fixed. Open bugs found by code reading: (1) notificaciones.mensaje VARCHAR(500) never truncated, long comments drop the whole notice; (2) vigencia/adjuntos watchers share one try for warning and expiry; (3) bell does not refetch on socket reconnect; (4) Viaticos notifies the actor; plus minor watcher issues.
**Why**: Owner asked whether anything was left pending in notifications.
**Where**: src/core/notifications, src/modules/*/watchers, public/js/notificaciones.js
**Learned**: 56 notification tests pass; none of the bugs was reproduced at runtime and sql_mode was not checked.

---

<a id="m398"></a>

## #398 Fix: avisos largos se perdían y la campana no recargaba al reconectar

*Error corregido · 2026-12-04*

**What**: Both fixed on branch fix/notificaciones-avisos-largos-y-reconexion (5c72711a, a667caaf, c44310fa), not pushed. notificacionService.registrar truncates messages to 500 chars with an ellipsis; the bell reloads on socket connect. Task document: odd/tasks/notificaciones-avisos-largos-y-reconexion.md (all tasks done).
**Why**: Audit of notifications; owner approved fixing both.
**Where**: src/core/notifications/notificacionService.js, public/js/notificaciones.js
**Learned**: 58 offline tests pass; browser and real database checks pending. Still open: watchers sharing one try, Viaticos notifying the actor, dashboard badges on reconnect.

---

<a id="m401"></a>

## #401 Notificaciones: todo en staging; falta prueba en dispositivos y pase a main

*Decisión · 2026-12-04*

**What**: PRs 261-266 done: all notification fixes, including the Incidencias reassignment push, are in staging. Local folder on updated dev; only dev and main remain as local branches.
**Why**: user closed the cycle.
**Where**: .agents/reglas/reglas_notificaciones.md "Sin verificar todavía"
**Learned**: still pending: real device push in staging, iPhone/iPad, battery saving, hosting suspension, Asesor role needs proyectos.gestionar to enable Proyectos push, and staging to main.

---

<a id="m403"></a>

## #403 Sesión del 2026-12-04

*Descubrimientos de sesión · 2026-12-04*

- `notificaciones.mensaje` is VARCHAR(500): longer text made the multi-row insert fail for everyone; it is now truncated in notificacionService.
- A notice type needs a category in core/notifications/categorias.js AND the recipient needs one of the category permissions, otherwise the bell works but push can never be enabled (found in Incidencias reassignment).
- Role defaults on a clean install only expose Vales categories to non-admin roles; Viaticos, Incidencias and Proyectos depend on permissions granted by the admin. Asesor needs proyectos.gestionar to enable Proyectos push.
- Watchers: process each record in its own try; slow runs use core/utils/sinSolape (vigencia, atraso). adjuntosWatcher does not need it (atomic mark and per-vale mutex).
- CI runs only on PRs targeting dev, staging or main, so stacked PRs must target dev. Merge commits, not squash.
- Push can be tested end to end without devices by preloading a stub of web-push sendNotification with NODE_ENV=development and generated VAPID keys.

---

<a id="m404"></a>

## #404 Cómo arrancar un módulo nuevo del portal: lecturas, puntos de registro y trampas

*Patrón · 2026-12-04*

**What**: Checklist for a new module. Read CLAUDE.md, README.md section 4, .agents/reglas/reglas_modulo.md, reglas_disenoUI.md, reglas_archivosSQL.md, reglas_entornos.md, reglas_notificaciones.md; use incidencias or proyectos as recent examples.
**Why**: owner's next task is a new module and wants context recovery.
**Where**: src/modules/<id>/, public/modules/<id>/, src/app.js (after authenticateJWT), src/core/permissions/modulesCatalog.js, database/seed.sql plus idempotent script in database/migrations (last number seen 66; numbers have duplicates, check before naming), .agents/modulos/<id>/, CLAUDE.md section 9
**Learned**: Figma mockup approved before any screen code. If it notifies: every type needs a category whose permissions match its recipients, never notify the actor, messages are truncated at 500, update categorias tests. Critical actions only in production. Verify responsive on desktop and mobile. Unbroken free text needs overflow-wrap anywhere.
