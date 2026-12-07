# Incidencias — plan: personal inicial, equipos y supervisores (aprobado; implementado 2026-12-03)

Fuente: `Asignaciones Incidencias.xlsx` (carpeta `.agents/modulos/incidencias/`, no se versiona) y la lista real de usuarios de producción (Administración, vista de solo lectura, 100 usuarios: 97 activos, 3 inactivos).

## 1. Objetivo
Dejar el módulo funcionando con las personas reales:
- **Supervisores** (y encargados/gerencia de la lista): ven el módulo, reciben incidencias, las asignan a cualquier técnico o a sí mismos, verifican y las pasan a otros.
- **Técnicos**: ven el buzón de lo que les toca, se asignan incidencias a sí mismos y las trabajan.
- **Asesores, diseñadores, asistentes de fábrica y demás**: solo reportan y, si quieren, **se las pasan a SUS supervisores** (no a toda la empresa).
- Primero en **staging**, con una migración; producción después de validar.

## 2. Qué dice el Excel (cómo lo leí)
Cuatro columnas; los grupos de la columna B se leen **alineados por fila** con el supervisor de la columna A (confirmar en §9):

| Supervisor | Equipo que supervisa |
|---|---|
| Pablo Orellana | Asesores Trofex |
| Carlos Cornejo | Asesores Comercialización |
| Milvia Esquivel | Asesores Sala de Ventas |
| Jesus Ramirez | Diseñadores Central |
| Josue Gomez | Diseñadores 3D |
| (fila sin supervisor) | Técnicos UV/3D |
| Leticia Tzún | Diseñadores Protextil |
| Jaquielin Fuentes, Alex Chocoj, Alex Tzún | (filas sin equipo) |
| Misael Virula, Melfin Palma | Asistentes fábrica |
| Carla Gonzalez | Asesores San Salvador, San Miguel, Santa Ana; Diseñadores El Salvador |
| Brian Medina | Asesores San Pedro Sula; Diseñadores San Pedro Sula |
| Velky Cuevas | Asesores Tegucigalpa, Comayagua; Diseñadores Teg. y Com. |
| Stefany Luna | Asesores Managua, León; Diseñadores Nicaragua |
| Victor Tobar | Asesores Costa Rica; Diseñadores Costa Rica |
| Juan Carlos Paniagua | Asesores Costa Rica; Diseñadores Costa Rica (repetido) |
| Benjamin Per | Asesores Premia Z13; Encargada producción Premia Z13 |
| Osmar Hernandez | (sin equipo) |

Técnicos (columna D) y especialidad (columna C, también por fila): Miguel Pirir (Eléctrico), Maynor Cuyuche (Sistemas), Josue Gomez (UV/3D), Josué Barrios (Portal Eventos), Andres Ixcajoc (—), Lester Hernandez (IT), Sebastian Bracamonte (General), Steve Recinos, Rafael Alvarez y Javier Olgadez (—).

## 3. Cruce con producción
**Ya existen** (se usan tal cual, sin tocarles nada más que lo que dice este plan): 13 de los 19 supervisores — Pablo Orellana, Carlos Cornejo, Milvia Esquivel, Jesus Ramirez (Encargado Diseño), Josue Gomez (Encargado 3D), Leticia Tzún (Encargada Protextil), Carla Gonzáles, Brian Medina, Velky Cuevas, Stefany Luna, Victor Tobar (`regional.ca@`, la de `costarica1@` está inactiva), Juan Carlos Paniagua, Benjamin Per — y 3 de los 10 técnicos: Josue Gomez, Sebastian Bracamonte (rol Gerente) y Steve Recinos (rol Gerente).

**Faltan 13 usuarios** (correo propuesto: inicial + apellido, sin tildes, `@grupopremia.com`; se pueden corregir antes de aplicar):

