# Flujo del módulo "Vales de Arte" (estado real del sistema)

Referencia del flujo tal como lo implementa el código en `src/modules/vales/`
(verificado contra los servicios el 2026-10-09). Si este archivo y el código
discrepan, manda el código: corrige este archivo.

- `analisis_modulo.md` es la especificación **original** y solo se conserva
  como histórico (habla de `VENDIDO`/`CANCELADO` y de un flujo de un solo
  taller, que ya no existen).
- Los `correcciones/analisis_correcciones_N.md` y `documentacion/` explican el
  porqué de cada cambio puntual.

## 0. Conceptos clave

- Un vale tiene **dos niveles de estado**: el estado **general** del vale
  (`vales.estado`, sección 1) y el estado de **cada taller** involucrado
  (`vale_talleres.estado`, sección 2). Un vale enviado a 2 talleres tiene 2
  filas avanzando en paralelo.
- Las acciones se controlan por **permiso**, no por rol (sección 3). Los
  nombres de rol de este documento describen quién tiene hoy ese permiso en
  `database/seed.sql`, pero el backend solo valida el permiso
  (`routes.js` → `requirePermission`).
- Las acciones del **dueño** del vale (corregir, reenviar, dar de baja, responder adjuntos, solicitar modificación, confirmar,
  rechazar propuesta) exigen el permiso `vales.crear` **y** ser el dueño (`vale.asesor_id`), no el rol asesor o supervisor:
  cualquier rol con `vales.crear` y fila en `asesores` las ejerce sobre sus propios vales, ve su detalle y recibe sus eventos en
  la sala `asesor:<id>`. La supervisión (autorizar, aprobar modificación, `/visto`) sigue siendo exclusiva del supervisor.
  En la UI el dueño del vale ve sus acciones en el buzón sea cual sea su rol (lectores globales incluidos); el resto de roles conserva las suyas.
- Toda transición se serializa con un lock por vale (`valeMutex`); además, el cupo del supervisor y el "un solo vale en proceso" del diseñador se serializan en colas por supervisor y por diseñador (`conColaDeSupervisor`, `conColaDeDisenador`). Se anota en
  `vale_historial`.
- Hora de referencia: UTC-6 fijo (Guatemala), calculado por offset, no por la
  zona horaria del servidor.
- Correlativo: `{PAÍS}-{TIENDA}-{MM}{AA}-{N}`, p. ej. `GT-MTC-1026-337`. El país es
  el de la **empresa** de la tienda (`paises.codigo`, 2 letras); `MM` y `AA` son
  el mes (`01`–`12`) y los dos últimos dígitos del año de la creación; `N` es el
  `id` autoincremental del vale: global, no se reinicia y nunca se reutiliza
  (los vales `MOD-` también consumen `id`, por eso puede haber saltos). Sin país
  configurado en la tienda no se puede crear el vale. El vale de modificación lleva
  el prefijo `MOD-` delante del correlativo **idéntico** al del original
  (`MOD-GT-MTC-1026-337`); los siguientes son acumulables: `MOD2-GT-MTC-1026-337`,
  `MOD3-…`, siempre sobre el correlativo raíz. Los vales anteriores conservan su correlativo
  (`MTC-KO-245`); el Buzón ordena por el último número.

- **Diseño Local multitienda:** un Diseño Local es un taller con `talleres.tienda_id` (su tienda principal o sede, que puede repetirse entre Locales: marca «es Local», país y feriados, código del archivo; el nombre es libre y nunca se interpreta: `codigoTaller` toma `DISENIO_<tiendas.codigo>` de la sede, así que dos Locales con la misma sede comparten prefijo y el contador de `siguienteContador` sobre las propuestas del vale evita que colisionen). Las tiendas que atiende salen de `taller_local_tiendas(taller_id, tienda_id)` (incluye la sede) y el catálogo las entrega como `tiendas_atendidas_ids`. Un Local es elegible para la tienda X si existe la fila (taller, X) o si el país de X y el de la sede del Local tienen `paises.comparte_diseno_local = 1` (ver [`diseno_local_entre_paises.md`](documentacion/diseno_local_entre_paises.md)); los generales lo son para todas. En un vale se eligen varios generales entre sí o varios Locales entre sí (todos elegibles y del mismo país), nunca generales con Local ni Locales de países distintos; el resto (filas por taller, fusión por `vales.aprobar_general`, rechazo por taller, baja de un taller) es el mismo multitaller por filas de `vale_talleres`, sin distinguir el tipo de taller. Los Locales no comparten propuestas mientras el Administrador no active `comparte_propuestas` (solo entre Locales del mismo país). Sin cupo propio ni cambios en feriados.

## 0.1 Máquina de estados: catálogo completo

Un vale tiene **dos máquinas de estados** que viven en tablas distintas. Los
nombres técnicos (la columna "Código") son los que usa el código y la base de
datos; la columna "Etiqueta" es lo que se muestra hoy en pantalla
(`public/modules/vales/js/config/estados.js`). Para renombrar, ver §9.

### A. Estado GENERAL (`vales.estado` → tabla `estados_vale`)

| id | Código | Etiqueta en pantalla | Qué significa | Entra por | Sale por |
|---|---|---|---|---|---|
| 1 | `ESPERANDO_AUTORIZACION` | Esperando Autorización | El vale existe pero ningún taller lo ve aún; espera al supervisor del asesor. No tiene filas en `vale_talleres`. Tiene vigencia de N horas laborales (§1, §5.1). Es el estado de espera de un vale **normal** (el `MOD-` espera en `SOLICITANDO_MODIFICACION`). | El asesor crea el vale · el asesor reenvía uno `RECHAZADO` | Autorizar → `CREADO` · Rechazar → `RECHAZADO` · Baja o vencimiento → **se borra** |
| 9 | `RECHAZADO` | Rechazado | El supervisor devolvió un vale **normal** al asesor con un motivo (≤ 50 palabras). El asesor puede corregirlo, reenviarlo o darlo de baja. (Una modificación rechazada no pasa por aquí: se elimina.) Conserva la vigencia original. | El supervisor rechaza la creación | Reenviar → `ESPERANDO_AUTORIZACION` · Baja o vencimiento → se borra |
| 2 | `CREADO` | Creado | Autorizado; los talleres lo trabajan en paralelo (estado por taller, §2). El estado general no cambia mientras algún taller no esté `APROBADO`. | El supervisor autoriza la creación | Todos los talleres `APROBADO` → `PENDIENTE_CONFIRMACION` (1 taller) o `APROBADO_DEPARTAMENTO` (2+) |
| 3 | `APROBADO_DEPARTAMENTO` | Aprobado por Talleres | Todos los talleres aprobaron y falta la **fusión manual** de sus propuestas (§1, cola de quien tenga `vales.aprobar_general`). | Último taller aprueba, con 2+ talleres (también un `MOD-`, que va a los mismos talleres que su original) | Se adjunta el documento de fusión → `PENDIENTE_CONFIRMACION` |
| 4 | `PENDIENTE_CONFIRMACION` | Pendiente Confirmación | El trabajo está listo; el asesor debe confirmar de recibido o pedir una modificación (al pedirla, el vale pasa a `RECIBIDO` de inmediato). | Último taller aprueba con 1 taller · se fusionó | Confirmar → `RECIBIDO` · solicitar una modificación → `RECIBIDO` |
| 5 | `RECIBIDO` | Recibido (al asesor se le muestra **Confirmado**) | Terminal. El asesor confirmó o solicitó una modificación: el atraso queda congelado y se registra la fecha de confirmación (aparece en «Trabajo realizado»). Puede recibir otra solicitud de modificación mientras no haya una autorizada. | El asesor confirma · el asesor solicita una modificación | — |
| 6 | `SOLICITANDO_MODIFICACION` | Solicitando Modificación | Estado **del vale `MOD-`** mientras espera la decisión del supervisor (el equivalente a `ESPERANDO_AUTORIZACION` de un vale normal). Tiene vigencia de N horas laborales. El original **ya no pasa por este estado**. | El asesor solicita la modificación (el `MOD-` nace aquí) | Autorizar → `MODIFICADO` · Rechazar, baja o vencimiento → se **borra** el `MOD-` (el original ya quedó `RECIBIDO`) |
| 7 | `MODIFICADO` | Modificado | Estado del vale **`MOD-`** desde que se autoriza hasta que pasa a confirmación: lo que `CREADO` es para un vale normal. Corre el ciclo de taller. Se conserva para distinguirlo (etiqueta «Modificado» y contador «Modificados» del supervisor). | El supervisor autoriza la modificación | Mismos caminos que `CREADO` (§1.1) |
| 8 | `CONFIRMADO` | Confirmado | **No se guarda nunca en `vales.estado` ni en `vale_historial`** (el historial registra `RECIBIDO`, el estado real): existe en el catálogo y en el código, pero solo sirve como etiqueta que ve el asesor (`estadoVisibleAsesor`). En la base, un vale confirmado está en `RECIBIDO`. | — | — |

Diagrama general (flujo feliz y desvíos):

```
                       ┌──────────── asesor corrige / reenvía ────────────┐
                       ▼                                                    │
 asesor crea ─► ESPERANDO_AUTORIZACION ── supervisor rechaza ─► RECHAZADO ──┘
                       │   │                                        │
                       │   └── baja (asesor) / vence N h laborales ─► [vale borrado]
                       │ supervisor autoriza
                       ▼
                    CREADO ── talleres (§2) ──► todos APROBADO
                                                   │
                       ┌───────────────────────────┴──────────────┐
                       │ 1 taller                                  │ 2+ talleres
                       │                                           ▼
                       │                              APROBADO_DEPARTAMENTO
                       │                                (fusión manual)
                       ▼                                           │
                 PENDIENTE_CONFIRMACION ◄──────────────────────────┘
                   │              │
        asesor confirma      asesor solicita modificación (el original pasa a RECIBIDO)
                   ▼              ▼
               RECIBIDO      nace el vale MOD-:  SOLICITANDO_MODIFICACION
                   ▲                                │          │
                   │ (el original ya está           │          └── supervisor rechaza ──► se BORRA el MOD-
                   │  RECIBIDO desde la solicitud)  │ supervisor autoriza
                   │                                ▼
                   └───────────────────────────  MODIFICADO ─► ciclo de taller (§2) ─► PENDIENTE_CONFIRMACION
                                                                          / APROBADO_DEPARTAMENTO ─► RECIBIDO
        Rechazo, baja del asesor o N h laborales sin autorizar: el MOD- se borra y el original sigue RECIBIDO.
```

### B. Estado por TALLER (`vale_talleres.estado` → tabla `estados_taller`)

| id | Código | Etiqueta en pantalla | Qué significa | Entra por | Sale por |
|---|---|---|---|---|---|
| 1 | `PENDIENTE_ASIGNACION` | Pendiente Asignación | Adjuntos verificados; el encargado aún no elige diseñador. | Verificación de adjuntos (sección 2.1) | Encargado asigna diseñador → `ASIGNADO` |
| 2 | `ASIGNADO` | Asignado | Tiene diseñador, aún no empieza. | Asignación · el encargado **desaprueba** y reasigna | Diseñador comienza → `EN_PROCESO` |
| 3 | `EN_PROCESO` | En Proceso | El diseñador trabaja (solo 1 por diseñador). | Comenzar · reanudar | Entregar o cancelar → `EN_REVISION` · Pausar → `EN_PAUSA` |
| 4 | `EN_PAUSA` | En Pausa | El diseñador detuvo el trabajo. | Pausar | Reanudar → `EN_PROCESO` |
| 5 | `EN_REVISION` | En Revisión | Entregó propuesta (o canceló el proceso) y espera al encargado. | Entregar / cancelar | Aprobar → `APROBADO` · Desaprobar → `ASIGNADO` |
| 6 | `APROBADO` | Aprobado | El taller terminó (con propuesta con archivo). | Aprobación del encargado (o autoaprobación si se autoasignó y entregó con archivo) | — |
| 7 | `VERIFICANDO_ADJUNTOS` | Verificar adjuntos | Estado inicial de todo taller: el encargado debe confirmar que recibió los adjuntos por correo. | El supervisor autoriza (una fila por taller) | Verifica → `PENDIENTE_ASIGNACION` · Rechaza → `ADJUNTOS_RECHAZADOS` |
| 8 | `ADJUNTOS_RECHAZADOS` | Esperando adjuntos | El encargado rechazó el taller por no haber recibido los adjuntos; espera al asesor (plazo único de N horas laborales). | Rechazo del encargado | El asesor responde → `ADJUNTOS_RESPONDIDOS` · Vence → baja del taller (vale multitaller) o se borra el vale (último taller) |
| 9 | `ADJUNTOS_RESPONDIDOS` | Adjuntos enviados, verificar | El asesor avisó que envió los adjuntos; el vale vuelve al encargado. | Respuesta del asesor | Verifica → `PENDIENTE_ASIGNACION` · Rechaza → `ADJUNTOS_RECHAZADOS` |

> Los nombres de los dos niveles **no colisionan** (por eso comparten
> diccionario de etiquetas): `APROBADO` es de taller y `APROBADO_DEPARTAMENTO`
> es general. Cuidado al renombrar uno: `APROBADO` es subcadena del otro.

### C. Lo que ve cada rol (estado "visible")

- **Asesor** (y el **Supervisor** solo en "Trabajo realizado") no ve el estado
  real, sino una versión colapsada (`estadoVisibleAsesor`, calculada en el
  servidor y enviada como `estado_visible`): `CREADO`/`APROBADO_DEPARTAMENTO` →
  **Creado**; `RECIBIDO` → **Confirmado**; el vale `MOD-` se muestra como
  **Solicitando Modificación** o **Rechazado** mientras está pendiente y como
  **Modificado** en talleres, hasta `PENDIENTE_CONFIRMACION`. El resto se muestra igual.
- **Encargado de taller y diseñador** ven el estado **de la fila de su taller**
  (`estado_taller`, sección B), no el general.
- **Administrador y Gerente** ven el estado general real.
- Un vale `MOD-` es un vale más en los listados: aparece como fila propia
  desde que se solicita (ver §1.1).

## 1. Estado GENERAL del vale (`vales.estado`)

```
 ASESOR crea el vale
 (elige 1 o varios talleres → quedan en `talleres_solicitados`)
        │   · valida cupo diario del taller (si tiene límite_diario)
        │   · Diseño Local no se mezcla con los talleres generales; se
        │     eligen solo los que atienden la tienda del asesor (puede
        │     ser más de uno: se tratan como el multitaller general)
        ▼
 ┌────────────────────────┐
 │ ESPERANDO_AUTORIZACION │  Sin filas aún en vale_talleres.
 └───────────┬────────────┘  Buzón del/los SUPERVISOR(es) del asesor.
             │
     ┌───────┴────────────────────────────┐
     │ Supervisor RECHAZA                 │ Supervisor AUTORIZA
     ▼                                    │ (debe haber abierto "Ver"
 Pasa a RECHAZADO y vuelve al ASESOR      │  antes; sin tope diario)    
 con un motivo (≤ 50 palabras): puede     │                                 
 corregir, reenviar o dar de baja.        │ → crea 1 fila en vale_talleres
 (ver notas)                              │   por taller solicitado
                                          │ → sella autorizado_por/en
                                          │   (tipo CREACION) y regenera el
                                          ▼   PDF con firma roja
                                   ┌───────────┐
                                   │  CREADO   │
                                   └─────┬─────┘
                                         │ cada taller corre su ciclo (§2).
                                         │ El estado general NO cambia
                                         │ mientras algún taller no esté
                                         │ APROBADO.
                                         │
                                         │ Cuando TODOS los talleres están APROBADO:
                  ┌──────────────────────┴───────────────────────┐
                  │                                              │
   1 solo taller Y el vale NO es            2+ talleres, O el vale es una modificación
   una modificación                         cuyo ORIGINAL fue a 2+ talleres
                  │                                              │
                  │                                              ▼
                  │                               ┌──────────────────────────┐
                  │                               │  APROBADO_DEPARTAMENTO   │
                  │                               │  Cola de fusión: quien   │
                  │                               │  tenga el permiso        │
                  │                               │  vales.aprobar_general   │
                  │                               │  adjunta SU documento de │
                  │                               │  fusión (obligatorio;    │
                  │                               │  la fusión es manual).   │
                  │                               └────────────┬─────────────┘
                  │  la propuesta del único taller             │ sella fusionado_por/en
                  │  pasa a ser la propuesta general           │
                  ▼                                            ▼
              ┌──────────────────────────────────────────────────────┐
              │              PENDIENTE_CONFIRMACION                   │
              │              (buzón del ASESOR)                       │
              └──────────────────────┬───────────────────────────────┘
                                     │
          ┌──────────────────────────┴──────────────────────────┐
          │ Asesor confirma de recibido                         │ Asesor solicita modificación
          │ (sella confirmado_en y                              │ (ver §1.1; pasa a RECIBIDO y
          │  congela el atraso)                                 │  también se permite desde RECIBIDO)
          ▼                                                     │
     ┌──────────┐                                               │
     │ RECIBIDO │  (terminal)                                   │
     └────┬─────┘                                               │
          │ el asesor aún puede solicitar modificación ─────────┤
                                                                ▼
                                              ┌───────────────────────────┐
                                              │  nace el vale MOD- en     │
                                              │  SOLICITANDO_MODIFICACION │
                                              └──────────────┬────────────┘
                                                             │ (ver §1.1; el original pasa a RECIBIDO)
```

Notas:

- **Rechazo (`RECHAZADO`):** el supervisor debe escribir un motivo (máx. 50
  palabras / 400 caracteres); el modal trae «Rechazado» escrito (editable) y mensajes sugeridos que se aplican con un clic (en una modificación, otros dos). El vale vuelve al asesor, que recibe una
  notificación y ve "Ver motivo del rechazo", "Corregir" y "Reenviar a
  autorización" (este último dentro del modal del motivo, abajo a la izquierda; permiso `vales.crear`) o puede darlo de baja. Al reenviar
  vuelve a `ESPERANDO_AUTORIZACION` y la marca de "visto" del supervisor se
  reinicia. Nada se borra al rechazar.
