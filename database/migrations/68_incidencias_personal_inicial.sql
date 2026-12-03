-- incidencias_personal_inicial.sql
-- Script de migración para una base YA EN PRODUCCIÓN (no forma parte de schema.sql ni seed.sql).
--
-- Para qué sirve:
--   Dejar Incidencias funcionando con las personas reales: usuarios que faltaban, técnicos y sus especialidades, equipos con sus
--   supervisores y quién verifica cada tienda. Sale del archivo de asignaciones del dueño; todo se ajusta después en
--   Configuración. Las personas se buscan por correo: la que no exista en la base se salta sin fallar.
--
-- Qué agrega:
--   1. Los 13 usuarios que faltaban. Nacen SIN contraseña utilizable: el administrador la asigna en Administración › Usuarios.
--   2. Los técnicos (cubren todas las tiendas de los países encendidos) y sus especialidades; sin especialidad atienden de todo.
--   3. Los equipos, sus miembros y sus supervisores.
--   4. Como verificadores de cada tienda, los supervisores de los equipos de asesores de esa tienda.
--
-- Cómo se aplica (repetirlo sobre los mismos datos no cambia nada):
--   Automáticamente al iniciar el servidor en staging y producción; en desarrollo: npm run migrate.
--
-- Reversa: desactivar los usuarios en Administración y quitar técnicos, equipos y verificadores desde Configuración.

SET NAMES utf8mb4;

-- 1. Usuarios que faltaban (la clave «!sin-clave» no coincide con ninguna contraseña).
INSERT INTO `usuarios` (`nombre`, `email`, `password_hash`, `rol_id`)
SELECT n.`nombre`, n.`email`, '!sin-clave', r.`id`
FROM (
  SELECT 'Jaquielin Fuentes' AS `nombre`, 'jfuentes@grupopremia.com' AS `email`, 'Supervisor de Ventas' AS `rol`
  UNION ALL SELECT 'Alex Chocoj', 'achocoj@grupopremia.com', 'Supervisor de Ventas'
  UNION ALL SELECT 'Alex Tzún', 'atzun@grupopremia.com', 'Supervisor de Ventas'
  UNION ALL SELECT 'Misael Virula', 'mvirula@grupopremia.com', 'Supervisor de Ventas'
  UNION ALL SELECT 'Melfin Palma', 'mpalma@grupopremia.com', 'Supervisor de Ventas'
  UNION ALL SELECT 'Osmar Hernandez', 'ohernandez@grupopremia.com', 'Supervisor de Ventas'
  UNION ALL SELECT 'Miguel Pirir', 'mpirir@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Maynor Cuyuche', 'mcuyuche@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Josué Barrios', 'jbarrios@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Andres Ixcajoc', 'aixcajoc@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Lester Hernandez', 'lhernandez@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Rafael Alvarez', 'ralvarez@grupopremia.com', 'Técnico'
  UNION ALL SELECT 'Javier Olgadez', 'jolgadez@grupopremia.com', 'Técnico'
) n
JOIN `roles` r ON r.`nombre` = n.`rol`
WHERE NOT EXISTS (SELECT 1 FROM `usuarios` u WHERE u.`email` = n.`email`);

-- La ficha de supervisor que Administración crea junto con cada usuario de un rol que supervisa.
INSERT INTO `supervisores` (`usuario_id`)
SELECT u.`id` FROM `usuarios` u JOIN `roles` r ON r.`id` = u.`rol_id`
WHERE r.`nombre` = 'Supervisor de Ventas' AND u.`password_hash` = '!sin-clave'
  AND NOT EXISTS (SELECT 1 FROM `supervisores` s WHERE s.`usuario_id` = u.`id`);

-- 2. Técnicos y especialidades.
INSERT INTO `incidencia_tecnicos` (`usuario_id`, `activo`, `todas_las_tiendas`)
SELECT u.`id`, 1, 1
FROM (
  SELECT 'mpirir@grupopremia.com' AS `email`
  UNION ALL SELECT 'mcuyuche@grupopremia.com'
  UNION ALL SELECT '3d@grupopremia.com'
  UNION ALL SELECT 'jbarrios@grupopremia.com'
  UNION ALL SELECT 'aixcajoc@grupopremia.com'
  UNION ALL SELECT 'lhernandez@grupopremia.com'
  UNION ALL SELECT 'procesos@grupopremia.com'
  UNION ALL SELECT 'srecinos@grupopremia.com'
  UNION ALL SELECT 'ralvarez@grupopremia.com'
  UNION ALL SELECT 'jolgadez@grupopremia.com'
) n
JOIN `usuarios` u ON u.`email` = n.`email`
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_tecnicos` t WHERE t.`usuario_id` = u.`id`);

INSERT INTO `incidencia_tecnico_especialidades` (`usuario_id`, `especialidad_id`)
SELECT u.`id`, e.`id`
FROM (
  SELECT 'mpirir@grupopremia.com' AS `email`, 'Electricidad' AS `especialidad`
  UNION ALL SELECT 'mcuyuche@grupopremia.com', 'Informática'
  UNION ALL SELECT '3d@grupopremia.com', 'UV/3D'
  UNION ALL SELECT 'jbarrios@grupopremia.com', 'Portal y eventos'
  UNION ALL SELECT 'lhernandez@grupopremia.com', 'Informática'
) n
JOIN `usuarios` u ON u.`email` = n.`email`
JOIN `incidencia_tecnicos` t ON t.`usuario_id` = u.`id`
JOIN `incidencia_especialidades` e ON e.`nombre` = n.`especialidad`
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_tecnico_especialidades` x WHERE x.`usuario_id` = u.`id` AND x.`especialidad_id` = e.`id`);