| Persona | Rol | Correo propuesto | Especialidad |
|---|---|---|---|
| Jaquielin Fuentes | Supervisor de Ventas | jfuentes@ | — |
| Alex Chocoj | Supervisor de Ventas | achocoj@ | — |
| Alex Tzún | Supervisor de Ventas | atzun@ | — |
| Misael Virula | Supervisor de Ventas | mvirula@ | — |
| Melfin Palma | Supervisor de Ventas | mpalma@ | — |
| Osmar Hernandez | Supervisor de Ventas | ohernandez@ | — |
| Miguel Pirir | Técnico (rol nuevo) | mpirir@ | Electricidad |
| Maynor Cuyuche | Técnico | mcuyuche@ | Informática |
| Josué Barrios | Técnico | jbarrios@ | Portal y eventos (nueva) |
| Andres Ixcajoc | Técnico | aixcajoc@ | sin especialidad |
| Lester Hernandez | Técnico | lhernandez@ | Informática |
| Rafael Alvarez | Técnico | ralvarez@ | sin especialidad |
| Javier Olgadez | Técnico | jolgadez@ | sin especialidad |

Los técnicos que ya existen: Josue Gomez → UV/3D (nueva); Sebastian Bracamonte → sin especialidad («General»); Steve Recinos → sin especialidad.
«Sin especialidad» = puede atender de todo.

## 4. Decisiones del dueño (2026-12-02)
- Los asesores **eligen entre SUS supervisores** al pasar la incidencia (no llega sola).
- Solo **Guatemala** habilitada; los demás países se crean pero siguen apagados.
- Se trae la lista real de producción (hecho) y se prepara **una migración** que se prueba en **staging**.
- Correos nuevos: inicial + apellido.
- Rol nuevo **«Técnico»**; los supervisores nuevos usan **Supervisor de Ventas**.
- **Equipos con pantalla** para quienes no son asesores.
- Especialidades: Eléctrico→Electricidad; Sistemas e IT→Informática; **UV/3D es especialidad nueva** (no se mezcla con Equipo de impresión); «Portal y eventos» nueva; General = sin especialidad.

## 5. Diseño

### 5.1 Equipos (supervisión de quien reporta)
Tablas nuevas, aditivas:
- `incidencia_equipos(id, nombre UNIQUE, activo, orden)`
- `incidencia_equipo_miembros(equipo_id, usuario_id)` (una persona puede estar en varios equipos)
- `incidencia_equipo_supervisores(equipo_id, usuario_id)`

**Quién ve a quién al pasar una incidencia:**
1. Quien tiene el permiso de asignar, verificar o atender (`resolver`): ve los destinos de hoy (roles destino y técnicos de la tienda). Sin cambios.
2. Quien **solo reporta o comenta** (no asigna ni atiende): ve **solamente los supervisores de sus equipos**. El servidor lo exige (un pase a otra persona se rechaza con 400), no solo la pantalla.
3. Si no pertenece a ningún equipo: se usa lo que ya existe — `asesor_supervisores` y luego `supervisor_tiendas` de su tienda — y, si tampoco hay, los verificadores de la tienda o del país. Así el flujo nunca queda sin salida, y Configuración avisa «N personas no tienen supervisor».

Pantalla **Configuración › Equipos** (permiso `incidencias.configurar`): lista de equipos, crear/renombrar/apagar, agregar y quitar miembros (buscador por nombre; se pueden agregar todos los asesores de una tienda), agregar y quitar supervisores, y la alerta de personas sin supervisor. Todo queda en el historial de cambios del módulo. **Se diseña primero un mockup en Figma para tu aprobación** (regla del proyecto).

### 5.2 Roles y permisos
- **Rol nuevo «Técnico»**: ver, reportar y resolver.
- **Supervisor de Ventas**: ver, reportar, resolver, verificar y asignar (probablemente ya los tiene; la migración solo agrega los que falten).
- **Encargado de taller de Diseño, de Diseño 3D y de Protextil, y Gerente** (están en la lista de supervisores del Excel): ver, reportar, resolver, verificar y asignar, como los demás supervisores. El rol Gerente puede tener varias cuentas: todas reciben estos permisos.
- Resto de roles (Asesor, Diseñador, Asistente, Diseño Local): **sin acceso por ahora** (cambio del dueño, 2026-12-07); cuando lo tengan, solo ver y reportar.
- **Efecto a revisar:** los permisos son por rol. **Emilio Morales** y **Ashly Hernández** son Supervisor de Ventas pero no están en el Excel: tendrán los mismos permisos que sus compañeros. Si no deben, hay que decidirlo (§9).

