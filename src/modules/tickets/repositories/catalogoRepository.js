// src/modules/tickets/repositories/catalogoRepository.js
// Lo configurable del módulo: sedes, áreas, categorías, prioridades, listas, equipo IT y datos recordados.
const db = require('../../../config/database');

class CatalogoRepository {
  sedes() {
    return db.query('SELECT id, nombre, atencion FROM ticket_sedes WHERE activo = 1 ORDER BY atencion, orden, nombre', [], 'tickets_catalogo:sedes');
  }

  areas() {
    return db.query('SELECT id, sede_id, nombre FROM ticket_areas WHERE activo = 1 ORDER BY orden, nombre', [], 'tickets_catalogo:areas');
  }

  async sede(id) {
    const filas = await db.query('SELECT id, nombre, atencion FROM ticket_sedes WHERE id = ? AND activo = 1', [id], 'tickets_catalogo:sede');
    return filas[0] || null;
  }

  async areaDeSede(areaId, sedeId) {
    const filas = await db.query('SELECT id FROM ticket_areas WHERE id = ? AND sede_id = ? AND activo = 1', [areaId, sedeId], 'tickets_catalogo:area');
    return filas.length > 0;
  }

  categorias() {
    return db.query(
      'SELECT id, nombre, tipo, prioridad, plazo_cantidad, plazo_unidad, requiere_aprobacion FROM ticket_categorias WHERE activo = 1 ORDER BY orden, nombre',
      [], 'tickets_catalogo:categorias');
  }

  async categoria(id) {
    const filas = await db.query(
      'SELECT id, nombre, tipo, prioridad, plazo_cantidad, plazo_unidad, requiere_aprobacion FROM ticket_categorias WHERE id = ? AND activo = 1',
      [id], 'tickets_catalogo:categoria');
    return filas[0] || null;
  }

  async prioridades() {
    return db.query('SELECT codigo, nombre, minutos_tomar, minutos_resolver FROM ticket_prioridades ORDER BY orden', [], 'tickets_catalogo:prioridades');
  }

  listas() {
    return db.query('SELECT id, lista, texto FROM ticket_listas WHERE activo = 1 ORDER BY lista, orden, texto', [], 'tickets_catalogo:listas');
  }

  async elemento(id, lista) {
    const filas = await db.query('SELECT id, texto FROM ticket_listas WHERE id = ? AND lista = ? AND activo = 1', [id, lista], 'tickets_catalogo:elemento');
    return filas[0] || null;
  }

  async tecnico(usuarioId) {
    const filas = await db.query(
      `SELECT t.usuario_id, t.coordina, t.activo, u.nombre FROM ticket_tecnicos t
       JOIN usuarios u ON u.id = t.usuario_id AND u.activo = 1 WHERE t.usuario_id = ?`, [usuarioId], 'tickets_catalogo:tecnico');
    return filas[0] || null;
  }

  // El equipo activo, con su carga y si hoy está ausente.
  equipo() {
    return db.query(
      `SELECT t.usuario_id AS id, u.nombre, t.coordina, t.avisar_nuevos,
         (SELECT COUNT(*) FROM tickets k WHERE k.tecnico_id = t.usuario_id AND k.estado IN ('en_atencion','visita_programada','en_espera')) AS abiertos,
         (SELECT COUNT(*) FROM ticket_visitas v WHERE v.tecnico_id = t.usuario_id AND v.situacion = 'programada' AND DATE(v.programada_para) = CURRENT_DATE) AS visitas_hoy,
         EXISTS (SELECT 1 FROM ticket_ausencias a WHERE a.usuario_id = t.usuario_id AND CURRENT_DATE BETWEEN a.desde AND a.hasta) AS ausente
       FROM ticket_tecnicos t JOIN usuarios u ON u.id = t.usuario_id AND u.activo = 1
       WHERE t.activo = 1 ORDER BY u.nombre`, [], 'tickets_catalogo:equipo');
  }

