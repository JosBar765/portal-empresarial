# Pendientes y asuntos sin cerrar

Lo que quedó abierto al **2026-12-07**. Sirve para saber qué falta, no es una lista de trabajo aprobada.

- **Comprobado:** se revisó en el código o en las ramas en esa fecha.
- **Según notas:** quedó anotado así y no se volvió a comprobar. Confírmalo antes de trabajarlo.
- Muchas casillas sin marcar en `odd/tasks/` son de funciones ya entregadas. No las tomes como pendientes.

Para el despliegue, ver [traspaso-despliegue.md](traspaso-despliegue.md). Para errores ya resueltos, [problemas-conocidos.md](problemas-conocidos.md).

## 1. Trabajo sin integrar (comprobado)

| Qué | Dónde | Cuidado |
|---|---|---|
| Calculadora de Tiempos: extras, categorías y reglas administrables (trabajo de otro desarrollador) | Rama `feat/tiempos-datos-administrables`, sin fusionar a `dev` | 29 archivos. Trae una migración numerada `64`, número que ya usa otra: revisar antes de integrar |
| `staging` sin pasar a `main` | Ver el traspaso | Producción no tiene nada posterior al 2026-11-18 |

## 2. Fallos y limitaciones abiertos

| Asunto | Estado | Detalle |
|---|---|---|
| Los reportes de actividad cargan todos los vales y filtran en memoria | Comprobado | Se pondrán lentos al crecer. Falta filtrar por fecha en SQL; medir primero (nota #216) |
| La suscripción push no se renueva sola si el navegador la cambia | Comprobado: no se maneja `pushsubscriptionchange` | El usuario debe abrir el portal o volver a activar |
| Parámetro `soloCerrados` y ramas de «rendimiento» sin uso | Comprobado el parámetro | Limpieza pendiente en la barra de período y en los servicios de reportes |
| Asignar a la vez en dos talleres de un mismo vale responde «se está procesando» | Documentado | Es seguro, solo molesto. [Detalle](<../modulos/vales de arte/documentacion/asignacion_concurrente.md>) |
| Cifras de un período cerrado pueden cambiar (reportes 5 y 6) | Según notas | Falta decidir si deben quedar fijas (nota #372) |
| «Mostrar personal con 0 vales» usa la pertenencia histórica o actual de forma discutible | Según notas | Notas #380 y #386 |
| Marcar «visto» sin cobertura de supervisor responde 200 y no hace nada | Según notas | Nota #165 |
| Un encargado sin taller no ve sus propios vales en «Trabajo realizado» | Según notas | Nota #163 |
| Las propuestas fusionadas antiguas quedan huérfanas en Storage y la retención no las borra | Según notas | Nota #136 |
| La sugerencia de cotización al registrar una venta ofrece montos de dinero | Según notas | Falta una regla de mínimo de dígitos (nota #340) |
| La sección 3 de `flujo_vale_de_arte.md` menciona permisos que ya no existen | Según notas | El código usa `vales.crear` (nota #327) |
| No hay pantalla para editar monedas por país en Vales; Belice sin moneda | Según notas | Nota #228 |

### Anotado el 2026-12-05 y 2026-12-07

- Un aviso de un vale ya eliminado, pulsado en la campana, no hace nada ni lo explica.
- El cartel emergente en vivo no abre el vale (la campana y el push sí).
- Las pruebas de notificaciones pasan archivo por archivo, pero con `node --test scripts/notificaciones/` en Node 24 fallan 9.
- Reportes 1 a 4: los términos y gráficas nuevos no se han probado en el portal con datos reales, sobre todo los PDF. Verificar que ya estén en `staging`.
- Selector de varias tiendas, asesores con supervisión especial y moneda por país: se entregaron sin constancia de prueba en navegador. Belice quedó sin moneda.

## 3. Falta probar en condiciones reales (según notas)

- **Notificaciones:** dispositivo real en staging, iPhone y iPad, ahorro de batería y suspensión del hosting.
- **Reportes de gerencia 5 y 6:** descargar los PDF en staging; revisarlos en celular.
- **Reportes 1 a 4:** flujo «Generar», errores y PDF en navegador con datos reales.
- **Generador de Prompts:** casi todo el comportamiento en navegador y la marca de agua ([lista](<../modulos/generador de prompts/README.md>)).
- **Viáticos:** una solicitud completa de punta a punta, autorizada por alguien con `viaticos.autorizar`, y la cámara de un celular real.
- **Incidencias:** cámara real en un teléfono.
- **Registro de ventas:** recorrido completo en escritorio y celular.
- **Refresco de staging y marca de entorno:** su documentación aún marca pendiente la prueba en los servidores reales.

## 4. Configuración que depende del negocio (según notas)

- Viáticos en producción: valores de comida, motivos, licencias, placas, reemplazar los tramos de prueba y países por persona.
- Calculadora de Tiempos: confirmar con producción las 3 diferencias de la tabla impresa.
- Reportes: decidir si con `vales.gestionar_taller` y `vales.supervisar` a la vez se unen los alcances (hoy) o manda el supervisor.
- Reportes de asesores: decidir si solo cuentan quienes están en `asesores` (hoy cuenta quien creó el vale).

## 5. Pensado pero no construido

| Qué | Estado |
|---|---|
| Módulo **Premia** | Solo análisis, sin código: [analisis_modulo_premia.md](../modulos/premia/analisis_modulo_premia.md) |
| Excel de los reportes 5 y 6 | Aplazado |
| Incidencias fuera de la primera versión | Tablero del técnico, reemplazo de equipo y cotizaciones, panel de gerencia, Centroamérica |
| Compresión de PDF de propuestas | Abandonada: el cuello de botella era la subida (nota #71) |

## Cómo agregar a esta lista

Una fila con el asunto, si está comprobado y dónde mirar. Al cerrarlo, bórralo de aquí y, si enseña algo, pásalo a [problemas-conocidos.md](problemas-conocidos.md). Los asuntos de seguridad no van aquí: el repositorio es público.
