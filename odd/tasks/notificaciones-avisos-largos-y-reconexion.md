# Long notices and bell refresh on reconnect

Branch: `fix/notificaciones-avisos-largos-y-reconexion` (from `origin/dev` 0b51757a). No push or PR without the owner.

## Objective
- A message longer than `notificaciones.mensaje` (VARCHAR(500)) must not drop the notice.
- The bell must show what was emitted while the socket was disconnected.

## Design
- Truncate with an ellipsis in `notificacionService.registrar`, the single point every emitter uses. No migration.
- The bell reloads its first page on every socket `connect`, the first one included.

## Tasks (route: inline, two small already-mapped files)
- [x] N1 Truncate long messages. RED then GREEN in `scripts/notificaciones/push.test.js`.
- [x] N2 Reload the bell on connect. RED then GREEN in `scripts/notificaciones/abrir.test.js`.

## Evidence
- `node --test scripts/notificaciones/*.test.js`: 56 pass and the 2 new tests fail before; 58 pass after.
- Pending: browser check against the owner's running server; behaviour against a real database.

- Commits: N1 5c72711a, N2 a667caaf.

## Out of scope (found in the same audit)
Vigencia and adjuntos watchers sharing one `try`; Viáticos notifying the actor; dashboard badges not refreshing on reconnect.
