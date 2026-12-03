-- permisos_reportes_gerencia.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   1. El rol Gerente necesita ver los reportes «Talleres de Diseño y Cumplimiento» y «Vendedores y Tiendas»
--      de la pestaña «Reportes» de Vales de Arte; la migración `reportes_gerencia` solo se los dio al Administrador.
--   2. Los cuatro reportes anteriores (actividad de tienda, de asesor, de taller y de diseñador) quedan como históricos:
--      solo el Administrador los sigue viendo.
--
-- Qué hace (solo toca `rol_permisos`; no borra permisos ni reportes):
--   - Asigna al rol Gerente `vales.reporte_cumplimiento_talleres` y `vales.reporte_vendedores_tiendas`. No le da
--     `vales.configurar_reportes`: cambiar las metas sigue siendo del Administrador. Sin `vales.gestionar_taller` ni
--     `vales.supervisar`, el Gerente ve todos los talleres y todas las tiendas.
--   - Quita `vales.reporte_actividad_tienda`, `vales.reporte_actividad_asesor`, `vales.reporte_actividad_taller` y
--     `vales.reporte_actividad_disenador` a todos los roles salvo el Administrador.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada ni duplica filas):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--   Requiere que ya esté aplicada `reportes_gerencia` (crea los permisos nuevos); si no existen, no inserta nada.
--
-- Cómo se revierte (solo si hiciera falta; los roles que tenían los cuatro históricos vuelven a asignarse desde
-- «Roles y Permisos», porque esta migración no guarda quiénes los tenían):
--   DELETE rp FROM `rol_permisos` rp
--   JOIN `roles` r ON r.`id` = rp.`rol_id` AND r.`nombre` = 'Gerente'
--   JOIN `permisos` p ON p.`id` = rp.`permiso_id`
--   WHERE p.`codigo` IN ('vales.reporte_cumplimiento_talleres', 'vales.reporte_vendedores_tiendas');

SET NAMES utf8mb4;

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`)
SELECT r.`id`, p.`id` FROM `roles` r
JOIN `permisos` p ON p.`codigo` IN ('vales.reporte_cumplimiento_talleres', 'vales.reporte_vendedores_tiendas')
WHERE r.`nombre` = 'Gerente'
  AND NOT EXISTS (SELECT 1 FROM `rol_permisos` rp WHERE rp.`rol_id` = r.`id` AND rp.`permiso_id` = p.`id`);

DELETE rp FROM `rol_permisos` rp
JOIN `roles` r ON r.`id` = rp.`rol_id`
JOIN `permisos` p ON p.`id` = rp.`permiso_id`
WHERE p.`codigo` IN ('vales.reporte_actividad_tienda', 'vales.reporte_actividad_asesor', 'vales.reporte_actividad_taller', 'vales.reporte_actividad_disenador')
  AND r.`nombre` <> 'Administrador';
