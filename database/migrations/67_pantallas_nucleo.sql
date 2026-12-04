-- pantallas_nucleo.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Qué agrega (módulo «Pantallas»):
--   1. Pantallas, contenidos y en qué pantallas sale cada uno, cumpleaños, ajustes, y por persona sus pantallas
--      asignadas y su permiso de cumpleaños. De las imágenes solo se guarda la URL del Storage.
--   2. Los valores iniciales de los ajustes (editables desde el módulo; no se pisan al repetir).
--   3. Permisos `pantallas.*`. Solo el rol Administrador los recibe; el resto se asigna desde la pantalla Roles.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada ni duplica filas):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Reversa (solo si hace falta deshacerlo; borra los datos cargados):
--   DELETE rp FROM `rol_permisos` rp JOIN `permisos` p ON p.`id` = rp.`permiso_id` WHERE p.`modulo` = 'pantallas';
--   DELETE FROM `permisos` WHERE `modulo` = 'pantallas';
--   DROP TABLE IF EXISTS `pantalla_asignaciones`, `pantalla_personas`, `pantalla_ajustes`, `pantalla_cumpleanos`,
--     `pantalla_contenido_destinos`, `pantalla_contenidos`, `pantallas`;

SET NAMES utf8mb4;

-- `clave` es la parte secreta de la dirección que abre la televisión.
CREATE TABLE IF NOT EXISTS `pantallas` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `nombre`        VARCHAR(100) NOT NULL,
  `slug`          VARCHAR(70) NOT NULL UNIQUE,
  `clave`         VARCHAR(32) NOT NULL,
  `descripcion`   VARCHAR(300) DEFAULT NULL,
  `orientacion`   ENUM('horizontal','vertical') NOT NULL DEFAULT 'horizontal',
  `tema`          CHAR(7) NOT NULL DEFAULT '#C8102E',
  `cinta`         VARCHAR(1000) DEFAULT NULL,
  `duracion_def`  SMALLINT NOT NULL DEFAULT 12,
  `mostrar_reloj` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- `datos`: JSON con los campos de la plantilla. `dias`: 0 (domingo) a 6 separados por coma; NULL = todos.
-- `autor` es el nombre de quien lo guardó por última vez; `creado_por` decide de quién es un borrador sin pantalla.
CREATE TABLE IF NOT EXISTS `pantalla_contenidos` (
  `id`             INT AUTO_INCREMENT PRIMARY KEY,
  `tipo`           VARCHAR(20) NOT NULL,
  `titulo`         VARCHAR(200) NOT NULL,
  `datos`          MEDIUMTEXT NOT NULL,
  `duracion`       SMALLINT DEFAULT NULL,
  `orden`          INT NOT NULL DEFAULT 0,
  `activo`         TINYINT(1) NOT NULL DEFAULT 1,
  `todas`          TINYINT(1) NOT NULL DEFAULT 0,
  `desde`          DATE DEFAULT NULL,
  `hasta`          DATE DEFAULT NULL,
  `dias`           VARCHAR(20) DEFAULT NULL,
  `hora_desde`     CHAR(5) DEFAULT NULL,
  `hora_hasta`     CHAR(5) DEFAULT NULL,
  `autor`          VARCHAR(150) DEFAULT NULL,
  `creado_por`     INT DEFAULT NULL,
  `actualizado_en` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_pantalla_contenidos_orden` (`orden`, `id`),
  FOREIGN KEY (`creado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pantalla_contenido_destinos` (
  `contenido_id` INT NOT NULL,
  `pantalla_id`  INT NOT NULL,
  PRIMARY KEY (`contenido_id`, `pantalla_id`),
  FOREIGN KEY (`contenido_id`) REFERENCES `pantalla_contenidos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`pantalla_id`)  REFERENCES `pantallas` (`id`)           ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pantalla_cumpleanos` (
  `id`     INT AUTO_INCREMENT PRIMARY KEY,
  `nombre` VARCHAR(120) NOT NULL,
  `dia`    TINYINT NOT NULL,
  `mes`    TINYINT NOT NULL,
  `area`   VARCHAR(80) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pantalla_ajustes` (
  `clave` VARCHAR(40) NOT NULL PRIMARY KEY,
  `valor` MEDIUMTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sin fila, la persona solo puede ver la lista de cumpleaños.
CREATE TABLE IF NOT EXISTS `pantalla_personas` (
  `usuario_id`     INT NOT NULL PRIMARY KEY,
  `permiso_cumple` ENUM('ninguno','agregar','completo') NOT NULL DEFAULT 'agregar',
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pantalla_asignaciones` (
  `usuario_id`  INT NOT NULL,
  `pantalla_id` INT NOT NULL,
  PRIMARY KEY (`usuario_id`, `pantalla_id`),
  FOREIGN KEY (`usuario_id`)  REFERENCES `usuarios` (`id`)  ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`pantalla_id`) REFERENCES `pantallas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `pantalla_ajustes` (`clave`, `valor`) VALUES
('empresa', 'Planta de Producción'),
('logo', ''),
('talleres', '["Resina","Mármol","Vidrio","Metal","Fotograbado","Pintura","Metalizado","Cromo"]'),
('grupos', '[]'),
('ubicaciones', '{"grupos":[],"sueltas":[]}'),
('categorias', '[{"nombre":"RRHH","color":"#7c3aed","icono":"usuario"},{"nombre":"Planta","color":"","icono":"megafono"},{"nombre":"Seguridad","color":"#d97706","icono":"alerta"},{"nombre":"General","color":"#2563eb","icono":"info"}]');

INSERT INTO `permisos` (`codigo`, `nombre`, `modulo`, `descripcion`)
SELECT n.`codigo`, n.`nombre`, 'pantallas', n.`descripcion`
FROM (
  SELECT 'pantallas.ver' AS `codigo`, 'Ver Pantallas' AS `nombre`, 'Permite entrar al módulo y consultar' AS `descripcion`
  UNION ALL SELECT 'pantallas.editar', 'Editar contenidos de Pantallas', 'Permite manejar los contenidos y la cinta de avisos de las pantallas asignadas'
  UNION ALL SELECT 'pantallas.administrar', 'Administrar Pantallas', 'Permite manejar pantallas, ajustes, accesos y todos los contenidos'
) n
WHERE NOT EXISTS (SELECT 1 FROM `permisos` p WHERE p.`codigo` = n.`codigo`);

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permisos` p ON p.`modulo` = 'pantallas'
WHERE r.`nombre` = 'Administrador'
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` x WHERE x.`rol_id` = r.`id` AND x.`permiso_id` = p.`id`);
