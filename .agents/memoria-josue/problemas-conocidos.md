# Problemas conocidos y cómo se resolvieron

La experiencia de Josué convertida en consulta rápida: síntoma, causa y qué hacer. Revisado el **2026-12-07** sobre el código de `dev`.

## Cómo usar este documento (personas y agentes de IA)

1. Busca aquí por el síntoma, el mensaje de error o el nombre de la tabla.
2. Si no aparece, busca en toda la carpeta: `rg -i "<palabra>" .agents/memoria-josue`. Los números `#NN` son notas con el detalle completo.
3. **Comprueba en el código antes de aplicar nada.** Cada entrada refleja una fecha.
4. `main` (producción) va por detrás de `dev`: un problema ya resuelto puede seguir ocurriendo en producción hasta desplegar. Ver [traspaso-despliegue.md](traspaso-despliegue.md).
5. SQL y cambios en producción los ejecuta una persona, nunca un agente, y con respaldo previo.
6. Cuando resuelvas un problema nuevo, añádelo aquí con el mismo formato.

> ## ⚠️ `npm run staging:refrescar` BORRA la base de destino
>
> Elimina **todas las tablas y vistas** de `DESTINO_*` y las reemplaza por una copia de `ORIGEN_*`.
> `ORIGEN` es **producción** (solo se lee). `DESTINO` es **staging** (se borra). **Nunca los intercambies.**
>
> - Antes, corre `npm run staging:probar-conexion` (solo lectura) y revisa a qué base apunta cada uno.
> - Al pedir confirmación, lee el nombre de la base antes de teclearlo.
> - El script rechaza un destino con «prod» en el nombre y exige la marca de staging, pero no confíes solo en eso: las bases de Hostinger pueden no llevar «prod» en el nombre.
> - Todo dato que solo exista en staging se pierde.
> - Un agente de IA **nunca** ejecuta este comando.

## Usuarios, roles y permisos

### «Tu usuario no tiene una tienda asignada» al crear un vale

- **Causa:** crear exige `vales.crear`, `vales.ver` y una fila en `asesores` con tienda. El panel solo crea esa fila para el rol Asesor. Asignar tienda a un supervisor en el panel llena `supervisor_tiendas`, que sirve para supervisar, no para crear.
- **Solución (supervisor, gerente, encargado, diseñador):** insertar la fila a mano. No se ejecutó esta consulta exacta; pruébala antes en local o staging.

```sql
SELECT id, nombre, rol_id FROM usuarios WHERE email = '<correo del usuario>';
SELECT id, codigo FROM tiendas WHERE codigo = '<CODIGO>';

INSERT INTO asesores (usuario_id, tienda_id)
VALUES (<id_usuario>, <id_tienda>)
ON DUPLICATE KEY UPDATE tienda_id = VALUES(tienda_id);
```

- Si es supervisor, su tienda necesita además un supervisor que la cubra (puede ser él mismo); si no, verá «Tu tienda no tiene ningún supervisor que pueda autorizar tus vales».
- El administrador no está pensado para crear ni administrar vales propios.
- Detalle: [permisos_por_permiso.md](<../modulos/vales de arte/documentacion/permisos_por_permiso.md>).

### Un encargado o supervisor ve el buzón vacío o solo sus propios vales