### 5.3 Técnicos y especialidades
- Especialidades nuevas: **UV/3D** y **Portal y eventos**; categorías nuevas que las usan (para que un reporte llegue al técnico correcto).
- `incidencia_tecnicos` para los 10 técnicos (activos, `todas_las_tiendas = 1`; hoy solo Guatemala está habilitada) y sus especialidades según la tabla del §3.

### 5.4 Verificadores
Hoy 17 tiendas no tienen verificador. Propuesta original (reemplazada el 2026-12-04: la verificación sale automáticamente de los equipos, sin copiar filas): los supervisores de cada equipo de asesores quedan como **verificadores de las tiendas de ese equipo** (Trofex → Pablo Orellana; Comercialización → Carlos Cornejo; Sala de Ventas → Milvia Esquivel; Premia → Benjamin Per) y los de otros países como verificadores de su **país**. Sin esto, quien tiene «asignar» no puede pasar incidencias en tiendas ajenas ni cerrar.

## 6. Migraciones (aditivas, idempotentes; números 67 y 68, tras integrar dev)
- **incidencias_equipos.sql** — esquema: las 3 tablas de equipos, rol «Técnico» y sus permisos, permisos que falten a los roles del §5.2, especialidades y categorías nuevas.
- **incidencias_personal_inicial.sql** — datos: los 13 usuarios, sus filas de `supervisores`, técnicos con especialidades, equipos con miembros y supervisores. Las personas existentes se buscan por **correo** (no por nombre ni id) y, si una no aparece, se omite sin error.
- **Contraseñas:** la migración **no** lleva contraseñas. Los 13 usuarios nacen con una clave inutilizable; el administrador asigna la clave real desde Administración › Usuarios › Editar (hoy no existe restablecimiento automático). Nadie puede entrar antes de eso.
- Reversa documentada en el encabezado de cada script. Los scripts viejos no se tocan.

## 7. Pruebas
- Migraciones: aplicar sobre una base con los datos de producción (respaldo `users_prod` de octubre más los cambios de la lista actual) y verificar: 13 usuarios, 10 técnicos, equipos, verificadores, cero cambios en lo demás; repetirlas no cambia nada; `ci:migraciones` A y B; MySQL y MariaDB 11.8.
- Flujo y configuración: un asesor ve solo a sus supervisores; un diseñador lo mismo; pasar a otro se rechaza; sin equipo funciona el respaldo; supervisor ve lo de siempre; Equipos crea/edita con permisos.
- Caja negra por HTTP ampliada con estos casos y con permisos por rol.
- Recorrido en navegador en escritorio y celular (390 px) de Equipos y de «Pasar a…» como asesor.

## 8. Despliegue
1. Rama `feat/incidencias-personal-y-equipos` (desde `dev`), commits por tema, sin atribución.
2. PR a `dev`, luego `dev` → `staging` (merge commit). La migración corre sola al arrancar `staging`.
3. En staging: asignar claves a los 13 usuarios, probar con cuentas reales de cada tipo (asesor, diseñador, supervisor, técnico, gerencia).
4. **Producción: solo cuando lo autorices.** Llegará con el siguiente paso a `main`; la misma migración creará los 13 usuarios sin clave. Antes se refresca staging desde producción (lo haces tú desde tu PC) para probar sobre datos recientes.

## 9. Respuestas del dueño (2026-12-02) — resueltas
- **Supervisores sin equipo** (Jaquielin Fuentes, Alex Chocoj, Alex Tzún, Osmar Hernandez): quedan como supervisores con permisos completos (reciben, resuelven, reasignan a técnicos y verifican), pero sin equipo: nadie los ve como destino de «Pasar a…» hasta que se les asigne uno en Configuración › Equipos.
- **Josue Gomez** supervisa «Técnicos UV/3D» y «Diseñadores 3D».
- **Victor Tobar (`regional.ca@`) y Juan Carlos Paniagua**: ambos supervisan **todos los equipos de Centroamérica** (El Salvador, Honduras, Nicaragua, Costa Rica); desde Configuración › Equipos se puede cambiar qué equipos supervisa cada uno en cualquier momento.
- Especialidad en blanco → **General** (sin especialidad, atiende de todo), editable luego.
- **Emilio Morales y Ashly Hernández**: se dejan con los permisos de Supervisor de Ventas.
- **Diseñadores**: se ubican por prefijo de correo; la lista se revisa antes de aplicar.
- **Verificadores**: los supervisores de cada equipo verifican la resolución de las tiendas de su equipo (pueden resolver y reasignar a otros técnicos).
- Sebastian y Steve: Gerente y técnicos a la vez (sin objeción).

