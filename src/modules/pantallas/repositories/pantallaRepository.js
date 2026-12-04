// src/modules/pantallas/repositories/pantallaRepository.js
const db = require('../../../config/database');

const COLUMNAS = 'p.id, p.nombre, p.slug, p.clave, p.descripcion, p.orientacion, p.tema, p.cinta, p.duracion_def, p.mostrar_reloj, p.creado_en';
const aPantalla = (f) => ({ ...f, mostrar_reloj: !!f.mostrar_reloj });

class PantallaRepository {
  async listar() {
    const filas = await db.query(
      `SELECT ${COLUMNAS}, (SELECT COUNT(*) FROM pantalla_contenido_destinos d WHERE d.pantalla_id = p.id) AS n_contenidos
       FROM pantallas p ORDER BY p.nombre`, [], 'pantallas:listar');
    return filas.map(aPantalla);
  }

  async obtener(id) {
    const [fila] = await db.query(`SELECT ${COLUMNAS} FROM pantallas p WHERE p.id = ?`, [id], 'pantallas:obtener');
    return fila ? aPantalla(fila) : null;
  }

  async obtenerPorSlug(slug) {
    const [fila] = await db.query(`SELECT ${COLUMNAS} FROM pantallas p WHERE p.slug = ?`, [slug], 'pantallas:por_slug');
    return fila ? aPantalla(fila) : null;
  }

  async ids() {
    return (await db.query('SELECT id FROM pantallas', [], 'pantallas:ids')).map(f => f.id);
  }

  async slugs(exceptoId = 0) {
    return new Set((await db.query('SELECT slug FROM pantallas WHERE id <> ?', [exceptoId], 'pantallas:slugs')).map(f => f.slug));
  }

  async crear(p) {
    const r = await db.query(
      `INSERT INTO pantallas (nombre, slug, clave, descripcion, orientacion, tema, cinta, duracion_def, mostrar_reloj)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.nombre, p.slug, p.clave, p.descripcion, p.orientacion, p.tema, p.cinta, p.duracion_def, p.mostrar_reloj ? 1 : 0], 'pantallas:crear');
    return r.insertId;
  }

  async actualizar(id, p) {
    await db.query(
      `UPDATE pantallas SET nombre = ?, slug = ?, descripcion = ?, orientacion = ?, tema = ?, cinta = ?, duracion_def = ?, mostrar_reloj = ?
       WHERE id = ?`,
      [p.nombre, p.slug, p.descripcion, p.orientacion, p.tema, p.cinta, p.duracion_def, p.mostrar_reloj ? 1 : 0, id], 'pantallas:actualizar');
  }

  async guardarCinta(id, cinta) {
    await db.query('UPDATE pantallas SET cinta = ? WHERE id = ?', [cinta, id], 'pantallas:cinta');
  }

  async guardarClave(id, clave) {
    await db.query('UPDATE pantallas SET clave = ? WHERE id = ?', [clave, id], 'pantallas:clave');
  }

  async eliminar(id) {
    await db.query('DELETE FROM pantallas WHERE id = ?', [id], 'pantallas:eliminar');
  }
}

module.exports = new PantallaRepository();
