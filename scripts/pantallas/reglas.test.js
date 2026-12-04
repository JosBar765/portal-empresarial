// scripts/pantallas/reglas.test.js
// Pure rules of the Pantallas module, taken from the original server. Run: node --test scripts/pantallas/
const test = require('node:test');
const assert = require('node:assert');
const r = require('../../src/modules/pantallas/services/reglas');

const persona = (extra = {}) => ({ id: 7, esAdmin: false, puedeEditar: true, pantallas: [1, 2], ...extra });
const contenido = (extra = {}) => ({ todas: false, pantallas: [1], creado_por: 99, ...extra });

test('actor: permissions decide the level', () => {
  const admin = r.actorDe({ id: 1, nombre: 'A', permissions: ['pantallas.ver', 'pantallas.administrar'] }, null, [], [5, 6]);
  assert.deepStrictEqual([admin.esAdmin, admin.puedeEditar, admin.permisoCumple, admin.pantallas], [true, true, 'completo', [5, 6]]);

  const editor = r.actorDe({ id: 2, nombre: 'E', permissions: ['pantallas.ver', 'pantallas.editar'] }, 'agregar', [5], [5, 6]);
  assert.deepStrictEqual([editor.esAdmin, editor.puedeEditar, editor.permisoCumple, editor.pantallas], [false, true, 'agregar', [5]]);

  // Without a row the person cannot touch birthdays.
  assert.strictEqual(r.actorDe({ id: 3, permissions: ['pantallas.ver', 'pantallas.editar'] }, null, [], []).permisoCumple, 'ninguno');
  // Read-only people never add, whatever the stored level says.
  assert.strictEqual(r.actorDe({ id: 4, permissions: ['pantallas.ver'] }, 'completo', [], []).permisoCumple, 'ninguno');
});

test('see: assigned screens, "todas", or own draft', () => {
  assert.ok(r.puedeVer(persona({ esAdmin: true, pantallas: [] }), contenido({ pantallas: [9] })));
  assert.ok(r.puedeVer(persona(), contenido({ pantallas: [2, 9] })));
  assert.ok(!r.puedeVer(persona(), contenido({ pantallas: [9] })));
  assert.ok(r.puedeVer(persona(), contenido({ todas: true, pantallas: [] })));
  assert.ok(!r.puedeVer(persona({ pantallas: [] }), contenido({ todas: true, pantallas: [] })));
  assert.ok(r.puedeVer(persona(), contenido({ pantallas: [], creado_por: 7 })));
  assert.ok(!r.puedeVer(persona(), contenido({ pantallas: [] })));
});

test('modify: every screen of the content must be assigned', () => {
  assert.ok(r.puedeModificar(persona({ esAdmin: true }), contenido({ todas: true })));
  assert.ok(r.puedeModificar(persona(), contenido({ pantallas: [1, 2] })));
  assert.ok(!r.puedeModificar(persona(), contenido({ pantallas: [1, 9] })));
  assert.ok(!r.puedeModificar(persona(), contenido({ todas: true, pantallas: [] })));
  assert.ok(r.puedeModificar(persona(), contenido({ pantallas: [], creado_por: 7 })));
  assert.ok(!r.puedeModificar(persona({ puedeEditar: false }), contenido({ pantallas: [1] })));
});

test('requested screens: a non admin cannot reach foreign screens', () => {
  assert.doesNotThrow(() => r.validarDestinos(persona({ esAdmin: true }), { todas: true, pantallas: [9] }));
  assert.doesNotThrow(() => r.validarDestinos(persona(), { todas: false, pantallas: [1] }));
  assert.throws(() => r.validarDestinos(persona(), { todas: true, pantallas: [] }), { status: 403 });
  assert.throws(() => r.validarDestinos(persona(), { todas: false, pantallas: [1, 9] }), { status: 403 });
});

test('birthday levels', () => {
  assert.doesNotThrow(() => r.exigirCumple({ permisoCumple: 'agregar' }, 'agregar'));
  assert.throws(() => r.exigirCumple({ permisoCumple: 'agregar' }, 'completo'), { status: 403 });
  assert.throws(() => r.exigirCumple({ permisoCumple: 'ninguno' }, 'agregar'), { status: 403 });
});

test('content is normalized like the original', () => {
  const c = r.normalizarContenido({
    tipo: 'anuncio', titulo: '', datos: { a: 1 }, duracion: 1000, orden: 'x', desde: '2026-02-30', hasta: '2026-03-01',
    dias: [1, 1, 7, 3], hora_desde: '08:00', hora_hasta: '8', pantallas: ['2', 2, 'x']
  });
  assert.deepStrictEqual(c, {
    tipo: 'anuncio', titulo: 'Sin título', datos: { a: 1 }, duracion: 300, orden: 0, activo: true, todas: false,
    desde: null, hasta: '2026-03-01', dias: [1, 3], hora_desde: '08:00', hora_hasta: null, pantallas: [2]
  });
  assert.strictEqual(r.normalizarContenido({ tipo: 'imagen', duracion: 1 }).duracion, 3);
  assert.strictEqual(r.normalizarContenido({ tipo: 'imagen', activo: false }).activo, false);
  assert.throws(() => r.normalizarContenido({ tipo: 'otro' }), { status: 400 });
});

