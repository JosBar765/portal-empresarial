# Módulo Incidencias (`incidencias`) — especificación v3

> **Estado:** mockup v3 aprobado (Figma, página «Prototipo v3 · Guatemala (núcleo)»). Fases 1 a 5 hechas: migración, permisos, semillas, entrada en el catálogo, el backend del núcleo y el de la configuración, la interfaz de reportar, listas, detalle y acciones, y la pantalla de Configuración. QA de la fase 6 hecho (ver «QA y pendientes»).
> **Fuente de verdad:** este archivo. `analisis_modulo_incidencias.md` (v1) y `analisis_modulo_incidencias_v2.md` quedan solo como historial: eran más amplios (reemplazo de equipo, cotizaciones, dashboards por rol, hallazgos de Supervisiones, Centroamérica).
> **Rama:** `module/incidencias` (desde `dev`). Commits por tema, en español, sin atribución de IA.

## Idea

Cualquier usuario reporta un problema ligado a **una tienda** (y por ella, a un país). La incidencia cae a un **buzón compartido**; los **técnicos** la toman, dan avances y la llevan hasta que un **verificador** aprueba que quedó resuelta. Todo se configura desde el propio módulo (nada de nombres, roles ni listas en el código) y debe funcionar bien en teléfono.

- **v1 solo Guatemala.** Centroamérica tiene un proceso aún por definir: cada país se **habilita desde el módulo**; apagado, quien reporta ve «aún no disponible en tu país».
- **Los técnicos aún no son usuarios del sistema.** Se crean en Administración con el rol que corresponda; el módulo decide qué roles cumplen cada función.

## Entra y no entra en v1

| Entra | Queda para fases posteriores |
|---|---|
| Reportar con fotos, buzón, tomar, avances, espera, enviar a verificación, verificar o pedir corrección (rondas), reasignar, devolver al buzón, descartar, historial único, avisos (campana y tiempo real), listados por rol, configuración completa, versión móvil | Reemplazo de equipo y cotizaciones · dashboard de gerencia · hallazgos desde Supervisiones · inventario de activos individual (se enlazará con Inventario de Maquinaria) · correo o WhatsApp · mantenimiento preventivo · Centroamérica · rutas y procesos externos de las tiendas (incluido el «contacto en el lugar») |

## Reglas