-- 3. Equipos, miembros y supervisores.
INSERT INTO `incidencia_equipos` (`nombre`, `orden`)
SELECT n.`nombre`, n.`orden`
FROM (
  SELECT 'Asesores Trofex' AS `nombre`, '1' AS `orden`
  UNION ALL SELECT 'Asesores Comercialización', '2'
  UNION ALL SELECT 'Asesores Sala de Ventas', '3'
  UNION ALL SELECT 'Asesores Premia Z13', '4'
  UNION ALL SELECT 'Producción Premia Z13', '5'
  UNION ALL SELECT 'Diseñadores Central', '6'
  UNION ALL SELECT 'Diseñadores 3D', '7'
  UNION ALL SELECT 'Técnicos UV/3D', '8'
  UNION ALL SELECT 'Diseñadores Protextil', '9'
  UNION ALL SELECT 'Asistentes de fábrica', '10'
  UNION ALL SELECT 'Asesores El Salvador', '11'
  UNION ALL SELECT 'Diseñadores El Salvador', '12'
  UNION ALL SELECT 'Asesores San Pedro Sula', '13'
  UNION ALL SELECT 'Diseñadores San Pedro Sula', '14'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', '15'
  UNION ALL SELECT 'Diseñadores Tegucigalpa y Comayagua', '16'
  UNION ALL SELECT 'Asesores Nicaragua', '17'
  UNION ALL SELECT 'Diseñadores Nicaragua', '18'
  UNION ALL SELECT 'Asesores Costa Rica', '19'
  UNION ALL SELECT 'Diseñadores Costa Rica', '20'
) n
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_equipos` x WHERE x.`nombre` = n.`nombre`);

INSERT INTO `incidencia_equipo_miembros` (`equipo_id`, `usuario_id`)
SELECT q.`id`, u.`id`
FROM (
  SELECT 'Asesores Trofex' AS `equipo`, 'sanmarcos@trofex.com' AS `email`
  UNION ALL SELECT 'Asesores Trofex', 'zona3@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'villanueva@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'mazate@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'xela@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'huehue@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'chiquimula@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'coban@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'escuintla@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'sanjuan@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'peten@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'ptobarrios@trofex.com'
  UNION ALL SELECT 'Asesores Trofex', 'jutiapa@trofex.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas2@grupopremia.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas9@grupopremia.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas3@grupopremia.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas4@grupopremia.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas5@grupopremia.com'
  UNION ALL SELECT 'Asesores Comercialización', 'ventas6@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'vtsala1@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'vtsala3@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'vtsala4@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'serviciovip2@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'ventas@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'compu15@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'tmk2@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'ventas13@grupropremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'ventasgt1@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'tmkpremia1@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'tmkpremia3@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'tmkpremia13@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'ventas.premia13@grupopremia.com'
  UNION ALL SELECT 'Producción Premia Z13', 'produccionz13@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'disenopremiagt@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'disenopremiagt2@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'disenopremiagt3@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'disenogt@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'compu2@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'compu11@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'compu111@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'compu13@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'compu14@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'disenador1@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'laser@grupopremia.com'
  UNION ALL SELECT 'Diseñadores 3D', '3d1@grupopremia.com'
  UNION ALL SELECT 'Diseñadores 3D', '3d2@grupopremia.com'
  UNION ALL SELECT 'Diseñadores 3D', '3d3@grupopremia.com'
  UNION ALL SELECT 'Diseñadores 3D', '3d4@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Protextil', 'protextil1@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Protextil', 'protextil2@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'sanmiguel@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'premiateleventassv@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'ventassv1@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'mercadeosv@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'ventassv@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'santaana@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'tkmsv@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'escalon@grupopremeia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'disenosalvador1@grupopremia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'disenosalvador2@grupopremia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'disenolocal.ecl@grupopremia.com'
  UNION ALL SELECT 'Asesores San Pedro Sula', 'ventasps2@grupopremia.com'
  UNION ALL SELECT 'Asesores San Pedro Sula', 'cobrossps@grupopremia.com'
  UNION ALL SELECT 'Diseñadores San Pedro Sula', 'disenosps@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'ventasps@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'comertegus@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'cobrostg@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'comayagua@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Tegucigalpa y Comayagua', 'disenotegus3@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'leon@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'mercadeonic2@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'ventasnic2@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Nicaragua', 'disenonic@grupopremia.com'
  UNION ALL SELECT 'Asesores Costa Rica', 'ventas3cr@grupopremia.com'
  UNION ALL SELECT 'Asesores Costa Rica', 'ventas1cr@grupopremia.com'
  UNION ALL SELECT 'Asesores Costa Rica', 'ventas2cr@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Costa Rica', 'disenocr@grupopremia.com'
) n
JOIN `incidencia_equipos` q ON q.`nombre` = n.`equipo`
JOIN `usuarios` u ON u.`email` = n.`email`
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_equipo_miembros` x WHERE x.`equipo_id` = q.`id` AND x.`usuario_id` = u.`id`);

