// src/modules/incidencias/repositories/equipoRepository.js
// Equipos: quién supervisa a quién entre las personas que solo reportan (SQL de la configuración y de «Pasar a…»).
const db = require('../../../config/database');

// El permiso `codigo` lo tiene el rol del usuario `col`.
const conPermiso = (col, codigo) => `EXISTS (SELECT 1 FROM rol_permisos rp JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = '${codigo}' WHERE rp.rol_id = ${col})`;

// El usuario `u` solo reporta: puede reportar y no asigna, atiende ni verifica.
const SOLO_REPORTA = `${conPermiso('u.rol_id', 'incidencias.reportar')} AND NOT ${conPermiso('u.rol_id', 'incidencias.asignar')}
  AND NOT ${conPermiso('u.rol_id', 'incidencias.resolver')} AND NOT ${conPermiso('u.rol_id', 'incidencias.verificar')}`;

// Solo se ofrece como supervisor quien hoy puede abrir el módulo y repartir lo que le llegue.
const puedeSupervisar = (col) => `${conPermiso(col, 'incidencias.ver')} AND ${conPermiso(col, 'incidencias.asignar')}`;

// Sin supervisor propio: ni un equipo activo con supervisores activos, ni supervisores asignados en Administración.
const SIN_SUPERVISOR = `NOT EXISTS (SELECT 1 FROM incidencia_equipo_miembros m JOIN incidencia_equipos q ON q.id = m.equipo_id AND q.activo = 1
    JOIN incidencia_equipo_supervisores s ON s.equipo_id = q.id AND s.usuario_id <> m.usuario_id JOIN usuarios us ON us.id = s.usuario_id AND us.activo = 1
    WHERE m.usuario_id = u.id AND ${puedeSupervisar('us.rol_id')})
  AND NOT EXISTS (SELECT 1 FROM asesor_supervisores x JOIN usuarios ux ON ux.id = x.supervisor_id AND ux.activo = 1
    WHERE x.asesor_id = u.id AND ${puedeSupervisar('ux.rol_id')})`;

const PUEDE_SUPERVISAR = puedeSupervisar('u.rol_id');

class EquipoRepository {
  // --- «Pasar a…» ---

  // Supervisores de los equipos activos de la persona, con los equipos que los ponen ahí.
  async supervisoresDeSusEquipos(usuarioId, ejecutor = db) {
    return ejecutor.query(
      `SELECT u.id, u.nombre, ro.nombre AS rol, GROUP_CONCAT(DISTINCT q.nombre ORDER BY q.orden, q.nombre SEPARATOR ', ') AS equipos
       FROM incidencia_equipo_miembros m JOIN incidencia_equipos q ON q.id = m.equipo_id AND q.activo = 1
       JOIN incidencia_equipo_supervisores s ON s.equipo_id = q.id
       JOIN usuarios u ON u.id = s.usuario_id AND u.activo = 1 JOIN roles ro ON ro.id = u.rol_id
       WHERE m.usuario_id = ? AND u.id <> ? AND ${PUEDE_SUPERVISAR}
       GROUP BY u.id, u.nombre, ro.nombre ORDER BY MIN(q.orden), u.nombre`, [usuarioId, usuarioId], 'incidencias_equipos:supervisores_de_equipos');
  }

  // Respaldo sin equipo: los supervisores propios del asesor (Administración) y, si no hay, los de su tienda.
  async supervisoresAsignados(usuarioId, ejecutor = db) {
    return ejecutor.query(
      `SELECT u.id, u.nombre, ro.nombre AS rol FROM asesor_supervisores x JOIN usuarios u ON u.id = x.supervisor_id AND u.activo = 1 JOIN roles ro ON ro.id = u.rol_id
       WHERE x.asesor_id = ? AND u.id <> ? AND ${PUEDE_SUPERVISAR} ORDER BY u.nombre`, [usuarioId, usuarioId], 'incidencias_equipos:supervisores_asignados');
  }

  async supervisoresDeSuTienda(usuarioId, ejecutor = db) {
    return ejecutor.query(
      `SELECT u.id, u.nombre, ro.nombre AS rol FROM asesores a JOIN supervisor_tiendas st ON st.tienda_id = a.tienda_id
       JOIN usuarios u ON u.id = st.usuario_id AND u.activo = 1 JOIN roles ro ON ro.id = u.rol_id
       WHERE a.usuario_id = ? AND u.id <> ? AND ${PUEDE_SUPERVISAR} ORDER BY u.nombre`, [usuarioId, usuarioId], 'incidencias_equipos:supervisores_tienda');
  }

  async rolesDe(ids, ejecutor = db) {
    if (!ids.length) return new Map();
    const filas = await ejecutor.query('SELECT u.id, ro.nombre AS rol FROM usuarios u JOIN roles ro ON ro.id = u.rol_id WHERE u.id IN (?)', [ids], 'incidencias_equipos:roles_de');
    return new Map(filas.map(f => [f.id, f.rol]));
  }

