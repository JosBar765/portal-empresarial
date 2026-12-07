// src/modules/incidencias/repositories/personalRepository.js
// Quién atiende y quién verifica: técnicos (con las tiendas que cubren) y verificadores (por tienda o por país).
const db = require('../../../config/database');

// Condición «el técnico `?` cubre la tienda `col`». Un `?`: el id del técnico.
const condicionCobertura = (col) => `EXISTS (
  SELECT 1 FROM incidencia_tecnicos tc JOIN usuarios ut ON ut.id = tc.usuario_id AND ut.activo = 1
  WHERE tc.usuario_id = ? AND tc.activo = 1
    AND (tc.todas_las_tiendas = 1 OR EXISTS (SELECT 1 FROM incidencia_tecnico_tiendas tt WHERE tt.usuario_id = tc.usuario_id AND tt.tienda_id = ${col}))
)`;

// Condición «el usuario `?` atiende la tienda `col`»: la cubre como técnico registrado, o NO está registrado como técnico y entonces
// el permiso «Atender incidencias» de su rol le basta para atender cualquier tienda (así, p. ej., el administrador no necesita darse de alta).
// Registrado pero desactivado no atiende nada. Dos `?` (el id, dos veces) si `col` es una columna; con `col = '?'`, [id, tienda, id].
const condicionAtiende = (col) => `(${condicionCobertura(col)} OR NOT EXISTS (SELECT 1 FROM incidencia_tecnicos tr WHERE tr.usuario_id = ?))`;

// Verificadores vigentes de la tienda `col`, de dos fuentes que se suman: los puestos a mano y los supervisores (con permiso de
// verificar) de los equipos activos que verifican las tiendas de sus miembros. `deQuien`: filtro opcional por persona.
const porTiendaManual = (col, deQuien = '') => `EXISTS (SELECT 1 FROM incidencia_verificadores v JOIN usuarios uv ON uv.id = v.usuario_id AND uv.activo = 1
  WHERE v.tienda_id = ${col}${deQuien ? ` AND v.usuario_id = ${deQuien}` : ''})`;

const EQUIPOS_QUE_VERIFICAN = `incidencia_equipos qv
  JOIN incidencia_equipo_supervisores sv ON sv.equipo_id = qv.id
  JOIN usuarios usv ON usv.id = sv.usuario_id AND usv.activo = 1
  JOIN incidencia_equipo_miembros mv ON mv.equipo_id = qv.id
  JOIN usuarios umv ON umv.id = mv.usuario_id AND umv.activo = 1
  JOIN asesores av ON av.usuario_id = mv.usuario_id`;
// Sin «ver» no podría abrir el módulo, y contarlo dejaría la tienda sin respaldo.
const tienePermiso = (codigo) => `EXISTS (SELECT 1 FROM rol_permisos rpv JOIN permisos pv ON pv.id = rpv.permiso_id AND pv.codigo = '${codigo}' WHERE rpv.rol_id = usv.rol_id)`;
const VERIFICA_POR_EQUIPO = `qv.activo = 1 AND qv.verifica_tiendas = 1 AND ${tienePermiso('incidencias.verificar')} AND ${tienePermiso('incidencias.ver')}`;

const porTiendaEquipo = (col, deQuien = '') => `EXISTS (SELECT 1 FROM ${EQUIPOS_QUE_VERIFICAN}
  WHERE ${VERIFICA_POR_EQUIPO} AND av.tienda_id = ${col}${deQuien ? ` AND sv.usuario_id = ${deQuien}` : ''})`;

// Condición «la tienda `col` está bajo la verificación del usuario `?`». Con una columna lleva tres `?`, todos el id del usuario;
// con `col = '?'` ver el orden en `verificaTienda`.
// Reglas: el verificador de la tienda (a mano o por equipo) manda; sin uno propio vale el del país; y si no hay verificador alguno
// (ni de la tienda ni del país), cualquiera con el permiso puede verificar (la pantalla de Configuración avisa de eso).
const condicionVerificador = (col) => `(
  ${porTiendaManual(col, '?')}
  OR ${porTiendaEquipo(col, '?')}
  OR (
    NOT ${porTiendaManual(col)}
    AND NOT ${porTiendaEquipo(col)}
    AND (
      EXISTS (SELECT 1 FROM incidencia_verificadores v JOIN tiendas tt ON tt.id = ${col} JOIN empresas ee ON ee.id = tt.empresa_id
              WHERE v.usuario_id = ? AND v.pais_id = ee.pais_id)
      OR NOT EXISTS (SELECT 1 FROM incidencia_verificadores v JOIN usuarios uv ON uv.id = v.usuario_id AND uv.activo = 1
                     JOIN tiendas tt ON tt.id = ${col} JOIN empresas ee ON ee.id = tt.empresa_id
                     WHERE v.pais_id = ee.pais_id)
    )
  )
)`;