- **Ubicación.** Tienda activa de un país habilitado; por defecto la suya (`asesores.tienda_id` o la primera de `supervisor_tiendas`). Zona (general o por tienda), categoría (define la especialidad que atiende), tipo de activo (opcional, por categoría) y texto libre.
- **Reporte.** Foto obligatoria (de 1 a 5; JPG, PNG o WebP), título (≤120), descripción, impacto en 4 niveles. **La prioridad la calcula el servidor** con la tabla impacto → prioridad editable; el cliente solo manda el impacto. Aviso de posible duplicado (misma tienda y zona o tipo con incidencia abierta). Límite diario de reportes por usuario.
- **Estados** (en palabras completas): `en_buzon` → `en_gestion` → `en_proceso` ⇄ `en_espera` → `en_verificacion` → `cerrada`; `correccion_pedida` (vuelve al técnico y cuenta una revisión); `descartada`. Tomar es atómico: quien la toma primero queda como responsable.
- **Avances.** Texto, hasta 3 fotos y evolución (mejoró · sin cambios · empeoró), con fecha y hora. Enviar a verificación exige describir lo hecho y una foto de evidencia.
- **Verificación.** La hace el **verificador de esa tienda** (o del país, si la tienda no tiene uno propio). Los verificadores de una tienda salen de dos fuentes que se suman: los puestos a mano (pestaña Verificadores) y los **supervisores de un equipo** con «Sus supervisores verifican las tiendas de sus miembros» encendido (equipo y supervisor activos, y el rol del supervisor con `incidencias.ver` y `.verificar`; las tiendas son las de los miembros activos que tienen tienda). No se copian filas: cambiar el equipo cambia al instante quién verifica. Puede verificarla incluso quien la atendió, si es el verificador de la tienda: el historial lo deja anotado («La revisó quien la atendió»). Pedir corrección exige comentario y abre una ronda nueva.
- **Pasar a otra persona (reasignación en cadena).** Una incidencia puede pasar de mano en mano hasta llegar a quien corresponde (asesor → supervisor → gerencia → técnico). Pueden pasarla: **quien la tiene ahora**, **quien la reportó mientras nadie la haya tomado** y quien tenga `incidencias.asignar` y esté a cargo de la tienda; siempre con motivo. Se puede pasar a un **técnico activo que cubre la tienda** (queda «En proceso», como antes) o a cualquier persona activa de un **rol destino** (Configuración › Destinos; queda **«En gestión»** a su nombre). Quien la pasó conserva la lectura hasta que se cierre. Cada pase avisa a quien la recibe, a quien la tenía y a quien reportó.
- **Quien solo reporta pasa solo a sus supervisores.** Si su rol no tiene `asignar`, `resolver` ni `verificar` (asesores, diseñadores, asistentes), la regla anterior se acota: ve y puede elegir **únicamente a sus supervisores**, el comentario es opcional y la incidencia queda «En gestión». El orden es: supervisores de sus **equipos** activos → sus supervisores propios (`asesor_supervisores`) → supervisores de su tienda (`supervisor_tiendas`) → verificadores de la tienda de la incidencia (si la tienda y su país no tienen ninguno, cualquiera con `incidencias.verificar` y `.ver`, para que nunca quede sin salida). El servidor rechaza cualquier otro destino (400). Los roles destino no aplican a este caso. Como supervisor solo se ofrece a quien hoy tiene `incidencias.ver` y `.asignar`; si ninguno lo tiene, sigue el respaldo.
- **Quien atiende o asigna y está en un equipo** ve arriba «Tus supervisores» y puede pasársela aunque su rol no sea destino; los demás destinos no cambian.
- **«En gestión».** La tiene una persona que decide qué hacer: puede **«Atenderla yo»** (pasa a «En proceso» a su nombre; exige `incidencias.resolver`), pasarla a otra persona, devolverla al buzón, comentar, cambiar la prioridad o descartar (con el permiso que cada acción ya pide). Los técnicos no la ven en su buzón mientras esté «En gestión». Así quien no tiene técnicos propios (p. ej. un supervisor que contrata a un proveedor) puede registrar todo el proceso.
- **Quién la resolvió.** En los avances y al enviar a verificación se puede anotar, de forma opcional, quién lo hizo si fue una persona o empresa externa (nombre y contacto). Se guarda en el historial; el responsable sigue siendo quien registra el proceso.
- **Devolver y descartar.** Quien la tiene (técnico o gestor) puede devolverla al buzón con motivo; descartar exige `incidencias.asignar` dentro de su alcance, siempre con motivo.
- **Historial inmutable** (`incidencia_eventos`): apertura, entrada al buzón, toma, avances, espera, reanudación, verificación, correcciones, reasignaciones, descarte y cierre.
- **Quién puede atender (tomar, trabajar, asignarse).** Basta el permiso `incidencias.resolver` del rol: quien lo tiene y **no está registrado** en Configuración › Técnicos atiende **todas las tiendas** (así un administrador no necesita darse de alta). Registrarlo en Técnicos sirve para **limitarlo** a ciertas tiendas y especialidades y para que le lleguen los avisos del buzón; un técnico **registrado pero desactivado** no atiende nada. Quien tiene `incidencias.asignar` y `incidencias.resolver` y no está registrado puede asignársela a sí mismo desde «Reasignar» (aparece como «(tú)»). Cambiar el estado (avance, espera, reanudar, enviar a verificación, devolver) sigue siendo solo del responsable de la incidencia.
- **Quién ve qué.** Reportante: lo que reportó. Técnico: el buzón de las tiendas que cubre y lo suyo. Verificador o asignador: las de sus tiendas. `ver_todas`: todo, en solo lectura. Fuera de alcance responde **404**. Todo se valida en el backend.
- **Avisos** (campana del portal y refresco en vivo): incidencia nueva → técnicos con cobertura (P1 como alerta); tomada, avance, espera y cierre → quien reportó; a verificación → verificadores; corrección solicitada → técnico; reasignada → técnico nuevo y anterior; descartada → quien reportó. En una reasignación, quien reportó recibe un tipo propio (`incidencia_cambio_tecnico`, categoría «Avance»): «Buzón y asignación» es solo de quien resuelve y no podría activar su push.

## Configuración (pantalla del módulo, permiso `incidencias.configurar`)