  async conAcceso(ids, ejecutor = db) {
    if (!ids.length) return new Set();
    const filas = await ejecutor.query(`SELECT u.id FROM usuarios u WHERE u.id IN (?) AND ${conPermiso('u.rol_id', 'incidencias.ver')}`, [ids], 'incidencias_equipos:con_acceso');
    return new Set(filas.map(f => f.id));
  }

  // --- Configuración › Equipos ---

  async listar() {
    return db.query(
      `SELECT q.id, q.nombre, q.activo, q.verifica_tiendas, (SELECT COUNT(*) FROM incidencia_equipo_miembros m WHERE m.equipo_id = q.id) AS miembros
       FROM incidencia_equipos q ORDER BY q.orden, q.nombre`, [], 'incidencias_equipos:listar');
  }

  async obtener(id) {
    const filas = await db.query('SELECT id, nombre, activo, verifica_tiendas FROM incidencia_equipos WHERE id = ?', [id], 'incidencias_equipos:obtener');
    return filas[0] || null;
  }

  async porNombre(nombre) {
    const filas = await db.query('SELECT id FROM incidencia_equipos WHERE nombre = ?', [nombre], 'incidencias_equipos:por_nombre');
    return filas[0] || null;
  }

  // Supervisores de todos los equipos (o de uno), con la marca de si su rol ya no puede asignar.
  async supervisores(equipoId = null) {
    return db.query(
      `SELECT s.equipo_id, u.id, u.nombre, u.email, ro.nombre AS rol, u.activo, (${PUEDE_SUPERVISAR}) AS con_permiso,
         (${conPermiso('u.rol_id', 'incidencias.ver')} AND ${conPermiso('u.rol_id', 'incidencias.verificar')}) AS puede_verificar
       FROM incidencia_equipo_supervisores s JOIN usuarios u ON u.id = s.usuario_id JOIN roles ro ON ro.id = u.rol_id
       ${equipoId ? 'WHERE s.equipo_id = ?' : ''} ORDER BY u.nombre`, equipoId ? [equipoId] : [], 'incidencias_equipos:supervisores');
  }

  async miembros(equipoId) {
    return db.query(
      `SELECT u.id, u.nombre, u.email, ro.nombre AS rol, u.activo, CONCAT_WS(' · ', t.codigo, e.nombre) AS tienda
       FROM incidencia_equipo_miembros m JOIN usuarios u ON u.id = m.usuario_id JOIN roles ro ON ro.id = u.rol_id
       LEFT JOIN asesores a ON a.usuario_id = u.id LEFT JOIN tiendas t ON t.id = a.tienda_id LEFT JOIN empresas e ON e.id = t.empresa_id
       WHERE m.equipo_id = ? ORDER BY u.nombre`, [equipoId], 'incidencias_equipos:miembros');
  }

  async crear(nombre) {
    const r = await db.query('INSERT INTO incidencia_equipos (nombre, orden) SELECT ?, COALESCE(MAX(orden), 0) + 1 FROM incidencia_equipos', [nombre], 'incidencias_equipos:crear');
    return r.insertId;
  }