class PersonalRepository {
  condicionCobertura(col) { return condicionCobertura(col); }
  condicionAtiende(col) { return condicionAtiende(col); }
  condicionVerificador(col) { return condicionVerificador(col); }

  // Una fila por supervisor, tienda y equipo que la cubre (para la pestaña Verificadores y el detalle del equipo).
  async verificadoresPorEquipo() {
    return db.query(
      `SELECT DISTINCT sv.usuario_id, usv.nombre, av.tienda_id, qv.id AS equipo_id, qv.nombre AS equipo, qv.orden
       FROM ${EQUIPOS_QUE_VERIFICAN} WHERE ${VERIFICA_POR_EQUIPO} AND av.tienda_id IS NOT NULL ORDER BY qv.orden, usv.nombre`,
      [], 'incidencias_personal:verificadores_equipo');
  }

  // ¿El técnico cubre la tienda? (la condición lleva primero el id del técnico y después la tienda)
  async tecnicoCubre(usuarioId, tiendaId, ejecutor = db) {
    const filas = await ejecutor.query(`SELECT 1 AS ok FROM DUAL WHERE ${condicionCobertura('?')}`, [usuarioId, tiendaId], 'incidencias_personal:tecnico_cubre');
    return filas.length > 0;
  }

  // ¿El usuario puede atender la tienda? (técnico que la cubre, o con el permiso y sin registro como técnico)
  async atiende(usuarioId, tiendaId, ejecutor = db) {
    const filas = await ejecutor.query(`SELECT 1 AS ok FROM DUAL WHERE ${condicionAtiende('?')}`, [usuarioId, tiendaId, usuarioId], 'incidencias_personal:atiende');
    return filas.length > 0;
  }

  // ¿Está registrado como técnico (activo o no)?
  async estaRegistrado(usuarioId, ejecutor = db) {
    const filas = await ejecutor.query('SELECT 1 AS ok FROM incidencia_tecnicos WHERE usuario_id = ?', [usuarioId], 'incidencias_personal:registrado');
    return filas.length > 0;
  }

  // ¿Esta tienda está bajo la verificación del usuario? (con la tienda como parámetro, la condición pide los ids en este orden)
  async verificaTienda(usuarioId, tiendaId, ejecutor = db) {
    const filas = await ejecutor.query(`SELECT 1 AS ok FROM DUAL WHERE ${condicionVerificador('?')}`,
      [tiendaId, usuarioId, tiendaId, usuarioId, tiendaId, tiendaId, tiendaId, usuarioId, tiendaId], 'incidencias_personal:verifica_tienda');
    return filas.length > 0;
  }

  // Técnicos activos que cubren la tienda; con `especialidadId`, solo los que la tienen.
  async tecnicosDeLaTienda(tiendaId, especialidadId = null) {
    const params = [tiendaId];
    let extra = '';
    if (especialidadId) { extra = ' AND EXISTS (SELECT 1 FROM incidencia_tecnico_especialidades te WHERE te.usuario_id = tc.usuario_id AND te.especialidad_id = ?)'; params.push(especialidadId); }
    const filas = await db.query(
      `SELECT tc.usuario_id AS id FROM incidencia_tecnicos tc JOIN usuarios u ON u.id = tc.usuario_id AND u.activo = 1
       WHERE tc.activo = 1 AND (tc.todas_las_tiendas = 1 OR EXISTS (SELECT 1 FROM incidencia_tecnico_tiendas tt WHERE tt.usuario_id = tc.usuario_id AND tt.tienda_id = ?))${extra}`,
      params, 'incidencias_personal:tecnicos_tienda');
    return filas.map(f => f.id);
  }

