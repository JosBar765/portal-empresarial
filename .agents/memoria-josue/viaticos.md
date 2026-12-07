# Memoria de Josué: Calculadora de Viáticos

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#143](#m143) 2026-10-30 · Arquitectura: ODD feature viaticos: ELIMINADA (2026-11-04)
- [#178](#m178) 2026-11-11 · Decisión: odd/viaticos-calculadora/tasks
- [#179](#m179) 2026-11-11 · Decisión: Viáticos: estado tras pushear module/viaticos (2026-11-17)
- [#180](#m180) 2026-11-12 · Decisión: Viáticos: bucket propio y nombres de archivo en Storage
- [#188](#m188) 2026-11-13 · Decisión: Viáticos: rama pusheada con dev integrado
- [#189](#m189) 2026-11-14 · Decisión: ODD supervisar-por-permiso: cerrado, mergeado en module/viaticos y pusheado
- [#191](#m191) 2026-11-14 · Descubrimiento: Viáticos: solicitar exige solo viaticos.ver; gestionar ve todas; personas con país
- [#192](#m192) 2026-11-14 · Decisión: ODD borradores-viaticos: implementado y probado (falta enviar desde borrador)
- [#194](#m194) 2026-11-16 · Decisión: ODD gastos-descripcion-solo-otros: plan de tareas
- [#195](#m195) 2026-11-16 · Descubrimiento: Viáticos: vencimiento tras rechazo verificado completo (2026-11-16)
- [#196](#m196) 2026-11-16 · Decisión: PDF solicitud de viáticos: ajustes finales aprobados (2026-11-16)
- [#199](#m199) 2026-11-17 · Error corregido: Portó el gesto atrás (historialCapas) de Viáticos a Vales
- [#200](#m200) 2026-11-17 · Decisión: ODD historial-viaticos: decisiones del dueño y diseño
- [#201](#m201) 2026-11-17 · Decisión: ODD reportes-viaticos: decisiones del dueño y supuestos
- [#203](#m203) 2026-11-17 · Error corregido: Arreglado CI de module/viaticos: comas perdidas al integrar dev
- [#207](#m207) 2026-11-18 · Configuración: Producción: despliegue de Viáticos, Incidencias y buckets (2026-11-18)
- [#225](#m225) 2026-11-20 · Patrón: Viáticos: viático de demostración «para liquidar» (VIA-GT-40) y cómo crear otro
- [#251](#m251) 2026-11-24 · Decisión: Viáticos: reglas de licencia de 7 países (migración 55) probadas por API
- [#252](#m252) 2026-11-24 · Arquitectura: ODD viaticos-tanque-lleno: ampliación con registro de pilotos
- [#253](#m253) 2026-11-24 · Arquitectura: ODD viaticos-licencias-por-pais: plan y decisiones
- [#280](#m280) 2026-11-25 · Decisión: PR #233: buscador destacado en Vales y Viáticos
- [#399](#m399) 2026-12-04 · Descubrimiento: Notificaciones: caja negra completa de las dos ramas (fix pasa, dev falla)

---

<a id="m143"></a>

## #143 ODD feature viaticos: ELIMINADA (2026-11-04)

*Arquitectura · 2026-10-30*

Módulo de viáticos ELIMINADO el 2026-11-04 por decisión del dueño, para empezar desde cero. Se borraron: la rama module/viaticos (nunca se subió), las 12 tablas y los datos del módulo en la BD local, el seguimiento odd/tasks/viaticos.md, la documentación del módulo, las notas de memoria y los contratos de casos de uso (CONTRATO_USE_CASES*.md de la carpeta rutasmundi-maynor). No usar esta observación como fuente de diseño ni de estado. Lo único que queda fuera del repositorio es el archivo de Figma del mockup, que está en la cuenta del dueño y yo no puedo borrar. Si el dueño pide retomar viáticos, no asumir nada de lo anterior: empezar por entender la aplicación origen rutasmundi-maynor (SPA estática en JS vanilla, no PHP) y pedir los requisitos de nuevo.

---

<a id="m178"></a>

## #178 odd/viaticos-calculadora/tasks

*Decisión · 2026-11-11*

**What**: Feature document of the módulo Calculadora de Viáticos (file: odd/tasks/viaticos-calculadora.md, branch module/viaticos, not pushed). Phases: F1 Figma mockups (owner approves) → F2 normalized DB → F3 backend → F4 frontend → F5 docs.
**Why**: Owner closed the functional analysis in conversation; decisions differ/extend analisis_modulo.md.
**Where**: .agents/modulos/viaticos/analisis_modulo.md, tabla_tramos.md, odd/tasks/viaticos-calculadora.md
**Decisions**: permisos viaticos.ver/gestionar/configurar control views; autorizar/liquidar only actions (need gestionar to see anything). Estados: esperando autorización, rechazada, autorizada, liquidada, vencida; pipeline >1 día 4 pasos, <=1 día 2 pasos. modificar/dar de baja only in esperando/rechazada/vencida. Everything per país (user has list of countries set in Configuración; gestión sees all countries). Moneda chosen per solicitud; meal prices per currency in Configuración (no exchange rate). User enters precio por galón and rendimiento; system computes gasolina cost. Licencia: one per person (supuesto). Correlativo provisional VIA-GT-000123. Tramos catalog = 14 test rows, owner completes in Configuración. DB must be normalized. Frontend mockups in Figma first, owner approves, then backend/DB.

---

<a id="m179"></a>

## #179 Viáticos: estado tras pushear module/viaticos (2026-11-17)

*Decisión · 2026-11-11*

**What**: module/viaticos pusheada a origin en 360c4b4 (2026-11-17, 18 commits desde 021e6a6), árbol limpio, sin PR a dev todavía (lo abre el dueño). Incluye: orden de tablas, modal de liquidación compacto, recibos firmados (migración 41, bucket SUPABASE_STORAGE_BUCKET_VIATICOS_RECIBOS), historial permanente (migración 42, permiso viaticos.ver_historial, tabla viaticos_movimientos sin FK), pestaña Reportes (migración 43, permiso viaticos.reportes, solo lo autorizado, PDF a color), gesto atrás en celular, selector de fecha por mes/año.
**Why**: pedidos del dueño; el dueño pidió documentar en Engram y pushear.
**Where**: odd/tasks/recibos-liquidacion.md, historial-viaticos.md, reportes-viaticos.md, vales-gesto-atras.md; migraciones 41, 42, 43.
**Learned**: pendientes: el dueño agrega la variable del bucket de recibos a .env/.env.example/staging/producción; las migraciones 41-43 las aplica el despliegue; asignar viaticos.ver_historial y viaticos.reportes a los roles desde Administración (solo el Administrador los recibe); T5 de historial y reportes sin cubrir formalmente; gesto atrás en Vales pendiente en rama propia desde dev. Las fechas del servidor llegan como texto en hora de Guatemala (dateStrings).

---

<a id="m180"></a>

## #180 Viáticos: bucket propio y nombres de archivo en Storage

*Decisión · 2026-11-12*

**What**: Viáticos guarda todo en su propio bucket (env SUPABASE_STORAGE_BUCKET_VIATICOS, storage.viaticos). Nombres como en Vales: PDF <CORR>_CREACION, _CORRECCION_PRE_AUTORIZACION_X, _AUTORIZACION; fotos _DEFECTO_CREACION_X/_CORRECCION_X; comprobantes _LIQUIDACION_<RUBRO>_X (reusa pdfCreacion/adjunto de nombreArchivo.js).
**Why**: Dueño pidió bucket aparte y regla de nombramiento por correlativo y etapa. Firmas del PDF: nombre sobre la línea; al autorizar se regenera con el nombre de quien autorizó (TENTATIVO, gerencia no ha definido el proceso).
**Where**: src/config/env.js, src/core/files/{supabaseStorage,nombreArchivo}.js, scripts/ci/arranque.js, src/modules/viaticos/services/{documentoService,archivosViaticoService}.js, contrato_api.md
**Learned**: .env.example y .env no se pueden editar por permisos del dueño: él agrega la variable (también en Hostinger antes del merge). Commit local en module/viaticos, sin push. F3.5 debe llamar regenerarPdf(id,{etapa:'AUTORIZACION'}).

---

<a id="m188"></a>

## #188 Viáticos: rama pusheada con dev integrado

*Decisión · 2026-11-13*

**What**: 2026-11-13 module/viaticos pusheada a origin en 790eab7, tras merge de origin/dev (19 commits de Vales/Admin, sin conflictos; dev llega hasta migración 36, viáticos usa 37). Sin PR abierto todavía.
**Pendientes**: decidir renumerar migración 37 (module/proyectos usa 37-43); SUPABASE_STORAGE_BUCKET_VIATICOS en .env.example y Hostinger; abrir PR a dev; probar en celular real (cámara, HEIC, peso de fotos tras imageOptimizer); probar Vales+viáticos juntos tras el merge (solo se verificó sintaxis); menores: país por defecto en Reglas de licencia, GET /solicitudes/0 da 404.
**Learned**: .engram/ lo crea `engram sync` (borrado, no trackeado); .atl/ es el skill-registry y está en .git/info/exclude (ignore local).

---

<a id="m189"></a>

## #189 ODD supervisar-por-permiso: cerrado, mergeado en module/viaticos y pusheado

*Decisión · 2026-11-14*

Archivo: odd/tasks/supervisar-por-permiso.md. Estado final (2026-11-14): 12/12 tareas hechas. La rama fix/supervisar-por-permiso se mergeó en module/viaticos y se borró (nunca se publicó). module/viaticos pusheada a origin (ee542f6, 790eab7..ee542f6); sin PR a dev todavía (lo abre el dueño).
What: la supervisión de tiendas, el alta/edición de usuario (fila supervisores y teléfono), la supervisión especial por asesor y el selector de roles deciden por el permiso vales.supervisar y no por rol_id=3. Rol nuevo para supervisores que solicitan viáticos = permisos del rol 3 + solo viaticos.ver (NO gestionar: ese muestra las solicitudes de todos); cada supervisor debe estar en Viáticos > Configuración > Personas (países).
Producción (lo corre el dueño): Q1 a Q4 ya corridas (solo rol 3 con el permiso; Q2 y Q3 vacías; Q4 ids 16,17,18,19 con supervisión especial 1,1,0,0). Falta: desplegar, crear el rol, Q5, UPDATE de uno solo, cierre de sesión, Q6/Q7/Q8 y solicitud real; luego los otros tres. Marcha atrás: UPDATE rol_id=3. Las consultas completas están en el plan.
Límites: si se quita vales.supervisar a un rol que no sea el 3, deja de comportarse como supervisor (la red de seguridad es del rol 3); no se probó una solicitud de viáticos enviada de punta a punta ni autorizada.
Learned: git add -A comitea archivos temporales que los scripts de prueba escriben en la raíz (pasó con t13_state.json): usar rutas absolutas del scratchpad para el estado de las pruebas y revisar git status antes de add.

---

<a id="m191"></a>

## #191 Viáticos: solicitar exige solo viaticos.ver; gestionar ve todas; personas con país

*Descubrimiento · 2026-11-14*

What: verificado en src/modules/viaticos/routes.js y en la prueba de navegador (2026-11-14). En Viáticos, SOLICITAR (crear, modificar, dar de baja, ver las propias, liquidar) exige solo viaticos.ver. viaticos.gestionar da la pestaña Gestiones = ver TODAS las solicitudes de todos. viaticos.autorizar = autorizar/rechazar (sin gestionar no se ve la lista). viaticos.configurar = pestaña Configuración.
Why: el dueño creía que solicitar = viaticos.gestionar; no es así. Un rol de supervisores que solo deba solicitar lleva viaticos.ver únicamente (como el rol Piloto); darles gestionar les expone todas las solicitudes.
Probado: rol de prueba = permisos del rol 3 + viaticos.ver: el dashboard muestra la tarjeta Calculadora de Viáticos; el módulo muestra solo la pestaña Solicitudes y el botón Nueva solicitud; el formulario se renderiza; POST de solicitud vacía da 400 (no 403); GET /gestiones y autorizar dan 403.
Learned: para solicitar, el usuario debe estar dado de alta como persona en Viáticos (Configuración → Personas: países y licencia). Sin países el selector de país queda vacío y no puede crear solicitudes, sea cual sea su rol. Ruta: PUT /api/viaticos/config/personas/:usuarioId con {paisIds:[...]}. La autorización de viáticos depende solo del permiso viaticos.autorizar (a nivel de rutas); no se verificó si la lógica interna filtra por tienda o supervisión.
Pendiente: no se envió una solicitud completa de punta a punta ni se probó autorizar con alguien que tenga viaticos.autorizar.

---

<a id="m192"></a>

## #192 ODD borradores-viaticos: implementado y probado (falta enviar desde borrador)

*Decisión · 2026-11-14*

Archivo: odd/tasks/borradores-viaticos.md (rama module/viaticos). 8/8 tareas hechas, commits a3da0bc (servidor) y dc62e34 (formulario) más 8ffec15 (comidas por defecto); sin push todavía (module/viaticos va 3 adelante de origin).
Qué: borradores de solicitudes de viáticos. Tabla viaticos_borradores (migración 38) con el estado del formulario como JSON, sin fotos, privado del dueño (404 ajeno, también para admin), 30 días sin renovar al editar, tope 15 (ajustes borrador_vigencia_dias y borrador_max_por_usuario), ambas modalidades, vigilante horario. UI: botón Borradores (n) junto a Nueva solicitud, Guardar borrador en el modal (cierra al guardar), lista con Abrir/Eliminar. Al enviar desde un borrador el cliente manda borradorId y el servidor lo borra en la misma transacción.
Bucket: no hay bucket ni variable de entorno propia porque los borradores no guardan archivos (decisión del dueño); si algún día guardaran fotos haría falta un bucket aparte y su variable en env.js.
Probado: API completa (crear, listar, leer, actualizar sin renovar vencimiento, validaciones, tope 15 con 409, vencidos ocultos, acceso ajeno 404) y navegador con ambas modalidades. NO probado: enviar desde un borrador (en la BD local no hay ningún vehículo configurado), el vigilante horario, el 409 dentro del modal, defecto con foto.
Learned: el estado del formulario de viáticos se serializa casi todo tal cual; las comidas usan comidasAutoMarcar/comidasDesmarcadas para respetar desmarcaciones manuales; MySQL devuelve las claves JSON en otro orden, comparar sin orden; un usuario sin viaticos.ver (p. ej. ventas1) recibe 403 antes de llegar a los borradores; ventas1 no sirve como control de acceso ajeno.

---

<a id="m194"></a>

## #194 ODD gastos-descripcion-solo-otros: plan de tareas

*Decisión · 2026-11-16*

Archivo: odd/tasks/gastos-descripcion-solo-otros.md (rama module/viaticos, 2026-11-16). En Otros gastos de la solicitud de viáticos, la descripción solo se muestra, se pide y se valida cuando el tipo de gasto es Otros (esOtros). El contrato de la API ya lo decía pero el código (servidor y formulario) la exigía en todos los gastos. Patrón: igual que los defectos (opcional a nivel de formato, obligatoria si esOtros); para los demás tipos el servidor la ignora y guarda vacía. Tareas: T1 servidor, T2 formulario, T3 docs, T4 pruebas. Progreso: 0/4.

---

<a id="m195"></a>

## #195 Viáticos: vencimiento tras rechazo verificado completo (2026-11-16)

*Descubrimiento · 2026-11-16*

What: segunda prueba del vencimiento tras el rechazo, TODO OK (API y Chrome, BD local). Configuración: el ajuste rechazo_vigencia_horas se lista, valores 0/169/abc/2.5 dan 400 explicativo, 6 se guarda, quien solo solicita recibe 403. Corregir antes de vencer pone el estado en esperando autorización, borra rechazada_en y vencimiento_aviso_en y el vigilante no la toca. El tope de 15 no aplica al borrador por vencimiento (16 en total) aunque el manual 16 da 409. Vigilante REAL (cada 60 s, sin invocar): venció a los 48 s. Navegador sin recargar: Vence en 3 h 59 min, insignia roja en Borradores al vencer, etiqueta Nuevo y línea de origen con el motivo, el formulario recupera los datos y la insignia se apaga al abrir la lista. No cubierto: pantalla de Configuración en el navegador, pulsar la notificación para abrir la lista, celular real. Learned: las fechas de las solicitudes de prueba pueden chocar con solicitudes viejas del mismo usuario (traslape); usar rangos nuevos. Para probar vigilantes con la hora real: UPDATE de rechazada_en y esperar ~60 s con la pantalla abierta.

---

<a id="m196"></a>

## #196 PDF solicitud de viáticos: ajustes finales aprobados (2026-11-16)

*Decisión · 2026-11-16*

What: el PDF Solicitud de viáticos quedó con ajustes puntuales sobre el original (estilo recibo blanco y negro), aprobados por el dueño tras revisar muestras en Chrome. Un rediseño completo previo (franja de resumen, acento rojo, desglose) NO le gustó y se revirtió. Why: legibilidad. Where: src/modules/viaticos/services/pdf/solicitudPdfService.js, pdfHelpers.js, mensajes.js (claves pdf.*), README y contrato_api (sección PDF), plan odd/tasks/pdf-solicitud-rediseno.md. Decisiones: margen superior (tope del logo) = izquierdo = 40 pt; título y correlativo centrados con el logo; barra negra DESGLOSE tras la información del viaje en AMBAS modalidades; títulos solo con nombre y fila TOTAL a la derecha en ruta, combustible, depreciación (fórmula como detalle), hospedaje, comidas (tabla Cantidad/Comida/Presupuesto/Total) y otros gastos; viaje de 1 día: odómetro, fluidos, kit, defectos con columna N.º, punteado guía entre nombre y valor (la cebra se probó y se descartó); separación uniforme entre secciones SEPARACION_SECCIONES=12 pt; firmas ancladas al pie (y=60) con el nombre SOBRE la línea. Correlativo sin ceros: VIA-GT-26 (constantes.js CORRELATIVO sin DIGITOS); los viejos conservan su formato. Learned: el Read de Claude no renderiza PDF (falta pdftoppm); la revisión visual se hace copiando la muestra a public/modules/_pdf_prueba (se borra después) y abriéndola en Chrome con la sesión de prueba (file:// no se puede navegar; el servidor solo sirve estáticos bajo /modules). Para editar PDFs que el dueño anota, abrir su PDF anotado así. Pendiente: pasar la etapa desde documentoService.regenerarPdf; las tablas no repiten cabecera al continuar.

---

<a id="m199"></a>

## #199 Portó el gesto atrás (historialCapas) de Viáticos a Vales

*Error corregido · 2026-11-17*

What: gesto «atrás» del celular con modal o visor abierto en Vales ya no sale del módulo. Why: Vales no manejaba historial (pushState); el fix de Viáticos (e721b2ce) no se heredó porque los componentes se copian. Where: public/modules/vales/js/utils/historialCapas.js (nuevo), components/modal.js, components/visorDocumento.js; doc en correcciones_66.md; rama feat/vales-reportes-2 (decisión del dueño, no rama aparte). Learned: la descarga directa del PDF de un reporte (anchor download) la gestiona el navegador fuera de la página y no se arregla con historial; falta probar en celular real y revisar otros módulos con visores propios.

---

<a id="m200"></a>

## #200 ODD historial-viaticos: decisiones del dueño y diseño

*Decisión · 2026-11-17*

**What**: odd/tasks/historial-viaticos.md (rama module/viaticos, 2026-11-17). Acción Historial SOLO en la pestaña Gestiones, visible con el permiso nuevo viaticos.ver_historial (además de gestionar para ver la pestaña). Como vale_historial de Vales: fecha, actor y frase corta, detalle mínimo. El historial NO se pierde al borrar la solicitud: tabla permanente viaticos_movimientos sin FK (solicitud_id, correlativo, tipo, usuario_id NULL=sistema, usuario_nombre, accion, creado_en); lo de solicitudes borradas se consulta directo en la BD (sin vista ni botón extra). Movimientos: creada, modificada, revisada(visto), autorizada, rechazada(motivo), recibo creado/quitado, comprobante agregado/quitado, liquidada, vencida tras rechazo, dada de baja. viaticos_historial no cambia (motivo y PDF). Migración 42 con permiso, tabla y relleno desde viaticos_historial. Endpoint GET /gestiones/:id/historial.
**Why**: pedido del dueño: llevar el registro de las acciones sobre las solicitudes, sin perderlo aunque se borren.
**Where**: odd/tasks/historial-viaticos.md; Vales de referencia: public/modules/vales/js/actions/historial.js, tabla vale_historial.
**Learned**: Vales no tiene endpoint propio de historial (va dentro de GET /api/vales/:id); el gating de acciones de viáticos lo decide el servidor en pipeline.acciones (accionesDeGestion recibe permisos).

---

<a id="m201"></a>

## #201 ODD reportes-viaticos: decisiones del dueño y supuestos

*Decisión · 2026-11-17*

**What**: odd/tasks/reportes-viaticos.md (rama module/viaticos, 2026-11-17). Pestaña Reportes visible con el permiso nuevo viaticos.reportes (además de viaticos.ver). Selector de ventana de tiempo FIJO arriba. Gerencia mide dinero invertido por solicitante y el reparto por categoría (pastel). «Invertido» = lo AUTORIZADO (al autorizar ya se entregó el dinero); lo liquidado NO se muestra en ningún reporte. Reportes: inversión por solicitante (barras + tabla) y reparto por categoría (pastel SVG propio: hospedaje, combustible, alimentación, depreciación, otros gastos). Consulta visual y PDF. Supuestos del padre por confirmar: cuentan autorizada/liquidada (no viajes de 1 día), una moneda a la vez, ventana por fecha de autorización, PDF generado en servidor con pdf-lib, migración 43.
**Why**: pedido del dueño para gerencia.
**Where**: odd/tasks/reportes-viaticos.md; Figma del módulo <enlace privado> (mockup obligatorio antes de código).
**Learned**: el sistema no tiene tasas de cambio, por eso no se suman monedas distintas.

---

<a id="m203"></a>

## #203 Arreglado CI de module/viaticos: comas perdidas al integrar dev

*Error corregido · 2026-11-17*

**What**: el CI (job verificar) fallaba en «Verificar sintaxis» con Unexpected identifier en scripts/ci/arranque.js y src/config/env.js. Commit a0c05dfa en module/viaticos (pusheado).
**Why**: al resolver a mano el merge de dev en module/viaticos (93f98cb4) quedaron juntas la línea de viáticos/recibos y la de Incidencias (bucket nuevo de AndrewUMG, SUPABASE_STORAGE_BUCKET_INCIDENCIAS) sin coma entre ellas. Además el CI no daba valor falso a SUPABASE_STORAGE_BUCKET_VIATICOS_RECIBOS (olvido al crear los recibos), que habría dado [FATAL] en «Probar arranque».
**Where**: scripts/ci/arranque.js, src/config/env.js.
**Learned**: toda variable obligatoria nueva en env.js necesita su valor falso en scripts/ci/arranque.js; tras resolver conflictos correr `npm run ci:sintaxis` (no necesita base) y comparar las variables de env.js con las del arranque del CI antes de pushear.

---

<a id="m207"></a>

## #207 Producción: despliegue de Viáticos, Incidencias y buckets (2026-11-18)

*Configuración · 2026-11-18*

**What**: El dueño desplegó a producción (PR #169 staging a main) con Viáticos, Incidencias, el renombre de variables de buckets y el historial de bajas. Migraciones aplicadas hasta la 48 (verificado por él en schema_migrations). Variables de entorno ya puestas: SUPABASE_STORAGE_BUCKET_VALES, ..._VALES_BORRADORES, ..._VIATICOS, ..._VIATICOS_RECIBOS, ..._INCIDENCIAS. Reporta que todo funciona.
**Why**: Dejar constancia del estado de producción para retomar.
**Where**: producción (Hostinger); migración 48_vale_baja_historial.sql; .env.
**Learned**: Quedan pendientes manuales del dueño: configurar Viáticos desde Configuración (valores de comida, motivos, tipos de licencia y placa, reglas de licencia, reemplazar los 14 tramos de prueba, países por persona) y asignar permisos nuevos de viaticos.* e incidencias.* a los roles (las migraciones solo los dan al Administrador). No probó aún un borrado real de vale para ver vale_baja_historial en producción, y scripts/vales/verificar-bajas.js no verifica la copia del historial.

---

<a id="m225"></a>

## #225 Viáticos: viático de demostración «para liquidar» (VIA-GT-40) y cómo crear otro

*Patrón · 2026-11-20*

**What**: 2026-11-20. A pedido del dueño (demostración a gerencia de cómo se liquida y se firman los recibos) se creó en la BD DE DESARROLLO (munditrofeos, localhost, NODE_ENV=development, sin marca de staging) el viático VIA-GT-40 (solicitud id 334) del solicitante <persona> (<correo>, id 18; el dueño dio sus credenciales, NO se guardan ni se usaron: se actuó por los servicios): más de 1 día, Guatemala, GTQ, Hilux de la empresa (vehiculo 122, sin depreciación), motivo «Supervisión de tiendas» (63), ruta Mundi Trofeos ↔ TRX Cobán ida y vuelta (430 km), 2 noches de hotel (Q350), 9 comidas (3 días x 3), gastos Peaje Q75 y «Otros: Parqueo» Q40; total Q1,628.75 (combustible 483.75, hospedaje 700, comidas 330, otros 115). Estado guardado «autorizada» (por el Administrador), fechas 2026-11-12 a 2026-11-14 => pipeline «Terminado · Pendiente de liquidar», acciones ver y liquidar; 0 recibos y 0 comprobantes (para mostrar el paso a paso).
**Why**: «Para liquidar» = más de 1 día + autorizada + viaje terminado + sin liquidar (README viáticos). La app no deja crear con fechas pasadas ni autorizar una solicitud vencida, así que no se puede crear ya terminada.
**Where**: sin cambios de código ni commits. Scripts de apoyo solo en el scratchpad de la sesión (se pierden): viatico_paso2.js (validar sin escribir y con --aplicar).
**Learned**: PROCEDIMIENTO para crear otro: (1) verificar entorno (development + localhost); (2) obtener el catálogo con solicitudService.catalogosSolicitud(usuario,{paisId}) y validar el payload con solicitudService.calcular(usuario, payload) SIN guardar (detecta traslapes con otras solicitudes de la misma persona: <persona> tenía 11/06-11/11 liquidada, 11/16-11/21 VIA-GT-000009 autorizada y 11/26 viaje corto); (3) solicitudGuardadoService.crear(usuario, {...payload, idempotencyKey}) con fechas FUTURAS libres (aquí 11/22-11/24); (4) gestionService.autorizar(admin) con admin {rolId:1} (exento del «visto»); (5) mover al pasado en una transacción: viaticos_solicitudes (fecha_salida, fecha_regreso, creado_en, actualizado_en), viaticos_solicitud_comidas.fecha, viaticos_historial.creado_en y viaticos_movimientos.creado_en (aquí -10 días; creado_en 11/10, viaje 11/12-11/14, sin traslape); (6) documentoService.regenerarPdf(id,{etapa: ETAPAS_DOCUMENTO.CORRECCION}) para que el PDF lleve las fechas reales: NO usar la etapa AUTORIZACION porque Storage no sobrescribe (upsert:false) y fallaría por nombre repetido; (7) verificar con solicitudService.leerDetalle(id).pipeline (obtenerPropia NO trae pipeline). Efectos colaterales en dev: PDFs subidos al bucket de Storage de desarrollo (los anteriores no se borran fuera de producción), una notificación «Tu solicitud VIA-GT-40 fue autorizada» a <persona>. Nota: VIA-GT-000009 (16-21 nov, autorizada) pasa sola a «para liquidar» el 22 de nov. Una vez liquidada VIA-GT-40, para repetir la demo hay que crear otra con ventanas libres.

---

<a id="m251"></a>

## #251 Viáticos: reglas de licencia de 7 países (migración 55) probadas por API

*Decisión · 2026-11-24*

**What**: rama fix/viaticos-reglas-licencias (HEAD f964ec57, sin push): migración 55_viaticos_reglas_licencia.sql carga licencias/placas/reglas de GT, SV, HN, NI, CR, PA y BZ para flota moto+4 ruedas. Probada por API (calcular, 40 combinaciones licencia×placa) y crear devuelve 400 (no 401) al rechazar.
**Why**: dueño simplificó: moto y 4 ruedas separadas (placa M solo con licencia de moto); en GT la licencia C solo con placa P, B y A con P, C, A; sin tonelaje/pasajeros; sin camiones/buses/agrícolas.
**Where**: database/migrations/55_viaticos_reglas_licencia.sql, README del módulo, odd/tasks/viaticos-reglas-licencia.md.
**Learned**: códigos de licencia con prefijo de país (GT-B) porque tipos_licencia.codigo es único global. Login de la API es de sesión única (409 ACTIVE_SESSION_EXISTS si hay otra): hacer UN login por script y logout al final; enviar solo la cookie token. Cuenta dev <correo> existe en Engram (#9/#176). Pendiente: licencia «C» vieja del dueño convive con GT-C; falta probar la pantalla Configuración.

---

<a id="m252"></a>

## #252 ODD viaticos-tanque-lleno: ampliación con registro de pilotos

*Arquitectura · 2026-11-24*

Archivo: odd/tasks/viaticos-tanque-lleno.md (rama feat/viaticos-tanque-lleno). Tanque lleno T1-T5 HECHO y commiteado (b98cc6fa, migración 56, sin push). Ampliación pedida por el dueño en la MISMA rama: registro de pilotos (migración 57). Reglas: tabla viaticos_pilotos (nombre, tipo_licencia, numero, vence_el, activo; no son usuarios; se desactivan); administrar en Configuración→Pilotos (viaticos.configurar); registro compartido (cualquier solicitante elige entre todos los activos; asignación supervisor→pilotos después si hace falta); campo «Conductor» (Yo / piloto) en ambas modalidades, solo visible si hay pilotos; con piloto se valida SU licencia (no la del solicitante), franja «Tramitando para: X»; solicitudes.piloto_id NULL=maneja el solicitante; PDF/detalle «Solicitante · Conductor». Tareas T6-T10 pendientes (CRUD+migración, validación/guardado, front, PDF+docs, verificación). Datos de prueba en BD local: admin (usuario 1) con país GT y licencia GT-B PRUEBA-001; vehículos de prueba PRB001 (tanque 8 gal) y PRB002 (sin capacidad); pendiente limpiarlos al terminar si el dueño lo pide.

---

<a id="m253"></a>

## #253 ODD viaticos-licencias-por-pais: plan y decisiones

*Arquitectura · 2026-11-24*

Archivo: odd/tasks/viaticos-licencias-por-pais.md (rama feat/viaticos-licencias-por-pais, migración 58). Problema: tipos de licencia globales con código prefijado (GT-A) = ilegible. Decisión del dueño: viaticos_tipos_licencia.pais_id (como placas y reglas); código sin prefijo, único por país; UNA pestaña de Configuración con selector de país que administra tipos de licencia, tipos de placa y reglas de ese país (reemplaza las pestañas Tipos de licencia y Reglas de licencia); la migración limpia lo anterior y deja lo nuevo; solo tocar esta parte. Implementación de la migración: transformar en el lugar (quitar prefijo, asignar pais_id, limpiar nombre «País · Tipo X»), no borrar/recrear, porque viaticos_licencias, viaticos_pilotos y reglas apuntan por id; borrar solo tipos sin país no referenciados. IMPORTANTE: staging es MariaDB 11.8 (local es MySQL 8.4): no usar CHECK+COMMENT en una columna, ni ADD COLUMN IF NOT EXISTS; usar patrón information_schema+PREPARE. Tareas T1-T5 pendientes. Pendiente aparte: validar migraciones en MariaDB con contenedor temporal (requiere permiso para descargar imagen).

---

<a id="m280"></a>

## #280 PR #233: buscador destacado en Vales y Viáticos

*Decisión · 2026-11-25*

**What**: PR #233 (feat/buscador-destacado) a dev: lupa, borde marcado, resaltado con texto, «✕» y destello al llegar desde un aviso; guía de notificaciones actualizada.
**Why**: A las personas les costaba ver el buscador y notar que la lista estaba filtrada.
**Where**: public/js/buscador.js, public/css/dashboard.css, Vales y Viáticos.
**Learned**: El dueño aceptó implementarlo sin mockup y aprobó verlo funcionando. La tabla filtrada confundía a las personas.

---

<a id="m399"></a>

## #399 Notificaciones: caja negra completa de las dos ramas (fix pasa, dev falla)

*Descubrimiento · 2026-12-04*

**What**: Caja negra (HTTP, vigilantes y navegador) con ambas ramas fusionadas vs origin/dev: los arreglos pasan y dev falla en cada bug, incluida la liquidación de Viáticos. Unitarias 131/131. Rama fix/notificaciones-watchers-y-viaticos HEAD 995d776b, SIN push.
**Why**: El usuario pidió cobertura de caja negra antes de subir.
**Where**: odd/tasks/notificaciones-watchers-y-viaticos.md
**Learned**: Receta: MySQL 8.4 desechable + Storage HTTP falso + servidor en 127.0.0.1 en otro puerto con NODE_ENV=test, y `node -r` que comprime setInterval >=60 s a 10 s para los vigilantes. Pendiente: bug previo en dev (texto largo sin puntos de corte desborda la campana de costado), duplicados por vueltas solapadas, push real, iPhone/iPad, sql_mode de producción, MariaDB, suspensión del hosting.