## 9b. Pendiente de confirmar originalmente (historial)
1. **Lectura por filas del Excel** (§2): ¿cada supervisor de la columna A supervisa los equipos de su misma fila? Dudas: **Jaquielin Fuentes, Alex Chocoj y Alex Tzún** y **Osmar Hernandez** aparecen sin equipo — ¿qué supervisan?; «Técnicos UV/3D» no tiene supervisor — ¿Josue Gomez?; **Costa Rica** aparece con Victor Tobar y con Juan Carlos Paniagua — ¿ambos supervisan el mismo equipo?
2. **Especialidades en blanco** (Andres Ixcajoc, Steve Recinos, Rafael Alvarez, Javier Olgadez): ¿«General» (atienden de todo)?
3. **Emilio Morales y Ashly Hernández** (Supervisor de Ventas, no están en el Excel): ¿los dejo con los permisos de supervisor o se excluyen?
4. **Miembros de los equipos de diseño** (Diseñadores Central/3D/Protextil/El Salvador/etc.): no tienen tienda; propongo ubicarlos por el prefijo de su correo (`disenopremiagt*`, `3d*`, `protextil*`, `disenosalvador*`, …). Te dejaré la lista resultante para que la revises antes de aplicar.
5. **Verificadores** (§5.4): ¿los supervisores del equipo son también quienes cierran las incidencias de esas tiendas?
6. Sebastian Bracamonte y Steve Recinos son **Gerente** y a la vez técnicos: ¿correcto?

## 10. Fases
1. Mockup en Figma de Configuración › Equipos y de «Pasar a…» para quien solo reporta (aprobación; sin código antes).
2. Migración 67 (esquema, rol y permisos) y servidor: equipos, destinos limitados, respaldo sin equipo, rutas y auditoría.
3. Migración 68 (datos) con la lista de revisión previa.
4. Pantalla Equipos.
5. Pruebas (flujo, configuración, caja negra, migraciones en MySQL y MariaDB) y recorrido escritorio y celular.
6. Documentación, commits por tema, PR a `dev` y luego a `staging`.

## 11. Riesgos
- Permisos por rol alcanzan a personas que no están en el Excel (§5.2 y §9.3).
- Un correo mal inventado crearía un usuario que no corresponde: por eso se revisan en un solo lugar antes de aplicar.
- Una persona sin equipo ni supervisor seguiría el respaldo (verificadores) y no quedaría sin salida; la alerta de Configuración la hace visible.
- Los 13 usuarios nacen sin clave utilizable hasta que el administrador la asigne.

## Anexo · equipos que siembra la migración (para revisar)

