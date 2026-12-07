# vales-filtro-asesores-especiales

## Objetivo
En el selector múltiple de tiendas del Buzón y Trabajo realizado (Supervisor), mostrar en el primer nivel, junto a los países, los asesores con supervisión especial asignados a ese supervisor (p. ej. <persona>), para agregarlos o quitarlos de la vista.

## Decisión del dueño
- Se cambia la regla anterior (`valeBuzonService.js:352-354`): hoy los vales de asesores con supervisión especial NUNCA se ocultan por el filtro de tienda. Esa regla existía porque solo se podía filtrar por una tienda; con el selector múltiple pasa a ser elección del supervisor.
- Semántica: sin filtro activo se ve todo (incluye los especiales). Con filtro activo, se ven los vales de las tiendas marcadas MÁS los de los asesores marcados; un asesor especial no marcado queda oculto.
- Alcance (recomendación aceptada por omisión): solo rol Supervisor, con sus propios asesores asignados (`asesor_supervisores`). Administrador y Gerente no ven estas filas.

## Tareas
- [x] T1 Backend: catálogo con `asesoresEspeciales` del supervisor; parámetro `asesorIds` en el Buzón; quitar el bypass; contadores coherentes. (sintaxis verificada; sin probar contra BD)
- [x] T2 Selector: filas de asesores en el primer nivel (modo múltiple), valor con tiendas y asesores, compatibilidad con valores guardados y limpieza de ids viejos. (26 casos de la prueba del valor; sin probar en navegador)
- [x] T3 Toolbar/buzón: pasar los asesores al selector y los parámetros a la consulta. (sintaxis verificada; sin probar en navegador)
- [ ] T4 Prueba del valor + docs (`supervision_por_asesor.md`, flujo, `correcciones_75.md`), commit.

## Aceptación
- Un supervisor con asesores especiales los ve en el primer nivel con casilla; marcarlos/desmarcarlos filtra el Buzón y Trabajo realizado.
- Con una tienda marcada y el asesor especial sin marcar, sus vales no aparecen; sin ningún filtro sí.
- Admin, Gerente, Reportes y demás selectores no cambian.

## Ruta y evidencia
(se completa por tarea)

## Progreso / próximo paso
Decisión del dueño: el cambio va en la MISMA rama del selector múltiple, `feat/vales-filtro-tiendas-multiple` (pusheada; PR pendiente a dev). Se borró la rama local `feat/vales-filtro-asesores-especiales` (sin commits). Siguiente: escritor delegado T1–T3 (en curso).