INSERT INTO `incidencia_equipo_supervisores` (`equipo_id`, `usuario_id`)
SELECT q.`id`, u.`id`
FROM (
  SELECT 'Asesores Trofex' AS `equipo`, 'supervisor@trofex.com' AS `email`
  UNION ALL SELECT 'Asesores Comercialización', 'ventas1@grupopremia.com'
  UNION ALL SELECT 'Asesores Sala de Ventas', 'gerentesala@grupopremia.com'
  UNION ALL SELECT 'Asesores Premia Z13', 'gerentezona13@grupopremia.com'
  UNION ALL SELECT 'Producción Premia Z13', 'gerentezona13@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Central', 'diseno@grupopremia.com'
  UNION ALL SELECT 'Diseñadores 3D', '3d@grupopremia.com'
  UNION ALL SELECT 'Técnicos UV/3D', '3d@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Protextil', 'produccionpk@grupopremia.com'
  UNION ALL SELECT 'Asistentes de fábrica', 'mvirula@grupopremia.com'
  UNION ALL SELECT 'Asistentes de fábrica', 'mpalma@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'ventassv3@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Asesores El Salvador', 'regional@grupopremia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'ventassv3@grupopremia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Diseñadores El Salvador', 'regional@grupopremia.com'
  UNION ALL SELECT 'Asesores San Pedro Sula', 'honduras@grupopremia.com'
  UNION ALL SELECT 'Asesores San Pedro Sula', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Asesores San Pedro Sula', 'regional@grupopremia.com'
  UNION ALL SELECT 'Diseñadores San Pedro Sula', 'honduras@grupopremia.com'
  UNION ALL SELECT 'Diseñadores San Pedro Sula', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Diseñadores San Pedro Sula', 'regional@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'tegus@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Asesores Tegucigalpa y Comayagua', 'regional@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Tegucigalpa y Comayagua', 'tegus@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Tegucigalpa y Comayagua', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Tegucigalpa y Comayagua', 'regional@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'gerencianic@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Asesores Nicaragua', 'regional@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Nicaragua', 'gerencianic@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Nicaragua', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Nicaragua', 'regional@grupopremia.com'
  UNION ALL SELECT 'Asesores Costa Rica', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Asesores Costa Rica', 'regional@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Costa Rica', 'regional.ca@grupopremia.com'
  UNION ALL SELECT 'Diseñadores Costa Rica', 'regional@grupopremia.com'
) n
JOIN `incidencia_equipos` q ON q.`nombre` = n.`equipo`
JOIN `usuarios` u ON u.`email` = n.`email`
WHERE NOT EXISTS (SELECT 1 FROM `incidencia_equipo_supervisores` x WHERE x.`equipo_id` = q.`id` AND x.`usuario_id` = u.`id`);

-- 4. Verificadores: los supervisores de cada equipo de asesores, en las tiendas de sus miembros.
INSERT INTO `incidencia_verificadores` (`usuario_id`, `tienda_id`)
SELECT DISTINCT s.`usuario_id`, a.`tienda_id`
FROM `incidencia_equipos` q
JOIN `incidencia_equipo_supervisores` s ON s.`equipo_id` = q.`id`
JOIN `incidencia_equipo_miembros` m ON m.`equipo_id` = q.`id`
JOIN `asesores` a ON a.`usuario_id` = m.`usuario_id` AND a.`tienda_id` IS NOT NULL
WHERE q.`nombre` IN ('Asesores Trofex', 'Asesores Comercialización', 'Asesores Sala de Ventas', 'Asesores Premia Z13', 'Asesores El Salvador', 'Asesores San Pedro Sula', 'Asesores Tegucigalpa y Comayagua', 'Asesores Nicaragua', 'Asesores Costa Rica')
  AND NOT EXISTS (SELECT 1 FROM `incidencia_verificadores` v WHERE v.`usuario_id` = s.`usuario_id` AND v.`tienda_id` = a.`tienda_id`);