  // Solo se escribe lo que cambió, para no deshacer lo que otra persona guardó a la vez en otro campo.
  async actualizar(id, { nombre, activo, verificaTiendas }) {
    const cambios = [['nombre', nombre], ['activo', activo], ['verifica_tiendas', verificaTiendas]].filter(([, v]) => v !== undefined);
    if (!cambios.length) return;
    await db.query(`UPDATE incidencia_equipos SET ${cambios.map(([c]) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...cambios.map(([, v]) => (typeof v === 'boolean' ? Number(v) : v)), id], 'incidencias_equipos:actualizar');
  }

  // Miembros y supervisores se van con el equipo (llaves en cascada).
  async eliminar(id) {
    const r = await db.query('DELETE FROM incidencia_equipos WHERE id = ?', [id], 'incidencias_equipos:eliminar');
    return r.affectedRows;
  }

  // Cambia el equipo de lugar con su vecino y renumera, todo junto. Devuelve false si ya está en la punta.
  async mover(id, paso) {
    return db.transaccion(async (tx) => {
      const ids = (await tx.query('SELECT id FROM incidencia_equipos ORDER BY orden, nombre FOR UPDATE', [], 'incidencias_equipos:orden')).map(f => f.id);
      const i = ids.indexOf(id);
      const j = i + paso;
      if (i < 0 || j < 0 || j >= ids.length) return false;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      for (let n = 0; n < ids.length; n += 1) await tx.query('UPDATE incidencia_equipos SET orden = ? WHERE id = ?', [n + 1, ids[n]], 'incidencias_equipos:reordenar');
      return true;
    });
  }

  // Las tiendas de los miembros activos: las que el equipo puede verificar.
  async tiendasDeMiembros(equipoId) {
    return db.query(
      `SELECT DISTINCT t.id, t.codigo FROM incidencia_equipo_miembros m JOIN usuarios u ON u.id = m.usuario_id AND u.activo = 1
       JOIN asesores a ON a.usuario_id = u.id JOIN tiendas t ON t.id = a.tienda_id WHERE m.equipo_id = ? ORDER BY t.codigo`, [equipoId], 'incidencias_equipos:tiendas_de_miembros');
  }

  // `tabla`: 'miembros' o 'supervisores' (valores fijos del código, nunca de la petición).
  async agregar(tabla, equipoId, usuarioIds) {
    await db.transaccion(async (tx) => {
      for (const usuarioId of usuarioIds) {
        await tx.query(`INSERT IGNORE INTO incidencia_equipo_${tabla === 'supervisores' ? 'supervisores' : 'miembros'} (equipo_id, usuario_id) VALUES (?, ?)`, [equipoId, usuarioId], 'incidencias_equipos:agregar');
      }
    });
  }

  async quitar(tabla, equipoId, usuarioId) {
    const r = await db.query(`DELETE FROM incidencia_equipo_${tabla === 'supervisores' ? 'supervisores' : 'miembros'} WHERE equipo_id = ? AND usuario_id = ?`, [equipoId, usuarioId], 'incidencias_equipos:quitar');
    return r.affectedRows;
  }

  // Usuarios activos entre los pedidos; `supervisor`: solo los que pueden ver y asignar.
  async usuariosValidos(ids, { supervisor = false } = {}) {
    return db.query(
      `SELECT u.id, u.nombre FROM usuarios u WHERE u.activo = 1 AND u.id IN (?)${supervisor ? ` AND ${PUEDE_SUPERVISAR}` : ''}`,
      [ids], 'incidencias_equipos:usuarios_validos');
  }

  // Personas para elegir. `lista`: 'miembros' | 'supervisores'.
  async candidatos(equipoId, lista, { q, tiendaId, sinEquipo }) {
    const esSupervisor = lista === 'supervisores';
    const donde = ['u.activo = 1'];
    const params = [equipoId, equipoId];
    if (esSupervisor) donde.push(PUEDE_SUPERVISAR);
    else donde.push(conPermiso('u.rol_id', 'incidencias.ver'));
    if (q) { donde.push('(u.nombre LIKE ? OR u.email LIKE ?)'); const like = `%${String(q).replace(/[\\%_]/g, m => `\\${m}`)}%`; params.push(like, like); }
    if (tiendaId) { donde.push('a.tienda_id = ?'); params.push(tiendaId); }
    if (sinEquipo) donde.push(`NOT EXISTS (SELECT 1 FROM incidencia_equipo_${esSupervisor ? 'supervisores' : 'miembros'} z WHERE z.usuario_id = u.id)`);
    return db.query(
      `SELECT u.id, u.nombre, u.email, ro.nombre AS rol, CONCAT_WS(' · ', t.codigo, e.nombre) AS tienda,
         EXISTS (SELECT 1 FROM incidencia_equipo_${esSupervisor ? 'supervisores' : 'miembros'} y WHERE y.usuario_id = u.id AND y.equipo_id = ?) AS en_este,
         (SELECT COUNT(*) FROM incidencia_equipo_${esSupervisor ? 'supervisores' : 'miembros'} o WHERE o.usuario_id = u.id AND o.equipo_id <> ?) AS en_otros
       FROM usuarios u JOIN roles ro ON ro.id = u.rol_id
       LEFT JOIN asesores a ON a.usuario_id = u.id LEFT JOIN tiendas t ON t.id = a.tienda_id LEFT JOIN empresas e ON e.id = t.empresa_id
       WHERE ${donde.join(' AND ')} ORDER BY en_este, u.nombre LIMIT ${tiendaId ? 100 : 30}`, params, 'incidencias_equipos:candidatos');
  }

  async tiendasConAsesores() {
    return db.query(
      `SELECT t.id, t.codigo, e.nombre AS empresa FROM tiendas t JOIN empresas e ON e.id = t.empresa_id
       WHERE EXISTS (SELECT 1 FROM asesores a JOIN usuarios u ON u.id = a.usuario_id AND u.activo = 1 WHERE a.tienda_id = t.id) ORDER BY t.codigo`, [], 'incidencias_equipos:tiendas');
  }

  async sinSupervisor() {
    return db.query(
      `SELECT u.id, u.nombre, u.email, ro.nombre AS rol, CONCAT_WS(' · ', t.codigo, e.nombre) AS tienda
       FROM usuarios u JOIN roles ro ON ro.id = u.rol_id
       LEFT JOIN asesores a ON a.usuario_id = u.id LEFT JOIN tiendas t ON t.id = a.tienda_id LEFT JOIN empresas e ON e.id = t.empresa_id
       WHERE u.activo = 1 AND ${SOLO_REPORTA} AND ${SIN_SUPERVISOR} ORDER BY u.nombre`, [], 'incidencias_equipos:sin_supervisor');
  }
}

module.exports = new EquipoRepository();