| Pestaña | Qué se edita |
|---|---|
| Países | Interruptor por país |
| Catálogos | Categorías (con especialidad), zonas, tipos de activo, especialidades (con sus categorías y técnicos; se agregan y quitan ahí, y quien no era técnico queda registrado para todas las tiendas), motivos de espera |
| Prioridades | Nombre, color y orden de P1 a P4; tabla impacto → prioridad; subir un nivel por reincidencia |
| Técnicos | Usuarios que son técnicos, sus especialidades y las tiendas que cubren |
| Verificadores | Quién verifica cada tienda y de dónde sale (a mano o por equipo) y los de país; alerta de tiendas sin verificador |
| Destinos | Roles cuyas personas pueden recibir una incidencia que alguien les pasa (interruptor por rol); migración `65` los siembra con Asesor, Supervisor, Gerente y los roles con permisos de Incidencias |
| Equipos | Equipos con sus miembros y supervisores (una persona puede estar en varios); solo puede supervisar quien tiene `incidencias.ver` y `.asignar`; los equipos se ordenan, se apagan o se eliminan (con confirmación; las incidencias no cambian); interruptor para que sus supervisores verifiquen las tiendas de sus miembros; aviso «N personas no tienen supervisor» con la lista, descarga CSV y asignación directa |
| Roles y permisos | Qué rol puede reportar, atender, verificar, asignar, ver todo o configurar (escribe `rol_permisos` de `incidencias.*`) |
| Parámetros | Máximo de fotos, límite diario, ventana de duplicados, días sin avance para resaltar |

## Permisos

`incidencias.ver` · `.reportar` · `.resolver` (técnico) · `.verificar` · `.asignar` · `.ver_todas` · `.configurar`. La migración del núcleo los asigna solo al Administrador y la de equipos a supervisores, encargados de taller, gerencia y técnicos. **Por ahora solo esos roles entran al módulo** (decisión del dueño): asesores, diseñadores, asistentes y diseño local no lo ven. El acceso se da o se quita desde la pestaña «Roles y permisos» o desde Roles; para quitarlo hay que desmarcar todas las casillas del rol, porque con cualquiera marcada «Ver» se vuelve a poner solo.

## Personal inicial

La migración `incidencias_personal_inicial` crea los usuarios que faltaban (sin contraseña utilizable: la asigna el administrador en Administración › Usuarios), los técnicos con sus especialidades, y los equipos con miembros y supervisores (los de asesores nacen verificando sus tiendas). Corrige dos correos mal escritos (`ventas13@` y `escalon@` quedan en `@grupopremia.com`) y deja el rol «Técnico» con ver, reportar y atender. Las personas se buscan por correo; a quien no exista en la base se le omite sin error. El detalle y las decisiones del dueño están en `documentacion/plan_personal_y_equipos.md`.

## Datos

Migración aditiva e idempotente `incidencias_nucleo` (número 44, después de los scripts de Proyectos). Configuración: `incidencia_paises`, `incidencia_especialidades`, `incidencia_categorias`, `incidencia_zonas`, `incidencia_tipos_activo`, `incidencia_prioridades`, `incidencia_reglas_prioridad`, `incidencia_motivos_espera`, `incidencia_tecnicos` (+ especialidades y tiendas), `incidencia_verificadores`, `incidencia_equipos` (+ miembros y supervisores). Núcleo: `incidencias`, `incidencia_fotos` (solo la URL de Storage, nunca la imagen en MySQL) e `incidencia_eventos`. Parámetros en `parametros_sistema` con prefijo `incidencias.`.

## API del núcleo (`/api/incidencias`, fase 2)