test('screen is normalized like the original', () => {
  assert.deepStrictEqual(r.normalizarPantalla({ duracion_def: 1, tema: 'rojo' }), {
    nombre: 'Pantalla', descripcion: null, orientacion: 'horizontal', tema: '#C8102E', cinta: null, duracion_def: 5, mostrar_reloj: true
  });
  assert.strictEqual(r.normalizarPantalla({}).duracion_def, 12);
  assert.strictEqual(r.slugify('  Área de Producción #2 '), 'area-de-produccion-2');
  assert.strictEqual(r.slugify('***'), 'pantalla');
  assert.strictEqual(r.slugLibre('Planta', new Set(['planta', 'planta-2'])), 'planta-3');
  // /tv/comun y /tv/js son carpetas de la televisión.
  assert.strictEqual(r.slugLibre('Comun', new Set()), 'comun-2');
  assert.strictEqual(r.slugLibre('JS', new Set()), 'js-2');
});

test('birthday rows', () => {
  assert.deepStrictEqual(r.normalizarCumple({ nombre: ' Ana ', dia: '5', mes: 3 }), { nombre: 'Ana', dia: 5, mes: 3, area: null });
  assert.throws(() => r.normalizarCumple({ nombre: ' ', dia: 1, mes: 1 }), /nombre/);
  assert.throws(() => r.normalizarCumple({ nombre: 'Ana', dia: 32, mes: 1 }), /Ana/);
  assert.throws(() => r.normalizarCumple({ nombre: 'Ana', dia: 1.5, mes: 1 }), /Ana/);
});

test('settings: workshops, locations and categories', () => {
  const a = r.normalizarAjustes({
    talleres: ['Vidrio', ' Metal '],
    grupos: [{ nombre: 'Fábrica', talleres: ['Resina', 'Resina'] }, { nombre: 'fábrica', talleres: ['X'] }, { nombre: 'Vacío', talleres: [] }],
    ubicaciones: { grupos: [{ nombre: 'Bodega', ubicaciones: ['A1'] }], sueltas: ['A1', 'B2'] },
    categorias: [{ nombre: 'RRHH', color: 'azul', icono: '1' }, { nombre: 'rrhh' }]
  });
  assert.deepStrictEqual(a.grupos, [{ nombre: 'Fábrica', talleres: ['Resina'] }]);
  assert.deepStrictEqual(a.talleres, ['Resina', 'Vidrio', 'Metal']);
  assert.deepStrictEqual(a.ubicaciones, { grupos: [{ nombre: 'Bodega', ubicaciones: ['A1'] }], sueltas: ['B2'] });
  assert.deepStrictEqual(a.categorias, [{ nombre: 'RRHH', color: '', icono: 'megafono' }]);
  // Only what was sent is changed.
  assert.deepStrictEqual(r.normalizarAjustes({ empresa: 'X' }), { empresa: 'X' });
});

test('files: only URLs of the module bucket are candidates for deletion', () => {
  const base = 'https://x.supabase.co/storage/v1/object/public/pantallas/';
  const datos = { img: `${base}a.png`, otro: `https://x.supabase.co/storage/v1/object/public/vales/b.png`, lista: [{ foto: `${base}c.gif` }], html: `<img src="${base}d.jpg">` };
  assert.deepStrictEqual(r.urlsDeArchivo(datos, base).sort(), [`${base}a.png`, `${base}c.gif`, `${base}d.jpg`]);
  assert.deepStrictEqual(r.urlsQuitadas({ f: `${base}a.png`, g: `${base}c.gif` }, { f: `${base}a.png` }, base), [`${base}c.gif`]);
});

test('deleting a content requires it to be off', () => {
  assert.throws(() => r.exigirApagado({ activo: true, titulo: 'Aviso' }), { status: 409 });
  assert.doesNotThrow(() => r.exigirApagado({ activo: false, titulo: 'Aviso' }));
});

test('move: swaps with the visible neighbour and renumbers everything', () => {
  const todos = [{ id: 1, orden: 0 }, { id: 2, orden: 10 }, { id: 3, orden: 20 }];
  assert.deepStrictEqual(r.reordenar(todos, [1, 3], 3, -1), [{ id: 3, orden: 0 }, { id: 1, orden: 20 }]);
  assert.deepStrictEqual(r.reordenar(todos, [1, 3], 1, -1), []);
});

test('move: only the rows on screen count, and never beyond what the actor sees', () => {
  assert.deepStrictEqual(r.enVista([1, 2, 3], ['3', 1, 9]), [1, 3]);
  assert.deepStrictEqual(r.enVista([1, 2, 3], undefined), [1, 2, 3]);
});

test('birthdays: replacing needs at least one person', () => {
  assert.throws(() => r.exigirFilasParaReemplazar([], true), { status: 400 });
  assert.doesNotThrow(() => r.exigirFilasParaReemplazar([], false));
  assert.doesNotThrow(() => r.exigirFilasParaReemplazar([{}], true));
});
