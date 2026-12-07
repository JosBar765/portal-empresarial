# Memoria de Josué: Pantallas

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#198](#m198) 2026-11-17 · Decisión: ODD recibos-liquidacion: servidor y pantalla commiteados, falta T6
- [#211](#m211) 2026-11-19 · Decisión: Contadores del PDF de tienda hechos; falta pantalla (mockup pendiente)
- [#241](#m241) 2026-11-23 · Decisión: Reportes: estado de vale compartido en diseñadores, pantalla=PDF y script de verificación contra BD
- [#245](#m245) 2026-11-23 · Error corregido: Verificación visual real: 4 defectos del PDF/pantalla hallados y corregidos
- [#405](#m405) 2026-12-04 · Decisión: Módulo nuevo: portar «Pantallas de Planta» al portal
- [#406](#m406) 2026-12-04 · Decisión: Pantallas: quitar la clave de la dirección de la TV (revierte la opción B)
- [#407](#m407) 2026-12-04 · Decisión: Pantallas: diseño del portal solo en el panel, TV idéntica al original
- [#408](#m408) 2026-12-04 · Decisión: Pantallas: el módulo se llama «Pantallas», id pantallas
- [#409](#m409) 2026-12-04 · Decisión: Pantallas: tres permisos, sin rol nuevo; plan por fases propuesto
- [#410](#m410) 2026-12-04 · Decisión: Pantallas: imágenes máximo 10 MB y bucket propio con variable nueva
- [#411](#m411) 2026-12-04 · Decisión: Pantallas: borrar exige desactivar antes; el borrado elimina la imagen
- [#412](#m412) 2026-12-04 · Arquitectura: odd/modulo-pantallas/tasks
- [#413](#m413) 2026-12-04 · Decisión: Pantallas: no TV pairing code, keep the long link
- [#414](#m414) 2026-12-04 · Descubrimiento: Pantallas: comparación lado a lado con el original completada
- [#415](#m415) 2026-12-04 · Descubrimiento: Code review de module/pantallas: 8 hallazgos sin corregir
- [#416](#m416) 2026-12-04 · Decisión: Pantallas: PR 267 mergeado a dev

---

<a id="m198"></a>

## #198 ODD recibos-liquidacion: servidor y pantalla commiteados, falta T6

*Decisión · 2026-11-17*

**What**: odd/tasks/recibos-liquidacion.md (rama module/viaticos). T0-T5 hechas: mockup aprobado (Figma UxBfvT3cceaLEvnYsnJeZA página 51:87; cambios: PDF solo logo trofeo, botón FIRMAR a pantalla completa). Commits sin push: 1816adf orden de tablas, ed37c9a modal de liquidación compacto, b73e690 recibos servidor (migración 41 viaticos_recibos + monedas.nombre_plural, montoEnLetras, reciboPdfService, endpoints POST /solicitudes/:id/recibos/letras, POST /solicitudes/:id/recibos multipart datos+firma PNG, DELETE /solicitudes/:id/recibos/:reciboId; solicitadoALiquidar incluye comidas y depreciación), 3c43e2c recibos pantalla (recibo.js, reciboDatos.js, firmaPantalla.js, recibo.css). gentle-ai assess: medium, review_due false (under_budget).
**Why**: pedido del dueño 2026-11-17.
**Where**: ver el documento de la tarea.
**Learned**: falta T6 (pruebas API y navegador). Bloqueo: el dueño debe agregar SUPABASE_STORAGE_BUCKET_VIATICOS_RECIBOS a .env y a .env.example (agentes sin permiso) y correr npm run migrate. Solicitud de prueba VIA-GT-39 (id 333, <persona> <correo>) autorizada y terminada.

---

<a id="m211"></a>

## #211 Contadores del PDF de tienda hechos; falta pantalla (mockup pendiente)

*Decisión · 2026-11-19*

What: PDF del reporte de actividad de tienda lleva franja de contadores de dos filas (Ingresados, Fueron urgentes, Sin entregar / Atrasados anteriores+actuales, Entregados con/sin atraso), ~9 % de la página; aprobado en Figma 24:2. Backend suma contadores.atrasados y contadores.sinEntregar. Renombres solo en Reportes 2: Recibidos->Entregados, No entregados->Sin entregar. Where: src/modules/vales/services/valeReporteTiendaService.js, valeReportePdfService.js (_contadoresActividad); tarea en odd/tasks/vales-contadores-pdf-y-pantalla.md. Pendiente: mockups de pantalla 26:2 (escritorio) y 26:43 (celular) por aprobar, luego frontend y docs. Learned: los marcos de Figma de contadores usan auto-layout vertical (insertChild, no appendChild+y); Atrasados anteriores no suman en Ingresados.

---

<a id="m241"></a>

## #241 Reportes: estado de vale compartido en diseñadores, pantalla=PDF y script de verificación contra BD

*Decisión · 2026-11-23*

What: 2026-11-23 — en diseñadores el estado del vale (contadores/secciones) sale de TODAS las filas aunque haya filtro de taller (propias=filas(v) si entregadoPorTaller); partes por diseñador siguen en gráfica/E/T/detalle. Pantalla=PDF: funciones compartidas detalleUrgentes/Efectividad/ATiempo (valeReporteContadores), NOTA_TALLERES/NOTA_DISENADORES, mismo orden de gráfica; PDF Efectividad más ancha con «(N atrasados)». Prueba probarTextosPantallaPdf.mjs. Script de solo lectura scripts/reportes/verificarReportesContraBD.mjs (aborta si no es dev+local) PENDIENTE de correrlo por el usuario: el clasificador bloqueó leer .env, no se pudo verificar contra la BD. Diferencia conocida: gráfica tiendas/asesores PDF = top10+«Otras», pantalla con «Ver las N restantes».

---

<a id="m245"></a>

## #245 Verificación visual real: 4 defectos del PDF/pantalla hallados y corregidos

*Error corregido · 2026-11-23*

What: PDF reales renderizados con PyMuPDF (fitz disponible en Python; script en scratchpad: generar PDFs con valeService contra BD local + fitz get_pixmap) y pantalla con JSON real servido como .txt en public/js/_verif_tmp (borrar después; .txt para no disparar node --watch). Defectos: (1) encabezado de grupo del PDF recortaba nombres largos con «…» -> _partirEnLineas; (2) barra elegida sin vales decía «No hubo vales con entrega» -> filtroDesglose = enfoqueEtiqueta; (3) rótulo «(solo urgentes)» vs «(solo vales urgentes)»; (4) píldora Al día se partía en 2 líneas (.rep-c-atraso .badge nowrap). Sin desbordes a 320/375/700/1024/1500. Gotchas: nunca escribir rutas con C:\\USUARI~1 sin \\Users (crea carpeta suelta en C:\\); el clasificador bloquea rm de C:/USUARI~1. Docs correcciones_84.md.

---

<a id="m405"></a>

## #405 Módulo nuevo: portar «Pantallas de Planta» al portal

*Decisión · 2026-12-04*

**What**: Owner wants the manager's artifact ported as a new portal module keeping EXACTLY all functions, with side-by-side comparisons, in phases, all in one branch. Current platform design; no Figma mockup this time, straight to code.
**Why**: Owner request on 2026-12-04.
**Where**: source <home>\workspace\portal-empresarial-recursos\pantallas\pantallas (server.js, public/admin, public/comun, public/pantalla).
**Learned**: Original is Express + node:sqlite with own users and a public TV route /p/<slug>. Open: TV access, TV look vs portal design, module id. Plan not yet proposed; branch not created.

---

<a id="m406"></a>

## #406 Pantallas: quitar la clave de la dirección de la TV (revierte la opción B)

*Decisión · 2026-12-04*

**What**: The TV address drops the secret key: it becomes /tv/<slug>, without login. Pending implementation.
**Why**: The link is too long to type and management says the information is not that sensitive (owner, 2026-12-04). Supersedes the keyed address (option B).
**Where**: module pantallas: rutasPublicas.js, televisionService, pantallaService, panel pantallas view, reproductor.js, kiosk script, migration pantallas_nucleo (column `clave`), docs, tests.
**Learned**: `comun`, `js` and the preview path live under /tv, so screen slugs must reserve them. The column `clave` is NOT NULL in the migration already applied to the local database, so removing it needs the owner's call.

---

<a id="m407"></a>

## #407 Pantallas: diseño del portal solo en el panel, TV idéntica al original

*Decisión · 2026-12-04*

**What**: Portal design applies only to the admin panel; the TV canvas and its 9 templates stay identical to the original.
**Why**: Avoid redoing the 9 templates and allow side-by-side comparison.
**Where**: future public/modules/pantallas panel and TV player.

---

<a id="m408"></a>

## #408 Pantallas: el módulo se llama «Pantallas», id pantallas

*Decisión · 2026-12-04*

**What**: Visible module name is «Pantallas»; id pantallas, permissions pantallas.<accion>.
**Why**: Owner decision.
**Where**: modulesCatalog.js, src/modules/pantallas, public/modules/pantallas.
**Learned**: The portal has no factory assistant role; the original editors are factory assistants. Role mapping still open.

---

<a id="m409"></a>

## #409 Pantallas: tres permisos, sin rol nuevo; plan por fases propuesto

*Decisión · 2026-12-04*

**What**: Permissions pantallas.ver, pantallas.editar, pantallas.administrar; no new role; migration grants only Administrator. Per-user screen assignment and birthday level stay as module data. Plan by phases proposed, pending approval: 0 branch and task doc; 1 base (migration, permissions, catalog); 2 panel API; 3 TV (templates, player, keyed public feed); 4 panel contents and editor; 5 screens, birthdays, settings, access; 6 QA and docs.
**Why**: Owner approved the three permissions on 2026-12-04.
**Where**: branch module/pantallas (not created yet); last migration seen 66.
**Learned**: Global express.json limit is 200kb while the original allows 2mb; images need a new bucket env var per environment.

---

<a id="m410"></a>

## #410 Pantallas: imágenes máximo 10 MB y bucket propio con variable nueva

*Decisión · 2026-12-04*

**What**: Images limited to 10 MB (original 15 MB); own Supabase bucket with new required env var, proposed SUPABASE_STORAGE_BUCKET_PANTALLAS.
**Why**: Owner decision on 2026-12-04.
**Where**: src/config/env.js, .env.example, CI env, reglas_entornos.md, Hostinger panel before merge.
**Learned**: Plan approval still pending.

---

<a id="m411"></a>

## #411 Pantallas: borrar exige desactivar antes; el borrado elimina la imagen

*Decisión · 2026-12-04*

**What**: Deactivate-first applies only to contents (backend enforced); screens and birthdays delete as in the original, with confirmation. Deleting content, or replacing/removing a photo or logo, deletes the file only if nothing else references it, and only in production via supabaseStorage.eliminar.
**Why**: Owner decision on 2026-12-04.
**Where**: pantallas module.
**Learned**: Duplicate copies the image URL, so references must be checked. Plan approval still pending.

---

<a id="m412"></a>

## #412 odd/modulo-pantallas/tasks

*Arquitectura · 2026-12-04*

File: odd/tasks/modulo-pantallas.md

#### Pantallas module

#### Objective
Port the "Pantallas de Planta" artifact into the portal as the `pantallas` module, keeping every function.

Source: `../portal-empresarial-recursos/pantallas/pantallas` (read-only reference).

#### Why
Management asked for the digital signage tool inside the portal.

#### Constraints
- Branch `module/pantallas` (from `dev` a0ebdf5e). One branch for the whole module. No push or PR without the owner asking.
- Portal design for the admin panel only. The TV canvas and its 9 templates stay identical to the original.
- No Figma mockup for this module (owner decision).
- Portal auth, MySQL and Supabase Storage replace the original users, SQLite and local disk.
- Commits in Spanish, Conventional Commits, no AI attribution.

#### Decisions
- TV entry: no login, address `/tv/<slug>` with no key. Changed by the owner: the keyed address was too long to type and management does not consider the data sensitive. Anyone who guesses the slug sees what the TV shows. `comun` and `js` are reserved slugs.
- Permissions: `pantallas.ver`, `pantallas.editar`, `pantallas.administrar`. No new role. Migration grants Administrator only.
- Per-user screen assignment and birthday level are module data (tab "Accesos"). No row: no screens, birthdays read-only.
- Images: up to 10 MB, JPG/PNG/WEBP/GIF, own public bucket, new required env var `SUPABASE_STORAGE_BUCKET_PANTALLAS`.
- Contents must be turned off before deletion (backend enforced). Screens and birthdays delete as in the original.
- A file is deleted only when nothing references it (duplicate shares the image URL), and only in production.
- No notifications (the original has none). Module starts empty. Backup, user and sample-data scripts are not ported; the Raspberry kiosk script is documented.

#### Tasks
- [x] P1 Migration (tables, initial settings, permissions), `seed.sql`, catalog, placeholder page, initial docs. Check: `ci:sintaxis`, `ci:migraciones` on a disposable MySQL.
- [x] P2 Panel API (`/api/pantallas`), env var and bucket. Check: see/modify rules against the original.
- [x] P3 TV: templates, player, keyed public feed. Check: side by side, landscape and portrait.
- [x] P4 Panel: contents and editor (preview, rich text, Excel paste). Check: side by side, desktop and mobile.
- [x] P5 Panel: screens, birthdays, settings, access. Check: side by side, desktop and mobile.
- [x] P6 Function-by-function review, docs, `CLAUDE.md`.
- [x] R1 Fix the code review findings (owner asked for all): table rows after a cancelled save, double submit, save during upload, TV order, move with filters, impossible birthday dates, empty replace.
- [ ] R2 `.env.example`: confirm it carries `SUPABASE_STORAGE_BUCKET_PANTALLAS` and commit it (owner; the agent may not read it).

Route: direct inline (the owner did not ask for subagents).

#### Test policy
The repository has no test runner for features; pure rules get `node --test` scripts under `scripts/pantallas/` from P2.

#### Evidence
- P1: ci:sintaxis 860 files OK; ci:migraciones scenarios A and B OK on a disposable mysql:8.0; the three permissions reach Administrator only. Not checked in the browser. Not applied to the local database. Commit df0c70d0; review assessment: medium, not due (under_budget), pending in the slice from a0ebdf5e.
- P2: RED observed (rules module missing), then 12/12 rule tests; verificar-api.js 41/41 on a disposable mysql:8.0 with in-memory Storage (it caught a wrong import in the upload, fixed); ci:sintaxis 877 files OK. Real Supabase upload and app.js boot not exercised. Route: direct inline.
- P2 commits 00a2b43b and c5f67414; review assessment from a0ebdf5e: medium, 1569 changed lines, not due (under_budget as reported by the tool), pending in the slice.
- P2 follow-up (owner authorized): bucket variable added to scripts/ci/arranque.js, reglas_entornos.md and reglas_despliegue.md; node --check OK, ci:arranque not run (it starts a server). .env.example still pending: the owner adds it (denied by permission settings).
- P3: feed checks added first (module missing), then verificar-api.js 55/55; templates, icons and types byte-identical to the original, stylesheets differ only in the font path; rules 12/12; ci:sintaxis 884 OK. Player deviations: new address and 404 handling (stops rotation, drops the cached copy). NOT done: side-by-side visual comparison in a browser (needs a running server), so P3 stays unchecked. Route: direct inline.
- P3 commits d28b64c0 and 5f025357; assessment from a0ebdf5e: high (kiosk shell script), review due. Preflight STATUS stopped with managed_assets_outdated: needs gentle-ai sync (owner), then STATUS again. No review has run.
- P3 review: the owner chose to continue without it (2026-12-04). P3 stays unreviewed.
- P4: Excel parsing test-first (3/3); rules 12/12; ci:sintaxis 899 OK; panel imports resolve; function-by-function read against the original admin.js. NOT done: no browser run at all (the local database lacks 67_pantallas_nucleo; applying it needs the owner's permission), so no desktop, mobile or side-by-side check. Route: direct inline.
- P4 commit e0ae62e5; assessment from a0ebdf5e still high (kiosk shell script). Not reviewed: gentle-ai sync is still the owner's.
- Local database migrated with the owner's permission (65_incidencias_reasignacion_en_cadena and 67_pantallas_nucleo). Browser run on the owner's server: desktop create, rich text color, preview, save, switch off, duplicate, reorder, delete, unsaved-changes guard, Excel paste; mobile list and editor. The owner opened the TV address on a real TV over the local network. NOT done: image upload, side-by-side comparison with the original, the other templates one by one, view-only user. Test data left locally: screen "PRUEBA entrada" and one announcement.
- Fix: the multi-select inside a table pushed the page sideways (same CSS rule as the original); its list now floats. Checked at 1366x800 and 375x812.
- Owner declined a TV pairing code.
- P5: birthday paste test-first (RED observed), 16/16 tests; ci:sintaxis 903 OK. Browser on the owner's server: screen create/vertical/ticker/key change (old key 404)/delete; birthdays add/edit/import with a bad row/delete; settings groups, locations, category saved and restored; admin-only list in Accesos; mobile 375 px without page overflow. NOT done: Accesos edit dialog (no non-administrator has module access locally), view-only and edit-only users, logo upload, side-by-side comparison, replace-all import. Route: direct inline.
- P6: server, panel, components, Excel parser, player, TV page, default settings and kiosk script read against the original. One gap fixed (editor empty-screens message); deliberate differences listed in the module README. 16/16 tests, ci:sintaxis 903 OK, imports resolve; no browser run in this phase. View-only and edit-only users are covered by verificar-api.js at API level only (P3 run), not in the panel. Route: direct inline.
- Browser run with the local test administrator (it already holds ver, editar and administrar; no permission changed): fake PNG rejected with its message; real image uploaded to the local bucket, previewed, saved switched off and deleted; logo uploaded, served to the TV feed and removed; birthdays appended, whole list replaced (with confirmation) and emptied; Accesos lists three administrators. Test data removed; the uploaded files stay in the bucket (deletion is production only).
- Non-administrator run (owner authorized a temporary grant to a local supervisor role with one user): view-only saw only its assigned screen's contents, editor read-only, no admin menu, ten write requests answered 403; edit-only created, duplicated and deleted its own contents, shared content stayed read-only, only the ticker editable, birthdays add-only without replace, twelve forbidden requests answered 403. Accesos edit dialog checked. Role permissions restored and test data removed; the supervisor keeps an empty access row (no screens, birthdays read-only).
- Key removed (owner authorized editing 67, which never left this branch, and dropping the column locally): reserved-slug test RED first, then 16/16; ci:sintaxis 903 OK; imports resolve; verificar-api.js 52/52 and ci:migraciones A and B on a disposable mysql:8.0. Local development database: `pantallas.clave` dropped; migrate:estado reports 67 as modified after applied (expected). NOT done: browser or TV run of the new address (needs the owner to restart the server). Earlier evidence that mentions keys describes the previous behavior.
- After the owner restarted the server: /tv/prueba-entrada renders in the browser with its announcement and ticker, no console errors; its feed and the preview address answer 200, an unknown screen 404. The owner then confirmed the new address opens on the real TV.
- Television compared side by side with the running original (its sample data, in a copy of the data fed to both preview pages): the 9 templates, landscape and portrait, 23 slides, identical element geometry, colors, fonts and text. Template scripts and icons byte-identical; stylesheets and TV page differ only in paths; player differs only in address and 404 handling. The player rotation and header were covered by that diff, not by the browser comparison.
- Panel compared with the running original (administrator, desktop): contents list and filters, new-content types, the 9 editors, screens and its dialogs, birthdays and its dialogs, settings, default settings. Fields and actions match; the only differences are the documented ones (address name instead of /p/, Accesos instead of users) and data loaded by the sample script. Compared by reading controls, without saving anything in either panel; behavior of saving actions rests on the earlier portal runs.
- Review fixes (route: direct inline): 4 new tests RED, then 20/20; ci:sintaxis 905 OK; verificar-api.js 55/55 on a disposable mysql:8.0; in the browser with writes intercepted: table stays in step after a cancelled save, save blocked during upload, double click sends one request, invalid date reported, move sends the rows on screen. Double submit and upload guards have no automated test. These fixes depart from the original on purpose (the TV now rotates in the list order).

#### Next step
Before merge: bucket and env var per environment.

---

<a id="m413"></a>

## #413 Pantallas: no TV pairing code, keep the long link

*Decisión · 2026-12-04*

**What**: The owner declined adding a code-based TV pairing flow; the TV keeps using /tv/<slug>/<clave>.
**Why**: Browsers keep the address in history, so typing it once is enough.
**Where**: module pantallas (TV entry).

---

<a id="m414"></a>

## #414 Pantallas: comparación lado a lado con el original completada

*Descubrimiento · 2026-12-04*

**What**: Compared module pantallas with the running original: 9 templates (landscape/portrait, 23 slides) identical by element geometry/style/text; panel fields and actions match except documented deliberate differences. P3-P6 all checked in odd/tasks/modulo-pantallas.md.
**Why**: Owner required keeping exactly all functions.
**Where**: odd/tasks/modulo-pantallas.md
**Learned**: Original runs from the resources folder on port 8080 via iniciar-windows.bat plus cargar-ejemplo-windows.bat. window.name is cleared across origins in the browser pane; pass data between both previews through the URL fragment. Remaining before merge: bucket and SUPABASE_STORAGE_BUCKET_PANTALLAS per environment, .env.example decision, push/PR on owner request.

---

<a id="m415"></a>

## #415 Code review de module/pantallas: 8 hallazgos sin corregir

*Descubrimiento · 2026-12-04*

**What**: Revisión high de origin/dev...module/pantallas (pusheada en 0a4314ed). Importantes: (1) editor.js filtra las filas vacías mutando c.datos antes de confirmar/guardar, desincroniza la tabla; (2) .env.example de la rama sin SUPABASE_STORAGE_BUCKET_PANTALLAS (la copia local sin commitear no se puede leer). Menores: doble clic en modales duplica; guardar durante subida pierde imagen; orden panel vs TV invertido; flechas con filtros; fechas imposibles en cumpleaños; importar vacío con reemplazar borra todo.
**Why**: El dueño preguntó si quedaban bugs y aprobó la revisión.
**Where**: public/modules/pantallas/, src/modules/pantallas/
**Learned**: Varios vienen heredados del original; el dueño pidió mantener exactamente sus funciones. Nada corregido todavía.

---

<a id="m416"></a>

## #416 Pantallas: PR 267 mergeado a dev

*Decisión · 2026-12-04*

**What**: PR 267 (module/pantallas) merged into dev on 2026-12-04, merge 64448a6b, CI check 'verificar' green. **Pending**: before staging/production create the public bucket and set SUPABASE_STORAGE_BUCKET_PANTALLAS per environment (required, server exits without it); confirm .env.example carries it.
