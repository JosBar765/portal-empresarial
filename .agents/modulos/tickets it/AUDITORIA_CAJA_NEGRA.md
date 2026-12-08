# Tickets IT · Auditoría de pruebas de caja negra

**Fecha:** 8 de diciembre de 2026 · **Entorno:** local, base desechable, almacenamiento de archivos simulado.

## Método

Servidor real, sesión iniciada como cada persona (quien reporta, otra persona, coordinación, técnico, técnico fuera del equipo y gerencia). Lo esperado sale de las reglas del README; cada caso se juzga solo por lo que el sistema responde o muestra. Técnicas: clases de equivalencia, valores límite, transición de estados, matriz de roles y entradas mal formadas.

## Resultado

**203 de 203 casos correctos** después de las correcciones. Ninguna petición produjo un error del servidor.

| Área | Casos |
| --- | --- |
| Acceso y sesión | 3/3 |
| Reportar: campos obligatorios y límites | 16/16 |
| Reportar: archivos | 7/7 |
| Prioridad, plazo y correlativo | 8/8 |
| Quién ve qué | 16/16 |
| Ciclo de atención | 39/39 |
| Firma y orden de soporte | 8/8 |
| Anular, devolver, duplicado, prioridad y asignar | 13/13 |
| Compras de equipo | 8/8 |
| Sedes remotas | 2/2 |
| «A mí también» | 4/4 |
| Dos a la vez | 1/1 |
| Aviso general y ausencias | 9/9 |
| Reglas adicionales del README | 16/16 |
| Visitas pendientes al resolver o pausar | 3/3 |
| Campana de avisos | 5/5 |
| Reporte IT: cifras, PDF y CSV | 11/11 |
| Configuración | 14/14 |
| Entradas mal formadas | 10/10 |
| Tope de reportes y cierre de sesión | 3/3 |
| Paso del tiempo (cierre automático, reapertura, avisos de plazo) | 6/6 |
| Límite de envíos seguidos (corta en el envío 61) | 1/1 |

Recorrido en pantalla (Chrome, escritorio): reportar con foto, mensaje con foto y visor, tomar, programar visita, resolver, firmar en pantalla, bandeja, agenda, reporte, configuración, compras por aprobar y sección sin acceso. Sin errores en la consola durante las pantallas de coordinación y gerencia.

## Defectos encontrados y corregidos

| N.º | Defecto | Corrección |
| --- | --- | --- |
| 1 | Al resolver o poner en espera, una visita pendiente se marcaba «hecha» aunque fuera de una fecha futura o se atendiera por remoto. Inflaba las visitas del Reporte IT y salía en la orden en PDF. | Cuenta como hecha solo si la atención fue presencial (o se pausa) y ya llegó su día; si no, queda cancelada. |
| 2 | En una sede remota la ficha ofrecía «Programar visita» (el servidor la rechazaba al enviar). | La acción ya no se ofrece. |
| 3 | Los mensajes en rojo seguían visibles después de corregir el campo. | Se quitan al corregir; el aviso general del formulario también. |
| 4 | En las ventanas de acción, al faltar un dato el cursor no iba al campo marcado. | El cursor va al primer campo vacío. |

## Límites de esta auditoría

- El almacenamiento real (Supabase) no se probó: se usó uno simulado en memoria.
- El paso del tiempo se simuló cambiando fechas en la base de prueba y reiniciando el servidor.
- El recorrido en pantalla fue en escritorio; el celular se revisó antes con una simulación de tamaño, no en un teléfono real.
- No hubo prueba de carga ni de penetración, y quien auditó es quien programó: conviene una revisión de otra persona.
- Los feriados de Guatemala aún no están cargados, así que no se probaron con datos reales.

## Casos

### Acceso y sesión

- ✅ Sin sesión no se listan tickets (401)
- ✅ Contraseña incorrecta no entra
- ✅ Una cookie inventada no sirve (401)