- **Ver antes de autorizar o rechazar:** el supervisor solo puede autorizar o rechazar (creación o
  modificación) un vale que haya abierto con "Ver" o cuyo PDF haya abierto
  (`vale_vistos`); se exige en pantalla y en el servidor, tanto para autorizar como para rechazar. Si el asesor corrige o reenvía,
  la marca se reinicia y el supervisor debe volver a abrir «Ver» antes de autorizar o rechazar.
  La creación también se autoriza o rechaza sin salir de la visualización: el pie del visor de «Ver vale» ofrece «Rechazar» y «Autorizar» (ver «Visor emergente»).
- **Vigencia de N horas laborales:** un vale nuevo en `ESPERANDO_AUTORIZACION`, una solicitud
  de modificación (`MOD-` en `SOLICITANDO_MODIFICACION`) o un vale normal
  en `RECHAZADO` se **elimina solo** (con sus archivos) cuando vence su plazo de N horas
  laborales (§5.1) si nadie lo autoriza; cuando queda el 25% del plazo (en tiempo laboral) se avisa
  una vez al asesor y a sus supervisores (`vigenciaWatcher.js`, cada 60 s). Aplica solo a vales
  creados desde que existe esta regla. Un vale normal que vence **pasa a un borrador del asesor**
  (con aviso y enlace a Borradores, **solo para su dueño**: ni los administradores lo reciben en la campana; ver `documentacion/borradores.md`); la modificación `MOD-`
  se borra sin borrador. Ambos dejan su registro en `vale_bajas`.
- Mientras está en `ESPERANDO_AUTORIZACION` (o `RECHAZADO`), el **asesor dueño**
  también puede darlo de baja (permiso `vales.dar_de_baja`): el vale se borra.
  Una vez autorizado ya no es posible. Si el supervisor autoriza o
  rechaza un vale ya dado de baja, o el asesor da de baja uno ya autorizado, el
  sistema avisa con un mensaje claro y no cambia nada.
- También mientras está en `ESPERANDO_AUTORIZACION` o `RECHAZADO`, el asesor dueño puede **corregir**
  sus datos (permiso `vales.crear`): cliente, talleres, fechas, venta, descripción y
  archivos. El vale conserva su id, correlativo y estado; el PDF se regenera y la
  corrección queda en el historial. Una vez autorizado ya no es posible (después solo
  existe la solicitud de modificación).
- Un vale que el asesor no acepta en `PENDIENTE_CONFIRMACION` **no tiene
  acción "rechazar"**: sigue el mismo camino que una modificación (§1.1: el original pasa a
  `RECIBIDO` al pedirla).
- La propuesta/fusión **no se pega dentro del PDF de un vale normal**. El PDF es el
  documento administrativo del vale (encabezado, cliente, venta, firma); la
  propuesta queda aparte, accesible con "Ver propuesta". **Excepción:** el PDF de un
  vale `MOD-` lleva al final la propuesta del vale original (§1.1).
- **Nunca un PDF a medias:** cada PDF adjunto que se fusiona se descarga con hasta 3
  intentos; si no se puede traer o leer, **no se genera el PDF** y se muestra un error con
  el nombre del archivo (el vale no cambia). El log del servidor (`[ValePdfService]`)
  indica el correlativo, el id, el archivo, la URL y la causa: el archivo ya no existe
  (404), sin permiso (403), error del servidor (5xx), sin conexión o tiempo agotado, no es
  un PDF o está dañado. Para repararlo, se corrige la URL de la fila de `vale_documentos`
  o se vuelve a subir el archivo. Al autorizar, el PDF con la firma se genera **antes** de
  tocar la base y todo se confirma en una sola transacción.
- El PDF se genera al crear el vale y se regenera al autorizar (firma roja con
  el supervisor, CREACIÓN/MODIFICACIÓN y la fecha y hora de la autorización),
  al aprobar una modificación y al fusionar. Se sube a Supabase Storage; en
  MySQL solo se guarda la URL.

### 1.1 Modificación

Hay **tres tipos** de modificación, según la complejidad del cambio. El asesor los elige en un selector con
una explicación de cada uno (botón único del paso 5 → «Solicitar modificación»). **Las tres crean un vale MOD** con
el mismo flujo (formulario completo, justificación, adjuntos y autorización del supervisor); solo cambia el plazo. Los
días son **mínimos** y se cuentan en **días hábiles** (días que reciben vales: sin fines de semana, feriados del país
ni días que el taller no recibe) desde el día de la solicitud; pasada la hora máxima del taller, la solicitud cuenta como del siguiente día que recibe vales (se corre un día, respetando fines de semana y feriados). Un vale normal usa el mismo cálculo con 3 días hábiles (§5.1 y `documentacion/fecha_entrega_dias_habiles.md`); los feriados y horarios son los del país del taller:

| Tipo | Vale MOD | Quién decide | Fecha de entrega mínima (sin urgente) | Con «urgente» |
|---|---|---|---|---|
| **Básica** | Sí (`MOD-X`, `MOD2-X`…) | El supervisor | +1 día hábil | El siguiente día que reciba vales |
| **Media** | Sí | El supervisor | +2 días hábiles | El siguiente día que reciba vales |
| **Avanzada** | Sí | El supervisor | +3 días hábiles | El siguiente día que reciba vales |

**Una modificación nunca es de hoy para hoy**, a ninguna hora, ni básica ni urgente. El formulario de modificación
tiene la casilla «Pedido urgente» (mismo mecanismo que al crear un vale). Los MOD son **acumulables**: la primera
modificación con vale es `MOD-X`, la segunda `MOD2-X` y así sucesivamente (`X` es el correlativo raíz). Se pide
siempre sobre el **último** vale vigente (`vale_original_id` apunta al vale que modifica); un vale que ya tiene un MOD
hijo (`modificado = 1`) no se vuelve a modificar. Se guardan `vales.modificacion_tipo` (`BASICA`/`MEDIA`/`AVANZADA`)
y `vales.modificacion_numero` (1, 2, 3…). Con un **rechazo de propuesta abierto** (§1.2) no se puede pedir una
modificación hasta que el taller responda o el asesor cancele el rechazo.

#### Vale MOD (básica, media y avanzada)

La solicitud crea **un vale nuevo** (`MOD-<correlativo>`) y deja el vale modificado en
`RECIBIDO`. El `MOD-` nace completo al solicitar; su estado de espera es
`SOLICITANDO_MODIFICACION` y, al autorizarse, va a los mismos talleres del vale que modifica.

```
 Asesor solicita modificación (desde PENDIENTE_CONFIRMACION o RECIBIDO)
   · el ORIGINAL pasa a RECIBIDO en ese mismo momento: se congela su atraso, se registra la
     fecha de confirmación y aparece en "Trabajo realizado"; queda con la marca "MOD en trámite"
   · mismo formulario de "Corregir", con los archivos precargados y los talleres FIJOS
   · debe escribir una justificación (va en la descripción: máx. 600 caracteres)
   · se valida el cupo diario de los talleres destino (como aviso)
   · nace el vale MOD- en SOLICITANDO_MODIFICACION, con N horas laborales de vigencia y su PDF ya armado:
     el vale con sus campos e imágenes, luego la «Propuesta original - <correlativo>.pdf»
     del vale que se modifica y por último los demás PDF adjuntos. Un MOD lleva **una sola**
     «Propuesta original» (la del vale directamente modificado: MOD3 → la del MOD2); las de MOD
     anteriores no se heredan ni cuentan para el límite de documentos. Si la propuesta no se puede
     descargar, no se crea nada y el original no cambia.
        │
        ▼  Supervisor del asesor (debe abrir "Ver" el MOD-; ve la justificación)
 ┌──────────────┴───────────────────────────────┐
 │ RECHAZA (motivo ≤ 50 palabras)               │ AUTORIZA
 ▼                                              ▼
 El MOD- se ELIMINA con sus archivos            El MOD- pasa a MODIFICADO:
 (menos los que comparte con el original).      · autorizado (tipo MODIFICACION)
 El asesor recibe una notificación con el       · fan-out INMEDIATO a los talleres del
 motivo. El original ya está RECIBIDO y puede     original (cupo revalidado ahora)
 pedir otra modificación.                       · el PDF se regenera SOLO para estampar la
                                                  firma y la fecha de autorización
                                                · el original queda con `modificado = 1`
                                                        │
                                                        ▼
                      el MOD- corre el ciclo de taller normal (§2). Al terminar:
                      · si el ORIGINAL fue a 1 solo taller → PENDIENTE_CONFIRMACION
                      · si el ORIGINAL fue a 2+ talleres → APROBADO_DEPARTAMENTO
                        (fusión), pues el MOD- fue a todos esos talleres
                      Luego el asesor lo confirma → RECIBIDO.
```

- **Corregir un `MOD-` pendiente** (permiso `vales.crear`, mientras espera autorización) se
  permite, pero la «Propuesta original» **no se puede quitar ni mover** y los **talleres no se
  pueden cambiar** (son los del original). Un `MOD-` ya autorizado no se puede corregir.
  Los errores de permiso o pertenencia (vale ajeno, asesor que no está a cargo del supervisor, rol sin permiso)
  responden **403**, nunca 401: también abrir el detalle, el PDF o la propuesta de un vale que existe pero no puedes ver («No tienes acceso a este vale: solo lo ven su dueño, su supervisor y los talleres a los que se envió.»); un vale que no existe sigue en 404. Los conflictos de estado (ya autorizado, solicitud en curso, fechas) siguen en 400.
  No hay «reenviar» para las modificaciones: una rechazada se elimina y se pide una nueva.
- **Baja** (permiso `vales.dar_de_baja`; antes de autorizar, o ya autorizado mientras un taller
  reclama adjuntos) o **vencimiento** (N horas laborales sin autorizar, o el plazo de adjuntos): el `MOD-`
  se borra con sus archivos, **sin tocar los del original** (ni su PDF ni su propuesta). Si el
  `MOD-` ya estaba autorizado y se elimina después, el original vuelve a `modificado = 0` y
  puede pedir otra modificación (la primera nunca se trabajó); queda una fila en su historial.
  Borrar el `MOD-`, reabrir el original y escribir ese historial son **una sola transacción** (con el original bloqueado);
  los archivos de Storage se borran solo después de confirmar la base.
- Son **dos registros y dos PDF independientes**: el original nunca se sobreescribe; "Ver PDF"
  del original sirve siempre el del original.
- Cada vale admite **una** modificación con vale a la vez: no puede modificarse un vale con `modificado = 1` ni uno
  que ya tenga un `MOD` en trámite o un rechazo de propuesta abierto. Un `MOD` recibido sí puede
  modificarse de nuevo (`MOD2-`, `MOD3-`…).
- El **supervisor** autoriza o rechaza usando el id del propio `MOD-`
  (`aprobar-modificacion` / `rechazar-modificacion`), nunca el del original.
- Las notificaciones (rechazo con su motivo, aviso de «por vencer» (25% del plazo), eliminación por baja o por
  vencimiento) nombran el vale: «Vale: MOD-…» y aclaran que el original ya quedó Recibido.
- Las tablas `vale_solicitudes_modificacion` y `estados_solicitud_modificacion`
  (`PENDIENTE`/`APROBADA`/`RECHAZADA`) **ya no se usan**. Pueden retirarse más
  adelante y no hay que renombrar nada en ellas.
- Al asesor, el estado de un vale `MOD-` se le muestra como `SOLICITANDO_MODIFICACION`
  mientras está pendiente, `MODIFICADO` en talleres, y `CONFIRMADO` al recibirse; el de un
  vale normal `RECIBIDO` se le muestra como `CONFIRMADO` (`estadoVisibleAsesor`).

### 1.2 Rechazo de propuesta

Con el vale en `PENDIENTE_CONFIRMACION` (también un vale MOD), el **asesor dueño** o el **supervisor dueño** (permiso `vales.crear`, roles
Asesor y Supervisor de Ventas; cada uno solo en los vales que creó) puede rechazar la propuesta de **uno o varios talleres** (cada uno activo y con su propuesta
`APROBADO`) escribiendo un mensaje obligatorio de 1 a 200 caracteres. Solo regresan los talleres elegidos; los demás siguen
`APROBADO`. No se puede rechazar con una modificación en trámite.

```
 Asesor dueño rechaza la propuesta de un taller (vale en PENDIENTE_CONFIRMACION)
   · se abre una ronda ABIERTO; el vale y la fila del taller no cambian; el atraso sigue detenido
   · el asesor NO puede confirmar ni pedir una modificación mientras esté ABIERTO (sí puede CANCELARLO)
        │
        ▼  Encargado o asistente de ESE taller (permiso vales.gestionar_taller)
 ┌──────────────┴───────────────────────────────┐
 │ RECHAZA (mensaje obligatorio, p. ej.          │ ACEPTA
 │ «tramita una modificación»)                   │
 ▼                                              ▼
 Ronda RECHAZADO: el vale sigue en              Ronda ACEPTADO:
 PENDIENTE_CONFIRMACION con el atraso           · la fila del taller pasa a PENDIENTE_ASIGNACION, sin
 detenido. El asesor puede confirmar,             diseñador (el encargado decide a quién asignarlo)
 pedir una modificación o volver a              · el vale vuelve a CREADO
 rechazar sin límite (mismo hilo).              · la fecha de entrega NO cambia
                                                · el atraso se DESCONGELA: `atraso_congelado_en = NULL` en
                                                  la fila del taller y en el vale; corre desde la fecha
                                                  original
                                                        │
                                                        ▼
                      sigue el flujo normal del taller (§2): asignar, trabajar, revisar y, al aprobar, de nuevo
                      el paso 5 (con 2+ talleres vuelve a pasar por la fusión)
```

- **Cancelar:** mientras la ronda está abierta el asesor dueño puede cancelarla (`CANCELADO`) y entonces confirmar el vale.
- **Motivo del «Rechazar» del taller:** «Rechazar» abre un modal igual al «Solventado» del asesor en adjuntos («Rechazar — taller»): el mensaje viene escrito como «Rechazado», se puede editar, hay un mensaje sugerido («Favor solicitar una modificación») que se aplica con un clic, es obligatorio (1 a 200 caracteres) y se guarda una sola vez como mensaje del taller en el hilo; la caja del chat queda solo para conversar. Volver o Escape cierran ese modal y vuelven al chat. «Aceptar» abre el mismo modal («Aceptar — taller»): el mensaje viene escrito como «Lo corregiré», se puede editar, no tiene mensajes sugeridos, es obligatorio (1 a 200 caracteres) y se guarda una sola vez como mensaje del taller en el hilo, para que el asesor lo vea; ya no hay confirmación «¿Estás seguro?».
- **Respuesta por taller:** cada taller responde por separado; el que acepta regresa y el vale pasa a `CREADO`. Si otro taller
  aún tenía una ronda abierta, esa ronda sigue abierta y se puede responder mientras el vale no haya salido del trabajo del taller.
- **Hilo propio por taller**, separado del de adjuntos (§2.1) y con la misma mecánica: un hilo por taller dentro del vale, sin límite de
  mensajes, 200 caracteres por mensaje. Es un chat por turnos: escriben el asesor dueño y el encargado o asistente de ese taller solo mientras
  la ronda esté `ABIERTO`. Al cerrarse la ronda (el taller acepta = acuerdo, el taller rechaza o el asesor cancela) ya no se puede escribir, pero
  **el hilo permanece visible en solo lectura mientras el vale exista**, también cuando el taller entregó la corrección y el asesor marcó el vale
  como recibido (`RECIBIDO`) y en «Trabajo realizado»: es el registro de que el vale fue rechazado y mandado a corregir, con el motivo y el acuerdo
  (los mensajes se conservan, caen en cascada con el vale). Una nueva ronda de rechazo **continúa el mismo hilo** del taller (historial completo).
- **Quién consulta el hilo (solo lectura una vez cerrada la ronda):** el asesor dueño (el de todos los talleres del vale), el equipo del taller
  (encargado y asistentes, el de su taller), el diseñador asignado a ese taller en ese vale y el supervisor que cubre al asesor del vale (los dos últimos
  nunca escriben, deciden ni cancelan: `lado: 'SUPERVISOR'`, solo lectura, con todos los talleres del vale). Un supervisor que no cubre al asesor y un taller
  ajeno no ven nada (403). El administrador y el gerente lo ven en el historial del vale (`conversacionesPropuesta`) si tienen `vales.ver_historial`,
  como el chat de adjuntos. No hay etiqueta visual nueva: el acceso es el botón «Ver conversación del rechazo» de la fila del vale, visible solo si
  el vale tiene al menos una ronda para ese usuario (campo `hilos_rechazo_propuesta` de cada fila del buzón y de «Trabajo realizado», una consulta
  por página). Abierto desde una ronda cerrada, el chat muestra el hilo completo del taller y el cierre («Acuerdo: el taller aceptó el rechazo»,
  «El taller rechazó el rechazo» o «El asesor canceló el rechazo») sin caja de texto ni botones de acción.
