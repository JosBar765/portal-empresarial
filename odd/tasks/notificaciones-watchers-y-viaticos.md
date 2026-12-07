# Remaining notification bugs: watchers, Viáticos and bells

Branch: `fix/notificaciones-watchers-y-viaticos` (from `origin/dev` 0b51757a, independent of `fix/notificaciones-avisos-largos-y-reconexion`). No push or PR without the owner.

## Objective
Close the rest of the 2026-12-04 notification audit.

## Tasks (route: inline, small already-mapped edits; tests in `scripts/notificaciones/fallos.test.js`)
- [x] W1 Vigencia and adjuntos watchers: a failing warning stops neither the other warnings nor the expirations.
- [x] W2 Viáticos never notifies the actor.
- [x] W3 Proyectos watcher removes the seal when delivery fails, so it retries.
- [x] W4 Resending a rejected voucher re-enables its "about to expire" warning.
- [x] W5 Bells and dashboard badges refresh when the server marks notices read, and badges also on reconnect.

## Left on purpose
- The late-voucher watcher still marks without waiting for the save: retrying would repeat the toast and sound every minute while the failure lasts.
- Watcher re-entrancy (confirmed, not fixed): two overlapping `revisarAtrasos` or `revisarVigencia` runs notify each user twice. It needs a run longer than the 60 s interval.
- Unverified suspicion: hosting suspending the process.

## Evidence
- RED: the 7 new tests failed on the previous code. GREEN: 7 pass.
- Disposable MySQL 8.4 (strict `sql_mode`), both notification branches merged: migrations applied, `scripts/proyectos/verificar-avisos.js` 38/38; real-DB checks passed for long messages, vigencia isolation, resend, seal removal, `marcarLeidos` and Viáticos recipient ids.
- Black box (temporary servers on 127.0.0.1, disposable MySQL, fake Storage, watcher intervals compressed to 10 s), both notification branches merged vs `origin/dev`: HTTP scenarios pass with the fixes (vigencia, adjuntos, resend, long Proyectos notices, watcher retry, Viáticos create/authorize/reject/settle); the same scenarios fail on `dev` where each bug is.
- Browser: with the fixes the bell catches up after a reconnect and badges drop when someone else resolves a request; on `dev` neither happens. Long notices wrap on desktop and mobile.
- Unit tests on the merged tree: 131/131.
- Found, not fixed (already in `dev`): a long run with no break point overflows the bell sideways.
- Pending: real device push, iPhone/iPad, production `sql_mode`, MariaDB, hosting suspension.
