# Incidencias — plan: reasignación en cadena (plan y mockup aprobados 2026-12-02; implementado en local)

Objetivo: que una incidencia pueda pasar de mano en mano hasta llegar a quien corresponde (asesor → supervisor → gerencia → supervisor → técnico) y que quien la tenga pueda **registrar todo el proceso**, incluso cuando la repara una persona o empresa externa.

## 1. Cómo funciona hoy
- Solo un **técnico** (registrado en Configuración › Técnicos, o con el permiso de atender) «tiene» la incidencia y la trabaja.
- **Reasignar** exige el permiso `incidencias.asignar` y ser verificador de la tienda; solo se puede pasar a un técnico que cubra la tienda o devolver al buzón.
- Quien reporta (asesor) no puede reasignar. No hay forma de pasarla a un supervisor ni a gerencia.
- La verificación la hace el verificador de la tienda y **nunca quien trabajó la incidencia**.

## 2. Decisiones (2026-12-02)
| Tema | Decisión |
|---|---|
| Modelo | Estado nuevo **«En gestión»**: la tiene una persona que decide a quién pasarla o la atiende ella misma. Los técnicos no la ven en su buzón hasta que les llegue. |
| Quién puede pasarla | Quien la tiene; el **reportante mientras nadie la haya tomado**; y quien tenga el permiso de asignar en esa tienda (como hoy). |
| A quién | Cualquier persona activa de una **lista de roles destino configurable** en el módulo (sin escalera obligatoria). |
| Qué hace quien la tiene en gestión | Ver, comentar, pasarla, devolverla al buzón, cambiar prioridad y descartar (con el permiso que ya piden esas acciones). Además **«Atenderla yo»** si su rol tiene `incidencias.resolver`. |
| Trabajarla sin ser técnico | Con «Atenderla yo» queda «En proceso» a su nombre y registra avances, espera y envío a verificación igual que un técnico. |
| Externos | Campo opcional **«Quién la resolvió»** (nombre o empresa y contacto) en los avances y al enviar a verificación; el responsable sigue siendo quien registra el proceso. |
| Verificación | **Puede verificarla quien la trabajó**, si es el verificador de la tienda (se quita la exclusión actual). El historial deja constancia. |
| Permisos | **Sin permiso nuevo**: decide la relación con la incidencia y la lista de roles destino. |

## 3. Cómo se vería el recorrido
Ejemplo del aire acondicionado, sin técnico en la empresa:
1. El asesor reporta (queda «En buzón»). Antes de que alguien la tome, la pasa a su supervisor con un motivo → **En gestión** del supervisor (le llega un aviso).
2. El supervisor pulsa **«Atenderla yo»** → **En proceso** a su nombre; contrata al proveedor y registra los avances con «Quién la resolvió: Climas S.A., contacto…».
3. Envía a verificación con su resumen y foto. Como es el verificador de la tienda, puede aprobarla (queda marcado en el historial que la verificó quien la trabajó).

Otro camino: el supervisor la **pasa a gerencia** (En gestión de gerencia) → gerencia la **pasa a un supervisor** → el supervisor la **pasa a un técnico** (si el técnico cubre la tienda queda «En proceso», como hoy).

## 4. Reglas de transición
| Acción | Quién | De → a |
|---|---|---|
| Pasar a… | Reportante (solo si nadie la tomó), quien la tiene, o quien asigna en la tienda | En buzón / En gestión / En proceso / En espera / Corrección pedida → **En gestión** de la persona elegida; **En proceso** si la persona es técnico activo que cubre la tienda (como hoy) |
| Atenderla yo | Quien la tiene en gestión y tiene `incidencias.resolver` | En gestión → En proceso (mismo responsable) |
| Devolver al buzón | Quien la tiene (o quien asigna) | cualquiera abierta → En buzón (sin responsable), con motivo |
| Comentar, prioridad, descartar | Como hoy (relación y permiso de cada acción) | sin cambio de estado (descartar → Descartada) |
| Avances, espera, reanudar, verificación | El responsable con `incidencias.resolver` | como hoy; con el campo «Quién la resolvió» |
| Aprobar / pedir corrección | Verificador de la tienda, **incluso si trabajó la incidencia** | En verificación → Cerrada / Corrección pedida |

Todo pasar lleva motivo, queda en el historial inmutable y avisa: a quien la recibe (alerta si es P1), a quien la pasó y a quien reportó.