- **Siempre en el Buzón del taller:** el vale con rechazo de propuesta aparece siempre en el Buzón del Encargado/Asistente de ese taller, sin importar la ventana de fechas: con la ronda **abierta** (también con una tarjeta de contador activa; solo los filtros de tienda, diseñador, «atrasados» y «modificados» lo pueden ocultar) y, tras **aceptar**, mientras la fila del taller no vuelva a `APROBADO` (cuenta en «Por asignar» u otro contador según su estado y respeta las tarjetas como cualquier vale, aunque la entrega sea futura). Al volver a aprobar deja de ser excepción de ventana; tras el **rechazo** del taller queda en «Trabajo realizado», como antes. El Administrador y el Gerente (vista general) tienen la misma garantía: el vale con la ronda **abierta** (agregado después del filtro de contador) o devuelto tras **aceptar** (cuenta en los contadores de su estado) siempre aparece en su Buzón, sin importar la ventana; tras el **rechazo** del taller sigue la regla normal de ventana.
- **Contador «Rechazos» (solo Buzón del Encargado, del Asistente, del Administrador y del Gerente):** tarjeta a la izquierda de «Atrasados» (tono de advertencia, icono de devolución). Cuenta **por vale** los que el asesor rechazó y el taller debe corregir: con una ronda `ABIERTO` de su taller (aún sin responder; el Administrador y el Gerente cuentan los de cualquier taller, cada vale una sola vez) o devueltos (ronda `ACEPTADO` mientras la fila activa de su taller no vuelva a `APROBADO`); no cuenta si el taller rechazó el rechazo (`RECHAZADO`) ni tras `CANCELADO`. Respeta la ventana de fechas igual que «Atrasados» (un vale con entrega posterior a la ventana no cuenta ni se muestra al filtrar; los anteriores al inicio cuentan como arrastrados), pero la lista principal sigue mostrando siempre estos vales. Es un interruptor combinable (`soloRechazos`) con las demás tarjetas; un clic filtra y otro lo quita. En el Gerente (solo lectura) solo filtra la lista: no concede acceso al chat ni a ningún permiso. No existe en «Trabajo realizado» ni en las vistas del Supervisor, Asesor y Diseñador.
- **A la vista:** la fila del asesor y la del taller llevan la etiqueta «Rechazo de propuesta» mientras la ronda está abierta, y al encargado o asistente del taller se le suma en la fila el ícono rojo de información («Responder rechazo de propuesta») hasta que responda; el buzón del encargado
  muestra primero estos vales aunque su fila ya esté aprobada. El asesor ve «Rechazo respondido» (y un botón de chat rojo) cuando el taller rechazó,
  hasta que abre la conversación (lo leído se guarda en su navegador). Con la ronda cerrada por acuerdo o cancelación el chat no se retira: queda el
  botón «Ver conversación del rechazo» (solo lectura).
- **Códigos HTTP:** ronda inexistente o de otro vale, 404; ronda ya cerrada o vale/taller en otro estado, 409; sin acceso, 403; mensaje vacío o largo, 400 (siempre después de comprobar el acceso).
- **Tablas:** `vale_rechazos_propuesta` (una ronda por taller: `ABIERTO`, `ACEPTADO`, `RECHAZADO`, `CANCELADO`) y
  `vale_rechazo_propuesta_mensajes` (el hilo por `vale_taller_id`). La modificación básica con chat anterior
  (`vale_modificaciones_basicas`, `vale_modificacion_mensajes` y el permiso `vales.responder_modificacion_basica`) quedó sin uso; el permiso lo retiró la migración `quitar_permisos_sin_uso` y las tablas no se borran.
- **Avisos y tiempo real:** eventos `RECHAZO_PROPUESTA_SOLICITADO`, `_MENSAJE`, `_ACEPTADO`, `_RECHAZADO` y `_CANCELADO`, entre el asesor
  y la sala del taller (encargado y asistentes; el diseñador asignado solo recibe el refresco silencioso para ver el cierre con el chat abierto).
  Cada paso queda en `vale_historial`. Rutas: `/api/vales/:id/rechazos-propuesta` (GET: todas las rondas visibles para quien consulta, abiertas o
  cerradas; POST: crear), `/:rechazoId/mensajes` (GET: el hilo completo del taller en cualquier estado de la ronda y del vale; POST: escribir, solo con la
  ronda abierta), `/aceptar` (acepta un `mensaje` opcional que se guarda como mensaje del taller; la interfaz siempre lo envía), `/rechazar` y `/cancelar`.

## 2. Estado por TALLER (`vale_talleres.estado`)

Nace cuando el Supervisor autoriza la creación (o aprueba la modificación), en `VERIFICANDO_ADJUNTOS`: el diagrama siguiente arranca cuando el encargado verifica los adjuntos (sección 2.1).

```
        ┌─────────────────────────┐
        │   PENDIENTE_ASIGNACION   │
        └────────────┬─────────────┘
                     │ el encargado del taller asigna un diseñador
                     │ (de su mando, o a sí mismo)
                     ▼
               ┌───────────┐ ◄────────────────────────────────────┐
               │  ASIGNADO │                                       │
               └─────┬─────┘                                       │
                     │ diseñador "comenzar"                          │ encargado DESAPRUEBA:
                     │ (solo 1 vale EN_PROCESO por diseñador)        │ debe indicar a qué diseñador
                     ▼                                             │ reasignar (puede ser él mismo)
          ┌───────────────────┐   pausar    ┌────────────┐         │
          │    EN_PROCESO     │────────────►│  EN_PAUSA  │         │
          │                   │◄────────────│            │         │
          └───┬───────────┬───┘  reanudar   └────────────┘         │
              │           │   (también exige no tener otro        │
              │           │    EN_PROCESO)                        │
   entrega    │           │ cancela el proceso (anula lo ya       │
   propuesta  │           │ entregado, alerta roja)               │
              ▼           ▼                                       │
          ┌─────────────────────┐                                 │
          │     EN_REVISION     │─────────────────────────────────┘
          └──────────┬──────────┘
                     │ encargado APRUEBA
                     │ (exige una propuesta con archivo: no se puede
                     │  aprobar una propuesta en blanco)
                     ▼
               ┌───────────┐
               │ APROBADO  │
               └───────────┘
```

Reglas:

- **Entregar exige siempre el PDF:** sin documento PDF la entrega responde 400
  «Adjunta el documento PDF de la propuesta para poder entregarla.»; la nota y
  los enlaces son complementos opcionales. Lo único que deja un taller en
  `EN_REVISION` sin propuesta es «Cancelar proceso» (alerta roja; no crea fila
  en `vale_propuestas`, solo queda en el historial), y entonces el encargado no
  podrá aprobar, solo desaprobar/reasignar.
- **Cancelar proceso:** disponible siempre que el vale esté «En proceso», haya entregado antes o no (vale igual para el
  encargado que trabaja su propio vale). Cancelar **anula** las propuestas que ese diseñador había entregado en ese vale
  (`vale_propuestas.anulada_en`): no se muestran en el detalle, el visor, los reportes ni como propuesta compartida, y no
  se pueden aprobar. En un vale de un solo taller también se quita su copia como propuesta general. Los archivos se
  conservan: cuentan para la numeración y la retención. Una entrega posterior es una propuesta normal.
  Migración `propuestas_anuladas.sql`.
- **Autoasignación:** un encargado puede asignarse el vale (o reasignárselo
  tras desaprobar) a sí mismo. Si luego entrega, su trabajo se
  **autoaprueba** en el mismo paso (no pasa por revisión de sí mismo).
- **Asistente de Diseño:** opera como "clon" del encargado del taller al que
  esté vinculado (`taller_disenadores`), para asignar, revisar y ver el buzón.
- Un encargado solo actúa sobre la fila de **su propio** taller; el
  Administrador, si el vale tiene un solo taller, sobre esa fila, y si tiene
  varios debe indicar el taller.

### 2.1 Verificación de adjuntos (antes de asignar)

Los adjuntos de un vale (vectores, fuentes, etc.) viajan por **correo**, fuera del módulo: el sistema no detecta si llegaron. Por eso cada taller que recibe un vale, normal o `MOD-`, **debe verificar los adjuntos antes de poder asignarlo**.

```
 autorización / aprobación de modificación
                  │
                  ▼
        VERIFICANDO_ADJUNTOS ◄──────────────┐
          │ verifica     │ rechaza           │ rechaza otra vez
          │              ▼                   │
          │      ADJUNTOS_RECHAZADOS         │
          │              │ el asesor responde│
          │              ▼                   │
          │      ADJUNTOS_RESPONDIDOS ───────┘
          │              │ verifica
          ▼              ▼
              PENDIENTE_ASIGNACION  →  (flujo normal de la sección 2)
```

- **Quién:** el permiso `vales.gestionar_taller` lo tienen los roles 4, 5, 9 y 10 (encargados de taller) y los asistentes (7, 11, 12 y 13). Cada uno actúa solo sobre **su** taller (qué taller es el suyo es dato: `talleres.encargado_id` y `taller_disenadores`). **Rechazar es un rechazo general con mensaje obligatorio** (1 a 200 caracteres) para el asesor, que abre la conversación de ese taller (ver «Conversación del rechazo»). **Verificar** pide confirmación en un modal («¿Estás seguro que recibiste los adjuntos del vale de arte antes de trabajar?»); rechazar también tiene su modal.
- **Por taller:** un taller que rechaza no frena a los demás del mismo vale; el asesor responde **una vez por taller** rechazado.
- **Respuesta del asesor** (permiso `vales.crear`, solo el dueño del vale): botón «Solventado», con un mensaje editable de hasta 200 caracteres, prellenado con «Solventado». El botón «Ya lo atendí» también está en el pie del chat de la conversación (mientras el taller espera su respuesta), para que el asesor no olvide avisar al taller al terminar de conversar. El mensaje es **obligatorio**: vacío o solo espacios se rechaza («Escribe un mensaje.») y el botón «Enviar» se deshabilita sin texto; si falta el taller, el error dice «Indica a qué taller respondes.». El vale vuelve al encargado, que ve el mensaje y puede verificar o rechazar otra vez (el ciclo se repite). Mientras el asesor no responde, el encargado no tiene acciones; un supervisor que no es el dueño no responde, pero que cubra al asesor puede leer la conversación (con el mismo ícono rojo, solo lectura).
- **Plazo único de N horas laborales** desde el **primer** rechazo del taller (`vale_talleres.adjuntos_vence_en`): no se reinicia con rechazos posteriores. Cuando queda el 25% del plazo (en tiempo laboral) se avisa **una sola vez por taller** al asesor, a sus supervisores y al encargado de **cada** taller del vale (encargado + asistentes, no a los diseñadores); si dos talleres tienen adjuntos rechazados en esa ventana, cada persona recibe un aviso por taller. En cambio, cuando un taller **verifica** sus adjuntos el aviso va solo a ese taller (más el asesor y los supervisores): los demás talleres no se enteran. Si el plazo vence y el vale se borra entero (último taller), un vale normal **pasa a un borrador del asesor** y una modificación `MOD-` se borra sin borrador; quitar un taller deja una fila `TALLER_QUITADO` en `vale_bajas`. Si vence con el taller todavía en `ADJUNTOS_RECHAZADOS`, en un vale con **2 o más talleres activos** se **da de baja solo a ese taller** (`activo = 0`, mismo núcleo que la baja manual del asesor, ver `documentacion/baja_taller_multitaller.md`) y el vale sigue para los demás, estén o no avanzados; se hace taller por taller. Si es el **último taller activo** (un vale de un solo taller o, en uno multitaller, el que queda tras las bajas anteriores) se **borra el vale completo** con sus archivos y se libera el cupo del supervisor; un vale `MOD-` conserva el comportamiento anterior (se borra, salvo que otro taller lo proteja, y deja el original intacto). El aviso del 25% se envía siempre en un vale multitaller («ese taller se dará de baja del vale»); en un vale de un taller o `MOD-` solo si se va a borrar. Si el asesor ya respondió, la baja no se hace, aunque el encargado rechace después de pasado el plazo (en ese caso la siguiente pasada la hace). Lo hace `adjuntosWatcher.js` (60 s), calcado de `vigenciaWatcher.js`.
- **Dar de baja:** el asesor puede dar de baja un vale **ya autorizado** mientras algún taller esté en `ADJUNTOS_RECHAZADOS` o `ADJUNTOS_RESPONDIDOS` (no en `VERIFICANDO_ADJUNTOS`). Cancela el vale completo; los talleres que ya trabajaban, sus encargados y el diseñador asignado reciben un aviso (tipo `VALE_DADO_DE_BAJA`, calculado antes de borrar el vale) y el vale desaparece de su vista.
- **Dar de baja un solo taller** (`POST /api/vales/:id/talleres/:tallerId/baja`, permiso `vales.dar_de_baja`, solo el asesor dueño): en un vale con **2 o más talleres activos**, el asesor puede quitar únicamente a un taller que esté en `ADJUNTOS_RECHAZADOS` o `ADJUNTOS_RESPONDIDOS`; el vale sigue para los demás. La fila del taller queda con `activo = 0` (se conservan historial y mensajes), su conversación se cierra, se actualiza `vales.talleres_solicitados`, se recalcula el estado general con la misma regla de siempre (si los que quedan ya están aprobados, pasa a `APROBADO_DEPARTAMENTO` con 2 o más talleres o a `PENDIENTE_CONFIRMACION` con uno) y el vale **no** se borra. El botón está en el modal del icono «Dar de baja» del buzón, que lista los talleres con su estado y también ofrece dar de baja el vale completo. No aplica a un `MOD-` ni a un vale de un solo taller (ahí el icono abre directo la baja del vale completo). Detalle en `documentacion/baja_taller_multitaller.md`.
- **Qué ve cada uno:** el encargado conserva el vale en la lista normal de «Pendientes de asignar» (los tres estados suman al contador) con la etiqueta «Verificar adjuntos», «Esperando adjuntos» o «Adjuntos enviados, verificar». El asesor y el supervisor ven el paso 2 del pipeline **en rojo** con «Faltan adjuntos: <taller>» y en la fila el ícono rojo de información («Ver adjuntos faltantes»; «Ver adjuntos enviados» si ya respondió), que abre **directo el chat** con el taller (sin modal intermedio; si hay varios talleres, primero se elige cuál) y donde está el motivo; el supervisor lo abre igual, en solo lectura. El vencimiento del plazo de los adjuntos se muestra como un badge rojo «Vence en N h» / «Vence en N min» bajo el pipeline (el del taller que vence primero). El historial del vale solo lo ve quien tiene `vales.ver_historial` (hoy el Administrador y el Gerente); sin ese permiso el servidor devuelve el historial vacío.
- **Conversación del rechazo** (tabla `vale_taller_mensajes`, `database/mensajes_rechazo.sql`): hilo ligado al taller dentro del vale, de máximo 200 caracteres por mensaje y **sin límite de cantidad** de mensajes. Escriben el encargado/asistente del taller y el asesor dueño (el supervisor que cubre al asesor solo lee) por turnos: con el taller en `ADJUNTOS_RECHAZADOS` escribe solo el asesor (el taller ya respondió al rechazar) y con `ADJUNTOS_RESPONDIDOS` escribe solo el taller (el asesor ya respondió con «Ya lo atendí»); quien ya respondió no escribe hasta que el otro lado responda (no cambia estados ni plazos; «Ya lo atendí: avisar al taller», verificar y rechazar de nuevo siguen disponibles). **Cuando el taller verifica los adjuntos (acuerdo) la conversación deja de verse** para el asesor y el encargado: el servidor ya no devuelve mensajes y solo queda el registro. Con el taller aún en `VERIFICANDO_ADJUNTOS` (nunca rechazó) no hay conversación ni acuerdo: escribir responde «Todavía no hay conversación: el taller aún no revisa los adjuntos de este vale.» y el panel lo dice así. Los mensajes se **conservan** (se eliminan junto con el vale, por llave foránea `ON DELETE CASCADE`: plazo vencido, baja o rechazo del supervisor) y los ve, dentro del historial del vale, quien tiene `vales.ver_historial`. Si tras «Ya lo atendí» el taller rechaza otra vez, continúa la misma conversación. Líneas del historial: rechazo con su mensaje, «Asesor avisó que atendió el rechazo (taller)» y, al verificar, «… Conversación cerrada: se llegó a un acuerdo (N mensajes)». Rutas: `GET/POST /api/vales/:id/mensajes`; `rechazar-adjuntos` exige `mensaje`. **Avisos:** el rechazo llega al asesor y a sus supervisores como «<encargado> (<taller>): Rechazado (ver mensaje)»; los mensajes del taller avisan solo al asesor y los del asesor solo al taller (el **supervisor no recibe aviso ni campana** de los mensajes: solo lee la conversación cuando la abre). Cuando el asesor responde con «Ya lo atendí», el supervisor y las otras pestañas del asesor **refrescan la pantalla en silencio** (evento `vale_refrescar`), sin cartel. **Límite conocido:** el servidor convierte a texto cualquier `mensaje` que no sea una cadena (un objeto llegaría como «[object Object]»); el formulario nunca lo envía, solo se logra llamando a la API a mano.
- **Avisos** (`tipo`): `ADJUNTOS_RECHAZADOS`, `ADJUNTOS_VERIFICADOS`, `ADJUNTOS_RESPONDIDOS`, `ADJUNTOS_POR_VENCER`, `ADJUNTOS_VENCIDOS`, `MENSAJE_RECHAZO`, `VALE_DADO_DE_BAJA`, `TALLER_DADO_DE_BAJA`, `TALLER_DADO_DE_BAJA_AUTOMATICA`. La baja del vale y el vencimiento de adjuntos avisan al asesor, a sus supervisores, a los talleres activos y a sus diseñadores asignados; la baja de un solo taller también avisa al diseñador asignado de ese taller. Quien ejecuta una baja manual no recibe su propio aviso; en la baja automática por vencimiento sí le llega al asesor.

## 3. Roles y permisos

Permisos del seed (`database/seed.sql`) por rol. El backend valida el
**permiso**; cambiar los permisos de un rol desde el panel de administración
cambia quién puede hacer cada acción.

