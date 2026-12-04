// src/modules/pantallas/repositories/personaRepository.js
// Pantallas asignadas y permiso de cumpleaños de cada usuario del portal.
const db = require('../../../config/database');
const { PERMISOS } = require('../constantes');

// Usuarios activos cuyo rol puede entrar al módulo.
const CON_ACCESO = `
  SELECT u.id, u.nombre, u.email, r.nombre AS rol, MAX(p.codigo = ?) AS puede_editar, MAX(p.codigo = ?) AS es_admin
  FROM usuarios u
  JOIN roles r ON r.id = u.rol_id
  JOIN rol_permisos rp ON rp.rol_id = r.id
  JOIN permisos p ON p.id = rp.permiso_id AND p.codigo IN (?, ?, ?)
  WHERE u.activo = 1 {filtro}
  GROUP BY u.id, u.nombre, u.email, r.nombre
  HAVING MAX(p.codigo = ?) = 1
  ORDER BY u.nombre`;
const parametros = (extra = []) => [
  PERMISOS.EDITAR, PERMISOS.ADMINISTRAR, PERMISOS.VER, PERMISOS.EDITAR, PERMISOS.ADMINISTRAR, ...extra, PERMISOS.VER
];
const aUsuario = (f) => ({ ...f, es_admin: !!f.es_admin, puede_editar: !!f.puede_editar || !!f.es_admin });

class PersonaRepository {
  async listarConAcceso() {
    return (await db.query(CON_ACCESO.replace('{filtro}', ''), parametros(), 'pantallas_personas:listar')).map(aUsuario);
  }

  async obtenerConAcceso(usuarioId) {
    const [fila] = await db.query(CON_ACCESO.replace('{filtro}', 'AND u.id = ?'), parametros([usuarioId]), 'pantallas_personas:obtener');
    return fila ? aUsuario(fila) : null;
  }

  async permisoCumple(usuarioId) {
    const [fila] = await db.query('SELECT permiso_cumple FROM pantalla_personas WHERE usuario_id = ?', [usuarioId], 'pantallas_personas:cumple');
    return fila ? fila.permiso_cumple : null;
  }

  async asignadas(usuarioId) {
    const filas = await db.query('SELECT pantalla_id FROM pantalla_asignaciones WHERE usuario_id = ?', [usuarioId], 'pantallas_personas:asignadas');
    return filas.map(f => f.pantalla_id);
  }

  async todosLosPermisosCumple() {
    return db.query('SELECT usuario_id, permiso_cumple FROM pantalla_personas', [], 'pantallas_personas:todos_cumple');
  }

  async todasLasAsignaciones() {
    return db.query('SELECT usuario_id, pantalla_id FROM pantalla_asignaciones', [], 'pantallas_personas:todas_asignaciones');
  }

  async guardar(usuarioId, permisoCumple, pantallas) {
    await db.transaccion(async tx => {
      await tx.query(
        `INSERT INTO pantalla_personas (usuario_id, permiso_cumple) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE permiso_cumple = VALUES(permiso_cumple)`, [usuarioId, permisoCumple], 'pantallas_personas:guardar_cumple');
      await tx.query('DELETE FROM pantalla_asignaciones WHERE usuario_id = ?', [usuarioId], 'pantallas_personas:quitar');
      if (!pantallas.length) return;
      await tx.query(
        `INSERT INTO pantalla_asignaciones (usuario_id, pantalla_id) VALUES ${pantallas.map(() => '(?, ?)').join(', ')}`,
        pantallas.flatMap(p => [usuarioId, p]), 'pantallas_personas:asignar');
    });
  }
}

module.exports = new PersonaRepository();