Todas piden `incidencias.ver` y, además, el permiso de cada ruta; el servicio vuelve a comprobar la relación de la persona con la incidencia (suya, de su buzón o de sus tiendas). Fuera de alcance responde **404**.

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /formulario` | reporta | Tiendas de los países habilitados, zonas, categorías, tipos de activo, impactos con su prioridad, límites y la tienda propia (o el aviso si su país está apagado) |
| `GET /similares` | reporta | Reportes parecidos y recientes de la misma tienda, mientras se escribe |
| `POST /` | reporta | Reporta con fotos (multipart, campo `fotos`) y `idempotencyKey`; calcula la prioridad y avisa a los técnicos |
| `GET /` · `GET /resumen` | según la lista | Listas (`vista` = reportadas, buzon, tecnico, verificar, tiendas, todas; filtros `estado`, `prioridadId`, `tiendaId`, `q`) y números de pestañas y tarjetas |
| `GET /:id` | quien la ve | Detalle: datos, fotos, historial (sin lo interno para quien solo reportó), acciones permitidas y opciones |
| `POST /:id/tomar` · `avances` · `espera` · `reanudar` · `verificacion` · `devolver` | resuelve | Ciclo del técnico (tomar es atómico; avance y verificación llevan fotos e `idempotencyKey`) |
| `POST /:id/aprobar` · `correccion` | verifica | Cerrar o pedir corrección (quien trabajó en la incidencia nunca la verifica) |
| `POST /:id/reasignar` · `descartar` · `PUT /:id/prioridad` | asigna | Pasar a otro técnico o al buzón, descartar, cambiar la prioridad; siempre con motivo |
| `POST /:id/comentarios` | quien la ve | Comentario (el técnico puede dejarlo interno) |

Verificación: `node --require ./scripts/security/stub-storage.js scripts/incidencias/verificar-flujo.js` sobre una base desechable (151 comprobaciones; pasa en MySQL 8.4 y MariaDB 11.8).

## API de la configuración (`/api/incidencias/configuracion`, fase 3)

Todo exige `incidencias.configurar`. Los catálogos no se borran (los equipos sí se pueden eliminar, con historial): lo que ya no sirve se **apaga** (`activo = 0`) para no perder el historial de las incidencias que lo usaron. Cada cambio queda en `incidencia_config_historial` (quién, qué, antes y después).

| Ruta | Qué hace |
|---|---|
| `GET /estado` · `GET /historial` | Avisos de arriba (tiendas sin verificador, técnicos activos, roles que configuran) y el historial de cambios |
| `GET /paises` · `PUT /paises/:id` | Encender o apagar un país y su aviso («Todavía no está disponible en tu país»); el formulario lo refleja al momento |
| `GET/POST /catalogos/:catalogo` · `PUT /catalogos/:catalogo/:id` | `especialidades`, `categorias` (con su especialidad), `zonas` (generales o de una tienda), `tipos-activo` (por categoría) y `motivos-espera`; el nombre no se repite dentro de su ámbito |
| `GET/POST /prioridades` · `PUT /prioridades/:id` · `PUT /prioridades/reglas` | Prioridades (código, nombre, color y orden; 1 es la más urgente) y qué prioridad corresponde a cada uno de los cuatro impactos; no se apaga una prioridad que use una regla |
| `GET/PUT /parametros` | Los seis parámetros con su valor, su valor por defecto y sus límites (fotos, reportes por día, reportes repetidos, días sin avance, subir de prioridad) |
| `GET /tecnicos` · `GET /tecnicos/candidatos` · `POST /tecnicos` · `PUT /tecnicos/:usuarioId` | Quién es técnico (usuarios que ya existen), sus especialidades y las tiendas que cubre; no se desactiva a quien tenga incidencias abiertas; avisa si su rol no tiene el permiso de atender |
| `GET/POST /verificadores` · `DELETE /verificadores/:id` | Verificadores por tienda o por país, con quién verifica de verdad cada tienda y cuántas quedan sin verificador |
| `GET/POST /equipos` · `GET/PUT /equipos/:id` · `GET /equipos/sin-supervisor` · `GET /equipos/:id/:lista/candidatos` · `POST /equipos/:id/:lista` · `DELETE /equipos/:id/:lista/:usuarioId` | Equipos; `:lista` es `miembros` o `supervisores`; `PUT` acepta `verificaTiendas`. `DELETE /equipos/:id` y `POST /equipos/:id/mover` (`arriba`/`abajo`) eliminan y ordenan |
| `GET /especialidades/:id` · `GET /especialidades/:id/candidatos` · `POST /especialidades/:id/tecnicos` · `DELETE /especialidades/:id/tecnicos/:usuarioId` | Categorías y técnicos de una especialidad |
| `GET /roles` · `PUT /roles/:rolId` | Qué rol tiene cada permiso `incidencias.*`; guarda con el servicio de Administración (herencia entre roles y aviso en vivo), conserva los permisos de otros módulos, agrega «Ver» solo y no deja al módulo sin un rol que pueda configurarlo |

Verificación: `node scripts/incidencias/verificar-configuracion.js` sobre una base desechable (101 comprobaciones; pasa en MySQL 8.4 y MariaDB 11.8).

Equipos y «Pasar a…»: `scripts/incidencias/verificar-equipos.js` (49 comprobaciones) y `verificar-caja-negra-cadena.js` (100), por HTTP, sobre una base desechable y en ambos motores. `verificar-auditoria.js` (110 comprobaciones, base recién migrada) audita que cada cambio de configuración tenga efecto sin programar: dominios de correo, alta completa desde pantallas, verificación por equipo, pases, permisos por rol y entradas hostiles. Las migraciones `incidencias_equipos` e `incidencias_personal_inicial` siembran personal: `verificar-flujo.js` y la caja negra se corren sobre una base sin esos equipos, técnicos, verificadores, permisos ni roles destino; `verificar-equipos.js` y `verificar-configuracion.js`, sobre la base recién migrada.

## Interfaz (`public/modules/incidencias/`, fase 4)

Vanilla JS en módulos ES, sin handlers en línea (CSP), con las rutas por `#`: `#/mis`, `#/reportar`, `#/enviada/:id`, `#/incidencia/:id` y `#/verificar`.