### Reportar: campos obligatorios y límites

- ✅ Falta categoría: se rechaza con mensaje
- ✅ Falta sede: se rechaza con mensaje
- ✅ Falta asunto: se rechaza con mensaje
- ✅ Falta descripción: se rechaza con mensaje
- ✅ Falta teléfono: se rechaza con mensaje
- ✅ Falta cuánto afecta: se rechaza con mensaje
- ✅ Falta clave de envío: se rechaza con mensaje
- ✅ asunto de solo espacios: se rechaza o se ajusta sin fallar
- ✅ categoría inexistente: se rechaza o se ajusta sin fallar
- ✅ sede inexistente: se rechaza o se ajusta sin fallar
- ✅ área de otra sede: se rechaza o se ajusta sin fallar
- ✅ impacto inventado: se rechaza o se ajusta sin fallar
- ✅ asunto de 5000 letras: se rechaza o se ajusta sin fallar
- ✅ descripción de 50 000 letras: se rechaza o se ajusta sin fallar
- ✅ teléfono con letras: se rechaza o se ajusta sin fallar
- ✅ Tildes, emoji y símbolos se guardan tal cual

### Reportar: archivos

- ✅ Con 3 fotos se crea
- ✅ Con 4 fotos se rechaza
- ✅ PDF al reportar: se rechaza
- ✅ texto disfrazado de PNG: se rechaza
- ✅ ejecutable: se rechaza
- ✅ archivo de 6 MB: se rechaza
- ✅ archivo vacío: se rechaza

### Prioridad, plazo y correlativo

- ✅ no_puedo_trabajar → prioridad alta
- ✅ no_puedo_trabajar + varias personas → prioridad urgente
- ✅ a_medias → prioridad media
- ✅ puede_esperar → prioridad baja
- ✅ Una solicitud no pide «cuánto afecta» y queda como nueva
- ✅ Correlativo con forma IT-2026-0000
- ✅ Correlativos consecutivos
- ✅ Enviar tres veces lo mismo crea un solo ticket

### Quién ve qué

- ✅ Otra persona no abre un ticket ajeno (404)
- ✅ «Mis tickets» no incluye los ajenos
- ✅ quien reporta no entra a bandeja
- ✅ rol técnico fuera del equipo no entra a bandeja
- ✅ un técnico no entra a compras
- ✅ quien reporta no entra a /reporte
- ✅ quien reporta no entra a /config
- ✅ un técnico sin coordinar no entra a /config
- ✅ gerencia no entra a /config
- ✅ quien reporta no entra a /personas
- ✅ quien reporta no entra a /agenda
- ✅ El reporte lo ve coordinación
- ✅ El reporte lo ve el técnico
- ✅ El reporte lo ve gerencia
- ✅ Quien reporta no puede «tomar» su propio ticket
- ✅ Quien reporta no puede crear a nombre de otra persona

### Ciclo de atención

- ✅ Nace como «nuevo»
- ✅ En «nuevo» no se puede resolver
- ✅ En «nuevo» no se puede confirmar
- ✅ En «nuevo» no se puede espera
- ✅ En «nuevo» no se puede reabrir
- ✅ En «nuevo» no se puede reanudar
- ✅ En «nuevo» no se puede visita-no-hecha
- ✅ Un técnico lo toma → en atención
- ✅ No se puede tomar dos veces
- ✅ Un técnico sin coordinar no reasigna
- ✅ Visita un domingo: se rechaza
- ✅ Visita a las 19:00: se rechaza
- ✅ Visita a las 07:00: se rechaza
- ✅ Visita en el pasado: se rechaza
- ✅ Visita sábado a las 13:00: se rechaza
- ✅ Visita con fecha inexistente: se rechaza
- ✅ Visita sin hora: se rechaza
- ✅ Visita jueves a las 10:00: se acepta
- ✅ Cambiar la visita a sábado 11:00
- ✅ Pedir otra fecha cancela la visita y vuelve a en atención
- ✅ Visita no hecha → vuelve a en atención
- ✅ Poner en espera exige un mensaje
- ✅ Poner en espera → en espera
- ✅ Quien reportó puede responder estando en espera
- ✅ Tras responder o reanudar queda en atención
- ✅ Nota interna: la guarda IT
- ✅ Quien reportó comenta con foto
- ✅ Quien reportó NO ve las notas internas
- ✅ Resolver exige decir qué se hizo
- ✅ Resolver → resuelto
- ✅ Otra persona no puede confirmar
- ✅ «Sigue fallando» → en atención
- ✅ Una calificación inventada no se acepta
- ✅ Confirmar → cerrado
- ✅ En «cerrado» no se puede tomar
- ✅ En «cerrado» no se puede anular
- ✅ En «cerrado» no se puede resolver
- ✅ En «cerrado» no se puede espera
- ✅ Reabrir (dentro de 7 días) → en atención