## 5. Datos (migración `65_incidencias_reasignacion_en_cadena.sql`, aditiva e idempotente; la 64 es de Tiempos)
- `incidencias.estado`: se agrega el valor `en_gestion` al ENUM (los estados y datos existentes no cambian).
- Responsable: se reutiliza `incidencias.tecnico_id` (en pantalla pasa a decir «Responsable»); sin columna nueva.
- `incidencia_roles_destino` (rol, activo, orden): los roles que pueden recibir. Se siembra con Asesor de Ventas, Supervisor de Ventas, Gerente y los roles que hoy tienen `incidencias.resolver` o `incidencias.asignar`; el administrador la ajusta.
- `incidencia_eventos`: columnas opcionales `externo_nombre` y `externo_contacto`; tipos de evento nuevos `derivacion` y `atencion` (la reasignación vieja se sigue mostrando).
- Reversa: no automática (volver a una copia de antes de aplicarla).

## 6. Código
- `constantes.js`: estado `en_gestion` y su etiqueta; eventos nuevos.
- `alcanceService.js`: acciones `derivar` y `atender`; `puedeVer` incluye al responsable en gestión y al reportante; `aprobar`/`pedirCorreccion` sin la exclusión de quien trabajó.
- `flujoService.js`: `derivar` (generaliza `reasignar`: destino por lista de roles, estado resultante según el destino) y `atender`; `avance` y `verificacion` guardan «Quién la resolvió»; avisos nuevos.
- `incidenciaService.js` y `incidenciaRepository.js`: el buzón de técnicos excluye lo «En gestión»; vista nueva «En gestión» (lo que tengo para decidir o atender); conteos del resumen; lista de destinos por rol.
- Configuración: pestaña **Destinos** (roles que pueden recibir) con su API y validaciones.
- Pantallas (`public/modules/incidencias`): botones «Pasar a…» y «Atenderla yo», campo «Quién la resolvió», pestaña «En gestión» en la lista, estado en el seguimiento del detalle y en el historial, pestaña de Configuración.

## 7. Pruebas
- Cadena completa (asesor → supervisor → gerencia → supervisor → técnico) y el recorrido del aire acondicionado con proveedor externo y auto-verificación.
- El reportante pasa solo mientras nadie la tomó (después responde 403); el destino debe estar en la lista de roles (si no, 400); «Atenderla yo» sin `incidencias.resolver` responde 403.
- Los técnicos no ven lo «En gestión»; el responsable y el reportante sí; fuera de alcance sigue siendo 404.
- «Quién la resolvió» se guarda, se muestra y se valida (largo, sin HTML).
- Las 123 comprobaciones de flujo y 93 de configuración actuales siguen pasando (se ajustan solo las de la exclusión de quien trabajó).
- Migración sobre una base con incidencias en todos los estados (simulando staging): sin cambios en lo existente; re-ejecución sin cambios; `ci:migraciones` A y B.

## 8. Fases
1. **Mockup en Figma** (detalle con «Pasar a…» y «Atenderla yo», avance con «Quién la resolvió», lista «En gestión», Configuración › Destinos, móvil) y aprobación del dueño. Sin código antes.
2. Migración y reglas del servidor con sus pruebas.
3. «Quién la resolvió» y verificación por quien la trabajó.
4. Pantallas.
5. Configuración de roles destino.
6. Documentación (README y flujo), recorrido en el navegador (escritorio y celular) y PR.

## 9. Riesgos y supuestos que puedes cambiar
- **Auto-verificación:** quien la trabaja y es verificador de la tienda puede cerrarla él mismo. Es más ágil y menos control; el historial lo deja marcado. Si luego se quiere, se puede exigir otra persona solo para ciertas prioridades.
- **Lista de roles destino vacía:** no se podría pasar a nadie; la migración la siembra y la pantalla avisa si queda vacía.
- **Quien la pasó:** conserva lectura de la incidencia (en «Pasadas por mí») hasta que se cierre. Es un supuesto; se puede quitar.
- **«Devolver a quien me la pasó»:** no hay botón propio; se elige a la persona en «Pasar a…» (el historial dice quién fue).
- **Técnicos fuera del sistema:** siguen sin ser usuarios; el campo «Quién la resolvió» cubre al externo sin darle acceso.

## 10. Mockup (Figma `RvD8syvWDcxHV19RAbXCKo`, página «Prototipo v4 · Reasignación en cadena») — aprobado
- V1 Detalle · En gestión (supervisora): «Atenderla yo», «Pasar a…», «Devolver al buzón», «Descartar»; seguimiento con el estado nuevo.
- V2 Modal «Pasar a…»: personas por grupo (supervisores, gerencia, técnicos que cubren la tienda) y qué estado queda según el destino.
- V3 Modal «Atenderla yo».
- V4 Modal «Publicar avance» con «Quién la resolvió» (persona o empresa externa y contacto).
- V5 Historial con toda la cadena, el externo y «La verificó quien la trabajó».
- V6 Lista con la pestaña «En gestión».
- V7 Detalle del asesor que reportó: «Pasar a…» mientras nadie la haya tomado.
- V8 Configuración › Destinos (roles que pueden recibir).
- V9 Móvil: detalle En gestión con acciones fijas abajo.
- V10 Modal «Revisar cierre» cuando quien la trabajó es el verificador.