| Rol (id) | Permisos de vales | Qué hace |
|---|---|---|
| Administrador (1) | `vales.ver`, `vales.ver_reportes`, `vales.ver_historial` (+ `admin.*`) | Ve todo el buzón. **No** tiene permisos de escritura sobre vales: no puede autorizar, asignar, aprobar ni confirmar. En las filas solo tiene tres acciones de lectura (ver §6). |
| Asesor de Ventas (2) | `ver`, `crear`, `editar`, `confirmar`, `solicitar_modificacion`, `dar_de_baja`, `corregir`, **`rechazar_propuesta`** | Crea vales; los corrige o da de baja antes de ser autorizados; confirma el recibido, rechaza la propuesta de un taller (§1.2) o solicita la modificación. |
| Supervisor de Ventas (3) | `ver`, `supervisar` (marcar visto, autorizar/rechazar creaciones y aprobar/rechazar modificaciones; fusiona los antiguos `autorizar_creacion` y `aprobar_modificacion` en la migración `permisos_supervisor_en_supervisar`, y solo lo tiene este rol), `ver_cupo`, y para sus propios vales `crear`, `confirmar`, `solicitar_modificacion`, `dar_de_baja`, `corregir`, `rechazar_propuesta` | Autoriza/rechaza creaciones y aprueba/rechaza modificaciones **solo de los asesores bajo su mando** (`supervisor_tiendas`, o los que el administrador le asignó con la supervisión especial, ver abajo). También crea y gestiona **sus propios vales** (ver «Vales del supervisor» abajo). Puede haber varios supervisores por tienda (rotativos). Ve su vista Rendimiento. |
| Encargado de Diseño (4) | `ver`, `gestionar_taller`, `trabajar`, **`aprobar_general`** | Dueño del taller "Diseño". Asigna y revisa, puede trabajar vales él mismo, y **fusiona** los vales multi-taller. |
| Encargado de Diseño UV/3D (5) | `ver`, `gestionar_taller`, `trabajar` | Dueño del taller "Diseño UV/3D". Sin fusión. |
| Diseñador (6) | `ver`, `trabajar` | Comienza, pausa, reanuda, cancela y entrega sus vales. |
| Asistente de Diseño (7) | `ver`, `gestionar_taller`, `trabajar`, **`aprobar_general`** | Clon operativo completo del Encargado de Diseño. |
| Gerente (8) | `ver`, `ver_reportes`, `ver_historial` | Solo lectura, con las mismas tres acciones de lectura que el Administrador (ver §6). |
| Encargado de Protextil (9) | `ver`, `gestionar_taller`, `trabajar` | Encargado de su taller; puede trabajar vales él mismo, pero **sin fusión**. |
| Diseño Local (10) | `ver`, `gestionar_taller`, `trabajar` | Encargado de un taller de Diseño Local (ligado a una tienda sede; puede atender varias); sin fusión propia (la fusión es del permiso `vales.aprobar_general`). |

> **Rechazo de propuesta (§1.2).** `vales.crear` (que cubre rechazar la propuesta) lo tienen los roles Asesor (2) y Supervisor de Ventas (3); este último solo sobre la propuesta de los vales que él mismo creó. `vales.gestionar_taller` (que fusiona los antiguos `asignar`, `revisar`, `verificar_adjuntos` y
> `responder_rechazo_propuesta` en la migración `permisos_taller_en_gestionar_taller`) lo tienen los encargados y asistentes de cada taller (roles 4, 5, 7, 9, 10, 11, 12 y 13). Los usuarios deben cerrar sesión e iniciar de
> nuevo para recibir los permisos. `vales.trabajar` (también del diseñador) y `vales.aprobar_general` siguen siendo permisos propios. `vales.responder_modificacion_basica` quedó sin uso y lo retiró la migración `quitar_permisos_sin_uso`.

> **Nombre del rol 6.** El rol que trabaja los vales en el taller se llama **Diseñador** (antes
> «Técnico»), en pantalla, en la base y en el código: `vale_talleres.disenador_id`,
> `taller_disenadores`, `ROL.DISENADOR`, las salas `disenador:<id>` y las rutas `/disenadores`.
> Las cuentas del rol son `disenadorN@grupopremia.com` (ver `database/users.sql`).

### Historial del vale

La acción «Ver historial» y el contenido del historial dependen del permiso `vales.ver_historial`, que hoy tienen el Administrador (rol 1) y el Gerente (rol 8; migración `gerente_ver_historial`, los Gerentes con sesión abierta deben volver a entrar porque el permiso viaja en el token). Sin el permiso la acción no se muestra (Buzón, Encontrar vale y Rendimiento) y además el servidor devuelve el historial vacío en el detalle del vale (`GET /api/vales/:id`). Con el permiso, cada rol sigue viendo las categorías que le corresponden (`_filtrarHistorialPorRol`): el Administrador todo; el Gerente creación, corrección, rechazo y reenvío de la creación, autorización de la creación, asignación, aprobación de cada taller, retorno al asesor, confirmación de recibido, solicitud y aprobación de modificación, adjuntos y venta (sección 17), más los chats del rechazo de adjuntos y de propuesta (`conversaciones`, `conversacionesPropuesta`) en solo lectura. Se asigna a otros roles desde el seed o desde el panel de administración.

### Vales del supervisor

Todo supervisor de ventas puede crear vales, además de supervisar (p. ej. el de Comercialización). Requisitos y reglas:

- **Datos:** el usuario debe tener una fila en `supervisores` **y** otra en `asesores`; esta última le da la tienda (`asesores.tienda_id`) de la que sale el correlativo y los talleres que puede elegir. Su rol sigue siendo Supervisor (3): los chequeos de servidor aceptan «asesor o supervisor» (`puedeActuarComoAsesor`) y la propiedad del vale decide qué puede tocar como asesor.
- **Permisos del rol 3** para sus vales: `crear`, `confirmar`, `solicitar_modificacion`, `dar_de_baja` y `corregir`.
- **Navegación del botón «Ver»:** el modal de elección («Ver info» / «Ver vale») se vuelve a abrir al cerrar «Información» (con «Cerrar», la X, Escape o un clic en el fondo). Lo hace la opción `alCerrar` de `abrirModal` (`components/modal.js`), que se ejecuta una sola vez con el modal ya retirado; los demás modales no la usan y no cambian. Si el supervisor autoriza o rechaza desde el visor de «Ver vale», el visor se cierra sin reabrir ese modal de elección, porque el vale ya cambió de estado.
- **Autoriza también los suyos:** sus vales y sus modificaciones los autoriza o rechaza **él mismo**, o cualquier otro supervisor que cubra su tienda (`supervisor_tiendas`). Rigen las mismas reglas que para un asesor (abrir «Ver» antes de autorizar, rechazo con justificación, vigencia de 24 h…).
- **Supervisores entre sí:** quien cubre la tienda donde otro supervisor crea sus vales los ve como los de cualquier asesor (Buzón, Trabajo realizado, Reportes, calendario y filtro de tiendas). La supervisión especial sigue reemplazando a la de tienda.
- **Supervisión especial de un asesor:** el administrador puede asignar a un asesor supervisores concretos (`asesor_supervisores`); ESOS autorizan, rechazan y reciben sus avisos **en lugar de** los de su tienda, y el vale sigue a la asignación vigente (se calcula al autorizar, bajo el candado del vale). Si todos los asignados quedan inactivos o sin `vales.supervisar`, nadie autoriza hasta que el administrador lo corrija (no se cae a los de la tienda). Al cambiar la asignación se avisa a los supervisores nuevos de cada vale que espera su acción (`ESPERANDO_AUTORIZACION`, `SOLICITANDO_MODIFICACION`) y el cambio toma los candados de esos vales: con alguno en uso responde 409 de reintento. Detalle: `documentacion/supervision_por_asesor.md`.
- **Sin supervisor, no se crea:** si ningún supervisor cubre su tienda, no puede crear («Tu tienda no tiene ningún supervisor que pueda autorizar tus vales…»); el vale quedaría sin nadie que lo autorice.
- **Sin cupo colectivo:** el supervisor autoriza sin tope diario (gerencia retiró el límite colectivo). Lo único que frena una autorización es el cupo diario del taller (§5), que la fecha de entrega siga cumpliendo la regla de días hábiles con la hora de ese momento (§5.1) y haber abierto «Ver» antes.
- **Buzón:** el Buzón del supervisor lista, además de lo de su equipo, **sus propios vales en todos sus estados activos** (esperando, rechazado, en talleres, por confirmar…), con el mismo criterio de orden, y cuentan en los contadores como los de su equipo. Sus vales confirmados salen en «Trabajo realizado» y cuentan en su Rendimiento. Sobre sus vales ve además las acciones de asesor (corregir, reenviar, dar de baja, confirmar, modificar); sobre los de su equipo, solo las de supervisión.
- **Tiempo real:** recibe lo de sus vales en la sala `asesor:<su id>` además de `supervisor:<su id>`.

### Quién fusiona

La acción de fusionar **no está amarrada a un rol**, sino al permiso
`vales.aprobar_general` (`POST /:id/aprobar-general`): el backend solo exige
ese permiso. Hoy lo tienen los roles 4 y 7. Ojo: la **cola** de
`APROBADO_DEPARTAMENTO` se arma en el buzón de los roles de encargado de taller
(4, 5, 7, 9, 10), así que quien tenga el permiso y esté en uno de esos roles la
verá mezclada en su buzón de taller (no es un buzón aparte). Un rol de otro tipo
(asesor, supervisor, diseñador, gerente) con el permiso no vería la cola. No existe un rol
"Encargado General".

Detalles de esa cola:

- Es **global**: se ve todo vale `APROBADO_DEPARTAMENTO`, sin importar si el
  taller de quien fusiona participó.
- "Trabajo realizado" de quien fusiona muestra, además de sus aprobaciones de
  taller, una fila por cada fusión que **él** hizo (`fusionado_por`).
- El aviso en tiempo real de "listo para fusión" va a la sala `vales:fusion`, a la
  que se une cualquiera con el permiso `vales.aprobar_general` (el servidor lo
  valida contra el JWT), sin importar su rol o taller.
- El botón "Aprobar y fusionar" y las tarjetas de fusión del buzón y de "Trabajo
  realizado" también dependen del permiso, no del rol.

## 4. Buzón y "Trabajo realizado" por rol

Cada rol tiene dos vistas en la barra lateral: **Buzón** (lo pendiente /
activo) y **Trabajo realizado** (lo ya hecho, ordenado por fecha). Las tablas
tienen las mismas columnas para todos; cambian filtros, orden y acciones. La venta por orden de venta cambia la columna Estado y el orden de «Trabajo realizado» (sección 17.1).

**«Mis vales».** Un rol con `vales.crear` y `vales.ver` que no es Asesor, Supervisor ni Administrador (Gerente, Diseñador, Encargado, Asistente…) ve en la barra lateral una tercera vista, «Mis vales» (`GET /api/vales?vista=mios`, que exige `vales.crear`; sin él responde 403). Es el Buzón del asesor aplicado solo a los vales que creó el propio usuario: los mismos contadores por paso del pipeline (Por autorizar… Por recibir, Modificados, Atrasados), el estado «lógico» del asesor, la columna Taller visible y un pipeline sin las etiquetas de acción del taller. Se carga aparte de su Buzón de rol, así que incluye sus vales aunque estén en otro taller, y las únicas acciones son las del dueño (ver y decidir, solicitar modificación, rechazo de propuesta, corregir, dar de baja, historial). Sus Buzón y Trabajo realizado no cambian. El **Trabajo realizado** mezclado con los vales propios queda para una etapa posterior. El dueño que también es del taller (encargado, asistente) actúa como asesor desde «Mis vales» y como taller desde su Buzón: la pantalla pide `lado=ASESOR` en los chats (`/mensajes` y `/rechazos-propuesta/:rid/mensajes`) y el servidor solo lo honra si es el dueño; cancelar el rechazo es siempre del dueño.

| Rol | Buzón (contadores) | Trabajo realizado |
|---|---|---|
| Asesor | Por autorizar · Por asignar · En proceso · En revisión · Por recibir (uno por paso del pipeline, §10) + los interruptores **Modificados** y **Atrasados**, que se combinan con cualquiera (al combinar **Atrasados** con otra tarjeta, su número se recalcula con los atrasados de esa selección; las demás tarjetas no cambian). Excluye RECIBIDO. | Vales `RECIBIDO` (un vale confirmado sigue ahí aunque tenga una modificación en curso). Total y recibidos hoy. |
| Supervisor | Los mismos contadores por paso, Modificados y Atrasados que el asesor, sobre **todos los vales activos de su equipo** (y los que crea él). | Dos grupos: lo que **él** autorizó (por fecha de autorización) y lo que sus asesores confirmaron (por `confirmado_en`). Un vale que cae en ambos aparece una vez. |
| Encargado de taller | Por asignar · Asignado (en manos de diseñadores: asignado, en proceso o en pausa) · Mis asignaciones (los que él mismo se asignó) · Por revisar · Atrasados (+ **Por fusionar** si tiene `aprobar_general`), y un combobox para filtrar por diseñador. Muestra el estado **de la fila de su taller**, no el general. | Vales con fila `APROBADO` en su taller (con "Ver propuesta" de su diseñador), + sus fusiones si fusiona. Con `vales.crear`, suma sus **vales propios ya confirmados** (`RECIBIDO`), con estado, pipeline y acciones de dueño (incluida «Solicitar modificación»); sin duplicar el que además trabajó su taller. |
| Diseñador | Mis asignaciones (sin retraso) · Mis asignaciones (con atraso) · Vale en proceso (ve también `EN_PAUSA` y `EN_REVISION` en la lista). | Vales que su taller aprobó, con su propuesta. Con `vales.crear`, suma sus vales propios ya confirmados, presentados como los de un asesor (igual que el Encargado). |
| Administrador | Todo, con contadores generales (total, atrasados, recibidos hoy, pendientes de confirmación, por fusionar). | — |
| Gerente | Buzón y Trabajo realizado del Asesor con los vales de todos, en solo lectura (como el Administrador, sin acciones): ver §6. | — |

Una solicitud de modificación aparece como **fila propia** (`MOD-…`) en el Buzón
del asesor y del supervisor (contadores «Solicitando modificación» y «Por
autorizar modificación»). El vale original ya pasó a `RECIBIDO` al
solicitarse la modificación (§1.1): aparece en «Trabajo realizado» con la marca
«MOD en trámite».

**Insignia de empresa** (bajo el correlativo, `empresaDeFila`): el asesor, el supervisor, el gerente y el
administrador ven la empresa del cliente; la empresa es opcional, así que cuando el asesor no la
escribe la insignia muestra el nombre del cliente, para que el vale siempre se pueda identificar.

**Insignia de persona** (bajo el correlativo, `badgePersona`): el supervisor, el administrador y el gerente ven el asesor
que creó el vale; el encargado de taller (y el asistente, Protextil y Diseño Local) ve el
diseñador asignado o «Sin asignar» (las filas de fusión no llevan insignia). Asesor y
diseñador no la ven. El servidor agrega `persona = {rol, nombre}`
a cada fila (`valeBuzonService`); el diseño está en `documentacion/correcciones_46.md`.

"Atrasados" y "Modificados" (asesor y supervisor) son los únicos contadores que se **combinan** con cualquier otro filtro
activo (los demás contadores son mutuamente excluyentes). Además hay búsqueda
por correlativo/cliente/empresa (sin distinguir mayúsculas ni tildes: «e» encuentra e, é, è, ê y ë; con varias palabras, todas deben aparecer en cualquier orden, p. ej. «Canales Muni»), orden por columna
(reemplaza la jerarquía de negocio mientras está activo), ventana de tiempo
por **fecha de entrega** (`Todo` —el valor por defecto—, `Hoy`, un **mes** o un **día**
elegidos en el selector de período, o rango Desde/Hasta; elegir mes o día reemplaza el
rango) y paginación por cursor de 50 en 50. El desplegable de filtro por estado ya no existe.

El selector de período abre un panel de dos niveles: el calendario del mes (un día filtra solo ese
día) y, al pulsar el título del mes, una cuadrícula de meses con flechas de año (un mes filtra todo ese
mes; también «Todo el mes» desde el calendario). Las flechas ‹ › avanzan de mes en mes o de día en día
según lo elegido. Un día viaja al servidor como un rango de un solo día.

**Período recordado (Buzón y Trabajo realizado):** se guarda por usuario en cada navegador. Al volver a abrir solo
se respeta un día, semana o mes **futuro**; si era el actual o uno pasado, se muestra el actual del mismo tipo (mirar
atrás es una consulta momentánea). Un rango se respeta mientras no haya terminado. Sin nada guardado: el mes actual.
Abrir un aviso mueve el período sin guardarlo. Reportes recuerda lo suyo por separado (`periodoRecordado.js`).

## 5. Límites y cupos

| Límite | Dónde se valida | Efecto |
|---|---|---|
| **Cupo diario por taller** (`talleres.limite_diario`: cada taller tiene su propio límite, que se configura en «Gestionar Talleres»; vacío = sin límite), sobre la fecha de **entrega** (no la de evento) | Al **crear**, al **solicitar** la modificación, al **autorizar** y al **aprobar** la modificación | Solo cuentan los vales **ya autorizados**: uno pendiente de autorización no ocupa cupo. Por eso el asesor puede crear aunque el día se llene con otros pendientes; si al **autorizar** ya no hay cupo, el supervisor debe **rechazar** el vale y el asesor elige otra fecha. Bloquea con un mensaje amigable ("el taller X ya no tiene cupo para el día…"). Las verificaciones + inserción son atómicas entre asesores (`conColaDeCapacidad`). El calendario del frontend solo lo anticipa. |
| Un diseñador = un vale `EN_PROCESO` | `comenzar` y `reanudar` (en la cola del diseñador: dos acciones simultáneas no lo superan) | Debe entregar, cancelar o pausar el actual antes. |
| Una sola modificación por vale | `solicitarModificacion` | Ver §1.1. |
| Adjuntos | `routes.js` | Máx. 5 MB por archivo (imágenes, PDF, propuesta y fusión); JPEG/PNG/WebP/PDF; hasta 10 imágenes y 5 documentos al crear. Un tipo no permitido se **rechaza** con un 400 (no se descarta en silencio). |

