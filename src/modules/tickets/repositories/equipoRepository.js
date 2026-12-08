// src/modules/tickets/repositories/equipoRepository.js
// Avisos generales y ausencias del equipo IT.
const db = require('../../../config/database');

class EquipoRepository {
  // A quién le toca un aviso: todo el que usa el módulo o, si es de una sede, quien reporta desde ella o tiene su tienda ahí.
  async destinatarios(sedeId) {
    const filas = await db.query(
      `SELECT DISTINCT u.id FROM usuarios u
       JOIN rol_permisos rp ON rp.rol_id = u.rol_id JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'tickets.ver'
       WHERE u.activo = 1 AND (? IS NULL
         OR EXISTS (SELECT 1 FROM ticket_perfiles f WHERE f.usuario_id = u.id AND f.sede_id = ?)
         OR EXISTS (SELECT 1 FROM asesores a JOIN ticket_sede_tiendas st ON st.tienda_id = a.tienda_id WHERE a.usuario_id = u.id AND st.sede_id = ?)
         OR EXISTS (SELECT 1 FROM supervisor_tiendas s JOIN ticket_sede_tiendas st ON st.tienda_id = s.tienda_id WHERE s.usuario_id = u.id AND st.sede_id = ?))`,
      [sedeId, sedeId, sedeId, sedeId], 'tickets_equipo:destinatarios');
    return filas.map(f => f.id);
  }

  avisosVigentes() {
    return db.query(
      `SELECT a.id, a.mensaje, a.tipo, a.sede_id, s.nombre AS sede, a.visible_hasta, a.creado_en, u.nombre AS autor
       FROM ticket_avisos a LEFT JOIN ticket_sedes s ON s.id = a.sede_id JOIN usuarios u ON u.id = a.creado_por
       WHERE a.visible_hasta > NOW() ORDER BY a.tipo = 'falla' DESC, a.id DESC`, [], 'tickets_equipo:avisos');
  }

  crearAviso({ mensaje, tipo, sedeId, hasta, usuarioId }) {
    return db.query('INSERT INTO ticket_avisos (mensaje, tipo, sede_id, visible_hasta, creado_por) VALUES (?, ?, ?, ?, ?)',
      [mensaje, tipo, sedeId, hasta, usuarioId], 'tickets_equipo:aviso_nuevo');
  }

  // Se conserva como historial: deja de verse.
  async retirarAviso(id) {
    const r = await db.query('UPDATE ticket_avisos SET visible_hasta = NOW() WHERE id = ? AND visible_hasta > NOW()', [id], 'tickets_equipo:aviso_quitar');
    return r.affectedRows;
  }

  ausenciasVigentes() {
    return db.query(
      `SELECT a.id, a.usuario_id, u.nombre, a.desde, a.hasta FROM ticket_ausencias a JOIN usuarios u ON u.id = a.usuario_id
       WHERE a.hasta >= CURRENT_DATE ORDER BY a.desde, u.nombre`, [], 'tickets_equipo:ausencias');
  }

  async ausencia(id) {
    const filas = await db.query('SELECT id, usuario_id FROM ticket_ausencias WHERE id = ?', [id], 'tickets_equipo:ausencia');
    return filas[0] || null;
  }

  crearAusencia(tx, usuarioId, desde, hasta) {
    return tx.query('INSERT INTO ticket_ausencias (usuario_id, desde, hasta) VALUES (?, ?, ?)', [usuarioId, desde, hasta], 'tickets_equipo:ausencia_nueva');
  }

  quitarAusencia(id) {
    return db.query('DELETE FROM ticket_ausencias WHERE id = ?', [id], 'tickets_equipo:ausencia_quitar');
  }
}

module.exports = new EquipoRepository();