### Firma y orden de soporte

- ✅ No se firma un ticket sin resolver
- ✅ La firma no la registra quien reportó
- ✅ La firma exige el nombre de quien firma
- ✅ La firma exige la imagen
- ✅ Firmar en pantalla → cerrado
- ✅ La orden en PDF A4 vertical la baja quien reportó
- ✅ La orden en PDF A4 vertical la baja IT
- ✅ La orden NO la baja otra persona

### Anular, devolver, duplicado, prioridad y asignar

- ✅ Anular exige motivo
- ✅ Quien reportó anula lo que nadie ha tomado
- ✅ Un anulado no se reabre
- ✅ Quien reportó no anula un ticket ya tomado
- ✅ El técnico lo devuelve → nuevo, sin técnico
- ✅ Coordinación asigna a un técnico
- ✅ No se asigna a quien no existe
- ✅ Coordinación anula un ticket tomado
- ✅ Subir la prioridad acorta el plazo
- ✅ Duplicado de un correlativo inexistente se rechaza
- ✅ Un ticket no es duplicado de sí mismo
- ✅ Marcar duplicado
- ✅ Quien reportó el duplicado puede seguir el principal

### Compras de equipo

- ✅ Una compra nace «por aprobar»
- ✅ IT no la trabaja antes de aprobarse
- ✅ Un técnico no aprueba compras
- ✅ Gerencia la ve en «Compras por aprobar»
- ✅ Gerencia aprueba → nueva, para IT
- ✅ No se aprueba dos veces
- ✅ Rechazar exige motivo
- ✅ Gerencia rechaza → anulada y quien pidió ve el motivo

### Sedes remotas

- ✅ En una tienda con apoyo remoto no se programa visita
- ✅ …y el servidor no la lista entre las acciones permitidas

### «A mí también»

- ✅ Al reportar lo mismo se avisa de un reporte parecido
- ✅ Sumarse a la falla
- ✅ Quien se suma no ve teléfono, AnyDesk ni descripción
- ✅ Quien se suma no puede anular

### Dos a la vez

- ✅ Si dos toman al mismo tiempo, gana uno

### Aviso general y ausencias

- ✅ Quien reporta no publica avisos
- ✅ Un aviso vacío se rechaza
- ✅ Un aviso que ya venció se rechaza
- ✅ IT publica un aviso
- ✅ Todos lo ven
- ✅ Quitar el aviso
- ✅ Ausencia que termina antes de empezar se rechaza
- ✅ Un técnico no registra ausencias de otros
- ✅ Coordinación registra una ausencia

### Reglas adicionales del README

