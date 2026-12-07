// src/modules/pantallas/repositories/contenidoRepository.js
const db = require('../../../config/database');

const COLUMNAS = `id, tipo, titulo, datos, duracion, orden, activo, todas, desde, hasta, dias, hora_desde, hora_hasta,
  autor, creado_por, actualizado_en`;

function leerDatos(texto) {
  try { return JSON.parse(texto || '{}'); } catch { return {}; }
}

const aContenido = (f, pantallas) => ({
  ...f,
  datos: leerDatos(f.datos),
  activo: !!f.activo,
  todas: !!f.todas,
  dias: f.dias ? f.dias.split(',').map(Number) : [],
  pantallas
});

const valores = (c) => [
  c.tipo, c.titulo, JSON.stringify(c.datos), c.duracion, c.orden, c.activo ? 1 : 0, c.todas ? 1 : 0,
  c.desde, c.hasta, c.dias.length ? c.dias.join(',') : null, c.hora_desde, c.hora_hasta, c.autor
];

class ContenidoRepository {
  async listar() {
    const filas = await db.query(`SELECT ${COLUMNAS} FROM pantalla_contenidos ORDER BY orden, id DESC`, [], 'pantallas_contenidos:listar');
    const destinos = await db.query('SELECT contenido_id, pantalla_id FROM pantalla_contenido_destinos', [], 'pantallas_contenidos:destinos');
    const porContenido = new Map();
    for (const d of destinos) {
      if (!porContenido.has(d.contenido_id)) porContenido.set(d.contenido_id, []);
      porContenido.get(d.contenido_id).push(d.pantalla_id);
    }
    return filas.map(f => aContenido(f, porContenido.get(f.id) || []));
  }

  // Lo encendido que sale en una pantalla, en el orden en que rota.
  async listarParaPantalla(pantallaId) {
    const filas = await db.query(
      `SELECT ${COLUMNAS} FROM pantalla_contenidos c WHERE c.activo = 1 AND (c.todas = 1 OR EXISTS
         (SELECT 1 FROM pantalla_contenido_destinos d WHERE d.contenido_id = c.id AND d.pantalla_id = ?))
       ORDER BY c.orden, c.id DESC`, [pantallaId], 'pantallas_contenidos:para_pantalla');
    return filas.map(f => aContenido(f, []));
  }

  async obtener(id) {
    const [fila] = await db.query(`SELECT ${COLUMNAS} FROM pantalla_contenidos WHERE id = ?`, [id], 'pantallas_contenidos:obtener');
    if (!fila) return null;
    const destinos = await db.query('SELECT pantalla_id FROM pantalla_contenido_destinos WHERE contenido_id = ?', [id], 'pantallas_contenidos:destinos_de');
    return aContenido(fila, destinos.map(d => d.pantalla_id));
  }

  async _guardarDestinos(tx, id, pantallas) {
    await tx.query('DELETE FROM pantalla_contenido_destinos WHERE contenido_id = ?', [id], 'pantallas_contenidos:quitar_destinos');
    if (!pantallas.length) return;
    await tx.query(
      `INSERT INTO pantalla_contenido_destinos (contenido_id, pantalla_id) VALUES ${pantallas.map(() => '(?, ?)').join(', ')}`,
      pantallas.flatMap(p => [id, p]), 'pantallas_contenidos:poner_destinos');
  }

  async crear(c, creadoPor) {
    return db.transaccion(async tx => {
      const r = await tx.query(
        `INSERT INTO pantalla_contenidos (tipo, titulo, datos, duracion, orden, activo, todas, desde, hasta, dias, hora_desde, hora_hasta, autor, creado_por)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...valores(c), creadoPor], 'pantallas_contenidos:crear');
      await this._guardarDestinos(tx, r.insertId, c.pantallas);
      return r.insertId;
    });
  }

  async actualizar(id, c) {
    await db.transaccion(async tx => {
      await tx.query(
        `UPDATE pantalla_contenidos SET tipo = ?, titulo = ?, datos = ?, duracion = ?, orden = ?, activo = ?, todas = ?, desde = ?,
         hasta = ?, dias = ?, hora_desde = ?, hora_hasta = ?, autor = ?, actualizado_en = CURRENT_TIMESTAMP WHERE id = ?`,
        [...valores(c), id], 'pantallas_contenidos:actualizar');
      await this._guardarDestinos(tx, id, c.pantallas);
    });
  }

  async cambiarActivo(id, activo) {
    await db.query('UPDATE pantalla_contenidos SET activo = ? WHERE id = ?', [activo ? 1 : 0, id], 'pantallas_contenidos:activo');
  }

  async guardarOrden(filas) {
    await db.transaccion(async tx => {
      for (const f of filas) await tx.query('UPDATE pantalla_contenidos SET orden = ? WHERE id = ?', [f.orden, f.id], 'pantallas_contenidos:orden');
    });
  }

  // La condición va en el DELETE para que no se borre uno que alguien acaba de encender.
  async eliminarApagado(id) {
    const r = await db.query('DELETE FROM pantalla_contenidos WHERE id = ? AND activo = 0', [id], 'pantallas_contenidos:eliminar');
    return r.affectedRows > 0;
  }

  async usaArchivo(url) {
    const filas = await db.query('SELECT 1 AS ok FROM pantalla_contenidos WHERE INSTR(datos, ?) > 0 LIMIT 1', [url], 'pantallas_contenidos:usa_archivo');
    return filas.length > 0;
  }
}

module.exports = new ContenidoRepository();
