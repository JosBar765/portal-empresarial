// src/modules/vales/repositories/reporteGerenciaRepository.js
// Lecturas por lote de los reportes de gerencia (5 y 6) y su parámetro de meta.
const db = require('../../../config/database');

class ReporteGerenciaRepository {
  // Solo autorizados (los MOD incluidos) con entrega en el período.
  async listarValesAutorizados(desde, hasta) {
    return db.query(
      `SELECT v.id, v.fecha_entrega, v.autorizado_en, v.atraso_congelado_en, v.confirmado_en, ev.nombre AS estado,
              v.tienda_id, v.asesor_id, v.urgente, v.vale_original_id
       FROM vales v
       LEFT JOIN estados_vale ev ON ev.id = v.estado_id
       WHERE v.autorizado_en IS NOT NULL AND v.fecha_entrega >= ? AND v.fecha_entrega < DATE_ADD(?, INTERVAL 1 DAY)`,
      [desde, hasta], 'reporte_gerencia:vales'
    );
  }

  // Incluye las filas quitadas (`activo = 0`): el taller sí recibió el vale.
  async listarFilasTaller(valeIds) {
    if (!valeIds.length) return [];
    return db.query(
      `SELECT vt.id, vt.vale_id, vt.taller_id, vt.disenador_id, vt.fecha_asignacion, vt.atraso_congelado_en, vt.actualizado_en,
              vt.activo, et.nombre AS estado
       FROM vale_talleres vt
       LEFT JOIN estados_taller et ON et.id = vt.estado_id
       WHERE vt.vale_id IN (?) ORDER BY vt.id`,
      [valeIds], 'reporte_gerencia:filas_taller'
    );
  }

  // Todo el historial (también el posterior al corte): decide si hace falta un respaldo.
  async listarHistorial(valeIds) {
    if (!valeIds.length) return [];
    return db.query(
      `SELECT id, vale_id, taller_id, disenador_id, estado_anterior, estado_nuevo, creado_en
       FROM vale_historial WHERE vale_id IN (?) ORDER BY id`,
      [valeIds], 'reporte_gerencia:historial'
    );
  }

  // Quién pertenece hoy a cada taller: sus diseñadores y asistentes, más su encargado (sin contar vales pasados).
  async listarPersonalActual() {
    return db.query(
      `SELECT usuario_id, taller_id FROM taller_disenadores
       UNION SELECT encargado_id, id FROM talleres WHERE encargado_id IS NOT NULL AND activo = 1`,
      [], 'reporte_gerencia:personal_actual'
    );
  }

  async obtenerParametro(clave) {
    const rows = await db.query('SELECT valor FROM parametros_sistema WHERE clave = ?', [clave], 'reporte_gerencia:parametro');
    return rows[0] ? rows[0].valor : null;
  }

  async guardarParametro(clave, valor) {
    await db.query(
      'INSERT INTO parametros_sistema (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)',
      [clave, String(valor)], 'reporte_gerencia:guardar_parametro'
    );
  }
}

module.exports = new ReporteGerenciaRepository();
