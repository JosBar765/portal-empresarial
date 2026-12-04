// src/modules/pantallas/repositories/cumpleanosRepository.js
const db = require('../../../config/database');

const valores = (c) => [c.nombre, c.dia, c.mes, c.area];
const LOTE = 500;

class CumpleanosRepository {
  async listar() {
    return db.query('SELECT id, nombre, dia, mes, area FROM pantalla_cumpleanos ORDER BY mes, dia, nombre', [], 'pantallas_cumple:listar');
  }

  async obtener(id) {
    const [fila] = await db.query('SELECT id, nombre, dia, mes, area FROM pantalla_cumpleanos WHERE id = ?', [id], 'pantallas_cumple:obtener');
    return fila || null;
  }

  async crear(c) {
    const r = await db.query('INSERT INTO pantalla_cumpleanos (nombre, dia, mes, area) VALUES (?, ?, ?, ?)', valores(c), 'pantallas_cumple:crear');
    return r.insertId;
  }

  async importar(filas, reemplazar) {
    await db.transaccion(async tx => {
      if (reemplazar) await tx.query('DELETE FROM pantalla_cumpleanos', [], 'pantallas_cumple:vaciar');
      for (let i = 0; i < filas.length; i += LOTE) {
        const lote = filas.slice(i, i + LOTE);
        await tx.query(
          `INSERT INTO pantalla_cumpleanos (nombre, dia, mes, area) VALUES ${lote.map(() => '(?, ?, ?, ?)').join(', ')}`,
          lote.flatMap(valores), 'pantallas_cumple:importar');
      }
    });
  }

  async actualizar(id, c) {
    await db.query('UPDATE pantalla_cumpleanos SET nombre = ?, dia = ?, mes = ?, area = ? WHERE id = ?', [...valores(c), id], 'pantallas_cumple:actualizar');
  }

  async eliminar(id) {
    await db.query('DELETE FROM pantalla_cumpleanos WHERE id = ?', [id], 'pantallas_cumple:eliminar');
  }
}

module.exports = new CumpleanosRepository();