| Equipo | Supervisan | Miembros |
|---|---|---|
| Asesores Trofex | supervisor@trofex.com | sanmarcos@trofex.com, zona3@trofex.com, villanueva@trofex.com, mazate@trofex.com, xela@trofex.com, huehue@trofex.com, chiquimula@trofex.com, coban@trofex.com, escuintla@trofex.com, sanjuan@trofex.com, peten@trofex.com, ptobarrios@trofex.com, jutiapa@trofex.com |
| Asesores Comercialización | ventas1@grupopremia.com | ventas2@grupopremia.com, ventas9@grupopremia.com, ventas3@grupopremia.com, ventas4@grupopremia.com, ventas5@grupopremia.com, ventas6@grupopremia.com |
| Asesores Sala de Ventas | gerentesala@grupopremia.com | vtsala1@grupopremia.com, vtsala3@grupopremia.com, vtsala4@grupopremia.com, serviciovip2@grupopremia.com, ventas@grupopremia.com, compu15@grupopremia.com, tmk2@grupopremia.com |
| Asesores Premia Z13 | gerentezona13@grupopremia.com | ventas13@grupopremia.com, ventasgt1@grupopremia.com, tmkpremia1@grupopremia.com, tmkpremia3@grupopremia.com, tmkpremia13@grupopremia.com, ventas.premia13@grupopremia.com |
| Producción Premia Z13 | gerentezona13@grupopremia.com | produccionz13@grupopremia.com |
| Diseñadores Premia Z13 | gerentezona13@grupopremia.com | disenopremiagt2@grupopremia.com |
| Diseñadores Central | diseno@grupopremia.com | disenopremiagt@grupopremia.com, disenopremiagt3@grupopremia.com, disenogt@grupopremia.com, compu2@grupopremia.com, compu11@grupopremia.com, compu111@grupopremia.com, compu13@grupopremia.com, compu14@grupopremia.com, disenador1@grupopremia.com, laser@grupopremia.com |
| Diseñadores 3D | 3d@grupopremia.com | 3d1@grupopremia.com, 3d2@grupopremia.com, 3d3@grupopremia.com, 3d4@grupopremia.com |
| Técnicos UV/3D | 3d@grupopremia.com | — (por completar en Configuración › Equipos) |
| Diseñadores Protextil | produccionpk@grupopremia.com | protextil1@grupopremia.com, protextil2@grupopremia.com |
| Asistentes de fábrica | mvirula@grupopremia.com, mpalma@grupopremia.com | — (por completar en Configuración › Equipos) |
| Asesores El Salvador | ventassv3@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | sanmiguel@grupopremia.com, premiateleventassv@grupopremia.com, ventassv1@grupopremia.com, mercadeosv@grupopremia.com, ventassv@grupopremia.com, santaana@grupopremia.com, tkmsv@grupopremia.com, escalon@grupopremia.com |
| Diseñadores El Salvador | ventassv3@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | disenosalvador1@grupopremia.com, disenosalvador2@grupopremia.com, disenolocal.ecl@grupopremia.com |
| Asesores San Pedro Sula | honduras@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | ventasps2@grupopremia.com, cobrossps@grupopremia.com |
| Diseñadores San Pedro Sula | honduras@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | disenosps@grupopremia.com |
| Asesores Tegucigalpa y Comayagua | tegus@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | ventasps@grupopremia.com, comertegus@grupopremia.com, cobrostg@grupopremia.com, comayagua@grupopremia.com |
| Diseñadores Tegucigalpa y Comayagua | tegus@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | disenotegus3@grupopremia.com |
| Asesores Nicaragua | gerencianic@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | leon@grupopremia.com, mercadeonic2@grupopremia.com, ventasnic2@grupopremia.com |
| Diseñadores Nicaragua | gerencianic@grupopremia.com, regional.ca@grupopremia.com, regional@grupopremia.com | disenonic@grupopremia.com |
| Asesores Costa Rica | regional.ca@grupopremia.com, regional@grupopremia.com | ventas3cr@grupopremia.com, ventas1cr@grupopremia.com, ventas2cr@grupopremia.com |
| Diseñadores Costa Rica | regional.ca@grupopremia.com, regional@grupopremia.com | disenocr@grupopremia.com |

## Cambios del 2026-12-04 (todo configurable)

El dueño decidió: los técnicos UV/3D y los asistentes de fábrica se agregan después desde el módulo; Jonnathan Aquino va en un equipo propio, «Diseñadores Premia Z13»; los dos correos mal escritos se corrigen y Administración solo acepta dominios de una lista editable; la verificación sale automáticamente de los equipos; los equipos se pueden eliminar y ordenar; cada especialidad se gestiona desde Catálogos; quien atiende y está en un equipo ve primero a sus supervisores; el rol «Técnico» puede reportar. Cambiar el rol de un usuario existente no entra.

La lista de equipos de arriba usa los correos de **producción**; `database/users.sql` (desarrollo) está atrasado y no tiene varios de ellos, que la migración omite sin error.
