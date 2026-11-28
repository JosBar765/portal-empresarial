# Vales: management reports 5 and 6

Branch: `feat/vales-reportes-gerencia` (from `origin/dev` 6b61b9c7, not pushed).
Mockup approved by the owner on 2026-11-27: Figma `N85CeWuBlGxZ7xCwK64Czg`, page "Reportes 5 y 6" (`36:2`).
Frames: R5 desktop `36:12`, R6 desktop `39:2`, R5 mobile `41:2`, R6 mobile `41:383`, states `41:723`/`41:1319`/`41:1707` (desktop) and `41:2312`/`41:2705`/`41:3302` (mobile), configuration modal `41:3691`/`41:3705`.

## Objective and why

Management finds reports 1-4 not useful. Build report 5 "Talleres de Diseño y Cumplimiento" and report 6 "Vendedores y Tiendas" beside them; reports 1-4 are removed later, in separate work.

## Constraints

- Reports 1-4 must not change behaviour. New services and views; reuse shared pieces without altering them.
- Layers controller → service → repository; vanilla JS; no new dependencies; no inline handlers; UI copy in Spanish; short comments; keep CRLF.
- Permissions only by migration (never `seed.sql`/`schema.sql`), granted to Administrator only.
- No PDF or Excel for 5 and 6 ("Descargar PDF" stays disabled).

## Business rules (owner decisions)

- Only authorized vouchers count; "created" = authorized, MOD vouchers included. Period filters by delivery date, current period bar.
- Not measured: drafts, deleted vouchers, supervisor rejections, OV sales.
- Closed period (range ends before today): state as of the end of its last day, labelled "Datos al dd/mm/aaaa". Running period: today. Rebuild from `vale_historial` (insert-only), not from columns that are cleared (`atraso_congelado_en`, `disenador_id`, `fecha_asignacion`).
- Delay in days, calendar-day rule. On-time % = on time / delivered (R5) or / received (R6). Percentages: whole numbers, "<1%" when above zero and below 1.
- A voucher shared by several workshops is delivered or late for all of them at once.
- R5 "delivered" = workshop manager approval (as reports 3 and 4); R6 "received" = it reached the advisor (as reports 1 and 2).
- Intake rejections: per workshop only. Rejected proposals: only advisor rejection rounds the workshop accepted, charged to whoever made that proposal. A voucher counts once per workshop/designer however many times it was rejected. Manager disapprovals are not shown.
- Designer figures go to the last designer who delivered (the assigned one at the cutoff).
- One general compliance target (default 90), edited through a "Configuración" button gated by its own permission. It colours compliance in R5 and the on-time column in R6: green at target or above, amber from 70, red below.
- Scope by permission, never by role name: R5 `vales.gestionar_taller` → own workshops; R6 `vales.supervisar` → every voucher of the covered stores, with their advisors underneath; otherwise everything.
- Hierarchical table opens expanded and collapses; charts collapse like today.
- Dropped from the board: "% autorizado", drafts/rejected/deleted columns and the "Calidad Ingreso" card.

## Stated implementation assumptions (not separately confirmed)

- R5 groups: a workshop row holds vouchers with a designer; rows without designer go to the "Sin asignar" group. The rejections chart denominator "recibidos" is every voucher the workshop received, so intake rejections stay under their workshop.

## Tasks

All tasks are delegated direct (writer trigger: 2+ non-trivial files). Test-first applies to pure rules (runner: plain `node scripts/reportes/*.mjs`); views are checked structurally and in the browser.

