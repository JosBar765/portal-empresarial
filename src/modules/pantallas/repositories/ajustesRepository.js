// src/modules/pantallas/repositories/ajustesRepository.js
const db = require('../../../config/database');

class AjustesRepository {
  async leer() {
    const filas = await db.query('SELECT clave, valor FROM pantalla_ajustes', [], 'pantallas_ajustes:leer');
    return Object.fromEntries(filas.map(f => [f.clave, f.valor]));
  }

  async guardar(pares) {
    if (!pares.length) return;
    await db.query(
      `INSERT INTO pantalla_ajustes (clave, valor) VALUES ${pares.map(() => '(?, ?)').join(', ')}
       ON DUPLICATE KEY UPDATE valor = VALUES(valor)`, pares.flat(), 'pantallas_ajustes:guardar');
  }
}

module.exports = new AjustesRepository();
