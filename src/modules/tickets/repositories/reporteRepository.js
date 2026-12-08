// src/modules/tickets/repositories/reporteRepository.js
const db = require('../../../config/database');

class ReporteRepository {
  tickets({ desde, hasta, sedeId, categoriaId, tecnicoId }, limite) {
    const donde = ["t.estado <> 'anulado'", 't.creado_en >= ?', 't.creado_en < DATE_ADD(?, INTERVAL 1 DAY)'];
    const params = [desde, hasta];
    if (sedeId === 'remotas') donde.push("s.atencion = 'remota'");
    else if (sedeId) { donde.push('t.sede_id = ?'); params.push(sedeId); }
    if (categoriaId) { donde.push('t.categoria_id = ?'); params.push(categoriaId); }
    if (tecnicoId) { donde.push('t.tecnico_id = ?'); params.push(tecnicoId); }
    return db.query(
      `SELECT t.id, t.correlativo, t.asunto, t.estado, t.prioridad, t.solicitante_nombre, t.tecnico_id, t.creado_en, t.tomado_en,
         t.resuelto_en, t.vence_resolver, t.reaperturas, t.calificacion, c.nombre AS categoria, c.requiere_aprobacion,
         s.nombre AS sede, s.atencion, tec.nombre AS tecnico, l.texto AS causa
       FROM tickets t
       JOIN ticket_categorias c ON c.id = t.categoria_id
       JOIN ticket_sedes s ON s.id = t.sede_id
       LEFT JOIN usuarios tec ON tec.id = t.tecnico_id
       LEFT JOIN ticket_listas l ON l.id = t.causa_id
       WHERE ${donde.join(' AND ')} ORDER BY t.id LIMIT ?`, [...params, limite], 'tickets_reporte:tickets');
  }

  async pausas(ids) {
    if (!ids.length) return [];
    return db.query(
      "SELECT ticket_id, tipo, creado_en FROM ticket_eventos WHERE ticket_id IN (?) AND tipo IN ('espera','solucion','reanudacion','reapertura') ORDER BY ticket_id, id",
      [ids], 'tickets_reporte:pausas');
  }

  async visitasHechas(ids) {
    if (!ids.length) return [];
    return db.query("SELECT ticket_id, tecnico_id FROM ticket_visitas WHERE ticket_id IN (?) AND situacion = 'hecha'", [ids], 'tickets_reporte:visitas');
  }
}

module.exports = new ReporteRepository();