- **Reportar:** foto con la cámara del teléfono o la galería (se reduce en el aparato antes de subirla), tienda y zona, categoría y activo, aviso de reportes parecidos, impacto y el resumen «Cómo se atenderá». Un reintento nunca duplica (clave de operación por formulario).
- **Mis incidencias:** las pestañas salen de lo que cada persona puede hacer: Buzón, Mías, En espera y Cerradas (técnico), De mis tiendas (verificador o asignador), Todas (consulta total) y Reportadas por mí. Tarjetas con números, filtros y búsqueda; tabla en pantalla ancha y tarjetas bajo 640 px. «Tomar» se hace desde el propio buzón.
- **Detalle:** resumen e historial, «Cómo va», detalles, prioridad, comentarios y las acciones que el servidor permite (cada una en una hoja modal accesible: foco atrapado, Escape, errores por campo).
- **En vivo:** un aviso de la campana abre la incidencia que nombra y las pantallas abiertas se actualizan solas.
- **Elegir tienda:** un botón abre una hoja con buscador y las tiendas agrupadas por país y ruta o área («Trofex Ruta 1», «Munditrofeos»…), con la tienda propia primero; en el celular sube desde abajo y casi llena la pantalla. En Configuración, los selectores de zonas, verificadores y cobertura usan los mismos grupos.
- **Fotos:** al tocar una foto se abre el **visor** en la misma pestaña (ventana centrada en la computadora; pantalla completa en el celular). Pasa entre fotos con flechas, teclado o deslizando; acerca con la rueda, doble clic/toque o pellizco; se cierra con ×, Esc, el fondo, deslizando hacia abajo o con el botón «atrás» del teléfono. Cada foto lleva su etiqueta (de qué es, quién la subió y cuándo). Se usa en el detalle y el historial, en «Revisar cierre» (antes y después en una sola secuencia), en las miniaturas antes de enviar y en «Enviada». «Descargar» intenta bajar el archivo y, si el almacenamiento no lo permite, abre el original (a confirmar con Supabase real).
- **Celular:** el botón principal queda fijo abajo, objetivos táctiles de 44 px, lo importante primero y `prefers-reduced-motion` respetado.

### Configuración (`#/configuracion/:pestana`, fase 5)

Solo con `incidencias.configurar`. Nueve pestañas sobre `/api/incidencias/configuracion/*`: Países (interruptor y aviso), Catálogos (categorías, zonas, tipos de activo, especialidades y motivos de espera; nada se borra, se apaga), Prioridades (nombre, color, orden y la tabla impacto → prioridad), Técnicos (alta con buscador de personas, especialidades y cobertura), Verificadores (de dónde sale cada uno: a mano o por equipo; resalta tiendas sin verificador), Destinos (roles que pueden recibir un pase), Equipos (miembros, supervisores, verificación, orden y eliminación), Roles y permisos (matriz rol × permiso; un rol a la vez; no deja a nadie sin poder configurar) y Parámetros (se dibuja desde el registro del servidor). Arriba, avisos con enlace a la pestaña que los arregla; «Historial de cambios» abre quién cambió qué. En el celular las tablas se vuelven tarjetas y un selector reemplaza las pestañas; cambios sin guardar piden confirmación al salir de la pestaña.

**Medidas y distribución (mockup v8).** Título de página 22, secciones 17, texto 14, tablas y botones 13, etiquetas 12; controles de 32–36 px en escritorio y 44 px o más en celular. En escritorio (desde 901 × 560; Reportar desde 1101 de ancho) la página queda quieta (`body.inc-fija`) y solo se desliza la lista, la tabla o el formulario. Configuración muestra una sola alerta de una línea; en Equipos se buscan miembros y en el celular se pasa de la lista al equipo (el selector de sección reemplaza las pestañas); Verificadores se filtra por «Sin verificador», «A mano» o «Por equipo» y se busca por tienda o persona; las listas se filtran además por tienda y prioridad (con `conOpciones=1` el servidor entrega en `opciones` solo las que hay en esa lista; el filtro aparece si hay entre qué elegir); «Pasar a…» filtra por «Tus supervisores», «Técnicos» u «Otros roles»; la explicación de cada permiso se despliega en «Qué permite cada permiso».

