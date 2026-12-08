-- tickets_it_nucleo.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Qué agrega (módulo «Tickets IT»):
--   1. Configuración editable desde el módulo: sedes (con las tiendas que caen en cada una) y sus áreas, categorías,
--      plazos por prioridad, listas (motivos de espera, motivos de visita no hecha, causas y respuestas rápidas),
--      equipo IT y sus ausencias.
--   2. Núcleo: `tickets`, su historial inmutable (`ticket_eventos`), archivos (`ticket_archivos`, solo la URL del
--      Storage), visitas, personas afectadas («A mí también»), avisos generales y datos de contacto recordados.
--   3. Permisos `tickets.*`: todos los roles ven y reportan; Técnico atiende; Gerente aprueba compras y ve el reporte;
--      Administrador recibe todos. Atender, además, exige estar en el equipo IT.
--   4. Semillas editables. Las personas se buscan por correo y las tiendas por su código: lo que no exista se salta.
--   Los parámetros (días para el cierre automático, para reabrir…) viven en `parametros_sistema` con el prefijo
--   `tickets.` y, si falta la fila, manda el valor por defecto del código.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada ni duplica filas):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Reversa (solo si hace falta deshacerlo; borra los datos cargados):
--   DELETE rp FROM `rol_permisos` rp JOIN `permisos` p ON p.`id` = rp.`permiso_id` WHERE p.`modulo` = 'tickets';
--   DELETE FROM `permisos` WHERE `modulo` = 'tickets';
--   DELETE FROM `parametros_sistema` WHERE `clave` LIKE 'tickets.%';
--   DROP TABLE IF EXISTS `ticket_avisos`, `ticket_perfiles`, `ticket_afectados`, `ticket_visitas`, `ticket_archivos`,
--     `ticket_eventos`, `tickets`, `ticket_correlativos`, `ticket_ausencias`, `ticket_tecnicos`, `ticket_listas`,
--     `ticket_categorias`, `ticket_prioridades`, `ticket_areas`, `ticket_sede_tiendas`, `ticket_sedes`;

SET NAMES utf8mb4;

-- 1. Configuración

