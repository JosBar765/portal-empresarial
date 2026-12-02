-- incidencias_reasignacion_en_cadena.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   Que una incidencia pase de mano en mano hasta llegar a quien corresponde (asesor → supervisor → gerencia → técnico) y que
--   quien la tenga pueda atenderla o pasarla. Ver `.agents/modulos/incidencias/documentacion/plan_reasignacion_en_cadena.md`.
--
-- Qué agrega:
--   1. El estado `en_gestion` en `incidencias.estado`: la tiene una persona (en `tecnico_id`, que en pantalla se llama
--      «responsable») que decide a quién pasarla o la atiende ella misma. Los técnicos no la ven en su buzón.
--   2. `incidencia_roles_destino`: los roles cuyas personas pueden recibir incidencias que alguien les pasa. Se siembra con
--      Asesor de Ventas, Supervisor de Ventas, Gerente y los roles que ya tienen un permiso de Incidencias de atender, verificar
--      o asignar; el administrador la ajusta en Configuración › Destinos.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Reversa (primero pasar a «en_buzon» lo que esté «en_gestion»):
--   UPDATE `incidencias` SET `estado` = 'en_buzon', `tecnico_id` = NULL WHERE `estado` = 'en_gestion';
--   ALTER TABLE `incidencias` MODIFY `estado` ENUM('en_buzon','en_proceso','en_espera','en_verificacion','correccion_pedida','cerrada','descartada') NOT NULL DEFAULT 'en_buzon';
--   DROP TABLE IF EXISTS `incidencia_roles_destino`;

SET NAMES utf8mb4;

-- 1. Estado nuevo (solo si todavía no está).
SET @sql = (SELECT IF(COUNT(*) = 0,
  'ALTER TABLE `incidencias` MODIFY `estado` ENUM(''en_buzon'',''en_gestion'',''en_proceso'',''en_espera'',''en_verificacion'',''correccion_pedida'',''cerrada'',''descartada'') NOT NULL DEFAULT ''en_buzon''',
  'SELECT 1')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'incidencias' AND COLUMN_NAME = 'estado' AND COLUMN_TYPE LIKE '%en_gestion%');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2. Roles que pueden recibir incidencias.
CREATE TABLE IF NOT EXISTS `incidencia_roles_destino` (
  `rol_id`   INT NOT NULL PRIMARY KEY,
  `activo`   TINYINT(1) NOT NULL DEFAULT 1,
  `orden`    INT NOT NULL DEFAULT 0,
  FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Siembra: solo si la tabla está vacía (así un cambio del administrador no se deshace al repetir el script).
INSERT INTO `incidencia_roles_destino` (`rol_id`, `activo`, `orden`)
-- `orden`: primero supervisión y gerencia (a quienes se suele pasar), después el resto y al final los asesores.
SELECT r.`id`, 1, CASE r.`nombre` WHEN 'Supervisor de Ventas' THEN 1 WHEN 'Gerente' THEN 2 WHEN 'Asesor de Ventas' THEN 90 ELSE 10 + r.`id` END
FROM `roles` r
WHERE r.`activo` = 1
  AND NOT EXISTS (SELECT 1 FROM `incidencia_roles_destino`)
  AND (
    r.`nombre` IN ('Asesor de Ventas', 'Supervisor de Ventas', 'Gerente')
    OR EXISTS (
      SELECT 1 FROM `rol_permisos` rp JOIN `permisos` p ON p.`id` = rp.`permiso_id`
      WHERE rp.`rol_id` = r.`id` AND p.`codigo` IN ('incidencias.resolver', 'incidencias.verificar', 'incidencias.asignar')
    )
  );
