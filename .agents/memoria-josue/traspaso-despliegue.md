# Traspaso y despliegue a producción

Lo que Josué deja anotado para quien se haga cargo del despliegue. Estado al **2026-12-05**, comparando `origin/main` con `origin/staging`. Antes de usarlo, comprueba que las ramas sigan así.

El paso a paso oficial está en [`reglas_despliegue.md`](../reglas/reglas_despliegue.md). Este documento solo añade lo pendiente y lo que cambia por el traspaso. Aquí no hay ningún valor secreto, solo nombres y de dónde se obtienen.

> Confirmado por Josué el 2026-12-05: se sigue usando el mismo Hostinger, la misma base de datos de Hostinger y el mismo Supabase.

> ## ⚠️ `npm run staging:refrescar` BORRA la base de destino
>
> Elimina **todas las tablas y vistas** de `DESTINO_*` y las reemplaza por una copia de `ORIGEN_*`.
> `ORIGEN` es **producción** (solo se lee). `DESTINO` es **staging** (se borra). **Nunca los intercambies.**
>
> - Antes, corre `npm run staging:probar-conexion` (solo lectura) y revisa a qué base apunta cada uno.
> - Al pedir confirmación, lee el nombre de la base antes de teclearlo.
> - El script rechaza un destino con «prod» en el nombre y exige la marca de staging, pero no confíes solo en eso: las bases de Hostinger pueden no llevar «prod» en el nombre.
> - Todo dato que solo exista en staging se pierde.
> - Un agente de IA **nunca** ejecuta este comando.

## 1. Estado actual

| Rama | Situación |
|---|---|
| `main` (producción) | Último cambio: 2026-11-18. Migraciones hasta `48` |
| `staging` | 453 commits por delante de `main`. Último cambio: 2026-12-04 |
| `dev` | Sin commits por delante de `staging` |

El próximo PR de `staging` a `main` es grande:

- **31 migraciones pendientes**: de Proyectos (`33` a `43`) y de la `49` a la `67`. Hay dos con el número `65`; no importa. Se aplican solas al arrancar.
- **Una variable obligatoria nueva**: `SUPABASE_STORAGE_BUCKET_PANTALLAS`.
- **Tres variables opcionales nuevas**: las `VAPID_*` de los avisos push.

Para ver la lista al día:

```bash
git fetch origin
git diff --diff-filter=A --name-only origin/main origin/staging -- database/migrations
git diff origin/main origin/staging -- src/config/env.js
```

## 2. Traspaso del repositorio y del hosting

- [ ] Aceptar la transferencia del repositorio desde el correo de GitHub (vence en un día).
- [ ] En el panel de Hostinger, revisar en las dos aplicaciones (staging y producción) qué repositorio, rama y cuenta de GitHub están conectados, y reconectarlos con la cuenta nueva.
- [ ] Confirmar que un merge a `staging` sigue desplegando solo.
- [ ] La llave de despliegue «Hostinger Grupo Premia» (Settings > Deploy keys) no registraba ningún uso. Borrarla solo después de confirmar que Hostinger no la usa.
- [ ] Comprobar en Settings > Rules > Rulesets que `dev_ruleset`, `staging_ruleset` y `main_ruleset` sigan activos. El rol de administrador del repositorio (quien sea dueño) puede fusionar un PR sin cumplir las reglas, también sin la aprobación de `main`. Es un bypass: úsalo con cuidado y con el CI en verde.
- [ ] Recibir los accesos por un canal seguro (nunca por git): Hostinger, bases de datos, Supabase, dominio y Figma.
- [ ] Cambiar contraseñas y claves que tenía Josué, y las de las cuentas de prueba o de ejemplo en cualquier entorno donde se usen.

## 3. Variables de entorno

Se cargan en el panel de Hostinger, una copia por entorno. La lista y las validaciones mandan desde `src/config/env.js`.

### Falta configurar para este despliegue

| Variable | Obligatoria | De dónde sale |
|---|---|---|
| `SUPABASE_STORAGE_BUCKET_PANTALLAS` | Sí. Sin ella el servidor no arranca | Crear en Supabase > Storage un bucket **público**, distinto para staging y producción. El valor es su nombre |
| `VAPID_PUBLIC_KEY` | No (van las tres juntas) | Generar con `npx web-push generate-vapid-keys`, un par por entorno |
| `VAPID_PRIVATE_KEY` | No | El mismo comando. Es secreta |
| `VAPID_SUBJECT` | No | Un contacto real: `mailto:...` o `https://...` |