Validaciones de formulario (creación y modificación): cliente (nombre,
teléfono y correo válido) obligatorio, producto y material obligatorios,
cantidad entera de 1 a 2.147.483.647 (se rechaza un decimal en vez de redondearlo), al menos una imagen o un PDF adjunto (también al corregir y modificar, contando los que el vale ya tiene), cotización mayor a 0 y de hasta 99.999.999,99 (topes de las columnas; un valor mayor responde 400 con el rango, no un 500), moneda de la cotización la del país de la tienda del vale (`paises.moneda_simbolo` y `paises.moneda_codigo`, correcciones 74: Guatemala Q, El Salvador $, Honduras L, Nicaragua C$, Costa Rica ₡; un país sin moneda configurada muestra solo la cifra) en el formulario, el detalle y el PDF, fecha de evento posterior a la de entrega y
entrega igual o posterior a la fecha mínima de entrega (§5.1). Técnica y acabado son opcionales. **Urgente** es una casilla del formulario (manual): sin ella la fecha de entrega mínima son **3 días hábiles de trabajo**; con ella, **1 día hábil**. El día de ingreso cuenta solo si el vale entra antes de la hora máxima de recibimiento del taller (Urgente no la salta) y la entrega es el día hábil siguiente al último día de trabajo contado; nunca hay entrega de hoy para hoy. Aplica al crear, corregir y solicitar la modificación; al autorizar o reenviar se vuelve a exigir la misma regla completa con la hora de ese momento (el vale normal 3 días hábiles, el urgente 1, la modificación su mínimo).

> Nota: esto reemplaza al antiguo límite diario por asesor
> (`asesor_limites`), que ya no existe: crear nunca se pospone.

**Talleres del vale.** La lista de talleres que llega al crear se valida entera: cualquier id que no sea un entero positivo (`[1,"x"]`, `[0]`, `[1.5]`, `[null]`) rechaza la creación con «Alguno de los talleres elegidos no es válido», igual que un taller inexistente o inactivo.

### 5.1 Horario laboral, feriados y fecha de entrega

Todo se calcula con la **hora de Guatemala (UTC-6)** para todos los países, nunca con la del navegador. Las reglas salen de lo que el administrador carga en Administración → «Horarios y feriados» (`horarios_laborales`, `feriados`, `parametros_sistema`) y en «Gestionar Talleres» (`talleres.hora_maxima_recepcion`); el código vive en `src/core/calendario/` (reglas puras en `calendarioLaboral.js`, caché y API en `calendarioService.js`).

- **País del vale:** para los **plazos de horas laborales** (vigencia y adjuntos), el del destino. Diseño, Diseño UV/3D y Protextil (sin tienda) son de **Guatemala**; un Diseño Local usa el país de **su tienda** (departamento de la tienda; si no tiene país, su subdivisión; si tampoco, el de su empresa). Un vale en espera de autorización toma los talleres de `vales.talleres_solicitados`; ya autorizado, de `vale_talleres`; un `MOD-` usa los del original. La **fecha de entrega** usa el mismo país del taller (el del primer taller si hay varios).
- **Plazo único de N horas laborales** (`horas_vencimiento_vale`, entero de 1 a 48, hoy 4; lo edita el administrador): reemplaza los tres plazos antiguos de 24 h (vale en espera de autorización y su rechazado, `MOD-` y adjuntos tras el primer rechazo). Solo corre **dentro del horario laboral** de cada día (los sábados cuentan sus horas), salta noches, días no laborales y feriados del país del vale (un feriado cuenta si coincide la fecha o, con «se repite todos los años», el día y mes). Un vale creado o rechazado fuera de horario empieza a contar al inicio del siguiente día laboral. Ejemplos con 4 h y L–V 08:00–18:00, sábado 08:00–12:00: viernes 16:55 vence el sábado 10:55; lunes 19:00, el martes 12:00; sábado 11:30, el lunes 11:30; domingo 20:00, el lunes 12:00; lunes 19:00 con martes feriado, el miércoles 12:00. El vencimiento se guarda en `vigencia_hasta` y `adjuntos_vence_en` (`sumarHorasLaborales`) y los vigilantes comparan ese instante.
- **Aviso de «por vencer»:** cuando queda el **25% del plazo en tiempo laboral** (con 4 h, 1 h laboral), una sola vez por plazo, con el texto «le queda aproximadamente X de horario laboral». La etiqueta del buzón se pone ámbar con el mismo umbral.
- **Contador «Vence en N h / N min»:** es el tiempo laboral restante; se detiene fuera de horario. Las fechas absolutas que se muestran («el vale se elimina el DD/MM hh:mm») son el instante guardado.
- **Fecha de entrega:** no puede ser un día que no recibe vales («Recibe vales de arte» = no; hoy el sábado) ni un **feriado** del país del vale. Cada taller tiene una **hora máxima de recibimiento** (12:00 por defecto). **No hay entrega de hoy para hoy.** La **fecha mínima** se cuenta en **días hábiles de trabajo** (días que reciben vales sin feriado del país): el día de ingreso es el primero solo si el vale entra antes de la hora máxima (si no, o si hoy no recibe vales, el primero es el siguiente día hábil: un sábado a las 10:00 cuenta como un viernes por la tarde, también para las modificaciones), y la entrega es el día hábil siguiente al último día contado. Vale normal: 3 días; urgente: 1; modificación: 1, 2 o 3 según su tipo (urgente 1). Ejemplos con hora máxima 12:00: lunes 9:00 normal → jueves, urgente → martes; lunes 15:00 normal → viernes, urgente → miércoles. Constantes en `valeHelpers.js` (`DIAS_HABILES_VALE`, `DIAS_HABILES_VALE_URGENTE`, `DIAS_HABILES_MODIFICACION`). Con varios talleres rige la **más restrictiva** (la mínima más tardía). Detalle y supuestos: `documentacion/fecha_entrega_dias_habiles.md`. La fecha del evento sigue siendo posterior a la de entrega. Si ningún día recibe vales, el servidor responde «No hay ningún día configurado para recibir vales de arte».
- **Sin restricciones fuera del horario laboral:** crear, corregir, reenviar, solicitar una modificación, autorizar y aprobar una modificación se pueden hacer cualquier día y a cualquier hora. **Se conserva** que, al autorizar (creación y modificación) o reenviar un rechazado, si la fecha de entrega ya no cumple la regla con la hora de ese momento (p. ej. vale normal creado el martes 17:30 con entrega el lunes: autorizado el miércoles 10:00 se acepta; el miércoles 14:00 la mínima pasa al martes siguiente y se rechaza), sale un error con la mínima vigente y el supervisor debe **rechazar** el vale para que el asesor cambie la fecha; el asesor que reenvía recibe el mismo error y corrige el vale. Un feriado cargado **después** de crear el vale no bloquea su autorización.
- **Atraso:** no cambia; sigue contando días corridos. **Fecha de ingreso:** no cambia (`fecha_creacion`/`hora_creacion` son las reales).
- **Sin días laborales:** si todos los días están como «no laboral», el cálculo no puede avanzar y los plazos se cuentan en horas corridas (con un aviso en el log del servidor).
- **Calendario del formulario:** consulta `GET /api/vales/fechas-entrega?talleres=1,2&desde=AAAA-MM-DD&hasta=AAAA-MM-DD` (mismo permiso que `capacidad-entrega`, rango de hasta 93 días; ésta y `capacidad-entrega` validan los talleres pedidos con la misma elegibilidad que la creación y responden 400 con el mismo mensaje si alguno no es elegible, y `GET /api/vales/talleres` entrega al asesor y al supervisor solo los talleres generales y los Diseño Local que atienden su tienda, cada uno con `tiendas_atendidas_ids`) → `{ minima, horaMaxima, diasHabiles: { normal, urgente }, noDisponibles: [{ fecha, motivo, detalle }] }` con motivos `NO_RECIBE`, `FERIADO` (con su nombre), `PASADO`, `ENTREGA_HOY`, `REQUIERE_URGENTE` y `ANTES_DE_MINIMA`; `diasHabiles` son los días de trabajo mínimos (sin y con «urgente») que el formulario usa en sus textos. Se vuelve a pedir al cambiar los talleres y al navegar de mes; los días no disponibles quedan deshabilitados con el motivo en `title`/`aria-label`. Al **crear**, el campo sigue deshabilitado hasta elegir un taller. El servidor revalida siempre (`validarFechaEntrega`).
- **Caché:** el calendario se guarda en memoria; los servicios de Administración lo invalidan al guardar horarios, feriados, el parámetro, la hora máxima de un taller o una tienda (TTL de respaldo de 60 s).
- **Plazos ya guardados:** `scripts/recalcular-vencimientos.js` (ver `correcciones_52.md`).

## 6. Gerente y Administrador

- **`vales.ver`** abre el módulo y la API; además, todo rol con ese permiso que no tenga una vista propia (hoy el Gerente) ve el **Buzón** y **Trabajo realizado** del Asesor pero con los vales de **todos** los asesores, en solo lectura (mismas tarjetas, filtros y orden); el Administrador tiene la misma vista. Las acciones siguen exigiendo sus propios permisos.
- **Acciones de fila (Administrador y Gerente):** en el Buzón y en «Trabajo realizado» solo tienen tres, todas de lectura: (1) **«Ver vale de arte (PDF)»**, que abre el PDF junto con la propuesta que obtuvo el vale (la fusión final si es multitaller, o la del único taller); (2) **«Propuestas de otros talleres»**, solo en vales con 2 o más talleres activos (ver §14); (3) **«Ver historial»** (`vales.ver_historial`). No ven Ver y decidir, Autorizar, Asignar, Revisar, Comenzar/Entregar/Pausar/Cancelar/Reanudar, Aprobar y fusionar, Solicitar/Aprobar modificación ni el chat del rechazo de propuesta. Es una restricción de `construirAcciones` por rol (`puede()` no cambia: otros botones, como «Crear vale», dependen de él).
- **Gerente** (solo lectura, nunca ejecuta una acción sobre un vale): ve el **Buzón** general (con
  `vales.ver`) y **Reportes** (con `vales.ver_reportes`; la pestaña Rendimiento global de la antigua
  Reportes se eliminó, ver §11; correcciones 55). Ya no tiene las pestañas Rendimiento del Buzón ni
  «Encontrar vale» (correcciones 53). Puede ver el detalle y el PDF de cualquier vale.
- **Supervisor**: tiene la pestaña el cupo de talleres en el calendario del Buzón (ver §12) y Reportes acotados a sus tiendas y asesores.
- **Administrador**: ve el buzón completo y el detalle de cualquier vale, pero
  su rol solo tiene `vales.ver`, así que no puede ejecutar las acciones de
  escritura (aceptado como limitación conocida).

## 7. "Atraso" no es un estado

Es una condición **derivada** de `fecha_entrega`, calculada al vuelo
(`calcularAtraso`) en cada consulta; no se guarda como estado. Puede
combinarse con cualquier filtro de estado.

- **Se cuenta por día calendario (hora de Guatemala, UTC-6)**, usando solo la
  fecha de `fecha_entrega`; la hora no influye. Ejemplo: un vale ingresa el
  12/10 a las 14:55 y se entrega el 13/10. Durante todo el 13/10 está "Al día"
  y muestra "Hoy" (vence hoy); desde el 14/10 00:00 está atrasado con 1 día,
  el 15/10 con 2, y así. "Hoy" solo aplica mientras el vale sigue activo; uno
  ya confirmado el día de entrega queda "Al día".

- Mientras el vale está activo, el atraso corre en vivo.
- Se **congela** (se detiene de forma permanente) en dos momentos:
  1. el asesor confirma de recibido (`confirmarRecibido`),
  2. el asesor solicita una modificación (el atraso del **original** se
     congela en ese momento, si aún no lo estaba).

  Después de congelado se queda fijo, aunque luego se pida una
  modificación (`vales.atraso_congelado_en`). Los vales ya
  `RECIBIDO` sin sello de congelamiento usan `actualizado_en` como respaldo.
- Un **rechazo de propuesta** que el taller acepta (§1.2) **descongela** el atraso: `atraso_congelado_en` vuelve a `NULL` en la fila del taller y en el vale, y
  corre otra vez desde la fecha de entrega original (que no cambia). Mientras el rechazo está abierto o el taller lo rechaza, sigue detenido.
- **Alerta en vivo:** el vale cuenta como atrasado desde las 00:00 del día
  siguiente a su `fecha_entrega` (ese mismo día solo se muestra "Hoy"), pero el
  **aviso sale a las 08:00** (hora de Guatemala), también en fin de semana y
  feriados. `atrasoWatcher.js` corre cada 60 s y dispara una alerta roja **una sola
  vez por vale** (`atraso_notificado_en`) a: el asesor, sus supervisores, los
  talleres con fila activa (pendiente, asignado, en proceso, en pausa o en revisión),
  los diseñadores con vale activo, y la sala `vales:fusion` si el vale está
  `APROBADO_DEPARTAMENTO`.
- **Entregado antes del aviso:** si venció a las 00:00 y se entregó antes de las
  08:00, se avisa igual («quedó atrasado; se entregó hoy a las hh:mm»), porque el
  atraso ya cuenta en los reportes. También lo reciben el taller y el diseñador que
  entregaron ya vencido; quien entregó a tiempo no.

## 8. Tiempo real

Todos los eventos pasan por `valeEvents.notificar` (`events.js`) y se envían
**solo a las salas a quienes concierne**, ya formateados:
`{dd/mm/aaaa hh:mm} – Vale: {correlativo} fue {acción} por {actor}[ a {destino}]`.

- Salas: `asesor:<id>`, `supervisor:<id>`, `taller:<id>`, `disenador:<id>`,
  `vales:fusion` (quien tenga `vales.aprobar_general`) y `vales:admin` (el
  Administrador ve todo).
- El servidor valida en cada conexión que el usuario tenga derecho a la sala
  que pide; no confía en la lista que arma el cliente.
- Nivel `alerta` (toast rojo): atrasos y cancelación de
  proceso.
- Los destinatarios de una baja o de un vencimiento que borra el vale se calculan con `salasDeInvolucrados` (`valeHelpers.js`) antes del borrado; la notificación guarda `vale_id` en NULL al desaparecer el vale.
- Al recibir un evento, el cliente refresca su buzón.
- **Tiendas marcadas (Supervisor, Gerente y Administrador):** si marcan tiendas (el supervisor, también asesores con supervisión especial) en el Buzón, su campana, contador, carteles, sonido y push muestran solo esos vales, más los propios. Los demás avisos se guardan igual y la campana indica cuántos hay sin leer en las tiendas no marcadas. Sin nada marcado (o con todo) ve todo; un país o una ruta marcados por completo incluyen sus tiendas futuras. La selección se ajusta sola cuando el administrador cambia sus tiendas, abrir un aviso de una tienda no marcada la agrega, y las demás pantallas del usuario se actualizan solas. Detalle: `.agents/reglas/reglas_notificaciones.md`.
- **Quién recibe qué** (el actor nunca se avisa a sí mismo; cada persona recibe una sola notificación por movimiento):
  - **Asesor** (y su **supervisor**, por la sala `supervisor:<id>`): asignar, comenzar, entregar la propuesta, aprobación de **cada** taller (aunque el vale tenga varios), fusión y correcciones. Cancelar el proceso **no** le llega.
  - **Taller** (encargado + asistentes): lo que llega a su taller, la cancelación del proceso (alerta roja) y el atraso, también con el proceso en `EN_PAUSA`. La confirmación de recibido no les llega: su flujo termina en la aprobación.
  - **Diseñador:** asignación, propuesta aprobada y atraso, también en pausa.
  - **Pausar y reanudar no avisan a nadie** (ni campana, ni cartel, ni sonido): solo refrescan las pantallas. Quedan en `vale_historial`, pero «Ver historial» no los muestra.
  - **Fusión:** al fusionar, se avisa al asesor, a sus supervisores y a `vales:fusion` (los demás con `vales.aprobar_general` actualizan su cola en tiempo real).
  - **Autoaprobación** (el encargado entrega su propia propuesta): solo el aviso de aprobación, sin el de entrega.
  - **Gerente:** ninguna notificación ni cartel (si se une a la sala `vale:<id>` de un vale abierto solo recibe `vale_actualizado` con el id, sin datos). **Administrador:** carteles (`vales:admin`), el mismo refresco y, desde ahora, también la notificación guardada en su campanita (cada administrador activo recibe una por evento, salvo el que ejecutó la acción; las antiguas se purgan como las demás).