- **Causa:** su rol no tiene `vales.gestionar_taller` o `vales.supervisar`, y el sistema le muestra la vista de asesor. Pasa si faltan migraciones o si la sesión es anterior al cambio.
- **Solución:** revisar `schema_migrations`, reiniciar el servidor y que cierre sesión y vuelva a entrar: los permisos viajan en el token (nota #171).

### Se asignó un permiso o se desplegó un módulo y no aparece

- **Causa:** muchas migraciones crean los permisos sin asignarlos (o solo al Administrador), y la sesión abierta conserva los antiguos.
- **Solución:** asignar en Administración > Roles y volver a iniciar sesión.

### No se puede cambiar algo de un usuario

- El rol se fija al crear el usuario y no se cambia al editar.
- `vales.supervisar` solo lo admite el rol Supervisor.
- Un asesor está en una sola tienda: desasígnalo antes de moverlo.

### «Sesión activa» (409 `ACTIVE_SESSION_EXISTS`) al iniciar sesión

- **Causa:** solo se admite una sesión por usuario. Una sesión huérfana bloquea hasta que cae su conexión (alrededor de un minuto).
- **Solución:** cerrar la otra sesión o esperar. En una base de desarrollo se puede borrar la fila de `sesiones_activas` de ese usuario.

### Los permisos de producción no coinciden con `seed.sql`

- `schema.sql` y `seed.sql` son solo el estado inicial. La fuente de verdad son las migraciones, más lo que se haya cambiado desde el panel (notas #41 y #161).

## Vales de Arte

### «Creé el vale y no sale en el Buzón»

- **Causa:** el Buzón abre en el mes actual y filtra por **fecha de entrega**, no de creación. Un vale con entrega en un mes posterior no aparece.
- **Solución:** cambiar el período (nota #261).

### El asesor mandó el vale a un taller equivocado

- La aplicación no permite quitar un taller. Hay un procedimiento SQL probado en producción, con diagnóstico, guardas y cómo deshacerlo: [nota #37](vales.md#m37) y su consulta en la [nota #38](vales.md#m38).
- Se desactiva la fila (`activo = 0`), nunca se borra, y hay que dejar coherentes `vale_talleres` y `vales.talleres_solicitados`.
- **Cuidado:** con adjuntos rechazados corre un plazo; si vence, `adjuntosWatcher` **borra el vale completo**.

### Un vale desapareció o volvió a borrador

- Hay vigilantes que corren cada minuto y actúan solos al vencer plazos (adjuntos rechazados, vigencia, vencidos a borrador). Revisa el historial y los avisos antes de asumir que es un error.

### «El taller no tiene código para nombrar archivos en Storage»

- **Causa:** se agregó un taller nuevo.
- **Solución:** sumarlo a `codigoTaller` en `src/core/files/nombreArchivo.js`.

### Texto pegado desde Word daba error de caracteres

- Los caracteres invisibles se limpian con `quitarInvisibles` (`src/core/utils/texto.js`). Si un campo nuevo falla igual, usa esa función. Los emojis y las flechas se siguen rechazando.

### Reglas que no conviene romper

- Solo Diseño, Diseño UV/3D y Protextil pueden combinarse en un vale; Diseño Local nunca.
- «Entregado» significa cosas distintas: para el taller es la aprobación del encargado; para el asesor y la gerencia, que el vale llegó al asesor.
- Autorizar por API exige antes `POST /:id/visto`.

## Reportes de Vales

| Síntoma o riesgo | Qué saber |
|---|---|
| La pantalla y el PDF dan cifras distintas | La regla del filtro está duplicada: `reportes2/filtroContadores.js` y `valeReporteFiltroDesglose.js`. Cambia las dos y corre `node scripts/reportes/probarFiltroDesglose.mjs` |
| Un botón o gráfica no responde en los reportes 5 y 6 | Se pinta en un contenedor temporal: los listeners van sobre la raíz `.rger` |
| «Demasiadas peticiones» en reportes | Hay un límite de 30 por minuto por usuario |
| Los reportes se ponen lentos con el tiempo | Los reportes de actividad leen todos los vales históricos y filtran en memoria (nota #216) |
| Cambian cifras de un período ya cerrado | Anotado el 2026-11-28: pasa si se borra un vale autorizado o se cambia la meta (nota #372) |

Más trampas: [reportes_2_guia.md](<../modulos/vales de arte/documentacion/reportes_2_guia.md>).

## Notificaciones y sesión

### No llegan avisos al dispositivo

1. Mira la línea `[Push]` del arranque: dice si está activado y, si no, por qué.
2. Quien hace la acción nunca se avisa a sí mismo.
3. En Brave hay que activar «Usar los servicios de Google para mensajería push».
4. Por IP sin HTTPS no hay push.
5. Tabla completa de síntomas y líneas del log: [reglas_notificaciones.md §4](../reglas/reglas_notificaciones.md).

### La campana no muestra avisos que sí existen

- **Causa ya corregida:** comparar con `=` una columna `NULL` excluía la fila. Se usa `<=>` en `src/core/notifications/alcanceSql.js`. Con condiciones negadas, un `NULL` excluye en ambos lados.
- Los mensajes se recortan a 500 caracteres, el ancho de la columna.

### La app instalada en el celular cierra la sesión

- **Causa ya corregida:** al abrir desde el ícono no llegaban las cookies y la respuesta las borraba. Regla: no borrar cookies que la petición no trajo.

### La aplicación expulsa al usuario ante un error de negocio

- `public/js/sessionGuard.js` trata todo 401 de `/api/` como sesión vencida. Para «no puedes hacer esto», responde 403.

## Interfaz

| Síntoma | Causa y solución |
|---|---|
| Un botón `position: fixed` queda al final de la página en celular | `.main-container` tiene una animación con `fill-mode: both` que deja un `transform`. En el CSS del módulo: `animation-fill-mode: backwards` |
| Un `onclick` o un recurso externo no funciona | La CSP lo bloquea. Ver `src/core/seguridad/csp.js` |
| Un cambio visual desplegado no se ve | La CDN de Hostinger sirve estáticos sin caché controlada. No quites el `postinstall` ni las marcas de importmap |
| Texto largo sin espacios desborda | Usar `overflow-wrap: anywhere` |
| El botón «atrás» del celular saca del módulo con un modal abierto | Vales y Viáticos usan `historialCapas.js`; los componentes se copian, así que un módulo no hereda el arreglo de otro |

## Base de datos, despliegue y CI

| Síntoma | Causa y solución |
|---|---|
| El servidor no arranca: `[FATAL] Falta la variable...` | Cargarla en el panel de Hostinger. Si es nueva en `env.js`, ponle también valor falso en `scripts/ci/arranque.js` |
| Staging se comporta raro tras `staging:refrescar` | El refresco copia producción y revierte las migraciones nuevas: **reinicia staging** y vuelve a iniciar sesión |
| Un script SQL en phpMyAdmin se aplica a medias | phpMyAdmin envía cada sentencia por separado y `ROW_COUNT()` se pierde (nota #108) |
| Funciona en local y falla en producción | Local usa MySQL y producción MariaDB 11.8. El CI de migraciones prueba la compatibilidad |
| Fechas u horas corridas al probar | MySQL en local usa UTC y la aplicación UTC-6 |
| Una consulta nueva pasa las pruebas y falla en pantalla | Las pruebas con dobles no detectan columnas inexistentes: ejecútala contra una base real. `tiendas` no tiene columna `nombre` |
| CI en rojo tras resolver conflictos | Corre `npm run ci:sintaxis` antes de subir |
| Un archivo borrado en pruebas sigue en Storage | Es intencional: solo se borra con `NODE_ENV=production` |
| El diff muestra el archivo entero cambiado | Casi todo el repositorio usa CRLF: respeta los finales de línea |

Más: [reglas_despliegue.md](../reglas/reglas_despliegue.md), sección «Riesgos y qué hacer».
