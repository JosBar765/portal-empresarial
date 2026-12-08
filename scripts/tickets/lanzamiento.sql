-- Paso del día del lanzamiento de Tickets IT. NO es una migración: se corre a mano, una vez, cuando el módulo ya esté publicado.
-- Redes y cómputo se reporta desde ahora en Tickets IT. La categoría se apaga; los reportes anteriores se conservan.
SET NAMES utf8mb4;
UPDATE incidencia_categorias SET activo = 0 WHERE nombre = 'Redes y cómputo';
SELECT nombre, activo FROM incidencia_categorias WHERE activo = 0;
