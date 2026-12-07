# Memoria de Josué: Proyectos

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#248](#m248) 2026-11-24 · Descubrimiento: Auditoría PR #200 (Proyectos): login/CSRF, CSP, sesión revocable, migraciones
- [#400](#m400) 2026-12-04 · Error corregido: Proyectos: cierre_pendiente se marca leído y texto libre ya no desborda

---

<a id="m248"></a>

## #248 Auditoría PR #200 (Proyectos): login/CSRF, CSP, sesión revocable, migraciones

*Descubrimiento · 2026-11-24*

**What**: Auditoría de la PR #200 (módulo Proyectos, AndrewUMG, merge 3b35d246 el 2026-11-23; 261 archivos, +26959/−246). Fuera del módulo cambió: (1) CSRF: se quitó action=csrf y el csrf_token del login; era decorativo (string fijo, nadie lo validaba); la protección real sigue siendo sameSite strict. (2) tokenService.sesionViva: el access token ahora exige su sid vigente en sesiones_activas (una consulta por petición); logout/otra sesión lo invalida al instante (probado: 401 al reenviar el token tras logout). El sid ya existía: no cierra sesiones al desplegar. (3) CSP nueva y estricta (src/core/seguridad/csp.js): scripts por hash de los HTML en línea, scriptSrcAttr none, sin unsafe-inline en scripts; el frontend no usa onclick= ni hosts externos bloqueados; probado en navegador con Vales. (4) login/index.html: form con method post y action /api/auth.php?action=login como respaldo nativo. (5) database.js: ER_DUP_ENTRY se loguea como info. (6) Vales frontend: solo prellenado desde Proyectos (?prellenar=, ?volver= validados por regex). (7) package-lock: bumps transitivos (tslib, sharp), 6 paquetes quitados, sin cambio en package.json, todo de registry.npmjs.org.
**Why**: el dueño pidió saber qué se mergeó y por qué había una llamada a «auth/php».
**Where**: src/app.js, src/core/auth/{authController,tokenService}.js, src/core/permissions/permissionMiddleware.js, src/core/seguridad/csp.js, public/login/index.html.
**Learned**: /api/auth.php (con punto, sin PHP) es del commit inicial 53809a93 del dueño (2026-08-14): app.use('/api/auth.php', authRoutes); no lo introdujo la PR. Las migraciones de Proyectos 33–43 repiten números con otras (ej. 43_viaticos_reportes) pero el ejecutor ordena y registra por nombre completo: no rompe, aunque va contra NN_tema. Pendiente: Proyectos y Tiempos no se probaron en pantalla; dev va 177 commits adelante de staging (migraciones 33–43, 52–54 se aplican solas en staging).

---

<a id="m400"></a>

## #400 Proyectos: cierre_pendiente se marca leído y texto libre ya no desborda

*Error corregido · 2026-12-04*

**What**: S5 cierreService.darVistoBueno/devolver call avisosService.resolver('cierre_pendiente'); S6 overflow-wrap:anywhere on free-text classes in public/modules/proyectos/css/styles.css. Commits 6af9e2a9, 4f2fe0b6, 9c5c1079 on fix/notificaciones-solapes-y-desborde (NOT pushed; stacked on fix/notificaciones-watchers-y-viaticos). Doc: odd/tasks/notificaciones-solapes-y-desborde.md.
**Why**: pending notice stayed unread after the decision; unbroken text overflowed the closing screen.
**Where**: cierreService.js, styles.css, scripts/notificaciones/cierre.test.js, avisos_y_vigilante.md
**Learned**: 135/135, black box and browser (desktop + mobile) OK. Review assess medium, under_budget. Push is waiting for the user's decision.
