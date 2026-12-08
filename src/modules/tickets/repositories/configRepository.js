// src/modules/tickets/repositories/configRepository.js
// Escrituras y lecturas completas (con lo apagado) de la configuración del módulo.
const db = require('../../../config/database');

class ConfigRepository {
  equipo() {
    return db.query(
      `SELECT t.usuario_id AS id, u.nombre, t.coordina, t.avisar_nuevos,
         (SELECT COUNT(*) FROM tickets k WHERE k.tecnico_id = t.usuario_id AND k.estado IN ('en_atencion','visita_programada','en_espera')) AS abiertos,
         (SELECT COUNT(*) FROM ticket_visitas v WHERE v.tecnico_id = t.usuario_id AND v.situacion = 'programada') AS visitas,
         EXISTS (SELECT 1 FROM rol_permisos rp JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'tickets.atender' WHERE rp.rol_id = u.rol_id) AS puede_atender
       FROM ticket_tecnicos t JOIN usuarios u ON u.id = t.usuario_id AND u.activo = 1
       WHERE t.activo = 1 ORDER BY u.nombre`, [], 'tickets_config:equipo');
  }

  guardarTecnico(usuarioId, { coordina, avisarNuevos }) {
    return db.query(
      `INSERT INTO ticket_tecnicos (usuario_id, coordina, avisar_nuevos, activo) VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE coordina = VALUES(coordina), avisar_nuevos = VALUES(avisar_nuevos), activo = 1`,
      [usuarioId, coordina, avisarNuevos], 'tickets_config:tecnico');
  }

  quitarTecnico(usuarioId) {
    return db.query('UPDATE ticket_tecnicos SET activo = 0, coordina = 0 WHERE usuario_id = ?', [usuarioId], 'tickets_config:tecnico_quitar');
  }

  categorias() {
    return db.query('SELECT id, nombre, tipo, prioridad, plazo_cantidad, plazo_unidad, requiere_aprobacion, activo FROM ticket_categorias ORDER BY orden, nombre', [], 'tickets_config:categorias');
  }

  guardarCategoria(id, c) {
    const valores = [c.nombre, c.tipo, c.prioridad, c.plazoCantidad, c.plazoUnidad, c.requiereAprobacion, c.activo];
    if (id) {
      return db.query('UPDATE ticket_categorias SET nombre = ?, tipo = ?, prioridad = ?, plazo_cantidad = ?, plazo_unidad = ?, requiere_aprobacion = ?, activo = ? WHERE id = ?',
        [...valores, id], 'tickets_config:categoria');
    }
    return db.query(
      `INSERT INTO ticket_categorias (nombre, tipo, prioridad, plazo_cantidad, plazo_unidad, requiere_aprobacion, activo, orden)
       SELECT ?, ?, ?, ?, ?, ?, ?, COALESCE(MAX(orden), 0) + 1 FROM ticket_categorias`, valores, 'tickets_config:categoria_nueva');
  }

  async guardarPrioridades(lista) {
    await db.transaccion(async (tx) => {
      for (const p of lista) {
        await tx.query('UPDATE ticket_prioridades SET minutos_tomar = ?, minutos_resolver = ? WHERE codigo = ?', [p.tomar, p.resolver, p.codigo], 'tickets_config:prioridad');
      }
    });
  }

  async sedes() {
    const [sedes, areas] = await Promise.all([
      db.query('SELECT id, nombre, atencion, activo FROM ticket_sedes ORDER BY atencion, orden, nombre', [], 'tickets_config:sedes'),
      db.query('SELECT sede_id, nombre FROM ticket_areas WHERE activo = 1 ORDER BY orden, nombre', [], 'tickets_config:areas')
    ]);
    return sedes.map(s => ({ ...s, areas: areas.filter(a => a.sede_id === s.id).map(a => a.nombre) }));
  }