## QA y pendientes (fase 6)

**Hecho:** 108 comprobaciones del flujo y 90 de la configuración, en MySQL 8.4 y en MariaDB 11.8 (migraciones 44 a 46 incluidas). Seguridad: el cliente no puede fijar estado, técnico, dueño, prioridad ni ronda al reportar; identificadores raros (`abc`, `0`, `-1`, enormes, `1;DROP`, `1.5`) dan 400 o 404 y nunca 500; fuera de alcance siempre 404 (reasignar, prioridad, descartar, comentar, tomar, ver), sin revelar que existe. Política de contenido (CSP de Proyectos) probada con ambas ramas unidas: sin violaciones en reportar, listas, configuración, vista previa de fotos y avisos en vivo (el módulo no lleva estilos ni HTML en línea). Roles probados en pantalla (asesor, técnico, supervisor, gerente, administrador): el menú, las pestañas y las rutas respetan el permiso («No tienes permiso para esta pantalla»). Accesibilidad: botones y campos con nombre, un solo `h1` por pantalla, sin ids repetidos, áreas táctiles de 44 px.

**Al fusionar con Proyectos:** `src/app.js` y `src/core/permissions/modulesCatalog.js` chocan en las líneas donde cada módulo se registra; se resuelve conservando los dos (comprobado: el catálogo queda `vales, admin, prompts, incidencias, proyectos`). Las migraciones de Incidencias son 44 a 46.

**Pendiente (fuera de la v1):** cámara real en un teléfono; tablero del técnico; reemplazo de equipo y cotizaciones; panel de gerencia; hallazgos desde Supervisiones; Centroamérica; contraste medido con herramienta (se cuidó con los colores del sistema, pero no se midió).

## Fotos: bucket propio y regla de conservación

- Las fotos viven en **su propio bucket** (`SUPABASE_STORAGE_BUCKET_INCIDENCIAS`, obligatorio; público, 5 MB, JPG/PNG/WebP; distinto de un entorno a otro). En la base solo se guarda la URL.
- **Regla de conservación** (Configuración → Parámetros → «Conservar fotos (meses)», 12 por omisión, 0 = conservar siempre): pasado ese plazo desde que una incidencia se **cierra o se descarta**, se borran de Storage sus fotos del **reporte y de los avances**; las del **cierre se conservan**. La incidencia, su texto y su historial no se tocan: en lugar de la foto se ve «Foto eliminada por antigüedad» (`incidencia_fotos.purgada_en`, migración `incidencias_fotos_purga`).
- La aplica `retencionFotosWatcher` al arrancar y cada 6 horas, **solo en producción** (fuera de producción ni corre ni `eliminar` borra). Si Storage falla, la base queda intacta y el siguiente ciclo reintenta.
- Probada con `scripts/incidencias/verificar-retencion.js`.

## Implementación (patrón de Proyectos)

Controladores solo HTTP; servicios con las reglas; repositorios con todo el SQL. Se reutilizan los guards de permisos, `MODULOS`, `notificacionService`, `socketManager`, `subirYRegistrarArchivo` con `supabaseStorage`, `idempotencyKey`, `responderError` e `idObligatorio`. Frontend vanilla con los tokens de `public/css/global.css`, sin handlers en línea (CSP). Móvil: tarjetas bajo 640 px, objetivos táctiles de 44 px, cámara directa y reducción de la imagen antes de subir.

## Fases

0. Rama, esta documentación y mockup aprobado.
1. Migración, permisos, semillas y entrada en el catálogo.
2. Backend núcleo y scripts de verificación.
3. Backend de configuración.
4. Frontend: reportar, listados, detalle y acciones.
5. Frontend: configuración.
6. QA por rol (escritorio y 390 px), documentación final y fila en el mapa de docs de `CLAUDE.md`.

## Supuestos (el dueño puede cambiarlos)

1. El técnico puede devolver al buzón una incidencia propia.
2. Sin verificador por tienda ni por país, la incidencia queda visible para quien tenga `incidencias.verificar` (nunca el técnico que la trabajó) y Configuración muestra la alerta.
3. Gerente y Administrador ven todo en solo lectura.
4. Se puede elegir cualquier tienda activa de un país habilitado, incluida la sede central.
5. Los permisos solo se asignan al Administrador al migrar.
