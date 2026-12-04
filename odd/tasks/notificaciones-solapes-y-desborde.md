# Overlapping watcher runs, bell overflow and remaining audit checks

Branch: `fix/notificaciones-solapes-y-desborde`, stacked on `fix/notificaciones-watchers-y-viaticos` (same watcher files). No push or PR without the owner.

## Objective
Close what was left of the 2026-12-04 notification audit.

## Tasks (route: inline, small already-mapped edits)
- [x] S1 A slow vigencia or atraso run no longer overlaps the next one (`core/utils/sinSolape`).
- [x] S2 A text with no break point no longer overflows the bell.
- [x] S3 Open Incidencias and Proyectos notices in a browser.
- [x] S4 Docs: guide, previous task, duplicated bucket bullet in `reglas_entornos.md`.
- [x] S5 Deciding a closing marks `cierre_pendiente` read (`cierreService`, `scripts/notificaciones/cierre.test.js`, RED 2 of 4 first).
- [x] S6 Free text without break points wraps in Proyectos (`styles.css`).

## Evidence
- RED: both `solapes.test.js` tests notified twice. GREEN: 131/131 (notificaciones and vales), `ci:sintaxis` 859 files.
- Black box with the three notification branches merged (temporary server, disposable MySQL): 24/24.
- Browser: the incident notice opens the incident from the bell and from `?aviso=`; another user's notice does not open; Proyectos follow-up, returned closing, pending closing and activation request open their screens; the unbroken text wraps in the bell.

- S5/S6: 135/135 offline tests, syntax check 860 files; black box on a disposable database (pending notice read after return and after approval, unread again after resend); browser at desktop and 375x812 as supervisor and manager, no overflow. The two long-message black-box scenarios fail on this branch because truncation lives in `fix/notificaciones-avisos-largos-y-reconexion`.
- Not seen on screen: the assistant draft notice and the timeline notes (same CSS rule).

## Limits and findings
- A run that never settles would now stop that watcher until restart.
- Fixed in S5: `cierre_pendiente` stayed unread after the closing was decided.
- Fixed in S6: the project closing screen overflowed with an unbroken comment.
- Pending: real device push, iPhone/iPad, battery saving, push categories by role, production `sql_mode`, MariaDB, hosting suspension.