CREATE TABLE IF NOT EXISTS `ticket_sedes` (
  `id`       INT AUTO_INCREMENT PRIMARY KEY,
  `nombre`   VARCHAR(80) NOT NULL UNIQUE,
  `atencion` ENUM('presencial','remota') NOT NULL DEFAULT 'presencial',
  `activo`   TINYINT(1) NOT NULL DEFAULT 1,
  `orden`    INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Una sede puede agrupar varias tiendas (un edificio); sirve para elegir sola la sede de quien reporta.
CREATE TABLE IF NOT EXISTS `ticket_sede_tiendas` (
  `tienda_id` INT NOT NULL PRIMARY KEY,
  `sede_id`   INT NOT NULL,
  FOREIGN KEY (`tienda_id`) REFERENCES `tiendas` (`id`)      ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`sede_id`)   REFERENCES `ticket_sedes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_areas` (
  `id`      INT AUTO_INCREMENT PRIMARY KEY,
  `sede_id` INT NOT NULL,
  `nombre`  VARCHAR(80) NOT NULL,
  `activo`  TINYINT(1) NOT NULL DEFAULT 1,
  `orden`   INT NOT NULL DEFAULT 0,
  UNIQUE KEY `uq_ticket_area` (`sede_id`, `nombre`),
  FOREIGN KEY (`sede_id`) REFERENCES `ticket_sedes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Plazos en minutos hábiles: para tomar el ticket y para resolverlo.
CREATE TABLE IF NOT EXISTS `ticket_prioridades` (
  `codigo`           ENUM('urgente','alta','media','baja') NOT NULL PRIMARY KEY,
  `nombre`           VARCHAR(40) NOT NULL,
  `minutos_tomar`    INT NOT NULL,
  `minutos_resolver` INT NOT NULL,
  `orden`            INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Una falla toma su plazo de la prioridad (según cuánto afecta). Una solicitud trae prioridad y plazo propios;
-- `plazo_cantidad` NULL = sin plazo.
CREATE TABLE IF NOT EXISTS `ticket_categorias` (
  `id`                  INT AUTO_INCREMENT PRIMARY KEY,
  `nombre`              VARCHAR(80) NOT NULL UNIQUE,
  `tipo`                ENUM('falla','solicitud') NOT NULL DEFAULT 'falla',
  `prioridad`           ENUM('urgente','alta','media','baja') DEFAULT NULL,
  `plazo_cantidad`      INT DEFAULT NULL,
  `plazo_unidad`        ENUM('horas','dias') DEFAULT NULL,
  `requiere_aprobacion` TINYINT(1) NOT NULL DEFAULT 0,
  `activo`              TINYINT(1) NOT NULL DEFAULT 1,
  `orden`               INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_listas` (
  `id`     INT AUTO_INCREMENT PRIMARY KEY,
  `lista`  ENUM('motivo_espera','motivo_sin_visita','causa','respuesta_rapida') NOT NULL,
  `texto`  VARCHAR(160) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `orden`  INT NOT NULL DEFAULT 0,
  UNIQUE KEY `uq_ticket_lista` (`lista`, `texto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Equipo IT: usuarios que ya existen en Administración. `coordina` = asigna, reasigna, anula y configura.
CREATE TABLE IF NOT EXISTS `ticket_tecnicos` (
  `usuario_id`    INT NOT NULL PRIMARY KEY,
  `coordina`      TINYINT(1) NOT NULL DEFAULT 0,
  `avisar_nuevos` TINYINT(1) NOT NULL DEFAULT 1,
  `activo`        TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_ausencias` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `usuario_id` INT NOT NULL,
  `desde`      DATE NOT NULL,
  `hasta`      DATE NOT NULL,
  INDEX `idx_ticket_ausencias_usuario` (`usuario_id`, `hasta`),
  FOREIGN KEY (`usuario_id`) REFERENCES `ticket_tecnicos` (`usuario_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Núcleo

-- Un contador por año para el correlativo IT-2026-0001.
CREATE TABLE IF NOT EXISTS `ticket_correlativos` (
  `anio`   SMALLINT NOT NULL PRIMARY KEY,
  `ultimo` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- `solicitante_id` NULL = persona sin cuenta, a nombre de quien IT creó el ticket (`solicitante_nombre`).
-- `minutos_restantes`: lo que faltaba del plazo cuando el reloj se detuvo (en espera o resuelto).
CREATE TABLE IF NOT EXISTS `tickets` (
  `id`                 INT AUTO_INCREMENT PRIMARY KEY,
  `correlativo`        VARCHAR(14) NOT NULL UNIQUE,
  `categoria_id`       INT NOT NULL,
  `sede_id`            INT NOT NULL,
  `area_id`            INT DEFAULT NULL,
  `ubicacion`          VARCHAR(160) DEFAULT NULL,
  `asunto`             VARCHAR(120) NOT NULL,
  `descripcion`        TEXT NOT NULL,
  `impacto`            ENUM('no_puedo_trabajar','a_medias','puede_esperar') DEFAULT NULL,
  `varios_afectados`   TINYINT(1) NOT NULL DEFAULT 0,
  `prioridad`          ENUM('urgente','alta','media','baja') DEFAULT NULL,
  `estado`             ENUM('por_aprobar','nuevo','en_atencion','visita_programada','en_espera','resuelto','cerrado','anulado') NOT NULL DEFAULT 'nuevo',
  `solicitante_id`     INT DEFAULT NULL,
  `solicitante_nombre` VARCHAR(150) NOT NULL,
  `creado_por`         INT NOT NULL,
  `canal`              ENUM('portal','llamada','mensaje','en_persona') NOT NULL DEFAULT 'portal',
  `telefono`           VARCHAR(30) NOT NULL,
  `anydesk`            VARCHAR(30) DEFAULT NULL,
  `necesita_para`      DATE DEFAULT NULL,
  `tecnico_id`         INT DEFAULT NULL,
  `vence_tomar`        DATETIME DEFAULT NULL,
  `vence_resolver`     DATETIME DEFAULT NULL,
  `minutos_restantes`  INT DEFAULT NULL,
  `espera_motivo_id`   INT DEFAULT NULL,
  `espera_revisar`     DATE DEFAULT NULL,
  `modalidad`          ENUM('remoto','presencial','telefono') DEFAULT NULL,
  `causa_id`           INT DEFAULT NULL,
  `solucion`           TEXT DEFAULT NULL,
  `repuestos`          VARCHAR(255) DEFAULT NULL,
  `calificacion`       ENUM('buena','regular','mala') DEFAULT NULL,
  `firma_url`          VARCHAR(500) DEFAULT NULL,
  `firma_nombre`       VARCHAR(150) DEFAULT NULL,
  `firmado_en`         DATETIME DEFAULT NULL,
  -- Para qué plazo ya se avisó: si el plazo cambia (prioridad, reanudar), se vuelve a avisar.
  `aviso_tomar`        DATETIME DEFAULT NULL,
  `aviso_por_vencer`   DATETIME DEFAULT NULL,
  `aviso_vencido`      DATETIME DEFAULT NULL,
  `duplicado_de`       INT DEFAULT NULL,
  `relacionado_con`    INT DEFAULT NULL,
  `reaperturas`        INT NOT NULL DEFAULT 0,
  `creado_en`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `tomado_en`          DATETIME DEFAULT NULL,
  `resuelto_en`        DATETIME DEFAULT NULL,
  `cerrado_en`         DATETIME DEFAULT NULL,
  INDEX `idx_tickets_estado` (`estado`, `vence_resolver`),
  INDEX `idx_tickets_tecnico` (`tecnico_id`, `estado`),
  INDEX `idx_tickets_solicitante` (`solicitante_id`, `creado_en`),
  INDEX `idx_tickets_sede` (`sede_id`, `estado`),
  INDEX `idx_tickets_creado` (`creado_en`),
  FOREIGN KEY (`categoria_id`)     REFERENCES `ticket_categorias` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (`sede_id`)          REFERENCES `ticket_sedes` (`id`)      ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (`area_id`)          REFERENCES `ticket_areas` (`id`)      ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`solicitante_id`)   REFERENCES `usuarios` (`id`)          ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (`creado_por`)       REFERENCES `usuarios` (`id`)          ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (`tecnico_id`)       REFERENCES `usuarios` (`id`)          ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`espera_motivo_id`) REFERENCES `ticket_listas` (`id`)     ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`causa_id`)         REFERENCES `ticket_listas` (`id`)     ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`duplicado_de`)     REFERENCES `tickets` (`id`)           ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`relacionado_con`)  REFERENCES `tickets` (`id`)           ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- `tipo` lo valida el servicio; `usuario_id` NULL = el sistema; `interno` = solo lo ve el equipo IT.
CREATE TABLE IF NOT EXISTS `ticket_eventos` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_id`  INT NOT NULL,
  `tipo`       VARCHAR(30) NOT NULL,
  `usuario_id` INT DEFAULT NULL,
  `texto`      TEXT DEFAULT NULL,
  `datos`      JSON DEFAULT NULL,
  `interno`    TINYINT(1) NOT NULL DEFAULT 0,
  `creado_en`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ticket_eventos_ticket` (`ticket_id`, `creado_en`),
  FOREIGN KEY (`ticket_id`)  REFERENCES `tickets` (`id`)  ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fotos y adjuntos (solo la URL del Storage). `orden_firmada` = foto de la hoja firmada en papel.
CREATE TABLE IF NOT EXISTS `ticket_archivos` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_id`  INT NOT NULL,
  `evento_id`  INT DEFAULT NULL,
  `etapa`      ENUM('reporte','seguimiento','solucion','orden_firmada') NOT NULL,
  `url`        VARCHAR(500) NOT NULL,
  `nombre`     VARCHAR(160) DEFAULT NULL,
  `subido_por` INT NOT NULL,
  `creado_en`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ticket_archivos_ticket` (`ticket_id`, `etapa`),
  FOREIGN KEY (`ticket_id`)  REFERENCES `tickets` (`id`)        ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`evento_id`)  REFERENCES `ticket_eventos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`subido_por`) REFERENCES `usuarios` (`id`)       ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_visitas` (
  `id`              INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_id`       INT NOT NULL,
  `tecnico_id`      INT NOT NULL,
  `programada_para` DATETIME NOT NULL,
  `situacion`       ENUM('programada','hecha','no_hecha','cancelada') NOT NULL DEFAULT 'programada',
  `motivo_id`       INT DEFAULT NULL,
  `creado_en`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ticket_visitas_agenda` (`programada_para`, `tecnico_id`),
  INDEX `idx_ticket_visitas_ticket` (`ticket_id`, `situacion`),
  FOREIGN KEY (`ticket_id`)  REFERENCES `tickets` (`id`)       ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`tecnico_id`) REFERENCES `usuarios` (`id`)      ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (`motivo_id`)  REFERENCES `ticket_listas` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_afectados` (
  `ticket_id`  INT NOT NULL,
  `usuario_id` INT NOT NULL,
  `creado_en`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ticket_id`, `usuario_id`),
  FOREIGN KEY (`ticket_id`)  REFERENCES `tickets` (`id`)  ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lo que se recuerda de cada persona para su próximo reporte.
CREATE TABLE IF NOT EXISTS `ticket_perfiles` (
  `usuario_id` INT NOT NULL PRIMARY KEY,
  `sede_id`    INT DEFAULT NULL,
  `area_id`    INT DEFAULT NULL,
  `ubicacion`  VARCHAR(160) DEFAULT NULL,
  `telefono`   VARCHAR(30) DEFAULT NULL,
  `anydesk`    VARCHAR(30) DEFAULT NULL,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)     ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`sede_id`)    REFERENCES `ticket_sedes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (`area_id`)    REFERENCES `ticket_areas` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Aviso general de IT; `sede_id` NULL = a todos.
CREATE TABLE IF NOT EXISTS `ticket_avisos` (
  `id`           INT AUTO_INCREMENT PRIMARY KEY,
  `mensaje`      VARCHAR(300) NOT NULL,
  `tipo`         ENUM('informativo','falla') NOT NULL DEFAULT 'informativo',
  `sede_id`      INT DEFAULT NULL,
  `visible_hasta` DATETIME NOT NULL,
  `creado_por`   INT NOT NULL,
  `creado_en`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ticket_avisos_vigencia` (`visible_hasta`),
  FOREIGN KEY (`sede_id`)    REFERENCES `ticket_sedes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`creado_por`) REFERENCES `usuarios` (`id`)     ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Permisos

INSERT INTO `permisos` (`codigo`, `nombre`, `modulo`, `descripcion`)
SELECT n.`codigo`, n.`nombre`, 'tickets', n.`descripcion`
FROM (
  SELECT 'tickets.ver' AS `codigo`, 'Ver Tickets IT' AS `nombre`, 'Permite entrar al módulo y ver los tickets propios' AS `descripcion`
  UNION ALL SELECT 'tickets.reportar', 'Reportar a IT', 'Permite reportar una falla o pedir algo a IT'
  UNION ALL SELECT 'tickets.atender', 'Atender tickets', 'Permite usar la bandeja de IT; además hay que estar en el equipo IT'
  UNION ALL SELECT 'tickets.coordinar', 'Coordinar tickets', 'Permite asignar, reasignar y anular'
  UNION ALL SELECT 'tickets.aprobar', 'Aprobar compras de equipo', 'Permite aprobar o rechazar solicitudes de compra'
  UNION ALL SELECT 'tickets.reportes', 'Ver reporte IT', 'Permite ver y descargar el reporte de soporte'
  UNION ALL SELECT 'tickets.configurar', 'Configurar Tickets IT', 'Permite usar la configuración del módulo'
) n
WHERE NOT EXISTS (SELECT 1 FROM `permisos` p WHERE p.`codigo` = n.`codigo`);

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('tickets.ver', 'tickets.reportar')
  OR (r.`nombre` = 'Técnico' AND p.`codigo` = 'tickets.atender')
  OR (r.`nombre` = 'Gerente' AND p.`codigo` IN ('tickets.aprobar', 'tickets.reportes'))
  OR (r.`nombre` = 'Administrador' AND p.`modulo` = 'tickets')
WHERE NOT EXISTS (SELECT 1 FROM `rol_permisos` x WHERE x.`rol_id` = r.`id` AND x.`permiso_id` = p.`id`);

-- 4. Semillas editables

INSERT INTO `ticket_sedes` (`nombre`, `atencion`, `orden`)
SELECT n.`nombre`, 'presencial', n.`orden`
FROM (
  SELECT 'Edificio MT' AS `nombre`, 1 AS `orden`
  UNION ALL SELECT 'Premia Z13', 2
) n
WHERE NOT EXISTS (SELECT 1 FROM `ticket_sedes` x);

-- Cada tienda Trofex de Guatemala es una sede de atención remota, con el nombre de su empresa.
INSERT INTO `ticket_sedes` (`nombre`, `atencion`, `orden`)
SELECT e.`nombre`, 'remota', 10 + t.`id`
FROM `tiendas` t
JOIN `empresas` e ON e.`id` = t.`empresa_id`
JOIN `paises` p ON p.`id` = e.`pais_id` AND p.`codigo` = 'GT'
WHERE e.`nombre` LIKE 'Trofex%' AND t.`activo` = 1
  AND NOT EXISTS (SELECT 1 FROM `ticket_sede_tiendas` x WHERE x.`tienda_id` = t.`id`)
  AND NOT EXISTS (SELECT 1 FROM `ticket_sedes` x WHERE x.`nombre` = e.`nombre`);

INSERT INTO `ticket_sede_tiendas` (`tienda_id`, `sede_id`)
SELECT t.`id`, s.`id`
FROM (
  SELECT 'MTC' AS `codigo`, 'Edificio MT' AS `sede`
  UNION ALL SELECT 'MTS', 'Edificio MT'
  UNION ALL SELECT 'P13', 'Premia Z13'
) n
JOIN `tiendas` t ON t.`codigo` = n.`codigo`
JOIN `ticket_sedes` s ON s.`nombre` = n.`sede`
WHERE NOT EXISTS (SELECT 1 FROM `ticket_sede_tiendas` x WHERE x.`tienda_id` = t.`id`);

INSERT INTO `ticket_sede_tiendas` (`tienda_id`, `sede_id`)
SELECT t.`id`, s.`id`
FROM `tiendas` t
JOIN `empresas` e ON e.`id` = t.`empresa_id`
JOIN `ticket_sedes` s ON s.`nombre` = e.`nombre`
WHERE e.`nombre` LIKE 'Trofex%'
  AND NOT EXISTS (SELECT 1 FROM `ticket_sede_tiendas` x WHERE x.`tienda_id` = t.`id`);

-- Las áreas se siembran solo en una sede que todavía no tiene ninguna (así lo que se quite no vuelve).
INSERT INTO `ticket_areas` (`sede_id`, `nombre`, `orden`)
SELECT s.`id`, n.`nombre`, n.`orden`
FROM (
  SELECT 'Edificio MT' AS `sede`, 'Protextil' AS `nombre`, 1 AS `orden`
  UNION ALL SELECT 'Edificio MT', 'Ventas', 2
  UNION ALL SELECT 'Edificio MT', 'Diseño', 3
  UNION ALL SELECT 'Edificio MT', 'Producción', 4
  UNION ALL SELECT 'Edificio MT', 'Oficinas', 5
  UNION ALL SELECT 'Premia Z13', 'Ventas', 1
  UNION ALL SELECT 'Premia Z13', 'Diseño', 2
  UNION ALL SELECT 'Premia Z13', 'Producción', 3
) n
JOIN `ticket_sedes` s ON s.`nombre` = n.`sede`
WHERE NOT EXISTS (SELECT 1 FROM `ticket_areas` x WHERE x.`sede_id` = s.`id`);

INSERT INTO `ticket_areas` (`sede_id`, `nombre`, `orden`)
SELECT s.`id`, 'Sala de ventas', 1
FROM `ticket_sedes` s
WHERE s.`atencion` = 'remota' AND NOT EXISTS (SELECT 1 FROM `ticket_areas` x WHERE x.`sede_id` = s.`id`);

INSERT INTO `ticket_prioridades` (`codigo`, `nombre`, `minutos_tomar`, `minutos_resolver`, `orden`)
SELECT n.`codigo`, n.`nombre`, n.`tomar`, n.`resolver`, n.`orden`
FROM (
  SELECT 'urgente' AS `codigo`, 'Urgente' AS `nombre`, 30 AS `tomar`, 120 AS `resolver`, 1 AS `orden`
  UNION ALL SELECT 'alta', 'Alta', 60, 240, 2
  UNION ALL SELECT 'media', 'Media', 240, 480, 3
  UNION ALL SELECT 'baja', 'Baja', 480, 960, 4
) n
WHERE NOT EXISTS (SELECT 1 FROM `ticket_prioridades` x WHERE x.`codigo` = n.`codigo`);

INSERT INTO `ticket_categorias` (`nombre`, `tipo`, `prioridad`, `plazo_cantidad`, `plazo_unidad`, `requiere_aprobacion`, `orden`)
SELECT n.`nombre`, n.`tipo`, n.`prioridad`, n.`cantidad`, n.`unidad`, n.`aprobacion`, n.`orden`
FROM (
  SELECT 'Computadora' AS `nombre`, 'falla' AS `tipo`, NULL AS `prioridad`, NULL AS `cantidad`, NULL AS `unidad`, 0 AS `aprobacion`, 1 AS `orden`
  UNION ALL SELECT 'Internet y red', 'falla', NULL, NULL, NULL, 0, 2
  UNION ALL SELECT 'Cuentas, correo y contraseñas', 'falla', NULL, NULL, NULL, 0, 3
  UNION ALL SELECT 'Programas y sistemas', 'falla', NULL, NULL, NULL, 0, 4
  UNION ALL SELECT 'Teléfono', 'falla', NULL, NULL, NULL, 0, 5
  UNION ALL SELECT 'Cámaras y accesos', 'falla', NULL, NULL, NULL, 0, 6
  UNION ALL SELECT 'Otro', 'falla', NULL, NULL, NULL, 0, 7
  UNION ALL SELECT 'Instalación de equipo', 'solicitud', 'baja', 3, 'dias', 0, 11
  UNION ALL SELECT 'Mantenimiento o respaldo de archivos', 'solicitud', 'baja', 3, 'dias', 0, 12
  UNION ALL SELECT 'Cuenta o correo nuevo', 'solicitud', 'baja', 3, 'dias', 0, 13
  UNION ALL SELECT 'Compra de equipo', 'solicitud', NULL, NULL, NULL, 1, 14
  UNION ALL SELECT 'Otra solicitud', 'solicitud', 'baja', 3, 'dias', 0, 15
) n
WHERE NOT EXISTS (SELECT 1 FROM `ticket_categorias` x);

INSERT INTO `ticket_listas` (`lista`, `texto`, `orden`)
SELECT n.`lista`, n.`texto`, n.`orden`
FROM (
  SELECT 'motivo_espera' AS `lista`, 'Repuesto o compra' AS `texto`, 1 AS `orden`
  UNION ALL SELECT 'motivo_espera', 'Respuesta de quien reportó', 2
  UNION ALL SELECT 'motivo_espera', 'Proveedor externo (internet, teléfono)', 3
  UNION ALL SELECT 'motivo_espera', 'Equipo en camino desde una tienda', 4
  UNION ALL SELECT 'motivo_espera', 'Aprobación de gerencia', 5
  UNION ALL SELECT 'motivo_sin_visita', 'No estaba la persona', 1
  UNION ALL SELECT 'motivo_sin_visita', 'Área cerrada', 2
  UNION ALL SELECT 'motivo_sin_visita', 'Surgió una urgencia', 3
  UNION ALL SELECT 'motivo_sin_visita', 'Otro', 4
  UNION ALL SELECT 'causa', 'Equipo', 1
  UNION ALL SELECT 'causa', 'Cable o conexión', 2
  UNION ALL SELECT 'causa', 'Programa', 3
  UNION ALL SELECT 'causa', 'Usuario', 4
  UNION ALL SELECT 'causa', 'Proveedor', 5
  UNION ALL SELECT 'causa', 'Otro', 6
  UNION ALL SELECT 'respuesta_rapida', 'Voy en camino', 1
  UNION ALL SELECT 'respuesta_rapida', 'Conéctate a AnyDesk y avísame', 2
  UNION ALL SELECT 'respuesta_rapida', '¿Puedes reiniciar el equipo y probar?', 3
  UNION ALL SELECT 'respuesta_rapida', 'Necesito una foto del error', 4
  UNION ALL SELECT 'respuesta_rapida', 'Quedó solicitado el repuesto', 5
) n
WHERE NOT EXISTS (SELECT 1 FROM `ticket_listas` x WHERE x.`lista` = n.`lista`);

-- Equipo IT inicial; quien no exista en la base se salta.
INSERT INTO `ticket_tecnicos` (`usuario_id`, `coordina`)
SELECT u.`id`, n.`coordina`
FROM (
  SELECT 'mcuyuche@grupopremia.com' AS `email`, 1 AS `coordina`
  UNION ALL SELECT 'lhernandez@grupopremia.com', 0
  UNION ALL SELECT 'aixcajoc@grupopremia.com', 0
  UNION ALL SELECT 'jbarrios@grupopremia.com', 0
) n
JOIN `usuarios` u ON u.`email` = n.`email`
WHERE NOT EXISTS (SELECT 1 FROM `ticket_tecnicos` x);