  tiendasLibres() {
    return db.query(
      `SELECT t.id, e.nombre, t.codigo FROM tiendas t JOIN empresas e ON e.id = t.empresa_id JOIN paises p ON p.id = e.pais_id AND p.codigo = 'GT'
       WHERE t.activo = 1 AND NOT EXISTS (SELECT 1 FROM ticket_sede_tiendas x WHERE x.tienda_id = t.id) ORDER BY e.nombre, t.codigo`, [], 'tickets_config:tiendas');
  }

  // Crea o cambia la sede y deja sus áreas como la lista recibida: lo que falta se apaga (los tickets lo conservan).
  async guardarSede(id, { nombre, atencion, activo, areas, tiendaId }) {
    return db.transaccion(async (tx) => {
      let sedeId = id;
      if (sedeId) {
        await tx.query('UPDATE ticket_sedes SET nombre = ?, atencion = ?, activo = ? WHERE id = ?', [nombre, atencion, activo, sedeId], 'tickets_config:sede');
      } else {
        const r = await tx.query('INSERT INTO ticket_sedes (nombre, atencion, activo, orden) SELECT ?, ?, ?, COALESCE(MAX(orden), 0) + 1 FROM ticket_sedes',
          [nombre, atencion, activo], 'tickets_config:sede_nueva');
        sedeId = r.insertId;
        if (tiendaId) await tx.query('INSERT INTO ticket_sede_tiendas (tienda_id, sede_id) VALUES (?, ?)', [tiendaId, sedeId], 'tickets_config:sede_tienda');
      }
      await tx.query('UPDATE ticket_areas SET activo = 0 WHERE sede_id = ?', [sedeId], 'tickets_config:areas_apagar');
      for (const [i, area] of areas.entries()) {
        await tx.query('INSERT INTO ticket_areas (sede_id, nombre, orden) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), orden = VALUES(orden), activo = 1',
          [sedeId, area, i + 1], 'tickets_config:area');
      }
      return sedeId;
    });
  }

  async elementoDeLista(id) {
    const filas = await db.query('SELECT id, lista, texto, activo FROM ticket_listas WHERE id = ?', [id], 'tickets_config:elemento');
    return filas[0] || null;
  }

  async cuantosEnLista(lista) {
    const filas = await db.query('SELECT COUNT(*) AS n FROM ticket_listas WHERE lista = ? AND activo = 1', [lista], 'tickets_config:lista_total');
    return filas[0].n;
  }

  cambiarTexto(id, texto) {
    return db.query('UPDATE ticket_listas SET texto = ? WHERE id = ?', [texto, id], 'tickets_config:lista_texto');
  }

  // Si el texto ya existió y se quitó, vuelve.
  agregarALista(lista, texto) {
    return db.query(
      `INSERT INTO ticket_listas (lista, texto, orden) SELECT ?, ?, COALESCE(MAX(x.orden), 0) + 1 FROM ticket_listas x WHERE x.lista = ?
       ON DUPLICATE KEY UPDATE activo = 1`, [lista, texto, lista], 'tickets_config:lista_nueva');
  }

  quitarDeLista(id) {
    return db.query('UPDATE ticket_listas SET activo = 0 WHERE id = ?', [id], 'tickets_config:lista_quitar');
  }

  guardarParametro(clave, valor) {
    return db.query('INSERT INTO parametros_sistema (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)', [clave, String(valor)], 'tickets_config:parametro');
  }

  // Qué permisos de Tickets tiene cada rol, para mostrarlos (se cambian en Administración).
  permisosPorRol() {
    return db.query(
      `SELECT r.id, r.nombre, p.codigo FROM roles r
       LEFT JOIN (SELECT rp.rol_id, x.codigo FROM rol_permisos rp JOIN permisos x ON x.id = rp.permiso_id AND x.modulo = 'tickets') p ON p.rol_id = r.id`,
      [], 'tickets_config:permisos');
  }
}

module.exports = new ConfigRepository();
