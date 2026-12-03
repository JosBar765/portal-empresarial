-- reportes_gerencia.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   Los reportes «Talleres de Diseño y Cumplimiento» y «Vendedores y Tiendas» de la pestaña «Reportes» de Vales de Arte,
--   cada uno con su permiso, y la meta general de cumplimiento que usan ambos.
--
-- Qué agrega:
--   Permisos `vales.reporte_cumplimiento_talleres`, `vales.reporte_vendedores_tiendas` y `vales.configurar_reportes`
--   (tabla `permisos`), asignados solo al Administrador; el resto de roles los reciben desde «Roles y Permisos».
--   Parámetro `vales.meta_cumplimiento` = 90 en `parametros_sistema` (no pisa un valor ya cambiado). No crea tablas.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada ni duplica filas):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Cómo se revierte (solo si hiciera falta; los reportes dejarían de listarse hasta quitar también su código):
--   DELETE rp FROM `rol_permisos` rp JOIN `permisos` p ON p.`id` = rp.`permiso_id` WHERE p.`codigo` IN ('vales.reporte_cumplimiento_talleres', 'vales.reporte_vendedores_tiendas', 'vales.configurar_reportes');
--   DELETE FROM `permisos` WHERE `codigo` IN ('vales.reporte_cumplimiento_talleres', 'vales.reporte_vendedores_tiendas', 'vales.configurar_reportes');
--   DELETE FROM `parametros_sistema` WHERE `clave` = 'vales.meta_cumplimiento';

SET NAMES utf8mb4;

INSERT INTO `permisos` (`codigo`, `nombre`, `modulo`, `descripcion`)
SELECT n.`codigo`, n.`nombre`, 'vales', n.`descripcion`
FROM (
  SELECT 'vales.reporte_cumplimiento_talleres' AS `codigo`, 'Ver reporte de talleres de diseño y cumplimiento' AS `nombre`, 'Permite ver el reporte de talleres de diseño y cumplimiento (con vales.gestionar_taller, solo de sus talleres)' AS `descripcion`
  UNION ALL
  SELECT 'vales.reporte_vendedores_tiendas', 'Ver reporte de vendedores y tiendas', 'Permite ver el reporte de vendedores y tiendas (con vales.supervisar, solo de las tiendas que supervisa)'
  UNION ALL
  SELECT 'vales.configurar_reportes', 'Configurar reportes de Vales', 'Permite cambiar la meta de cumplimiento de los reportes de Vales'
) n
WHERE NOT EXISTS (SELECT 1 FROM `permisos` p WHERE p.`codigo` = n.`codigo`);

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id` FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('vales.reporte_cumplimiento_talleres', 'vales.reporte_vendedores_tiendas', 'vales.configurar_reportes')
WHERE r.`nombre` = 'Administrador'
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` rp WHERE rp.`rol_id` = r.`id` AND rp.`permiso_id` = p.`id`);

INSERT INTO `parametros_sistema` (`clave`, `valor`, `descripcion`)
SELECT 'vales.meta_cumplimiento', '90', 'Meta de cumplimiento de los reportes de Vales (entero de 1 a 100)' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `parametros_sistema` WHERE `clave` = 'vales.meta_cumplimiento');
