// node --test scripts/notificaciones/cierre.test.js (sin base de datos ni red).
// Al decidir un cierre, el «pendiente de visto bueno» deja de estar sin leer para todos los que lo tenían.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

const SRC = path.join(__dirname, '..', '..', 'src');
const sustituir = (relativo, exports) => {
  const id = require.resolve(path.join(SRC, relativo));
  require.cache[id] = { id, filename: id, loaded: true, exports };
};

// Ningún módulo real debe leer el .env.
sustituir('config/env', { nodeEnv: 'test', push: { habilitado: false } });
sustituir('config/database', {});

const hechos = [];
let repetida = false;
let resolverFalla = false;
sustituir('modules/proyectos/services/informeService', { obtener: async () => ({}) });
sustituir('modules/proyectos/services/configService', {});
sustituir('modules/proyectos/services/seguimientoService', {
  _acceso: async () => ({ proyecto: { id: 3, estado: 'cerrado' } }),
  _unaVez: async () => ({ proyectoId: 3, repetida })
});
sustituir('modules/proyectos/repositories/proyectoRepository', {});
sustituir('modules/proyectos/repositories/operacionRepository', {});
sustituir('modules/proyectos/repositories/informeRepository', { proyecto: async () => ({ id: 3, nombre: 'P', cerrado_por_id: 5 }) });
sustituir('modules/proyectos/services/avisosService', {
  resolver: async (tipo, id) => {
    if (resolverFalla) throw new Error('sin base');
    hechos.push(`resuelto:${tipo}:${id}`);
  },
  notificar: async (clave) => hechos.push(`aviso:${clave}`)
});

const cierre = require(path.join(SRC, 'modules/proyectos/services/cierreService'));
const gerente = { id: 12, permissions: ['proyectos.dar_visto_bueno'] };
const decisiones = [['dar el visto bueno', () => cierre.darVistoBueno(gerente, 3)], ['devolver', () => cierre.devolver(gerente, 3, { comentario: 'Falta detalle' })]];

for (const [nombre, decidir] of decisiones) {
  test(`${nombre} marca leído el cierre pendiente y avisa la respuesta`, async () => {
    hechos.length = 0;
    repetida = false;
    await decidir();
    assert.deepStrictEqual(hechos, ['resuelto:cierre_pendiente:3', 'aviso:visto_bueno_resuelto']);
  });
}

test('si marcar leído falla, la respuesta se avisa igual', async () => {
  hechos.length = 0;
  resolverFalla = true;
  const { error } = console;
  console.error = () => {};
  try { await decisiones[0][1](); } finally { console.error = error; resolverFalla = false; }
  assert.deepStrictEqual(hechos, ['aviso:visto_bueno_resuelto']);
});

test('una petición repetida no vuelve a marcar ni a avisar', async () => {
  hechos.length = 0;
  repetida = true;
  await decisiones[0][1]();
  assert.deepStrictEqual(hechos, []);
});