  async aprobadores() {
    const filas = await db.query(
      `SELECT DISTINCT u.id FROM usuarios u JOIN rol_permisos rp ON rp.rol_id = u.rol_id
       JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'tickets.aprobar' WHERE u.activo = 1`, [], 'tickets_catalogo:aprobadores');
    return filas.map(f => f.id);
  }

  // Quién puede figurar como solicitante cuando IT crea el ticket por alguien.
  personas(texto) {
    const patron = `%${texto.replace(/[\\%_]/g, '\\$&')}%`;
    return db.query(
      `SELECT p.id, p.nombre, p.rol, s.id AS sede_id, s.nombre AS sede FROM (
         SELECT u.id, u.nombre, r.nombre AS rol, COALESCE(
           (SELECT f.sede_id FROM ticket_perfiles f WHERE f.usuario_id = u.id),
           (SELECT st.sede_id FROM asesores a JOIN ticket_sede_tiendas st ON st.tienda_id = a.tienda_id WHERE a.usuario_id = u.id LIMIT 1),
           (SELECT st.sede_id FROM supervisor_tiendas v JOIN ticket_sede_tiendas st ON st.tienda_id = v.tienda_id WHERE v.usuario_id = u.id LIMIT 1)) AS propia
         FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.activo = 1 AND u.nombre LIKE ? ORDER BY u.nombre LIMIT 10
       ) p LEFT JOIN ticket_sedes s ON s.id = p.propia ORDER BY p.nombre`, [patron], 'tickets_catalogo:personas');
  }

  async textoDe(listaId) {
    const filas = await db.query('SELECT texto FROM ticket_listas WHERE id = ?', [listaId], 'tickets_catalogo:texto');
    return filas[0] ? filas[0].texto : null;
  }

  async usuarioActivo(id) {
    const filas = await db.query('SELECT id, nombre FROM usuarios WHERE id = ? AND activo = 1', [id], 'tickets_catalogo:usuario');
    return filas[0] || null;
  }

  async perfil(usuarioId) {
    const filas = await db.query('SELECT sede_id, area_id, ubicacion, telefono, anydesk FROM ticket_perfiles WHERE usuario_id = ?', [usuarioId], 'tickets_catalogo:perfil');
    return filas[0] || null;
  }

  // La sede de la tienda propia: la del asesor o, si es supervisor, la primera que supervisa.
  async sedeDeSuTienda(usuarioId) {
    const filas = await db.query(
      `SELECT st.sede_id FROM (
         SELECT a.tienda_id, 1 AS orden FROM asesores a WHERE a.usuario_id = ? AND a.tienda_id IS NOT NULL
         UNION ALL SELECT s.tienda_id, 2 FROM supervisor_tiendas s WHERE s.usuario_id = ?
       ) x JOIN ticket_sede_tiendas st ON st.tienda_id = x.tienda_id ORDER BY x.orden, x.tienda_id LIMIT 1`,
      [usuarioId, usuarioId], 'tickets_catalogo:sede_propia');
    return filas[0] ? filas[0].sede_id : null;
  }

  guardarPerfil(tx, usuarioId, d) {
    return tx.query(
      `INSERT INTO ticket_perfiles (usuario_id, sede_id, area_id, ubicacion, telefono, anydesk) VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE sede_id = VALUES(sede_id), area_id = VALUES(area_id), ubicacion = VALUES(ubicacion),
         telefono = VALUES(telefono), anydesk = COALESCE(VALUES(anydesk), anydesk)`,
      [usuarioId, d.sedeId, d.areaId, d.ubicacion, d.telefono, d.anydesk], 'tickets_catalogo:guardar_perfil');
  }

  parametros(prefijo) {
    return db.query('SELECT clave, valor FROM parametros_sistema WHERE clave LIKE ?', [`${prefijo}%`], 'tickets_catalogo:parametros');
  }
}

module.exports = new CatalogoRepository();
