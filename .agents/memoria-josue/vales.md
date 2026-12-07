# Memoria de Josué: Vales de Arte

> Notas personales de Josué. Ver [README](README.md) antes de usarlas.

## Índice

- [#1](#m1) 2026-10-07 · Decisión: Plan rechazar-sin-adjuntos (vales)
- [#2](#m2) 2026-10-07 · Decisión: Plan restriccion-horario-vales
- [#4](#m4) 2026-10-08 · Decisión: Plan vale-modificacion-recibido
- [#5](#m5) 2026-10-09 · Decisión: Plan: notificaciones-vales (odd/notificaciones-vales/tasks)
- [#10](#m10) 2026-10-12 · Decisión: Asistente de Diseño: rol multi-asignable a cualquier taller
- [#11](#m11) 2026-10-12 · Decisión: Asistente: edición hacia abajo con cascada de quitas (sin cascada de altas)
- [#12](#m12) 2026-10-12 · Decisión: Asistentes: roles nuevos por tipo de taller (no refactor del rol 7)
- [#13](#m13) 2026-10-12 · Decisión: Plan: asistentes-por-taller (odd/asistentes-por-taller/tasks)
- [#14](#m14) 2026-10-12 · Arquitectura: Implementado asistentes-por-taller (T1-T6) en rama feature/asistentes-por-taller
- [#16](#m16) 2026-10-12 · Descubrimientos de sesión: Sesión del 2026-10-12
- [#17](#m17) 2026-10-12 · Decisión: Plan: correlativo-documentos-supabase (odd/correlativo-documentos-supabase/tasks)
- [#18](#m18) 2026-10-12 · Patrón: Nombres de archivos en Supabase: esquema, regla del taller nuevo y verificación E2E
- [#19](#m19) 2026-10-12 · Decisión: Atraso de vales por día de calendario (UTC-6)
- [#25](#m25) 2026-10-13 · Error corregido: Compresión PDF: bug JPEG gris de 3 canales dañaba máscaras SMask
- [#26](#m26) 2026-10-13 · Decisión: BACKLOG: compresión de PDF de propuestas (pendiente de muestras)
- [#28](#m28) 2026-10-13 · Decisión: Plan: asistentes-asignables (odd/asistentes-asignables/tasks)
- [#37](#m37) 2026-10-14 · Patrón: RUNBOOK: quitar un taller de un vale enviado por error (SQL en PROD)
- [#38](#m38) 2026-10-14 · Patrón: SQL textual: consulta de diagnóstico para quitar un taller de un vale
- [#54](#m54) 2026-10-14 · Decisión: Plan: merge-reportes-gerencia-en-dev (odd/merge-reportes-gerencia-en-dev/tasks)
- [#56](#m56) 2026-10-15 · Decisión: Fusión exige PDF e idempotencia de crearVale serializada por key
- [#61](#m61) 2026-10-16 · Decisión: Reportes Vales: atraso único, rendimiento por rol, firmas PDF (rama merge/sebas-en-dev)
- [#63](#m63) 2026-10-16 · Decisión: Diseño fix/multitaller: ver propuestas entre talleres + aviso al aprobar
- [#64](#m64) 2026-10-16 · Decisión: Plan: multitaller-propuestas-compartidas (odd/multitaller-propuestas-compartidas/tasks)
- [#65](#m65) 2026-10-16 · Descubrimiento: Compresión PDF nivel 2 validada visualmente en 14 muestras
- [#66](#m66) 2026-10-16 · Decisión: Decisión: nivel 2 es el nivel final de compresión de PDF
- [#68](#m68) 2026-10-16 · Descubrimientos de sesión: Sesión del 2026-10-16
- [#69](#m69) 2026-10-16 · Decisión: odd/compresion-pdf-propuestas: tareas
- [#70](#m70) 2026-10-16 · Decisión: Compresión PDF de propuestas ABANDONADA (2026-10-16)
- [#71](#m71) 2026-10-16 · Descubrimiento: Informe de cierre: compresión de PDF de propuestas (avance e inconvenientes)
- [#72](#m72) 2026-10-16 · Decisión: Vencimiento de adjuntos no borra el vale si otro taller ya lo aceptó
- [#74](#m74) 2026-10-16 · Decisión: Plan futuro: rendimiento del Buzón con miles de vales (rama nueva, no esta)
- [#76](#m76) 2026-10-17 · Decisión: Plan: rendimiento-buzon-prefiltro (odd/rendimiento-buzon-prefiltro/tasks)
- [#77](#m77) 2026-10-17 · Decisión: Estado: perf/buzon-prefiltro-sql implementada (Buzón y Trabajo acotados, buscador original)
- [#78](#m78) 2026-10-17 · Descubrimiento: Medición del prefiltro del Buzón: A/B 1.422 casos idénticos, Buzón ~4,3×, Trabajo ~2,8×
- [#82](#m82) 2026-10-19 · Decisión: Plan: rendimiento-buzon-prefiltro-dev (odd/rendimiento-buzon-prefiltro-dev/tasks)
- [#83](#m83) 2026-10-19 · Descubrimiento: perf/buzon-prefiltro-dev verificada contra dev: A/B 802 casos idénticos con básicas abiertas
- [#84](#m84) 2026-10-19 · Descubrimiento: Regla de dominio: multitaller solo entre Diseño, UV/3D y Protextil; cerrados sin filas abiertas
- [#86](#m86) 2026-10-19 · Decisión: Plan: selector-ventana-tiempo (odd/selector-ventana-tiempo/tasks)
- [#88](#m88) 2026-10-19 · Error corregido: Caracteres invisibles se limpian solos en los campos del vale (en vez de error de Unicode)
- [#89](#m89) 2026-10-19 · Decisión: Plan: reportes-propuestas-multitaller (odd/reportes-propuestas-multitaller/tasks)
- [#90](#m90) 2026-10-19 · Decisión: fix/reportes-propuestas-multitaller implementada (sin push, verificación visual la hace el usuario)
- [#91](#m91) 2026-10-19 · Decisión: Selector de ventana: Buzón y Trabajo abren en la semana de hoy (no en Hoy)
- [#92](#m92) 2026-10-19 · Decisión: Propuestas de otros talleres: la acción abre el visor con pestañas (sin modal intermedio)
- [#96](#m96) 2026-10-19 · Decisión: Plan: retencion-archivos-vales (odd/retencion-archivos-vales/tasks)
- [#97](#m97) 2026-10-19 · Decisión: Implementada retención de archivos de vales (30/60 días editables)
- [#98](#m98) 2026-10-19 · Decisión: Plan: borradores-vales (odd/borradores-vales/tasks)
- [#100](#m100) 2026-10-21 · Decisión: Plan: baja de un taller en vale multitaller (odd/baja-taller-vale-multitaller/tasks)
- [#102](#m102) 2026-10-21 · Decisión: Decisión: baja automática de un taller al vencer el plazo de adjuntos (solo multitaller)
- [#103](#m103) 2026-10-21 · Decisión: Rama fix/adjuntos-aviso-y-texto-vencido: baja de taller en multitaller, aprobada en navegador
- [#113](#m113) 2026-10-22 · Decisión: Rendimiento global: reportes completos Ventas y Taller con selector
- [#114](#m114) 2026-10-22 · Decisión: Modificaciones a MOD y rechazo de propuesta: decisiones y tareas
- [#115](#m115) 2026-10-22 · Decisión: Modificaciones a MOD y rechazo de propuesta implementados
- [#121](#m121) 2026-10-24 · Decisión: Las 8 ramas del 22-23/10 ya están mergeadas en dev (PR #117 a #124); conflicto de reportes.js con feature/reportes-tabla-vales
- [#122](#m122) 2026-10-24 · Decisión: Maqueta Figma del selector de tiendas en cascada (3 niveles): pendiente de aprobación del dueño
- [#123](#<redactado>) 2026-10-24 · Arquitectura: Selector de tiendas y talleres en cascada: implementado y en staging
- [#131](#m131) 2026-10-28 · Descubrimiento: [CERRADO] Auditoría corrección/modificación de vales (2026-10-28)
- [#133](#m133) 2026-10-28 · Descubrimiento: [CERRADO] Auditoría rechazo de propuesta (§1.2) de vales (2026-10-28)
- [#134](#m134) 2026-10-28 · Descubrimiento: Prueba e2e de cadena MOD→MOD2→MOD3 en vales (2026-10-28)
- [#136](#m136) 2026-10-29 · Arquitectura: Vales: correcciones MOD / rechazo de propuesta / multitaller / baja de taller (2026-10-28/29)
- [#137](#m137) 2026-10-29 · Descubrimientos de sesión: Sesión del 2026-10-29
- [#140](#m140) 2026-10-29 · Patrón: Vales: confirmación previa al aprobar/desaprobar una propuesta
- [#145](#m145) 2026-11-02 · Decisión: Plan: vales-notificaciones-chat-supervisor-modales (odd/vales-notificaciones-chat-supervisor-modales/tasks)
- [#147](#m147) 2026-11-02 · Descubrimiento: Datos de prueba locales de vales y manejo de sesiones únicas (2026-11-02)
- [#149](#m149) 2026-11-03 · Decisión: Rama fix/fixes: modal «Rechazar» del taller usa el patrón de «Solventado»
- [#150](#m150) 2026-11-03 · Decisión: fix/fixes: estado de la rama y selectores en cascada reutilizables con «Todas»
- [#151](#m151) 2026-11-03 · Configuración: BD local: nuevo encargado de Diseño Local P13 y <persona> pasa a diseñador (2026-11-03)
- [#152](#m152) 2026-11-03 · Decisión: Auditoría Premia Z13 y Trofex: hallazgos, decisiones del dueño y arreglos (2026-11-03)
- [#153](#m153) 2026-11-03 · Decisión: Filtro de tienda recordado en localStorage (Buzón y Trabajo realizado) y estado de fix/fixes
- [#156](#m156) 2026-11-04 · Decisión: Propuesta general: un solo taller muestra nota y enlaces del diseñador; la fusión muestra los de quien fusiona
- [#157](#m157) 2026-11-04 · Decisión: Responsive del panel de notificaciones en el celular y método de prueba (2026-11-04)
- [#159](#m159) 2026-11-05 · Decisión: Parche de inconsistencias de Diseño Local: DESCARTADO
- [#160](#m160) 2026-11-05 · Descubrimiento: Prueba flujo completo del asesor: acciones confirmadas y vale 9204 en BD local (2026-11-05)
- [#166](#m166) 2026-11-06 · Decisión: fix/permisos2: encargados agrupados en vales.gestionar_taller, verificado (2026-11-06)
- [#170](#m170) 2026-11-09 · Decisión: Diseño Local por tienda: decisiones del dueño (2026-11-10)
- [#172](#m172) 2026-11-10 · Decisión: Diseño Local por tienda: multi-Local replica el multitaller general
- [#173](#m173) 2026-11-10 · Arquitectura: ODD diseno-local-multitienda: mergeado a dev (PR #171)
- [#177](#m177) 2026-11-10 · Arquitectura: Cierre: Diseño Local multitienda y supervisión por asesor (2026-11-10)
- [#182](#m182) 2026-11-13 · Arquitectura: Vales vencidos pasan a borrador: mergeado a dev
- [#183](#m183) 2026-11-13 · Decisión: Fecha de entrega por días hábiles: regla vigente y cómo se valida
- [#184](#m184) 2026-11-13 · Decisión: Diseño Local entre países: bandera por país y selector agrupado
- [#204](#m204) 2026-11-18 · Arquitectura: Vales: historial sobrevive a la baja (vale_baja_historial)
- [#206](#m206) 2026-11-18 · Decisión: Vales: confirmación al salir del modal de crear y al autorizar
- [#208](#m208) 2026-11-19 · Decisión: Reportes 2 sustituirá a Reportes; permisos de pestaña y de cada reporte
- [#209](#m209) 2026-11-19 · Arquitectura: Reportes 2 (Vales): estado, decisiones y cómo retomar
- [#212](#m212) 2026-11-19 · Descubrimientos de sesión: Sesión del 2026-11-19
- [#213](#m213) 2026-11-20 · Arquitectura: ODD tasks: asesores report amber urgent, focusable bars, PDF desglose
- [#214](#m214) 2026-11-20 · Arquitectura: ODD tasks: vales reportes unico + Generar + errores
- [#215](#m215) 2026-11-20 · Decisión: Reportes: volumen, dibujo bajo demanda y aviso de PDF
- [#216](#m216) 2026-11-20 · Descubrimiento: Reportes Vales: hallazgos técnicos y trampas (2026-11-20)
- [#217](#m217) 2026-11-20 · Descubrimientos de sesión: Sesión del 2026-11-20
- [#218](#m218) 2026-11-20 · Decisión: Reportes Vales: revisión de huecos y decisiones (2026-11-20)
- [#219](#m219) 2026-11-20 · Decisión: Reportes asesores: selector sin ícono y acotado a la tienda elegida
- [#220](#m220) 2026-11-20 · Decisión: Reportes: «Generar» y PDF idempotentes (duplicados en curso)
- [#221](#m221) 2026-11-20 · Decisión: Reportes: contadores pulsables y PDF con filtros de la vista
- [#222](#m222) 2026-11-20 · Patrón: Reportes Vales: regla del filtro duplicada (front/servidor) y pasos para reportes nuevos
- [#223](#m223) 2026-11-20 · Decisión: Reportes Vales: numeración fija de reportes en el combo
- [#224](#m224) 2026-11-20 · Descubrimientos de sesión: Sesión del 2026-11-20
- [#226](#m226) 2026-11-20 · Descubrimiento: Reportes Vales: último commit pusheado de la rama (f06ca88e)
- [#227](#m227) 2026-11-20 · Decisión: ODD feature doc: vales-filtro-tiendas-multiple
- [#228](#m228) 2026-11-21 · Decisión: ODD feature doc: vales-moneda-por-pais
- [#229](#m229) 2026-11-21 · Decisión: Reportes: selector múltiple de tiendas (dev) adaptado en tiendas y asesores
- [#230](#m230) 2026-11-21 · Descubrimiento: Reportes Vales: la rama trae dev y otra sesión trabaja en ella; no pisar correcciones_NN
- [#231](#m231) 2026-11-21 · Arquitectura: ODD tasks: reporte de actividad de diseñadores (contadores, gráfica agrupada, PDF)
- [#232](#m232) 2026-11-21 · Decisión: Reportes: selector de talleres múltiple en el reporte de talleres
- [#233](#m233) 2026-11-21 · Error corregido: Selector múltiple de talleres: etiqueta decía «tiendas»
- [#234](#m234) 2026-11-21 · Decisión: Reporte de diseñadores: selector de talleres + selector de personas arreglado
- [#235](#m235) 2026-11-21 · Patrón: Gráficas de reportes plegables (graficaPlegable.js)
- [#236](#m236) 2026-11-21 · Decisión: Reporte diseñadores: sin Urgentes, 4 tarjetas en primera fila, gráfica completa
- [#237](#m237) 2026-11-23 · Arquitectura: ODD tasks: reporte de actividad de talleres (mismo diseño que diseñadores)
- [#238](#m238) 2026-11-23 · Decisión: Reporte de talleres con diseño de diseñadores: hecho, falta probar con BD
- [#239](#m239) 2026-11-23 · Decisión: Talleres: vale compartido se entrega/atrasa para todos; desglose sin filas duplicadas
- [#240](#m240) 2026-11-23 · Decisión: Desglose de diseñadores: una fila por vale, badges y detalle desplegable por diseñador
- [#242](#m242) 2026-11-23 · Decisión: Reportes: vale compartido es del vale completo también en diseñadores; Por vencer en todos; PDF imprime todo
- [#243](#m243) 2026-11-23 · Error corregido: Bug: desglose de diseñadores se agrupaba por talleres; script de verificación cruzada contra BD
- [#244](#m244) 2026-11-23 · Decisión: Reportes: barra elegida como filtro (etiqueta y PDF con sus contadores) y selector múltiple actualizado
- [#246](#m246) 2026-11-23 · Decisión: Reportes por diseñador atribuyen al diseñador vigente (pendiente de gerencia)
- [#247](#m247) 2026-11-24 · Decisión: Reportes de actividad: reglas de presentación y PRs fusionadas a dev
- [#261](#m261) 2026-11-25 · Descubrimiento: Buzón de vales: la ventana «Mes» oculta entregas de meses siguientes
- [#279](#m279) 2026-11-25 · Error corregido: Reporte diseñadores: filtro de talleres ocultaba co-diseñadores (PR #231)
- [#281](#m281) 2026-11-25 · Decisión: Aviso de atraso de vales a las 08:00 (opción A: incluye lo entregado ya vencido)
- [#282](#m282) 2026-11-25 · Decisión: PR de aviso de atraso a las 08:00 abierta a dev
- [#306](#m306) 2026-11-26 · Descubrimiento: PR #236 opened; story 2 (remember date period) explored
- [#308](#m308) 2026-11-26 · Decisión: Campana por tiendas aplica a Supervisor, Gerente y Administrador
- [#309](#m309) 2026-11-26 · Error corregido: Fix: el filtro por tienda dejaba pasar avisos antiguos de vales eliminados
- [#310](#m310) 2026-11-26 · Error corregido: Fix: «tiendas que no ves» fallaba por columna t.nombre inexistente; verificado en navegador
- [#311](#m311) 2026-11-26 · Error corregido: Fix: avisos sin asesor desaparecían de la campana filtrada (comparación con NULL)
- [#312](#m312) 2026-11-26 · Decisión: Vales store selection: scopes, admin adjustment, cross-screen sync (C1-C4)
- [#313](#m313) 2026-11-26 · Decisión: Selección de tiendas: país/ruta, ajuste por admin, sumar al abrir aviso y sincronía (verificado)
- [#316](#m316) 2026-11-26 · Decisión: Buzón remembers only future periods (story 2 implemented)
- [#317](#m317) 2026-11-26 · Decisión: Owner confirmed the remembered range rule
- [#318](#m318) 2026-11-26 · Error corregido: Fixed calendar icon peeking under the clear button in compact date fields
- [#320](#m320) 2026-11-26 · Error corregido: Cancel after delivery verified end to end
- [#322](#m322) 2026-11-27 · Decisión: Previous fusion stays visible after a designer cancels
- [#323](#m323) 2026-11-27 · Decisión: Pause/resume are silent and hidden from the voucher history
- [#325](#m325) 2026-11-27 · Error corregido: Draft notice fix verified for attachment expiry too
- [#327](#m327) 2026-11-27 · Descubrimiento: Reviewed Vales flow before a planned flow change
- [#328](#m328) 2026-11-27 · Decisión: Captured requirement: sale registration (OV) on Vales
- [#329](#m329) 2026-11-27 · Decisión: Decided: sale confirmation lives in Trabajo realizado, not in the Buzon
- [#330](#m330) 2026-11-27 · Decisión: Agreed OV flow: register, supervisor confirms or rejects, notifications
- [#331](#m331) 2026-11-27 · Decisión: Decided OV edge cases and analysed notification impact
- [#332](#m332) 2026-11-27 · Decisión: Decided: OV uniqueness enforced in DB and admin gets sale notices
- [#333](#m333) 2026-11-27 · Decisión: Decided OV format: integer up to 12 digits, globally unique, quote as suggestion
- [#334](#m334) 2026-11-27 · Decisión: Closed OV sale registration rules; design phase complete
- [#335](#m335) 2026-11-27 · Decisión: Decided: sales report limited to effectiveness indicators
- [#336](#m336) 2026-11-27 · Decisión: Proposed alternative: sales chart inside store and advisor activity reports
- [#337](#m337) 2026-11-27 · Arquitectura: OV sale registration implemented; database and browser unverified
- [#338](#m338) 2026-11-27 · Decisión: Owner approved OV mockup with a gear-button change
- [#339](#m339) 2026-11-27 · Configuración: Applied migration 63 to the local dev database
- [#342](#m342) 2026-11-27 · Error corregido: Fixed supervisor 403 on vouchers they can decide, and owner sale history
- [#343](#m343) 2026-11-27 · Error corregido: Supervisors now see other supervisors' own vouchers (separate branch)
- [#344](#m344) 2026-11-27 · Descubrimiento: Verified supervisor visibility rule for all local supervisors and sellers
- [#348](#m348) 2026-11-27 · Decisión: Decided: build reports 5 and 6 beside the four old ones, delete the old later
- [#350](#m350) 2026-11-27 · Decisión: Owner rulings on management dashboard indicators for reports 5 and 6
- [#351](#m351) 2026-11-27 · Descubrimiento: Audit: Vales state at period close can be rebuilt from vale_historial
- [#352](#m352) 2026-11-27 · Decisión: Decided: closed periods in reports 5 and 6 show state at period close
- [#353](#m353) 2026-11-27 · Decisión: Decided: designer error metric counts only mistakes that reached the advisor
- [#354](#m354) 2026-11-27 · Decisión: Decided: report 5 is workshops and compliance, report 6 is sellers and stores
- [#355](#m355) 2026-11-27 · Decisión: Decided: reports 5 and 6 on screen only for now; open items listed
- [#356](#m356) 2026-11-27 · Decisión: Decided: reports 5 and 6 reuse the current collapse behaviour
- [#357](#m357) 2026-11-27 · Decisión: Decided: scope in reports 5 and 6 follows permissions, never roles
- [#358](#m358) 2026-11-27 · Decisión: Decided: report 6 scopes by supervised stores
- [#359](#m359) 2026-11-27 · Decisión: Decided: compliance target is set per workshop in a reports configuration tab
- [#360](#m360) 2026-11-27 · Decisión: Decided: reports 5 and 6 use the portal's current period bar
- [#361](#m361) 2026-11-27 · Decisión: Decided: shared vouchers keep the all-at-once lateness rule in report 5
- [#362](#m362) 2026-11-27 · Decisión: Decided: any authorized voucher counts as created, including modifications
- [#363](#m363) 2026-11-27 · Decisión: Consolidated spec: Vales reports 5 and 6 before mockup
- [#364](#m364) 2026-11-27 · Arquitectura: Figma mockup started: report 5 desktop awaiting owner review
- [#365](#m365) 2026-11-27 · Arquitectura: ODD tasks: vales management reports 5 and 6
- [#366](#m366) 2026-11-27 · Descubrimiento: Vales report 5 backend (T1): history reconstruction rules
- [#367](#m367) 2026-11-27 · Decisión: Decided: build vales reports 5 and 6 without native review
- [#368](#m368) 2026-11-27 · Decisión: Decided: report 5 delay ends when the voucher reaches the advisor
- [#369](#m369) 2026-11-27 · Patrón: Vales report 5 frontend: reusable management-report pieces
- [#370](#m370) 2026-11-27 · Decisión: Decided: rejected-proposal percentage is over vouchers that ever delivered a proposal
- [#371](#m371) 2026-11-27 · Error corregido: Fixed five findings in management reports 5 and 6 (vales)
- [#372](#m372) 2026-11-27 · Descubrimiento: Closed-period figures in vales reports 5 and 6 are not fully immutable
- [#373](#m373) 2026-11-28 · Configuración: Applied migration 64 to the local dev database
- [#374](#m374) 2026-11-28 · Decisión: Decided: add board drill-down and interactions to reports 5 and 6 without mockup
- [#375](#m375) 2026-11-28 · Error corregido: Vales reportes 5 y 6: gráficas por nivel e interacciones (T6) y bug del nodo temporal
- [#376](#m376) 2026-11-28 · Error corregido: Fixed rejections view toggle in management reports (listeners on detached node)
- [#377](#m377) 2026-11-28 · Arquitectura: Reports 5 and 6 now filter instantly; aggregation lives in browser modules
- [#378](#m378) 2026-11-28 · Descubrimiento: Reportes 5 y 6: filtros instantáneos en el navegador (T7) y trampa de scripts viejos en scratchpad
- [#379](#m379) 2026-11-28 · Error corregido: Fixed bars moving inside the rejections panel of management reports
- [#380](#m380) 2026-11-28 · Descubrimiento: Audit of report 5 filters and figures (2026-11-28)
- [#381](#m381) 2026-11-28 · Decisión: Decided: hide the intake rejections chart in report 5
- [#382](#m382) 2026-11-28 · Decisión: Report 5 lists general workshops before local design workshops
- [#383](#m383) 2026-11-28 · Regla de trabajo: Management report charts: paired cards equal height, label column follows longest name
- [#384](#m384) 2026-11-28 · Descubrimiento: Report 5 verified on screen with the Diseño manager account
- [#385](#m385) 2026-11-28 · Decisión: Removed unassigned bar from rejections chart; designer metric redesign proposed
- [#386](#m386) 2026-11-28 · Descubrimiento: Zero rows use current staff; second inconsistency review of report 5
- [#387](#m387) 2026-12-02 · Decisión: Decided: add % Efectividad with its own configurable target to report 5
- [#389](#m389) 2026-12-02 · Decisión: Decided: efectividad stays delivered over assigned (option A)
- [#390](#m390) 2026-12-02 · Decisión: Reportes 5 y 6 de Vales: reglas finales y rama pusheada
- [#391](#m391) 2026-12-03 · Decisión: ODD: PDF de reportes 5 y 6 de Vales (tareas T1-T5)
- [#393](#m393) 2026-12-04 · Error corregido: Fixed misaligned bar baselines in management report charts
- [#394](#m394) 2026-12-04 · Regla de trabajo: Management report column charts use fixed group width and gap
- [#395](#m395) 2026-12-04 · Decisión: Reports 5 and 6 show filters as pills without totals
- [#396](#m396) 2026-12-04 · Decisión: Report 6 wording agreed with owner

---

<a id="m1"></a>

## #1 Plan rechazar-sin-adjuntos (vales)

*Decisión · 2026-10-07*

What: plan for feature/rechazar-sin-adjuntos in portal-empresarial. File odd/tasks/rechazar-sin-adjuntos.md is the source of truth (read it).
Why: encargado de taller verifies email attachments per vale_taller; reject -> asesor has a single 24h window (6h warning); expiry DELETES THE WHOLE VALE (not just the taller; an earlier summary said otherwise by mistake, corrected).
Where: new per-taller states VERIFICANDO_ADJUNTOS/ADJUNTOS_RECHAZADOS/ADJUNTOS_RESPONDIDOS, vale_talleres.adjuntos_* columns, permiso vales.verificar_adjuntos (roles 4,5,7,9,10), watcher modeled on vigenciaWatcher.js.
Status: T1-T3 done and committed, T4-T7 pending.

---

<a id="m2"></a>

## #2 Plan restriccion-horario-vales

*Decisión · 2026-10-07*

> Reemplazada por la nota #6.

What: plan for feature/restriccion-horario-vales in portal-empresarial. File odd/tasks/restriccion-horario-vales.md is the source of truth.
Why: protect workshop days: no vale requests on Sundays; delivery date for today only if created AND authorized before 12:00 Guatemala time (UTC-6); Sundays do not count in the four 24h deadlines.
Where: valeCreacionService.validarDatosVale, autorizarCreacion, aprobarModificacion, vigencia_hasta written in 3 SQL sites, datepicker.js.
Status: planned, T1-T4 pending.

---

<a id="m4"></a>

## #4 Plan vale-modificacion-recibido

*Decisión · 2026-10-08*

What: plan for fix/vale-de-arte-modificacion in portal-empresarial. File odd/tasks/vale-modificacion-recibido.md is the source of truth.
Why: original vale goes to RECIBIDO when a modification is requested (counts as confirmation); MOD- vale is built whole at request time with the original proposal PDF appended; authorize only regenerates the PDF to stamp the signature and forwards to talleres; reject or expiry deletes the MOD- (original and its proposal files untouched); never a partial PDF (3 retries, log with cause, error with file name).
Status: planned, T1-T5 pending. Production has no MOD vales, so no data script.

---

<a id="m5"></a>

## #5 Plan: notificaciones-vales (odd/notificaciones-vales/tasks)

*Decisión · 2026-10-09*

What: feature doc odd/tasks/notificaciones-vales.md on branch feature/notificaciones-vales (from dev). Why: user decided per-actor notifications after audit. Rules: asesor gets comenzar, single-taller approval, fusion (not cancelar); supervisor gets same + corrections always + fusion; vales:fusion holders realtime on fusion; taller/designer atraso also in EN_PAUSA; designer notified on approval; autoaprobación single notification; fix grammar pausar/reanudar/cancelar; gerente/admin unchanged. Tasks T1-T5 pending (T1 asesor, T2 supervisor+fusion, T3 taller/designer, T4 redacción, T5 docs+verify). Where: src/modules/vales/services/valeTallerService.js, valeCorreccionService.js, atrasoWatcher.js, events.js.

---

<a id="m10"></a>

## #10 Asistente de Diseño: rol multi-asignable a cualquier taller

*Decisión · 2026-10-12*

What: el rol 7 "Asistente de Diseño" pasa a ser asignable a CUALQUIER usuario y a CUALQUIER taller (Diseño, Diseño UV/3D, Protextil y Diseño Local), con VARIOS asistentes por taller (hoy es único: ROLES_ENCARGADO_UNICO incluye 7 y TALLERES_CLONABLES_ASISTENTE limita a 3 talleres). Cada asistente tiene los mismos permisos que el encargado del taller al que está asociado. Why: decisión del usuario 2026-10-12. Where: src/modules/admin/services/adminService.js, tallerAdminRepository.js (taller_disenadores, PK usuario_id), vales/services/valeBuzonService.js:183, valeHelpers.js, valeCatalogoService.js, public/modules/admin/js/{config/roles.js,actions/tallerPersonal.js}. Regla del usuario: pruebas livianas (no saturar la API local ni gastar tokens), preguntar en vez de suponer.

---

<a id="m11"></a>

## #11 Asistente: edición hacia abajo con cascada de quitas (sin cascada de altas)

*Decisión · 2026-10-12*

What: decisión del usuario 2026-10-12 (actualiza la anterior, mismo topic): los permisos del rol de asistente se editan solo HACIA ABAJO (subconjunto de los de su rol de encargado; agregar uno que el encargado no tiene = error en API y en la pestaña de roles del admin). Si se QUITA un permiso al rol del encargado, se quita en cascada (misma operación) a sus roles de asistente. Si se AGREGA un permiso al encargado, el asistente NO lo recibe: se agrega a mano. Why: "mismos permisos que su encargado" con flexibilidad controlada. Where: adminService.actualizarPermisosRol/crearRol, rolRepository, columna roles.hereda_de_rol_id (script asistentes_por_taller.sql). Plan: odd/tasks/asistentes-por-taller.md. Relacionado: [[asistente-roles-por-taller]] [[asistente-multi-taller]].

---

<a id="m12"></a>

## #12 Asistentes: roles nuevos por tipo de taller (no refactor del rol 7)

*Decisión · 2026-10-12*

What: enfoque recomendado para asistentes multi-taller: mantener rol 7 (Asistente de Diseño, hereda del 4) sin cambios y crear roles 11 (UV/3D, hereda 5), 12 (Protextil, hereda 9), 13 (Diseño Local, hereda 10) con columna roles.hereda_de_rol_id para validar permisos en API y UI de roles. Why: permisos viajan en el JWT por rol (rol_permisos); un rol 7 genérico obligaría a calcular permisos por taller. PROD tiene UN solo usuario rol 7, en el taller Diseño (dato del usuario 2026-10-12), así que no hay datos que migrar. Deploy: script SQL idempotente database/05_*.sql (import manual) ANTES del código; aditivo, rollback = código anterior. Relacionado: [[asistente-multi-taller]] [[asistente-permisos-heredados]].

---

<a id="m13"></a>

## #13 Plan: asistentes-por-taller (odd/asistentes-por-taller/tasks)

*Decisión · 2026-10-12*

Feature doc: odd/tasks/asistentes-por-taller.md on branch feature/asistentes-por-taller (from dev) in portal-empresarial. Source of truth is the file. Tasks: T1 SQL script asistentes_por_taller.sql (roles.hereda_de_rol_id, new roles for UV/3D, Protextil, Diseño Local by name, copy perms from parent, rol 7 child of 4); T2 backend admin validation + remove uniqueness + assign to any taller by role type; T3 backend vales treat 4 assistant roles as taller encargado; T4 admin frontend (error in roles tab, user form, taller personal); T5 vales frontend roles; T6 docs + light verification. Decisions: see [[asistente-multi-taller]] [[asistente-permisos-heredados]] [[asistente-roles-por-taller]]. Open question: cascade vs reject when parent role loses a permission. All tasks pending; no code yet.

---

<a id="m14"></a>

## #14 Implementado asistentes-por-taller (T1-T6) en rama feature/asistentes-por-taller

*Arquitectura · 2026-10-12*

What: rama feature/asistentes-por-taller (desde dev) con 5 commits: script database/05_asistentes_por_taller.sql (roles.hereda_de_rol_id + roles 11-13), validación/cascada de permisos en adminService.actualizarPermisosRol, claim JWT heredaDeRolId (tokenService.armarPayload, authService) y helpers esAsistente/rolEncargadoDe/esDeTaller en valeHelpers, frontend admin/vales data-driven, docs en .agents/modulos/admin/documentacion/asistentes_por_taller.md. Decisión: asistente de taller sin encargado => sin buzón y error 'El taller al que fuiste asignado no tiene un encargado.' (HTTP 500 con ese mensaje, patrón de responderError). Learned: IMPORTAR el script ANTES de desplegar (el login lee roles.hereda_de_rol_id); insertar hashes bcrypt por docker exec requiere UNHEX por expansión de $; el frontend NO se probó en navegador; crearRol no tiene campo padre (solo el script define asistentes); tokens viejos: rolId 7 = asistente de padre 4. Pendiente: revisión visual en navegador y PR (decisión del usuario). Ver [[asistente-roles-por-taller]] [[asistente-permisos-heredados]].

---

<a id="m16"></a>

## #16 Sesión del 2026-10-12

*Descubrimientos de sesión · 2026-10-12*

- Casi toda la lógica de "encargado del taller" pasa por valeCatalogoService.idEncargadoEfectivo; ahora el asistente se identifica por roles.hereda_de_rol_id y el claim JWT heredaDeRolId (tokens viejos: rolId 7 = asistente de padre 4).
- Taller sin encargado: idEncargadoEfectivo lanza 'El taller al que fuiste asignado no tiene un encargado.' (HTTP 500 con mensaje, patrón responderError); events.js lo captura y devuelve false.
- Login por script da 409 si hay sesión previa en sesiones_activas (borrar la fila en dev). En el navegador, la 1ª vez en /login a veces no entra: reintentar sin navegar durante la espera. Cookies separadas entre localhost y 127.0.0.1.
- Insertar hashes bcrypt vía docker exec sh -c rompe por $: usar archivo .sql o UNHEX.
- Extensión Chrome: requirió /chrome en la sesión para conectar.

---

<a id="m17"></a>

## #17 Plan: correlativo-documentos-supabase (odd/correlativo-documentos-supabase/tasks)

*Decisión · 2026-10-12*

Feature doc: odd/tasks/correlativo-documentos-supabase.md on branch fix/correlativo-documentos-supabase (from dev). Source of truth is the file. Naming scheme (user 2026-10-12): vale PDF {corr}_CREACION, _AUTORIZACION, _CORRECCION_PRE_AUTORIZACION_X; attachments {corr}_IMAGEN|PDF_CREACION|CORRECCION_X; proposals {corr}_PROPUESTA_{taller}_X (last number = final, no _FINAL) and {corr}_PROPUESTA_FUSION; X restarts at 1 per stage; MOD- same rules with prefix; taller codes DISENIO, DISENIO_UV3D, PROTEXTIL, DISENIO_{tienda code}. Ignore admin Crear Vale tool. Remove regenerarPdf call in aprobarGeneral (vestigial since correcciones #7; never used in prod). Verified: no re-authorization, no repeated fusion. Tasks T1 core naming, T2 vale PDFs, T3 attachments, T4 proposals+fusion, T5 docs/verification. Storage: flat public bucket, upsert:false, names unique; DB stores full URLs (vales.pdf_url, vale_propuestas.url, vale_documentos.ruta, vales.propuesta_general_url).

---

<a id="m18"></a>

## #18 Nombres de archivos en Supabase: esquema, regla del taller nuevo y verificación E2E

*Patrón · 2026-10-12*

What: los archivos subidos a Supabase se nombran con el correlativo del vale (src/core/files/nombreArchivo.js; rama fix/correlativo-documentos-supabase; plan odd/tasks/correlativo-documentos-supabase.md; doc .agents/modulos/vales de arte/documentacion/correlativo_documentos_supabase.md). Esquema: {corr}_CREACION, _AUTORIZACION, _CORRECCION_PRE_AUTORIZACION_X; adjuntos {corr}_IMAGEN|PDF_CREACION|CORRECCION_X; propuestas {corr}_PROPUESTA_{taller}_X (la última X es la final, no hay _FINAL) y {corr}_PROPUESTA_FUSION; admin {corr}_CORRECCION_CREACION|AUTORIZACION_ADMIN_X (sin supervisor = CREACION, con supervisor = AUTORIZACION); MOD- mismas reglas con prefijo MOD-.
IMPORTANTE (decisión del usuario 2026-10-12): al agregar un NUEVO TALLER hay que agregarlo en la función codigoTaller de nombreArchivo.js (hoy: Diseño→DISENIO, Diseño UV/3D→DISENIO_UV3D, Protextil→PROTEXTIL, 'Diseño Local - XXX'→DISENIO_XXX); si no, entregar una propuesta con archivo lanza un error explicativo.
Learned: numeración de adjuntos de corrección cuenta también los quitados (se borran de Storage tras el commit, upsert:false) => saltos por diseño. Recuperación de huérfanos solo en solicitar-modificacion (MOD-): si el nombre ya existe y no hay vale con ese correlativo, borra el huérfano y reintenta una vez. Supabase responde "The resource already exists" con HTTP 400 (NO 409): esDuplicado usa regex /already exists/i. E2E real 2026-10-12 en bucket de prueba: creación, 2 correcciones, autorización, propuesta Protextil, modificación MOD-, herramienta admin y huérfanos PASS (21 objetos esperados). Notas de API: supervisor debe llamar POST /api/vales/:id/visto antes de autorizar; vale de un solo taller: entregar pasa a PENDIENTE_CONFIRMACION (no hay segunda entrega por revisar); solicitar-modificacion devuelve el vale original; talleresIds como string JSON "[3]". Fusión multitaller NO probada (el usuario la reescribirá). Dev DB quedó con vales 713-716 y filas 14-15 de vale_pdf_generados. Relacionado: [[asistente-roles-por-taller]].

---

<a id="m19"></a>

## #19 Atraso de vales por día de calendario (UTC-6)

*Decisión · 2026-10-12*

What: el atraso de un vale se calcula por día de calendario en hora de Guatemala (UTC-6) usando solo la FECHA de fecha_entrega (rama fix/calculo-atraso-vale, commit 3768a21; valeHelpers.calcularAtraso(vale, ahora), valeRepository.listarAtrasadosSinNotificar con DATE(fecha_entrega) < hoy UTC-6). Regla (decisión del usuario 2026-10-12): todo el día de entrega = 'Hoy' (venceHoy = vale vivo y fecha_entrega == hoy); desde las 00:00 del día siguiente atrasado con 1d, luego 2d, etc. Vales congelados/terminales nunca muestran 'Hoy'. Why: antes se comparaban instantes: los vales nuevos guardan fecha_entrega 'YYYY-MM-DD 23:59:59' (el 'Hoy' salía al día siguiente y el 1d dos días después) y los viejos guardan la hora de ingreso. Learned: valeRepository.js es LF, valeHelpers.js y el .md son CRLF; valeRepository no puede importar hoyISO de valeHelpers (require circular), usa ahoraUTC6 de core/calendario. Verificado con serie de 11 vales (+1 a -9 días, ambos formatos) contra la API real en una instancia en puerto 3100; datos restaurados.

---

<a id="m25"></a>

## #25 Compresión PDF: bug JPEG gris de 3 canales dañaba máscaras SMask

*Error corregido · 2026-10-13*

**What**: En VALE 5 el camión de bomberos salía desteñido tras la Prueba 3.
**Why/Root cause**: sharp emite JPEG de 3 canales aunque la entrada raw sea de 1 canal; el PDF lo declaraba DeviceGray, así que el visor leía mal la máscara de transparencia (SMask, objeto 38, alfa suave) y la imagen CMYK principal quedaba semitransparente.
**Fix**: en scripts/compresion-pdf/comprimirPdf.js forzar .toColourspace('b-w') para gris y verificar que metadata().channels coincida con el ColorSpace declarado, si no omitir la imagen. Diff medio VALE 5 p1: 4.43 -> 1.15 (p2: 10.34 -> 1.36).
**Learned**: verificar siempre render + diff numérico contra el original; el tamaño solo no detecta imágenes corruptas. Prueba 3 elegida por el usuario (q70, máx 1200 px, sin PieceInfo); no importa perder edición en Illustrator. (2026-10-16: el usuario pasó a probar el nivel 2, ver nota discovery/compresion-pdf-nivel2-muestras.)

---

<a id="m26"></a>

## #26 BACKLOG: compresión de PDF de propuestas (pendiente de muestras)

*Decisión · 2026-10-13*

> Reemplazada por la nota #70.

**What**: Compresión de PDF de propuestas del diseñador puesta en pausa por el usuario (2026-10-13); SÍ hay que operarla. Rama feature/compresion-pdf-propuestas existe vacía (sin commits); scripts de prueba quedaron SIN trackear en scripts/compresion-pdf/ (comprimirPdf.js, probar.js, inspeccionar*.js, diccionario.js, exp-v5.js) en el working tree de dev.
**Why**: diseñadores suben PDF de ~15 MB; límite actual 5 MB (vales/routes.js multer, fileSignature.js, dropzone.js). Esperando muestras variadas de distintos diseñadores/programas (10-15 PDFs) para calibrar.
**Decisión tomada**: nivel Prueba 2 o 3 (sin PieceInfo de Illustrator + Flate + JPEG q85 / q70 máx 1200px); no importa perder edición en Illustrator; fallback al original si falla (sin detección visual en Hostinger); subir límite a ~30 MB; opcional guardar original+comprimido la primera semana.
**Where**: ver [[discovery/compresion-pdf-propuestas]] para hallazgos y el bug del JPEG gris de 3 canales (SMask).
**Next**: recibir muestras, regresión con los 6 vales + nuevos, integrar en src/core/files, subir límite, pedir a diseñadores desmarcar "Preservar capacidades de edición de Illustrator".

---

<a id="m28"></a>

## #28 Plan: asistentes-asignables (odd/asistentes-asignables/tasks)

*Decisión · 2026-10-13*

Archivo: odd/tasks/asistentes-asignables.md. Rama feature/asistentes-asignables SOLO LOCAL (no pusheada), EN ESPERA (el usuario dijo 'ignoremos esto' tras la duda de autoaprobación; no borrar).
**Cambio**: usuarioValeRepository.listarDisenadoresPorEncargado y listarTodosLosDisenadores incluyen roles con hereda_de_rol_id (asistentes de cualquier taller) además del rol 6. Lo usan asignar/revisar, GET /disenadores, carga-trabajo y reportes.
**Caso de uso del usuario**: pasar a las diseñadoras de Protextil al rol 'Asistente de Protextil' para que se autoasignen vales y sigan siendo asignables.
**Pruebas locales OK (API, varias sesiones)**: encargado asigna a asistente; asistente se autoasigna y asigna a diseñador; aislamiento entre talleres; reasignar al revisar; revisión hecha POR una asistente (desaprobar/reasignar/aprobar con propuesta); reportes (GET /reportes exige vales.ver_reportes, solo Admin en seed); cambio de rol por BD SIN relogin: se aplica al renovarse el token de acceso (≤15 min, relee rol de la BD), con 403 inmediato con el token viejo.
**Comportamiento a recordar**: una asistente puede aprobar su PROPIO trabajo (igual que la encargada).
**Pendiente**: decidir lo de autoaprobación y abrir PR. Docs: correcciones_54_asistentes_asignables.md.

---

<a id="m37"></a>

## #37 RUNBOOK: quitar un taller de un vale enviado por error (SQL en PROD)

*Patrón · 2026-10-14*

**What**: Procedimiento para quitar un taller de un vale que el asesor mandó por error a 2+ talleres. PROBADO EN LOCAL (MySQL) Y EJECUTADO CON ÉXITO EN PROD (2026-10-14, vale GT-MTC-1026-68). Usar cuando el usuario lo pida de nuevo: dar la consulta de diagnóstico, esperar el resultado que pegue, y dar los UPDATE con los ids reales. La ejecución en PROD la hace SIEMPRE el usuario a mano (nunca yo).
**Resultado real**: vale id 68, csv '1,2'; fila 65 Diseño (taller 1, ASIGNADO a <persona>) se quedó; fila 66 Diseño UV/3D (taller 2, VERIFICANDO_ADJUNTOS y luego ADJUNTOS_RECHAZADOS con 1 mensaje, sin diseñador, 0 propuestas) se retiró con los 2 UPDATE con guardas. El usuario confirmó: 'corregido, todo salió bien'. Esto confirma que la sintaxis funciona en la base de PROD (MariaDB) incluido el estado ADJUNTOS_RECHAZADOS.
**Why**: pasa seguido (asesores se equivocan de taller); el usuario pidió tener el proceso a mano.
**Where**: tablas `vale_talleres` (id, vale_id, taller_id, disenador_id, estado_id, activo, adjuntos_vence_en...) y `vales.talleres_solicitados` (CSV de ids de taller). Esquema verificado en el dump de PROD del 12/10 (sin triggers; solo UNIQUE en vales.correlativo). La consulta de diagnóstico textual está en la nota `pattern/quitar-taller-consulta-diagnostico`.
**Learned (hechos verificados en código)**:
1. Dos fuentes de talleres: CSV `vales.talleres_solicitados` (único antes de autorizar) y filas `vale_talleres` (se crean al autorizar). Hay que dejar AMBAS coherentes.
2. TODAS las lecturas filtran `vt.activo = 1` (buzones, capacidad, vigilantes, MOD- usa filas activas del original): se retira con SOFT-DELETE `activo = 0`, nunca DELETE (hay historial y vale_taller_mensajes colgando). Ninguna función de la app pone activo=0: el camino es respetado por las consultas pero no ejercitado por la app.
3. Antes de autorizar (ESPERANDO_AUTORIZACION/RECHAZADO) no hay filas: basta `UPDATE vales SET talleres_solicitados='<id>'` o que el asesor use Corregir.
4. `_recalcularEstadoVale` solo corre al APROBAR un taller: si el taller que queda YA estaba APROBADO y se quita el pendiente, el vale queda atascado (corregir vales.estado a mano). Con un solo taller activo, al aprobarse pasa DIRECTO a PENDIENTE_CONFIRMACION (sin fusión) y su propuesta queda como propuesta_general_url (probado).
5. ADJUNTOS_RECHAZADOS: corre un plazo (horas laborales desde el primer rechazo, `adjuntos_vence_en`); si vence con la fila activa, `adjuntosWatcher` (cada 60 s) BORRA EL VALE COMPLETO. Desactivar la fila detiene ese borrado y los avisos (probado con plazo vencido). El mensaje queda como historial.
6. El cambio por BD no emite eventos: el encargado del taller quitado deja de ver el vale al recargar; su campana puede conservar el aviso de 'autorizado'. Libera el cupo diario del taller quitado.
7. NO a mano: vale ya en APROBADO_DEPARTAMENTO/PENDIENTE_CONFIRMACION/RECIBIDO, modificación (MOD-) involucrada, el taller ya entregó propuesta/EN_REVISION/APROBADO, o es el único taller activo.
**PASO 1 - Diagnóstico (solo lectura)**: correr la consulta de la nota `pattern/quitar-taller-consulta-diagnostico` con el correlativo en `SET @correlativo = '...'`. Devuelve una fila por taller con `recomendacion` (AUN SIN AUTORIZAR / ESTA FILA YA ESTA DESACTIVADA / NO A MANO / NO QUITAR único taller / POSIBLE si ASIGNADO,EN_PROCESO,EN_PAUSA (avisar al diseñador) / SEGURO si VERIFICANDO_ADJUNTOS,ADJUNTOS_RECHAZADOS,ADJUNTOS_RESPONDIDOS,PENDIENTE_ASIGNACION) y `riesgo_de_atasco`. Nombres de estados: estados_taller = PENDIENTE_ASIGNACION, ASIGNADO, EN_PROCESO, EN_PAUSA, EN_REVISION, APROBADO, VERIFICANDO_ADJUNTOS, ADJUNTOS_RECHAZADOS, ADJUNTOS_RESPONDIDOS; estados_vale = ESPERANDO_AUTORIZACION, CREADO, APROBADO_DEPARTAMENTO, PENDIENTE_CONFIRMACION, RECIBIDO, SOLICITANDO_MODIFICACION, MODIFICADO, RECHAZADO, CONFIRMADO.
**PASO 2 - Respaldo**: `SELECT * FROM vale_talleres WHERE id=<fila>;` y `SELECT id, correlativo, talleres_solicitados FROM vales WHERE id=<vale>;`. Re-correr el diagnóstico justo antes de aplicar.
**PASO 3 - Aplicar (versión con guardas; cada UPDATE debe afectar EXACTAMENTE 1 fila; si el primero da 0, NO seguir y volver a diagnosticar)**:
START TRANSACTION;
UPDATE vale_talleres SET activo = 0 WHERE id = <fila_a_quitar> AND vale_id = <vale_id> AND taller_id = <taller_a_quitar> AND activo = 1 AND disenador_id IS NULL AND estado_id IN (SELECT id FROM estados_taller WHERE nombre IN ('VERIFICANDO_ADJUNTOS','ADJUNTOS_RECHAZADOS','ADJUNTOS_RESPONDIDOS','PENDIENTE_ASIGNACION'));
UPDATE vales SET talleres_solicitados = '<ids_que_se_quedan_csv>' WHERE id = <vale_id> AND correlativo = '<correlativo>' AND talleres_solicitados = '<csv_actual>';
COMMIT;
(Probado: con diseñador asignado o en revisión afecta 0 filas; sin trabajo afecta 1; repetido sobre fila ya desactivada afecta 0.) Si el taller a quitar YA tiene diseñador asignado (ASIGNADO/EN_PROCESO) la guarda lo niega: decidirlo aparte (avisar al diseñador; quitar la condición disenador_id IS NULL y ampliar estados solo a conciencia).
**PASO 4 - Verificar**: re-correr el diagnóstico: la fila quitada debe decir 'ESTA FILA YA ESTA DESACTIVADA' y la que queda 'NO QUITAR: es el unico taller activo'.
**DESHACER**: UPDATE vale_talleres SET activo = 1 WHERE id = <fila> AND vale_id = <vale_id>; UPDATE vales SET talleres_solicitados = '<csv_original>' WHERE id = <vale_id>;
**Aún no probado**: que el asesor abra la conversación (GET /mensajes?tallerId) del taller quitado; reportes de rendimiento por taller con filas inactivas; casos con diseñador ya asignado en el taller a quitar (la guarda los niega).

---

<a id="m38"></a>

## #38 SQL textual: consulta de diagnóstico para quitar un taller de un vale

*Patrón · 2026-10-14*

**What**: Consulta de DIAGNÓSTICO (solo lectura) textual, lista para copiar, del runbook `discovery/quitar-taller-de-vale-por-bd` (ver esa nota para el procedimiento completo, los UPDATE con guardas, cómo deshacer y los casos NO a mano). Probada en MySQL local con 10 casos; el usuario la corrió en PROD con éxito (vale GT-MTC-1026-68).
**Why**: el usuario quiere tenerla a mano para cada vez que un asesor mande un vale a talleres equivocados.
**How to use**: poner el correlativo en la primera línea y ejecutar en phpMyAdmin. Si la herramienta corre una sentencia a la vez, reemplazar `@correlativo` por el código entre comillas en el WHERE.
**SQL**:
SET @correlativo = 'AQUI-EL-CODIGO-DEL-VALE';

SELECT base.*,
  CASE
    WHEN estado_vale IN ('ESPERANDO_AUTORIZACION','RECHAZADO')
      THEN 'AUN SIN AUTORIZAR: no hay filas de taller; basta cambiar talleres_csv (o que el asesor lo corrija)'
    WHEN vale_taller_id IS NULL THEN 'REVISAR: el vale no tiene filas de taller'
    WHEN fila_activa = 0 THEN 'ESTA FILA YA ESTA DESACTIVADA'
    WHEN es_modificacion = 'SI' OR modificaciones_del_vale IS NOT NULL
      THEN 'NO A MANO: hay una modificacion de por medio'
    WHEN estado_vale NOT IN ('CREADO','MODIFICADO')
      THEN CONCAT('NO A MANO: el vale ya esta en ', estado_vale)
    WHEN otros_talleres_activos = 0 THEN 'NO QUITAR: es el unico taller activo'
    WHEN propuestas_subidas > 0 OR estado_taller IN ('EN_REVISION','APROBADO')
      THEN 'NO A MANO: este taller ya entrego o fue aprobado'
    WHEN estado_taller IN ('ASIGNADO','EN_PROCESO','EN_PAUSA')
      THEN 'POSIBLE: avisar antes al disenador, su asignacion desaparece'
    WHEN estado_taller IN ('VERIFICANDO_ADJUNTOS','ADJUNTOS_RECHAZADOS','ADJUNTOS_RESPONDIDOS','PENDIENTE_ASIGNACION')
      THEN 'SEGURO: este taller aun no ha trabajado el vale'
    ELSE 'REVISAR A MANO'
  END AS recomendacion,
  IF(fila_activa = 1 AND otros_talleres_activos > 0 AND otros_ya_aprobados = otros_talleres_activos,
     'SI: el otro taller ya esta aprobado; despues hay que corregir el estado general', 'no') AS riesgo_de_atasco
FROM (
  SELECT
    v.id                    AS vale_id,
    v.correlativo,
    ev.nombre               AS estado_vale,
    v.talleres_solicitados  AS talleres_csv,
    IF(v.vale_original_id IS NULL, 'no', 'SI') AS es_modificacion,
    (SELECT GROUP_CONCAT(m.correlativo) FROM vales m WHERE m.vale_original_id = v.id) AS modificaciones_del_vale,
    IF(v.propuesta_general_url IS NULL, 'no', 'SI') AS tiene_propuesta_general,
    IF(v.fusionado_en IS NULL, 'no', 'SI')          AS fusionado,
    vt.id                   AS vale_taller_id,
    vt.activo               AS fila_activa,
    t.id                    AS taller_id,
    t.nombre                AS taller,
    et.nombre               AS estado_taller,
    d.nombre                AS disenador_asignado,
    (SELECT COUNT(*) FROM vale_propuestas p
       WHERE p.vale_id = v.id AND p.disenador_id = vt.disenador_id)           AS propuestas_subidas,
    (SELECT COUNT(*) FROM vale_taller_mensajes x WHERE x.vale_taller_id = vt.id) AS mensajes_taller_asesor,
    (SELECT COUNT(*) FROM vale_talleres o
       WHERE o.vale_id = v.id AND o.activo = 1 AND o.id <> vt.id)             AS otros_talleres_activos,
    (SELECT COUNT(*) FROM vale_talleres o JOIN estados_taller eo ON eo.id = o.estado_id
       WHERE o.vale_id = v.id AND o.activo = 1 AND o.id <> vt.id
         AND eo.nombre = 'APROBADO')                                          AS otros_ya_aprobados
  FROM vales v
  JOIN estados_vale ev        ON ev.id = v.estado_id
  LEFT JOIN vale_talleres vt  ON vt.vale_id = v.id
  LEFT JOIN talleres t        ON t.id = vt.taller_id
  LEFT JOIN estados_taller et ON et.id = vt.estado_id
  LEFT JOIN usuarios d        ON d.id = vt.disenador_id
  WHERE v.correlativo = @correlativo
) base
ORDER BY base.fila_activa DESC, base.vale_taller_id;
**Columnas que devuelve**: vale_id, correlativo, estado_vale, talleres_csv, es_modificacion, modificaciones_del_vale, tiene_propuesta_general, fusionado, vale_taller_id, fila_activa, taller_id, taller, estado_taller, disenador_asignado, propuestas_subidas, mensajes_taller_asesor, otros_talleres_activos, otros_ya_aprobados, recomendacion, riesgo_de_atasco. Ignorar `riesgo_de_atasco` cuando `recomendacion` no sea SEGURO ni POSIBLE.

---

<a id="m54"></a>

## #54 Plan: merge-reportes-gerencia-en-dev (odd/merge-reportes-gerencia-en-dev/tasks)

*Decisión · 2026-10-14*

Archivo: odd/tasks/merge-reportes-gerencia-en-dev.md. Rama merge/reportes-gerencia-en-dev (desde origin/dev; SIN upstream a propósito; commits: plan 08f93bc, merge 100b44c, docs fa9ec63, etiquetas 411f6cb, PDF obligatorio 92af54d, más el de la segunda ronda). NO pusheada, NO subir a PROD sin orden. La rama original feature/reportes-gerencia NO se tocó.
**Resuelto**: 13 archivos en conflicto; el dueño confirmó que Rendimiento, Encontrar vale y 'Ver propuesta' de fila DESAPARECEN. Correcciones manuales: prepararPipeline() reinsertado en obtenerBuzon; soporte de asistentes en pipeline de atrasados vigentes, calendario del buzón (backend+frontend) y propuesta del taller; CLAUDE.md (Gerente).
**Segunda ronda (2026-10-14)**: el bucket de Storage local es de PRUEBAS (vales_de_arte_TEST). Decisiones del dueño: para una propuesta solo es obligatorio el PDF; una propuesta solo con enlaces NO es válida (limpiado código muerto en valeTallerService.entregar, encargado.js, textos y script 08); etiqueta '· Asistente' para TODOS los asistentes (etiquetaNombre usa hereda_de_rol_id; script scripts/reportes/etiquetasAsistentes.js). La regla de la FUSIÓN (basta archivo o ≥1 enlace) NO se tocó: pendiente de confirmar con el dueño si debe exigir también el archivo.
**Verificado con archivos reales (28/28)**: flujo completo de un taller y de dos talleres con fusión hecha por un asistente (crear con fechas de dev -> autorizar -> adjuntos -> asignar -> comenzar -> entregar PDF+nota+enlace -> revisar -> fusionar PDF -> confirmar); nombres de objeto con correlativo y taller; PDF accesibles en Storage; rechazos de no-PDF y de entrega sin PDF. Navegador: panel de nota/enlaces del visor seguro (noopener, HTML escapado), modal de crear vale con fechas de dev, vista móvil de buzón y reportes. Concurrencia: dos asignaciones simultáneas -> una gana, otra 'se está procesando'.
**Hallazgo PREEXISTENTE en dev (no del merge)**: dos creaciones simultáneas con la misma idempotencyKey crean DOS vales (valeCreacionService.crearVale revisa la clave antes de la cola de creación y la registra al final; una responde 409 pero el duplicado ya existe). Sin cambios; ofrecer arreglo aparte (mover la comprobación dentro de conColaDeCreacion).
**Gotchas**: el visor de PDF de Chrome dentro de un iframe corta la conexión de la automatización con la pestaña (no es bug del portal). Scripts de BD que la rama necesita en PROD antes de desplegar (por nombre): reportes_gerente, quitar_rendimiento (borra vales.ver_gerencia), cupo_talleres, propuesta_nota_enlaces. Mis ramas de permisos y push chocan con esta.
**Pendiente**: decidir regla de fusión, pushear la rama, orden de merge con mis ramas, renumerar mi correcciones_53, decidir si se arregla la idempotencia de crearVale.

---

<a id="m56"></a>

## #56 Fusión exige PDF e idempotencia de crearVale serializada por key

*Decisión · 2026-10-15*

**What**: Rama merge/reportes-gerencia-en-dev (pusheada a origin con su propio nombre, NO a dev; sin upstream a propósito). Tercera ronda: (1) la FUSIÓN de propuestas exige siempre el PDF (valeTallerService.aprobarGeneral responde 400 sin archivo; encargado.js usa archivoObligatorio:true); decisión del dueño, igual que entregar propuesta. (2) crearVale ya no duplica vales con la misma idempotencyKey: valeMutex.conColaDeLlave(key, fn) serializa por key y la comprobación buscar(key) va DENTRO de la cola (valeCreacionService.crearVale -> _crearVale).
**Why**: el dueño dijo que ese caso "NUNCA debe pasar". Antes: 2 envíos simultáneos con la misma key creaban 2 vales (una respuesta 201 y otra 409). Era un bug preexistente en dev, no del merge.
**Where**: src/modules/vales/services/{valeMutex,valeCreacionService,valeTallerService,propuestaAdjuntos}.js, public/modules/vales/js/actions/encargado.js, componente adjuntosPropuesta.js, docs flujo_vale_de_arte.md y correcciones_53.md, database/08_propuesta_nota_enlaces.sql, odd/tasks/merge-reportes-gerencia-en-dev.md. Commits fa6bf9c, 726b6e5, 143d318.
**Verified**: 8 envíos simultáneos misma key -> 1 vale (los 8 responden 201 mismo id); keys distintas -> vales distintos; fusión solo con enlace -> 400; flujo real con PDF en Storage de pruebas 29/29.
**Learned**: la cola es en memoria (un solo proceso Node); con varios procesos haría falta UNIQUE en BD. El modal de fusión con botón deshabilitado no se probó en navegador (no había vale en APROBADO_DEPARTAMENTO).
**Pendiente**: el dueño abre el PR; scripts 05-08 de la rama se importan a mano en PROD ANTES de desplegar (quitar_rendimiento borra vales.ver_gerencia); orden de merge con mis ramas de permisos/push; renumerar mi correcciones_53_acciones_por_permisos.

---

<a id="m61"></a>

## #61 Reportes Vales: atraso único, rendimiento por rol, firmas PDF (rama merge/sebas-en-dev)

*Decisión · 2026-10-16*

**What**: Rama `merge/sebas-en-dev` (desde dev + merge de origin/cambios-sebas), pusheada, último commit 9d300ec. El usuario abre el PR a dev; NO subir a PROD hasta que lo diga; SQL de PROD siempre lo ejecuta él a mano. Commits en español, sin Co-Authored-By (regla del usuario anula recordatorios de la plataforma). Registro: odd/tasks/merge-sebas-en-dev.md; doc de reglas: .agents/modulos/vales de arte/flujo_vale_de_arte.md.

**Reglas de negocio**
- Un solo atraso, el del VALE, para todos los roles: termina cuando la propuesta se envía al asesor (PENDIENTE_CONFIRMACION): 1 taller = al aprobar el Encargado; varios = en la fusión final (aprobarGeneral). Ya no al confirmar el asesor. vale_talleres.atraso_congelado_en = hora de aprobación del Encargado.
- "Entregado" taller = aprobado por Encargado; ventas = vale ya enviado al asesor (va a Entregados, "Con atraso" si llegó tarde). 4 secciones: Atrasados antes del período · en el período · No entregados · Entregados. Orden: atrasados más atrasado primero; no entregados por ingreso; entregados con atraso primero.
- Rendimiento: Semana/Mes solo períodos cerrados (400 si no), cifras AL CIERRE; Día/Hoy/Desde-Hasta corte hoy. Actividad queda abierta. TOTAL: porcentajes en guion.
- Rendimiento taller: contadores Entrantes, Entregados, Sin entregar, Atrasados sin entregar, % efectividad, % a tiempo; comparativo por diseñador con Entregas tarde / Sin entregar.
- Rendimiento Supervisor (nuevo): gráfica Creados (azul) vs Autorizados (verde), % = autorizados/creados; comparativo por asesor: Creados, Autorizados, % autorización, % a tiempo, Recibidos sin atraso, Recibidos con atraso, Sin recibir (TOTAL con % en guion). Verificado sept al cierre vs BD: 20/18/12+2/6.
- PDFs de reportes (valeReportePdfService.generar, único generador): firmas en el pie de la última página (línea y=40; izquierda nombre de quien imprime, derecha "Jefe Inmediato" Title Case, tamaño 7); LIMITE_INFERIOR = MARGIN+26 reservado en todas las páginas para no crear hoja extra.

**PROD**: importar ANTES de desplegar, a mano: reportes_gerente, quitar_rendimiento, cupo_talleres, propuesta_nota_enlaces, atraso_taller (database/06_atraso_taller.sql, idempotente, SET time_zone -06:00; paso 3 ya recalcula el atraso congelado de vales llegados a PENDIENTE_CONFIRMACION). Cambia el atraso final de históricos (MTC-AJ-27 1d→0).

**Pendiente**: (1) usuario pidió script SQL para "recalcular atraso de vales atrasados": le pregunté si A) script aparte que repite paso 3 con reporte, B) resetear atraso_notificado_en en abiertos atrasados, C) otra; sin respuesta. El atraso de vales abiertos se calcula al vuelo, no hay columna. (2) Contador "Atrasados" del Buzón de Asesor/Supervisor aún cuenta vales ya enviados al asesor (preguntado, sin respuesta). (3) KPI "Sin propuesta" (sinPropuestaAhora) sin tocar. (4) Pantalla Rendimiento no colorea % individuales (solo PDF). (5) Orden de merge con feature/acciones-frontend-por-permisos (choca en sidebar.js/socket.js/buzon.js) lo decide el usuario.

**Learned**: no probé la tabla en pantalla en navegador (solo API/PDF). Servidor local: reiniciar matando el proceso en :3000. Tablas vales usan estado_id (join estados_vale). Chrome no inspecciona PDFs: verifico extrayendo texto con pdf-lib.

---

<a id="m63"></a>

## #63 Diseño fix/multitaller: ver propuestas entre talleres + aviso al aprobar

*Decisión · 2026-10-16*

**What**: Decisiones acordadas el 2026-10-16 para la rama fix/multitaller (solo Diseño, Diseño 3D, Protextil; Diseño Local fuera). AÚN NO IMPLEMENTADO ni autorizado a implementar.
**Decisiones**: (1) Regla configurable talleres.comparte_propuestas (simétrica: ambos talleres en 1), sin hardcodear nombres; Diseño/3D/Protextil=1, Diseño Local=0; script idempotente en database/. (2) SIN bloqueo entre talleres. (3) Aviso SOLO cuando el encargado APRUEBA la propuesta de un taller; va por valeEvents.notificar a salas de talleres hermanos y queda en el centro de notificaciones. (4) Reciben aviso y signo rojo: encargado, asistentes y diseñador ASIGNADO del taller hermano (no los demás diseñadores). (5) Signo rojo '?' sobre el vale en el buzón con tooltip estructurado; desaparece por usuario al ABRIR la propuesta del otro taller (tabla nueva 'visto'). (6) Ver propuesta = PDF + nota + enlaces, solo lectura, última aprobada de cada hermano; hermano no aprobado => 'En trabajo' sin archivo. (7) Ven la sección: encargado, diseñadores y asistentes. (8) Endurecimiento del backend (obtenerDetalle y GET /:id/propuesta filtrando por taller) DESCARTADO por el usuario: datos no sensibles; no hacerlo.
**Edge cases a cubrir**: desaprobar/reasignar, vale_propuestas sin taller_id (propuestas huérfanas al reasignar diseñador), vale de un solo taller, taller quitado (activo=0), vale MOD- (solo hermanos del MOD-), flag cambiado con vales en vuelo (evaluar al leer), autoaprobación del encargado.
**Where**: valeTallerService (aprobar), valeDetalleService, valeBuzonService, events.js, public/modules/vales/js (buzon, visorDocumento, actions/encargado.js, disenador.js).

---

<a id="m64"></a>

## #64 Plan: multitaller-propuestas-compartidas (odd/multitaller-propuestas-compartidas/tasks)

*Decisión · 2026-10-16*

Archivo: odd/tasks/multitaller-propuestas-compartidas.md (el archivo tiene el detalle completo). Rama fix/multitaller, NO pusheada. Estado 2026-10-16: T1-T5 hechas, falta verificar en navegador la última corrección (dad15c5) tras reiniciar el servidor y abrir el PR a dev (decisión del usuario). NO subir a PROD sin orden; el SQL de PROD lo ejecuta el usuario a mano.
Commits: 8179c8a (BD: database/09_comparte_propuestas.sql + tabla vale_propuestas_otros_vistos), 8242da1 (lectura + endpoint visto), 0b60266 (aviso + indicador buzón), 5129596 (frontend), 9acc005 (tooltip fixed en body), 34f5f12 (área táctil 44px), 185fbc4 (Escape), dad15c5 (propuestasOtrosAplica: ícono solo si aplica la regla), 5d98a98 (docs flujo §14 + CLAUDE.md + notas PROD).
Decisiones del usuario: comparte_propuestas simétrica, sin bloqueo, aviso solo al aprobar el encargado a encargado+asistentes+diseñador asignado del hermano, '?' rojo por usuario con 'visto' al abrir; vales viejos: el '?' aparece igual (en PROD solo hay 1 vale en proceso y nadie entregó propuesta); endurecer backend DESCARTADO; admin recibe 2 toasts (no se toca); botón flotante naranja tapa último ícono en celular (preexistente, no incluido).
Prod: importar 09 ANTES de desplegar; comprobar nombres exactos de talleres en PROD (si no coinciden, flag queda en 0 y la feature queda apagada); reiniciar servidor.
Contraseñas dev: ver topic dev/password-disenadores.

---

<a id="m65"></a>

## #65 Compresión PDF nivel 2 validada visualmente en 14 muestras

*Descubrimiento · 2026-10-16*

**What**: Nivel 2 (sin PieceInfo + Flate + JPEG q85, sin reescalar) corrido sobre las 14 muestras de Desktop/MUESTRAS VALES DE ARTE; resultados en Desktop/PRUEBAS_COMPRESION (VALE_N_Prueba_2.pdf) y comparación original|comprimido|mapa de diferencia en PRUEBAS_COMPRESION/comparacion_nivel2. Total 601.84 -> 39.18 MB (-93.5%).
**Why**: reabrir el backlog de compresión; rama feature/compresion-pdf-propuestas reapuntada a dev (e61d502), worktree .claude/worktrees/compresion-pdf, commit 31cc6b0 con los scripts (probar-muestras.js, niveles.js).
**Where**: scripts/compresion-pdf/. Render con PyMuPDF en venv fuera del repo (no hay pdftoppm/gs); diferencia por bloques 24px, máx 15.6 (VALE 5), resto <12.
**Learned**: VALE 5 (camión de bomberos) OK, sin deterioro visual ni de SMask. VALE 7 y 13 son el mismo archivo. VALE 11 (10.16 MB) y VALE 12 (11.31 MB, 0 imágenes procesadas) quedan pesados: sus imágenes no son Flate simple/8bpc, el nivel 2 no las toca. Pendiente: soportar esos casos si se quiere bajarlos.

---

<a id="m66"></a>

## #66 Decisión: nivel 2 es el nivel final de compresión de PDF

*Decisión · 2026-10-16*

> Reemplazada por la nota #70.

**What**: El usuario eligió la Prueba 2 (sin PieceInfo de Illustrator + Flate + JPEG q85, sin reescalar) como nivel FINAL de compresión de PDF de propuestas (2026-10-16). Reemplaza la preferencia previa por la Prueba 3.
**Why**: validada visualmente en las 14 muestras (VALE 5 incluido), -93.5% de peso total, sin deterioro visible; la Prueba 3 (q70, máx 1200px) no se validó en las muestras nuevas y es más agresiva.
**Where**: scripts/compresion-pdf/niveles.js (nivel 2), rama feature/compresion-pdf-propuestas.
**Learned**: pendiente integrar en src/core/files y revisar el límite de 5 MB; VALE 11 y 12 quedan ~10-11 MB porque sus imágenes no son Flate simple 8bpc.

---

<a id="m68"></a>

## #68 Sesión del 2026-10-16

*Descubrimientos de sesión · 2026-10-16*

- Hoy el backend ya devuelve a cualquiera con acceso al vale TODAS las propuestas (obtenerDetalle) y GET /:id/propuesta no valida taller; URLs de Supabase públicas. Usuario decidió NO endurecer (datos no sensibles).
- vale_propuestas no tiene taller_id; el taller se deduce por disenador_id (si el encargado autoentrega, disenador_id = el encargado). Una fila APROBADA nunca sale de APROBADO.
- valeEvents.notificar expande taller:<id> a encargado+asistentes y disenador:<id> a un usuario; excluye al actor y deduplica.
- Tooltip dentro de td sticky queda tapado por filas siguientes (cada td es un stacking context): se movió a <body> con position:fixed.
- resize_window del Chrome tool no cambia el viewport: vista celular = iframe same-origin de 390px. La tool bloquea salidas JS con URLs con query string.
- Dos sesiones simultáneas posibles manejando un usuario por curl con su cookie jar (sirve para probar tiempo real).
- Botón flotante naranja (.btn-carga-trabajo) tapa ~17px del último ícono de acciones en celular: PREEXISTENTE, no incluido (fix sugerido: padding-right 56px en .buzon-table td.acciones-cell en el @media móvil).
- Admin recibe 2 toasts al aprobar (el normal + el de PROPUESTA_COMPARTIDA): conocido, no tocado.
- Tabla de usuarios se llama usuarios; flujo_vale_de_arte.md usa CRLF; scripts 01-08 de database/ no se espejan en schema.sql/seed.sql.

---

<a id="m69"></a>

## #69 odd/compresion-pdf-propuestas: tareas

*Decisión · 2026-10-16*

Documento: odd/tasks/compresion-pdf-propuestas.md (rama feature/compresion-pdf-propuestas, pusheada a origin; base dev e61d502).
T1-T4 HECHAS y verificadas (commits 0913a73 backend+módulo, 96111f6 frontend, 14cb61e verificador+docs, b6e96d1 odd). Verificación: scripts/compresion-pdf/verificar-modulo.js = 21 PASS, 0 FAIL (reproducido por el orquestador).
Qué hace: PDF de propuesta del taller hasta 100 MB (multer propio solo en campo propuesta de POST /api/vales/:id/entregar) -> src/core/files/comprimirPdf.js (nivel 2, cola de 1, timeout, reabre y compara páginas, usa el original si falla) -> si queda >10 MB lanza ErrorDeNegocio con aviso de enlace. Fusión y adjuntos del asesor siguen en 5 MB. Frontend: tope parametrizado maxBytesArchivo, aviso 'Subiendo y comprimiendo…'.
Notas: VALE 14 (360 MB) se rechaza por >100 MB; VALE 11/12 devuelven el aviso del enlace; PDFs con contraseña no probados; responderError trata como interno errores cuyo primer frame está en node_modules, por eso ErrorDeNegocio.
Siguiente paso: desplegar en subdominio de pruebas y subir ~90 MB para validar límites de tamaño/tiempo del proxy antes de mergear a dev.

---

<a id="m70"></a>

## #70 Compresión PDF de propuestas ABANDONADA (2026-10-16)

*Decisión · 2026-10-16*

**What**: El usuario decidió abandonar la compresión de PDF de propuestas de taller tras probarla en un subdominio de pruebas (2026-10-16). No se mergea a dev.
**Why**: la causa percibida es la demora de la SUBIDA del archivo, no la compresión. Los logs [TrazaPropuesta] mostraron que el servidor recibe el cuerpo casi instantáneo (200-700 MB/s) porque el proxy del hosting lo bufferiza completo antes de pasarlo a Node; la espera está entre navegador y proxy (velocidad de subida del usuario), y comprimir después no la reduce. La compresión en sí funcionó: 5 entregas OK con los mismos tamaños que en local, pico RSS 325 MB de 3 GB, bloqueo de event loop <=93 ms, cola operativa.
**Where**: rama feature/compresion-pdf-propuestas (pusheada, base dev e61d502, commits hasta 717ac19), worktree .claude/worktrees/compresion-pdf; doc odd/tasks/compresion-pdf-propuestas.md y .agents/modulos/vales de arte/documentacion/compresion_pdf_propuestas.md. NO se probó ~90 MB ni VALE 14 en el hosting.
**Learned**: VALE 11 y 12 no bajan de 10 MB con el nivel 2 (imagenesOmitidas); loadavg y totalMem del log son del servidor físico, no del plan; el límite real de 3 GB solo se ve en cPanel. Si se retoma: la compresión del lado del cliente evitaría el costo de subida; la rama se conserva intacta.

---

<a id="m71"></a>

## #71 Informe de cierre: compresión de PDF de propuestas (avance e inconvenientes)

*Descubrimiento · 2026-10-16*

**What**: Informe de cierre de la compresión de PDF de propuestas (abandonada 2026-10-16; rama feature/compresion-pdf-propuestas eliminada de origin y local). Copia completa en Desktop/PRUEBAS_COMPRESION/INFORME_COMPRESION_PDF.md.
**Avance**: nivel 2 (sin PieceInfo + Flate + JPEG q85, CMYK con aproximación Adobe) validado visualmente en 14 muestras (601.84 -> 39.18 MB, -93.5%); 12/14 <=10 MB (VALE 11 10.16 y VALE 12 11.31 no; VALE 14 de 360 MB supera el tope de 100 MB). Módulo src/core/files/comprimirPdf.js (cola de 1, timeout 60 s, reabre y compara páginas), multer 100 MB solo en propuesta, aviso en frontend, verificador 21 PASS, trazas LOG_COMPRESION_PDF=1. En subdominio (Node 22, 3 GB, 2 núcleos): 5 entregas OK, pico RSS 325 MB, bloqueo <=93 ms, cola OK. Commits: 31cc6b0, 0913a73, 96111f6, 14cb61e, b6e96d1, 717ac19 (base dev e61d502); recuperar con git branch compresion-recuperada 717ac19 mientras dure el reflog.
**Inconvenientes**: (1) JPEG gris de 3 canales dañaba SMask (VALE 5), arreglado; (2) CMYK ingenuo cambia color; (3) solo se recomprimen imágenes Flate 8 bits sin predictor, por eso VALE 11/12 no bajan de 10 MB; (4) sin rasterizador local, se verificó con PyMuPDF; (5) VALE 14 = 360 MB > tope; (6) responderError trata como interno errores con primer frame en node_modules -> clase ErrorDeNegocio; (7) PDF obligatorio, enlace complemento; (8) BD del subdominio (backup de PROD) requirió 6 scripts de dev: 05_asistentes_por_taller, 05_reportes_gerente, 06_atraso_taller, 06_quitar_rendimiento, 07_cupo_talleres, 08_propuesta_nota_enlaces; (9) el proxy bufferiza el cuerpo, así que los logs no ven la subida real ni cortes del proxy, y loadavg/memoria total son del servidor físico.
**Por qué se abandonó**: la demora era la subida navegador->proxy, que comprimir después no reduce; causa exacta no medida. Sin probar: 90 MB y 360 MB en hosting, concurrencia pesada, PDFs con contraseña. Si se retoma: compresión del lado del cliente y ampliar soporte de imágenes.

---

<a id="m72"></a>

## #72 Vencimiento de adjuntos no borra el vale si otro taller ya lo aceptó

*Decisión · 2026-10-16*

> Reemplazada por la nota #102.

**What**: En expirarPorAdjuntos, el vale NO se borra al vencer el plazo si otro taller activo está en ADJUNTOS_RESPONDIDOS o en PENDIENTE_ASIGNACION en adelante (algunTallerProtege; solo VERIFICANDO_ADJUNTOS y ADJUNTOS_RECHAZADOS no protegen). Tampoco sale el aviso del 25% en ese caso. El taller trabado queda en ADJUNTOS_RECHAZADOS con plazo vencido y se quita a mano con el runbook SQL de PROD (discovery/quitar-taller-de-vale-por-bd).
**Why**: el usuario eligió la opción B (2026-10-16) para no perder el trabajo de un taller hermano, y luego decidió que ADJUNTOS_RESPONDIDOS también proteja, para amparar al asesor que ya respondió.
**Where**: src/modules/vales/services/valeAdjuntosService.js (ESTADOS_SIN_PROTEGER, algunTallerProtege), adjuntosWatcher.js (avisarPorVencer), flujo_vale_de_arte.md sección adjuntos, CLAUDE.md. Rama fix/multitaller, sin commit y sin pruebas en ejecución (solo node --check).
**Learned**: si el encargado del taller en RESPONDIDOS vuelve a rechazar, COALESCE conserva el plazo viejo ya vencido y el siguiente chequeo borra el vale. El asesor siempre puede dar de baja (darDeBaja) mientras haya un taller en RECHAZADOS/RESPONDIDOS. vigenciaWatcher solo borra vales sin autorizar, no limpia vales colgados.

---

<a id="m74"></a>

## #74 Plan futuro: rendimiento del Buzón con miles de vales (rama nueva, no esta)

*Decisión · 2026-10-16*

PLANTEAMIENTO para una RAMA NUEVA (decisión del usuario 2026-10-16: no mezclar con fix/ordenamiento-aparicion-vales, que queda solo para ordenamiento y vistas por rol; el plan NO se basa en el dev actual, solo describe problemática y soluciones posibles; aún no hay rama ni código).
**Problema**: valeBuzonService.obtenerBuzon, en CADA consulta, trae TODOS los vales (valeRepository.listarTodos), todas las filas de vale_talleres, talleres, propuestas con extra y modificaciones en trámite; enriquece, filtra por rol/ventana/estado, cuenta y ordena en memoria; recién después pagina de a 50. Cada evento en tiempo real hace que el navegador de cada usuario vuelva a pedir. El historial crece sin tope: hoy 159 de 253 vales están cerrados (RECIBIDO/CONFIRMADO) y el Buzón no los necesita.
**Medición (2026-10-16, 253 vales / 276 vale_talleres)**: Buzón Todo ~19 ms, Buzón Hoy ~19 ms, Trabajo realizado Todo ~15 ms; respuesta ~107 KB por página de 50 (~2 KB/fila). Quitar la pestaña «Todo» no baja carga: el costo es el mismo con cualquier ventana. Estimación lineal (no probada): ~150 ms con 2.000 vales, multiplicado por usuarios conectados y eventos. Índices ya existentes en vales: estado_id, asesor_id, fecha_entrega, tienda_id.
**Soluciones posibles**: S1 Buzón: pedir a SQL solo lo pendiente (no RECIBIDO/CONFIRMADO), acotado por lo pendiente y no por el historial. S2 Trabajo realizado: filtrar por ventana (fecha_entrega, indexada) y paginar en SQL. S3 Alcance por rol en SQL (asesor_id, asesores del supervisor, talleres del encargado, diseñador). S4 Tarjetas con agregados SQL (COUNT/GROUP BY) en vez de contar filas en memoria. S5 Caché corta de catálogos (talleres, estados) e invariantes por consulta. S6 Recortar el payload por fila y agrupar (debounce) las recargas por eventos en tiempo real. S7 Filtro por defecto «Hoy» (UX; «Todo» sigue disponible).
**Riesgos**: la lógica por rol vive en JS (jerarquías, asistentes que heredan del encargado, fusión, arrastrados, tarjetas combinables): pasarla a SQL puede duplicarla o divergir; las tarjetas hoy se calculan sobre el conjunto filtrado por ventana y arrastrados; el supervisor mezcla autorizados y confirmados.
**Criterios de aceptación**: medir antes y después con ~2.000 y ~5.000 vales sintéticos en una BD aparte (no la de desarrollo del usuario), p95 de la consulta del Buzón por rol, tamaño de respuesta y comportamiento idéntico de listas, orden y tarjetas (comparar respuestas antes/después por rol).
**Recomendación**: S1+S2+S3 primero (mayor ganancia), luego S4 y S6; S5 solo si la medición lo justifica.

---

<a id="m76"></a>

## #76 Plan: rendimiento-buzon-prefiltro (odd/rendimiento-buzon-prefiltro/tasks)

*Decisión · 2026-10-17*

**What**: Plan ODD en odd/tasks/rendimiento-buzon-prefiltro.md, rama de prueba perf/buzon-prefiltro-sql (sale de fix/ordenamiento-aparicion-vales por decisión explícita del usuario 2026-10-17; NO pushear, NO PR; el resultado es un informe para aplicar luego a DEV).
**Why**: obtenerBuzon carga todos los vales/vale_talleres en cada consulta. Decisiones: prefiltro SQL (estado no terminal + fecha_entrega < día siguiente al límite, arrastrados siempre) por rol (asesor asesor_id; supervisor asesor_id IN + él; admin/gerente sin alcance; encargado desde vale_talleres por taller_id + fusión + vale no terminal); vale_talleres una sola carga por vale_id con todas las filas; modificaciones en trámite por vale_original_id; ids opcionales (reportes no cambian); Map en vez de find; SIN LIMIT en SQL; orden atraso desc luego fecha_entrega asc se mantiene en JS (el atraso congela en PENDIENTE_CONFIRMACION, no equivale a fecha ASC); buscador solo por correlativo ignorando ventana/filtros (Buzón abiertos, Trabajo cerrados); quitar chip Todo, predeterminado Hoy en ambas pestañas; encargado sin taller: texto claro, sin error.
**Where**: valeBuzonService.js, repositorios de vales, public/modules/vales (toolbar.js, state.js, buzon.js, index.html).
**Learned**: fecha_entrega es DATETIME NOT NULL (usar < día siguiente). En BD local 0 vales cerrados con fila de taller abierta. Reportes comparten _enriquecerConTaller y listarTodos: parámetros opcionales. Reportes con service propio queda como mejora posterior.

---

<a id="m77"></a>

## #77 Estado: perf/buzon-prefiltro-sql implementada (Buzón y Trabajo acotados, buscador original)

*Decisión · 2026-10-17*

**What**: Rama de prueba perf/buzon-prefiltro-sql (desde fix/ordenamiento-aparicion-vales; NO pushear; resultado = informe para aplicar a DEV tras los merges). Commits: 6c7de13 plan, 33b0aa5 prefiltro SQL del Buzón por rol, 00f34f0 sin pestaña «Todo» (Hoy por defecto en Buzón y Trabajo) + texto del encargado sin taller, 2dbe9d9 y c37290d docs, 124e7aa Trabajo realizado acotado por ventana + buscador original restaurado. T5 (comparación con harness) OMITIDA por decisión del usuario: prueba visual; solo node --check y relectura del diff. NADA MEDIDO todavía.
**Why**: obtenerBuzon cargaba todos los vales y toda vale_talleres (dos veces) en cada consulta y cada evento de WebSocket; crece lineal con el historial (253 vales ~19 ms; ~150 ms estimado con 2.000, no probado).
**Decisiones finales**:
- Buzón: SQL solo prefiltra (JS decide todo): estado NOT IN (RECIBIDO, CONFIRMADO) + fecha_entrega < día siguiente al límite (mes: 1er día del mes siguiente de ventana.fecha||hoy; rango: hasta+1; sin hasta/todo: sin cota; fechas anteriores siempre pasan = arrastrados). Alcance por rol: asesor asesor_id; supervisor asesores+él; admin/gerente sin alcance; encargado/asistentes desde vale_talleres (taller_id=miTaller, activo, estado<>APROBADO) + cola de fusión (APROBADO_DEPARTAMENTO) si tiene vales.aprobar_general, vale no terminal; diseñador no carga tablas completas. vale_talleres UNA vez por vale_id IN (todas las filas de esos vales); listarModificacionesEnTramite por vale_original_id; listarValesConExtra por ids; ids opcionales (reportes sin cambios). Map en vez de find (primera fila por vale).
- Trabajo realizado: solo fecha_entrega dentro de la ventana por AMBOS lados (todas las ramas terminan en dentroDeVentana sin arrastrados), sin alcance por rol; loader común listarParaBuzon con ORDER BY v.id (listarTodos no tenía ORDER BY).
- Orden del Buzón se mantiene en JS (atraso desc, luego fecha_entrega asc): NO equivale a fecha ASC porque el atraso se congela en PENDIENTE_CONFIRMACION.
- Sin LIMIT en SQL; paginación JS 50 con cursor; contadores sobre el conjunto completo de la ventana.
- Buscador: vuelve a ser el original (en memoria, dentro de la vista, sobre la lista ya filtrada; correlativo + cliente + empresa). Se descartó la búsqueda fuera de ventana para no hacer consultas grandes.
- «Todo» eliminado del UI; predeterminado «Hoy» en ambas pestañas (backend sigue aceptando 'todo'). Campo aditivo de API: mensajeVacio «No tienes un taller asignado.» para encargado sin taller.
**Where**: valeRepository (listarParaBuzon, listarIdsPorEstado, listarModificacionesEnTramite(ids)), valeTallerRepository (listarPorVales, listarValeIdsDeTallerSinEstado), propuestaRepository.listarValesConExtra(ids), valeBuzonService.js (_limitesDeVentana, _cargarAbiertosDelBuzon), public/modules/vales (index.html, state.js, toolbar.js, buzon.js).
**Learned**: fecha_entrega es DATETIME NOT NULL (usar < día siguiente, nunca <= 'YYYY-MM-DD'). En BD local 0 vales cerrados con fila de taller abierta (el encargado ahora excluye cerrados: único punto no verificado). Entorno de medición disponible en scratchpad perf\ (contenedor portal_perf_mysql :3307, db munditrofeos_perf, user perf/perf_pass, 2k vales sintéticos al 40% pendientes, harness.js/compare.js, líneas base antes_15.json/antes_40.json con 1.422 casos, un usuario por rol; un worker se colgó al reportar tras terminar la medición, ignorado por el usuario). Reportes con service propio (hoy comparten _enriquecerConTaller del Buzón) queda como mejora posterior. Siguiente paso: optimizar la recarga por evento del WebSocket.

---

<a id="m78"></a>

## #78 Medición del prefiltro del Buzón: A/B 1.422 casos idénticos, Buzón ~4,3×, Trabajo ~2,8×

*Descubrimiento · 2026-10-17*

**What**: A/B del mismo momento (2026-10-17, harness en scratchpad perf\, BD portal_perf_mysql :3307 con 2.000 vales sintéticos al 15% pendientes; código base 6c7de13 vs rama perf/buzon-prefiltro-sql; 1.422 casos, un usuario por rol, runs=1): 1.422 idénticos, 0 diferencias (listas, orden, contadores, hash de campos).
**Resultados (mediana de la 1ª página, ms)**: Buzón 61,7 → 14,5 (4,3×; rangos por rol 2,1×–13×); Trabajo sin «Todo» 82,8 → 29,6 (2,8×); con ventana «Todo» (ya removida del UI) 120 → 85. Sin mejora: Trabajo del Diseñador (~97 ms, el más lento) y Encargado UV/3D (~53 ms). Pesos de respuesta iguales.
**Why**: validar que el prefiltro SQL no cambia el comportamiento y medir la ganancia.
**Learned**: la comparación contra la línea base vieja (capturada 1 h antes) dio 1.035 casos con hash distinto y 99 con orden distinto en Trabajo (encargados/asistente/diseñador), pero el A/B del mismo momento dio 0 diferencias: era deriva del entorno (campos dependientes del reloj y empates de orden), no del código. Para comparar código usar siempre A/B del mismo momento (git worktree del commit base + NODE_PATH al node_modules del repo + --repo). Limitaciones: datos sintéticos, un solo dataset (15%), una corrida por caso, Docker local. Pendiente de optimizar: Trabajo del Diseñador (probable N+1 con obtenerPorId por fila) y Encargado UV/3D; informe final T6.

---

<a id="m82"></a>

## #82 Plan: rendimiento-buzon-prefiltro-dev (odd/rendimiento-buzon-prefiltro-dev/tasks)

*Decisión · 2026-10-19*

**What**: Rama limpia perf/buzon-prefiltro-dev creada desde origin/dev (ab9cef0, 2026-10-19), SIN upstream y sin push hasta que el usuario lo pida (git la dejó siguiendo a origin/dev; se quitó con --unset-upstream por riesgo de push accidental). Rehace perf/buzon-prefiltro-sql (en origen) con historial limpio y compatible con dev: aplicar el cambio neto de src y public (git diff ec4af71 origin/perf/buzon-prefiltro-sql -- src public), más el ajuste de modificación básica en el prefiltro del encargado y asistentes (vales con básica EN_CONVERSACION en mi taller, cualquier estado y fecha), commits de unidad en español sin Co-Authored-By.
**Why**: el usuario prefiere historial limpio en vez de mergear perf (el merge de texto con dev es limpio pero hay una regresión de lógica con las básicas).
**Where**: odd/tasks/rendimiento-buzon-prefiltro-dev.md; informe original en .agents/modulos/vales de arte/documentacion/rendimiento_buzon_prefiltro.md (rama perf/buzon-prefiltro-sql).
**Learned**: el buscador queda como en perf: en memoria, dentro de la vista, correlativo+cliente+empresa. Verificación A/B contra dev pendiente de aprobación (necesita cargar los scripts de database/ de dev en la BD de pruebas y básicas abiertas, también sobre vales RECIBIDO, en el generador). CLAUDE.md actualizado: Básica no crea vale, chat de 200 caracteres desde el paso 5 o con el vale RECIBIDO; al aceptar, la fila vuelve a PENDIENTE_ASIGNACION y el vale a CREADO; Media/Avanzada crean MOD-, MOD2-, MOD3-.

---

<a id="m83"></a>

## #83 perf/buzon-prefiltro-dev verificada contra dev: A/B 802 casos idénticos con básicas abiertas

*Descubrimiento · 2026-10-19*

**What**: 2026-10-19: rama perf/buzon-prefiltro-dev (desde origin/dev ab9cef0; commits f0a91a6 prefiltro, 6387afc ajuste de básicas, d7d7dd3 sin «Todo»/«Hoy», d72aff4 eventos+Reportes manual, fbaebdb notificaciones, más docs; SIN push ni upstream) verificada con A/B del mismo momento contra origin/dev: 802 casos (11 roles, Buzón y Trabajo, ventanas hoy/mes/mes_anterior, runs=1) idénticos, 0 diferencias; hash de vale incluye modificaciones_basicas_abiertas. Chequeo crítico: encargados (Diseño, UV/3D, Protextil, Local) y asistente ven los mismos vales con básica EN_CONVERSACION con ambos códigos, incluidos los cerrados y de fecha futura (método nuevo valeModificacionBasicaRepository.listarValeIdsAbiertosDeTaller + _conBasicasAbiertas en valeBuzonService).
**Tiempos (mediana 1ª página, ms)**: todos 62,6 → 20,8 (3,0×); Buzón del Diseñador 8,1×, Trabajo del Diseñador 25,6×, Buzón Enc. Diseño 1,9×, Asistente Buzón 2,0×.
**Where**: odd/tasks/rendimiento-buzon-prefiltro-dev.md; BD de pruebas portal_perf_mysql (:3307) llevada al esquema de dev (database/09_modificaciones_por_tipo.sql) y con 20 básicas sembradas (seed_basicas.sql en el scratchpad perf; correlativos por taller en el informe del worker).
**Learned**: la BD de pruebas pasó de 2.000 a 1.924 vales (probablemente borrados por los watchers del servidor del usuario, p. ej. adjuntos o vigencia vencida; no verificado). El encargado de Diseño Local (usuario 27) cubre solo el taller P13, las básicas sembradas en SJO no le salen. Pendiente: el usuario decide si pushea la rama y hace el PR a dev; prueba visual; T6 documentación adaptada.

---

<a id="m84"></a>

## #84 Regla de dominio: multitaller solo entre Diseño, UV/3D y Protextil; cerrados sin filas abiertas

*Descubrimiento · 2026-10-19*

**What**: Reglas confirmadas por el usuario (2026-10-19): (1) un vale multitaller solo puede combinar Diseño, Diseño UV/3D y Protextil; Diseño Local nunca se combina (el backend lo rechaza: src/modules/vales/services/valeCreacionService.js ~509 «No se puede combinar Diseño Local con talleres de Munditrofeos…», y ~511 exige enviar solo a Diseño Local de la propia tienda); (2) no debe existir un vale cerrado (RECIBIDO/CONFIRMADO) con filas de taller activas sin aprobar.
**Why**: relevantes para el prefiltro SQL del Buzón (rama perf/buzon-prefiltro-dev): el filtro de vales cerrados del encargado es seguro y la lógica multitaller solo involucra a los encargados de Diseño, UV/3D y Protextil y sus asistentes.
**Where**: valeCreacionService.js (validación de talleres, dentro de if (tiendaIdAsesor !== null)).
**Learned**: el generador de datos sintéticos de la BD de pruebas (scratchpad perf) violó la regla 1: de 258 vales multitaller, unos 158 son combinaciones válidas y unos 100 mezclan Diseño Local (imposibles en producción). El A/B dio idéntico en todos, pero la cobertura realista multitaller fue de ~158 vales. La validación de combinaciones solo corre si el asesor tiene tienda (no verificado si un asesor puede no tenerla).

---

<a id="m86"></a>

## #86 Plan: selector-ventana-tiempo (odd/selector-ventana-tiempo/tasks)

*Decisión · 2026-10-19*

**What**: Rama fix/selector-ventana-tiempo creada desde origin/dev (ab9cef0, 2026-10-19), sin upstream ni push hasta que el usuario lo pida. Objetivo: Buzón y Trabajo realizado usan el mismo selector de período que Reportes (crearBarraPeriodo en js/components/barraPeriodoReportes.js). Solo frontend, backend sin cambios (el frontend manda Hoy/Día como rango del mismo día, Semana como rango lunes-domingo, Mes como mes+fecha, Rango con desde y hasta).
**Why**: pedido del usuario. Decisiones: abrir en Hoy y sin «Todo»; arrastrados siguen en el Buzón; rango exige las dos fechas (antes Buzón permitía una vacía; vaciar ambas volvía a «Todo»); Semana de lunes a domingo; barra de Buzón/Trabajo (state.ventana) independiente de la de Reportes (state.reporte.ventana); se conservan en el calendario del modo «Día» el mapa de calor del cupo (supervisor, vales.ver_cupo), el conteo de vales por día (diseñador y encargado) y las acciones «Ver vales de este día» y «Ver reporte de este día»; ids de la barra parametrizadas con prefijo por instancia (hoy fijas: #rp-navegador, #rp-etiqueta, #rp-rango, rep-desde, rep-hasta).
**Where**: public/modules/vales (index.html, js/layout/toolbar.js, js/state.js, js/utils/ventana.js, js/components/barraPeriodoReportes.js, js/components/selectorPeriodo.js, css). Plan en odd/tasks/selector-ventana-tiempo.md.
**Learned**: esta rama no incluye los cambios de perf/buzon-prefiltro-dev (que ya tocan toolbar.js, state.js e index.html: quitar «Todo» y abrir en Hoy); si ambas llegan a dev habrá conflicto en esa zona: conviene que entre primero la de rendimiento. El toolbar contiene también #filtro-tienda y #btn-nuevo-vale y se oculta en Reportes (sidebar.js:34).

---

<a id="m88"></a>

## #88 Caracteres invisibles se limpian solos en los campos del vale (en vez de error de Unicode)

*Error corregido · 2026-10-19*

**What**: Rama fix/caracteres-unicode-invisibles (desde origin/dev ab9cef0, sin upstream ni push). Los textos con caracteres invisibles (p. ej. U+2060 Word Joiner, U+200B, U+FEFF, espacios raros, controles) se limpian en automático en vez de lanzar «Se están usando caracteres innecesarios… (U+2060)». Nueva utilidad src/core/utils/texto.js: quitarInvisibles(texto) quita Cc (menos tab y saltos), Cf, rellenos en blanco (U+115F, U+1160, U+2800, U+3164, U+FFA0); pasa espacios raros (Zs) a espacio normal y U+2028/2029 a salto de línea. Se aplica en valeCreacionService.validarDatosVale (cliente, empresa, teléfono, correo, producto, material, técnica, acabado, descripción; también cubre correcciones y la justificación de modificaciones porque pasan por esa función) y en el helper texto() de adminValePdfService.
**Why**: una asesora pegó texto con U+2060 en la descripción y el backend lo rechazaba (valePdfService.validarTextos). Los visibles no soportados por Helvetica (emoji, flechas) SIGUEN rechazándose (decisión del usuario: solo limpiar invisibles).
**Where**: src/core/utils/texto.js (nuevo, aparte de validar.js cuya cabecera dice que valida pero no sanea), valeCreacionService.js, adminValePdfService.js. valePdfService.validarTextos no cambió.
**Learned**: verificado con un script: antes «(U+2060 U+200B)» daba error, después de quitarInvisibles pasa validarTextos; emoji y → siguen dando error; tab, saltos, acentos y ñ quedan intactos. No hay prueba con BD ni en navegador. Limpiar antes de validar también hace que un campo con solo invisibles cuente como vacío y que no cuenten para el máximo de caracteres.

---

<a id="m89"></a>

## #89 Plan: reportes-propuestas-multitaller (odd/reportes-propuestas-multitaller/tasks)

*Decisión · 2026-10-19*

**What**: Rama fix/reportes-propuestas-multitaller creada desde origin/dev (ab9cef0, 2026-10-19), sin upstream ni push. En Reportes, el ojo de un vale MULTITALLER (2+ vale_talleres activos) abrirá el visor (visorDocumento.js, abrirVisorDocumentos) con pestañas «Vale de arte», «Propuesta <Taller>» por cada taller que ya entregó (última propuesta con archivo del diseñador de ese taller, con nota y enlaces) y «Propuesta fusionada» si existe propuesta_general_url; un solo taller sin cambios.
**Why**: hoy el ojo de Reportes pide tipo 'ultima' (valeDetalleService.obtenerPropuesta → obtenerUltimaPorVale): la última fila de vale_propuestas de cualquier taller, ignora la fusión que la ficha del reporte sí prefiere (valeReporteGruposService l.103). La pestaña se llama «Propuesta», no «Propuesta recibida».
**Where**: public/modules/vales/js/views/reportes.js (ojos en ~:297, ~:467, ~:581), js/components/visorDocumento.js, js/actions/encargado.js (~:140-218, modal de fusión con una pestaña por taller), src/modules/vales/services/valeReporteGruposService.js (indicador multitaller), GET /api/vales/:id ya devuelve propuestas y talleres y Administrador/Gerente lo pueden ver (_puedeVerVale).
**Learned**: decisiones por defecto a confirmar con el usuario: solo la última propuesta de cada taller (no historial), taller sin entrega sin pestaña, taller dado de baja no cuenta, MOD- solo sus propias propuestas, aplica a todos los roles con ojo en Reportes. Multitaller solo combina Diseño, UV/3D y Protextil (todos comparte_propuestas=1).

---

<a id="m90"></a>

## #90 fix/reportes-propuestas-multitaller implementada (sin push, verificación visual la hace el usuario)

*Decisión · 2026-10-19*

**What**: 2026-10-19: rama fix/reportes-propuestas-multitaller (desde origin/dev ab9cef0, SIN upstream ni push). Commits: 3c0152a plan, 8a2be39 indicador multitaller en la ficha del reporte (valeReporteGruposService: new Set(taller_id de filas(v)).size >= 2; _filasTaller solo trae activo=1), 6f496a5 ojo de Reportes (reportes.js: data-multitaller en los dos botones; conectarAcciones llama abrirVisorMultitaller para multitaller y deja abrirVisorVale(...'ultima') en los demás) + nuevo public/modules/vales/js/actions/propuestasMultitaller.js (abrirVisorMultitaller: detalle con obtenerDetalleVale, pestañas «Vale de arte», «Propuesta <Taller>» por taller con propuesta y «Propuesta fusionada» si hay propuesta_general_url, nota o enlacesFusion; propuestaDe se movió verbatim desde encargado.js y se importa en ambos), 017d5b6 y 83bad75 docs.
**Why**: el ojo de Reportes pedía tipo 'ultima' (última fila de vale_propuestas de cualquier taller); en multitaller no se veía la propuesta de cada taller.
**Where**: public/modules/vales/js/views/reportes.js, js/actions/propuestasMultitaller.js, js/actions/encargado.js, src/modules/vales/services/valeReporteGruposService.js, doc .agents/modulos/vales de arte/documentacion/reportes_propuestas_multitaller.md.
**Learned**: el usuario hace la verificación visual (T5 pendiente, NO abrir el navegador). La vista simple de Asesor/Diseñador (_atrasadosVigentesSimple) no trae tienePropuesta ni multitaller: su ojo solo abre «Vale de arte», sin cambios. Decisiones por defecto a confirmar al verlo: última propuesta por taller (no historial), taller sin entrega sin pestaña, taller de baja no cuenta, MOD- sin mezclar el original. Los subagentes no pueden crear .md con Write: se escriben con scripts de Node; los backticks en heredocs sin comillas se ejecutan como sustitución de comandos.

---

<a id="m91"></a>

## #91 Selector de ventana: Buzón y Trabajo abren en la semana de hoy (no en Hoy)

*Decisión · 2026-10-19*

**What**: En fix/selector-ventana-tiempo, el período inicial de Buzón y Trabajo realizado pasa de «Hoy» a «Semana» (la de hoy, lunes a domingo): public/modules/vales/js/state.js ventana.tipo = 'semana'. Reportes mantiene 'hoy'. Commit sobre 0b934b5 (ya pusheado en origen; este commit queda local hasta que el usuario pida push).
**Why**: decisión del usuario (2026-10-19): predeterminado semana.
**Where**: state.js; docs selector_ventana_tiempo.md y odd/tasks/selector-ventana-tiempo.md.
**Learned**: aplicarVentanaAQuery (utils/ventana.js) ya traduce 'semana' a ventana=rango&desde=lunes&hasta=domingo, sin tocar el backend; la fecha de la semana inicial se fija al cargar la página (una página abierta de domingo a lunes mostraría la semana anterior hasta recargar; Hoy no tenía ese problema). Aparte: el supuesto bug de «pendientes de fusión van a Trabajo realizado» se descartó: es la fila (P) del taller que ya aprobó (diseño intencional); la cola de fusión sí está en el Buzón de quien tiene vales.aprobar_general; caso borde conocido: la cola respeta la ventana de fechas (no se cambió).

---

<a id="m92"></a>

## #92 Propuestas de otros talleres: la acción abre el visor con pestañas (sin modal intermedio)

*Decisión · 2026-10-19*

**What**: Rama fix/propuestas-otros-talleres-pestanias (desde origin/dev ab9cef0, sin upstream ni push). La acción «Propuestas de otros talleres» (icono documents-outline para taller/diseñador) y el signo rojo «?» ya no abren un modal con lista; abren abrirVisor con pestañas: «Vale de arte» + «Propuesta <Taller>» por cada taller hermano con propuesta APROBADA (con url o nota/enlaces, hayExtras). Abre en la primera propuesta no vista (o la primera). Si no hay ninguna aprobada: toast.info «Sin propuestas aprobadas». Función renombrada abrirModalPropuestasOtros → abrirVisorPropuestasOtros (propuestasOtros.js, buzon.js).
**Why**: pedido del usuario: igual que la acción «ver» del asesor (visor con pestañas).
**Where**: public/modules/vales/js/actions/propuestasOtros.js, js/views/buzon.js, css/propuestasOtros.css (se quitó el CSS de la lista .pn-lista/.pn-item/etc.; se conserva .pn-marca y .pn-tip). Doc .agents/modulos/vales de arte/documentacion/propuestas_otros_talleres_visor.md.
**Learned**: el visor llama a doc.cargar() solo al mostrar cada pestaña: ahí se marca la propuesta como vista (marcarPropuestaOtroVisto) y se recarga el Buzón; antes se marcaba al pulsar «Ver propuesta». Se pierde la lista con chips «En trabajo» y la marca «Nueva» (decisión por defecto, no confirmada con el usuario). Backend sin cambios (detalle.propuestasOtrosTalleres). Sin verificación en navegador.

---

<a id="m96"></a>

## #96 Plan: retencion-archivos-vales (odd/retencion-archivos-vales/tasks)

*Decisión · 2026-10-19*

**What**: Rama feat/limpieza-archivos-vales (desde dev ab9cef0, sin push). Archivo: odd/tasks/retencion-archivos-vales.md.
**Decisiones**: a 30 días de vales.confirmado_en (decisión del usuario) se borran PDF y adjuntos; a 60 días las propuestas (por taller y la general). Aplica por fila de vales (incluye MOD-). Enlaces externos y notas no se tocan. Archivo compartido con otro vale vigente: se anula la referencia sin borrar el objeto (contarReferenciasEnOtrosVales). Storage primero, BD después; si Storage falla se reintenta en el siguiente tick. Columnas vales.archivos_purgados_en / propuestas_purgadas_en; vale_documentos.ruta nullable (NULL = purgado). Watcher estilo notificacionLimpieza (al arrancar + cada 6 h). Migración database/10_retencion_archivos.sql + schema.sql. Front: guardas de url/ruta nulos y mensaje del PDF; MOD-/corrección sin propuesta original da error claro.
**Tareas**: T1 migración, T2 backend+watcher, T3 front/mensajes, T4 docs.
**Estado**: planificado, nada implementado.

---

<a id="m97"></a>

## #97 Implementada retención de archivos de vales (30/60 días editables)

*Decisión · 2026-10-19*

**What**: Rama feat/limpieza-archivos-vales (sin push), commits 91274e3 (migración 10_retencion_archivos.sql + schema), bc50c4a (repo/service/watcher en app.js; parámetros dias_retencion_pdf_adjuntos=30 y dias_retencion_propuestas=60 en parametros_sistema), c72f506 (PUT /api/admin/horarios/retencion, sección en Horarios y feriados, permiso admin.horarios.gestionar), 9e38195 (mensaje «El PDF de este vale ya expiró y fue eliminado», «(archivo eliminado)» en el form, guardas de modificación/corrección), 34c4173 (docs retencion_archivos.md + sección 15 del flujo).
**Reglas**: referencia vales.confirmado_en; 30 d = PDF + adjuntos; 60 d = propuestas (taller + general); Storage primero, luego BD; archivo compartido con otro vale no se borra; watcher al arrancar (tras db.listo) y cada 6 h, lotes de 50; días 1–3650 y propuestas >= pdf.
**Verificado**: node --check, lógica de purga en BD copia temporal con Storage simulado, migración aplicada 2 veces en contenedor 3306. NO probado: endpoints HTTP, UI, borrado real en Supabase.
**Gotchas**: .env apunta a portal_perf_mysql (3307) — importar la migración allí antes de arrancar; la primera purga borrará archivos de todo vale confirmado con más de 30 días (irreversible; en PROD importar el script ANTES de desplegar); parametros_sistema solo se crea en 03_horarios_laborales.sql.
**Pendiente**: prueba visual/HTTP por el usuario, PR a dev.

---

<a id="m98"></a>

## #98 Plan: borradores-vales (odd/borradores-vales/tasks)

*Decisión · 2026-10-19*

Rama feat/vales-borrador (desde dev ab9cef0, sin push). Archivo: odd/tasks/borradores-vales.md.
Decisiones del usuario: borradores en tablas aparte (vale_borradores + vale_borrador_documentos), sin correlativo (nace al enviar a autorizar vía crearVale con todas sus validaciones); adjuntos en otro bucket (SUPABASE_STORAGE_BUCKET_BORRADORES) con nombre BORRADOR-<id>_...; al enviar se pasan al bucket normal con el nombre definitivo. Nada obligatorio salvo no vacío. Privados por dueño; permiso vales.crear (asesores y supervisores). UI: botón «Guardar como borrador» en el modal + botón «Borradores (n)» con lista en modal (vence en N días, rojo si <=3). 30 días desde creación sin renovar, constante; sin aviso previo. Tope 15 por usuario editable en admin (parametros_sistema, Horarios y feriados). Límites de archivos como en crear vale.
Tareas T1 migración, T2 storage 2º bucket, T3 backend, T4 watcher, T5 tope admin, T6 front, T7 docs. Estado: planificado.

---

<a id="m100"></a>

## #100 Plan: baja de un taller en vale multitaller (odd/baja-taller-vale-multitaller/tasks)

*Decisión · 2026-10-21*

Rama fix/adjuntos-aviso-y-texto-vencido (desde dev 38c1870, sin push). Archivo odd/tasks/baja-taller-vale-multitaller.md.
Hallazgos de la QA de rechazo de adjuntos multitaller (2026-10-21): (1) taller atascado en «adjuntos rechazados» con plazo vencido mientras otro protege: sin aviso y el asesor leía una fecha de borrado falsa; (2) vale con un taller atascado y los demás aprobados no aparece en el buzón de fusión; (3) los otros talleres no se enteran del rechazo; (4) el aviso del 25 % se marcaba sin enviarse si otro taller protege; (5) un segundo rechazo hereda el plazo original (borra el vale en <1 min).
Decisiones del usuario: arreglar 4 (hecho, b3ef5d2) y 1 (texto «sigue esperando tu respuesta» cuando otro taller protege, hecho); 3 no crítico; 5 se deja como está (no se puede resetear las 4 horas); 2 se resuelve con la baja de un taller individual: solo el asesor dueño, mismos estados que la baja de un vale normal (taller en adjuntos rechazados o respondidos), solo con 2+ talleres activos, activo=0 en la fila, recalcular estado, historial y notificaciones. Se descartó «sin expiración para multitaller».
Tareas: T1 backend, T2 frontend, T3 docs. Estado: planificado.

---

<a id="m102"></a>

## #102 Decisión: baja automática de un taller al vencer el plazo de adjuntos (solo multitaller)

*Decisión · 2026-10-21*

2026-10-21, rama fix/adjuntos-aviso-y-texto-vencido. El usuario decidió: en vales multitaller, cuando vence el plazo de un taller en «adjuntos rechazados» el vigilante (adjuntosWatcher) da de baja SOLO a ese taller (núcleo quitarTallerDeVale, actor sistema); el vale sigue para los demás. Si el taller que vence es el último activo del vale, se borra el vale entero como hoy. Vales de un solo taller y MOD-: sin cambios. El aviso del 25 % se envía siempre en multitaller (con texto «el taller X se dará de baja») y el texto del asesor dice que el taller se dará de baja en la fecha (la protección de b3ef5d2 queda sin efecto en multitaller). Descartado: regla de 1 hora extra para el segundo rechazo; «sin expiración en multitaller»; arreglo del problema 5 (segundo rechazo con plazo viejo, se deja como está: no se pueden resetear las 4 horas). Baja manual de un taller: solo asesor dueño, taller en adjuntos rechazados o respondidos, 2+ talleres activos (commits d5a956a, dedbcb8, 27b15b8, ff86df0). Los otros talleres no reciben aviso del rechazo (no crítico).

---

<a id="m103"></a>

## #103 Rama fix/adjuntos-aviso-y-texto-vencido: baja de taller en multitaller, aprobada en navegador

*Decisión · 2026-10-21*

2026-10-21. Rama fix/adjuntos-aviso-y-texto-vencido (desde dev 38c1870), 9 commits locales, SIN push al momento de escribir esto: b3ef5d2 (aviso 25 % y texto), d5a956a/27b15b8 (baja manual de un taller: núcleo quitarTallerDeVale + capa darDeBajaTaller, ruta POST /api/vales/:id/talleres/:tallerId/baja, permiso vales.dar_de_baja, solo asesor dueño, taller en adjuntos rechazados o respondidos, 2+ talleres activos, no MOD-), dedbcb8, ff86df0, fa14895 (baja automática del taller cuyo plazo vence en multitaller; último taller activo o MOD- o un solo taller: se borra el vale como antes; historial a nombre del asesor con «(automático)» porque usuario_id es NOT NULL; sin SQL nuevo), 51b4a3b (MOD-: texto de solicitud y sin botón de taller), bdfd1aa (el ícono «Dar de baja» abre modal con la lista de talleres si multitaller con adjuntos rechazados/respondidos; si no, confirmación del vale completo). El usuario vio el modal en el navegador (vale de prueba GT-MTC-1026-9012) y lo APROBÓ. Pendiente: push, PR a dev, deploy a PROD (sin SQL nuevo en esta rama). Decisiones descartadas: regla de 1 hora extra, arreglar el segundo rechazo con plazo viejo (se deja como está), notificar a los otros talleres del rechazo.

---

<a id="m113"></a>

## #113 Rendimiento global: reportes completos Ventas y Taller con selector

*Decisión · 2026-10-22*

What: el usuario corrigió el alcance: el rendimiento de Administrador/Gerente debe CONTENER los reportes completos de Supervisor (Ventas) y Encargado (Taller), tal cual. Implementado en la rama feat/rendimiento-admin-gerente (local, sin push; commits eddfd0e y el siguiente). grupos.rendimiento = { clave:'global', vistas:{ventas, taller} } + indicadoresTaller; selector Ventas|Taller (localStorage vales:repEnfoque); PDF con parámetro enfoque=ventas|taller; Semana/Mes solo cerrados para todos. Verificado: salida de Supervisor y Encargado idéntica a HEAD previo; Admin con tallerId == reporte del Encargado. Sin probar: render en navegador, descarga PDF por HTTP. Learned: Ventas y Taller necesitan fichas distintas por vale; agregar campos a la respuesta de todos los roles rompe la comparación byte a byte.

---

<a id="m114"></a>

## #114 Modificaciones a MOD y rechazo de propuesta: decisiones y tareas

*Decisión · 2026-10-22*

What: rama feat/modificaciones-mod-y-rechazo-propuesta (desde dev c4be89a). Decisiones del usuario: (1) toda modificación (básica/media/avanzada) crea vale MOD; nunca de hoy para hoy a cualquier hora; sin urgente 1/2/3 días hábiles con horarios y festivos; urgente = siguiente día que reciba vales; formulario de modificación gana casilla urgente. (2) El chat de la básica vieja se reutiliza como RECHAZO de propuesta: solo el asesor dueño, solo en PENDIENTE_CONFIRMACION, también vales MOD; elige talleres APROBADO; hilo propio por taller (misma mecánica que adjuntos rechazados); el taller acepta (vuelve a PENDIENTE_ASIGNACION sin diseñador, vale CREADO, fecha NO cambia, atraso se descongela) o rechaza (sigue congelado); el asesor puede re-rechazar sin límite en el mismo hilo; con rechazo abierto puede cancelarlo y confirmar pero no pedir modificación. (3) Se elimina el corrimiento de fecha de la básica. (4) Producción no tiene básicas del chat viejo: la migración es no-op en producción y en desarrollo cierra las abiertas. Where: odd/tasks/modificaciones-mod-y-rechazo-propuesta.md. Bug aparte: valeHelpers.js:136 PREFIJO_MOD = /^MODd*-/ sin barra invertida. Tareas: T1 fechas, T2 básica a MOD, T3 rechazo de propuesta, T4 migración y docs. Estado: plan creado, W1 pendiente.

---

<a id="m115"></a>

## #115 Modificaciones a MOD y rechazo de propuesta implementados

*Decisión · 2026-10-22*

What: rama feat/modificaciones-mod-y-rechazo-propuesta (local, sin push), commits 36c5cd1 (básica a MOD, urgente, nunca hoy para hoy, regex PREFIJO_MOD, migración 11) y el siguiente (rechazo de propuesta, migración 12, permisos vales.rechazar_propuesta y vales.responder_rechazo_propuesta, changelog correcciones_56). Diseño: tablas vale_rechazos_propuesta (ronda por taller: ABIERTO/ACEPTADO/RECHAZADO/CANCELADO) y vale_rechazo_propuesta_mensajes (hilo por vale_taller_id); rutas /api/vales/:id/rechazos-propuesta; eventos RECHAZO_PROPUESTA_*. Verificado: node --check, migrate dos veces, script de 36 comprobaciones de servicio. Sin probar: navegador, sockets, comparación contra HEAD de vales normales y adjuntos. Learned: la rama feat/rendimiento-admin-gerente ya usa correcciones_55, por eso esta usa 56; hay dos migraciones con prefijo 10_; scripts con pool MySQL deben terminar con process.exit().

---

<a id="m121"></a>

## #121 Las 8 ramas del 22-23/10 ya están mergeadas en dev (PR #117 a #124); conflicto de reportes.js con feature/reportes-tabla-vales

*Decisión · 2026-10-24*

2026-10-24: dev en dcc44da. Mergeadas en dev: PR #117 feat/modificaciones-mod-y-rechazo-propuesta, #118 feat/rendimiento-admin-gerente, #119 fix/admin-sin-redireccion-al-panel, #120 fix/badge-empresa-vacio, #121 fix/borradores-sin-archivos-huerfanos, #122 fix/buscador-sin-tildes, #123 fix/quitar-columna-fecha-evento (sigue en origin sin borrar), #124 fix/resaltar-fecha-entrega. main (65b831d) y staging (b9b1b15) sin cambios: PROD sigue sin esto. En origin además: feature/reportes-tabla-vales y fix/reportes-filtros-por-tienda (del compañero del usuario, no de esta sesión).
Conflicto al mergear feature/reportes-tabla-vales a dev: solo en public/modules/vales/js/views/reportes.js (htmlTablaSeccion) y en correcciones_56.md (add/add, ya resuelto por el usuario). Resolución correcta: quedarse con el lado de la rama (tabla nueva con clases rep-c-*, columna de grupo y sec.clave === 'entregados') y agregar la clase fecha-entrega a la celda Entrega (<td class="rep-c-entrega fecha-entrega" data-label="Entrega">); el lado de dev es de la función vieja (sec === 'entregados' con sec como texto) y no debe quedar. Los marcadores con nombre de rama del pegado son el editor de conflictos de GitHub, no la copia local.
Cuidado: el dev local del usuario/equipo puede estar atrasado (c4be89a); hacer git pull. Relacionado: [[ramas-independientes-sin-dependencias]].

---

<a id="m122"></a>

## #122 Maqueta Figma del selector de tiendas en cascada (3 niveles): pendiente de aprobación del dueño

*Decisión · 2026-10-24*

2026-10-24: el dueño pidió rediseñar TODOS los desplegables «Todas las tiendas» (hay muchas tiendas): Nivel 1 = países, Nivel 2 = tiendas del país (más los grupos Trofex R1 y R2), Nivel 3 = tiendas individuales de Trofex Ruta 1 y Ruta 2. Regla CLAUDE.md: los cambios de diseño empiezan con maqueta Figma aprobada; NO escribir código antes de la aprobación.
Maqueta creada en Figma, archivo «Portal · Selector de tiendas» (Team UMG), fileKey 0yHoIqZK990tprP6M0D1Jd, URL <enlace privado> Secciones: Componentes (2:2), Escritorio cascada 3 niveles (3:2), Estados escritorio cargando/vacío/error/deshabilitada (4:76), Especificaciones (4:135), Celular 375 px hoja inferior con navegación por pasos (7:108). Usa los tokens de global.css como variables de Figma; anchos: disparador 260, nivel 1 = 260, nivel 2 = 380, nivel 3 = 340.
Dónde aplica (código actual): filtro del Buzón (public/modules/vales/index.html:95, <select>), Reportes (public/modules/vales/js/views/reportes.js:441, <select>), y Admin Gestionar usuarios y Gestionar tiendas (menuCascada.js, crearMenuCascada + construirArbolTiendas; hoy países como encabezados fijos y solo Trofex R1/R2 con segundo nivel). Para implementar habrá que mover el componente a un lugar compartido (public/js) porque Vales no puede importar del módulo admin, y mantener ids/clases/data-* estables.
Pendiente: aprobación/ajustes del dueño; no hay código tocado. Posibles extras no dibujados: buscador dentro del panel, conteo de tiendas por país.

---

<a id="<redactado>"></a>

## #123 Selector de tiendas y talleres en cascada: implementado y en staging

*Arquitectura · 2026-10-24*

**What**: Menú en cascada compartido (public/js/menuCascada.js + public/css/menu-cascada.css) que reemplaza TODOS los combos «Todas las tiendas»: Admin (usuarios, tiendas, roles, modal Nuevo taller de Diseño Local), Buzón y Reportes (tienda y taller). Rama feat/selector-tiendas-cascada, PRs hechos por el usuario, ya en staging (2026-10-24).
**Why**: Hay muchas tiendas; se agrupan por país. Diseño aprobado en Figma (archivo 0yHoIqZK990tprP6M0D1Jd).
**Where**: public/js/menuCascada.js (crearMenuCascada, construirArbolTiendas, construirArbolTalleres, construirArbolRoles); admin components/menuCascada.js re-exporta; vales toolbar.js y views/reportes.js; backend catalogoRepository.listarTiendas, reporteRepository.listarTiendas*, valeReporteService._opcionesDeFiltro (pais_nombre, departamento_nombre, codigo en tiendas; `paises` en talleres). Docs: correcciones_59.md.
**Learned**:
- Con UN solo país el primer nivel se omite (las tiendas/talleres suben al nivel 1 bajo el encabezado del país) — pedido del usuario.
- País de un taller = taller_tiendas -> tiendas -> empresas.pais_id (talleres.tienda_id es NULL en los 3 talleres centrales; departamentos.pais_id es NULL fuera de Guatemala). Taller con tiendas de varios países aparece en cada uno.
- «Todas las tiendas»/«Todos los roles» (data-valor="") van en color --color-text aun activas.
- NO se convirtió el selector «agregar taller» del formulario de crear vale (decisión del usuario: ese no).
- Los contenedores nuevos conservan el id del select viejo pero sin la clase filtro-tienda.
- Cambios de backend requieren reiniciar el servidor (lo levanta el usuario).

---

<a id="m131"></a>

## #131 [CERRADO] Auditoría corrección/modificación de vales (2026-10-28)

*Descubrimiento · 2026-10-28*

What: Auditoría estática + pruebas en vivo (dev) de corrección y modificación (MOD) de vales. Flujo cumple la doc.
Why: pedido del usuario de verificar consistencia.
Where: valeCorreccionService.js, valeModificacionService.js, supabaseStorage.js.
ESTADO: CERRADO. Los puntos 1 a 4 de esta auditoría se corrigieron en fix/correcciones (mergeada en dev, PR #136); ver [[vales/correcciones-60-61-estado]]. Learned: (1) [RESUELTO] Bug real: MOD2/MOD3 hereda el doc "Propuesta original - X" del MOD previo (valeModificacionService.js:76) y agrega otro -> 2 propuestas en el PDF; filtrar /^Propuesta original/ de conservados. (2) Fuera de producción Storage.eliminar no borra: rechazar un MOD y re-solicitar sobre el mismo vale da 500 'No se pudo guardar el archivo adjunto' (objeto huérfano, upsert:false) — también en staging. (3) Errores de permiso/propiedad responden 400, no 403. (4) Supervisor debe llamar POST /:id/visto antes de aprobar-modificacion (GET detalle no marca visto). (5) Cuentas dev: asesor <correo>/<redactado>, supervisor de tienda 1 = <correo>/<redactado> (rol 3); admin claude@ no tiene vales.aprobar_modificacion.

---

<a id="m133"></a>

## #133 [CERRADO] Auditoría rechazo de propuesta (§1.2) de vales (2026-10-28)

*Descubrimiento · 2026-10-28*

What: auditoría del rechazo de propuesta del asesor (código + pruebas en vivo en dev, vales 776 y 183). Flujo cumple §1.2 (permisos, bloqueos de confirmar/modificar, rechaza/acepta/cancela, historial).
ESTADO: CERRADO. El choque de la segunda fusión (contador), los códigos HTTP, el orden de validación y la ronda duplicada entre procesos (FOR UPDATE) se corrigieron en fix/correcciones (PR #136); lo de fusionado_por/propuesta_general_url se decidió dejar como está; ver [[vales/correcciones-60-61-estado]]. Learned: (1) [RESUELTO] Hallazgo principal: tras ACEPTAR un rechazo en vale multitaller el vale vuelve a fusionarse, pero propuestaFusion(correlativo) no tiene contador y subirYRegistrarArchivo usa upsert:false sin recuperación de huérfanos -> segunda fusión chocaría con {corr}_PROPUESTA_FUSION; la doc correlativo_documentos_supabase.md:28 asume que un vale no se fusiona dos veces (falso con rechazo). No reproducido de punta a punta. (2) Tras aceptar quedan fusionado_por/propuesta_general_url viejos con vale en CREADO; aprobarGeneral da mensaje engañoso 'ya fue fusionado por otro encargado'. (3) Errores sin status: ronda inexistente=400 (debería 404), 'ya se cerró'=400 (409), lock ocupado=400. (4) validarMensajeChat corre antes del chequeo de dueño. (5) Sin índice único de ronda ABIERTA por taller (solo lock en proceso).

---

<a id="m134"></a>

## #134 Prueba e2e de cadena MOD→MOD2→MOD3 en vales (2026-10-28)

*Descubrimiento · 2026-10-28*

What: cadena completa en dev sobre vale 778 (1 taller): solicitar → supervisor visto+aprobar-modificacion → encargado verificar-adjuntos → asignar → diseñador comenzar → entregar (multipart 'propuesta') → revisar {aprobar:true} → asesor confirmar → RECIBIDO, tres veces (MOD, MOD2, MOD3). Resultado: cada MOD lleva UNA sola 'Propuesta original' apuntando al archivo de propuesta del vale directamente modificado; PDFs de 3 páginas; correcciones de MOD pendiente no permiten quitar la propuesta.
Learned: login único por usuario (sesiones_activas) bloquea relogin con 409 ACTIVE_SESSION_EXISTS; en dev se limpia con DELETE FROM sesiones_activas WHERE usuario_id IN (...) (nunca el del usuario 1). Diseñador rol 6 dev: <correo> / <redactado> (id 97, taller Diseño); encargado diseño id 5; supervisor tienda 1 = ventas1@ (id 13, <redactado>); asesor ventas2@ (id 49, <redactado>). Un vale que ya tuvo un MOD rechazado/dado de baja no puede pedir otro en dev (archivo huérfano en Storage, eliminar() no borra fuera de producción). Sin probar: MOD sobre vale de 2+ talleres (fusión).

---

<a id="m136"></a>

## #136 Vales: correcciones MOD / rechazo de propuesta / multitaller / baja de taller (2026-10-28/29)

*Arquitectura · 2026-10-29*

What: auditoría, pruebas en vivo (BD local) y correcciones de los flujos de corrección, modificación (MOD), rechazo de propuesta, multitaller y baja de taller de vales. Why: asegurar que no den problemas en PROD.

Ramas:
- fix/correcciones: MERGEADA en dev (PR #136, doc correcciones_60.md). Incluye: MOD2/MOD3 llevan UNA sola «Propuesta original» (la del vale modificado); errores de permiso/propiedad en 403; baja de MOD atómica (valeRepository.eliminarYReabrirOriginal, Storage se borra tras el commit); plazo de modificación pasada la hora máxima cuenta desde el siguiente día que recibe vales; fusión con contador {corr}_PROPUESTA_FUSION_X; rechazo de propuesta con 404/409 y 403 antes que 400; FOR UPDATE sobre vale_talleres al abrir un rechazo (evita 2 rondas ABIERTO entre procesos); mensaje de aprobarGeneral según estado; 404 de vale inexistente; valeMutex ahora responde 409 en todo el módulo.
- fix/propuesta-otros-talleres: PUSHEADA a origin, SIN PR (doc correcciones_61.md). Cierra fuga de GET /api/vales/:id/propuesta (un taller leía propuestas ajenas EN_REVISION); regla = propio taller o hermano que comparte y APROBADO, exención de aprobar_general solo en APROBADO_DEPARTAMENTO; errores de rol/propiedad en valeAdjuntosService → 403; docs corregidas (visor con pestañas, carpeta database/migrations).

Decisiones del dueño: NO limpiar fusionado_por al aceptar rechazo; descartado avisar al otro taller cuando se retira una propuesta (el asesor solo rechaza tras la fusión); ignorar fusiones viejas huérfanas en Storage; en PROD solo existen MOD- (no MOD2/MOD3).

(2) fusiones viejas (_FUSION_1) quedan huérfanas y la retención no las borra; (3) en dev/staging Storage.eliminar no borra, por eso pedir otro MOD tras rechazo/baja del mismo vale da 500 (en PROD se recupera solo); (4) falta abrir PR de fix/propuesta-otros-talleres. (Detalle de seguridad omitido.)

Despliegue a PROD (runbook reglas_despliegue.md): main en 2026-10-12 (PR #82), staging 2026-10-24 (PR #135), dev ~11 commits adelante (incluye ce4f7a8 buzón con layout fijo, no revisado). Primera vez que PROD usa el ejecutor de migraciones: 18 scripts nuevos. Variable obligatoria nueva SUPABASE_STORAGE_BUCKET_BORRADORES (+ bucket propio). La purga de retención al primer arranque es IRREVERSIBLE: precargar dias_retencion_* altos (ej. 3650). Orden: refrescar staging (PC del dueño) → PR dev→staging → respaldo main:backup → env var → mantenimiento → PR staging→main (1 aprobación, merge commit). El agente no ejecuta refresco/respaldo ni toca producción. Módulo Generador de Prompts fuera de dev.

Verificado en vivo: cadena MOD→MOD2→MOD3; MOD en vales de 2 y 3 talleres con fusión; rechazo en 1 y varios talleres con segunda fusión; estrés de 25 rondas concurrentes sin deadlocks; vencimiento de MOD sin autorizar y de plazo de adjuntos; baja de taller manual y automática; asistentes de Diseño, UV/3D y Protextil; purga de retención con archivos compartidos.

Cuentas dev (BD local solamente): asesor <correo>/<redactado> (id 49); supervisor tienda 1 ventas1@/<redactado> (13); encargados encargado.diseno@/<redactado> (5), encargado.uv3d@/<redactado> (6), encargado.protextil@/<redactado> (25); diseñadores disenador1@ (97) y disenador8@ (104) con <redactado>; asistente@/<redactado> (11); asist.uv3d.test@/<redactado> (118); asist.<redactado>.test@ (119, hash copiado del 118 en BD local). Login único por usuario: si da 409 ACTIVE_SESSION_EXISTS borrar su fila de sesiones_activas (nunca la del usuario 1).
Related: [[vales/auditoria-correccion-modificacion]], [[vales/auditoria-rechazo-propuesta]], [[vales/prueba-e2e-cadena-mod]].

---

<a id="m137"></a>

## #137 Sesión del 2026-10-29

*Descubrimientos de sesión · 2026-10-29*

- MOD2/MOD3 heredaban una segunda «Propuesta original»; la fusión sin contador chocaba al fusionar de nuevo tras un rechazo aceptado; GET /api/vales/:id/propuesta filtraba propuestas ajenas EN_REVISION (y la excepción de aprobar_general la reabría para encargados y asistentes).
- Dos rondas ABIERTO del mismo taller eran posibles entre procesos (reproducido con Promise.all contra el repositorio); se corrige con SELECT ... FOR UPDATE sobre vale_talleres.
- Storage.eliminar no borra fuera de producción: en dev/staging un MOD rechazado o dado de baja deja archivo huérfano y bloquea pedir otro del mismo vale (en PROD se recupera solo).
las fusiones viejas quedan huérfanas y la retención no las borra. (Detalle de seguridad omitido.)
- Diseño Local nunca coincide con otros talleres en un vale (el sistema lo impide), por lo que comparte_propuestas=0 no aplica a multitaller.
- Login único por usuario (sesiones_activas) bloquea relogins: limpiar su fila en la BD local; MySQL NOW() está en UTC y la app en UTC-6.

---

<a id="m140"></a>

## #140 Vales: confirmación previa al aprobar/desaprobar una propuesta

*Patrón · 2026-10-29*

What: en el modal "Revisar propuesta" del encargado de taller (abrirModalRevisar en public/modules/vales/js/actions/encargado.js), "Aprobar" y "Desaprobar y reasignar" abren primero un modal "¿Estás seguro?" y solo al confirmar se llama revisarPropuesta. Nuevo componente reutilizable public/modules/vales/js/components/confirmar.js: confirmarAccion({title, mensaje, textoConfirmar, claseConfirmar, alConfirmar}).
Why: un encargado aprobó un vale que no quería. Reusa el marcado del modal de eliminar borrador (borradores.js) sin CSS nuevo, por eso no requirió mockup en Figma (regla de reglas_disenoUI.md: mockup solo para diseño nuevo).
Where: rama feat/confirmar-aprobacion-propuesta (commit dd8ff6f, PR hecho por el usuario); doc en .agents/modulos/vales de arte/flujo_vale_de_arte.md ("Confirmación previa"). Aprobada visualmente por el usuario en local; ya desplegada en staging.
Learned: Escape con la confirmación abierta cierra ambas ventanas (mismo comportamiento previo del modal eliminar borrador). No existía confirmación genérica compartida; abrirModalAprobarGeneral (fusión) NO se tocó. Cuenta admin de pruebas local y cuentas del encabezado de database/users.sql sirven para probar en el servidor que levanta el usuario.

---

<a id="m145"></a>

## #145 Plan: vales-notificaciones-chat-supervisor-modales (odd/vales-notificaciones-chat-supervisor-modales/tasks)

*Decisión · 2026-11-02*

Mirror de odd/tasks/vales-notificaciones-chat-supervisor-modales.md (estado final, 2026-11-02). Rama feat/vales-notificaciones-chat-supervisor-modales (desde dev 3b94fbf), pusheada a origin a pedido del dueño; el PR a dev lo hace él.

Tareas (todas hechas; verificadas solo con node --check, UI sin probar en navegador):
- T1 (109100a) Notificaciones: los avisos de vencimiento (EXPIRADO, ADJUNTOS_VENCIDOS, POR_EXPIRAR) y de baja YA existían. Huecos cerrados: tipo VALE_DADO_DE_BAJA en darDeBaja; quitarTallerDeVale avisa al diseñador asignado; helper salasDeInvolucrados en valeHelpers.js (asesor dueño + supervisores de su tienda + talleres activos + diseñadores, calculado antes del borrado). notificaciones.vale_id es ON DELETE SET NULL; tipo máx 30 caracteres.
- T2 (4966588) El supervisor que cubre la tienda del asesor lee en SOLO LECTURA el chat de rechazo de adjuntos (mientras está abierto) y el de rechazo de propuesta (todas las rondas), lado SUPERVISOR. esSupervisorDelAsesor en valeHelpers. Límite: hilosVisibles usa listarAsesoresPorSupervisor (solo asesores rol 2 activos), por eso no sale el botón en el buzón para vales de otro supervisor ni de asesor inactivo (el acceso directo sí funciona). No recibe avisos por mensajes (no pedido).
- T3 (43134e1) parche del rechazo del rechazo (último mensaje del taller como motivo): REEMPLAZADO por T6 porque duplicaba el mensaje (rechazoRepository.cerrar inserta el motivo como mensaje del taller) y podía tomar un mensaje de otra ronda.
- T4 (c19a006) alCerrar opcional en abrirModal (components/modal.js); «Ver info» del supervisor vuelve al modal general.
- T5 (77ab409) Modales de personal de tiendas y talleres (admin) repintan en sitio sin cerrarse.
- T6 (0cf988a) Opción C: «Rechazar» del taller abre un modal propio «Motivo del rechazo» (abrirModal + wireContador, 200 caracteres, sin CSS nuevo); el motivo se guarda una vez. Escape cierra solo el modal pequeño (listener keydown en window en fase de captura, porque cada modal registra su Escape en document). Raíz del bug original: el motivo se leía del textarea del chat, que mandar() vacía al enviar.
- T7 (ed1cdbe) Docs: supervisor dueño puede rechazar la propuesta de sus vales.
- Migración 26_supervisor_rechazar_propuesta.sql (baef7df): asigna vales.rechazar_propuesta al rol 3 (Supervisor de Ventas), idempotente. El permiso es por rol pero esAsesorDuenio exige ser dueño: solo rechaza propuestas de vales que creó. Aplicada en local (BD munditrofeos, development, localhost) con INSERT directo porque 24 y 25 (prompts) seguían pendientes; en staging y producción corre sola al arrancar. Requiere cerrar sesión y volver a entrar (el permiso viaja en el token).
- Docs actualizadas: flujo_vale_de_arte.md (§1.2, §2.1, §3, §8), baja_taller_multitaller.md, centro_notificaciones_por_modulo.md, admin/README.md.

Prueba local: vale 9142 (GT-MTC-1126-9142) creado por el agente en la BD local, dueño <correo> (rol 3, sin fila en asesores: puede crear si otro supervisor cubre su tienda), en PENDIENTE_CONFIRMACION con el taller Diseño aprobado (encargado.diseno se autoasignó y entregó con PDF). Cuentas de prueba: cabecera de database/users.sql (<redactado>, <redactado>).

Revisión nativa (RDD activo): assess dio high por archivos sin seguimiento (.atl/); el STATUS pide declarar la selección de untracked con schema gentle-ai.review-intended-untracked-selection/v1 y no se completó (formato desconocido). Pendiente de decisión del dueño.

Pendiente: prueba funcional del dueño (reiniciar servidor), PR a dev, y decidir si se quiere avisos de chat para el supervisor.

---

<a id="m147"></a>

## #147 Datos de prueba locales de vales y manejo de sesiones únicas (2026-11-02)

> **Corrección (2026-12-07):** lo que esta nota dice sobre un supervisor sin fila en `asesores` ya no vale: el código la exige para crear. Ver [problemas conocidos](problemas-conocidos.md).

*Descubrimiento · 2026-11-02*

What: vales de prueba creados en la BD LOCAL (munditrofeos, development, localhost) para probar chats y la vista del supervisor, más lecciones sobre sesiones únicas.
Why: el dueño quiso ver como supervisor (<persona> = <correo>, id 13, cubre tiendas 1 y 2) los vales de un asesor a su cargo (ventas2 = <persona>, id 49, tienda MTC).
Where / datos (solo BD local, no existen en staging ni producción):
- 9142 GT-MTC-1126-9142 (dueño ventas1): pendiente de confirmación, ronda 179 de rechazo de propuesta ABIERTA (la 178 ya estaba cerrada); sirve para probar «Rechazar» del encargado (modal propio).
- 9143 GT-MTC-1126-9143 (dueño ventas1): taller en ADJUNTOS_RECHAZADOS con chat abierto; vence 2026-11-03 10:55:45 (se borra solo).
- 9144 GT-MTC-1126-9144 (dueño ventas2): solo rechazo de adjuntos, chat abierto de 4 mensajes; vence 2026-11-03 11:05:31.
- 9145 GT-MTC-1126-9145 (dueño ventas2): solo rechazo de recibido, ronda 180 ABIERTA, 3 mensajes.
- 9146 GT-MTC-1126-9146 (dueño ventas2): rechazado por adjuntos (chat cerrado por acuerdo) y luego por recibido, ronda 181 ABIERTA.
Cuentas (cabecera de database/users.sql): ventas1 <redactado>, ventas2 <redactado>, <correo> <redactado> (taller 1 Diseño, user 5). Los diseñadores no tienen contraseña documentada.
Learned:
- Los dos chats de rechazo no pueden estar abiertos a la vez en un vale: el de adjuntos se cierra al verificar y solo entonces el vale llega a pendiente de confirmación.
- Sesión única por cuenta: el login da 409 ACTIVE_SESSION_EXISTS si la cuenta tiene sesión; una sesión sin conexiones se libera sola a los 30 s (GRACIA_SEGUNDOS en sesionRepository), así que NO hace falta borrar sesiones_activas. Solo borrar filas propias (sin conexiones, iniciadas por el script) y nunca las del dueño (conexiones_activas > 0).
- Los scripts de prueba con varias cuentas deben cerrar sesión en finally y nunca usar process.exit; loguear primero la cuenta en disputa. Scripts de apoyo en el scratchpad de la sesión (flujo.mjs, esc.mjs, escb.mjs, tres.mjs).
- Crear vales de prueba sube imágenes y PDF mínimos al bucket de Storage del .env; los borrados solo corren en producción, por lo que esos archivos quedan.
- El servidor del dueño ya tenía el backend nuevo: ventas1 leyó los chats en solo lectura (lado SUPERVISOR, puede_escribir false).

---

<a id="m149"></a>

## #149 Rama fix/fixes: modal «Rechazar» del taller usa el patrón de «Solventado»

*Decisión · 2026-11-03*

What: rama fix/fixes (desde dev afca411 tras el PR #150) para varios arreglos; el primero es el modal del «Rechazar» del taller sobre el rechazo de propuesta del asesor. Commit 8818fb5 (enmendado, sin push; el dueño pide el push).
Decisión final del dueño (2026-11-03): usar el patrón del modal «Avisar al taller» (Solventado) de adjuntos: título «Rechazar — {taller}», recuadro informativo, caja editable obligatoria con el mensaje por defecto «Rechazado», y un chip sugerido «Favor solicitar una modificación» (clase chip-motivo en un div motivos-rapidos, como en el rechazo de adjuntos; el clic reemplaza el texto). Botones Volver y Rechazar. Quien actúa es el encargado o asistente del taller (el diseñador solo lee).
Where: public/modules/vales/js/actions/rechazoPropuesta.js (abrirModalMotivoRechazo, MENSAJE_RECHAZO_POR_DEFECTO, MOTIVOS_RAPIDOS_RECHAZO) y flujo_vale_de_arte.md §1.2. El backend no cambió: el mensaje se guarda una sola vez como mensaje del taller.
Learned: el aviso no repite la advertencia de mensajes TEMPORALES de adjuntos porque el hilo del rechazo de propuesta permanece como registro. Primera interpretación errónea mía: puse «Favor solicitar una modificación» como texto por defecto; el dueño quería «Rechazado» por defecto y esa frase solo como sugerencia. Un commit local sin push puede enmendarse. Verificado solo con node --check; UI sin probar. Vale de prueba local 9147 (GT-MTC-1126-9147, dueña ventas2) en pendiente de confirmación sin rechazo para probar ambos lados con ventas2 y encargado.diseno.

---

<a id="m150"></a>

## #150 fix/fixes: estado de la rama y selectores en cascada reutilizables con «Todas»

*Decisión · 2026-11-03*

What: estado de la rama fix/fixes (desde dev afca411, 2026-11-03). PUSHEADA a origin/fix/fixes el 2026-11-03 a pedido del dueño: 17 commits (corrige el «18» de la nota anterior), sin atribución de IA. El PR a dev lo hace el dueño.
Commits: modal Rechazar del taller con «Rechazado» + chip «Favor solicitar una modificación»; ícono rojo (alert-circle-outline, icon-danger) para el encargado cuando el asesor rechaza la propuesta; modal Aceptar con «Lo corregiré» (guarda el mensaje del taller en el hilo, backend aceptar acepta mensaje opcional); «Ya lo atendí» en el chat de adjuntos; el ícono rojo de adjuntos abre directo el chat (selector si hay varios talleres) y el vencimiento de adjuntos es un badge rojo «Vence en N h» bajo el pipeline (marcaVenceAdjuntos en valePipeline.js, solo asesor/supervisor/lectura); chat de adjuntos POR TURNOS (RECHAZADOS escribe solo el asesor, RESPONDIDOS solo el taller; esSuTurno en valeAdjuntosService); modal de rechazo del supervisor con «Rechazado» + chips (creación y modificación); «Reenviar a autorización» dentro del modal «Vale rechazado» abajo a la izquierda; el visor «Ver vale» del supervisor vuelve al modal «Ver vale de arte» (alCerrar opcional en abrirVisor); selector de tienda con filas «Todas — país/grupo» en Buzón, Reportes y filtros de Administración; filtro de taller de Reportes con «Todas — país».
Decisión de diseño de selectores: public/js/menuCascada.js con opt-in `conTodas` (solo filtros; los campos de formulario exigen un valor único y no lo llevan: tienda del taller local, roles, producto de prompts); helpers crearFiltroTiendas/crearFiltroTalleres; resolución de valores `pais:<nombre>`/`grupo:<depto>` a ids en public/js/filtroCascada.js (puro; vales/js/utils/filtroTiendas.js lo re-exporta); el servidor recibe `tiendaIds`/`tallerIds` (CSV, tope 500; el repositorio usa tallerFiltroIds porque tallerIds ya es el alcance); el supervisor valida cada id contra su alcance; etiqueta del PDF derivada en servidor («País: X», «Grupo: …», «Tiendas/Talleres: N»). La etiqueta se queda «Todas — {país}» (el dueño descartó solo «Todos»). Riesgo conocido: `grupo:<depto>` no incluye el país. El versionado de estáticos cubre los archivos nuevos de public/js automáticamente (bloqueImportMap).
Learned: los scripts de edición deben validar todos los reemplazos antes de escribir (uno falló a medias); un heredoc de Bash pierde las barras invertidas de las regex (verificar los archivos generados con una prueba funcional); node --watch recarga el backend; la consulta de procesos de Windows fue bloqueada por el clasificador. Pendiente: el dueño prueba en navegador (reiniciar servidor), crear 4 vales normales y 4 MOD esperando autorización (requiere sin sesión en ventas1 y ventas2), revisión nativa sin completar (.atl/ sin seguimiento), PR a dev.

---

<a id="m151"></a>

## #151 BD local: nuevo encargado de Diseño Local P13 y <persona> pasa a diseñador (2026-11-03)

*Configuración · 2026-11-03*

What: cambio SOLO en la BD LOCAL (munditrofeos, development, localhost), autorizado por el dueño el 2026-11-03, para probar el flujo completo de Diseño Local - P13 (taller id 4).
Hecho: usuario nuevo id 123 «Encargado Diseño Local P13» (encapsulado en una transacción), email <correo>, rol 10 (Diseño Local), contraseña de desarrollo <redactado> (hash bcrypt generado localmente; no se copió ningún hash), y talleres.encargado_id=123 para el taller 4. <persona> (id 27, <correo>) pasó de rol 10 a rol 6 (Diseñador) y se agregó a taller_disenadores (27,4); sigue siendo el diseñador asignado de los vales existentes de ese taller.
Why: Diseño Local - P13 solo tenía a <persona> como encargado y no tenía diseñadores, así que no se podía probar el flujo encargado ↔ diseñador.
Learned: los talleres generales (Diseño, UV/3D, Protextil, tienda_id NULL) los pueden elegir también los asesores Trofex y Premia aunque taller_tiendas solo vincule MTC y MTS (los vales Trofex TX-SJN-1126-9151 y otros tienen vale_talleres a los talleres 1 y 2): mi lectura inicial de taller_tiendas era incorrecta. Tiendas: Premia Z13 = id 3 (P13, supervisor <correo>, 6 asesores); Trofex = ids 14-27 (supervisores <correo> y <correo>). Para revertir en local: devolver talleres.encargado_id a 27, rol 10 a <persona> y borrar taller_disenadores (27,4) y el usuario 123.

---

<a id="m152"></a>

## #152 Auditoría Premia Z13 y Trofex: hallazgos, decisiones del dueño y arreglos (2026-11-03)

*Decisión · 2026-11-03*

What: auditoría de casos de uso por rol en Premia Z13 (flujo completo, 433 casos: 413 ok, 17 dudas, 3 fallas) y Trofex (hasta los talleres, 145 casos) sobre la BD/servidor locales; informes completos en el scratchpad de la sesión (auditoria_p13.md, auditoria_trofex.md; no persisten). Se creó en la BD local un encargado nuevo de Diseño Local - P13 (<correo>, <redactado>) y <persona> (id 27) pasó a Diseñador (ver nota vales/bd-local-encargado-p13).
Decisiones del dueño y arreglos hechos en fix/fixes (commits 97b6d12, 9cf7bac, 3a78418, e4f4b5c, f69aa52; sin push al momento de escribir): (1) todos los supervisores ven el cupo y filtran reportes de los talleres generales de Munditrofeos (tienda_id NULL) + el Diseño Local de sus tiendas + los vinculados por taller_tiendas (tallerRepository.listarIdsPorSupervisor); (2) cantidad = entero 1..2147483647 y cotización 0..99999999.99 (techos de las columnas INT y DECIMAL(10,2); constantes compartidas en valeHelpers; el borrador las reutiliza); (3) teléfono: letras y símbolos dan 400; se aceptan dígitos, un «+» inicial, espacio y guion porque el formulario arma «+502 1234-5678» (el dueño aprobó); (4) acceder a un vale/PDF/propuesta ajeno responde 403 con mensaje claro; inexistente sigue 404; (5) la doc ya no fija el límite diario de cada taller (cada taller tiene límite configurable en Gestionar Talleres; vacío = sin límite); (6) «Cancelar proceso» queda bloqueado en backend y oculto en el botón (flag ya_entrego_propuesta en filas del buzón) si el diseñador ya entregó una propuesta de ese vale: evita aprobar la propuesta vieja de una ronda desaprobada (valeTallerService._revisarPropuestaInterno no se tocó).
Decididos como NO importantes por el dueño: PDF huérfano de la autorización (nombre fijo + Storage no borra fuera de producción; solo afecta desarrollo/staging); la migración de los datos Trofex (en staging el correlativo TX ya sale bien). Pendientes de indicaciones del dueño (hallazgos Premia): PDF de la MOD- con nombre fijo (500 al re-pedir una modificación tras rechazar/baja, solo fuera de producción), permisos del rol Asesor en la BD local que el seed no le da (revisar producción), borrador 150/30 vs vale 100/20 caracteres, reportes 400 vs 403, doc §2 que dice «entregar sin archivo» pero el código exige PDF.
Learned: los talleres generales no dependen de taller_tiendas (tienda_id NULL); los asesores Trofex sí pueden elegirlos; el correlativo Trofex es TX-<tienda>-<MMAA>-<id> (empresas.prefijo_correlativo con COALESCE al código de país); el cupo diario es global entre Munditrofeos y Trofex; los heredocs de Bash pierden barras invertidas (usar Write para scripts con regex); cargar un servicio de vales sin stub cuelga el proceso (abre MySQL).

---

<a id="m153"></a>

## #153 Filtro de tienda recordado en localStorage (Buzón y Trabajo realizado) y estado de fix/fixes

*Decisión · 2026-11-03*

What: el filtro de tienda del Buzón y de Trabajo realizado se recuerda en el navegador. Commit c985546 en fix/fixes, pusheado a origin (2026-11-03).
Why: pedido del dueño para no re-seleccionar tienda/país/grupo en cada entrada; SOLO Buzón y Trabajo realizado (Reportes no, tiene su propio estado state.reporte.tiendaId).
How: public/modules/vales/js/layout/toolbar.js: clave localStorage `vales.filtroTienda.<userId>` (por usuario); se guarda en onSeleccionar y se restaura antes de valorVigente al cablear la barra; un valor recordado se descarta si ya no existe en el catálogo del usuario (tiendasGerencia: p. ej. el supervisor dejó de cubrir la tienda); todo con try/catch por si localStorage falla. Los dos filtros comparten state.tiendaId. Doc: flujo_vale_de_arte.md §11.
Estado de ramas: el PR anterior de fix/fixes ya está en dev (dev contiene hasta 1442f7c); la rama remota se había borrado y el push la recreó; solo c985546 falta mergear a dev (PR nuevo desde fix/fixes).
Pendiente (puede esperar): revisión nativa (.atl/ sin seguimiento), 4 vales normales + 4 MOD de prueba para el modal de rechazo del supervisor, revisar en producción con un SELECT sobre rol_permisos los permisos de más de los roles Asesor y Administrador (deriva de las migraciones 09 y 12), y la prueba visual del dueño en el navegador de todo lo hecho hoy. Evaluaciones de la sesión: Premia Z13, Trofex, multitaller, vencimientos simulados y Administrador/Gerente, con 16 scripts de prueba en el scratchpad (no persisten).

---

<a id="m156"></a>

## #156 Propuesta general: un solo taller muestra nota y enlaces del diseñador; la fusión muestra los de quien fusiona

*Decisión · 2026-11-04*

What: arreglo de por qué «a veces no salían» los comentarios (nota) y enlaces de las propuestas. Commit d7eb623 en la rama fix/propuesta-nota-enlaces, pusheada a origin (2026-11-04); el PR a dev lo abre el dueño.
Causa: con un solo taller, al aprobarse el vale `_recalcularEstadoVale` (valeTallerService) copia a vales.propuesta_general_url SOLO el PDF; GET /api/vales/:id/propuesta?tipo=general (valeDetalleService.obtenerPropuesta) veía esa URL y devolvía la «fusión» sin nota ni enlaces. Quienes piden tipo=general (asesor, supervisor, Gerente, Administrador) no los veían; el equipo del taller y el diseñador (tipo=taller) sí. Pasaba siempre en Diseño Local (un solo taller por regla) y en cualquier vale de un solo taller de Munditrofeos. Confirmado leyendo código y con datos locales (vales 9153, 9155, 9156, 9176 con nota en la propuesta y nota general vacía). No se pudo mirar staging.
Arreglo: en obtenerPropuesta, tipo=general devuelve la fusión solo si tiene nota o enlaces propios, o si el vale tiene varios talleres; con un solo taller devuelve la propuesta de ese taller completa (archivo, nota, enlaces, quién la entregó, fecha). Sin migración ni cambios de datos; el frontend no usa el campo `origen`. Doc: flujo_vale_de_arte.md §13. Prueba mínima con datos simulados.
DECISIÓN DEL DUEÑO (2026-11-04): el funcionamiento correcto es este. Con varios talleres la propuesta final muestra SOLO la nota y los enlaces que escribe quien fusiona (aprobar-general: PDF obligatorio, nota y hasta 5 enlaces opcionales, guardados en propuesta_general_nota y vale_propuesta_enlaces con propuesta_id NULL); la nota y los enlaces de cada diseñador NO se agregan a la propuesta final, quedan guardados y los ven los demás talleres en «Propuestas de otros talleres». Si quien fusiona quiere que el asesor vea algo de los diseñadores, lo copia en su propia nota o enlaces. No se cambia.
Otras decisiones de la sesión anterior ya registradas en: vales/auditoria-p13-trofex-2026-11-03, vales/filtro-tienda-localstorage, vales/fix-fixes-estado-y-selectores.
Pendiente (puede esperar): revisión nativa (.atl/ sin seguimiento); vales de prueba 4 normales + 4 MOD; revisar en producción con un SELECT sobre rol_permisos los permisos de más de los roles Asesor y Administrador; en staging, si algún vale de un solo taller sigue sin mostrar la nota tras desplegar, avisar con el número.

---

<a id="m157"></a>

## #157 Responsive del panel de notificaciones en el celular y método de prueba (2026-11-04)

*Decisión · 2026-11-04*

What: revisión del responsive de Buzón, Trabajo realizado y Reportes para supervisor, gerente y encargado de taller (360, 390, 768, 1024 y 1366 px). Rama fix/responsive-celular, commit 7a77cd6, mergeada en dev (PR #156).
Hallazgo único: el panel de la campana (.notif-panel en public/css/dashboard.css) medía 360px con position:absolute; right:0 y se salía por la izquierda hasta -73px en pantallas de menos de ~430px. Arreglo: dentro del @media (max-width: 560px) que ya existía, position:fixed con left/right 12px, width:auto, max-height calc(100dvh - 140px). Escritorio (1366) sin cambios. El resto de vistas, el menú de tiendas (hoja inferior), el menú lateral y los toasts no desbordan.
Método útil: en este Chrome resize_window NO cambia el viewport real (innerWidth se queda); para medir con media queries reales se carga /modules/vales/ dentro de un iframe del mismo origen con el ancho exacto. Usar el origen 127.0.0.1:3000 (cookies separadas de localhost) para no tocar las sesiones del dueño; cuentas de prueba <correo>, <correo>, <correo>.
No se comprobó con captura propia: modales Revisar propuesta, Autorizar/Rechazar con chips, Ver vale de arte, visor de documentos, chat de adjuntos y rechazo de propuesta (el escaneo general no mostró desborde).
Aprendizaje de proceso: si hay cambios sin commitear de otra rama (p. ej. módulo viaticos) git bloquea el checkout; no se tocan sin permiso del dueño; el dueño avisa cuando commitea.

---

<a id="m159"></a>

## #159 Parche de inconsistencias de Diseño Local: DESCARTADO

*Decisión · 2026-11-05*

DESCARTADO por el dueño el 2026-11-13: ya no es un pendiente. El archivo odd/tasks/parche-diseno-local.md (auditoría de solo lectura del 2026-11-05, sin commitear) quedó desactualizado: H1 (código de archivo por nombre) lo cerró el cambio de Locales con nombre libre (tienda_id + tiendas.codigo) y F2 (UNIQUE de talleres.tienda_id) perdió sentido porque una sede ahora puede repetirse entre Locales. Los demás ítems (H2 roles por nombre, H3 mensaje con nombres, H4, H5, H6, H7 IDs de rol, F1 vale a un Local sin encargado, F3–F6, P1–P5) NO se implementarán salvo que el dueño los pida de nuevo. El archivo se dejó en el disco sin borrar.

---

<a id="m160"></a>

## #160 Prueba flujo completo del asesor: acciones confirmadas y vale 9204 en BD local (2026-11-05)

*Descubrimiento · 2026-11-05*

What: prueba del flujo completo con UN vale en BD LOCAL (autorizada por el dueño) para confirmar las acciones del asesor sobre su vale, previo a unificarlas bajo vales.crear (rol dual asesor-diseñador para Centroamérica).
Datos creados: vale id 9204 (GT-MTC-1126-9204, asesora <persona> id 49, tienda MTC) queda RECIBIDO con modificado=1; el MOD 9205 se dio de baja (ya no existe). Archivos en bucket vales_de_arte_PRUEBAS. Borrar 9204 a mano si molesta.
Acciones del asesor confirmadas: crear/borradores/capacidad/fechas (vales.crear); corregir, reenviar, responder adjuntos (vales.corregir); dar de baja (vales.dar_de_baja); confirmar (vales.confirmar); solicitar modificación (vales.solicitar_modificacion); rechazar/cancelar propuesta y chat del rechazo (vales.rechazar_propuesta); chat de adjuntos (vales.corregir o verificar_adjuntos). Extras solo con vales.ver: descargar PDF, ver propuesta, leer buzón y chats. Reportes: vales.ver_reportes. Historial: vales.ver_historial. No existe editar ni reabrir.
Learned: frontend permisos.js habilita crear/confirmar/solicitarModificacion por ROL ASESOR sin mirar permiso (corregir/darDeBaja/rechazarPropuesta sí miran permiso). BD local: asesora tiene vales.editar y vales.responder_modificacion_basica sin uso en código. Con un solo taller no hay paso de revisión (entregar deja APROBADO y pasa a PENDIENTE_CONFIRMACION). Supervisor debe llamar /visto antes de autorizar/aprobar. Dar de baja solo en ESPERANDO_AUTORIZACION, SOLICITANDO_MODIFICACION, RECHAZADO o con adjuntos rechazados/respondidos. Confirmar bloqueado con rechazo de propuesta abierto. Vale original con modificado=1 no admite otra modificación aunque el MOD se elimine (causa sin investigar).

---

<a id="m166"></a>

## #166 fix/permisos2: encargados agrupados en vales.gestionar_taller, verificado (2026-11-06)

*Decisión · 2026-11-06*

Rama fix/permisos2 (derivada de fix/permisos b05c247), HEAD 02a5179, sin push; el dueño mergeará la última versión de la rama. Encargados y asistentes de taller agrupados en el permiso nuevo vales.gestionar_taller (reemplaza vales.asignar, vales.revisar, vales.verificar_adjuntos, vales.responder_rechazo_propuesta). Quedan FUERA por decisión del dueño: vales.aprobar_general (solo roles 4 y 7) y vales.trabajar (también diseñadores), ambos con gates por permiso. Commits: 69f77d5 migración 30 + docs; e6ce9fd backend (esDeTaller = tiene el permiso y no es admin; _rolDelBuzon manda a un rol de taller sin permiso a la vista de asesor); 25f0e8e frontend (esEncargadoTaller, esDeTallerODisenador, rolVista); 5516730 app.js (columna Taller y botón de carga de trabajo por permiso); 02a5179 corrección de la migración 30: solo da gestionar_taller a roles con vales.asignar o vales.revisar (la versión anterior lo daba a cualquier rol con alguno de los cuatro y rompía el buzón del asesor en la BD local, porque roles 1 y 2 tenían verificar_adjuntos y responder_rechazo_propuesta sueltos; en producción no ocurría, según respaldo). Verificado por API contra b05c247 con la misma BD: encargados 4,5,9,10, asistentes 7,11,12 y diseñadores iguales en 160 endpoints, flujo de 22 pasos idéntico, sockets y notificaciones idénticos; rol de taller sin permiso no ve buzón general; ventas2 y admin sanos tras la 30 corregida; no hay eventos duplicados para el dueño-encargado (los dos eventos eran vale_evento + notificacion_nueva o vale_refrescar). NO probado visualmente ni el asistente 121 en sala taller:4. Pendientes: parche Diseño Local (odd/tasks/parche-diseno-local.md); seed.sql desactualizado; correr migraciones 27, 28, 29 y 30 juntas al desplegar y relogin por JWT; BD local con vales de prueba hasta 9284.

---

<a id="m170"></a>

## #170 Diseño Local por tienda: decisiones del dueño (2026-11-10)

*Decisión · 2026-11-09*

Actualiza #170 (sigue SIN implementar). Decisiones del dueño 2026-11-10: (1) SAA, SMG y ECL (todas de El Salvador) trabajan sus vales de arte en el Diseño Local de SSV, por indicación de gerencia (ECL tiene hoy su propio Local t8; habrá que reasignar). (2) Feriados: los mismos para todo El Salvador (país del Local sede). (3) Cupo: sin límite por ahora; el dueño lo discutirá con gerencia. (4) CAMBIO DE DISEÑO: una tienda debe poder tener MÁS DE UN taller (a futuro El Salvador será similar a MundiTrofeos, que tiene varios talleres). Por tanto la tabla taller_local_tiendas NO lleva tienda_id como PK: clave compuesta (tienda_id, taller_id); la regla «un Local por tienda» (LIMIT 1, validarEleccionTalleres) deja de valer y hay que revisarla. Pendiente de decidir: si un vale puede mezclar varios talleres Local/generales de una misma tienda (hoy se rechaza mezclar Local con generales). Plan de migración: copiar 1:1 desde talleres.tienda_id (comportamiento idéntico) y asignar SAA/SMG/ECL a SSV desde el admin, no en la migración.

---

<a id="m172"></a>

## #172 Diseño Local por tienda: multi-Local replica el multitaller general

*Decisión · 2026-11-10*

Decisión del dueño 2026-11-10 (sin implementar; actualiza la regla de mezcla): un vale a varios Locales sigue la MISMA lógica del multitaller general (filas por taller, propuestas compartidas, fusión, rechazo por taller, cierre sin filas abiertas), replicada para Locales. Mezcla: generales entre sí y Locales entre sí, nunca generales con Local. Elegibilidad por tienda atendida: una tienda como ECL, que usa el diseño de SSV, puede elegir todos los Locales que SSV tenga (ahora o a futuro). Fusión: la hace quien tenga el permiso vales.aprobar_general (por permiso, no por rol); el rol 10 no lo trae por defecto, el admin se lo asigna al encargado del Local que deba fusionar.

---

<a id="m173"></a>

## #173 ODD diseno-local-multitienda: mergeado a dev (PR #171)

*Arquitectura · 2026-11-10*

ESTADO FINAL 2026-11-10: feature/diseno-local-multitienda MERGEADA a dev (PR #171). Tareas T1–T6 hechas y verificadas: T1 migración 33 taller_local_tiendas(taller_id, tienda_id) PK compuesta, copiada 1 a 1 desde talleres.tienda_id; T2 elegibilidad por tiendas_atendidas_ids y mezcla (Locales entre sí o generales entre sí, nunca mezclados); T3 admin: crearLocal transaccional y acción «Asignar tiendas» (la sede no se puede quitar); T5 pestaña «Propuestas compartidas» (grupo: generales juntos; Locales del mismo país; comparte_propuestas de Locales en 0 hasta que el admin lo active); T6 Locales con nombre libre y tienda principal repetible (codigoTaller usa tienda_id y tiendas.codigo). T4 pruebas y docs incluidas. Archivo de tareas: odd/tasks/diseno-local-multitienda.md. Decisiones: #170 y #172. Cierre general con despliegue y pruebas: #177. Sigue abierto: en producción asignar SAA, SMG y ECL al Local de SSV desde el admin y activar «Propuestas compartidas» donde el dueño decida.

---

<a id="m177"></a>

## #177 Cierre: Diseño Local multitienda y supervisión por asesor (2026-11-10)

*Arquitectura · 2026-11-10*

ESTADO: todo mergeado a dev (PR #171 Diseño Local multitienda, #173 supervisión por asesor, #170 buzón del encargado). (1) Diseño Local multitienda: migración 33 taller_local_tiendas, elegibilidad por tiendas_atendidas_ids, mezcla (Locales entre sí o generales entre sí, nunca mezclados), admin «Asignar tiendas», pestaña «Propuestas compartidas» (grupo: generales juntos; Locales del mismo país; comparte_propuestas de Locales en 0 hasta que el admin lo active), Locales con nombre libre + tienda principal repetible (codigoTaller usa tienda_id y tiendas.codigo, no el nombre). (2) Supervisión por asesor, migración 34 asesor_supervisores: si el asesor tiene filas, ESOS supervisores autorizan en lugar de los de su tienda; todo pasa por usuarioValeRepository.obtenerSupervisoresDeAsesor/listarAsesoresPorSupervisor (cambian juntas). Cambio de asignación: serializado con conColaDeCreacion(asesor) + valeMutex.conLocksDeVales (todo o nada, orden por id, 409 de reintento si hay un vale ocupado), avisa solo a los supervisores nuevos (ESPERANDO_AUTORIZACION y SOLICITANDO_MODIFICACION), advertencia en el modal del admin (Usuarios, icono «Supervisión especial», permiso admin.tiendas.gestionar). Si todos los asignados quedan inactivos NO cae a los de la tienda; DECISIÓN DEL DUEÑO 2026-11-13: no se bloquea la creación del vale en ese caso (solo advierte el admin en el modal). (3) Buzón del encargado (#170): los vales con taller en VERIFICANDO_ADJUNTOS o ADJUNTOS_RESPONDIDOS se ven siempre, sin importar la ventana de fechas. PRUEBAS hechas: migraciones 27–34 con el ejecutor real sobre copia de PROD (retencion_test), permisos reales conservados, buzones de 30 usuarios sin error, UI en Chrome, socket en vivo, 6 cambios simultáneos por HTTP, carrera real autorizar vs cambiar asignación (autorizar gana, cambio 409, sin estado a medias). DESPLIEGUE: ver config/despliegue-2026-11-13. Cuenta admin de pruebas local en #176.

---

<a id="m182"></a>

## #182 Vales vencidos pasan a borrador: mergeado a dev

*Arquitectura · 2026-11-13*

ESTADO: feature/vencidos-a-borrador MERGEADA a dev (2026-11-13), migración 36_vencidos_a_borrador. Decisiones del dueño: vencimiento por vigencia (ESPERANDO_AUTORIZACION, RECHAZADO) y por adjuntos (solo cuando se borra el vale entero) crea un borrador del asesor ANTES de borrar, con todos los datos, talleres_solicitados completo, correlativo_origen, origen_motivo y vence_en +30 días (DIAS_VIGENCIA); cuenta para el tope de 15 borradores pero NO se rechaza por tope (se guarda por encima); adjuntos copiados al bucket de borradores en mejor esfuerzo (si falla, borrador sin archivos y el vale se borra igual); las MOD- se borran sin borrador pero SIEMPRE con registro en vale_bajas (por vigencia, adjuntos o rechazo); un vale multitaller que solo pierde un taller por adjuntos sigue vivo y no genera borrador. vale_bajas ahora guarda fecha_entrega, motivo_rechazo (solo en BD, el asesor no lo ve), taller_id/taller_nombre y borrador_id; nuevo motivo TALLER_QUITADO (quitar UN taller de un vale multitaller, manual o automático). El correlativo NO se reutiliza (prefijo país-tienda-MMAA + id autoincremental; el borrador enviado nace con otro). Aviso: notificación EXPIRADO_A_BORRADOR solo al asesor («venció (vigencia de N horas laborales | adjuntos sin respuesta) y lo guardamos en tus Borradores») con enlace que abre la lista; supervisores y talleres reciben el texto de siempre; globito sobre el botón Borradores (borradores nuevos por vencimiento, visto_en NULL, se apaga al abrir la lista) y etiquetas «Venció — basado en X» y «Nuevo»; socket borradores_nuevos; el texto de adjuntos sin horas es decisión aceptada. Probado: 20 casos de caja negra, script scripts/vales/verificar-bajas.js ampliado a 23 verificaciones (TALLER_QUITADO manual y automático, borrador por vencimiento, MOD vencida por vigencia y por adjuntos), y demo en navegador (vale vencido → globito → campanita → borrador con imagen).

---

<a id="m183"></a>

## #183 Fecha de entrega por días hábiles: regla vigente y cómo se valida

*Decisión · 2026-11-13*

Rama feature/fecha-entrega-dias-habiles (mergeada a dev, 2026-11-13; trae también Diseño Local entre países). REGLA DEL DUEÑO: se acabó la entrega de hoy para hoy. Se cuentan días de TRABAJO del taller: el día de ingreso cuenta como el primero solo si el vale entra ANTES de la hora máxima de recibimiento del taller (talleres.hora_maxima_recepcion, 12:00 por defecto, hora de Guatemala UTC-6); si entra después, o en día no hábil (sábado = igual que viernes tarde), arranca el siguiente día hábil. Fecha mínima = el día hábil siguiente al último día de trabajo contado. Vale normal 3 días de trabajo; urgente mínimo 1; modificaciones (MOD-) con el mismo cómputo y sus mínimos por tipo (básica 1, media 2, avanzada 3; urgente 1). Día hábil = lunes a viernes sin feriado (viene de horarios_laborales.recibe_vales + feriados, no hardcodeado). Feriados y horarios son los del PAÍS DEL TALLER (general = Guatemala; Local = país de su sede), NO los de la tienda del asesor. Ejemplos con hora 12:00: lunes 9:00 normal→jueves, urgente→martes; lunes 15:00 normal→viernes, urgente→miércoles. SE VUELVE A EXIGIR LA REGLA COMPLETA al corregir, reenviar y autorizar (con el reloj de ese momento): vale creado el martes 17:30 con entrega lunes, autorizado miércoles 10:00 se acepta, miércoles 14:00 se rechaza (mínima pasa al martes siguiente). El plazo de 4 horas laborales de vigencia NO cambia. Código: src/core/calendario/calendarioLaboral.js (fechaMinimaParaTaller con opciones diasHabiles/diasHabilesUrgente/desdeDiaHabil), valeHelpers.opcionesFechaEntrega, DIAS_HABILES_VALE=3 y DIAS_HABILES_VALE_URGENTE=1; docs: documentacion/fecha_entrega_dias_habiles.md y flujo §5.1. Frontend valeForm.js: textos con «días hábiles» y nota «Mínimo DD/MM · N días hábiles de trabajo; hoy cuenta solo si el vale entra antes de las HH:MM». PRUEBAS hechas: 27 casos puros de caja negra, HTTP real (crear/corregir/reenviar/autorizar/MOD con vale desechable), calendario en navegador, simulación de hora límite bajando temporalmente talleres.hora_maxima_recepcion y esperando 65 s por la caché de 60 s del calendario. Una MOD de ingreso en sábado antes de las 12 antes entregaba un día antes; se unificó.

---

<a id="m184"></a>

## #184 Diseño Local entre países: bandera por país y selector agrupado

*Decisión · 2026-11-13*

Mergeado a dev con feature/fecha-entrega-dias-habiles (2026-11-13), migración 35_pais_comparte_diseno_local. Regla del dueño: los asesores de Centroamérica salvo Guatemala pueden enviar vales a cualquier Diseño Local de los demás países de la región (SSV→LEO/MAN); P13 (Guatemala) no se ofrece a otros países y los asesores de Guatemala solo usan su Local. Sin hardcodear: columna paises.comparte_diseno_local (1 en El Salvador, Honduras, Nicaragua y Costa Rica; 0 en Guatemala y el resto), editable por país en el admin → pestaña «Horarios y feriados», sección «Diseño Local entre países». Un Local es elegible para una tienda si la atiende (taller_local_tiendas) O si el país de la tienda y el país de la sede del Local tienen la bandera en 1. Combinación en un vale: generales entre sí, o Locales entre sí SOLO del mismo país; nunca general con Local ni Locales de países distintos. Los generales de Munditrofeos siguen disponibles para todos. Combobox de talleres con optgroup: generales, Locales del país del asesor, demás Locales agrupados por país. Código telefónico del formulario preseleccionado con el país de la tienda del asesor/supervisor (+502/+503/+504/+505/+506); un supervisor sin tienda propia no tiene país (cae a Guatemala) pero tampoco puede crear vales. Estructura previa (ya en dev): taller_local_tiendas(taller_id,tienda_id) permite N tiendas por Local y N Locales por tienda; talleres.tienda_id es la tienda SEDE (país, feriados, código de archivo DISENIO_<sede>); crear Local = nombre libre + tienda principal repetible; codigoTaller usa tienda_id y tiendas.codigo, no el nombre; multi-Local replica la lógica del multitaller general; la fusión la hace quien tenga vales.aprobar_general. Propuestas compartidas: pestaña admin «Propuestas compartidas» (comparte_propuestas por taller; se comparte entre generales y entre Locales del mismo país, grupo calculado en propuestaCompartidaRepository.grupoDe; los Locales quedan en 0 hasta que el admin los active).

---

<a id="m204"></a>

## #204 Vales: historial sobrevive a la baja (vale_baja_historial)

*Arquitectura · 2026-11-18*

**What**: Al eliminar un vale completo (baja del asesor, vencimiento de vigencia o adjuntos, rechazo de MOD-) se copia su vale_historial a la tabla nueva vale_baja_historial antes del DELETE, en la misma transacción que la fila de vale_bajas. Si la copia falla, el vale no se borra. TALLER_QUITADO no copia (el vale sigue vivo).
**Why**: El dueño quiere poder auditar siempre qué pasó con un vale borrado; el cascade de vale_historial lo perdía y vale_bajas solo guardaba la foto final y el motivo.
**Where**: database/migrations/48_vale_baja_historial.sql (sin FKs, usuario_correo y taller_nombre como foto, sin purga); src/modules/vales/repositories/valeRepository.js (_registrarBaja devuelve insertId, _copiarHistorialABaja, usado en eliminarYReabrirOriginal); .agents/modulos/vales de arte/documentacion/registro_de_bajas.md. Rama feat/historial-sobrevive-baja-vale, commit 2959714d, pusheada.
**Learned**: Único DELETE FROM vales de src/ es eliminarYReabrirOriginal. vales.asesor_id es RESTRICT y vales.vale_original_id SET NULL, así que borrar usuarios u originales no arrastra vales. Revisado por lectura: todos los llamadores de valeRepository.actualizarEstado (confirmación, talleres aprobados, fusión) y los cambios de estado por taller escriben historial; los otros UPDATE vales son banderas/URLs/sellos que no tocan estado_id. Decisiones del dueño: SQL directo no importa (solo él accede), documentos quitados, borradores y creación fallida no importan, el pasado no se puede cubrir. Migración 48 elegida por ser la siguiente en dev; NO se aplicó ni probó contra ninguna BD, y scripts/vales/verificar-bajas.js aún no verifica la copia.

---

<a id="m206"></a>

## #206 Vales: confirmación al salir del modal de crear y al autorizar

*Decisión · 2026-11-18*

**What**: En el modal de crear vale, salir (×, Escape, clic fuera, Cancelar) con datos escritos abre un aviso con Seguir editando, Guardar como borrador y Descartar (agregado por mí para no atrapar al usuario). Al autorizar la creación, tras habilitarse el botón por haber visto el vale, se pide confirmación con la pregunta exacta del dueño.
**Why**: Evitar que salgan del modal de crear sin querer, y autorizaciones accidentales.
**Where**: public/modules/vales/js/components/modal.js (opción confirmarCierre, devuelve intentarCerrar; Escape solo actúa en el modal superior), components/confirmar.js (parámetro pregunta), forms/valeForm.js, actions/supervisor.js. Rama feat/vales-confirmaciones, commit 882968a, pusheada.
**Learned**: Solo cubre modo crear (no corregir/modificar/borrador) y autorización de creación; la de modificaciones quedó sin tocar. Primero se hicieron los cambios por error sobre module/viaticos: hay que confirmar la rama antes de editar y partir de dev actualizado. No probado en navegador.

---

<a id="m208"></a>

## #208 Reportes 2 sustituirá a Reportes; permisos de pestaña y de cada reporte

*Decisión · 2026-11-19*

What: la pestaña «Reportes 2» de Vales (contenedor de reportes con combo, ventana de tiempo global, Actualizar y Descargar PDF) existe para borrar por completo «Reportes»; su lógica se migrará a reportes2/ y se eliminará reportes.js y las rutas /api/vales/reportes.
Why: gerencia dijo que los reportes actuales no son útiles; el dueño construye reportes nuevos uno a uno.
Decisiones del dueño: (1) la pestaña la abre el mismo permiso que abre Reportes (vales.ver_reportes); (2) cada reporte del combo tiene su propio permiso (el primero: vales.reporte_actividad_tienda, migración 49_reporte_actividad_tienda, solo Administrador); (3) alcance: quien tiene el permiso vales.supervisar ve solo sus tiendas, el resto todas; (4) «autorizado» = vales.autorizado_en no nulo, los que esperan autorización no cuentan; (5) permisos nuevos SOLO por migración, nunca en seed.sql/schema.sql (estado inicial); (6) mockup Figma mínimo y fiel al diseño existente (tokens de global.css y reglas_disenoUI.md), con escritorio, celular y estados vacío/cargando/error, y también del PDF.
Where: rama feat/vales-reportes-2 (commits 6784a7f6, 0093fbfc, 2604c4a8, 2904e711), sin push; docs en flujo_vale_de_arte.md §11.1 y correcciones_62/63.
Learned: lanzar un escritor delegado con permiso de editar database/ y seed.sql fue bloqueado por el clasificador automático; la migración la escribe el padre aparte. Figma: archivo N85CeWuBlGxZ7xCwK64Czg.

---

<a id="m209"></a>

## #209 Reportes 2 (Vales): estado, decisiones y cómo retomar

*Arquitectura · 2026-11-19*

**What** (FINAL de la sesión 2026-11-20): rama feat/vales-reportes-2 PUSHEADA a origin (HEAD 3973c9a5; 4 commits nuevos sobre 923e2d35: c9e6b140 backend, 5472fdcf frontend, d4132531 test, 3973c9a5 docs; carpeta de trabajo limpia). Primer push de la rama; el PR a dev lo abre el dueño (URL: github.com/JosBar765/portal-empresarial/pull/new/feat/vales-reportes-2). Los commits se agruparon por CAPA (no por feature) porque las features se solapan en los mismos archivos. NADA se probó en navegador ni con datos reales: solo node --check, script de resolución de imports/exports (baseline «fallos: 11» = falsos positivos de `export *` en utils/filtroTiendas.js), pruebas con datos de prueba de módulos puros y generación de PDF con pdf-lib.

**Estado funcional (todo hecho esta sesión)**
1. «Reportes» VIEJO BORRADO (front y back: views/reportes.js, componentes, GET /reportes y /reportes/pdf, valeReporteService.js). Reportes 2 es la única pestaña, rotulada «Reportes» (ids internos reportes2/#reportes2-vista/rep2-* sin cambio). Helpers de período a services/valeReportePeriodo.js; render del desglose a views/reportes2/desglose.js.
2. NUMERACIÓN FIJA en el combo (catalogo.js `orden` + etiquetaNumerada): 1 tiendas, 2 asesores, 3 talleres, 4 diseñadores. El dueño escribió «asesores» dos veces (2 y 4): interpreté el 4 como diseñadores — PENDIENTE de su confirmación. El número es del reporte, no de la posición.
3. FLUJO «GENERAR»: elegir reporte -> filtros propios (GET /api/vales/reportes/actividad-*/opciones, 120/min, sin recorrer vales) -> ventana -> «Generar». Cambiar filtro/ventana solo marca el resultado desactualizado (atenuado + aviso + «Generar» resaltado + PDF deshabilitado). Generan de inmediato: botón, «Reintentar», «Ver el mes completo», modal tienda->asesores. «Ver reporte de este día» (toolbar.js) NO genera (decisión del dueño). Filtros y reporte elegido guardados en localStorage POR USUARIO (vales:rep2Filtros:<id>, vales:rep2Reporte:<id>), restauración idempotente al abrir la pestaña y desde toolbar ANTES de fijar la ventana; claves antiguas sin usuario se borran. Idempotencia OPCIÓN B (solo del navegador): utils/unaALaVez.js evita consultas/PDF duplicados EN CURSO; terminada la operación, pulsar de nuevo vuelve a consultar. Capa en el servidor (single-flight) se probó y se REVIRTIÓ (sesión única por usuario: reglas_autenticacion.md, login nuevo = 409 con sockets).
4. REPORTE DE ASESORES: urgentes en AMARILLO (--color-warning; PDF AMBAR), número visible con 1 urgente, barras pulsables (nombre/azul = todos; tramo amarillo = solo urgentes), clic fuera de las barras deselecciona, selector de asesores SIN ícono y acotado a la tienda elegida (opciones traen tiendaId; views/reportes2/asesoresDeTienda.js), panel del selector alineado a la derecha (no se sale de la ventana). Tienda: hover «N vales».
5. ENFOQUE LOCAL de barras (views/reportes2/enfoque.js) sobre el payload ya generado; el servidor manda contadores.porGrupo={id:{todos,urgentes}} (services/valeReporteContadores.js, ÚNICA implementación de las reglas de conteo).
6. CONTADORES PULSABLES (filtro del desglose, local): urgente, sin entregar, atrasados (total/anteriores/actuales), entregados (total/con atraso/sin atraso). views/reportes2/filtroContadores.js; state.reporte2.contadorElegido/urgenteElegido (nombre con «Elegid» evita persistencia). Decisiones MÍAS a confirmar: un filtro de estado a la vez + «Urgentes» independiente que se combina; «Urgentes» oculta los atrasados anteriores; los números de las tarjetas no cambian; fichas × sobre el desglose; no pulsables si desgloseOmitido; se limpia al cambiar de reporte.
7. PDF CON FILTROS DE LA VISTA (decisión del dueño): con barra enfocada y/o contadores el modal ofrece 3 opciones (Con los filtros aplicados / Todo el desglose / Sin desglose) con «N vales» y aviso >100 filas (UMBRAL_FILAS_PDF); sin filtros, modal clásico. Params SOLO del PDF: desgloseEstado (7 estados; inválido = 400, también en el JSON) y desgloseUrgentes=1 + los de la barra; servidor: services/valeReporteFiltroDesglose.js (filtrarDesglose, aplicarFiltroPdf); encabezado «Desglose filtrado: …». El PDF sale SIEMPRE de la consulta guardada al generar (generado.consulta) + segunda guarda en descargarPdf. Contadores y gráfica del PDF siguen siendo los de la consulta general.
8. VOLUMEN: MAX_VALES = 5000; con más, armar OMITE el desglose (grupos.desgloseOmitido) y la pantalla muestra «Demasiados vales para listarlos» (aviso, no error); contadores/gráfica exactos; PDF imprime nota. Dibujo bajo demanda: secciones plegadas lazy, 50 filas por tabla de sección + «Ver 50 más» (TAMANO_PAGINA). Producción ~160 vales/mes (plataforma desde 2026-10-09).
9. ERRORES TRAZABLES: utils/reporteErrores.js (referencia R-XXXXXX, codigo REPORTE_*, etapa opciones|generar|pdf|limite|permiso; línea [Reportes] ref=... en consola del servidor; exigirPermisoReporte envuelve requirePermission en las 4 rutas), api/errorReporte.js (ErrorReporte en cliente), tarjetas de error por causa con «Referencia · Etapa». Límites: /reportes* 30/min/usuario (compartido con PDF), /opciones 120/min.

**TRAMPA CLAVE**: la regla del filtro por contador está DUPLICADA (frontend filtroContadores.js y servidor valeReporteFiltroDesglose.js). Al tocar una, cambiar la otra y correr `node scripts/reportes/probarFiltroDesglose.mjs` (sin BD ni servidor; código 1 si difieren; comprobado que falla al alterar la regla). Los servicios de tienda/equipos reconstruyen `grupos` campo por campo: reenviar cualquier campo nuevo de armar (p. ej. desgloseOmitido).

**Docs** (.agents/modulos/vales de arte/): documentacion/reportes_2_guia.md (§5.1 checklist para reportes nuevos, §7 trampas, §9 pendientes), reportes_errores.md (guía de errores), reporte_actividad_tienda.md, reporte_actividad_asesores.md, correcciones_66..72.md, flujo_vale_de_arte.md §11/§11.1, README (regla clave de la duplicación). Tareas ODD: odd/tasks/vales-asesores-barra-enfocada.md, vales-reportes-unico-generar.md, vales-reportes-volumen.md, vales-contadores-filtro.md (+ las anteriores).

**Pendientes**: (a) pruebas del dueño en navegador y celular (Generar/desactualizado/PDF, barras y tramo amarillo, contadores pulsables, modal PDF de 3 opciones, selector de asesores por tienda, numeración del combo, «Ver reporte de este día», errores reales); (b) confirmar: numeración #4 = diseñadores, decisiones de los contadores (punto 6), (c) reportes de talleres y diseñadores aún SIN contadores/gráfica/enfoque/modal del PDF (al construirlos usar guía §5.1; hoy imprimen el desglose sin aviso); (d) limpieza aparte de ramas «rendimiento» en valeReporteGruposService.armar y valeReportePdfService, y soloCerrados muerto en barraPeriodoReportes.js; (e) mejora de fondo: filtrar por fecha en SQL (cada consulta carga TODOS los vales y armar corre 2 veces); medir antes; (f) abierto: ¿el reporte de asesores debe contar solo a quienes están en `asesores`? (agrupa por vales.asesor_id sin mirar rol); unión vs supervisor con ambos permisos; subir el límite 30/min solo en development; (g) abrir el PR a dev (lo hace el dueño); migraciones 49 y 50 se aplican solas en staging/producción.

**Reglas del dueño**: commits en español, estilo convencional, SIN atribución de IA; push de la rama de trabajo solo cuando él lo pide (lo pidió el 2026-11-20); nunca a dev/staging/main; no leer .env ni tocar BD/servidor (BD dev solo con permiso explícito por tarea y verificando entorno); CRLF (script de Node en archivo, nunca node -e con comillas); textos en textos.js; estados con nombres completos; comentarios breves; verificar antes de afirmar; una sola pregunta a la vez; un escritor acotado a la vez con superficies de edición exactas.

---

<a id="m212"></a>

## #212 Sesión del 2026-11-19

*Descubrimientos de sesión · 2026-11-19*

- Barras ordenadas en vez de pie (27 tiendas en el seed). La barra pulsable debe enfocar contadores+desglose sin tocar selector/gráfica/PDF. Con una sola tienda en el filtro el servidor no manda gráfica (porTienda null).
- Marcos de Figma de contadores usan auto-layout vertical. Paleta azul+rojo (urgente) validada con el skill dataviz.
- La regla «>=2 tiendas con vales» ocultaba la gráfica; ahora basta 1.

---

<a id="m213"></a>

## #213 ODD tasks: asesores report amber urgent, focusable bars, PDF desglose

*Arquitectura · 2026-11-20*

**What**: Feature odd/tasks/vales-asesores-barra-enfocada.md (branch feat/vales-reportes-2): T1-T5 all done 2026-11-20, verified only with node --check (not run in browser). T1 urgent segment amber (--color-warning / AMBAR in PDF), number always shown (min width 16px). T2 asesor bars focusable: name+blue part = all vales of the asesor, amber part = only urgent (soloUrgentes=1 in valeReporteGruposService.armar); state asesorElegida/asesorElegidaNombre/asesorElegidaUrgentes; selector change clears focus. T3 PDF: asesorDesglose (+soloUrgentes) prints that asesor's desglose, title "<NOMBRE> (solo urgentes)"; generarPdf builds the general report with soloUrgentes:false. T4 selector panel right-aligned >=641px in reportes2.css. T5 docs: reporte_actividad_asesores.md §3.1, reportes_2_guia.md, correcciones_68.md.
**Why**: Owner request 2026-11-20 plus mid-turn amendment (name/blue = all, amber = urgent only).
**Where**: public/modules/vales/js/views/reportes2/*, css/reportes2.css, state.js, valeController._filtrosReporteEquipo, valeReporteEquiposService, valeReporteGruposService.armar, valeReportePdfService._graficaBarras.
**Learned**: Keyboard cannot reach the amber segment (button inside button); only mode "todos". Work stays uncommitted together with the earlier 31 files (overlapping files), no work-unit commits made. Dev DB: 38 test vales by non-asesor accounts were deleted.

---

<a id="m214"></a>

## #214 ODD tasks: vales reportes unico + Generar + errores

*Arquitectura · 2026-11-20*

**What**: Feature odd/tasks/vales-reportes-unico-generar.md DONE 2026-11-20 (T1-T6), branch feat/vales-reportes-2, NOT committed, NOT run in a browser (only node --check, import/export resolution script, and pure-module scripts with fake data). Old Reportes tab deleted (front: views/reportes.js etc.; back: GET /reportes, /reportes/pdf, valeReporteService.js). Reportes 2 is now the only tab, labelled "Reportes" (ids reportes2 unchanged). Flow: pick report -> filters (GET /reportes/actividad-*/opciones, limiter 120/min) -> window -> Generar; changes only mark stale; restore of saved filters at import of views/reportes2.js; nothing auto-generated. Bar focus is local: views/reportes2/enfoque.js + contadores.porGrupo {id:{todos,urgentes}} from services/valeReporteContadores.js. Errors: utils/reporteErrores.js (referencia R-XXXXXX, codigo REPORTE_*, etapa opciones|generar|pdf|limite, one [Reportes] ref=... log line), api/errorReporte.js (ErrorReporte), doc documentacion/reportes_errores.md. Period helpers moved to services/valeReportePeriodo.js; desglose render to views/reportes2/desglose.js.
**Why**: Owner hit 429 (30/min limiter) because each filter/bar click re-queried (each request runs armar twice = 2 full scans); wanted single tab and traceable errors.
**Where**: public/modules/vales/js/*, src/modules/vales/{routes,controllers,services,repositories,utils}.
**Learned**: Pending: browser tests of Generar/stale/errors/Ver reporte del dia; cleanup of rendimiento branches in valeReporteGruposService.armar and valeReportePdfService; soloCerrados in barraPeriodoReportes.js is dead; truncated payload (MAX_VALES 1000) under-lists a focused group (counters stay exact). Work stays uncommitted together with earlier 31+ files.

---

<a id="m215"></a>

## #215 Reportes: volumen, dibujo bajo demanda y aviso de PDF

*Decisión · 2026-11-20*

**What**: 2026-11-20 (branch feat/vales-reportes-2, uncommitted, not run in browser). FINAL behavior for long periods: MAX_VALES = 5000 (valeReporteGruposService.js). If totalVales > MAX_VALES the server OMITS the whole desglose (grupos.desgloseOmitido=true, section totals kept, lists empty) — no more trimming; frontend shows a prominent notice "Demasiados vales para listarlos" (not an error screen) in place of the desglose; counters and bar chart stay exact; PDF prints a note (TEXTO_DESGLOSE_OMITIDO) and skips the sections; a focused bar's PDF (asesorDesglose/tiendaDesglose) still prints that group's desglose (separate query, few vales). Also: desglose draws on demand (folded sections lazy; 50 rows per section table + "Ver 50 mas"; TAMANO_PAGINA=50); PDF modal warns > 100 rows (UMBRAL_FILAS_PDF=100); PDF now uses the query saved at Generar time (generado.consulta) plus a second guard in descargarPdf. Docs: correcciones_70.md.
**Why**: Production ~160 vales/month (platform started 2026-10-09). Owner prefers an explicit omission over a partial list.
**Where**: src/modules/vales/services/{valeReporteGruposService,valeReportePdfService,valeReporteTiendaService,valeReporteEquiposService}.js; public/modules/vales/js/views/reportes2/*.
**Learned**: Tienda/Equipos services rebuild `grupos` explicitly ({agruparPor, secciones, totalVales, truncado, desgloseOmitido}); any new field from armar is silently dropped unless forwarded (this caused a blocker found by the writer). PDF benchmark: 5000 rows 535 ms/169 pages. Pending: filter by date in SQL (every query loads all vales twice), browser tests; talleres/diseñadores reports still print the desglose without the modal/warning (note in guide §9).

---

<a id="m216"></a>

## #216 Reportes Vales: hallazgos técnicos y trampas (2026-11-20)

*Descubrimiento · 2026-11-20*

**What**: Hallazgos y trampas descubiertos construyendo Reportes 2 de Vales (sesión 2026-11-20).
**Why**: Evitar re-descubrirlos en una sesión nueva.
**Where**: src/modules/vales/*, public/modules/vales/js/*.
**Learned**:
- COSTO REAL: cada petición de reporte ejecuta valeReporteGruposService.armar DOS veces (período + atrasados anteriores) y cada una hace valeRepository.listarTodos() (TODOS los vales históricos) + enriquecer + propuestas/talleres/tiendas/usuarios, y filtra en memoria. Por eso el limitador de /reportes* (30 req/min/usuario, compartido entre reportes y PDF; /opciones tiene el suyo de 120/min) se alcanzó probando (cada clic de filtro/barra recargaba; con barra enfocada eran 2 peticiones). Mejora de fondo pendiente: filtrar por fecha en SQL (medir primero). Producción: ~160 vales/mes, plataforma desde 2026-10-09.
- El reporte AGRUPA por vales.asesor_id sin mirar el rol: cuentas de prueba no-asesoras (encargados, asistentes) que crearon vales aparecían como «asesores». En la BD de desarrollo (munditrofeos, localhost, NODE_ENV=development, sin marca de staging en parametros_sistema.entorno) se borraron 38 vales de 9 cuentas sin fila en `asesores` (<persona> rol 4, <persona> rol 6, <persona>, <persona>, <persona>, Encargado Diseño Local P13, Asist Test UV3D/Protextil 1/Local), todos del 5 al 7 de nov; 442 -> 404 vales; hijos en cascada (vale_talleres, propuestas, historial, vistos, archivos); notificaciones vale_id -> NULL; Storage no se tocó. Se hizo con un script Node (transacción, aborta si no es development+localhost) con permiso explícito del dueño. Pregunta abierta: ¿contar solo a quienes están en `asesores`?
- valeReporteTiendaService y valeReporteEquiposService reconstruyen `grupos` campo por campo ({agruparPor, secciones, totalVales, truncado, desgloseOmitido}): cualquier campo nuevo de armar se pierde si no se reenvía.
- responderError(res, error, statusNegocio = 400, extra = {}): el 3er parámetro es el estado de negocio; para agregar codigo/referencia/etapa se usa el 4º (`extra`).
- express-rate-limit con standardHeaders:true ya pone Retry-After antes del handler; req.rateLimit.resetTime sirve para reintentarEnSegundos.
- Reportes viejo: valeReporteService.js NO era borrable entero (Tienda/Equipos usaban periodo + etiquetas): se movió a valeReportePeriodo.js y luego se borró. Ramas «rendimiento» dentro de armar y del PDF quedaron (sin tests).
- Las opciones de filtros (data.filtros/alcance) vivían dentro de la respuesta pesada del reporte; el flujo «Generar» requirió el endpoint /opciones con la misma forma {alcance, filtros}.
- Detección de «resultado desactualizado»: instantánea = JSON([ventana, consulta().toString()]) comparada con la actual. El PDF usa la consulta guardada (generado.consulta). Restaurar filtros debe hacerse al IMPORTAR views/reportes2.js (antes de que verReporteDelDia fije la ventana).
- filtrosReportes2.js guarda todo state.reporte2 salvo reporteId y claves con «Elegid» (barras enfocadas): un filtro nuevo se recuerda solo.
- PDF barato: benchmark pdf-lib con datos de prueba: 1000 filas 143 ms/36 págs/113 KB; 5000 filas 535 ms/169 págs/511 KB. Lo caro es la consulta de vales.
- El desglose es UNA tabla plana por sección (el asesor/tienda es una columna), no una tabla por grupo: la paginación «Ver 50 más» es por sección.
- No hay compresión de respuestas en app.js (el hosting podría comprimir); no se midió el peso real de la respuesta en producción/staging.
- PRUEBAS SIN NAVEGADOR: módulos puros se prueban con scripts en el scratchpad usando Module._load para stubear erroresHttp/valeHelpers (valeHelpers arrastra repositorios y database.js conecta a MySQL AL HACER require; env.js sale con FATAL si el entorno es inválido: no hacer require de esos en pruebas). Comprobación mecánica de imports/exports del frontend con un script (falsos positivos por `export *`: utils/filtroTiendas.js reexporta de /js/filtroCascada.js). Edit multilínea deja LF sueltos en archivos CRLF: normalizar con un script de Node guardado en archivo; `node -e` con comillas/backticks rompe en Git Bash.
- Los subagentes escritores NO pueden crear archivos de informe/guía con Write («Subagents should return findings as text»): la guía reportes_errores.md la escribió el agente padre con el texto del subagente (verificado contra el código antes).
- Los reportes de talleres y diseñadores aún no tienen contadores/gráfica/enfoque/modal del PDF (nota en guía §9).

---

<a id="m217"></a>

## #217 Sesión del 2026-11-20

*Descubrimientos de sesión · 2026-11-20*

- Cada petición de reporte corre armar x2 y cada una carga TODOS los vales: el 429 (30 req/min/usuario) venía de recargar en cada clic; el flujo «Generar» baja ~10x las consultas.
- El reporte agrupa por vales.asesor_id sin mirar rol: se borraron 38 vales de prueba en BD dev (cuentas no-asesoras). Pregunta abierta: contar solo a los que están en `asesores`.
- Tienda/Equipos services descartan campos nuevos de armar si no se reenvían (desgloseOmitido casi se pierde).
- responderError usa el 4º parámetro `extra`; Retry-After lo pone express-rate-limit.
- PDF barato (5000 filas ≈ 0,5 s); lo caro es la consulta. 160 vales/mes en producción desde 2026-10-09.
- Restaurar filtros guardados al importar reportes2.js para que «Ver reporte de este día» gane.
- Subagentes no pueden crear archivos de informe con Write; stubs con Module._load para probar módulos puros sin tocar BD.

---

<a id="m218"></a>

## #218 Reportes Vales: revisión de huecos y decisiones (2026-11-20)

*Decisión · 2026-11-20*

**What**: Revisión de huecos al cierre (2026-11-20) — TODO RESUELTO. (1) «Ver reporte de este día» (layout/toolbar.js verReporteDelDia) NO genera (decisión del dueño: solo al presionar «Generar»); solo restaura filtros, fija la ventana y abre la pestaña. (2) HECHO, aprobado por el dueño: filtros y reporte elegido guardados POR USUARIO (vales:rep2Filtros:<id>, vales:rep2Reporte:<id>); restauración idempotente en utils/filtrosReportes2.js (restaurarFiltrosReportes2), llamada desde cargarReportes2 y desde verReporteDelDia ANTES de fijar la ventana (ya no al importar: state.user es null entonces); guardar no escribe hasta haber restaurado (evita pisar lo guardado con los de fábrica); se borran las claves antiguas sin usuario. Se descartó «borrar localStorage al cerrar sesión» (no cubre sesión vencida/navegador cerrado, toca el logout global y pierde lo que el usuario quiere conservar). Probado con localStorage simulado (11 casos, scratchpad). (3) HECHO: rechazos por permiso dejan rastro: utils/reporteErrores.js exigirPermisoReporte(codigo, reporte, base) envuelve requirePermission en las 4 rutas de reportes (routes.js); etapa=permiso; con permiso o sin sesión delega al base. Probado con stubs. Documentado en reportes_errores.md, correcciones_70.md, guía y flujo §11.1. (Detalle de seguridad omitido.)
**Why**: Pregunta del dueño «¿algún bug que no haya quedado cubierto?».
**Where**: src/modules/vales/utils/reporteErrores.js, src/modules/vales/routes.js, public/modules/vales/js/utils/filtrosReportes2.js, views/reportes2.js, layout/toolbar.js.
**Learned**: requirePermission (core/permissions/permissionMiddleware.js) responde 403 {error} sin referencia ni log. Riesgos aún abiertos: nada probado en navegador (celular, selectores en la fila de filtros, foco de «Ver 50 más», clic en tramo amarillo); mis scripts de prueba viven en el scratchpad (se pierden; ofrecer guardar los de lógica pura en scripts/reportes/); ~60 archivos sin commit; un PDF puede costar hasta 4 lecturas completas de vales y cuenta contra los 30/min.

---

<a id="m219"></a>

## #219 Reportes asesores: selector sin ícono y acotado a la tienda elegida

*Decisión · 2026-11-20*

**What**: 2026-11-20. Reporte de actividad de asesores: (1) el selector de asesores ya no lleva ícono (crearSelectorMultiple: `icono` opcional; el de diseñadores lo conserva). (2) El selector ofrece solo los asesores de la tienda elegida (país/grupo = los de sus tiendas; sin tienda, todos). Servidor: valeReporteEquiposService._opciones agrega `tiendaId` (asesores.tienda_id) a cada asesor (el supervisor «(yo)» no trae tienda y se ofrece siempre). Frontend: views/reportes2/asesoresDeTienda.js (puro) + resolverTiendaIds; en actividadEquipos.js filtroAsesorConTienda.montar tiene pintarAsesores() que re-pinta la lista y poda state.reporte2.asesorIds al cambiar la tienda (marca desactualizado, sin consulta). «Seleccionar todos» con tienda = todos los de la tienda.
**Why**: Pedido del dueño: el selector mostraba a todos los asesores aunque hubiera tienda elegida.
**Where**: src/modules/vales/services/valeReporteEquiposService.js, public/modules/vales/js/{components/selectorMultiple.js, views/reportes2/actividadEquipos.js, views/reportes2/asesoresDeTienda.js}; docs reporte_actividad_asesores.md, correcciones_71.md.
**Learned**: resolverTiendaIds('') = [] significa «todas»; ids de tienda pueden llegar como texto o número (comparar con String). Probado solo con script de datos de prueba; no en navegador.

---

<a id="m220"></a>

## #220 Reportes: «Generar» y PDF idempotentes (duplicados en curso)

*Decisión · 2026-11-20*

**What**: 2026-11-20. «Generar» y el PDF de Reportes son idempotentes por la OPCIÓN B (elegida por el dueño entre A=no hacer nada si está al día, B=solo evitar duplicados en curso, C=reutilizar resultado 60 s): mientras una operación con la misma clave sigue en curso, pedirla otra vez devuelve la misma promesa (una sola consulta); terminada, pedirla de nuevo SÍ vuelve a consultar (se puede refrescar). SOLO del lado del navegador: public/modules/vales/js/utils/unaALaVez.js (crearUnaALaVez(epoca)); views/reportes2.js: generar() -> unaGeneracion(`${reporte.id}|${instantanea}`, ejecutarGeneracion) con epoca = pedidoVigente; descargarPdf() -> unPdf(`${reporte.id}|${generado.instantanea}`, descargarPdfUnaVez); pdfEnCurso deshabilita el botón (se apaga en el finally ANTES de sincronizarControles).
**Why**: generar() no tenía guarda propia: Reintentar / «Ver el mes completo» / salto tiendas->asesores podían lanzar consultas duplicadas (armar x2, listarTodos) y gastar el límite de 30/min.
**Where**: public/modules/vales/js/utils/unaALaVez.js, public/modules/vales/js/views/reportes2.js; docs correcciones_71.md y reportes_2_guia.md §9.
**Learned**: NO fusionar con una generación vencida (seleccionarReporte hace pedidoVigente++ y la respuesta ya no se pinta: la época lo evita) ni entre reportes distintos (la clave incluye reporte.id). Las opciones de filtros NO se fusionan a propósito (pedidoOpciones). DECISIÓN: NO se agrega fusión de peticiones en el servidor (single-flight por usuario en valeController): se probó y se REVIRTIÓ porque el diseño de sesiones permite una sola sesión por usuario (reglas_autenticacion.md: login nuevo = 409 mientras la sesión activa tenga sockets), así que dos dispositivos a la vez no existen; solo dos pestañas del mismo navegador, caso marginal. El dueño no pidió esa capa (malinterpreté «aseguremos idempotencia»; él preguntaba si los botones ya eran idempotentes). Probado con script de 11 casos; no en navegador.

---

<a id="m221"></a>

## #221 Reportes: contadores pulsables y PDF con filtros de la vista

*Decisión · 2026-11-20*

**What**: 2026-11-20 (branch feat/vales-reportes-2, uncommitted, NO probado en navegador). Reportes de tiendas y asesores: (1) los contadores son botones que filtran el DESGLOSE en el frontend (sin consulta): urgente, sin entregar, atrasados (total/anteriores/actuales), entregados (total/con atraso/sin atraso); presionar aplica, volver a presionar quita. Decisiones mías pendientes de confirmar: UN filtro de estado a la vez + «Urgentes» independiente que se combina (intersección); «Urgentes» oculta los atrasados anteriores (el contador de urgentes es relativo a Ingresados, que no los incluye); los números de las tarjetas NO cambian; fichas × sobre el desglose; se combina con la barra enfocada (primero barra, luego contador); no pulsables si desgloseOmitido; se limpia al cambiar de reporte; no persiste. Código: views/reportes2/filtroContadores.js (puro, aplicarFiltroContador), contadoresActividad.js, actividadReporte.js, state.reporte2.contadorElegido/urgenteElegido (el nombre con «Elegid» evita la persistencia). (2) DECISIÓN DEL DUEÑO: el PDF pregunta si imprimir con los filtros de la vista (barra enfocada Y contadores): modal de 3 opciones (Con los filtros aplicados / Todo el desglose / Sin desglose) con «N vales» y aviso >100 filas por opción; sin filtros activos el modal es el de siempre. Frontend: modalDesglosePdf.js (devuelve 'completo'|'sin'|'filtrado'|null), paramsPdf.js (puro, paramsDesglosePdf). Servidor: params SOLO del PDF desgloseEstado (7 estados; otro valor = 400, también en el JSON) y desgloseUrgentes=1; src/modules/vales/services/valeReporteFiltroDesglose.js (filtrarDesglose, aplicarFiltroPdf, etiquetaFiltroDesglose) aplicado en generarPdf de tienda y equipos tras tiendaDesglose/asesorDesglose; encabezado «Desglose filtrado: …»; nota «Ningún vale cumple el filtro del desglose.». Contadores y gráfica del PDF siguen siendo los de la consulta general.
**Why**: Pedido del dueño: filtrar por contador (tiendas y asesores) y que el PDF pregunte por los filtros aplicados (también afecta a la barra).
**Where**: public/modules/vales/js/views/reportes2/*, src/modules/vales/{controllers/valeController.js,services/valeReporteFiltroDesglose.js,services/valeReporteTiendaService.js,services/valeReporteEquiposService.js,services/valeReportePdfService.js,utils/reporteErrores.js}; docs correcciones_72.md, reporte_actividad_tienda.md («Filtrar por contador», «PDF con filtros de la vista»), reporte_actividad_asesores.md §3.2; tareas odd/tasks/vales-contadores-filtro.md.
**Learned**: La regla del filtro está DUPLICADA (frontend ES module + servidor CommonJS): cambiar una = cambiar la otra; la prueba de cruce (16 combinaciones, deepEqual) está en el scratchpad (testFiltroDesglose.mjs), no en el repo: conviene guardarla en scripts/reportes/. Con estado atrasadosAnteriores todas las secciones del período quedan vacías pero atrasadosVigentes no: la nota de «sin vales» del PDF no debe imprimirse en ese caso. Los lectores de filtros del controlador sirven al JSON y al PDF: un parámetro nuevo validado devuelve 400 en ambos.

---

<a id="m222"></a>

## #222 Reportes Vales: regla del filtro duplicada (front/servidor) y pasos para reportes nuevos

*Patrón · 2026-11-20*

**What**: TRAMPA CONOCIDA: la regla del filtro por contador de los reportes de actividad vive en DOS implementaciones que deben dar lo mismo: public/modules/vales/js/views/reportes2/filtroContadores.js (pantalla, ES module) y src/modules/vales/services/valeReporteFiltroDesglose.js (PDF con filtros, CommonJS; no se pueden compartir). Si se separan NO hay error: pantalla y PDF muestran cifras distintas. PRUEBA DE CRUCE en el repo: `node scripts/reportes/probarFiltroDesglose.mjs` (sin BD ni servidor; 16 combinaciones de estado x urgentes, deepEqual de grupos y atrasadosVigentes, no muta la entrada, genera PDFs de prueba; sale con código 1 si difieren). Comprobado que FALLA: al alterar la condición de entregadosConAtraso en el servidor aborta con AssertionError. REGLA: al tocar cualquiera de las dos, cambiar la otra y correr el script antes y después. No es automática (no hay suite/CI) y solo cubre este filtro; las reglas de conteo están en UNA sola implementación (valeReporteContadores.js).
**Why**: Pedido del dueño: documentarlo para que otros agentes hagan cambios próximos y para futuros reportes.
**Where**: documentado en cabeceras de ambos archivos, .agents/modulos/vales de arte/README.md (Reglas clave), documentacion/reportes_2_guia.md §5.1 (checklist para reportes nuevos con contadores/enfoque/filtro/PDF) y §7 (trampa), correcciones_72.md, reporte_actividad_tienda.md.
**Learned**: Checklist de reportes nuevos (guía §5.1): contadores solo en valeReporteContadores.js (porGrupo); enfoque local en enfoque.js; filtro por contador en las DOS copias + ampliar la prueba si cambia la forma del payload; modal del PDF (modalDesglosePdf.js, paramsPdf.js, UMBRAL_FILAS_PDF) y parámetros del PDF en _filtrosReporteTienda/_filtrosReporteEquipo + FILTROS_LOGUEABLES (un valor inválido responde 400 también en el JSON); armar omite el desglose con más de MAX_VALES y los servicios deben REENVIAR grupos.desgloseOmitido (reconstruyen grupos campo por campo); handlers con responderErrorReporte y permisos con exigirPermisoReporte; registro en catalogo.js con ruta/montarFiltros/generar/render/esqueleto/pdf y endpoint /opciones. Al verificar una prueba hay que comprobar que de verdad puede fallar (un primer intento de alterar la regla no cambió nada y la prueba «pasó» en falso).

---

<a id="m223"></a>

## #223 Reportes Vales: numeración fija de reportes en el combo

*Decisión · 2026-11-20*

**What**: 2026-11-20. Los reportes de Reportes llevan un número FIJO (`orden` en views/reportes2/catalogo.js) y el combo los lista en ese orden mostrando «N. Reporte de…» (etiquetaNumerada). Numeración: 1 actividad de tiendas, 2 actividad de asesores, 3 actividad de talleres, 4 actividad de diseñadores. El dueño escribió dos veces «asesores» (puntos 2 y 4): interpreté el 4 como DISEÑADORES (los cuatro reportes existentes) y se lo dije; pendiente de su confirmación. El número es del reporte, no de su posición: quien no tenga el permiso del 1 ve 2, 3 y 4. CATALOGO se ordena con .sort por `orden`; un reporte nuevo toma el siguiente número libre (no reutilizar). Solo cambia el texto del combo: títulos de página y de PDF no llevan el número; los ids (actividad-tienda…) y las claves guardadas no cambian.
**Why**: Pedido del dueño: numerar cada reporte para que salgan en orden en el combo.
**Where**: public/modules/vales/js/views/reportes2/catalogo.js, views/reportes2.js; guía reportes_2_guia.md §2 y §5.
**Learned**: El orden anterior era tiendas, talleres, diseñadores, asesores. No se probó en navegador (solo node --check e import check).

---

<a id="m224"></a>

## #224 Sesión del 2026-11-20

*Descubrimientos de sesión · 2026-11-20*

- Cada petición de reporte corre armar x2 y cada una carga TODOS los vales: el 429 (30/min) venía de recargar en cada clic; el flujo Generar baja ~10x las consultas. PDF barato (5000 filas ≈ 0,5 s).
- Tienda/Equipos services reconstruyen `grupos` campo por campo: los campos nuevos de armar se pierden si no se reenvían (desgloseOmitido casi se pierde).
- Sesión única por usuario (login nuevo = 409 con sockets): no hace falta fusión de peticiones en el servidor; se revirtió una capa que se había agregado.
- La regla del filtro por contador está duplicada (front/servidor); la prueba scripts/reportes/probarFiltroDesglose.mjs las cruza y se comprobó que falla si divergen (un primer intento de alterar la regla no cambió nada y «pasó» en falso).
- Restaurar filtros al importar el módulo no sirve (state.user aún es null): restauración perezosa e idempotente por usuario antes de fijar la ventana.
- Subagentes no pueden crear archivos de informe con Write; stubs con Module._load para probar módulos puros; el shell rompe heredocs con comillas: escribir scripts con Write.

---

<a id="m226"></a>

## #226 Reportes Vales: último commit pusheado de la rama (f06ca88e)

*Descubrimiento · 2026-11-20*

**What**: 2026-11-20. El HEAD pusheado de feat/vales-reportes-2 es f06ca88e (docs(vales): actualizar la guía de Reportes con el estado de la rama, pendientes por confirmar y el prompt para retomar), un commit DESPUÉS de los cuatro por capa que cita el traspaso odd/vales-reportes-2/handoff (c9e6b140 backend, 5472fdcf frontend, d4132531 test, 3973c9a5 docs). Local == origin, carpeta limpia. La guía reportes_2_guia.md ya trae: estado de la rama tras el push, pendientes por confirmar (numeración con el 4 = diseñadores, decisiones de los contadores, contadores y gráfica del PDF generales, idempotencia solo del navegador), preguntas abiertas (contar solo `asesores`, unión vs supervisor, límite 30/min en desarrollo) y el prompt de retomar actualizado (§10).
**Why**: El traspaso nombraba 3973c9a5 como HEAD; este registro evita confundirse con el commit de ajuste de la guía. Las notas ODD vales-reportes-unico-generar y vales-reportes-volumen dicen «sin commit»: están superadas, manda el traspaso.
**Where**: .agents/modulos/vales de arte/documentacion/reportes_2_guia.md.
**Learned**: El PR a dev lo abre el dueño; nada se probó en navegador.

---

<a id="m227"></a>

## #227 ODD feature doc: vales-filtro-tiendas-multiple

*Decisión · 2026-11-20*

**What**: T1-T5 done, commit 0e382ed5 on feat/vales-filtro-tiendas-multiple (local, not pushed). Locator: odd/tasks/vales-filtro-tiendas-multiple.md (untracked).
**Why**: Supervisors want to view several stores at once in Buzón/Trabajo realizado.
**Where**: public/js/menuCascada.js (opt-in `multiple`), public/js/filtroCascada.js (comma list "3,7,9" -> tiendaIds), public/css/menu-cascada.css, vales toolbar.js, scripts/vales/probarFiltroTiendasMultiple.js, docs correcciones_73.md.
**Learned**: Buzón and Trabajo realizado share state.tiendaId via construirQueryBase(); backend idsDeFiltro accepts id lists (cap 500), no backend change. ci:sintaxis parses .mjs as CommonJS, so test scripts must be .js. Menu CSS is public/css/menu-cascada.css. Pending: browser test by the user; correcciones numbering 73 chosen because reportes-2 branch uses up to 72 (dev has up to 61).

---

<a id="m228"></a>

## #228 ODD feature doc: vales-moneda-por-pais

*Decisión · 2026-11-21*

**What**: Vale cotización currency now comes from the country of the vale's tienda (was hardcoded «Q»). T1-T5 done; commits 07411da1 (feat) and 9099a004 (docs) on feat/vales-moneda-por-pais, PUSHED to origin (2026-11-21). Locator: odd/tasks/vales-moneda-por-pais.md (untracked).
**Why**: Only Guatemala uses quetzales; other countries' tiendas need their own currency.
**Where**: database/migrations/51_paises_moneda.sql (paises.moneda_simbolo/moneda_codigo, seeded GT Q, SV $, HN L, NI C$, CR ₡), src/core/utils/moneda.js, valeRepository SELECT_VALE join, catalogoRepository, tallerRepository.contextoDeTienda, valeCatalogoService.miPais, valePdfService, public/modules/vales/js/utils/formato.js, valeForm.js, supervisor.js; docs correcciones_74.md + flujo.
**Learned**: pdf-lib standard fonts are WinAnsi so ₡ falls back to «CRC 5.00» in the PDF. Migration 51 chosen to avoid colliding with reportes-2 branch (49/50). Pending: user runs npm run migrate + browser/PDF test; Belice has no currency; no admin UI to edit currencies (UPDATE on paises). PR to dev is the user's.

---

<a id="m229"></a>

## #229 Reportes: selector múltiple de tiendas (dev) adaptado en tiendas y asesores

*Decisión · 2026-11-21*

**What**: 2026-11-21. El dueño cambió el selector de tiendas en dev (PR #197/#198: modo múltiple `multiple: true` en public/js/menuCascada.js + filtroCascada.js; asesores especiales «a<id>» solo Buzón; moneda por país, migración 51). Se hizo `git merge origin/dev` en feat/vales-reportes-2 (commit local 7b8b21fd; conflictos: flujo_vale_de_arte.md ganó mi §11 sin la sección vieja de Reportes, y toolbar.js unió imports: resolverTiendaIds, resolverAsesorIds, valorDeAsesor + restaurarFiltrosReportes2). Reportes de tiendas y de asesores ahora crean el selector con multiple:true. El menú múltiple emite ids sueltos («3,7,9»), NUNCA «pais:X»/«grupo:Y» (la casilla del padre marca todas sus tiendas); el servidor NO cambió (ya aceptaba tiendaIds, tope 500; etiquetaTiendasFiltro rotula País/Grupo/«N seleccionadas»). Riesgo atendido: valores guardados en localStorage antes del cambio con «pais:X»: views/reportes2/valorTiendas.js (normalizarValorTiendas, puro) los convierte a lista de ids y descarta ids que no existen (una tienda inexistente suelta vuelve a «todas»; antes daba 400). El selector de asesores sigue acotado a las tiendas elegidas (varias). Cada casilla = alCambiar (marca desactualizado, no consulta). El selector de talleres NO cambió. No se pasa `asesores` → sin «Supervisión especial» en reportes.
**Why**: Pedido del dueño: usar el selector nuevo también en los reportes.
**Where**: public/modules/vales/js/views/reportes2/{actividadTienda,actividadEquipos,valorTiendas}.js; scripts/reportes/probarValorTiendas.mjs (14 casos, sin BD); docs correcciones_76.md, reporte_actividad_*.md, guía, flujo.
**Learned**: En Git Bash `git show rama:ruta` falla con rutas con espacios/colon por conversión de rutas: usar MSYS_NO_PATHCONV=1. El panel del menú vive en document.body (limpiarMenusCascadaHuerfanos limpia huérfanos al re-montar). PENDIENTE: probar en navegador (panel múltiple dentro de la fila de filtros, que marcar no cierre el menú, rótulo del botón). El merge y la adaptación NO están pusheados; la adaptación (valorTiendas, 2 reportes, docs, script) está sin commit.

---

<a id="m230"></a>

## #230 Reportes Vales: la rama trae dev y otra sesión trabaja en ella; no pisar correcciones_NN

*Descubrimiento · 2026-11-21*

**What**: 2026-11-21. Tras el push de f06ca88e, feat/vales-reportes-2 recibió un MERGE de dev (7b8b21fd «traer dev (selector múltiple de tiendas y moneda por país)»; local ahead 10 de origin, SIN pushear) y OTRA SESIÓN trabaja en esa misma rama/carpeta: archivos modificados ajenos sin commit (actividadEquipos.js, actividadTienda.js, valorTiendas.js, probarValorTiendas.mjs, flujo_vale_de_arte.md, correcciones_76.md, tareas ODD vales-filtro-asesores-especiales / vales-filtro-tiendas-multiple / vales-moneda-por-pais) y ediciones ajenas dentro de los mismos docs de reportes (reporte_actividad_tienda.md, reporte_actividad_asesores.md). Los números correcciones_73 a 76 son de OTRAS funciones (73 = filtro de tienda múltiple en Buzón, traído por el merge de dev); los de Reportes son 66 a 72 y 77. Cambio hecho hoy: la línea de filtros del PDF de Reportes 2 va en NEGRITA en vez de resaltada en amarillo (valeReportePdfService._encabezado; se quitó AMARILLO_RESALTE; registro correcciones_77.md); verificado leyendo el contenido del PDF (Helvetica-Bold, sin rectángulo amarillo; no se vio renderizado: no hay pdftoppm).
**Why**: Error mío corregido: un script escribió correcciones_73.md sin comprobar que existiera y pisó el de dev en la carpeta de trabajo; se restauró con git checkout y mi registro pasó al 77.
**Where**: src/modules/vales/services/valeReportePdfService.js; .agents/modulos/vales de arte/documentacion/correcciones_77.md.
**Learned**: Antes de crear un correcciones_NN.md: listar los números del DISCO y de git (ls + git ls-files) y escribir con flag 'wx' (falla si existe); el siguiente número libre cambia cuando se mergea dev. Con otra sesión activa en la misma carpeta NO commitear por capa/pathspec amplio: `git status` mezcla trabajo ajeno; commitear solo archivos propios y revisar `git diff` por hunk (los docs tienda/asesores/guía mezclan ediciones de ambas sesiones). No usar `git add -A`. El traspaso odd/vales-reportes-2/handoff cita HEAD f06ca88e: el HEAD real ahora es posterior (merge de dev).

---

<a id="m231"></a>

## #231 ODD tasks: reporte de actividad de diseñadores (contadores, gráfica agrupada, PDF)

*Arquitectura · 2026-11-21*

> Reemplazada por la nota #236.

**What**: 2026-11-21, T1-T5 HECHAS (sin commit; sin probar en navegador ni con datos reales; el PDF no se vio dibujado: no hay pdftoppm, solo verificación estructural decodificando el contenido). Reporte #4 «actividad de diseñadores» (el dueño escribió «asesores» por error): contadores = los 5 de siempre (vales únicos) + EFECTIVIDAD (entregados ÷ ingresados) + ENTREGAS A TIEMPO ((entregados−con atraso) ÷ entregados), todos los porcentajes de contadores con hasta 2 decimales (Urgentes incluido, en los 3 reportes; sin ceros sobrantes; «—» sin base; el PDF imprime «-»); gráfica agrupada por diseñador: barra Asignados (azul --color-primary) + barra Entregados apilada (a tiempo en azul oscuro --color-primary-dark, tarde en ROJO --color-danger con el número dentro; NO verde por daltonismo) + columnas E (efectividad individual) y T (entregas tardías) con letras en el encabezado y leyenda; presionar: nombre o barra Asignados = todos, parte oscura = entregados, parte roja = solo entregas tarde (modos de enfocarPayload; variantes porGrupo todos/urgentes/entregados/tarde); contadores pulsables y chips como tiendas; PDF: franja de 3 filas, gráfica agrupada + E/T + leyenda + «Otros (N diseñadores)» sin barras, PDF con filtros (disenadorDesglose acepta 0, disenadorModo entregados|tarde, desgloseEstado, desgloseUrgentes; el enfoque filtra el reporte ya armado con soloGrupoDesglose, sin segunda consulta). DECISIÓN DEL DUEÑO (opción 1): cada diseñador cuenta por SU propia parte de un vale compartido (todas sus filas aprobadas), aunque otro esté pendiente (valeReporteDisenadores.js: parteEntregada/abiertoDeParte/fichaPorParte/seccionDeEntrega/resumenPorDisenador/contadoresUnicos; en armar solo si agruparPor=disenador && entregadoPorTaller). Por CONFIRMAR (mías): efectividad = entregados ÷ ingresados (incluye vales aún no vencidos; el legado usaba vencidos y 1 decimal), azul oscuro en vez de verde, los 3 modos al presionar, «Otros» sin barras.
**Why**: Pedido del dueño 2026-11-21.
**Where**: src/modules/vales/services/{valeReporteDisenadores(nuevo,puro),valeReporteContadores,valeReporteGruposService,valeReporteEquiposService,valeReporteFiltroDesglose,valeReportePdfService}.js, controllers/valeController.js, utils/reporteErrores.js; public/modules/vales/js/{utils/formatoPorcentaje.js, views/reportes2/{graficaDisenadores,contadoresActividad,enfoque,paramsPdf,actividadReporte,actividadEquipos,textos}.js, state.js}, css/reportes2.css; docs documentacion/reporte_actividad_disenadores.md, correcciones_78.md, guía §2/§5.1 punto 8/§7/§9; pruebas scripts/reportes/{probarContadoresDisenador,probarEnfoqueDisenador,probarGraficaDisenadores,probarPdfDisenadores,probarFiltroDesglose}.mjs.
**Learned**: COPIAS DUPLICADAS front/servidor (cada una con su prueba): filtro por contador; enfocarPayload ↔ soloGrupoDesglose; ESTADO_DE_MODO (enfoque.js ↔ valeReporteFiltroDesglose.js); formateador de porcentajes (formatoPorcentaje.js ↔ valeReporteContadores.js). armar agrupa un vale con varios diseñadores en CADA grupo: la suma de grupos puede superar el total (notas y pie del PDF lo avisan). completarContadores usaba sumas de secciones (duplican vales compartidos): para diseñadores se usan los contadores de vales únicos. idOpcional/aEntero rechazan el id 0 («Sin diseñador asignado»): parseo explícito en el controlador. El cableado de armar/servicio/controlador necesita BD y solo se revisó por lectura. El PDF del diseñador enfocado no hace segunda consulta. Nota de proceso: el script de docs duplicó por error un párrafo del README (copia con reemplazos) y se corrigió; escribir los archivos nuevos con flag 'wx'. Otra sesión trabaja en la misma carpeta (selector múltiple de tiendas): ediciones puntuales, no commitear con pathspec amplio.

---

<a id="m232"></a>

## #232 Reportes: selector de talleres múltiple en el reporte de talleres

*Decisión · 2026-11-21*

**What**: 2026-11-21 (sin commit; sin probar en navegador). El reporte de actividad de TALLERES (#3) usa el selector de talleres en modo MÚLTIPLE (`multiple: true` de crearFiltroTalleres, mismo componente public/js/menuCascada.js que ya tenía el de tiendas; la otra sesión lo había agregado a tiendas y asesores). Orden del dueño: «mira cómo está construido el de tiendas y replícalo con el de talleres; el propósito es tener el feature de múltiples» (antes de eso hubo un malentendido: yo creí que se refería a agregar un selector de tiendas al reporte de DISEÑADORES, que no lo tiene; se aclaró y no se hizo). Cambios: public/js/filtroCascada.js (resolverTallerIds acepta lista «3,7,9» y descarta ids que ya no existen), views/reportes2/valorTalleres.js (nuevo, puro: normalizarValorTalleres; convierte lo guardado «pais:X» a la lista de sus talleres; id inexistente -> «todos», antes 400), región reporteTaller de views/reportes2/actividadEquipos.js (multiple:true + normalizar en recibir). Sin cambios de servidor (ya aceptaba tallerId/tallerIds, MAX_ELEGIDOS=500, etiquetaTalleresFiltro ya distingue taller / país completo / «Talleres: N seleccionados»). Prueba: scripts/reportes/probarValorTalleres.mjs (18 comprobaciones, incluye el árbol de talleres en modo múltiple sin filas «Todas — país»). Docs: correcciones_79.md y fila 3 de la tabla de la guía.
**Why**: Pedido del dueño 2026-11-21.
**Where**: public/js/filtroCascada.js (archivo compartido; solo el reporte de talleres usa resolverTallerIds/paramsDeTaller), public/modules/vales/js/views/reportes2/{valorTalleres.js,actividadEquipos.js}, scripts/reportes/probarValorTalleres.mjs.
**Learned**: El componente crearMenuCascada en modo múltiple es genérico: los padres calculan su casilla con valoresDe(hijos) y las hojas comparan como String, así que el árbol de talleres no necesitó cambios; con `multiple` crearFiltro pone conTodas=false (sin «Todas — país»). valorTalleres.js importa '/js/filtroCascada.js' (ruta absoluta del navegador): la prueba usa una copia de la función y comprueba por regex que el módulo no cambió. Otra sesión tiene cambios sin commit en actividadEquipos.js: ediciones puntuales con anclas únicas. El reporte de DISEÑADORES sigue sin selector de tiendas (preguntar al dueño si algún día lo quiere: la lista de diseñadores se acotaría por los talleres que atienden las tiendas).

---

<a id="m233"></a>

## #233 Selector múltiple de talleres: etiqueta decía «tiendas»

*Error corregido · 2026-11-21*

What: menuCascada.js ahora acepta `unidad {singular, plural}` (por defecto tienda/tiendas); crearFiltroTalleres pasa taller/talleres y mensajeVacio propio. Why: en modo múltiple el disparador del reporte de talleres decía «2 tiendas». Where: public/js/menuCascada.js. Learned: verificado en navegador integrado montando el componente real con datos de ejemplo (sin login con permisos de reportes) en 1024, 768, 375 y 812x375: sin desbordes, flyout se voltea a la izquierda si no cabe, hoja inferior en celular. Al probar por script, no clickear filas del panel oculto (nav pooled en 0,0): genera flyouts fantasma falsos.

---

<a id="m234"></a>

## #234 Reporte de diseñadores: selector de talleres + selector de personas arreglado

*Decisión · 2026-11-21*

What: el reporte de diseñadores ahora tiene selector de talleres (cascada múltiple, state.reporte2.disenadorTallerId) + selector de diseñadores acotado por talleres; servidor acepta tallerId(s) y devuelve filtros.talleres (_opcionesTalleres), valida y pasa tallerSel a armar. Se arregló selectorMultiple: regla fija right:0 de reportes2.css lo cortaba bajo el menú lateral; ahora alinea según espacio (rep-selector-panel--der), hoja inferior en ≤640px, lista corta en pantallas bajas. Where: actividadEquipos.js, disenadoresDeTaller.js, selectorMultiple.js, reportes.css/reportes2.css, valeController.js, valeReporteEquiposService.js; docs correcciones_80.md. Learned: en reportes.css las reglas de lista deben ir DESPUÉS de las base (mismo especificidad, gana la última); probar con el módulo real montado en #rep2-filtros (reporteDisenador.montarFiltros) sirve cuando la cuenta no tiene permiso de reportes. Sin probar: obtenerReporte/PDF con talleres (necesita BD + permiso).

---

<a id="m235"></a>

## #235 Gráficas de reportes plegables (graficaPlegable.js)

*Patrón · 2026-11-21*

What: título de las gráficas de barras (graficaBarras.js tienda/asesor, graficaDisenadores.js) es un botón plegable; módulo compartido views/reportes2/graficaPlegable.js con Set en memoria (sobrevive a repintar, no a recargar). Why: el dueño a veces no quiere ver la gráfica. Learned: los handlers alQuitar de las gráficas deben excluir .rep2-gt-plegar; conectarGraficaBarras conecta el PRIMER .rep2-gt de su raíz, probar con un contenedor por gráfica. Docs: correcciones_80.md.

---

<a id="m236"></a>

## #236 Reporte diseñadores: sin Urgentes, 4 tarjetas en primera fila, gráfica completa

*Decisión · 2026-11-21*

What: reporte de diseñadores sin contador Urgentes (pantalla y PDF); primera fila Ingresados · Efectividad · Entregas a tiempo · Sin entregar (clase rep2-contadores--cuatro; PDF franja 72pt); el filtro urgente no aplica si grafica.tipo==='agrupada'; gráfica de diseñadores siempre completa (sin Ver las N restantes ni «Otros» en PDF, que continúa en otra página). Why: pedido del dueño 2026-11-21. Where: contadoresActividad.js, actividadReporte.js, graficaDisenadores.js, reportes2.css, valeReportePdfService.js; docs correcciones_80.md y reporte_actividad_disenadores.md. Learned: la herramienta Bash/Write pierde escapes tipo \\n y \\( dentro de strings de scripts; usar String.fromCharCode(92) o Edit para literales con backslash.

---

<a id="m237"></a>

## #237 ODD tasks: reporte de actividad de talleres (mismo diseño que diseñadores)

*Arquitectura · 2026-11-23*

File: odd/tasks/vales-reporte-actividad-talleres.md. Spec (2026-11-23): reporte talleres con el diseño del de diseñadores (4 contadores + Atrasados/Entregados, gráfica agrupada plegable por taller con E/T, sin «Sin asignar»), lógica de tiendas enfocada a talleres; vale en varios talleres cuenta 1 vez arriba y 1 por taller en barras, con aviso VISIBLE junto a la gráfica; nombre del taller sugiere ir a diseñadores con ese taller elegido. Tasks: T1 backend conteo por parte de taller, T2 wiring controlador/servicio, T3 frontend, T4 PDF, T5 docs. Status: T1-T5 pendientes.

---

<a id="m238"></a>

## #238 Reporte de talleres con diseño de diseñadores: hecho, falta probar con BD

*Decisión · 2026-11-23*

What: reporte actividad-taller con el diseño del de diseñadores (contadores con Por vencer, gráfica agrupada plegable por taller con E/T), conteo por parte de taller (armar porParte para taller, contadores.porTaller, descarta vales sin taller); vale en varios talleres cuenta 1 vez arriba y 1 por taller. Aviso: ícono de información con hover/focus/tap (.rep2-gt-info) en pantalla y nota impresa en el PDF. Nombre del taller sugiere ir a diseñadores con disenadorTallerId; barra/partes enfocan (tallerDesglose, tallerModo). Where: valeReporteGruposService, valeReporteEquiposService, valeController, valeReportePdfService, graficaDisenadores.js (generalizada con clave/irA), graficaPlegable.js (info), actividadEquipos.js, textos.js, state.js; docs reporte_actividad_talleres.md y correcciones_81.md; odd/tasks/vales-reporte-actividad-talleres.md. Learned: sin probar con BD ni PDF renderizado; armar necesita BD.

---

<a id="m239"></a>

## #239 Talleres: vale compartido se entrega/atrasa para todos; desglose sin filas duplicadas

*Decisión · 2026-11-23*

What: regla del dueño 2026-11-23 — en vales compartidos entre talleres, si uno se atrasa se atrasan ambos; entregado solo si todos los Encargados aprobaron (estado de vale completo, NO por parte como diseñadores). armar: porParte solo disenador; taller usa ficha del vale. Desglose general del reporte talleres: cada vale una vez con todos sus talleres en la columna (valeReporteTalleres.js unirSeccionesPorVale), copia por taller en grupos.porTaller para el enfoque (enfoque.js y soloGrupoDesglose); sin avatar (sinAvatar). Why: los números del desglose no cuadraban con los contadores (23 vs 18 atrasados). Where: valeReporteGruposService, valeReporteEquiposService, valeReporteFiltroDesglose, enfoque.js, actividadEquipos.js; prueba probarDesgloseTalleres.mjs; docs reporte_actividad_talleres.md. Sin probar con BD.

---

<a id="m240"></a>

## #240 Desglose de diseñadores: una fila por vale, badges y detalle desplegable por diseñador

*Decisión · 2026-11-23*

> Reemplazada por la nota #242.

What: dueño 2026-11-23 — desglose de diseñadores como talleres: sin avatar ni rol, badges (.taller-tag) por diseñador, un vale compartido = una fila que se despliega con el estado de la parte de cada diseñador. El vale cae en la sección del VALE COMPLETO (si uno terminó y el otro no, es atrasado/por vencer); desglose cuadra con contadores. Conteo por parte (opción 1) sigue en gráfica/E/T. Enfoque de un diseñador usa su parte (grupos.porParte). Where: valeReporteGruposService (detalleDe, filasDeVale, seccionesPorParte), valeReporteDisenadores (agruparPorDisenadores, textoDeParte), desglose.js, enfoque.js, PdfService _partesPdf; docs correcciones_82.md; prueba probarDesgloseDisenadores.mjs. Sin probar con BD/PDF real.

---

<a id="m242"></a>

## #242 Reportes: vale compartido es del vale completo también en diseñadores; Por vencer en todos; PDF imprime todo

*Decisión · 2026-11-23*

What: dueño 2026-11-23 — «justos pagan por pecadores»: un vale compartido (varios diseñadores o talleres) se entrega/atrasa para TODOS a la vez; sin estado por parte; aplica a contadores, gráfica, desglose y PDF (supersede la opción 1 por parte de diseñadores y el detalle desplegable). «Por vencer» en los 4 reportes. El PDF imprime TODAS las barras de tiendas/asesores (sin «Otras»). Estado del vale siempre de todas sus filas (propias=filas(v) si entregadoPorTaller). valeReporteTalleres.js une desglose de talleres y diseñadores (nombres/ids). Script de solo lectura verificarReportesContraBD.mjs corrido contra la BD local: 736 comprobaciones OK (ago-nov 2026, hasta 71 vales/mes, 15 compartidos). Docs correcciones_83.md. Gotcha: la prueba de márgenes del PDF detectó una nota larga que se salía de la página.

---

<a id="m243"></a>

## #243 Bug: desglose de diseñadores se agrupaba por talleres; script de verificación cruzada contra BD

*Error corregido · 2026-11-23*

What: valeReporteTalleres.unirSeccionPorVale tomaba v.talleresDelVale antes que v.disenadoresDelVale; las filas de diseñadores traen ambas listas, así que los grupos/badges salían con talleres y enfocar un diseñador no encontraba vales. Fix: usar disenadoresDelVale si es array (aunque vacío). Why found: scripts/reportes/verificarReportesMismaSeleccion.mjs (solo lectura contra BD local; misma ventana y selección, enfoque de TODAS las barras, filtro por cada contador, PDF=pantalla) dio 36 fallas; tras el fix 551 OK; verificarReportesContraBD.mjs 736 OK. Learned: probar con datos reales encuentra lo que las pruebas con datos de ejemplo no; las filas llevan listas de más de un tipo de grupo. Docs correcciones_83.md.

---

<a id="m244"></a>

## #244 Reportes: barra elegida como filtro (etiqueta y PDF con sus contadores) y selector múltiple actualizado

*Decisión · 2026-11-23*

What: dueño 2026-11-23 — la barra elegida de la gráfica es un filtro más: chip «Filtrando por: Diseñador: X (solo entregados)» con × (clave grupo en actividadReporte.js, misma etiqueta T.pdfFiltroGrupo). El PDF con filtros imprime los CONTADORES de la barra (contadoresEnfocados, espejo de enfocarPayload; Efectividad/ATiempo recalculadas) y la línea «Filtrado por: …» con las palabras de la pantalla (ETIQUETAS ahora Por vencer / Entregados: Con atraso…). Línea de filtros del PDF se parte en varias líneas (antes se recortaba con …). Bug del selectorMultiple: el botón no se repintaba al Aplicar (afectaba diseñadores y asesores); ahora pintarBoton. Verificado: 10 scripts + verificarReportesMismaSeleccion.mjs 1023 OK contra BD local. Docs correcciones_84.md.

---

<a id="m246"></a>

## #246 Reportes por diseñador atribuyen al diseñador vigente (pendiente de gerencia)

*Decisión · 2026-11-23*

**What**: Los reportes de diseñadores y talleres atribuyen cada vale al diseñador vigente (vale_talleres.disenador_id, que se sobrescribe en cada reasignación). Quien fue reemplazado no suma asignados ni entregados; el atraso completo cae en quien lo termina. Cancelar en proceso no cambia el diseñador.
**Why**: El dueño preguntó cómo cuenta un vale reasignado (Alma → Henry → Jesús). Verificado en código y con una prueba en BD local (vale 9285, restaurado). Decisión del dueño: ignorarlo por ahora y consultar a gerencia qué regla aplicar.
**Where**: documentado en .agents/modulos/vales de arte/documentacion/correcciones_85.md (sección «Pendiente de gerencia»); código en valeReporteGruposService.js (fichar/asignados) y valeTallerRepository.asignar.
**Learned**: El historial del vale (registrarHistorial) guarda el recorrido, pero los reportes no lo leen; medir el trabajo de reemplazados exigiría leerlo y definir la regla.

---

<a id="m247"></a>

## #247 Reportes de actividad: reglas de presentación y PRs fusionadas a dev

*Decisión · 2026-11-24*

**What**: 2026-11-23/24. Reportes de actividad (tiendas, asesores, talleres, diseñadores) FUSIONADOS a dev: PR #201 (orden por Atraso en Buzón/Trabajo realizado), #202 (reportes talleres y diseñadores), #204 (todo visible). Reglas fijadas por el dueño: (1) NINGÚN reporte, en pantalla ni PDF, oculta filas ni barras: sin «Ver N restantes»/«Ver N más»/«Ver los N restantes»; MAX_VIGENTES=Infinity; se borró desglosePaginado.js. Única excepción: más de 5000 vales (desgloseOmitido, nunca probado: sin datos). (2) Todo el desglose va por fecha de entrega ascendente (pantalla: una tabla ordenada; PDF: filas por fecha y grupos por su primer vale). (3) Gráfica de talleres/diseñadores: efectividad MÁS BAJA y entregas tardías MÁS ALTAS en rojo+negrita (empates todos; nada si todas iguales o máx tardías 0). (4) Texto sobre urgentes (gráfica de asesores) en blanco. (5) «Fecha de entrega: …» del encabezado del PDF en negrita. (6) Barras dobles más juntas (3 px vs 12 px entre personas; .rep2-gd-cant line-height:1). Se dejó igual la separación Atrasados anteriores/actuales: por diseño no suman en Ingresados (correcciones_66); el dueño lo consultará con gerencia.
**Why**: pedidos del dueño en la sesión; verificado con BD local (400 filas en orden), Encargado de Diseño por HTTP y navegador, límite 30/min (429 en la consulta 31).
**Where**: valeReporteGruposService.js, valeReporteTalleres.js, valeReportePdfService.js, views/reportes2/{desglose,graficaBarras,graficaDisenadores}.js, reportes2.css; docs correcciones_85 y 86.
**Learned**: la limpieza de restos muertos del PDF (rama f.otras, avisos truncado) quedó sin hacer; el dueño no respondió.

---

<a id="m261"></a>

## #261 Buzón de vales: la ventana «Mes» oculta entregas de meses siguientes

*Descubrimiento · 2026-11-25*

**What**: El Buzón abre en «Mes» actual y filtra por fecha_entrega (no por fecha de creación); un vale recién creado con entrega en un mes posterior no se lista aunque esté en la DB.
**Why**: Reporte de un asesor de SSV (2026-11-25) con un vale que no le aparecía; causa probable, pendiente de confirmar con la fecha de entrega del vale.
**Where**: public/modules/vales/js/state.js (ventana por defecto), valeBuzonService.js (_cargarAbiertosDelBuzon, hastaExclusivo), valeHelpers.js (dentroDeVentana).
**Learned**: incluirArrastrados solo muestra entregas anteriores al período, nunca posteriores.

---

<a id="m279"></a>

## #279 Reporte diseñadores: filtro de talleres ocultaba co-diseñadores (PR #231)

*Error corregido · 2026-11-25*

**What**: 2026-11-25. En el reporte de actividad de diseñadores, con filtro de talleres, la fila de un vale compartido solo mostraba a los diseñadores de esos talleres (29 de 124 filas). Corregido en la rama fix/vales-diseniadores-compartidos-con-filtro, PR #231 a dev.
**Why**: regla del dueño: el filtro decide qué vales aparecen, no a quiénes muestra la fila.
**Where**: valeReporteGruposService.js (disenadoresDe usa filas(v), no delTallerDe), valeReporteTalleres.js (cada fila conserva `barras`), verificarReportesContraBD.mjs, probarDesgloseDisenadores.mjs, correcciones_87.md.
**Learned**: el arreglo de una línea habría roto el enfoque de «Sin asignar» (vale sin diseñador en el taller filtrado y con diseñador en otro): los datos locales no lo tenían, se detectó leyendo el código y se fijó con prueba. Las verificaciones previas comparaban estados y conteos, no nombres.

---

<a id="m281"></a>

## #281 Aviso de atraso de vales a las 08:00 (opción A: incluye lo entregado ya vencido)

*Decisión · 2026-11-25*

**What**: El atraso sigue contando desde las 00:00; el aviso (campana y push) sale a las 08:00 UTC-6, también fines de semana y feriados. Lo entregado entre 00:00 y el aviso se avisa igual («quedó atrasado; se entregó hoy a las hh:mm») e incluye al taller y diseñador que entregaron ya vencido. Rama fix/vales-aviso-atraso-8am, commit local sin push.
**Why**: Los avisos llegaban a las 12 AM. Mover solo la hora habría silenciado atrasos entregados temprano que sí cuentan en reportes.
**Where**: src/modules/vales/atrasoWatcher.js (HORA_AVISO), valeRepository.listarAtrasadosSinNotificar, flujo_vale_de_arte.md §7, scripts/vales/avisoAtraso.test.js.
**Learned**: El atraso del vale se congela cuando la propuesta llega al asesor (aprobación o fusión) o al confirmar, no cuando entrega el diseñador. Se limita lo ya congelado a «congelado hoy» para no avisar históricos.

---

<a id="m282"></a>

## #282 PR de aviso de atraso a las 08:00 abierta a dev

*Decisión · 2026-11-25*

**What**: fix/vales-aviso-atraso-8am subida y PR abierta a dev (2026-11-25).
**Why**: El dueño aprobó la opción A y pidió la PR.
**Where**: GitHub JosBar765/portal-empresarial.
**Learned**: Falta ver un aviso real a las 08:00 en staging.

---

<a id="m306"></a>

## #306 PR #236 opened; story 2 (remember date period) explored

*Descubrimiento · 2026-11-26*

**What**: Story 1 pushed and PR <enlace privado> to dev opened (2026-11-26). Story 2 explored, not implemented.
**Why**: Supervisor stories.
**Where**: public/modules/vales/js/state.js (state.ventana always starts as 'mes' of today), layout/toolbar.js (cambiarVentana), utils/filtrosReportes2.js (Reportes already remembers its period per user in localStorage; 'hoy' is recomputed).
**Learned**: Pending owner answer: when the remembered period was the current one and time passed, follow the current one (recommended) or keep the exact one. toolbar.js is also changed by PR #236, so branch story 2 after it merges or on top of it.

---

<a id="m308"></a>

## #308 Campana por tiendas aplica a Supervisor, Gerente y Administrador

*Decisión · 2026-11-26*

**What**: El dueño decidió (2026-11-26) que el filtro de avisos por tienda aplique a todos los que tienen el selector del Buzón: Supervisor, Gerente y Administrador.
**Why**: Que se aplique global.
**Where**: src/modules/vales/services/valeFiltroAvisosService.js, public/modules/vales/js/utils/alcanceVales.js (rama feat/vales-notificaciones-por-tienda).
**Learned**: Riesgo aceptado: si nadie marca una tienda, su vale por autorizar no avisa a nadie. Falta aplicar la migración 60 en local y verificar en navegador.

---

<a id="m309"></a>

## #309 Fix: el filtro por tienda dejaba pasar avisos antiguos de vales eliminados

*Error corregido · 2026-11-26*

**What**: Migración 61 completa tienda_id desde el correlativo del mensaje en avisos sin tienda (rama feat/vales-notificaciones-por-tienda).
**Why**: El dueño marcó una tienda y seguían saliendo avisos: eran de vales eliminados guardados antes de anotar la tienda, y la regla «sin tienda se muestra siempre» los dejaba pasar.
**Where**: database/migrations/61_notificaciones_tienda_de_eliminados.sql.
**Learned**: En local 1956 de 1970 recuperables; los 14 restantes usan formato antiguo. El backfill desde vales no alcanza a los eliminados. Pendiente aplicar 61 en local con permiso.

---

<a id="m310"></a>

## #310 Fix: «tiendas que no ves» fallaba por columna t.nombre inexistente; verificado en navegador

*Error corregido · 2026-11-26*

**What**: fueraDeSeleccion arma el nombre con empresas.nombre + subdivisiones (tiendas no tiene columna nombre). Verificado en Chrome, escritorio y 360 px; todas las consultas nuevas probadas contra la BD local.
**Why**: La campana respondía 500 al filtrar por tienda: la consulta nunca se había ejecutado contra tablas reales.
**Where**: src/core/notifications/notificacionRepository.js.
**Learned**: Antes de entregar algo con SQL nuevo, ejecutarlo contra la BD local (con la migración aplicada) y recorrerlo en navegador; las pruebas con dobles no detectan columnas inexistentes.

---

<a id="m311"></a>

## #311 Fix: avisos sin asesor desaparecían de la campana filtrada (comparación con NULL)

*Error corregido · 2026-11-26*

**What**: alcanceSql compara el asesor con `<=>` en vez de `=`.
**Why**: Los avisos con tienda pero sin asesor (1956 de 6599, recuperados por la migración 61) daban NULL: no salían en la lista ni en «tiendas que no ves».
**Where**: src/core/notifications/alcanceSql.js (rama feat/vales-notificaciones-por-tienda).
**Learned**: Con condiciones negadas (NOT cond), un NULL excluye la fila en ambos lados. Probar con datos reales incluidos los recuperados. Antes se explicó mal al dueño que no había nada sin leer; sus capturas mostraban lo contrario.

---

<a id="m312"></a>

## #312 Vales store selection: scopes, admin adjustment, cross-screen sync (C1-C4)

*Decisión · 2026-11-26*

**What**: notificacion_filtros stores 'pais'/'grupo' scopes (no migration); admin assignment changes adjust saved selections (trasCambioDeAsignaciones); opening a notice adds its store; 'alcance_avisos' socket event resyncs other screens. Commits d519183c, 6afc2e78, fb65b715 on feat/vales-notificaciones-por-tienda (not pushed).
**Why**: Owner-approved follow-up 2026-11-26.
**Where**: src/modules/vales/services/valeAlcanceReglas.js, valeFiltroAvisosService.js, src/core/notifications/alcanceSql.js, public/modules/vales/js/utils/alcanceVales.js
**Learned**: Role/permission changes are not hooked (pruned on next open). Browser verification (C5) and MariaDB run pending.

---

<a id="m313"></a>

## #313 Selección de tiendas: país/ruta, ajuste por admin, sumar al abrir aviso y sincronía (verificado)

*Decisión · 2026-11-26*

**What**: Reglas aprobadas e implementadas en feat/vales-notificaciones-por-tienda (sin push): país o ruta completos se guardan como tal; todas = sin filtro; al cambiar el admin las tiendas, las nuevas quedan marcadas y las quitadas salen; abrir un aviso de tienda no marcada la suma (también vales propios); las otras pantallas se sincronizan.
**Why**: Evitar que un aviso se pierda sin que nadie lo note.
**Where**: valeAlcanceReglas.js, valeFiltroAvisosService.js, alcanceSql.js, módulo admin, Vales frontend.
**Learned**: Verificado en navegador: etiqueta de país, suma al abrir aviso, sincronía entre pestañas, cartel en vivo respeta filtro, 375 px. Sin verificar: push en dispositivo, cambio real por el admin, cuenta de supervisor, MariaDB.

---

<a id="m316"></a>

## #316 Buzón remembers only future periods (story 2 implemented)

*Decisión · 2026-11-26*

**What**: Branch feat/vales-periodo-recordado (from origin/dev, commit 64652bbf, not pushed): Buzón period saved per user in localStorage (`vales.periodo.<id>`); only future day/week/month is restored, current or past opens the current of the same type; range kept while not ended (assumption pending owner confirmation).
**Why**: Supervisor story 2; owner chose that looking back is a momentary query.
**Where**: public/modules/vales/js/utils/periodoRecordado.js, layout/toolbar.js, scripts/vales/periodoRecordado.test.js, flujo_vale_de_arte.md, odd/tasks/vales-periodo-recordado.md.
**Learned**: mostrarEnBuzon (opening a notification) must not save. A no-import browser ESM module can be tested from node via a data: URL. No conflicts with PR #236.

---

<a id="m317"></a>

## #317 Owner confirmed the remembered range rule

*Decisión · 2026-11-26*

**What**: Owner confirmed (2026-11-26) that a Desde–Hasta range is remembered while it has not ended. Branch feat/vales-periodo-recordado committed locally, not pushed.
**Why**: Closes the only open assumption of supervisor story 2.
**Where**: public/modules/vales/js/utils/periodoRecordado.js; odd/tasks/vales-periodo-recordado.md.

---

<a id="m318"></a>

## #318 Fixed calendar icon peeking under the clear button in compact date fields

*Error corregido · 2026-11-26*

**What**: Hide the trigger icon when `.date-field-compact.has-value` (vales styles.css and viaticos periodo.css). Branch fix/fecha-compacta-icono pushed (bab57172), no PR yet.
**Why**: The clear × overlays the icon by design but left an edge visible.
**Where**: public/modules/vales/css/styles.css, public/modules/viaticos/css/periodo.css.
**Learned**: Pending: PR for that branch; feat/vales-periodo-recordado still not pushed; PR #236 open.

---

<a id="m320"></a>

## #320 Cancel after delivery verified end to end

*Error corregido · 2026-11-26*

**What**: Designer can cancel after delivering; their proposals are voided (vale_propuestas.anulada_en, migration 62, applied locally). Verified by API cycle and review modal. Branch fix/vales-cancelar-tras-entregar, committed, not pushed.
**Why**: Reported as "designer cannot cancel twice"; the real block was having delivered before.
**Where**: propuestaRepository (anularDeDisenador, listarVigentesPorVale), valeTallerService.cancelarProcesoDisenador, valeDetalleService, buzon.js.
**Learned**: Branch comes from dev without migrations 60/61 (PR #236); numbering 62 avoids the clash.

---

<a id="m322"></a>

## #322 Previous fusion stays visible after a designer cancels

*Decisión · 2026-11-27*

**What**: Owner accepted (2026-11-27) that the previous merged proposal stays visible after a multi-workshop rejection and cancel.
**Why**: The advisor already received it and it is what was rejected.
**Where**: branch fix/vales-cancelar-tras-entregar; valeDetalleService.obtenerPropuesta (tipo general).
**Learned**: Theoretical edge left as is: same designer in two workshops of one voucher (admin only) would void both. Migration 62 still not applied locally.

---

<a id="m323"></a>

## #323 Pause/resume are silent and hidden from the voucher history

*Decisión · 2026-11-27*

**What**: Owner decided (2026-11-27) pause/resume create no bell entry, toast, sound or push; screens refresh only. History rows are kept in vale_historial but hidden from every role's history view. Branch fix/vales-pausa-silenciosa committed, not pushed.
**Why**: Pause/resume loop was noisy and cluttered the history; owner wants to keep DB data.
**Where**: valeTallerService, valeEvents.refrescar (admin room passed explicitly), valeDetalleService._filtrarHistorialPorRol.
**Learned**: Black-box verified: 5 transitions, 0 notifications, row updates live; start/cancel/deliver still notify.

---

<a id="m325"></a>

## #325 Draft notice fix verified for attachment expiry too

*Error corregido · 2026-11-27*

**What**: Real vigenciaWatcher and adjuntosWatcher verified with a simulated hour, one test voucher each: EXPIRADO_A_BORRADOR only to the owner; EXPIRADO/ADJUNTOS_VENCIDOS to the involved users and admins. Branch fix/vales-aviso-borrador-solo-duenio committed, not pushed.
**Why**: Owner asked to prove both expiry paths.
**Where**: src/modules/vales/events.js.
**Learned**: Authorizing a creation via API needs POST /:id/visto first.

---

<a id="m327"></a>

## #327 Reviewed Vales flow before a planned flow change

*Descubrimiento · 2026-11-27*

**What**: Read flujo_vale_de_arte.md, module README, routes.js and the core transition services (creacion, taller, confirmacion, modificacion, adjuntos, rechazo de propuesta, pipeline, events, frontend permisos.js) on 2026-11-27.
**Why**: The owner will modify the Vales flow.
**Where**: .agents/modulos/vales de arte/, src/modules/vales/. Test accounts: header of database/users.sql and observation #136.
**Learned**: flujo section 3 roles table is stale (lists vales.editar/confirmar/solicitar_modificacion/corregir/rechazar_propuesta; code only uses vales.crear). Section 3 also still says 24 h vigencia (now N labor hours). Observation #160 claim "single workshop skips review" is only true for encargado self-assignment. Not yet read: valeBuzonService, valeDetalleService, valeCorreccionService, borradorService, repositories, most of the frontend, reports.

---

<a id="m328"></a>

## #328 Captured requirement: sale registration (OV) on Vales

*Decisión · 2026-11-27*

**What**: Owner wants an action only on vouchers in Trabajo realizado to register the sale by sales order number (OV). The sale then waits for confirmation by the voucher's supervisor, who checks the OV in an external system and confirms or rejects. Rejection deletes nothing. Not a 6th pipeline step; the voucher stays in Trabajo realizado.
**Why**: Management wants to measure voucher effectiveness (sales closed vs vouchers sent to workshops); supervisor confirmation prevents advisors entering random numbers.
**Where**: Vales module; design phase, no code yet. Figma mockup approval required before code.
**Learned**: Open points: MOD chain (one sale per chain?), self-confirmation of supervisor's own vouchers, retry after rejection, OV uniqueness, Trabajo realizado date window hides older pending confirmations, name collision with PENDIENTE_CONFIRMACION.

---

<a id="m329"></a>

## #329 Decided: sale confirmation lives in Trabajo realizado, not in the Buzon

*Decisión · 2026-11-27*

**What**: Supersedes the Buzon proposal. Vouchers stay only in Trabajo realizado. With an OV registered the pipeline is replaced by POR CONFIRMAR OV; those rows sort to the top in registration order; confirmed ones show VENTA CONFIRMADA; the supervisor gets a notification that opens that view. OV remains exclusive per voucher correlativo.
**Why**: The voucher should not leave its tab.
**Where**: Vales module, Trabajo realizado (valeBuzonService._trabajoSupervisor and siblings); design phase, no code. Figma mockup approval required before code.
**Learned**: Proposed and not yet approved: pending OV rows ignore the period filter. Still open: behaviour after rejection, superseded vouchers in the metric, self-confirmation, confirmation deadline, undo, OV uniqueness per company/country, metric start date.

---

<a id="m330"></a>

## #330 Agreed OV flow: register, supervisor confirms or rejects, notifications

*Decisión · 2026-11-27*

**What**: Advisor registers OV -> supervisor notified. Confirm -> advisor notified, voucher shows sold state, modification requests NOT blocked. Reject -> advisor notified, no mark on the voucher, a new OV can be registered with no penalty or block.
**Why**: Owner definition on 2026-11-27.
**Where**: Vales, Trabajo realizado; design phase.
**Learned**: _trabajoSupervisor lists vouchers by autorizado_por even when not yet RECIBIDO, so the OV action must be limited to received vouchers. Proposed, pending approval: advisor can withdraw while pending, undo of confirmed sale, number freed on rejection, first supervisor wins, silent audit history, no self-confirmation, pending rows ignore period filter.

---

<a id="m331"></a>

## #331 Decided OV edge cases and analysed notification impact

*Decisión · 2026-11-27*

**What**: Advisor can correct or delete a pending OV; no annulment of a confirmed sale, double modal on confirm/reject instead; OV cannot repeat across vouchers; first supervisor wins under mutex; correction shows an "updated" banner to the supervisor like vale corrections; reassigned supervisor gets it; nothing inherited to MOD; a supervisor confirms own sales; pending rows always show regardless of period; rejected attempts stay in history.
**Why**: Owner answers on 2026-11-27.
**Where**: src/core/notifications/categorias.js, .agents/reglas/reglas_notificaciones.md, scripts/notificaciones/ (node tests exist), irAVale.js, valeUbicacionService.js.
**Learned**: Proposed, pending approval: types VENTA_POR_CONFIRMAR, VENTA_CONFIRMADA, VENTA_RECHAZADA in a new Vales category "Ventas" (vales.crear, vales.supervisar); VENTA_CORREGIDA and VENTA_RETIRADA bell-only; admin receives; workshops and manager do not. OV uniqueness needs a DB unique constraint, the per-voucher mutex does not cover two vouchers.

---

<a id="m332"></a>

## #332 Decided: OV uniqueness enforced in DB and admin gets sale notices

*Decisión · 2026-11-27*

**What**: A repeated OV across vouchers is a severe error and must be prevented; the Administrator receives all sale notifications.
**Why**: Owner answers on 2026-11-27.
**Where**: Vales sale registration (design phase, no code).
**Learned**: Proposed design: UNIQUE index on a nullable active-OV column (MySQL allows many NULLs; rejected or deleted attempts set it to NULL). Still open: OV format and numbering scope per country/company, rejection reason, who sees sale states, label VENDIDO, metric treatment of superseded vouchers (effectiveness report as second delivery). Next: Figma mockup approval, odd/tasks document, branch from updated dev.

---

<a id="m333"></a>

## #333 Decided OV format: integer up to 12 digits, globally unique, quote as suggestion

*Decisión · 2026-11-27*

**What**: OV is an integer of at most 12 digits, no structure, unique across the whole company and all stores, copy-pasted from another platform. Advisors often type that code in the cotizacion field, so offer it as a suggestion they can correct.
**Why**: Owner answers on 2026-11-27.
**Where**: Vales sale registration (design phase); src/modules/vales/services/valeHelpers.js MAX_COTIZACION.
**Learned**: cotizacion is DECIMAL(10,2), max 99,999,999.99, so codes longer than 8 digits cannot be there, and a money amount cannot be told apart from a code; proposed a clickable suggestion only for integer values instead of prefilling. Open: whether OV can start with zero. Prior defaults (owner did not object): owner-only registration on received vouchers, old vouchers included, no rejection reason, label VENDIDO, supervisor counter card, existing permissions, effectiveness report as second delivery.

---

<a id="m334"></a>

## #334 Closed OV sale registration rules; design phase complete

*Decisión · 2026-11-27*

**What**: OV never starts with zero. Rules are closed: owner registers an OV (integer 1-12 digits, globally unique, DB constraint) on a received voucher; can correct or delete while pending; the voucher supervisor (own sales included) confirms or rejects with double modal; VENDIDO is not annullable and does not block modification requests; rejection leaves no mark; rows stay in Trabajo realizado, POR CONFIRMAR OV on top oldest first and shown regardless of period; supervisor counter card; correction banner; history keeps attempts; notices to supervisor/advisor and admin; quote offered as a "use" button.
**Why**: Closes the requirement discussion of 2026-11-27.
**Where**: Vales module; related decision/vales-registro-venta-ov-* topics.
**Learned**: Next step is a Figma mockup approved by the owner, then odd/tasks document and a branch from updated dev. Effectiveness report is a second delivery. Awaiting authorization.

---

<a id="m335"></a>

## #335 Decided: sales report limited to effectiveness indicators

*Decisión · 2026-11-27*

**What**: Owner wants only effectiveness indicators (how much is sold), no control/audit indicators. Management needs to see whether vouchers are effective or advisors file them pointlessly.
**Why**: Owner answer on 2026-11-27.
**Where**: Vales Reportes tab (reportes2), later delivery.
**Learned**: Proposed: delivered (same definition as existing reports: reached the advisor), sold, pending confirmation, unsold, effectiveness %, by advisor/store/country, period by delivery date. Base must be delivered rather than received, otherwise not confirming reception hides unsold vouchers. Still open: whether vouchers replaced by a MOD count in the base.

---

<a id="m336"></a>

## #336 Proposed alternative: sales chart inside store and advisor activity reports

*Decisión · 2026-11-27*

**What**: Owner suggested adding a new chart to the store and advisor activity reports instead of a fifth report. Agent agreed it is a good first version.
**Why**: Same filters, scope, delivery definition and PDF already exist; less work.
**Where**: public/modules/vales/js/views/reportes2/ (actividadTienda.js, actividadEquipos.js, actividadReporte.js), valeReporteContadores.js, valeReportePdfService.js.
**Learned**: Tradeoffs: no separate permission (anyone with those reports sees sales), chart base must be labelled (delivered since the feature launch) because it differs from the Ingresados cards. Open: whether the same audience may see sales figures.

---

<a id="m337"></a>

## #337 OV sale registration implemented; database and browser unverified

*Arquitectura · 2026-11-27*

Mirror of odd/tasks/vales-registro-venta-ov.md (state after delegated implementation, 2026-11-27).
Branch feat/vales-registro-venta-ov from origin/dev d7004d0c, not pushed. Commits 5cea449f (backend + migration 63_vales_ventas.sql: vale_ventas, vale_venta_eventos), a3bfc13e (Trabajo realizado), d1092cf0 (UI), 89412c8d (test + progress). Delivery exception-ok: one PR at the end.
Rules: as approved (OV integer 1-12 digits no leading zero, unique among pending/confirmed by DB index; owner on received vouchers; gear modal to correct/delete; supervisor double modal confirm/reject; VENDIDO final; pending rows on top regardless of period; category Ventas; reports pending).
Tasks: T1 done, T4 done; T2, T3, T5 implemented but unverified against DB/browser; T6 docs done, end-to-end pending.
Evidence: node --test scripts/vales 63/63, scripts/notificaciones 56/56. RDD assess: medium, under_budget, no native review.
Learned: tests importing vales services must stub config/env and config/database or they connect to the real DB. Trabajo realizado fails until migration 63 is applied.
Next: apply migration locally (needs owner permission), restart server, end-to-end desktop and phone.

---

<a id="m338"></a>

## #338 Owner approved OV mockup with a gear-button change

*Decisión · 2026-11-27*

**What**: Owner approved the mockup <enlace privado>; correcting and deleting a pending OV happen in one modal opened by a gear button (delete still asks for confirmation). Applied. T1 done; next is choosing the PR chain strategy and starting T2.
**Why**: Owner request on 2026-11-27.
**Where**: odd/tasks/vales-registro-venta-ov.md; branch feat/vales-registro-venta-ov.
**Learned**: A failed use_figma script rolls back; verify with a read-only call before retrying.

---

<a id="m339"></a>

## #339 Applied migration 63 to the local dev database

*Configuración · 2026-11-27*

**What**: With the owner's permission, applied 63_vales_ventas.sql to local munditrofeos (NODE_ENV=development); 0 pending.
**Why**: Needed to test the OV sale registration on feat/vales-registro-venta-ov.
**Where**: database/migrations/63_vales_ventas.sql.
**Learned**: Listing node processes to close a hung test process was denied by the permission classifier; the owner must close it manually. Migrations 37, 55 and 56 show as modified after being applied (pre-existing warning). Next: owner restarts the server, then end-to-end test.

---

<a id="m342"></a>

## #342 Fixed supervisor 403 on vouchers they can decide, and owner sale history

*Error corregido · 2026-11-27*

**What**: Commit 4f42e4c8: _puedeVerVale also accepts esSupervisorDelAsesor, so a supervisor can open the voucher of an advisor who is also a supervisor; owners with workshop/designer role see Venta history lines. Reproduced (403 on detail/pdf/propuesta) and verified live (200); 122 tests pass.
**Why**: listarAsesoresPorSupervisor excludes by store advisors with supervisor_tiendas rows while obtenerSupervisoresDeAsesor includes them; owner said the supervisor should be able to open it.
**Where**: src/modules/vales/services/valeDetalleService.js; scripts/vales/ventaAcceso.test.js.
**Learned**: The two supervisor lists still differ: such vouchers without a pending sale do not appear in that supervisor's lists. Test store assignment (gerentezona13 on store 1) was removed. Owner accepted all other listed behaviours. Branch has not been pushed.

---

<a id="m343"></a>

## #343 Supervisors now see other supervisors' own vouchers (separate branch)

*Error corregido · 2026-11-27*

**What**: Owner approved: a supervisor covering the store where another supervisor sells sees those vouchers like any advisor's (to avoid wrong report stats). Commit e1cf27c7 on fix/vales-supervisor-ve-supervisores (from origin/dev, not pushed): listarAsesoresPorSupervisor excludes only oneself instead of every supervisor.
**Why**: Supervisors could authorize and be notified about vouchers they could not find.
**Where**: src/modules/vales/repositories/usuarioValeRepository.js; flujo_vale_de_arte.md.
**Learned**: Verified live with a temporary store assignment (removed): gerentezona13 went from 0 to 8 inbox and 7 work rows of user 13, no duplicates. Report figures not verified (test supervisors lack report permission). Merges cleanly with feat/vales-registro-venta-ov, which is the checked-out branch again.

---

<a id="m344"></a>

## #344 Verified supervisor visibility rule for all local supervisors and sellers

*Descubrimiento · 2026-11-27*

**What**: Read-only matrix over 13 supervisors and 51 sellers (661 pairs): lists match obtenerSupervisoresDeAsesor with 0 mismatches on fix/vales-supervisor-ve-supervisores (2 before), no duplicates, nothing removed, only supervisor-sellers added (<persona> <-> Supervisor Prueba Viaticos); advisor report options include them.
**Why**: Owner asked to ensure everything works.
**Where**: src/modules/vales/repositories/usuarioValeRepository.js.
**Learned**: Comparing the supervisor list with its inverse over all users is a stronger check than probing pairs. Report figures themselves were not compared. Checked-out branch left as feat/vales-registro-venta-ov.

---

<a id="m348"></a>

## #348 Decided: build reports 5 and 6 beside the four old ones, delete the old later

*Decisión · 2026-11-27*

**What**: Owner will not delete current Vales reports yet. Two new reports, numbered 5 and 6, are built using all four existing reports (stores, advisors, workshops, designers) as base. They include new charts, so new designs are needed. The four old reports are removed once the new ones are finished.
**Why**: Rebuild the Reportes tab for management without losing what works today.
**Where**: public/modules/vales/js/views/reportes2*, src/modules/vales/services/valeReporte*. Design phase; content of reports 5 and 6 not yet defined.
**Learned**: PRs #243 (OV sales) and #244 are merged into origin/dev; a new branch must start from updated dev. Figma mockup approval precedes code.

---

<a id="m350"></a>

## #350 Owner rulings on management dashboard indicators for reports 5 and 6

*Decisión · 2026-11-27*

**What**: Delay in days. Intake rejections per workshop only. Drafts, deleted vales and supervisor rejections are not measured. SLA target configurable, possibly in a new reports configuration tab. Created means authorized vales. OV out of scope for now. Follow the Gemini board's design, not its data. Keep the progress column and the unassigned row. Percentages below 1 show as <1% like today. Modifications: only the number requested. Advisor proposal rejections count as designer error only when the workshop accepted them, charged to whoever made the rejected proposal; designer figures otherwise go to the last designer who delivered. Fix the board's inconsistent on-time percentage (agent proposal: on-time share over received vales everywhere, not received shown as a count).
**Why**: Owner answers to the measurability audit.
**Where**: Vales reports 5 and 6, design phase, no code.
**Learned**: Open: whether the manager's internal disapproval also counts as a designer error.

---

<a id="m351"></a>

## #351 Audit: Vales state at period close can be rebuilt from vale_historial

*Descubrimiento · 2026-11-27*

**What**: valeReporteGruposService.armar already has a snapshot-at-close mode (corte/alCorte), but every current report service passes corte = today, so it is unused. It relies on atraso_congelado_en, which is cleared on reassignment (vale_talleres) and on accepted proposal rejection (vale_talleres and vales). vale_historial is insert-only with timestamps (DB session fixed to UTC-6) and state transitions, so delivery, approval, assignment and rejection at any date can be rebuilt from it.
**Why**: Owner asked whether pending and overdue-pending could be shown as of period close.
**Where**: src/modules/vales/services/valeReporteGruposService.js, valeTallerService.js, repositories/valeTallerRepository.js, valeRechazoPropuestaRepository.js.
**Learned**: Cancelling a process also moves a workshop row to EN_REVISION, so a following disapproval is not necessarily a designer error. Code audit only; real data not checked.

---

<a id="m352"></a>

## #352 Decided: closed periods in reports 5 and 6 show state at period close

*Decisión · 2026-11-27*

**What**: Finished periods show figures as of period close, with a visible "data as of <date>" label; the running period shows today's state. The snapshot must be rebuilt from vale_historial, not from columns that get cleared.
**Why**: Owner approved the proposal so management always sees the same numbers.
**Where**: Vales reports 5 and 6, design phase, no code.
**Learned**: Consequence accepted: a vale delivered late after the cutoff stays as overdue pending in that closed period.

---

<a id="m353"></a>

## #353 Decided: designer error metric counts only mistakes that reached the advisor

*Decisión · 2026-11-27*

**What**: The per-designer error figure shows only advisor proposal rejections that the workshop accepted, charged to whoever made the rejected proposal. The manager's internal disapprovals are not shown, and there is no second column.
**Why**: Owner decision on 2026-11-27.
**Where**: Vales reports 5 and 6, design phase, no code.

---

<a id="m354"></a>

## #354 Decided: report 5 is workshops and compliance, report 6 is sellers and stores

*Decisión · 2026-11-27*

**What**: Report 5 corresponds to the board view "Talleres de Diseño y Cumplimiento"; report 6 to "Vista Vendedores y Tiendas".
**Why**: Owner answer on 2026-11-27.
**Where**: Vales Reportes tab; next step is the Figma mockup before any code.

---

<a id="m355"></a>

## #355 Decided: reports 5 and 6 on screen only for now; open items listed

*Decisión · 2026-11-27*

**What**: PDF and Excel export are deferred; samples will be generated later to design and replicate them. This delivery is the on-platform report only.
**Why**: Owner answer on 2026-11-27.
**Where**: Vales reports 5 and 6, design phase, no code.
**Learned**: Open items: collapsible hierarchical table versus the no-hidden-rows rule; who sees the reports and with what scope; SLA target granularity and who edits it; period selector (board quick ranges or portal bar); multi-workshop lateness attribution; whether MOD vouchers count as created; the unassigned group; mobile layout.

---

<a id="m356"></a>

## #356 Decided: reports 5 and 6 reuse the current collapse behaviour

*Decisión · 2026-11-27*

**What**: Charts and breakdown can be collapsed and expanded as today. Current behaviour: charts open by default (reportes2/graficaPlegable.js, remembered while the page is open); breakdown sections remembered in localStorage with "Entregados" collapsed by default (reportes2/desglose.js). The new hierarchical table opens fully expanded.
**Why**: Owner confirmation on 2026-11-27.
**Where**: Vales reports 5 and 6, design phase.

---

<a id="m357"></a>

## #357 Decided: scope in reports 5 and 6 follows permissions, never roles

*Decisión · 2026-11-27*

**What**: One permission per report, created by migration and granted to Administrator only at first. Scope is decided by permission: vales.supervisar limits stores and advisors, vales.gestionar_taller limits workshops; anyone else with the report permission sees all.
**Why**: Owner confirmation and correction on 2026-11-27.
**Where**: valeHelpers.js (esSupervisor, esDeTaller), valeReporteTiendaService.js, valeReporteEquiposService.js.
**Learned**: The two current sales reports scope differently: the store report shows every voucher of the supervised stores, the advisor report only the supervised advisors and self. The equipos service exempts the Administrator from supervisor scoping, the store service does not.

---

<a id="m358"></a>

## #358 Decided: report 6 scopes by supervised stores

*Decisión · 2026-11-27*

**What**: In report 6, a user with vales.supervisar sees every voucher of the stores they cover, with those stores' advisors broken down underneath (the current store report rule, not the advisor report rule).
**Why**: Owner approved so store totals match the sum of their advisors.
**Where**: Vales report 6, design phase.

---

<a id="m359"></a>

## #359 Decided: compliance target is set per workshop in a reports configuration tab

*Decisión · 2026-11-27*

**What**: Superseded the per-workshop idea: one single general compliance target. No new tab: a "Configuración" button next to "Generar" and "Descargar PDF", accessible only with its own permission, opens parameter configuration.
**Why**: Owner decision on 2026-11-27 after the per-workshop consequence was explained.
**Where**: Vales Reportes tab (reportes2); design phase.
**Learned**: Target starts at 90% per the board; PDF and Excel remain deferred.

---

<a id="m360"></a>

## #360 Decided: reports 5 and 6 use the portal's current period bar

*Decisión · 2026-11-27*

**What**: Period selector is the current bar (Hoy, Día, Semana, Mes, Desde–Hasta), not the board's quick ranges; filtering stays by delivery date.
**Why**: Owner approval on 2026-11-27.
**Where**: Vales reports 5 and 6, design phase.

---

<a id="m361"></a>

## #361 Decided: shared vouchers keep the all-at-once lateness rule in report 5

*Decisión · 2026-11-27*

**What**: A voucher with several workshops is delivered or late for all of them at once, as in the current reports (valeReporteDisenadores.js).
**Why**: Owner kept the existing rule on 2026-11-27.
**Where**: Vales report 5, design phase.

---

<a id="m362"></a>

## #362 Decided: any authorized voucher counts as created, including modifications

*Decisión · 2026-11-27*

**What**: Once authorized, a voucher counts as created, MOD vouchers included; the modifications column shows how many of them are modifications. The unassigned group follows the board design (already ruled). Mobile layout is to be proposed in the mockup.
**Why**: Owner restated the created-equals-authorized rule on 2026-11-27.
**Where**: Vales report 6, design phase.

---

<a id="m363"></a>

## #363 Consolidated spec: Vales reports 5 and 6 before mockup

*Decisión · 2026-11-27*

**What**: Report 5 "Talleres de Diseño y Cumplimiento", report 6 "Vendedores y Tiendas", built beside reports 1-4 (removed later). Follow the Gemini board design <enlace privado> with portal data.
Rules: created = authorized vouchers (MOD included); drop the "% autorizado" column. Not measured: drafts, deleted, supervisor rejections, OV sales; the "Calidad Ingreso" card disappears and the compliance chart keeps on time, late, not received. On-time % = on time / received; below 1 shows "<1%". Delay in days. Closed periods show state at close with a "Datos al dd/mm" label, rebuilt from vale_historial; running period shows today. Current period bar, filtered by delivery date. Shared vouchers are late or delivered for all workshops at once. Intake rejections per workshop only; designer errors = advisor proposal rejections accepted by the workshop, charged to who made the proposal; each voucher counts once as rejected. Designer figures go to the last designer who delivered. Modifications: count only. Keep progress column and unassigned group. Collapse as today, hierarchical table opens expanded. One general compliance target (start 90%), edited via a permission-gated "Configuración" button beside "Generar" and "Descargar PDF". One permission per report by migration, Administrator only; scope by permission (vales.supervisar sees all vouchers of covered stores; vales.gestionar_taller own workshops; otherwise all). PDF and Excel deferred. Mobile layout proposed in the mockup.
**Why**: Owner decisions on 2026-11-27.
**Where**: public/modules/vales/js/views/reportes2*, src/modules/vales/services/valeReporte*. No code yet; Figma mockup approval comes first; new branch from updated dev.

---

<a id="m364"></a>

## #364 Figma mockup started: report 5 desktop awaiting owner review

*Arquitectura · 2026-11-27*

**What**: Mockup complete on page "Reportes 5 y 6" (36:2) of Figma file N85CeWuBlGxZ7xCwK64Czg, awaiting owner approval. Desktop: R5 36:12, R6 39:2. Mobile: R5 41:2, R6 41:383. States desktop/mobile (empty, loading, error): 41:723, 41:1319, 41:1707, 41:2312, 41:2705, 41:3302. Configuration modal desktop 41:3691, mobile 41:3705.
**Why**: Mockup approval precedes code.
**Where**: Figma only; no code or branch yet. Next after approval: ODD task file, new branch from updated dev, implementation.
**Learned**: Assumptions to confirm: compliance colours (green at target, amber from 70%, red below) and the general target applying to report 6 too; no individual voucher list.

---

<a id="m365"></a>

## #365 ODD tasks: vales management reports 5 and 6

*Arquitectura · 2026-11-27*

Mirror of odd/tasks/vales-reportes-gerencia.md (2026-11-27, code done).
**What**: Branch feat/vales-reportes-gerencia (feature-branch-chain), not pushed. T1-T4 and verifier fixes committed, last 6b6492cd. T5: docs writer running (correcciones_88); then apply migration 64 to local dev DB (asked the owner, no answer yet) and browser verification.
**Why**: Management reports 5 and 6.
**Where**: odd/tasks/vales-reportes-gerencia.md.
**Learned**: Pure tests pass (history 11, workshops 18, sellers 10, screen 13). SQL, endpoints, migration and browser never run. Native review skipped by owner. (Detalle de seguridad omitido.)

---

<a id="m366"></a>

## #366 Vales report 5 backend (T1): history reconstruction rules

*Descubrimiento · 2026-11-27*

**What**: Implemented report 5 backend (uncommitted, branch feat/vales-reportes-gerencia): migration 64, pure history reconstruction, endpoints /reportes/cumplimiento-talleres and /reportes/configuracion.
**Why**: Task T1 of odd/tasks/vales-reportes-gerencia.md.
**Where**: src/modules/vales/services/reporteGerencia*.js, repositories/reporteGerenciaRepository.js
**Learned**: Only an accepted proposal rejection writes a taller row APROBADO->PENDIENTE_ASIGNACION; taller removal writes a taller row with GENERAL states and it is that row's last event; unit of report 5 is voucher x workshop; lateness follows the documented single voucher delay (ends at reaching the advisor), pending owner confirmation.

---

<a id="m367"></a>

## #367 Decided: build vales reports 5 and 6 without native review

*Decisión · 2026-11-27*

**What**: The owner chose to build this feature without native review instead of running gentle-ai sync; RDD stays globally on and no configuration was changed. An independent read-only verifier over the backend after T2 substitutes.
**Why**: sync includes permissions and persona components that rewrite global Claude Code configuration.
**Where**: odd/tasks/vales-reportes-gerencia.md.
**Learned**: T2 writer launched 2026-11-27.

---

<a id="m368"></a>

## #368 Decided: report 5 delay ends when the voucher reaches the advisor

*Decisión · 2026-11-27*

**What**: In report 5 a voucher's delay ends when it reaches the advisor (fusion for multi-workshop vouchers), as already implemented in T1.
**Why**: Owner confirmation on 2026-11-27.
**Where**: src/modules/vales/services/reporteGerenciaTalleres.js.

---

<a id="m369"></a>

## #369 Vales report 5 frontend: reusable management-report pieces

*Patrón · 2026-11-27*

**What**: Built report 5 screen (uncommitted) with reusable modules gerenciaFormato.js, gerenciaPiezas.js, tablaJerarquica.js, textosGerencia.js and css/reportesGerencia.css (.rger*).
**Why**: Task T3 of odd/tasks/vales-reportes-gerencia.md; report 6 (T4) must reuse them.
**Where**: public/modules/vales/js/views/reportes2/, scripts/reportes/probarGerenciaPantalla.mjs
**Learned**: The pure view HTML can be previewed without a server by generating a static page and screenshotting it with headless Chrome; browser interaction is still unverified.

---

<a id="m370"></a>

## #370 Decided: rejected-proposal percentage is over vouchers that ever delivered a proposal

*Decisión · 2026-11-27*

**What**: In report 5 the rejected-proposal percentage is computed over the union of delivered vouchers and vouchers with an accepted rejection (2 rejected pending + 1 delivered = 67%, not 200%).
**Why**: Verifier found the percentage could exceed 100%; owner approved on 2026-11-27.
**Where**: src/modules/vales/services/reporteGerenciaTalleres.js; fix pending until the T4 writer finishes.
**Learned**: Other pending fixes: raw DB message in report 5 service, double-counted recibidos for the unassigned group, compliance rounding must not show a missed target as met, designer filter must not change intake rejections.

---

<a id="m371"></a>

## #371 Fixed five findings in management reports 5 and 6 (vales)

*Error corregido · 2026-11-27*

**What**: Rejected-proposal % now divides by vouchers that ever delivered a proposal (conPropuesta); "Sin asignar" has null recibidos/intake; compliance never rounds up into target or 100; designer filter no longer changes workshop intake figures; report 5 access catch keeps DB errors internal.
**Why**: Verifier findings plus owner decision on the denominator.
**Where**: src/modules/vales/services/reporteGerencia*.js, public/modules/vales/js/views/reportes2/ (cumplimientoTalleresVista, textosGerencia). Uncommitted on feat/vales-reportes-gerencia.
(Detalle de seguridad omitido.)

---

<a id="m372"></a>

## #372 Closed-period figures in vales reports 5 and 6 are not fully immutable

*Descubrimiento · 2026-11-27*

**What**: The banner and the earlier claim that closed-period figures never change are wrong in some cases: a deleted authorized voucher (for example attachment expiry) disappears from past periods, changing the target recolours them, and names are current. Date and urgency are read from current columns but corrections only apply before authorization (valeCorreccionService), so authorized ones do not change that way. Docs committed in 5c7b3fda.
**Why**: Found by the documentation writer; checked the correction path.
**Where**: reports 5 and 6 banner text; correcciones_88.md.
**Learned**: Open: owner decision on the banner wording; migration 64 permission for local database.

---

<a id="m373"></a>

## #373 Applied migration 64 to the local dev database

*Configuración · 2026-11-28*

**What**: With the owner's permission, applied 64_reportes_gerencia.sql to local munditrofeos (NODE_ENV=development); 0 pending.
**Why**: Needed to try reports 5 and 6.
**Where**: database/migrations/64_reportes_gerencia.sql.
**Learned**: Pre-existing warning: three viaticos migrations (37, 55, 56) changed after being applied. Next: owner restarts the server and logs in again; browser verification pending (Chrome tools disconnected).

---

<a id="m374"></a>

## #374 Decided: add board drill-down and interactions to reports 5 and 6 without mockup

*Decisión · 2026-11-28*

**What**: The owner dispensed the Figma update and asked to change both reports directly. Task T6: drill-down (R5 workshop → designer → week; R6 store → advisor → week), per-view rejections chart title/badge/colours, tooltips, legend toggle, "Mostrando:" line and "Limpiar filtros". Intake rejections stay per workshop. Writer launched 2026-11-28.
**Why**: The first analysis only saw static views of the board.
**Where**: odd/tasks/vales-reportes-gerencia.md.
**Learned**: Board report 6 behaves like report 5 (one store → advisors; one advisor → weekly). Always click through a board before designing.

---

<a id="m375"></a>

## #375 Vales reportes 5 y 6: gráficas por nivel e interacciones (T6) y bug del nodo temporal

*Error corregido · 2026-11-28*

**What**: Reports 5/6 charts now drill down by generated filters (server-side levels grupo/persona/semana) with tooltips, legend toggles, "Mostrando:" line and "Limpiar filtros"; fixed the rejections view toggle that never responded.
**Why**: Owner request T6 on feat/vales-reportes-gerencia (not committed by the writer).
**Where**: src/modules/vales/services/reporteGerencia*.js, public/modules/vales/js/views/reportes2/ (gerenciaInteracciones.js new)
**Learned**: Reportes render() paints into a temporary div whose children are moved afterwards, so delegated listeners or later queries must target the .rger root, never the received container. Verified only with a static page in headless Chrome, not in the running portal.

---

<a id="m376"></a>

## #376 Fixed rejections view toggle in management reports (listeners on detached node)

*Error corregido · 2026-11-28*

**What**: The rejections chart toggle queried the temporary container that render empties after painting, so clicking could not change the panel; now it targets the .rger root. T6 (drill-down and interactions) committed.
**Why**: reportes2.js renders into a temporary div and moves its children.
**Where**: public/modules/vales/js/views/reportes2/cumplimientoTalleres.js, reportes2.js.
**Learned**: In report render functions, later queries and delegated listeners must use the .rger root, never the container passed to render.

---

<a id="m377"></a>

## #377 Reports 5 and 6 now filter instantly; aggregation lives in browser modules

*Arquitectura · 2026-11-28*

**What**: Generar returns per-voucher facts already scoped by permission; aggregation moved to public/modules/vales/js/views/reportes2/gerencia{Reglas,Talleres,Vendedores,Filtrado}.js; secondary filters repaint without querying. Committed on feat/vales-reportes-gerencia.
**Why**: Owner usability request.
**Where**: server reporteGerenciaService.js; report flag filtroLocal drives reportes2.js.
**Learned**: Scratchpad is shared between agents; a writer ran a stale script that duplicated doc blocks and reverted them with git apply -R, and the auto mode classifier denied a later script run (changes done with Edit). Server changed: restart needed. Portal run still unverified for these changes.

---

<a id="m378"></a>

## #378 Reportes 5 y 6: filtros instantáneos en el navegador (T7) y trampa de scripts viejos en scratchpad

*Descubrimiento · 2026-11-28*

**What**: T7 implemented, uncommitted: server returns scoped per-voucher facts; aggregation lives in public/modules/vales/js/views/reportes2/gerencia{Reglas,Talleres,Vendedores,Filtrado}.js; report flag `filtroLocal`.
**Why**: Owner did not want to press Generar after each secondary filter.
**Where**: reportes2.js, reporteGerenciaService.js, scripts/reportes/probarGerenciaFiltrado.mjs
**Learned**: The session scratchpad is shared across agents. A refused Write (file exists) followed by a Bash call running that path executed a stale docs script and duplicated doc blocks (reverted with git apply -R). Use unique script names and never batch a run with the write that creates the script.

---

<a id="m379"></a>

## #379 Fixed bars moving inside the rejections panel of management reports

*Error corregido · 2026-11-28*

**What**: Bar anchoring now applies to all charts of reports 5 and 6 (commits acb4dc01 and 9c8871f1): paired cards have a 400px base height with bars and legend anchored at the bottom; a card with many horizontal rows grows on its own.
**Why**: Owner saw elements moving when filtering and asked whether the rule covered every chart.
**Where**: public/modules/vales/css/reportesGerencia.css.
**Learned**: Verify element positions, not only card height. Apply a visual rule to every chart of the screen, not only the one reported.

---

<a id="m380"></a>

## #380 Audit of report 5 filters and figures (2026-11-28)

*Descubrimiento · 2026-11-28*

**What**: Fixed after owner review: designer filter shows weekly intake of the designer's whole workshop with a card note; 2+ selected persons chart per person (R5 and R6). The empty-workshop checkbox behaviour is correct (owner). Open: "Mostrar personal con 0 vales" includes historical membership (confirmed in dev data: 1 of 24 person-workshop pairs, a UV/3D designer listed under Diseño Local P13 from 2 past vouchers); proposal: use current membership only for zero rows. Open: rename the "Asignados" card.
**Why**: Owner corrections to the audit.
**Where**: reportes2/gerencia{Reglas,Talleres,Vendedores}.js, cumplimientoTalleresVista.js; repositories/reporteRepository.listarDisenadores.
**Learned**: Report 6 filters not audited yet.

---

<a id="m381"></a>

## #381 Decided: hide the intake rejections chart in report 5

*Decisión · 2026-11-28*

**What**: Intake rejections are now hidden everywhere in report 5: chart, card (renamed "Propuestas rechazadas"), table column and mobile data; notes adjusted. Calculation is kept.
**Why**: Owner finds the intake figures confusing with the filters.
**Where**: reportes2/cumplimientoTalleresVista.js, textosGerencia.js.
**Learned**: Open decisions left: zero rows with historical membership; "Asignados" including unassigned; filter menu workshop order.

---

<a id="m382"></a>

## #382 Report 5 lists general workshops before local design workshops

*Decisión · 2026-11-28*

**What**: Report 5 table and charts list general workshops first, then Diseño Local (workshop with tienda_id), each group by name (commit c07ed2d9). The shared cascade filter menu keeps its own order by country and name.
**Why**: Owner request.
**Where**: reporteGerenciaService._opciones (local flag), reportes2/gerenciaTalleres.js.
**Learned**: Pending owner answers: remove intake figure from card and column; current-membership-only for zero rows.

---

<a id="m383"></a>

## #383 Management report charts: paired cards equal height, label column follows longest name

*Regla de trabajo · 2026-11-28*

**What**: Owner's visual rules for reports 5 and 6: side-by-side chart cards must share height; horizontal bar labels stay right-aligned with bars aligned, and the label column width is set by the longest name; elements must not shift when filtering.
**Why**: Owner screenshots showed mismatched heights and wide empty space.
**Where**: public/modules/vales/css/reportesGerencia.css (subgrid in .rger-metas, align-items stretch).
**Learned**: Check new layout changes against many workshops (10) and few (3), measuring positions.

---

<a id="m384"></a>

## #384 Report 5 verified on screen with the Diseño manager account

*Descubrimiento · 2026-11-28*

**What**: With the owner's permission granted vales.reporte_cumplimiento_talleres to role 4 in the local dev DB (left in place). Logged in with the seeded manager account on localhost: sees only Diseño, reports 3-5, no Configuración; figures match independent SQL; designer filter repaints with no request; 375px layout has no overflow. Earlier: November figures matched SQL, mobile cards use Buzón look, banner no longer claims figures do not change.
**Why**: Owner asked to test before showing management.
**Where**: local database rol_permisos; reports tab.
**Learned**: Observations to discuss: rechazos card is tall on mobile; "con propuesta" per designer can exceed assigned (<persona> 19 vs 13) because rejections stay with who made the proposal; empty "Sin asignar" bar in rejections chart.

---

<a id="m385"></a>

## #385 Removed unassigned bar from rejections chart; designer metric redesign proposed

*Decisión · 2026-11-28*

**What**: Owner decided to keep the rejections comparison as is (two count bars); the percentage redesign was rejected and no note was added. "Sin asignar" bar already removed.
**Why**: Owner decision on 2026-11-28.
**Where**: reportes2/cumplimientoTalleresVista.js.
**Learned**: Do not reopen unless the owner or management raises it.

---

<a id="m386"></a>

## #386 Zero rows use current staff; second inconsistency review of report 5

*Descubrimiento · 2026-11-28*

**What**: Zero rows now come only from current staff (verified: <persona> only UV/3D, filter still offers P13). Remaining inconsistencies found: (1) compliance 91% green while 32 vouchers are pending overdue, since it only counts delivered; (2) "Asignados" includes unassigned vouchers; (3) a workshop whose vouchers are all unassigned shows as an all-zero row (Diseño Local SSV, 1 voucher); (4) section title still "Rechazos por taller" with only proposals; (5) weekly view shows a week labelled before the period and a future week.
**Why**: Owner asked for inconsistencies.
**Where**: reportes2/gerenciaTalleres.js, cumplimientoTalleresVista.js.
**Learned**: Server change needs restart.

---

<a id="m387"></a>

## #387 Decided: add % Efectividad with its own configurable target to report 5

*Decisión · 2026-12-02*

**What**: Implemented and committed: card "% Efectividad" (delivered / assigned, guarded rounding), second target vales.meta_efectividad (default 90, migration 65, code also defaults to 90), config endpoints carry both targets, modal has two fields, Entregados detail "De N asignados". Tests pass (27/13/8/19 cases); SQL, migration 65, endpoints and browser not run. Migration 65 not applied locally (code defaults to 90). Compliance denominator question still open.
**Why**: Owner request on 2026-12-02.
**Where**: reporteGerenciaReglas/Service.js, reportes2/gerenciaTalleres.js, cumplimientoTalleresVista.js, modalConfiguracion.js, database/migrations/65_meta_efectividad.sql.
**Learned**: Server restart needed.

---

<a id="m389"></a>

## #389 Decided: efectividad stays delivered over assigned (option A)

*Decisión · 2026-12-02*

**What**: Efectividad remains entregados / asignados, also in running periods (low early in the month by design); no "exigible" variant. Owner also confirmed that vouchers awaiting attachment verification count as assigned and as "Sin asignar", and that "Atraso promedio" is over late deliveries only. A 3042-check invariant run on real data (Sep-Dec) found no figure that fails to add up.
**Why**: Owner decision on 2026-12-02: it is the realistic calculation.
**Where**: reportes2/gerenciaTalleres.js.
**Learned**: Do not reopen these unless management asks.

---

<a id="m390"></a>

## #390 Reportes 5 y 6 de Vales: reglas finales y rama pusheada

*Decisión · 2026-12-02*

What: rama feat/vales-reportes-gerencia pusheada completa (sin PR). Decisiones: reporte 6 cuenta vencido sin recibir como «con atraso» y «Sin recibir en plazo» solo para los no vencidos; cumplimiento 6 sobre medidos (recibidos + vencidos). Reporte 5 NO cambia (cumplimiento = a tiempo ÷ entregados; efectividad aparte); gráfica 6 renombrada «Recepción a tiempo» con nota de no comparabilidad. Tiendas del reporte 6 se identifican por código. Historial: llegada previa a un regreso a APROBADO_DEPARTAMENTO ya no cuenta (reportes 5 y 6). Migración 66_permisos_reportes_gerencia: rol Gerente recibe permisos de reportes 5 y 6 (sin configurar); reportes 1-4 quedan históricos solo Administrador (no se borran). Why: auditoría con SQL independiente y pedido del dueño. Where: reporteGerenciaHistorial.js, gerenciaVendedores.js, textosGerencia.js, migrations 65/66. Learned: origin/dev tiene su propio 65_incidencias_...; el dueño dijo que la numeración no importa. Probado con <correo> (local) y responsive 375/768 sin desborde.

---

<a id="m391"></a>

## #391 ODD: PDF de reportes 5 y 6 de Vales (tareas T1-T5)

*Decisión · 2026-12-03*

Archivo: odd/tasks/vales-reportes-gerencia-pdf.md (rama feat/vales-reportes-gerencia-pdf). Objetivo: PDF para reportes 5 y 6 de Vales mostrando lo de pantalla. Dueño: encabezado original del machote (_encabezado de valeReportePdfService), pie del machote SIN texto «Confidencial» (queda «Vales de Arte · Página X de Y»); contenido guiado por imágenes de la pizarra de gerencia (tarjetas, diagnóstico ejecutivo, gráficas, tabla con total). Propuesto por el agente (sin confirmar): apaisado solo para estos PDF, sin firmas, servidor importa módulos puros gerencia*.js con import() dinámico, alcance por req.user. Tareas: T1 infra PDF apaisado; T2 reporte 5 (ruta /cumplimiento-talleres/pdf + botón); T3 reporte 6 (/vendedores-tiendas/pdf); T4 pruebas + verificación visual; T5 docs + FILTROS_LOGUEABLES. Estado: exploración hecha, nada escrito. Next: writer T1+T2.

---

<a id="m393"></a>

## #393 Fixed misaligned bar baselines in management report charts

*Error corregido · 2026-12-04*

**What**: Column charts of reports 5 and 6 now use a grid with shared subgrid rows (bars | name). Branch fix/vales-graficas-base-alineada from origin/dev, uncommitted.
**Why**: Two-line category names raised their column's baseline.
**Where**: public/modules/vales/css/reportesGerencia.css, public/modules/vales/js/views/reportes2/gerenciaPiezas.js (new .rger-col-cuerpo wrapper, display: contents on narrow).
**Learned**: justify-items on the column also affects the narrow horizontal layout and must be reset there. Without a local server, a static page rendered with headless Edge verifies chart pieces. Git Bash sed strips CRLF.

---

<a id="m394"></a>

## #394 Management report column charts use fixed group width and gap

*Regla de trabajo · 2026-12-04*

**What**: Owner wants a fixed separation between items in report 5/6 column charts: 40px gap, 90px (stacked) / 92px (grouped) columns, centered when few, horizontal scroll when many. Branch fix/vales-graficas-separacion-fija, uncommitted. PR 251 (baseline alignment) merged into dev.
**Why**: With many stores the bar groups could not be told apart.
**Where**: public/modules/vales/css/reportesGerencia.css

---

<a id="m395"></a>

## #395 Reports 5 and 6 show filters as pills without totals

*Decisión · 2026-12-04*

**What**: Owner asked that reports 5 and 6 show each filter and the period as a pill, without totals (already in counters). PDF unchanged. Owner chose to skip the Figma mockup for this one change only. Merged to dev (PR 255); PR 256 dev to staging opened 2026-12-04, not yet merged at that time. PRs 251, 253, 254 (chart baseline and spacing) already merged.
**Why**: The pills are part of the filters; totals were duplicated.
**Where**: public/modules/vales/js/views/reportes2/gerenciaPiezas.js, public/modules/vales/css/reportesGerencia.css

---

<a id="m396"></a>

## #396 Report 6 wording agreed with owner

*Decisión · 2026-12-04*

**What**: Report 6 labels: «Recibidos a tiempo» everywhere (never «sin atraso»), «Pendientes aún en plazo» instead of «Sin recibir en plazo», percentage base shown as «vencidos o recibidos» (PR 257 merged to dev, PR 258 to staging). Report 5 «Efectividad»/«Cumplimiento» names stay until management asks to change.
**Why**: Owner wants no internal jargon.
**Where**: public/modules/vales/js/views/reportes2/textosGerencia.js; label rename on branch fix/vales-reporte6-nombres-recepcion, uncommitted at save time.