- ✅ Firma en papel con PDF escaneado → cerrado
- ✅ La firma queda registrada con su nombre
- ✅ Reabrir descarta la firma
- ✅ Se puede reportar de nuevo enlazando el ticket anterior
- ✅ No se puede enlazar un ticket ajeno
- ✅ IT registra una llamada de alguien sin cuenta y la toma
- ✅ IT reporta a nombre de otra persona y ella lo ve
- ✅ Quien se suma no ve fotos ni conversación
- ✅ Quien se suma no baja la orden
- ✅ «A mí también» no aplica a solicitudes
- ✅ (preparación) la falla quedó resuelta
- ✅ «A mí también» no aplica a un ticket ya resuelto
- ✅ IT publica un aviso para una sola sede
- ✅ Ausencia con reasignación mueve sus tickets abiertos
- ✅ No se puede quitar al último coordinador
- ✅ Siempre queda al menos un motivo de espera

### Visitas pendientes al resolver o pausar

- ✅ Una visita futura no cuenta como hecha al resolver en persona antes de la fecha
- ✅ Una visita futura no cuenta como hecha al resolver por remoto
- ✅ Una visita futura no cuenta como hecha al poner en espera antes de la fecha

### Campana de avisos

- ✅ A quien reportó le llega el aviso de tomado
- ✅ A quien reportó le llega el aviso de resuelto
- ✅ A quien reportó le llega el aviso de visita programada
- ✅ Al técnico le llegan los tickets nuevos
- ✅ A gerencia le llega la compra por aprobar

### Reporte IT: cifras, PDF y CSV

- ✅ «Recibidos» coincide con los tickets que se ven sin anulados (28)
- ✅ La suma por sede es igual a «recibidos»
- ✅ Filtrar por una sede sin tickets da cero, sin error
- ✅ Reporte con fecha final antes de la inicial: no falla
- ✅ Reporte con fecha inventada: no falla
- ✅ Reporte con sede con texto: no falla
- ✅ Reporte con parámetro repetido: no falla
- ✅ Reporte con intento de inyección: no falla
- ✅ El PDF del reporte abre y es vertical
- ✅ El CSV baja como archivo y con tildes para Excel
- ✅ Un asunto que parece fórmula no se ejecuta en Excel

### Configuración

- ✅ días de cierre negativos: se rechaza
- ✅ días de reapertura con letras: se rechaza
- ✅ porcentaje 500: se rechaza
- ✅ categoría sin nombre: se rechaza
- ✅ categoría repetida: se rechaza
- ✅ motivo vacío: se rechaza
- ✅ lista inventada: se rechaza
- ✅ plazo en cero: se rechaza
- ✅ sede sin nombre: se rechaza
- ✅ Una categoría nueva aparece al reportar
- ✅ Al apagarla deja de ofrecerse
- ✅ …y el ticket que la usó la conserva
- ✅ …y ya no se puede reportar con ella
- ✅ Cambiar una regla queda guardada

### Entradas mal formadas

- ✅ id con letras: respuesta controlada
- ✅ id negativo: respuesta controlada
- ✅ id enorme: respuesta controlada
- ✅ ruta inexistente: respuesta controlada
- ✅ JSON roto: respuesta controlada
- ✅ motivo como objeto: respuesta controlada
- ✅ lista en vez de texto: respuesta controlada
- ✅ búsqueda con comodines: respuesta controlada
- ✅ vista inventada: respuesta controlada
- ✅ Una vista inventada no muestra tickets ajenos

### Tope de reportes y cierre de sesión

- ✅ Respeta el tope de reportes por persona al día
- ✅ Tras cerrar sesión, la sesión anterior ya no sirve
- ✅ Ninguna petición provocó un error del servidor (5xx)

### Paso del tiempo y límites

- ✅ Resuelto sin respuesta por más de 3 días hábiles se cierra solo
- ✅ Pasados los 7 días ya no ofrece «reabrir»
- ✅ …y reabrir se rechaza
- ✅ Un plazo vencido avisa al técnico, una sola vez
- ✅ …y a coordinación, una sola vez
- ✅ Un ticket que nadie toma a tiempo avisa a coordinación, una sola vez
- ✅ Más de 60 envíos en 10 minutos se frenan con un mensaje claro
