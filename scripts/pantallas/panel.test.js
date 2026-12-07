// scripts/pantallas/panel.test.js
// Pure helpers of the Pantallas panel. Run: node --test scripts/pantallas/
const test = require('node:test');
const assert = require('node:assert');

const panel = (ruta) => import(`../../public/modules/pantallas/js/utils/${ruta}`);

test('saving drops empty table rows without touching the form data', async () => {
  const { datosParaGuardar } = await panel('tablas.js');
  const campos = [{ k: 'filas', t: 'tabla', columnas: [{ k: 'nombre', t: 'text' }, { k: 'dia', t: 'select' }] }, { k: 'nota', t: 'text' }];
  const datos = { filas: [{ nombre: 'A', dia: 'Lunes' }, { nombre: '', dia: 'Lunes' }, { nombre: 'B', dia: '' }], nota: 'x' };
  assert.deepStrictEqual(datosParaGuardar(campos, datos), { filas: [datos.filas[0], datos.filas[2]], nota: 'x' });
  assert.strictEqual(datos.filas.length, 3);
});

test('pasted birthdays with impossible dates are reported, not counted', async () => {
  const { leerCumpleanos } = await panel('excel.js');
  const { validas, malas } = leerCumpleanos('Ana\t15/03/1990\nLuis\t12/25/1990\nEva\t0/5');
  assert.deepStrictEqual(validas.map(p => p.nombre), ['Ana']);
  assert.strictEqual(malas.length, 2);
});