- **Textos del vale y PDF.** Los textos se validan antes de generar el PDF: caracteres que la fuente estándar no puede dibujar (emoji, flechas, Ł, chino, ✓, Ω, espacios de ancho cero…) rechazan la creación, corrección o modificación con «Se están usando caracteres innecesarios en «<campo>» (…)»; acentos, ñ, €, ™, © y los saltos de línea de la descripción sí se permiten. Máximos para que cada dato quepa en su celda del PDF (también con letras anchas): empresa, cliente y correo **100** caracteres, teléfono **8 números** (sin el código de país; solo números y un «+» inicial, con el espacio y el guion como separadores; el campo del formulario descarta cualquier otro carácter), código de producto, material, técnica y acabado **40**. La **descripción** admite hasta **600** y se autoajusta en el PDF: respeta los párrafos, parte por carácter las palabras o URLs sin espacios y reduce la letra (9 → 8 → 7 pt) si es muy larga.
- **Conversación del rechazo — acceso:** el encargado del taller del vale y los asistentes vinculados a él (el supervisor del asesor solo lee); el encargado o asistente de **otro** taller del mismo vale, aunque el vale también vaya a su taller, recibe 403 («Ese taller no es el tuyo.»). Con la conversación abierta en pantalla, los mensajes nuevos no sacan cartel ni beep (la campana los guarda).
- **Asignar a un diseñador:** en el combobox cada diseñador aparece como «(**Asignaciones actuales**: N) - Nombre» (en negrita con letras Unicode, porque un `<option>` no admite HTML), con N = sus asignaciones vigentes (asignado, en proceso, en pausa o en revisión; las mismas de «Carga de trabajo»). El encargado o asistente también se ofrece como «(Asignaciones actuales: N) - Nombre (YO)»; los demás diseñadores no llevan «(YO)» con su propio conteo. Igual en el modal de reasignar al desaprobar.
- **Último taller aprobado:** cuando la aprobación de un taller deja al vale en `APROBADO_DEPARTAMENTO`, el aviso (una sola notificación por persona, a las mismas salas de siempre) dice «{actor} aprobó el taller {taller}: todos los talleres terminaron, el vale está listo para fusionar». Las demás aprobaciones conservan el texto «fue aprobado (taller)».
- **Confirmación previa:** en el modal «Revisar propuesta», tanto «Aprobar» como «Desaprobar y reasignar» abren un modal «¿Estás seguro?» con el correlativo (y, al desaprobar, el diseñador de destino); solo al confirmar se envía la revisión. Componente: `components/confirmar.js`.
- **Desaprobar y reasignar:** con cartel y campana solo se entera el diseñador nuevo (y el taller). El asesor, sus supervisores y el diseñador anterior **refrescan su pantalla en silencio** (evento `vale_refrescar`, sin cartel, beep ni campana), para que el paso y los contadores no queden desfasados.
- El texto sale de `accion` («fue {acción} por {actor}») o, si el movimiento no cabe en esa frase, de `texto` (p. ej. «{actor} pausó el proceso»).

## 9. Guía para renombrar estados

Un estado tiene **tres capas** y hay que decidir cuáles tocar:

| Capa | Dónde | ¿Qué cambia si la renombras? |
|---|---|---|
| **1. Etiqueta en pantalla** | `public/modules/vales/js/config/estados.js` (`ESTADOS_LABEL`, `ESTADOS_VISIBLES_LABEL`) | Solo lo que lee la gente. **Cero riesgo**: no toca la lógica, la base ni los permisos. |
| **2. Código interno** | Constante `ESTADOS` / `ESTADOS_TALLER` en `src/modules/vales/services/valeHelpers.js` y todos los sitios que usan el literal | Nada visible, pero es el contrato entre backend, base y frontend. |
| **3. Valor en la base** | Tablas `estados_vale` / `estados_taller` (`nombre`), seed y `vale_historial.estado_anterior/estado_nuevo` | Datos existentes: hay que migrarlos. |

### Recomendación

**Cambiar solo la capa 1** (la etiqueta). Gerencia se queja de lo que *ve*, y
las etiquetas ya están centralizadas en un solo archivo: renombrar `CREADO` a
"En taller" o `PENDIENTE_CONFIRMACION` a "Por confirmar" es editar una línea y
no puede romper nada. Los códigos (`CREADO`, `RECIBIDO`...) son identificadores
internos como una clave primaria; nadie los ve. Renombrarlos también (capas 2 y
3) solo se justifica si quieres que código y pantalla hablen igual, y tiene un
costo alto y riesgo real (ver abajo).

Para renombrar solo la etiqueta (capa 1):

1. Edita `ESTADOS_LABEL` (lo ven Administrador, Gerente, encargados, diseñadores y
   el Supervisor) **y** `ESTADOS_VISIBLES_LABEL` (lo ven Asesor y el Supervisor en
   "Trabajo realizado"). Un mismo estado figura en ambos diccionarios: cámbialo
   en los dos o el asesor y el supervisor verán nombres distintos.
