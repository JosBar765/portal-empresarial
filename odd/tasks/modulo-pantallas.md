# Pantallas module

## Objective
Port the "Pantallas de Planta" artifact into the portal as the `pantallas` module, keeping every function.

Source: `../portal-empresarial-recursos/pantallas/pantallas` (read-only reference).

## Why
Management asked for the digital signage tool inside the portal.

## Constraints
- Branch `module/pantallas` (from `dev` a0ebdf5e). One branch for the whole module. No push or PR without the owner asking.
- Portal design for the admin panel only. The TV canvas and its 9 templates stay identical to the original.
- No Figma mockup for this module (owner decision).
- Portal auth, MySQL and Supabase Storage replace the original users, SQLite and local disk.
- Commits in Spanish, Conventional Commits, no AI attribution.

## Decisions
- TV entry: no login, address `/tv/<slug>` with no key. Changed by the owner: the keyed address was too long to type and management does not consider the data sensitive. Anyone who guesses the slug sees what the TV shows. `comun` and `js` are reserved slugs.
- Permissions: `pantallas.ver`, `pantallas.editar`, `pantallas.administrar`. No new role. Migration grants Administrator only.
- Per-user screen assignment and birthday level are module data (tab "Accesos"). No row: no screens, birthdays read-only.
- Images: up to 10 MB, JPG/PNG/WEBP/GIF, own public bucket, new required env var `SUPABASE_STORAGE_BUCKET_PANTALLAS`.
- Contents must be turned off before deletion (backend enforced). Screens and birthdays delete as in the original.
- A file is deleted only when nothing references it (duplicate shares the image URL), and only in production.
- No notifications (the original has none). Module starts empty. Backup, user and sample-data scripts are not ported; the Raspberry kiosk script is documented.

## Tasks
- [x] P1 Migration (tables, initial settings, permissions), `seed.sql`, catalog, placeholder page, initial docs. Check: `ci:sintaxis`, `ci:migraciones` on a disposable MySQL.
- [x] P2 Panel API (`/api/pantallas`), env var and bucket. Check: see/modify rules against the original.
- [x] P3 TV: templates, player, keyed public feed. Check: side by side, landscape and portrait.
- [x] P4 Panel: contents and editor (preview, rich text, Excel paste). Check: side by side, desktop and mobile.
- [x] P5 Panel: screens, birthdays, settings, access. Check: side by side, desktop and mobile.
- [x] P6 Function-by-function review, docs, `CLAUDE.md`.
- [x] R1 Fix the code review findings (owner asked for all): table rows after a cancelled save, double submit, save during upload, TV order, move with filters, impossible birthday dates, empty replace.
- [ ] R2 `.env.example`: confirm it carries `SUPABASE_STORAGE_BUCKET_PANTALLAS` and commit it (owner; the agent may not read it).

Route: direct inline (the owner did not ask for subagents).

## Test policy
The repository has no test runner for features; pure rules get `node --test` scripts under `scripts/pantallas/` from P2.

## Evidence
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

## Next step
Before merge: bucket and env var per environment.
