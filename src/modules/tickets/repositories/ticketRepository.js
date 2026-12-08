// src/modules/tickets/repositories/ticketRepository.js
const db = require('../../../config/database');

const CAMPOS_ACTUALIZABLES = new Set([
  'estado', 'tecnico_id', 'prioridad', 'varios_afectados', 'vence_tomar', 'vence_resolver', 'minutos_restantes', 'espera_motivo_id',
  'espera_revisar', 'modalidad', 'causa_id', 'solucion', 'repuestos', 'calificacion', 'duplicado_de', 'reaperturas', 'telefono', 'anydesk',
  'ubicacion', 'tomado_en', 'resuelto_en', 'cerrado_en', 'firma_url', 'firma_nombre', 'firmado_en'
]);

const FROM_TICKET = `FROM tickets t
  JOIN ticket_categorias c ON c.id = t.categoria_id
  JOIN ticket_sedes s ON s.id = t.sede_id
  LEFT JOIN ticket_areas a ON a.id = t.area_id
  LEFT JOIN usuarios tec ON tec.id = t.tecnico_id`;

const COLUMNAS = `t.*, c.nombre AS categoria, c.tipo, c.requiere_aprobacion, s.nombre AS sede, s.atencion, a.nombre AS area,
  tec.nombre AS tecnico,
  (SELECT COUNT(*) FROM ticket_afectados f WHERE f.ticket_id = t.id) AS afectados,
  (SELECT v.programada_para FROM ticket_visitas v WHERE v.ticket_id = t.id AND v.situacion = 'programada' ORDER BY v.id DESC LIMIT 1) AS visita`;

const como = (texto) => `%${String(texto).replace(/[\\%_]/g, '\\$&')}%`;

class TicketRepository {
  // Un número por año, sin huecos por choques: la fila del contador queda bloqueada hasta que termina la transacción.
  async siguienteCorrelativo(tx, anio) {
    await tx.query(
      'INSERT INTO ticket_correlativos (anio, ultimo) VALUES (?, LAST_INSERT_ID(1)) ON DUPLICATE KEY UPDATE ultimo = LAST_INSERT_ID(ultimo + 1)',
      [anio], 'tickets:correlativo');
    const [{ n }] = await tx.query('SELECT LAST_INSERT_ID() AS n', [], 'tickets:correlativo_leer');
    return `IT-${anio}-${String(n).padStart(4, '0')}`;
  }