2. Revisa los textos que **no** salen de esos diccionarios y mencionan el
   estado en prosa: contadores y títulos de tarjetas del buzón (p. ej.
   "Pend. confirmación asesor", "Por autorizar creación", "Solicitando
   modificación"), los botones/modales, los mensajes de error de los servicios
   y las notificaciones (`events.js`, `valeCreacionService`, etc.). Búscalos con
   el texto actual, p. ej. `grep -rn "Pendiente Confirmación" src public`.
3. Los textos del **historial** del vale (`vale_historial.accion`) son frases ya
   guardadas: no se actualizan solas; las nuevas saldrán con el texto nuevo.
4. Actualiza este documento (columna "Etiqueta en pantalla" del §0.1).

### Si de verdad quieres renombrar el código y la base (capas 2 y 3)

Dónde aparece cada código (búscalo con `grep -rnw CODIGO src public database`):

- `database/seed.sql` (tablas `estados_vale` / `estados_taller`) y la base viva.
- `src/modules/vales/services/valeHelpers.js` (`ESTADOS`, `ESTADOS_TALLER`,
  `estadoVisibleAsesor`) y casi todos los `vale*Service.js` y
  `vale*Repository.js` (consultas con el literal, p. ej. `valeRepository`,
  `valeTallerRepository`, `tallerAdminRepository`).
- `atrasoWatcher.js`, `vigenciaWatcher.js`, `valeBuzonService.js` (contadores y
  filtros).
- Frontend: `config/estados.js`, `permisos.js`, `views/buzon.js` (condiciones
  como `v.estado === 'ESPERANDO_AUTORIZACION'`), `actions/*.js`,
  `forms/valeForm.js`.
- **CSS:** las píldoras usan la clase `estado-<CODIGO>` (`public/modules/vales/css/styles.css`,
  clase generada por `claseEstado()`): si cambias un código, cambia también su clase.
- **`vale_historial`:** guarda el código como texto (`estado_anterior`,
  `estado_nuevo`) y **el código lo lee**: `valeDetalleService` clasifica cada
  fila del historial por el par de estados, y las entradas del **original**
  ante una modificación (la solicitud y su aprobación) se distinguen por el texto
  de `accion`, porque su estado no cambia o pasa a `RECIBIDO`. Si renombras un
  código hay que hacer un `UPDATE vale_historial` por cada uno (en
  `estado_anterior` **y** `estado_nuevo`) en la misma migración, o el historial
  viejo dejará de clasificarse.
- Los estados se referencian por **nombre** y por **id** (`estados_vale.id`,
  FK en `vales.estado_id`): renombrar solo cambia el `nombre`; **no cambies
  los ids**.

Orden seguro: (1) migración SQL que renombra `estados_*.nombre` y actualiza
`vale_historial`; (2) cambio del código y del seed en el mismo despliegue;
(3) probar un vale de punta a punta (crear → autorizar → talleres → fusión →
confirmar, una modificación y un rechazo). No hay compatibilidad hacia atrás:
código y base deben cambiar juntos.

### Atención con los homónimos

- `APROBADO` (taller) está contenido en `APROBADO_DEPARTAMENTO` (general):
  un buscar-y-reemplazar de `APROBADO` rompe el segundo. Usa búsqueda por
  palabra completa (`grep -w`).
- `CONFIRMADO` (etiqueta visible al asesor) y `RECIBIDO` (estado real) son el
  **mismo momento**: si cambias el nombre de uno, decide si el otro debe
  cambiar igual para no volver a confundir.
- `CREADO` es a la vez el estado general y el nombre visible que el asesor ve
  también para `APROBADO_DEPARTAMENTO`; `MODIFICADO` se usa para dos cosas
  (estado real del `MOD-` y etiqueta del asesor). Si gerencia quiere nombres
  más claros, estos son los que más conviene separar.

## 10. Pipeline de estado (columna «Estado» de las tablas)

La columna «Estado» del Buzón y la tabla de Reportes muestra un
pipeline de 5 pasos numerados en vez de la píldora. El servidor lo calcula (`services/valePipeline.js`,
campo `pipeline` de cada fila) y el frontend lo dibuja (`js/components/pipeline.js`, `css/pipeline.css`).
No cambia ningún estado ni filtro: el desplegable de estado sigue usando los estados reales.

| Paso | Estado general | Estado por taller |
|---|---|---|
| 1 Autorización | `ESPERANDO_AUTORIZACION`, `SOLICITANDO_MODIFICACION`, `RECHAZADO` (paso en rojo con X) | — |
| 2 Asignación | `CREADO`, `MODIFICADO` | `VERIFICANDO_ADJUNTOS`, `ADJUNTOS_RECHAZADOS`, `ADJUNTOS_RESPONDIDOS`, `PENDIENTE_ASIGNACION` |
| 3 Producción | `CREADO`, `MODIFICADO` | `ASIGNADO`, `EN_PROCESO`, `EN_PAUSA` (ámbar) |
| 4 Revisión | `CREADO`, `MODIFICADO`, `APROBADO_DEPARTAMENTO` (fusión) | `EN_REVISION`, `APROBADO` |
| 5 Confirmación | `PENDIENTE_CONFIRMACION`, `RECIBIDO` (los cinco en verde) | — |

- Desde que el encargado **asigna** a un diseñador el vale ya figura en el paso 3 «En proceso» (aunque el diseñador todavía no haya iniciado): así lo ven asesor, supervisor, gerente y administrador, y los contadores «Por asignar»/«En proceso» de asesor y supervisor lo cuentan en «En proceso». Los estados reales del taller y los contadores del encargado y del diseñador no cambian.
- **Ventana de fechas y vales que esperan al taller.** El Buzón del Encargado/Asistente filtra por la fecha de entrega (el mes de hoy por defecto, más los vales anteriores aún abiertos), salvo los vales cuyo taller está en `VERIFICANDO_ADJUNTOS` o `ADJUNTOS_RESPONDIDOS`, que se ven siempre y cuentan en «Por asignar»: tienen plazo y el taller recibe la notificación al llegar (ver `selector_ventana_tiempo.md`).
- Con varios talleres se muestra el paso del taller más atrasado y «N de M talleres listos»; el tooltip lista el estado de cada uno. Encargados y diseñadores ven el paso de **su** taller.
- El atraso (≥ 1 día) tiñe de rojo el paso actual; al estar `RECIBIDO` muestra «Atraso final».
- Marcas bajo el pipeline: `Vence en N h` / `Vence en N min` (tiempo **laboral** restante, que se detiene fuera de horario; ámbar cuando queda el 25% del plazo o menos; lo calcula `valePipeline.js` con el calendario laboral a partir de `vigencia_hasta`). Mientras un taller tenga los adjuntos rechazados, el asesor, el supervisor, el administrador y el gerente ven además `Vence en N h` / `Vence en N min` del plazo de los adjuntos (el del taller que vence primero, mismo cálculo laboral), siempre en **rojo** y no para el encargado, asistente ni diseñador. Un vale `MOD-` ya no lleva marca «MOD»: su correlativo lo identifica.
- Si el vale tiene un taller en `ADJUNTOS_RECHAZADOS`, el paso 2 se dibuja en rojo con «Faltan adjuntos: <taller>» para asesor y supervisor (solo en pantalla, `pipelineConAdjuntos`).
- Un estado nuevo se agrega en `ETAPA_TALLER` o como un `case` de `calcularPipeline`; una etapa nueva del recorrido es un paso más en `PASOS`.
- Diseño: Figma, página «Pipeline de estado (Vales)» (archivo del prototipo de Incidencias).

## 11. Reportes de actividad (pestaña «Reportes» antigua: reemplazada)

La pestaña «Reportes» original (Actividad por período y Rendimiento, con `GET /api/vales/reportes` y `/reportes/pdf`) **se eliminó el 2026-11-20** (`documentacion/correcciones_69.md`): su lugar lo ocupa la pestaña «Reportes» descrita en §11.1 (antes «Reportes 2»). Sus ciclos anteriores (`correcciones_42.md`, `43`, `53`, `55`, `57` y `59`) quedan como historia.

Reglas que siguen vigentes y se conservan en la pestaña actual:

- **Filtros de tienda y de taller en cascada** (país, grupo, tienda; país, taller): se crean con `crearFiltroTiendas` y `crearFiltroTalleres` de `public/js/menuCascada.js` y se convierten en ids con `public/js/filtroCascada.js`; los usan los reportes de talleres de §11.1 y el Buzón. El de **tiendas** puede ser **múltiple** (`multiple: true`, casillas): lo usan el Buzón y los reportes de tiendas y de asesores (§11.1), y entrega ids sueltos («3,7,9») en vez de «pais:X» (ver `correcciones_73.md` y `correcciones_76.md`).
- **Rótulo del filtro** (encabezado del PDF y resumen), derivado del catálogo del servidor en `services/valeReportePeriodo.js` (`etiquetaTiendasFiltro`, `etiquetaTalleresFiltro`): «Tienda: <nombre>» con una sola; «País: <nombre>» o «Grupo: <Trofex Ruta 1/2>» cuando la selección es exactamente ese país o ese grupo; «Tiendas: N seleccionadas» en cualquier otro caso; para talleres, «Taller: <nombre>», «País: <nombre>» o «Talleres: N seleccionados».
- **Atraso:** hay un solo atraso, el del vale, para todos los roles; termina cuando la propuesta se envía al asesor (pasa a «Pendiente de confirmación»): con un taller, cuando su Encargado aprueba; con varios talleres, en la fusión final. Ya no termina cuando el asesor confirma (`correcciones_53.md`).
- El período filtra siempre por la **fecha de entrega** de los vales.

Todo lo demás de la pestaña antigua (acciones contadas, tiempos de producción y de revisión, Rendimiento, agrupar por rol, indicadores por rol y el PDF de Actividad) dejó de existir.

## 11.1 Reportes (pestaña «Reportes», antes «Reportes 2»)

Es la **única** pestaña de reportes de la barra lateral y se llama «Reportes» (los ids internos conservan el nombre `reportes2`, `rep2-*`). Se abre con el permiso `vales.ver_reportes`, que **solo abre la pestaña**: ningún endpoint lo exige. Es un contenedor de reportes con este flujo; **no se consulta nada hasta presionar «Generar»**:
1. Elegir el reporte en el combo («Selecciona un reporte» mientras no haya uno elegido).
2. Aparecen los filtros propios de ese reporte, que se piden al endpoint liviano `GET /api/vales/reportes/actividad-{tienda|taller|disenador|asesor}/opciones` (misma forma `{ alcance, filtros }`, 120 por minuto por usuario, sin recorrer vales; falla con «No se pudieron cargar los filtros» y «Reintentar»).
3. Elegir la ventana de tiempo (**Hoy · Día · Semana · Mes · Desde–Hasta**, `crearBarraPeriodo` con `prefijo: 'rp2'`).
4. «Generar» (antes «Actualizar») y, si hace falta, «Descargar PDF» (el del reporte elegido; se deshabilita si el reporte no define `pdf`).

Cambiar filtros o ventana después de generar **solo marca el resultado como viejo**: se atenúa, aparece «Cambiaste los filtros. Presiona «Generar» para actualizar el reporte.», «Generar» se resalta y el PDF queda deshabilitado hasta regenerar. Solo generan «Generar», «Reintentar», «Ver el mes completo» y el modal tienda → asesores. **Excepción:** en los reportes 5 y 6 los filtros secundarios se aplican al instante; ahí solo el período, el reporte y la meta exigen «Generar». Tras recargar, el reporte y los filtros guardados se restauran (al abrir la pestaña, una vez por usuario, y antes de que «Ver reporte de este día» fije su ventana; `utils/filtrosReportes2.js`, clave `vales:rep2Filtros:<id del usuario>`, así nadie hereda los filtros de otro en el mismo navegador; lo guardado que ya no existe se descarta con `filtro.recibir(opciones)`), pero **no se genera nada**. No se refresca con eventos en vivo: solo con «Generar». Un resultado tardío nunca pisa a uno más nuevo.

- **Catálogo:** `public/modules/vales/js/views/reportes2/catalogo.js` exporta `CATALOGO`, un arreglo de módulos de reporte con `id`, `etiqueta`, `permiso` y la API `{ ruta, montarFiltros, consulta, generar, render, esqueleto, pdf }` (ver `documentacion/reportes_2_guia.md` §4). Agregar un reporte es agregar una entrada; `pdf` devuelve `{ blob, nombre }`. **Permiso por reporte:** el combo lista solo los reportes cuyo `permiso` tiene la persona (si no tiene ninguno, la pestaña dice que aún no hay reportes disponibles); el servidor lo exige con `requirePermission`.
- **Textos:** `reportes2/textos.js`. **Estado:** `state.reporte2` (`ventana`, `reporteId`, `tiendaId`, `tallerId`, `disenadorIds`, `asesorIds`); el reporte elegido se recuerda en el navegador por usuario (`vales:rep2Reporte:<id>`) y se olvida si la persona ya no tiene su permiso. **Errores:** todo fallo de una petición de reporte responde `{ error, codigo, referencia, etapa }` (y `reintentarEnSegundos` en el 429) y el servidor registra una línea `[Reportes] ref=R-XXXXXX …` (`utils/reporteErrores.js`; los limitadores de `routes.js` también la registran); la pantalla muestra una tarjeta con la causa, «Referencia: R-… · Etapa: …» y «Reintentar» o «Restablecer filtros» según el caso, y el PDF avisa con un aviso emergente con la referencia. Códigos y qué hacer: `documentacion/reportes_errores.md`.
- **Reporte de actividad de tiendas** (`reportes2/actividadTienda.js`; permiso `vales.reporte_actividad_tienda`; `GET /api/vales/reportes/actividad-tienda`, `/opciones` y `/pdf`): agrupa siempre por tienda; su único filtro es la tienda, con el selector global de tienda en cascada (país, grupo y tienda; «Todas las tiendas», o «Todas mis tiendas» para quien supervisa). La consulta envía `tiendaId` (una tienda) o `tiendaIds` (lista, para un país o grupo); un valor mal formado o fuera de las tiendas visibles responde 400, y el PDF nombra la selección con el rótulo de §11. Reglas: cuenta **solo vales autorizados** (nunca los que esperan autorización); el período filtra por la **fecha de entrega**; la única excepción es la sección «Pendientes atrasados (anteriores al período)» (vales abiertos y vencidos con entrega anterior al período, también solo autorizados), la primera del «Desglose de Vales de Arte», que se muestra solo si hay alguno; «Recibido» significa que el vale ya llegó al asesor. Secciones del desglose: Pendientes atrasados (anteriores al período), Pendientes atrasados (período actual), Pendientes aún en plazo (sin columna de atraso) y Recibidos (plegada por defecto, con columna de atraso); las que no tienen vales se omiten. **Alcance:** quien tiene el permiso `vales.supervisar` ve únicamente las tiendas bajo su supervisión (una tienda ajena responde 400 y no se filtra en silencio); cualquier otro usuario con el permiso del reporte ve todas. **PDF:** vertical, sin columna de cliente y con una barra por tienda; archivo `reporte-actividad-tienda-<fecha>.pdf`.
- **Contadores del reporte de tienda:** cinco tarjetas en dos filas arriba, antes del «Desglose de Vales de Arte» (`contadores` en la respuesta; solo este reporte): Vales creados, Urgentes y Pendientes aún en plazo; Pendientes atrasados y Recibidos. **Pendientes aún en plazo:** vales del período abiertos y dentro del plazo (la sección del mismo nombre). **Pendientes atrasados:** «Anteriores» (entrega antes del período; no suman en Vales creados) y «Actuales» (atrasados del período), con su suma. **Vales creados:** vales autorizados con entrega en el período. **Urgentes:** porcentaje de los vales creados marcados como urgentes, con el detalle «N de M vales» (0.00 % si no hay). **Recibidos:** de los vales creados, los que ya llegaron al asesor, separados en «Recibidos con atraso» (llegaron después de la fecha de entrega) y «Recibidos a tiempo» (el mismo día o antes); el total es la suma. Los contadores respetan el filtro de tienda y el alcance por permiso, no dependen del límite de 5000 vales (con más, solo se omite el desglose) y el PDF los incluye en una franja de dos filas bajo el encabezado. Al descargar el PDF de este reporte un modal pregunta si se incluye el desglose de vales (sí: completo; no: solo cabecera, contadores y gráfica; cerrar el modal cancela). En la gráfica por tienda, presionar el nombre de una tienda sugiere, con un modal, ir al reporte de asesores de esa tienda. **Enfoque de barra local:** presionar una barra enfoca contadores y desglose **sin consultar**: `views/reportes2/enfoque.js` filtra el resultado ya generado y el servidor manda `contadores.porGrupo` (`{ "<id>": { todos, urgentes } }`, calculado por `services/valeReporteContadores.js`, única implementación de las reglas de conteo). Con más de 5000 vales en el período el desglose se omite (aviso «Demasiados vales para listarlos») y el enfoque solo cambia los contadores. El PDF con una barra enfocada sí consulta al servidor (`tiendaDesglose`, `asesorDesglose` y `soloUrgentes=1`). Bajo las tarjetas, con el filtro en más de una tienda (todas, un país o un grupo), va la gráfica «Vales creados por tienda» (barras de mayor a menor con cantidad y porcentaje; también en el PDF; `contadores.porTienda`). Los reportes de tiendas y de asesores hablan de vales creados, recibidos y pendientes aún en plazo; los de talleres y diseñadores usan las palabras del reporte 5: «Vales únicos», «Pendientes en tiempo», «Pendientes atrasados», «Entregados a tiempo», «Entregados atrasados», «% Efectividad» y «% Cumplimiento». Su ayuda está en «Cómo funciona este reporte». Detalle en `documentacion/correcciones_65.md` y `correcciones_66.md`; referencia de punta a punta en `documentacion/reporte_actividad_tienda.md`.
- **Reportes de actividad de talleres, diseñadores y asesores** (`reportes2/actividadEquipos.js`; permisos `vales.reporte_actividad_taller`, `vales.reporte_actividad_disenador` y `vales.reporte_actividad_asesor`; `GET /api/vales/reportes/actividad-taller`, `/actividad-disenador`, `/actividad-asesor`, cada una con su `/opciones` y su `/pdf`): misma vista, secciones, tablas, bloque de atrasados, PDF y estados que el de tienda (el render común vive en `reportes2/actividadReporte.js`, que el de tienda también usa); cambia la entidad por la que se agrupa (una barra por taller, diseñador o asesor) y el filtro. **Filtros:** talleres usa el selector global de taller en cascada (envía `tallerId` o `tallerIds`); diseñadores usan el selector de selección múltiple (envían `disenadorIds` como lista); asesores usan ese selector (`asesorIds`) y además el de tienda en cascada (`tiendaId` o `tiendaIds`), y llevan los mismos contadores que el de tiendas, la gráfica «Vales creados por asesor» (apilada: la cantidad de no urgentes y de urgentes dentro de cada tramo, el total en la punta y el porcentaje a la derecha) y el desglose agrupado por asesor (ver `documentacion/reporte_actividad_asesores.md`) y muestran «Evaluando a:» con una ficha por persona elegida. Sin selección dicen «Todos los talleres/diseñadores/asesores» (o «Todos mis …» si el alcance está acotado); una selección fuera del alcance responde 400. Mismas reglas que el de tienda: solo vales autorizados, período por fecha de entrega y la excepción «Pendientes atrasados (anteriores al período)». **«Entregado»:** en talleres y diseñadores, el Encargado del taller ya aprobó la propuesta (en revisión todavía no cuenta), como en el reporte de Actividad antiguo para Encargado y Diseñador; en asesores, el vale ya llegó al asesor y se llama «Recibido», como en el de tienda. **Alcance por permiso (no por rol):** `vales.gestionar_taller` ve solo sus talleres y los diseñadores de esos talleres; `vales.supervisar` ve solo a sus asesores (y a sí mismo como «(yo)») y los vales de su zona; cualquier otro usuario con el permiso del reporte ve todo. Con **ambos** permisos se unen los dos alcances (el reporte de Actividad antiguo, ya eliminado, daba prioridad al Supervisor; decisión abierta). El reporte de asesores responde 403 a quien solo tiene `vales.gestionar_taller`, porque no tiene asesores que mostrar. **PDF:** mismo formato que el de tienda, con una barra por grupo (queda deshabilitado hasta generar y mientras el resultado esté viejo); archivo `reporte-actividad-<taller|disenador|asesor>-<fecha>.pdf`. En los cuatro reportes de actividad las listas son compactas (menos relleno vertical, mismas dos líneas por vale) y el título comparte fila con el filtro; solo en escritorio. Los permisos se crean con la migración `reportes_actividad_equipos` (solo Administrador; el resto se asigna desde Administración Central).
- **Reportes 5 y 6 (gerencia)** (detalle en `documentacion/correcciones_88.md`): conviven con los reportes 1 a 4, que **se conservan** como históricos, solo para el Administrador (decisión del dueño). Sus rutas son `GET /api/vales/reportes/cumplimiento-talleres` y `/vendedores-tiendas`, cada una con `/opciones`. **No tienen PDF ni Excel** («Descargar PDF» queda deshabilitado).
  - **Comunes:** solo vales autorizados (los `MOD-` incluidos), por fecha de entrega; sin sección de atrasados anteriores. No se miden borradores, vales eliminados, rechazos del supervisor ni ventas con orden de venta. **Corte:** si el período ya terminó, el estado se reconstruye desde `vale_historial` al final de su último día («Datos al dd/mm/aaaa · Período cerrado»); si no, a hoy («Período en curso»). La fecha de entrega, la tienda, el asesor y la marca de urgente son los **actuales**, y un vale eliminado después del corte ya no aparece. Atraso en días de calendario. Porcentajes siempre con dos decimales (regla de los reportes 1 a 6, pantalla y PDF), «<0.01%» entre 0 y 0.01, «—» sin base; las diferencias contra la meta, también con dos decimales. Las metas se configuran con enteros.
  - **5. Talleres de Diseño y Cumplimiento** (`vales.reporte_cumplimiento_talleres`): la unidad es el vale en un taller, agrupado por taller y diseñador (el último asignado a la fecha del corte). **Entregado:** el Encargado aprobó en **todos** los talleres activos del vale (un vale compartido se entrega o se atrasa para todos a la vez). El atraso termina cuando el vale **llega al asesor** (la fusión, con varios talleres): aprobado a tiempo que llegó tarde, o que pasada su entrega no ha llegado, cuenta como atrasado. **Pendiente atrasado:** sin entregar y con entrega anterior al corte. **% Cumplimiento:** entregados a tiempo sobre entregados. **% Efectividad (tarjeta) / Progreso % (tabla):** entregados sobre asignados, con su propia meta y el mismo redondeo del cumplimiento (una meta no cumplida nunca se muestra como cumplida). **Rechazados al ingreso:** solo por taller. **Propuestas rechazadas:** solo los rechazos del asesor que el taller aceptó, a quien hizo esa propuesta; su porcentaje va sobre los vales que alguna vez entregaron propuesta. Un vale cuenta una vez por taller y por diseñador aunque se rechace varias veces. Los vales sin diseñador van al grupo «Sin asignar» (sus recibidos y rechazos al ingreso quedan en el taller). **Filtros** (al instante): taller, diseñador y «Mostrar personal con 0 vales»; el de diseñador no cambia los recibidos ni los rechazos al ingreso de los talleres que se muestran. **Alcance:** `vales.gestionar_taller` (salvo el Administrador) ve solo sus talleres a cargo; los demás, todos.
  - **6. Vendedores y Tiendas** (`vales.reporte_vendedores_tiendas`): la unidad es el vale, bajo su tienda y quien lo creó. **Recibidos a tiempo:** llegó al asesor en la fecha de entrega o antes; **con atraso** si llegó después, o si su fecha ya venció y no ha llegado; **pendientes aún en plazo** si no ha llegado y su fecha no ha vencido. **% a tiempo:** recibidos a tiempo sobre vencidos o recibidos; urgentes y modificaciones, sobre creados. **Filtros** (al instante): tienda, asesor y «Mostrar personal con 0 vales». **Alcance:** `vales.supervisar` ve todos los vales de las tiendas que cubre, con sus asesores debajo; los demás, todas.
  - **PDF de los reportes 5 y 6** (`GET /api/vales/reportes/cumplimiento-talleres/pdf` y `/vendedores-tiendas/pdf`; `reporteGerenciaPdfService.js`): carta apaisada, con el encabezado y el pie del machote de Vales de Arte («Vales de Arte · Página X de Y»; sin firmas ni texto de confidencialidad). Lleva las tarjetas de la pantalla, un «Diagnóstico ejecutivo» de tres frases armadas con las cifras, las gráficas y la tabla por taller y diseñador (5) o por tienda y asesor (6) con total general. No reimplementa reglas: el servidor pide los datos con el alcance del usuario y aplica los módulos puros `gerenciaFiltrado.js`, `gerenciaTalleres.js` y `gerenciaVendedores.js` (carga con `import()`; la carpeta `reportes2` lleva un `package.json` con `"type": "module"` para que funcione también en Node anterior a 22.7). Muestra los filtros que estén elegidos en pantalla al descargar.
  - **«Generar» y filtros al instante (reportes 5 y 6):** «Generar» trae una vez todo el período, ya acotado por el servidor al alcance de la persona (hechos por vale, sin datos de clientes). Taller o tienda, persona, «Mostrar personal con 0 vales» y «Limpiar filtros» recalculan en el navegador cifras, gráficas y niveles, sin consultar ni dejar viejo el resultado. La consulta solo lleva el período. La selección se sigue guardando por usuario; lo que ya no existe en lo generado se descarta.
  - **Gráficas según lo generado:** reporte 5 por taller; con un solo taller, por diseñador (con «Sin asignar»); con un solo diseñador, por semana. Reporte 6 (volumen) por tienda; con una sola tienda, por asesor (todos los de esa tienda, también con 0); con un solo asesor, por semana. Un alcance de un solo taller o tienda cuenta como elegido. Semanas de lunes a domingo por fecha de entrega («Sem dd/mm»), todas las del período. El rechazo al ingreso no se puede medir por diseñador: en esos niveles sigue por taller. Un vale con propuestas rechazadas de dos diseñadores del mismo taller cuenta una vez en las tarjetas y una por diseñador. Hay texto emergente por grupo, leyenda que oculta series, línea «Mostrando:» y «Limpiar filtros» (al instante; no toca el período).
  - **Meta de cumplimiento:** una sola para ambos (`parametros_sistema`, `vales.meta_cumplimiento`; 90 por defecto; entero de 1 a 100). Verde desde la meta, ámbar desde 70 y rojo por debajo. Se cambia con el botón «Configuración» (permiso `vales.configurar_reportes`, visible con el reporte 5 o 6 elegido), `GET` y `PUT /api/vales/reportes/configuracion`. Al guardar, lo ya generado queda marcado como viejo.
  - **Meta de efectividad:** solo del reporte 5 (`vales.meta_efectividad`; 90 por defecto, también si falta el parámetro; entero de 1 a 100; mismos colores). Se cambia en el mismo modal; `GET` y `PUT /api/vales/reportes/configuracion` llevan `metaCumplimiento` y `metaEfectividad` (el `PUT` valida cada una y guarda las enviadas). El reporte 5 devuelve `meta` y `metaEfectividad`. El reporte 6 usa solo la de cumplimiento.
- **Reemplazo de «Reportes» (hecho el 2026-11-20):** la pestaña «Reportes» antigua se eliminó y Reportes 2 ocupa su lugar con ese nombre. Las piezas compartidas del desglose pasaron a `views/reportes2/desglose.js`, el período y los rótulos de filtro a `services/valeReportePeriodo.js`, y se borraron las rutas `GET /api/vales/reportes` y `/reportes/pdf` con sus servicios (quedan ramas de rendimiento sin usar dentro de `valeReporteGruposService.armar` y `valeReportePdfService`, para una limpieza aparte). El permiso que abre la pestaña sigue siendo `vales.ver_reportes`; cada reporte del combo exige además su propio permiso.
- Detalle en `documentacion/correcciones_62.md` (pestaña), `documentacion/correcciones_63.md` (reporte de actividad de tienda), `documentacion/correcciones_64.md` (talleres, diseñadores y asesores) y `documentacion/correcciones_65.md` (contadores del reporte de tienda), `documentacion/correcciones_69.md` (pestaña única, flujo «Generar», enfoque local y errores). Cómo leer un error: `documentacion/reportes_errores.md`. Guía para retomar el trabajo (arquitectura, decisiones, aprendizajes y pendientes): `documentacion/reportes_2_guia.md`.

## 12. Información por día en el calendario del Buzón

El calendario desplegable de la barra del Buzón (el que filtra por día o mes) puede mostrar información de cada día según el rol y los permisos. Ya **no existe** la pestaña «Cupo de talleres».

- **Cupo de talleres (permiso `vales.ver_cupo`, que se asigna desde «Roles y Permisos»; es el único requisito para verlo):** el Supervisor (rol 3) y el Asesor (rol 2) lo reciben por migración (`cupo_talleres.sql` y `cupo_taller_al_asesor.sql`); cualquier otro rol lo ve solo si se le asigna. Para el Supervisor: cupo diario de los talleres que tienen `limite_diario`, de los talleres de Munditrofeos (los generales, sin tienda) y de los Diseño Local que atienden sus tiendas (`tallerRepository.listarIdsPorSupervisor`, por `taller_local_tiendas`; los generales no dependen de `taller_tiendas`, así que ve el cupo aunque su tienda no tenga talleres vinculados), con la misma regla del calendario de «Fecha de entrega»: verde con menos del 60 %, amarillo de 60 % a 89 %, naranja desde el 90 % y rojo si algún taller está lleno. Cada día lleva una barra por taller y un «+N» con los vales de su equipo que esperan autorización (no cuentan para el semáforo). El Asesor ve los talleres que puede elegir (los generales y los Diseño Local que atienden su tienda) y el «+N» de sus propios vales. Otro rol con el permiso que cree vales (`vales.crear`) ve lo mismo que el Asesor, con la tienda de su fila en `asesores` (sin tienda, solo los generales); un rol con el permiso que no cree vales ve todos los talleres con límite.
- **Diseñador:** número de sus vales (los que tiene asignados) con entrega ese día. **Encargado/Asistente de taller:** número de vales de su taller con entrega ese día. Los días más cargados del mes se marcan con más intensidad.
- **Pie del calendario:** detalle del día enfocado o elegido (`<taller> <programados>/<límite> · <libres> libres`, o `5 vales con entrega este día`). Al elegir un día, el pie ofrece **«Ver vales de este día»** (filtra el Buzón) y **«Ver reporte de este día»** (abre Reportes con período «Día» en esa fecha de entrega; solo con `vales.ver_reportes`). Quien no tiene `vales.ver_cupo` ni es Diseñador, Encargado o Asistente (p. ej. Gerente y Administrador sin el permiso) no ve información y un clic filtra y cierra como siempre.
- **Otro rol con `vales.crear`** (Gerente, Diseñador, Encargado…) **que tiene fila en `asesores`:** crea vales como el Asesor. Sus talleres elegibles (selector, `capacidad-entrega` y `fechas-entrega`) son los generales y los Diseño Local que atienden **su** tienda (la de `asesores`); sin fila en `asesores` (o sin tienda) solo recibe los talleres generales, ningún Diseño Local, igual que el Asesor sin tienda. Ver el cupo en el calendario del Buzón ya no depende de esto: requiere `vales.ver_cupo`. El Administrador no cambia.
- **API:** `GET /api/vales/calendario-buzon?anio=&mes=` (`vales.ver`) devuelve `{ tipo: 'cupo' | 'conteo' | null, ... }` según el rol; reutiliza `capacidadEntregaService.obtenerCupoMes` y `capacidadRepository.contarPorDia`.
- Migraciones: `cupo_talleres.sql` (permiso `vales.ver_cupo` y asignación al Supervisor) y `cupo_taller_al_asesor.sql` (se lo da al Asesor, para que el cupo dependa solo del permiso). Los usuarios deben cerrar sesión e iniciar de nuevo para refrescar el token.

**Visor emergente.** «Ver vale» y «Ver propuesta» (Buzón, modal del Supervisor y Reportes) abren una ventana emergente (`components/visorDocumento.js`) con pestañas «Vale de arte» / «Propuesta», en lugar de una pestaña nueva; incluye «Abrir en pestaña» y «Descargar» como respaldo. En el Supervisor, cerrar el visor abierto desde «Ver vale» (X, Escape o fondo) vuelve al modal «Ver vale de arte», igual que «Ver info». Si el vale está en `ESPERANDO_AUTORIZACION` y el usuario puede autorizar la creación (`vales.supervisar`), el pie del visor muestra además **«Rechazar»** y **«Autorizar»**, para decidir sin salir de la visualización: «Autorizar» pide la misma confirmación que el modal de autorizar y «Rechazar» abre el mismo modal de justificación; el servidor exige el mismo «visto», que el visor registra al abrirse. Si el servidor rechaza la acción (por ejemplo, fecha de entrega vencida) sale el aviso y el visor sigue abierto. La acción de fila «Autorizar creación» del Buzón sigue disponible.

## 13. Propuesta con nota y enlaces

Al entregar su propuesta, el Diseñador (y el Encargado/Asistente al adjuntar la fusión de un vale de varios talleres) puede agregar, además del PDF (hasta 5 MB), hasta **5 enlaces** a documentos de otras plataformas (solo `https`) y una **nota** de hasta 500 caracteres.

- **Qué cuenta como propuesta:** al **entregar** el Diseñador y al **fusionar** el Encargado/Asistente deben adjuntar siempre el PDF; los enlaces y la nota son complementos opcionales (sin PDF da error). Una propuesta con solo enlaces (datos anteriores) se puede aprobar y autoaprobar igual que con archivo.
- **Dónde se guarda:** `vale_propuestas.nota`, `vales.propuesta_general_nota` (nota de la fusión) y la tabla `vale_propuesta_enlaces` (con `propuesta_id` NULL son los enlaces de la fusión). Migración `propuesta_nota_enlaces.sql`.
- **Quién la ve:** todos los que ven la propuesta, en el visor emergente (pestaña «Propuesta»), en el modal «Revisar propuesta» del Encargado y en la fusión. Los enlaces abren en una pestaña nueva. El historial dice «entregó propuesta (archivo, 2 enlaces y nota)».
- **API:** `POST /:id/entregar` y `POST /:id/aprobar-general` reciben `nota` y `enlaces` (JSON) junto al archivo; `GET /:id/propuesta?tipo=taller|general|ultima&disenadorId=` devuelve la propuesta con su nota y enlaces. Con `tipo=general` devuelve la fusión (si tiene nota o enlaces propios, o si el vale tiene varios talleres) y, con un solo taller, la propuesta de ese taller completa (archivo, nota y enlaces): así el asesor, el supervisor, el Gerente y el Administrador ven lo que escribió el diseñador.

- **Arrastrados y orden del Buzón:** con un filtro de fecha (día, «Hoy», mes o rango), el **Buzón** de todos los roles (asistentes como su encargado) incluye, además de los del período, los vales que el usuario **viene arrastrando**: siguen pendientes en su buzón y su entrega es anterior al inicio del período, aunque su atraso esté congelado (p. ej. un «Por confirmar» del asesor). Los de entrega posterior al período no entran. Sin orden por columna, la lista es **una sola, sin títulos ni agrupación por estado** (los filtros de estado son las tarjetas de arriba), ordenada por **días de atraso de mayor a menor**; los que no tienen atraso van después, por fecha de entrega. **«Trabajo realizado» no muestra arrastrados.** Lo implementan `dentroDeVentana` (`incluirArrastrados`) en `valeHelpers.js` y `obtenerBuzon`. **Reportes** conserva su panel plegable de atrasados con entrega anterior al período. Detalle en `documentacion/correcciones_53.md` y `odd/tasks/buzon-atrasados-en-tabla.md`. **Trabajo realizado** de todos los roles también lleva una tarjeta **Atrasados** (vales entregados con atraso), combinable y que se recalcula con la tarjeta activa.
- **Orden por columna (Buzón y Trabajo realizado):** los encabezados Correlativo, Fecha Ingreso, Fecha Entrega y **Atraso** ordenan al pulsarlos (menor a mayor, luego mayor a menor, luego sin orden). Un orden por columna reemplaza el orden de negocio y corre en el servidor sobre todo el conjunto; el de Atraso usa los días de atraso del vale (los que no están atrasados valen 0).

- **Orden de Reportes:** contadores, atrasados antes del período, gráfica de barras dobles (Encargado: asignados vs entregados por diseñador; Supervisor: creados vs autorizados por asesor), atrasados en el período, no entregados y entregados. «Entregado» = el taller ya entregó su propuesta (Encargado/Diseñador) o el vale ya llegó al asesor (demás roles). Detalle en `documentacion/correcciones_53.md`. Los vales de cada sección se muestran en **una sola tabla** (la persona, taller o tienda es una columna, sin desplegables) y la pestaña tiene estados vacío (con «Ver el mes completo»), cargando (esqueleto) y error; detalle en `documentacion/correcciones_56.md`.

- **Firmas en los PDF de reportes:** el pie de la última página de todo PDF (Actividad y Rendimiento, cualquier rol) lleva dos líneas de firma, sin crear hoja extra (todas las páginas reservan ese hueco): a la izquierda quien lo imprimió (su nombre sale solo) y a la derecha «Jefe Inmediato».
- **Reporte de rendimiento:** el Encargado/Asistente, el Supervisor, el Administrador y el Gerente tienen, además de Actividad, un reporte de Rendimiento (contadores, gráfica y tabla comparativa por persona); se elige cuál descargar desde «Exportar PDF». El Administrador y el Gerente (solo lectura) ven en una sola pestaña los dos reportes completos con un selector «Ventas | Taller»: Ventas es el del Supervisor (todos los asesores activos; filtros de tienda, taller y asesores) y Taller es el del Encargado (contadores y todos los diseñadores; filtros de taller y diseñadores), con ceros para quien no tiene vales; Semana y Mes solo cerrados, con cifras al cierre. El PDF imprime el reporte a la vista (`enfoque=ventas|taller`). Detalle en `documentacion/correcciones_53.md` y `documentacion/correcciones_55.md`.

- **Atraso del taller:** el atraso que ven el Encargado de taller (y Asistente) y el Diseñador termina cuando el Encargado de SU taller APRUEBA la propuesta (`vale_talleres.atraso_congelado_en`; en revisión sigue corriendo); si la propuesta se desaprueba y el vale vuelve a ASIGNADO, el atraso se reanuda. Asesor, Supervisor, Gerente, Administrador y las demás vistas siguen con el atraso del vale. En el buzón del Encargado cada fila muestra también al asesor que creó el vale.

## 14. Propuestas compartidas entre talleres

En un vale con varios talleres, los talleres que comparten propuestas ven la última propuesta **aprobada** de los demás y reciben un aviso cuando otro termina. No bloquea nada: cada taller avanza por su cuenta.

- **Regla:** columna `talleres.comparte_propuestas` (0/1). Es simétrica: un taller ve a otro solo si **ambos** la tienen en 1 **y son del mismo grupo**: los talleres generales entre sí y los Diseño Local del mismo país (el de su tienda sede, como el calendario); nunca un general con un Local ni Locales de países distintos (un Local sin país no comparte con nadie). El grupo se calcula en SQL (`propuestaCompartidaRepository`, `grupoDe`) y se aplica en `hermanosDe`. Valores iniciales: Diseño, Diseño UV/3D y Protextil = 1; Diseño Local = 0 (todas sus tiendas); el Administrador los cambia en la pestaña «Propuestas compartidas» de Administración, nunca una migración. Se evalúa al leer, así que cambiar la columna afecta de inmediato a los vales en curso. Un taller «hermano» es otra fila **activa** (`vale_talleres.activo = 1`) del mismo vale; en un `MOD-` solo cuentan las filas del propio `MOD-`. Vale de un solo taller, o con solo talleres sin la marca: no hay sección ni signo.
- **Quién lo ve:** encargado, asistentes y diseñadores del taller (Asesor y Supervisor no). En el Buzón aparece la acción «Propuestas de otros talleres» (el backend manda `propuestasOtrosAplica` con la misma regla) que abre un visor con pestañas (el vale y la propuesta aprobada de cada taller hermano), de solo lectura.
- **Administrador y Gerente:** ven las propuestas ya **aprobadas de todos los talleres activos** del vale (una pestaña por taller y el PDF del vale), sin exigir `talleres.comparte_propuestas` y solo en vales con 2 o más talleres activos. Son de solo lectura: no hay «visto» (`visto` siempre verdadero, `propuestaOtroTallerNueva` falso, sin signo «?») y `POST .../visto` responde 403 sin escribir.
- **Qué se ve:** de cada taller hermano, el PDF de su última propuesta aprobada con su nota y enlaces. Si aún no la aprueba (o se desaprobó), «En trabajo» y sin archivo.
- **Cuándo avisa:** solo cuando el **encargado aprueba** (entregar y desaprobar no avisan). Recibe el aviso (`valeEvents.notificar`, tipo `PROPUESTA_COMPARTIDA`, queda en el centro de notificaciones) el encargado, los asistentes y el diseñador **asignado** de cada taller hermano, una sola vez por persona; no al actor ni a otros diseñadores.
- **Signo rojo «?» en el Buzón:** sobre el vale, con tooltip, mientras el usuario no haya abierto la propuesta nueva. El «visto» es por usuario (`vale_propuestas_otros_vistos`) y se guarda con el `propuesta_id`, por lo que una re-aprobación con otra propuesta vuelve a contar como nueva. Se marca con `POST /api/vales/:id/propuestas-otros/:tallerId/visto`; el detalle sale en `propuestasOtrosTalleres`.
- **Script de BD:** `database/migrations/comparte_propuestas.sql` (columna y tabla de «visto»).

**Límites conocidos**
- La restricción es solo de interfaz: `obtenerDetalle` y `GET /:id/propuesta` siguen devolviendo las propuestas de todos los talleres (decisión de producto: los datos no son sensibles). Las URL de Supabase son públicas.
- El «?» es retroactivo: un vale cuyo hermano aprobó antes de la función aparece como nuevo hasta que se abra. Se dejó así porque en producción hay un solo vale en proceso y nadie ha entregado propuesta.
- Al aprobar, el Administrador recibe dos avisos emergentes (conocido, sin cambio).
- El botón flotante de acción se superpone en celular: ya existía y no tiene relación.

## 15. Borradores de vales

`vales.crear` es el permiso único del asesor dueño: cubre crear, borradores, corregir, reenviar, responder adjuntos, confirmar, solicitar modificación y rechazar propuesta (solo sobre sus propios vales; el chequeo de dueño sigue en el servidor). `vales.dar_de_baja` sigue aparte. Quien puede crear vales (`vales.crear`) guarda el formulario a medias como borrador: no es un vale (sin correlativo y sin las validaciones de envío), es privado, vive 30 días desde su creación y se borra solo con sus archivos (bucket `SUPABASE_STORAGE_BUCKET_VALES_BORRADORES`). Al guardarlo se aplican los mismos topes de texto del vale (nombre, empresa y correo 100; teléfono 20; código de producto, material, técnica y acabado 40; descripción 600), los de cantidad y cotización, y la misma elegibilidad de talleres (existentes y activos; Diseño Local solo los que atienden la tienda del usuario y nunca mezclado con los generales), con los mismos mensajes; lo demás queda libre. Hay un tope por usuario (`max_borradores_por_usuario`, 15 por defecto, editable en «Horarios y feriados»). Para mandarlo a autorización se abre en el mismo modal y se pulsa «Crear Vale de Arte»: corre el `crearVale` normal con todas sus validaciones; sus adjuntos pasan al bucket normal con el nombre `{CORR}_...` y el borrador se marca enviado (`enviado_en`, oculto para el usuario) y se borra con sus archivos: Storage primero, la fila después; si Storage falla, el vigilante lo reintenta. Detalle en `documentacion/borradores.md`.

## 16. Retención de archivos

A los 30 días de `confirmado_en` se borran de Storage el PDF y los adjuntos del vale, y a los 60 las propuestas (individuales y general); en la BD quedan los datos y las URLs en NULL. Los plazos son editables por el Administrador (`dias_retencion_pdf_adjuntos`, `dias_retencion_propuestas` en `parametros_sistema`). Detalle, reglas y pasos de producción (script `retencion_archivos`): `documentacion/retencion_archivos.md`.

## 17. Venta por orden de venta (OV)

Un vale recibido puede registrarse como vendido con el número de su orden de venta. La venta **no es un estado** del vale (`vales.estado` no cambia) ni un paso del pipeline: vive en `vale_ventas` (script `vales_ventas`). No hay reportes de ventas todavía.

| Regla | Detalle |
|---|---|
| Quién registra | Solo el dueño (`vales.crear` y `vale.asesor_id`), con el vale `RECIBIDO`. Sin plazo; también vales recibidos antes de existir la función. Que un vale aparezca en «Trabajo realizado» no basta |
| Número | Entero de 1 a 12 dígitos, sin cero inicial. Se quitan espacios y caracteres invisibles. Se guarda como `BIGINT` y viaja como texto |
| Unicidad | Una OV está en un solo vale de toda la empresa mientras esté por confirmar o confirmada, y un vale tiene una sola venta activa. Lo garantizan los índices únicos `numero_activo` y `vale_activo`, también con registros simultáneos. El error nombra el correlativo que la usa |
| Por confirmar | El dueño puede corregirla o borrarla (borrar pide confirmación) |
| Quién decide | El supervisor del asesor (`vales.supervisar`, `obtenerSupervisoresDeAsesor`, incluida la supervisión especial); en sus vales, él mismo si se cubre. Doble confirmación, sin motivo. Administrador y Gerente solo leen |
| Número visto | Confirmar y rechazar envían el número que vio el supervisor: si cambió, 409 y no pasa nada. Gana el primero (candado por vale y escritura condicional); el segundo recibe 409 |
| Confirmada | «VENDIDO». No se anula |
| Rechazada o borrada | El vale queda como si nunca hubiera tenido OV y el número se libera |
| Modificación | Una venta nunca bloquea pedirla; el vale `MOD-` no hereda nada |
| Registro | `vale_venta_eventos` guarda cada registro, corrección, borrado, confirmación, rechazo y duplicado bloqueado (número, usuario, fecha en UTC-6). Los que se aplicaron anotan además una línea «Venta: …» en el historial, que talleres y diseñadores no ven |

**API** (`/api/vales`): `POST`, `PUT` y `DELETE /:id/venta` (`vales.crear`); `POST /:id/venta/confirmar` y `/rechazar` (`vales.supervisar`). Cuerpo: `{ numeroOv }` (texto). El 409 trae `codigo`: `OV_CAMBIO` (con `numeroActual`), `OV_RESUELTA`, `OV_RETIRADA`, `OV_DUPLICADA` u `OV_EXISTENTE`.

**Avisos** (campana; categoría «Ventas»):

| Tipo | Cuándo | A quién | Push |
|---|---|---|---|
| `VENTA_POR_CONFIRMAR` | Registro | Supervisores del asesor | Sí |
| `VENTA_CORREGIDA`, `VENTA_RETIRADA` | Corrección o borrado | Supervisores del asesor | No |
| `VENTA_CONFIRMADA`, `VENTA_RECHAZADA` | Decisión (el mensaje trae la OV) | Dueño | Sí |

El Administrador recibe todos; talleres y Gerente, ninguno. Los demás supervisores se refrescan en silencio.

### 17.1 En «Trabajo realizado»

| Regla | Detalle |
|---|---|
| Quién ve la venta | El dueño, el supervisor del asesor, el Administrador y el Gerente. Las filas de trabajo de un taller o diseñador no la traen; su vale propio sí |
| Columna Estado | «POR CONFIRMAR OV» o «VENDIDO», con «OV <número>» debajo, en lugar del pipeline. Sin venta no cambia nada |
| Orden | Las por confirmar van primero, la registrada hace más tiempo arriba. Ordenar por una columna reemplaza este orden. Orden y paginación en el servidor |
| Período | Las por confirmar se listan siempre, aunque su entrega quede fuera. El filtro de tiendas sí aplica, igual que la búsqueda y «Atrasados» |
| Con otra tarjeta activa | Manda esa tarjeta: no se agregan vales ajenos a ella |
| Tarjeta «POR CONFIRMAR OV» | Del supervisor: cuenta las por confirmar que ve y las filtra |
| Código | `services/valeVentaBuzon.js` y `valeVentaReglas.js` |

### 17.2 Pantalla

| Quién | Botones de la fila |
|---|---|
| Dueño, vale recibido sin venta | «Registrar OV» |
| Dueño, por confirmar | «Administrar OV» (tuerca): corregir o borrar en un solo modal |
| Dueño, vendido | Ninguno de venta |
| Supervisor, por confirmar | «Confirmar venta» y «Rechazar», con doble confirmación |

- El registro sugiere «Usar <cotización>» solo si la cotización es un entero válido como OV; nunca la prellena.
- Con el modal del supervisor abierto, si el asesor cambia la OV se muestran el número nuevo y el anterior; si otro supervisor la resuelve, «Esta OV ya fue resuelta». Llega por `vale_refrescar` (con `venta`) y, si no, por el 409 del servidor.
- Las filas por confirmar tienen fondo de advertencia. Mockup aprobado: https://www.figma.com/design/bn6CidWc35t40LccVjVlJo
- Código: `js/actions/venta.js`, `js/utils/ordenVenta.js` y `views/buzon.js`.