**Criterio de textos (2026-12-02):** los avisos y ayudas son cortos, en palabras de uso diario y sin términos internos (permisos, estados técnicos). Dicen qué puede hacer la persona y qué pasa después, no cómo lo decide el sistema. Ejemplos: «Tú decides qué sigue», «Para decidir» / «Para trabajar», «¿Lo hizo alguien externo?», «Aún nadie la ha tomado».

## 11. Cómo quedó (2026-12-02)
Diferencias con lo planeado, todas más simples:
- **Sin columnas nuevas en `incidencia_eventos`:** «quién la resolvió» va en `datos.externo` del evento (avance o envío a verificación) y la constancia de verificación en `datos.mismaPersona` del cierre.
- **Sin evento `derivacion`:** pasar a otra persona sigue registrándose como `reasignacion` (con `datos.queda` = estado resultante); solo es nuevo el evento `atencion` («La atendió»).
- **Rutas:** `POST /:id/reasignar` ahora es relacional (ya no pide el permiso de asignar; lo decide el servicio) y `POST /:id/devolver` tampoco pide `resolver`; nueva `POST /:id/atender`; `GET/PUT /configuracion/destinos`.
- **Lista nueva «En gestión»** (`vista=gestion`) y el resumen trae `gestion.total` y `gestion.puedeRecibir`; la pestaña solo se ofrece a quien tiene algo o puede recibir.
- **Migración `65_incidencias_reasignacion_en_cadena.sql`:** agrega `en_gestion` al ENUM y la tabla `incidencia_roles_destino` (sembrada; el orden pone primero supervisión y gerencia). Probada sobre una base con incidencias en todos los estados: no cambia nada de lo existente; re-ejecutarla no cambia nada.
- **Pruebas:** `verificar-flujo.js` 151 (28 nuevas: cadena completa, atender, externo, auto-verificación, devolver desde gestión, roles destino), `verificar-configuracion.js` 101 (8 nuevas de destinos), retención 11; `ci:sintaxis`, `ci:migraciones` (A y B) y `ci:arranque` en verde.
- Recorrido en navegador (escritorio): el asesor pasa a su supervisor, la lista y el detalle «En gestión», «Atenderla yo», avance con «¿Lo hizo alguien externo?» y la pestaña Destinos. El recorrido en celular se hizo con el mockup móvil (§12).
- **Caja negra (`scripts/incidencias/verificar-caja-negra-cadena.js`, 100 comprobaciones, todo por HTTP con sesión real):** sin sesión, visibilidad por persona, entradas inválidas y hostiles, cadena completa asesora → supervisor → gerencia → supervisor → técnico → verificación, atender, «quién la resolvió» (límites y HTML/SQL), devolver, prioridad, descartar, carreras, roles destino y que ninguna respuesta sea 500. Encontró un fallo real: dos pases simultáneos del mismo responsable podían ganar los dos; ahora el cambio exige que el responsable siga siendo el mismo (`actualizarSi` con `tecnicoActual`) y el segundo recibe un aviso de que cambió.

## 12. Móvil (mockup v5 aprobado 2026-12-02, implementado)
Figma `RvD8syvWDcxHV19RAbXCKo`, página «Prototipo v5 · Móvil» (M1 a M7). Solo cambia la presentación bajo 640 px; el escritorio queda igual.
- **Barra fija de acciones:** dos botones a la vista (el principal y uno más) y «⋯», que abre una hoja con el resto (`detalle.js`, clases `inc-accion--mas`, `inc-acciones-mas`, `inc-mas-fila`).
- **Hojas desde abajo:** todas las ventanas del módulo suben como hoja con asa, encabezado y pie fijos; «Pasar a…» y «Nuevo avance» ocupan casi toda la pantalla (`alta` en `abrirHoja`).
- **Pasar a…:** filtros por tipo (roles y técnicos, generados de los destinos disponibles), lista de filas de 60 px con alto limitado para que el motivo quede a la vista.
- **Detalle:** aviso de una línea y «Cómo va» como barra de cinco tramos con «Paso N de 5».
- **Destinos:** cada rol es una tarjeta con la fila «Recibe incidencias» y su interruptor a la derecha.
- **Lista:** «Reportar incidencia» a todo el ancho abajo y la pestaña activa siempre a la vista.
- Verificado a 390 px con las vistas del supervisor y del administrador: sin desplazamiento horizontal.
- «Cambiar prioridad» también se ofrece en la hoja «⋯»; las pestañas de las listas son píldoras que se deslizan (la activa en oscuro); «Reportar incidencia» es un botón ancho sobre una barra blanca pegada al borde inferior.