  // Quién verifica la tienda: los de la tienda (a mano o por equipo); sin ninguno, los del país; sin ninguno, quienes tengan el permiso.
  async verificadoresDe(tiendaId, ejecutor = db) {
    const propios = await ejecutor.query(
      `SELECT u.id, u.nombre FROM usuarios u WHERE u.activo = 1 AND (${porTiendaManual('?', 'u.id')} OR ${porTiendaEquipo('?', 'u.id')}) ORDER BY u.nombre`,
      [tiendaId, tiendaId], 'incidencias_personal:verificadores_tienda');
    if (propios.length) return { origen: 'tienda', personas: propios };
    const pais = await ejecutor.query(
      `SELECT DISTINCT u.id, u.nombre FROM incidencia_verificadores v JOIN usuarios u ON u.id = v.usuario_id AND u.activo = 1
       JOIN tiendas t ON t.id = ? JOIN empresas e ON e.id = t.empresa_id WHERE v.pais_id = e.pais_id`,
      [tiendaId], 'incidencias_personal:verificadores_pais');
    if (pais.length) return { origen: 'pais', personas: pais };
    const conPermiso = await ejecutor.query(
      `SELECT DISTINCT u.id, u.nombre FROM usuarios u JOIN rol_permisos rp ON rp.rol_id = u.rol_id
       JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'incidencias.verificar' WHERE u.activo = 1`,
      [], 'incidencias_personal:verificadores_permiso');
    return { origen: conPermiso.length ? 'permiso' : null, personas: conPermiso };
  }

  async nombresDeUsuarios(ids, ejecutor = db) {
    if (!ids.length) return new Map();
    const filas = await ejecutor.query('SELECT id, nombre FROM usuarios WHERE id IN (?)', [ids], 'incidencias_personal:nombres');
    return new Map(filas.map(f => [f.id, f.nombre]));
  }

  // Un técnico registrado y activo (para reasignar): devuelve su fila o null.
  async tecnicoActivo(usuarioId, ejecutor = db) {
    const filas = await ejecutor.query(
      `SELECT tc.usuario_id AS id, u.nombre FROM incidencia_tecnicos tc JOIN usuarios u ON u.id = tc.usuario_id AND u.activo = 1
       WHERE tc.usuario_id = ? AND tc.activo = 1`, [usuarioId], 'incidencias_personal:tecnico_activo');
    return filas[0] || null;
  }

  async especialidadesDe(usuarioId) {
    const filas = await db.query('SELECT especialidad_id FROM incidencia_tecnico_especialidades WHERE usuario_id = ?', [usuarioId], 'incidencias_personal:especialidades');
    return filas.map(f => f.especialidad_id);
  }

  // ¿La persona (activa) es de un rol que puede recibir incidencias que alguien le pasa?
  async esDestino(usuarioId, ejecutor = db) {
    const filas = await ejecutor.query(
      `SELECT u.id, u.nombre FROM usuarios u JOIN incidencia_roles_destino d ON d.rol_id = u.rol_id AND d.activo = 1 WHERE u.id = ? AND u.activo = 1`,
      [usuarioId], 'incidencias_personal:es_destino');
    return filas[0] || null;
  }

  // Personas activas de los roles destino, para elegir a quién pasarla (con su rol y si pueden atender).
  async personasDestino() {
    return db.query(
      `SELECT u.id, u.nombre, ro.nombre AS rol, d.orden,
              EXISTS (SELECT 1 FROM rol_permisos rp JOIN permisos p ON p.id = rp.permiso_id WHERE rp.rol_id = u.rol_id AND p.codigo = 'incidencias.resolver') AS puede_atender
       FROM usuarios u JOIN roles ro ON ro.id = u.rol_id JOIN incidencia_roles_destino d ON d.rol_id = u.rol_id AND d.activo = 1
       WHERE u.activo = 1 ORDER BY d.orden, ro.nombre, u.nombre`, [], 'incidencias_personal:personas_destino');
  }

  // Técnicos que cubren la tienda, para elegir a quién reasignar (con su carga abierta).
  async tecnicosParaReasignar(tiendaId) {
    return db.query(
      `SELECT tc.usuario_id AS id, u.nombre,
              (SELECT COUNT(*) FROM incidencias i WHERE i.tecnico_id = tc.usuario_id AND i.estado IN ('en_proceso','en_espera','correccion_pedida')) AS abiertas,
              (SELECT GROUP_CONCAT(e.nombre ORDER BY e.orden SEPARATOR ', ') FROM incidencia_tecnico_especialidades te JOIN incidencia_especialidades e ON e.id = te.especialidad_id WHERE te.usuario_id = tc.usuario_id) AS especialidades
       FROM incidencia_tecnicos tc JOIN usuarios u ON u.id = tc.usuario_id AND u.activo = 1
       WHERE tc.activo = 1 AND (tc.todas_las_tiendas = 1 OR EXISTS (SELECT 1 FROM incidencia_tecnico_tiendas tt WHERE tt.usuario_id = tc.usuario_id AND tt.tienda_id = ?))
       ORDER BY u.nombre`,
      [tiendaId], 'incidencias_personal:para_reasignar');
  }
}

module.exports = new PersonalRepository();
