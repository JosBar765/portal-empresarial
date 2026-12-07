# Memoria de Josué: Generador de Prompts

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#124](#m124) 2026-10-26 · Decisión: Propuesta del módulo Generador de Prompts: mockup Figma y modelo de datos
- [#125](#m125) 2026-10-26 · Decisión: Módulo Generador de Prompts: estado completo, arquitectura, decisiones y pendientes (rama module/generador-prompts)
- [#127](#m127) 2026-10-26 · Descubrimiento: Hallazgos para prompts de imágenes en Gemini Flash-Lite (módulo prompts)
- [#129](#m129) 2026-10-27 · Arquitectura: Plan: generador-prompts-reglas (odd/generador-prompts-reglas/tasks)
- [#130](#m130) 2026-10-27 · Decisión: Tipos de parámetro: registro en backend; frontend sigue con switch por tipo (decisión)
- [#132](#m132) 2026-10-28 · Decisión: Marca de agua en el navegador y botones del prompt generado (T27b, T28)
- [#135](#m135) 2026-10-28 · Error corregido: Fixed roto por animación de .main-container y ajustes responsive del módulo prompts
- [#341](#m341) 2026-11-27 · Error corregido: Fixed sale collision message; push activation waiting on browser prompt
- [#349](#m349) 2026-11-27 · Descubrimiento: Measurability audit of management's Vales dashboard (Gemini board)
- [#388](#m388) 2026-12-02 · Decisión: Pendientes card shows overdue and on-time like the Gemini board

---

<a id="m124"></a>

## #124 Propuesta del módulo Generador de Prompts: mockup Figma y modelo de datos

*Decisión · 2026-10-26*

**What**: Análisis previo del módulo Generador de Prompts (id `prompts`, color #0E7C7B). Solo propuesta, sin código: `.agents/modulos/generador de prompts/propuesta_modulo.md` y mockup Figma <enlace privado> (Team UMG).
**Why**: el dueño quiere análisis + propuesta de BD + mockup aprobados antes de construir (CLAUDE.md: todo cambio de diseño empieza en Figma).
**Where**: tablas propuestas prompt_productos, prompt_producto_versiones (esquema JSON + plantilla MEDIUMTEXT), prompt_propuestas (valores JSON, snapshot de contacto, prompt); permisos prompts.ver/generar/administrar.
**Learned**: parámetros del producto van en JSON en columna MySQL, no en archivo (hosting gestionado, deploy puede pisar el filesystem; PROD es MariaDB donde JSON = LONGTEXT). El vendedor es el rol Asesor (rol_id 2) y su teléfono está en asesores.telefono, no en usuarios. El portapapeles copia una sola imagen: se propuso lámina numerada. Dependencia: el dueño debe decidir si se guardan imágenes (recomendado no en v1). Docs del reglas_modulo.md/reglas_disenoUI.md están desactualizados (catálogo va en modulesCatalog.js).

---

<a id="m125"></a>

## #125 Módulo Generador de Prompts: estado completo, arquitectura, decisiones y pendientes (rama module/generador-prompts)

*Decisión · 2026-10-26*

RESUMEN CONSOLIDADO (actualizado 2026-10-28). Rama module/generador-prompts pusheada a origin, al día (último commit 0e92a0b). El PR a dev lo hace el dueño. Planes: odd/tasks/generador-prompts.md (rondas 1-6, T0-T19) y odd/tasks/generador-prompts-reglas.md (T20-T29; mirror Engram topic odd/generador-prompts-reglas/tasks). Docs: .agents/modulos/generador de prompts/README.md y documentacion/esquema_y_contrato.md (fuente de verdad técnica; ambos CRLF). Otras memorias: discovery/generador-prompts-hallazgos-gemini (#127), decision/generador-prompts-tipos-parametro (#130), decision/generador-prompts-marca-de-agua (#132), bugfix/prompts-responsive-fixed-transform (#135). OJO: el CLAUDE.md del repo ya no lista el módulo en su «Docs map».

QUÉ ES: el asesor (rol 2) o supervisor de ventas (rol 3) llena los parámetros de un producto (hoy Medalla) y el portal arma un prompt de texto para Gemini (los asesores usan Flash-Lite, gratis). Nada se guarda por propuesta; las imágenes viven solo en el navegador. Sin teléfono: 409 TELEFONO_FALTANTE y puede generar sin número. El Administrador (rol 1) define productos, grupos, parámetros, recursos, reglas y ajustes sin tocar código. Permisos prompts.ver / prompts.generar / prompts.administrar.

FLUJO DEL ASESOR: pestaña «Genera tu prompt» (combobox de producto, formulario dinámico, botón «Generar prompt» fijo abajo en celular) → pantalla «Prompt generado»: arriba a la derecha «Editar datos» (ghost) y «Agregar marca de agua» (negro); tarjeta Prompt con «Copiar prompt» (negro); tarjeta «Imágenes para pegar» con el botón guiado negro en su cabecera («Copiar imagen N de M» → «Copiar prompt» → «Todo copiado»; sin imágenes el guiado reemplaza a «Copiar prompt»); fila siguiente resaltada en azul y copiadas en verde. Aviso: «Abre un chat nuevo en tu generador de imágenes y pega primero las imágenes, una por una y en este orden; al final pega el prompt.» (ajuste textos_asesor.aviso_pegado).

MARCA DE AGUA: modal amplio, todo en el navegador con canvas: el asesor carga/pega/arrastra una imagen y obtiene la misma (mismo tamaño, PNG) con el isotipo /assets/logos/LOGO_GP_isotipo.png (80x80, borroso en imágenes grandes) + texto «GRUPO PREMIA» en diagonal y en mosaico; Copiar imagen y Descargar. Texto relleno SIN contorno (con color claro sobre fondo claro no se ve: usar color oscuro). Ajuste obligatorio marca_de_agua {texto, logo_url, opacidad 0.05-0.6, angulo, escala, separacion, color}; el modal pide /config vigente al abrirse.

ARQUITECTURA DEL PROMPT (desde T20): sin plantilla editable. Prompt = encabezado_sistema + reglas del producto con posicion inicio + sección generada (imágenes y parámetros con frases de textos_prompt) + reglas fin. Reglas en esquema.reglas [{clave, etiqueta, texto, posicion, activo}], versionadas, con sintaxis {{var}}/{{#si}}/{{#no}}/recurso_<clave>/grupo_<g>_vacio. Un parámetro nombrado por una regla no aparece en otros_parametros; una regla que nombra lista_imagenes u otros_parametros sustituye esa parte generada. Publicar exige ≥1 parámetro y limites.recursos_min_publicar recursos activos con URL. Columna plantilla deprecada (''). 7 tipos de PARÁMETRO (texto, texto_largo, numero, opciones, si_no, imagenes, calculado) con registro en src/modules/prompts/services/tipos/ (un archivo por tipo); el frontend aún decide por tipo con switch (se deja hasta que haya un tipo nuevo real).

ADMIN: Productos (tarjetas en celular): editar, duplicar (copia el esquema de la publicada o del borrador como borrador v1), activar/desactivar y borrar (borrado real con sus versiones; solo productos inactivos o en borrador nunca publicados; activo → 409 explicativo; no toca Supabase). Editor con pestañas Parámetros, Recursos, Reglas, Vista previa (solo lectura, valores de ejemplo «[Etiqueta]», imágenes ejemplo-N.png inventadas, reglas por posición, «Recursos cargados», scroll interno por bloque) y Esquema JSON. Ajustes: editor JSON genérico por ajuste (7 ajustes obligatorios: encabezado_sistema, textos_prompt, limites, formatos_imagen, textos_asesor, contacto_ejemplo, marca_de_agua).

API /api/prompts: productos, contacto, config (incluye marcaDeAgua), generar, recursos/:productoId/:clave; admin/productos (GET, POST, GET /:id, POST/PUT/DELETE /:id/borrador, POST /:id/publicar, PATCH /:id/estado, POST /:id/duplicar, DELETE /:id), admin/previsualizar, admin/ajustes (GET, PUT /:clave).

MIGRACIONES 15-23 (todas aplicadas en la BD local munditrofeos, development): 15-19 Medalla v1-v5 y ajustes; 20_prompts_reglas (convierte plantillas en reglas bloque_NN; JSON_MERGE_PATCH y funciones de ventana: MySQL 8 o MariaDB 10.3.15+); 21_prompts_medalla_inicial (publica la Medalla v20 del dueño como versión inicial de staging/producción con plantilla_base inactiva y sin URL, más el encabezado vigente; guarda: solo si la publicada es la que dejaron las migraciones; en local no hizo nada); 22_prompts_aviso_pegado (acorta el aviso, solo si conserva el sembrado); 23_prompts_ajuste_marca_de_agua (siembra el ajuste; sin ella /config y /generar fallan). Si una migración falla por función o sintaxis no soportada, el error de arranque explica la versión de la base.

RESPONSIVE (verificado en navegador integrado a 375x812 y 1366x640): sin desbordes laterales; el portal deja .main-container con transform por su animación (dashboard.css) y rompe position:fixed → el módulo usa animation-fill-mode: backwards; el encabezado mide 66px en celular pero --header-height vale 82px → app.js mide el encabezado real con ResizeObserver y actualiza la variable (el menú lateral empezaba 16px más abajo). Probablemente otros módulos del portal tienen ambos problemas.

BD LOCAL: Medalla v20 publicada y borrador v21 del dueño; «Medalla 2» (medalla_copia) creada al duplicar. plantilla_base local apunta a un dominio ajeno solo para pruebas. Cuenta admin de pruebas: Engram #9 (solo localhost; el portal tiene sesión única: esperar a que termine el login antes de navegar).

DECISIONES DEL DUEÑO: nada hardcodeado (contenido y límites en ajustes y reglas; textos en js/textos.js y mensajes.js); errores explicativos (qué falló, la regla con números, cómo corregirlo); UI en español neutro (tú); estados en palabras completas; todo cambio no experimental se commitea y pushea a module/generador-prompts (lo experimental lo marca él); migrar la BD local solo con su permiso.

PENDIENTES: (1) confirmar MariaDB ≥10.3.15 en el hosting; (2) probar las migraciones 20-23 en una base nueva antes de promover; (3) al desplegar: subir plantilla_base al bucket de cada entorno, pegar la URL y publicar; (4) elegir color y opacidad definitivos de la marca de agua y llevarlos a staging/producción con una migración guardada (hoy siembra 0.18 y #FFFFFF); (5) isotipo en mayor resolución; (6) probar el prompt vigente en Flash-Lite; (7) documentacion/hallazgos_prompts.md; (8) revisar en todo el portal los dos problemas de CSS común (transform y --header-height); (9) mockup Figma desactualizado; (10) PR a dev lo decide el dueño.

GOTCHAS: replaceChildren/append nativos escriben «null» (usar h()/montar()); repo CRLF: comprobar con Node, no con grep $'\r'; Write crea LF; heredocs de Bash pierden barras y ejecutan backticks: escribir scripts con Write; mysql2 devuelve JSON parseado; el ejecutor registra una migración aunque su guarda la vuelva no-op; comparar textos de prompt_ajustes con COLLATE utf8mb4_bin; MySQL 1093: self JOIN; un writer por tarea, el padre verifica, commitea y pushea; nunca force-push.

---

<a id="m127"></a>

## #127 Hallazgos para prompts de imágenes en Gemini Flash-Lite (módulo prompts)

*Descubrimiento · 2026-10-26*

What: hallazgos de las pruebas reales de prompts de medallas en Gemini (2026-10-26), para redactar prompts más certeros. Why: el usuario pidió documentarlos (pendiente escribir documentacion/hallazgos_prompts.md en .agents/modulos/generador de prompts/). Where: plantilla de la Medalla (versiones publicadas v10-v13 en la BD local) y migraciones 17-19.
Learned:
1. Modelo: los asesores usan Flash-Lite (gratis) y todas las pruebas se hacen ahí. Docs de Google (ai.google.dev): «3.1 Flash Lite Image» no está optimizado para muchas referencias; máximo 14 referencias en total; no hay referencia oficial por número de imagen (se nombra por rol); texto exacto entre comillas y redacción en positivo funcionan mejor.
2. Reverso: «Diseña el reverso en armonía con el frente» hace que copie el diseño del frente. Solución: el reverso es el espejo de la silueta del frente, lleva ÚNICAMENTE lo indicado o es liso si no hay diseño (variable genérica grupo_<claveGrupo>_vacio). Una opción de forma que mencionaba «tanto el frente como el reverso» con el logo llevó el logo atrás: no mencionar el reverso en el texto de la forma. El texto principal global se escribió en ambas caras: acotarlo («solo en el frente»).
3. Textos inventados («WOMEN EXCLUSIVE», «2026») aparecen pese a reglas en negativo; funciona mejor la regla en positivo: «la medalla contiene exclusivamente los textos entre comillas y los elementos indicados; el resto de cada superficie queda sin textos, números ni símbolos».
4. Descripciones de imágenes: las genéricas («Logo de patrocinador») no distinguen logos cuando hay varios con roles distintos; usar nombre visible y rasgos («Logo de Sportline: texto SPORTLINE en blanco y cursiva sobre fondo negro») hizo que Sportline saliera en el centro del reverso. Evitar en las descripciones palabras que son secciones del prompt (listón, frente, reverso, fondo): «corazón de listón morado» pintó el listón de la medalla de morado.
5. Composición: sin especificación explícita el fondo, la vista y el listón varían entre corridas (de catálogo plano con fondo gris azulado a escena fotográfica con piso y sombras, listón cayendo al suelo). v13 la fija: fondo gris azulado liso, vista frontal recta sin perspectiva, medallas del mismo tamaño y altura, listón en V que sube hasta el borde superior donde queda cortado, sombras pegadas a la medalla.
6. Marca de agua: pedirla «sobre toda la imagen… no importa si queda sobre el contenido, ese es el propósito» produce el texto repetido en toda la imagen (receta del usuario); un solo texto abajo también funcionó; reproducir el logo exacto no es confiable: la plantilla de Supabase trae el logo y una segunda etapa aplicaría la marca exacta.
7. Estabilidad: los prompts simples (forma circular, reverso liso) mantuvieron posición, listón y forma; cada regla extra compite en Flash-Lite. La v13 mide ~3.960 caracteres (v12 3.620). Siguiente experimento: reducir referencias (agrupar los logos del listón en una sola imagen) y acortar el prompt.
8. Método: probar el mismo pedido varias veces antes de concluir que un cambio mejoró (la variación entre corridas es grande).

---

<a id="m129"></a>

## #129 Plan: generador-prompts-reglas (odd/generador-prompts-reglas/tasks)

*Arquitectura · 2026-10-27*

Mirror de odd/tasks/generador-prompts-reglas.md (2026-10-28, rama module/generador-prompts pusheada, último commit 0e92a0b).

Objetivo: prompt autogenerado sin plantilla editable (encabezado + reglas inicio + sección generada + reglas fin) y luego mejoras de UI, marca de agua, responsive y gestión de productos.

Tareas:
[x] T20 backend reglas (0e8c4cf)
[x] T21 editor admin: pestaña Reglas y vista previa (3e3ff71, 64f7174, 2849c02, 4513380), verificado en navegador
[x] T22 migración prompts_reglas (1974024), aplicada en local
[x] T23 docs (d6d3d65)
[x] T24 duplicar producto (fa58509), verificado: el dueño creó «Medalla 2»
[x] T25 registro de tipos (e19a88b), 13.667 casos idénticos
[x] T26 migración prompts_medalla_inicial (69aa0d6), aplicada en local sin cambios; falta probarla en base nueva
[x] T27a jerarquía de botones (e1bf30f); T27b botones negros y «Agregar marca de agua» (4238da8)
[x] T28 marca de agua en el navegador (4238da8; b1d6f32 config vigente; 57989da texto relleno); migraciones prompts_aviso_pegado (a09ac17) y prompts_ajuste_marca_de_agua aplicadas en local
[x] Responsive: botón fijo en celular (6ea29bd), tarjetas de productos, pestañas, modal, filas y vista previa (c06c20b), menú lateral alineado al encabezado real (ba38f82); verificado en navegador integrado a 375x812 y 1366x640
[x] T29 borrar producto (ffb475f; borradores nunca publicados 0e92a0b); probado con repositorios simulados, falta en navegador

Descartado por el dueño: usar el modal de la marca de agua para subir imágenes en el formulario.

Pendientes: MariaDB del hosting; migraciones 20-23 en base nueva; plantilla_base por entorno al desplegar; color y opacidad definitivos de la marca de agua (migración guardada); probar borrar en navegador; revisar en el portal los problemas de CSS común (transform y --header-height).

Próximo paso: el dueño prueba y decide el PR a dev.

---

<a id="m130"></a>

## #130 Tipos de parámetro: registro en backend; frontend sigue con switch por tipo (decisión)

*Decisión · 2026-10-27*

What: «tipo» en el módulo prompts significa tipo de PARÁMETRO (campo del formulario), no tipo de producto. Hay 7: texto (texto corto), texto_largo, numero, opciones, si_no, imagenes y calculado (copia el valor de otro parámetro, no se le pide al asesor). El backend usa un registro en src/modules/prompts/services/tipos/ (T25, commit e19a88b): agregar un tipo = un archivo + una línea en index.js; cada tipo declara validación del esquema, validación del valor, formato, tieneValor, destino (valores/imagenes/ninguno), cuentaParaGrupoVacio, enOtrosParametros. El frontend todavía decide por tipo con switch/if en views/asesor/campos.js (valorInicial, formatearValor, validación, construirCampo), formulario.js, resultado.js:56, views/admin/esquemaOps.js y modalParametro.js.
Why: el usuario confundió «tipo» con tipo de producto; aclarado. Decidió dejar el frontend así y reorganizarlo solo si aparece un tipo nuevo real (ejemplo: «fecha» con calendario), porque con los 7 tipos se arman casi todos los productos.
Where: odd/tasks/generador-prompts-reglas.md (sección Decisiones posteriores), esquema_y_contrato.md sección 1 «Cómo agregar un tipo de parámetro».
Learned: un tipo nuevo solo en el backend lo entiende el servidor pero el formulario no sabe dibujarlo ni validarlo; hace falta tocar 4-5 archivos del frontend.

---

<a id="m132"></a>

## #132 Marca de agua en el navegador y botones del prompt generado (T27b, T28)

*Decisión · 2026-10-28*

What: pantalla «Prompt generado» con «Copiar prompt» negro, «Editar datos» como botón ghost y botón negro «Agregar marca de agua» arriba a la derecha; botón guiado en la cabecera de «Imágenes para pegar» (sin imágenes reemplaza a «Copiar prompt»). La marca de agua se hace en el navegador con canvas (modal amplio): el asesor carga/pega/arrastra una imagen y obtiene la misma imagen (mismo tamaño, PNG) con el isotipo LOGO_GP_isotipo.png + texto «GRUPO PREMIA» en diagonal y en mosaico; botones Copiar imagen y Descargar. Geometría pura en public/modules/prompts/js/utils/mosaicoMarca.js; UI en views/asesor/marcaDeAgua.js.
Ajuste nuevo obligatorio prompt_ajustes.marca_de_agua {texto, logo_url (/assets/ o https del host de SUPABASE_URL), opacidad 0.05-0.6 (0.18), angulo -90..90 (-30), escala 0.1-0.8 (0.3), separacion 0.5-5 (1.5), color hex (#FFFFFF; contorno derivado)}, sembrado por la migración 23_prompts_ajuste_marca_de_agua (aplicada en local 2026-10-28) y entregado al asesor en GET /config como marcaDeAgua. Sin la migración, /config y /generar fallan.
Why: el dueño pidió el paso de marca de agua aparte porque Gemini no la genera bien; eligió el isotipo + texto.
Where: commits e1bf30f (jerarquía), 4238da8 (marca de agua + botones); migración 22_prompts_aviso_pegado acorta el aviso del asesor.
Learned: el isotipo en /assets mide 80x80 px y se verá borroso en imágenes grandes; un logo en Supabase necesita CORS (crossOrigin='anonymous') o el canvas queda bloqueado; t20.cjs del scratchpad lee los ajustes de la migración 17, usar t20b.cjs. Sin verificar en navegador.

---

<a id="m135"></a>

## #135 Fixed roto por animación de .main-container y ajustes responsive del módulo prompts

*Error corregido · 2026-10-28*

What: en celular el botón fijo «Generar prompt» quedaba al final de la página. Causa raíz: public/css/dashboard.css aplica a .main-container `animation: fadeInUp ... both`; el fill-mode deja `transform: translateY(0)` permanente, y cualquier transform convierte al contenedor en el bloque contenedor de los position:fixed hijos. Fix acotado al módulo: `.main-container { animation-fill-mode: backwards; }` en public/modules/prompts/css/styles.css (commit 6ea29bd). Probablemente otros módulos del portal tienen el mismo problema con elementos fijos (no revisado).
Además (commit c06c20b): tabla de Productos como tarjetas en <640px (data-label por td, clase .pr-adm-tabla-productos), pestañas del editor llevan la activa a la vista + desvanecido is-mas-derecha, pie del modal de marca de agua apilado (.pr-marca-modal), filas de imágenes para pegar con acciones debajo en <640px (.pr-pegar-acciones), vista previa a 1366x640 sin scroll de página: piso 34rem y la columna lateral scrollea entera (overflow-y:auto, cards min-height:auto) en lugar de subir el piso a 49rem (que daba 226px de scroll de página).
Where: public/modules/prompts/css/styles.css, views/adminProductos.js, views/admin/editor.js, tabVistaPrevia.js, views/asesor/marcaDeAgua.js, resultado.js.
Learned: 1366x768 real deja ~640px útiles: probar siempre a 1366x640; el navegador integrado permite emular móvil (preset mobile) y medir con JS (desbordes, alturas); el login de prueba se debe esperar antes de navegar o queda una sesión huérfana que bloquea por sesión única.

---

<a id="m341"></a>

## #341 Fixed sale collision message; push activation waiting on browser prompt

*Error corregido · 2026-11-27*

**What**: Commit 0532b4d4: sale actions that collide on a voucher now wait (retry on VALE_OCUPADO) and report the real state; 120 tests pass. Admin view verified (read-only, 403 to decide, receives all sale notices). Push activation on the owner's Chrome stopped at the native permission prompt (admin claude account). Pending test OV 900000000240 on GT-MTC-1126-9280.
**Why**: Owner asked to fix discrepancies and test device push.
**Where**: src/modules/vales/services/valeVentaService.js, valeMutex.js, scripts/vales/ventaServicio.test.js.
**Learned**: The local admin test account is in observations #9 and #176. Still open: verify fix against a restarted server, mark Ventas desktop, test push, quote suggestion rule (needs owner decision), gerentezona13 local password drift.

---

<a id="m349"></a>

## #349 Measurability audit of management's Vales dashboard (Gemini board)

*Descubrimiento · 2026-11-27*

**What**: Audited management's mockup <enlace privado> (two views: design workshops and compliance; sellers and stores). Not measurable as drawn: (1) average delay in hours, because delay is counted by calendar day; (2) intake rejections per designer, because they happen before assignment; (3) drafts per period, because vale_borradores rows are deleted on send/discard/expiry; (4) 90% SLA target is not a stored parameter. Conditional: rejected proposals per designer (vale_rechazos_propuesta has no designer, disenador_id cleared on accept; reconstruct from vale_historial); designer figures after reassignment (current designer only); deleted vales (vale_bajas since its migration, no tienda_id); supervisor rejections (vale_historial plus vale_baja_historial).
**Why**: Owner asked which indicators cannot be measured with current system parameters.
**Where**: reports 5 and 6 design phase, no code.
**Learned**: Workshop and store names in the mockup do not match seed data (real workshops: Diseño, Diseño UV/3D, Protextil, Diseño Local); the mockup itself labels rejection, urgency and delay-time metrics as estimates. Verified by reading code and migrations only, no database queries.

---

<a id="m388"></a>

## #388 Pendientes card shows overdue and on-time like the Gemini board

*Decisión · 2026-12-02*

**What**: The "Pendientes" card of report 5 now reads "N atrasados · N al día" (board: "8 al día / sin asignar" plus a "4 atrasados" badge). When the owner says "el artifact que te di" he means the Gemini board link (no Artifact was published). Committed.
**Why**: Owner asked to look at how the board shows the not-overdue pending vouchers.
**Where**: reportes2/textosGerencia.js, cumplimientoTalleresVista.js.
**Learned**: The board link is <enlace privado>; the built-in browser can open it with attestation user_requested_site, then "Continuar".
