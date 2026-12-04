-- incidencias_equipos.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   Que quien solo reporta (asesores, diseñadores…) pueda pasar una incidencia únicamente a SUS supervisores, y dejar listos los
--   roles y permisos con los que trabaja el módulo. Ver `.agents/modulos/incidencias/documentacion/plan_personal_y_equipos.md`.
--
-- Qué agrega:
--   1. `incidencia_equipos`, `incidencia_equipo_miembros` e `incidencia_equipo_supervisores` (se manejan en Configuración › Equipos).
--      Con `verifica_tiendas`, los supervisores del equipo verifican las tiendas de sus miembros.
--   2. El rol «Técnico» (ver, reportar y atender incidencias).
--   3. Permisos de Incidencias: supervisores, encargados de taller y gerencia (ver, reportar, atender, verificar y asignar);
--      asesores, diseñadores, asistentes y diseño local (ver y reportar). Solo agrega los que falten.
--   4. Los roles de supervisión, encargados y gerencia como destinos de «Pasar a…».
--   5. Las especialidades «UV/3D» y «Portal y eventos», con una categoría para cada una.
--   6. El parámetro con los dominios de correo permitidos al crear usuarios (se edita en Administración › Usuarios).
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Reversa:
--   DROP TABLE IF EXISTS `incidencia_equipo_supervisores`, `incidencia_equipo_miembros`, `incidencia_equipos`;
--   DELETE FROM `parametros_sistema` WHERE `clave` = 'admin.dominios_correo';
--   (el rol, los permisos y las especialidades se quitan desde Administración y Configuración de Incidencias).

SET NAMES utf8mb4;

-- 1. Equipos.
CREATE TABLE IF NOT EXISTS `incidencia_equipos` (
  `id`     INT AUTO_INCREMENT PRIMARY KEY,
  `nombre` VARCHAR(80) NOT NULL UNIQUE,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `verifica_tiendas` TINYINT(1) NOT NULL DEFAULT 0,
  `orden`  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `incidencia_equipo_miembros` (
  `equipo_id`  INT NOT NULL,
  `usuario_id` INT NOT NULL,
  PRIMARY KEY (`equipo_id`, `usuario_id`),
  INDEX `idx_incidencia_equipo_miembro` (`usuario_id`),
  FOREIGN KEY (`equipo_id`)  REFERENCES `incidencia_equipos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)           ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `incidencia_equipo_supervisores` (
  `equipo_id`  INT NOT NULL,
  `usuario_id` INT NOT NULL,
  PRIMARY KEY (`equipo_id`, `usuario_id`),
  INDEX `idx_incidencia_equipo_supervisor` (`usuario_id`),
  FOREIGN KEY (`equipo_id`)  REFERENCES `incidencia_equipos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)           ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Rol «Técnico».
INSERT INTO `roles` (`nombre`, `descripcion`)
SELECT 'Técnico', 'Atiende las incidencias de las tiendas'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `roles` r WHERE r.`nombre` = 'Técnico');

-- 3. Permisos (solo los que falten).
INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('incidencias.ver', 'incidencias.reportar', 'incidencias.resolver', 'incidencias.verificar', 'incidencias.asignar')
WHERE r.`nombre` IN ('Supervisor de Ventas', 'Gerente', 'Encargado de taller de Diseño', 'Encargado de taller de Diseño 3d', 'Encargado de taller de Protextil')
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` x WHERE x.`rol_id` = r.`id` AND x.`permiso_id` = p.`id`);

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('incidencias.ver', 'incidencias.reportar')
WHERE r.`nombre` IN ('Asesor de Ventas', 'Diseñador', 'Asistente de Diseño', 'Asistente de Diseño UV/3D', 'Asistente de Protextil',
                     'Diseño Local', 'Asistente de Diseño Local', 'Encargado de Taller de Diseño Local')
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` x WHERE x.`rol_id` = r.`id` AND x.`permiso_id` = p.`id`);

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('incidencias.ver', 'incidencias.reportar', 'incidencias.resolver')
WHERE r.`nombre` = 'Técnico'
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` x WHERE x.`rol_id` = r.`id` AND x.`permiso_id` = p.`id`);

-- 4. Destinos de «Pasar a…» (si el administrador ya apagó alguno, se respeta).
INSERT INTO `incidencia_roles_destino` (`rol_id`, `activo`, `orden`)
SELECT r.`id`, 1, 10 + r.`id`
FROM `roles` r
WHERE r.`nombre` IN ('Supervisor de Ventas', 'Gerente', 'Encargado de taller de Diseño', 'Encargado de taller de Diseño 3d', 'Encargado de taller de Protextil')
  AND NOT EXISTS (SELECT 1 FROM `incidencia_roles_destino` d WHERE d.`rol_id` = r.`id`);

-- 5. Especialidades y categorías nuevas.
INSERT INTO `incidencia_especialidades` (`nombre`, `orden`)
SELECT n.`nombre`, n.`orden`
FROM (SELECT 'UV/3D' AS `nombre`, 9 AS `orden` UNION ALL SELECT 'Portal y eventos', 10) n
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_especialidades` x WHERE x.`nombre` = n.`nombre`);

INSERT INTO `incidencia_categorias` (`nombre`, `especialidad_id`, `orden`)
SELECT n.`nombre`, (SELECT e.`id` FROM `incidencia_especialidades` e WHERE e.`nombre` = n.`especialidad`), n.`orden`
FROM (
  SELECT 'Equipos UV y 3D' AS `nombre`, 'UV/3D' AS `especialidad`, 7 AS `orden`
  UNION ALL SELECT 'Portal y eventos', 'Portal y eventos', 8
) n
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_categorias` x WHERE x.`nombre` = n.`nombre`);

-- 6. Dominios de correo permitidos (si ya existe, se respeta lo que el administrador haya puesto).
INSERT INTO `parametros_sistema` (`clave`, `valor`, `descripcion`)
SELECT 'admin.dominios_correo', 'grupopremia.com,trofex.com', 'Dominios permitidos al crear o cambiar el correo de un usuario (vacío: cualquiera)' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `parametros_sistema` WHERE `clave` = 'admin.dominios_correo');
