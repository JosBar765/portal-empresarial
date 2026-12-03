-- meta_efectividad.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   El reporte «Talleres de Diseño y Cumplimiento» muestra el porcentaje de efectividad (entregados sobre asignados)
--   y lo compara con su propia meta, configurable aparte de la meta de cumplimiento.
--
-- Qué agrega:
--   Parámetro `vales.meta_efectividad` = 90 en `parametros_sistema` (no pisa un valor ya cambiado). No crea tablas.
--
-- Cómo se aplica (es idempotente: repetirlo no cambia nada ni duplica filas):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Cómo se revierte (solo si hiciera falta; el código vuelve a usar 90 si falta el parámetro):
--   DELETE FROM `parametros_sistema` WHERE `clave` = 'vales.meta_efectividad';

SET NAMES utf8mb4;

INSERT INTO `parametros_sistema` (`clave`, `valor`, `descripcion`)
SELECT 'vales.meta_efectividad', '90', 'Meta de efectividad del reporte de talleres de Vales (entero de 1 a 100)' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `parametros_sistema` WHERE `clave` = 'vales.meta_efectividad');
