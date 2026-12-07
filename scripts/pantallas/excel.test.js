// scripts/pantallas/excel.test.js
// Excel paste helpers, with the behaviour of the original panel. Run: node --test scripts/pantallas/
const test = require('node:test');
const assert = require('node:assert');
const cargar = () => import('../../public/modules/pantallas/js/utils/excel.js');

test('rows keep quoted line breaks and drop empty lines', async () => {
  const { filas } = await cargar();
  assert.deepStrictEqual(filas('a\t"b\nc"\r\n\r\nd\t""'), [['a', 'b\nc'], ['d', '']]);
});

test('dates and times in common formats', async () => {
  const { fecha, hora } = await cargar();
  assert.deepStrictEqual(['15/12/2026', '15-12-26', '2026-12-5', '15 dic 2026', '46371', 'x'].map(v => fecha(v)),
    ['2026-12-15', '2026-12-15', '2026-12-05', '2026-12-15', '2026-12-15', '']);
  assert.deepStrictEqual(['8:00', '2:30 pm', '12:00 a. m.', '0.5', '25:00'].map(hora), ['08:00', '14:30', '00:00', '12:00', '']);
});

test('columns: header row skipped, groups expanded and fixed options matched', async () => {
  const { aColumnas } = await cargar();
  const columnas = [
    { k: 'fecha', l: 'Fecha', t: 'date' },
    { k: 'talleres', l: 'Talleres', t: 'multi', op: '@talleres' },
    { k: 'estado', l: 'Estado', t: 'select', op: ['Pendiente', 'En proceso'], def: 'Pendiente' },
    { k: 'cantidad', l: 'Cant.', t: 'number' }
  ];
  const grupos = [{ nombre: 'Fábrica', talleres: ['Resina', 'Vidrio'] }];
  const salida = aColumnas('Fecha\tTalleres\tEstado\tCant.\n1/12/2026\tfabrica y Metal\ten pro\tQ1,200', columnas, { grupos });
  assert.deepStrictEqual(salida, [{ fecha: '2026-12-01', talleres: ['Resina', 'Vidrio', 'Metal'], estado: 'En proceso', cantidad: 1200 }]);
});

test('birthdays: header skipped, year dropped, unreadable rows reported', async () => {
  const { leerCumpleanos } = await cargar();
  const r = leerCumpleanos('Nombre\tFecha\tÁrea\nAna\t15/03/1990\tResina\nLuis\t15 de marzo\nEva\tnunca\tMetal\n\t1/2\tUV');
  assert.deepStrictEqual(r.validas, [{ nombre: 'Ana', dia: 15, mes: 3, area: 'Resina' }, { nombre: 'Luis', dia: 15, mes: 3, area: '' }]);
  assert.deepStrictEqual(r.malas, ['Eva nunca Metal', ' 1/2 UV']);
  assert.strictEqual(r.total, 4);
});