  async insertar(tx, datos) {
    const columnas = Object.keys(datos);
    const r = await tx.query(
      `INSERT INTO tickets (${columnas.map(c => `\`${c}\``).join(', ')}) VALUES (?)`,
      [columnas.map(c => datos[c])], 'tickets:insertar');
    return r.insertId;
  }

  // Cambia solo si sigue como lo vio quien actúa (estado y, si se da, técnico). Devuelve 1 o 0.
  async actualizarSi(tx, id, { estado, tecnicoId }, campos) {
    const claves = Object.keys(campos);
    if (claves.some(k => !CAMPOS_ACTUALIZABLES.has(k))) throw new Error('Campo no actualizable de tickets.');
    const sets = [...claves.map(k => `\`${k}\` = ?`), 'actualizado_en = NOW()'].join(', ');
    const r = await tx.query(
      `UPDATE tickets SET ${sets} WHERE id = ? AND estado = ? AND tecnico_id <=> ?`,
      [...claves.map(k => campos[k]), id, estado, tecnicoId], 'tickets:actualizar');
    return r.affectedRows;
  }

  async obtener(id) {
    const filas = await db.query(`SELECT ${COLUMNAS} ${FROM_TICKET} WHERE t.id = ?`, [id], 'tickets:obtener');
    return filas[0] || null;
  }

  async referencia(id) {
    const filas = await db.query('SELECT id, correlativo FROM tickets WHERE id = ?', [id], 'tickets:referencia');
    return filas[0] || null;
  }

  async porCorrelativo(correlativo) {
    const filas = await db.query('SELECT id, correlativo, estado FROM tickets WHERE correlativo = ?', [correlativo], 'tickets:por_correlativo');
    return filas[0] || null;
  }

  // `f`: { mios, soloCompras, estados, sedeId, categoriaId, prioridad, tecnicoId, sinTecnico, q, solicitanteId, exceptoId, limite }
  listar(f) {
    const donde = [];
    const params = [];
    if (f.mios) {
      donde.push('(t.solicitante_id = ? OR t.creado_por = ? OR EXISTS (SELECT 1 FROM ticket_afectados f WHERE f.ticket_id = t.id AND f.usuario_id = ?))');
      params.push(f.mios, f.mios, f.mios);
    }
    if (f.soloCompras) donde.push('c.requiere_aprobacion = 1');
    if (f.soloRechazadas) donde.push("EXISTS (SELECT 1 FROM ticket_eventos e WHERE e.ticket_id = t.id AND e.tipo = 'rechazo')");
    if (f.remotas) donde.push("t.sede_id IN (SELECT id FROM ticket_sedes WHERE atencion = 'remota')");
    if (f.estados) { donde.push('t.estado IN (?)'); params.push(f.estados); }
    if (f.sedeId) { donde.push('t.sede_id = ?'); params.push(f.sedeId); }
    if (f.categoriaId) { donde.push('t.categoria_id = ?'); params.push(f.categoriaId); }
    if (f.prioridad) { donde.push('t.prioridad = ?'); params.push(f.prioridad); }
    if (f.sinTecnico) donde.push('t.tecnico_id IS NULL');
    if (f.tecnicoId) { donde.push('t.tecnico_id = ?'); params.push(f.tecnicoId); }
    if (f.solicitanteId) { donde.push('t.solicitante_id = ?'); params.push(f.solicitanteId); }
    if (f.exceptoId) { donde.push('t.id <> ?'); params.push(f.exceptoId); }
    if (f.q) {
      const anydesk = f.mios ? '(t.anydesk LIKE ? AND (t.solicitante_id = ? OR t.creado_por = ?))' : 't.anydesk LIKE ?';
      donde.push(`(t.correlativo LIKE ? OR t.asunto LIKE ? OR t.solicitante_nombre LIKE ? OR ${anydesk})`);
      params.push(como(f.q), como(f.q), como(f.q), como(f.q), ...(f.mios ? [f.mios, f.mios] : []));
    }
    // Primero lo que vence antes; lo que no tiene plazo, por llegada.
    return db.query(
      `SELECT ${COLUMNAS} ${FROM_TICKET} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''}
       ORDER BY t.estado IN ('cerrado','anulado'), t.vence_resolver IS NULL, t.vence_resolver, t.id DESC LIMIT ?`,
      [...params, f.limite || 200], 'tickets:listar');
  }

  async contadores() {
    const [fila] = await db.query(
      `SELECT
         SUM(estado = 'nuevo') AS sin_tomar,
         SUM(estado IN ('en_atencion','visita_programada')) AS en_atencion,
         SUM(estado = 'en_espera') AS en_espera,
         SUM((estado = 'nuevo' AND vence_tomar < NOW()) OR (estado IN ('en_atencion','visita_programada') AND vence_resolver < NOW())) AS vencidos,
         SUM(estado = 'por_aprobar') AS por_aprobar,
         (SELECT COUNT(*) FROM ticket_visitas v WHERE v.situacion = 'programada' AND DATE(v.programada_para) = CURRENT_DATE) AS visitas_hoy
       FROM tickets`, [], 'tickets:contadores');
    return Object.fromEntries(Object.entries(fila).map(([k, v]) => [k, Number(v || 0)]));
  }

  async reportesRecientes(usuarioId) {
    const [{ n }] = await db.query('SELECT COUNT(*) AS n FROM tickets WHERE creado_por = ? AND creado_en >= NOW() - INTERVAL 1 DAY', [usuarioId], 'tickets:recientes');
    return n;
  }

  // Fallas abiertas del último día en la misma sede y categoría: candidatas a «A mí también».
  similares(sedeId, categoriaId, usuarioId) {
    return db.query(
      `SELECT t.id, t.correlativo, t.asunto, t.estado, t.prioridad, t.creado_en, tec.nombre AS tecnico,
         (SELECT COUNT(*) FROM ticket_afectados f WHERE f.ticket_id = t.id) AS afectados
       FROM tickets t JOIN ticket_categorias c ON c.id = t.categoria_id AND c.tipo = 'falla'
       LEFT JOIN usuarios tec ON tec.id = t.tecnico_id
       WHERE t.sede_id = ? AND t.categoria_id = ? AND t.estado IN ('nuevo','en_atencion','visita_programada','en_espera')
         AND t.creado_en >= NOW() - INTERVAL 1 DAY AND NOT (t.solicitante_id <=> ?)
       ORDER BY t.id DESC LIMIT 3`, [sedeId, categoriaId, usuarioId], 'tickets:similares');
  }

  // La misma ventana que `similares`: «A mí también» no sirve para abrir un ticket cualquiera por su número.
  async admiteAfectados(id) {
    const filas = await db.query(
      `SELECT 1 FROM tickets t JOIN ticket_categorias c ON c.id = t.categoria_id AND c.tipo = 'falla'
       WHERE t.id = ? AND t.estado IN ('nuevo','en_atencion','visita_programada','en_espera') AND t.creado_en >= NOW() - INTERVAL 1 DAY`,
      [id], 'tickets:admite_afectados');
    return filas.length > 0;
  }

  async esAfectado(ticketId, usuarioId) {
    const filas = await db.query('SELECT 1 FROM ticket_afectados WHERE ticket_id = ? AND usuario_id = ?', [ticketId, usuarioId], 'tickets:es_afectado');
    return filas.length > 0;
  }

  async afectados(ticketId) {
    const filas = await db.query('SELECT usuario_id FROM ticket_afectados WHERE ticket_id = ?', [ticketId], 'tickets:afectados');
    return filas.map(f => f.usuario_id);
  }

  agregarAfectado(tx, ticketId, usuarioId) {
    return tx.query('INSERT IGNORE INTO ticket_afectados (ticket_id, usuario_id) VALUES (?, ?)', [ticketId, usuarioId], 'tickets:agregar_afectado');
  }

  async insertarEvento(tx, { ticketId, tipo, usuarioId = null, texto = null, datos = null, interno = false }) {
    const r = await tx.query(
      'INSERT INTO ticket_eventos (ticket_id, tipo, usuario_id, texto, datos, interno) VALUES (?, ?, ?, ?, ?, ?)',
      [ticketId, tipo, usuarioId, texto, datos ? JSON.stringify(datos) : null, interno ? 1 : 0], 'tickets:evento');
    return r.insertId;
  }

  eventos(ticketId, conInternos) {
    return db.query(
      `SELECT e.id, e.tipo, e.texto, e.interno, e.creado_en, u.nombre AS usuario FROM ticket_eventos e
       LEFT JOIN usuarios u ON u.id = e.usuario_id
       WHERE e.ticket_id = ? ${conInternos ? '' : 'AND e.interno = 0'} ORDER BY e.id`, [ticketId], 'tickets:eventos');
  }

  insertarArchivos(tx, ticketId, eventoId, etapa, archivos, usuarioId) {
    if (!archivos.length) return null;
    return tx.query(
      'INSERT INTO ticket_archivos (ticket_id, evento_id, etapa, url, nombre, subido_por) VALUES ?',
      [archivos.map(a => [ticketId, eventoId, etapa, a.url, a.nombre, usuarioId])], 'tickets:archivos_nuevos');
  }

  archivos(ticketId, conInternos) {
    return db.query(
      `SELECT f.id, f.evento_id, f.etapa, f.url, f.nombre, f.creado_en FROM ticket_archivos f
       LEFT JOIN ticket_eventos e ON e.id = f.evento_id
       WHERE f.ticket_id = ? ${conInternos ? '' : 'AND COALESCE(e.interno, 0) = 0'} ORDER BY f.id`, [ticketId], 'tickets:archivos');
  }

  visitas(ticketId) {
    return db.query(
      `SELECT v.id, v.programada_para, v.situacion, u.nombre AS tecnico, l.texto AS motivo FROM ticket_visitas v
       JOIN usuarios u ON u.id = v.tecnico_id LEFT JOIN ticket_listas l ON l.id = v.motivo_id
       WHERE v.ticket_id = ? ORDER BY v.id DESC`, [ticketId], 'tickets:visitas');
  }

  agenda({ desde, hasta, tecnicoId, sedeId }) {
    const donde = ['v.programada_para >= ?', 'v.programada_para < DATE_ADD(?, INTERVAL 1 DAY)', "v.situacion <> 'cancelada'"];
    const params = [desde, hasta];
    if (tecnicoId) { donde.push('v.tecnico_id = ?'); params.push(tecnicoId); }
    if (sedeId) { donde.push('t.sede_id = ?'); params.push(sedeId); }
    return db.query(
      `SELECT v.id, v.programada_para, v.situacion, v.tecnico_id, u.nombre AS tecnico, t.id AS ticket_id, t.correlativo, t.asunto,
         t.solicitante_nombre, t.telefono, s.nombre AS sede, a.nombre AS area
       FROM ticket_visitas v JOIN tickets t ON t.id = v.ticket_id JOIN usuarios u ON u.id = v.tecnico_id
       JOIN ticket_sedes s ON s.id = t.sede_id LEFT JOIN ticket_areas a ON a.id = t.area_id
       WHERE ${donde.join(' AND ')} ORDER BY v.programada_para LIMIT 500`, params, 'tickets:agenda');
  }

  insertarVisita(tx, ticketId, tecnicoId, programadaPara) {
    return tx.query('INSERT INTO ticket_visitas (ticket_id, tecnico_id, programada_para) VALUES (?, ?, ?)', [ticketId, tecnicoId, programadaPara], 'tickets:visita_nueva');
  }

  // Al resolver o pausar: la visita pendiente cuenta como hecha solo si se atendió en persona y ya llegó su día.
  concluirVisita(tx, ticketId, ahora, presencial = true) {
    return tx.query(
      "UPDATE ticket_visitas SET situacion = IF(? = 1 AND DATE(programada_para) <= DATE(?), 'hecha', 'cancelada') WHERE ticket_id = ? AND situacion = 'programada'",
      [presencial ? 1 : 0, ahora, ticketId], 'tickets:visita_concluir'
    );
  }

  // Cierra la visita que estuviera pendiente (hecha, no hecha o cancelada).
  terminarVisita(tx, ticketId, situacion, motivoId = null) {
    return tx.query("UPDATE ticket_visitas SET situacion = ?, motivo_id = ? WHERE ticket_id = ? AND situacion = 'programada'", [situacion, motivoId, ticketId], 'tickets:visita_terminar');
  }

  pasarVisita(tx, ticketId, tecnicoId) {
    return tx.query("UPDATE ticket_visitas SET tecnico_id = ? WHERE ticket_id = ? AND situacion = 'programada'", [tecnicoId, ticketId], 'tickets:visita_pasar');
  }

  // Marca que ya se avisó de ese plazo; devuelve si fue la primera vez. `columna` sale de una lista fija.
  async marcarAviso(id, columna, vence) {
    if (!['aviso_tomar', 'aviso_por_vencer', 'aviso_vencido'].includes(columna)) throw new Error('Columna de aviso desconocida.');
    const hecho = await db.query(
      `UPDATE tickets SET ${columna} = ?, actualizado_en = actualizado_en WHERE id = ? AND (${columna} IS NULL OR ${columna} <> ?)`,
      [vence, id, vence], 'tickets:marcar_aviso');
    return hecho.affectedRows > 0;
  }

  resueltos() {
    return db.query("SELECT id, correlativo, solicitante_id, tecnico_id, resuelto_en FROM tickets WHERE estado = 'resuelto' LIMIT 500", [], 'tickets:resueltos');
  }

  // Claves de operación: un reintento devuelve lo que ya se hizo. Se guardan dentro de la transacción de la operación.
  async resultadoDe(llave) {
    const filas = await db.query('SELECT resultado FROM idempotency_keys WHERE idempotency_key = ?', [llave], 'tickets:clave');
    if (!filas[0]) return null;
    return typeof filas[0].resultado === 'string' ? JSON.parse(filas[0].resultado) : filas[0].resultado;
  }

  registrarOperacion(tx, llave, endpoint, resultado) {
    return tx.query('INSERT INTO idempotency_keys (idempotency_key, endpoint, resultado) VALUES (?, ?, ?)', [llave, endpoint, JSON.stringify(resultado)], 'tickets:clave_nueva');
  }
}

module.exports = new TicketRepository();
