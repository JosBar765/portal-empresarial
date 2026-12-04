// node --test scripts/notificaciones/solapes.test.js (sin base de datos ni red).
// Una vuelta de vigilante que tarda más que su intervalo no se solapa con la siguiente: nadie recibe el aviso dos veces.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

const SRC = path.join(__dirname, '..', '..', 'src');
const sustituir = (relativo, exports) => {
  const id = require.resolve(path.join(SRC, relativo));
  require.cache[id] = { id, filename: id, loaded: true, exports };
};
const lento = (valor) => new Promise(resolver => setTimeout(() => resolver(valor), 10));

// Ningún módulo real debe leer el .env.
sustituir('config/env', { nodeEnv: 'test', push: { habilitado: false } });
sustituir('config/database', {});
sustituir('core/files/supabaseStorage', {});

const avisos = [];
let pendiente = true;
const sinMarcar = () => lento(pendiente ? [{ id: 1, asesor_id: 7, vigencia_hasta: 'x' }] : []);
const marcar = async () => { await lento(); pendiente = false; };
sustituir('core/calendario/calendarioService', {
  umbralAvisoMinutos: async () => 60, minutosRestantes: async () => 10, formatearDuracion: () => '10 min', idsDeCsv: () => []
});
sustituir('modules/vales/events', { notificar: (a) => avisos.push(a.tipo) });
sustituir('modules/vales/repositories/usuarioValeRepository', { obtenerSupervisoresDeAsesor: async () => [] });
sustituir('modules/vales/repositories/valeRepository', {
  listarSinAvisoDeVigencia: sinMarcar, marcarAvisoVigencia: marcar, listarVigenciaVencida: async () => [],
  listarAtrasadosSinNotificar: sinMarcar, marcarAtrasoNotificado: marcar
});
sustituir('modules/vales/repositories/valeTallerRepository', { listarPorVale: async () => [] });
sustituir('modules/vales/services/valeCreacionService', {});
sustituir('modules/vales/services/valeService', { ESTADOS_TALLER: {} });
sustituir('modules/vales/services/valeHelpers', { ESTADOS: {}, esValeDeModificacion: () => false, SALA_FUSION: 'fusion' });

const casos = [
  ['vigencia', 'modules/vales/vigenciaWatcher', 'revisarVigencia', []],
  ['atraso', 'modules/vales/atrasoWatcher', 'revisarAtrasos', [new Date('2026-12-04T18:00:00Z')]]
];

for (const [nombre, modulo, funcion, argumentos] of casos) {
  test(`${nombre}: dos vueltas solapadas avisan una sola vez y la siguiente vuelve a revisar`, async () => {
    const revisar = require(path.join(SRC, modulo))[funcion];
    avisos.length = 0;
    pendiente = true;
    await Promise.all([revisar(...argumentos), revisar(...argumentos)]);
    assert.strictEqual(avisos.length, 1);
    pendiente = true;
    await revisar(...argumentos);
    assert.strictEqual(avisos.length, 2);
  });
}