Staging puede tenerlas ya; compruébalo en el panel. Si un entorno ya tiene claves `VAPID`, no las cambies sin motivo: los dispositivos dejan de recibir avisos hasta volver a abrir el portal.

### Ya deberían existir (comprobarlas)

| Variable | De dónde sale si hay que reponerla |
|---|---|
| `NODE_ENV` | `production` o `staging`, según la aplicación |
| `PORT` | Configuración de la aplicación en Hostinger |
| `JWT_SECRET` | Generar uno aleatorio por entorno (mínimo 32 caracteres): `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ACCESS_TOKEN_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN` | Decisión propia; número más `s`, `m`, `h` o `d`. Copiar el valor actual del panel |
| `SOCKET_CORS_ORIGIN` | Dominio exacto del entorno, con `https` y sin barra final |
| `TRUST_PROXY` | En Hostinger normalmente `1` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | hPanel > Bases de datos |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Panel del proyecto en Supabase, ajustes de API |
| `SUPABASE_STORAGE_BUCKET_VALES` | Nombre del bucket en Supabase > Storage |
| `SUPABASE_STORAGE_BUCKET_VALES_BORRADORES` | Igual |
| `SUPABASE_STORAGE_BUCKET_VIATICOS` | Igual |
| `SUPABASE_STORAGE_BUCKET_VIATICOS_RECIBOS` | Igual (es obligatoria aunque la lista de `reglas_despliegue.md` la omite) |
| `SUPABASE_STORAGE_BUCKET_INCIDENCIAS` | Igual |

Los buckets deben ser **distintos** entre staging y producción.

Para el refresco de staging y el respaldo, en el PC de quien los ejecute: copiar `scripts/staging/refresco.env.example` a `scripts/staging/.env.refresco` y completar las claves `ORIGEN_*` (producción) y `DESTINO_*` (staging) con los datos de hPanel. También hay que autorizar la IP del PC en hPanel > MySQL remoto.

## 4. Antes del PR a `main`

- [ ] **Probar en staging**, en especial los reportes de gerencia 5 y 6: entrar como Gerente, generarlos y descargar los dos PDF. Solo se habían probado en local. Detalle en `odd/tasks/vales-reportes-gerencia-handoff.md` si se subió al repositorio.
- [ ] **Respaldar producción**: `npm run main:backup -- --salida <carpeta fuera del repositorio>`. No incluye los archivos de Storage.
- [ ] Crear el bucket de Pantallas y cargar las variables **antes** del merge.
- [ ] Confirmar que producción **no** tiene la marca de entorno: `SELECT valor FROM parametros_sistema WHERE clave = 'entorno';` debe devolver cero filas.
- [ ] Revisar los días de retención de archivos (Admin > Horarios y feriados). La purga es irreversible.
- [ ] Activar el modo mantenimiento.

Después: PR `staging` a `main`, CI `verificar` en verde, aprobación (o el bypass de administrador si no hay quién apruebe) y **«Create a merge commit»**.

## 5. Después del despliegue

- [ ] En el log: marca de entorno correcta, migraciones aplicadas y servidor corriendo. Si usaste `VAPID`, también `[Push] Avisos del sistema activados`.
- [ ] Verificar `SELECT nombre, aplicada_en FROM schema_migrations ORDER BY nombre;`
- [ ] **Asignar permisos** en Administración > Roles. Los módulos nuevos no aparecen hasta hacerlo:
  - Proyectos: tabla por rol en [`activacion.md`](../modulos/proyectos/documentacion/activacion.md) y revisión de su Centro de configuración.
  - Calculadora de Tiempos: `tiempos.ver` y `tiempos.administrar`; revisar la [carga inicial](<../modulos/calculadora de tiempos/documentacion/carga_inicial.md>) con producción.
  - Pantallas: `pantallas.ver`, `pantallas.editar` y `pantallas.administrar`; luego asignar pantallas a cada persona.
  - Reportes de gerencia: la migración `66` ya se los da al rol Gerente.
- [ ] Revisar los pendientes de Viáticos e Incidencias anotados el 2026-11-18 (catálogos, países por persona y permisos). No consta si ya se hicieron.
- [ ] Generador de Prompts: la imagen de la plantilla base se sube por entorno. Ver su [`README.md`](<../modulos/generador de prompts/README.md>).
- [ ] Apagar el modo mantenimiento. Los usuarios deben volver a iniciar sesión para ver permisos nuevos.