- [ ] T1 Report 5 backend: migration `64_reportes_gerencia.sql` (permissions `vales.reporte_cumplimiento_talleres`, `vales.reporte_vendedores_tiendas`, `vales.configurar_reportes`; target parameter), pure history reconstruction + tests, repository reads, service, routes/controller (`/reportes/cumplimiento-talleres` and `/opciones`), configuration endpoints (`/reportes/configuracion` GET/PUT).
- [ ] T2 Report 6 backend: pure rules + tests, service, routes/controller (`/reportes/vendedores-tiendas` and `/opciones`).
- [ ] T3 Report 5 frontend: catalog entry, filters, cards, charts, hierarchical table, states, mobile.
- [ ] T4 Report 6 frontend and configuration modal.
- [ ] T5 Docs (flow §11.1, README, permisos_por_permiso, new correcciones file) and verification (CI syntax check, tests, browser desktop and mobile; applying the migration locally needs the owner's permission).

- [ ] T6 Board interactions for both reports (owner, 2026-11-28; mockup dispensed): charts drill down by filter (R5 workshop → designer → week; R6 store → advisor → week), each rejections view with its own title, subtitle, rate badge and colours, hover tooltips, legend toggles series, "Mostrando:" line and "Limpiar filtros". Intake rejections stay per workshop at every level.
- [ ] T7 Instant secondary filters (owner, 2026-11-28): «Generar» fetches the period once (scoped by permission on the server); workshop/designer/staff-with-zero (R5) and store/advisor/staff-with-zero (R6) filter in the browser without querying. Period or report changes still require «Generar».

## Acceptance

Figures match the rules above; cards, charts and totals agree with each other; scope enforced server-side (403/400, never 401); reports 1-4 unchanged (their scripts still pass).

## Delivery

Forecast well above 400 authored lines. Strategy `ask-on-risk`; chain strategy: pending owner answer.

## Progress

T1 (delegated writer): implemented, not committed. Observed: `probarReporteGerenciaHistorial.mjs` 11 cases and `probarReporteGerenciaTalleres.mjs` 13 cases pass (writer and parent); writer also ran `scripts/ci/sintaxis.js` and `probarFiltroDesglose.mjs` successfully. Not run: migration, SQL, endpoints, HTTP.

Confirmed by the owner (2026-11-27): the delay ends when the voucher reaches the advisor (fusion), so one approved on time but fused late counts as late.

Chain strategy chosen: `feature-branch-chain` (tracker: this branch). T1 committed as three slices, each under 400 lines: `f8dd165a` (history reconstruction), `c097af12` (report 5 rules), `a3275d92` (endpoints, migration 64). Pending: native review of `6b61b9c7..a3275d92` assessed high; preflight stopped with `managed_assets_outdated` (needs `gentle-ai sync --agent claude-code`, owner permission). T1 stays unchecked until the SQL and endpoints are run.

Owner decision (2026-11-27): build this feature without native review (candidates left unreviewed; the global switch is untouched). Substitute check: one independent read-only verifier over the backend after T2.

T2 committed: `ce7e31af` (9 cases pass). Independent backend verifier: no blocking defect; open fixes: raw DB message in report 5 service, double-counted "recibidos" for "Sin asignar", compliance rounding that can show a missed target as met, designer filter dropping intake rejections, rejected-proposal percentage denominator (owner question).
T3 committed (screen tests 8 cases pass; browser not verified).
T4 committed: `38d27fab`, `57901099` (12 cases pass; browser not verified).
Verifier fixes committed: `6b6492cd` (history 11, workshops 18, sellers 10, screen 13 cases pass). Rejected-proposal percentage is over vouchers that ever delivered a proposal (owner decision).
Known outside scope: `valeReporteEquiposService._acceso` (reports 1-4) can return a raw database message as 403.
T5 docs committed: `5c7b3fda`. Migration 64 applied to the local dev database on 2026-11-28 with the owner's permission (0 pending).

Next: browser verification (owner restarts the server). Open: wording of the closed-period banner.

T6 committed (history 11, workshops 23, sellers 12, screen 18 cases pass). Fixed a toggle wiring bug in the rejections chart. Not verified in the running portal.

T7 committed as one unit (moving the aggregation to the browser is atomic; above the 400-line heuristic). Old versus new results identical on random fixtures (writer: 15000 R5, 7500 R6 comparisons). Not verified in the running portal.
