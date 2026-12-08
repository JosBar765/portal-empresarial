# Tickets IT (`tickets`)

Reportes de fallas y solicitudes al equipo de IT en Guatemala: edificios con visita presencial y tiendas Trofex con apoyo remoto. Centroamérica queda fuera por ahora.

Diseño aprobado (Figma): `https://www.figma.com/design/cOTTAzNF8ukH7TKtpdjiMt`, páginas 0 a 5.

## Estado

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Base de datos, permisos, sedes y catálogos | Hecha |
| 2 | Servidor: reportar y ciclo de atención | Pendiente |
| 3 | Pantallas (y alta en `modulesCatalog.js`) | Pendiente |
| 4 | Firma, orden en PDF y plazos | Pendiente |
| 5 | Reporte IT y configuración | Pendiente |
| 6 | Pruebas por rol, seguridad, celular | Pendiente |

## Reglas de negocio

- **Quién:** todo el personal reporta (`tickets.ver`, `tickets.reportar`; cualquier rol nuevo nace con ambos, `core/permissions/permisosDeTodos.js`).
- **Equipo IT:** atender exige `tickets.atender` **y** estar en `ticket_tecnicos`. Quien tiene `coordina` también asigna, reasigna, anula y configura.
- **Compras de equipo:** las aprueba quien tiene `tickets.aprobar` (Gerente) antes de que IT las trabaje.
- **Estados:** por aprobar, nuevo, en atención, visita programada, en espera, resuelto, cerrado, anulado. Reabrir devuelve el ticket a «en atención».
- **Prioridad de una falla:** no puedo trabajar = alta (urgente si afecta a varias personas); a medias = media; puede esperar = baja.
- **Plazos:** en horas hábiles del calendario del portal (tomar / resolver): urgente 30 min / 2 h, alta 1 h / 4 h, media 4 h / 8 h, baja 8 h / 16 h. Las solicitudes tienen 3 días hábiles; las compras, sin plazo. El reloj se detiene en espera y en resuelto.
- **Cierre:** quien reportó confirma o firma; sin respuesta se cierra solo a los 3 días hábiles. Puede reabrir durante 7 días.
- **Impresoras:** se siguen reportando en Incidencias.
- **Correlativo:** `IT-2026-0001`, uno por año, lo asigna el servidor (`ticket_correlativos`).

Todo lo anterior es un valor inicial: sedes, áreas, categorías, plazos, listas y equipo se editan en la configuración del módulo.

## Antes de publicar

- Cargar los feriados de Guatemala (si no, los plazos corren en días de asueto).
- Crear el bucket de Storage de Tickets y su variable de entorno en cada ambiente antes de desplegar.
- Apagar la categoría «Redes y cómputo» de Incidencias (sin borrar historial), en un script del lanzamiento.
- Sesión única del portal: con la computadora abierta, el técnico no puede entrar desde el celular. Pendiente de decisión del dueño.
- Confirmar las áreas sembradas y que las tiendas `MTC` y `MTS` corresponden al Edificio MT.

## Dónde vive

- Datos: `database/migrations/` (script `tickets_it_nucleo`).
- Código (desde la fase 2): `src/modules/tickets/`, `public/modules/tickets/`.
