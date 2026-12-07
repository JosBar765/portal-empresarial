// node --test scripts/notificaciones/fallos.test.js (sin base de datos ni red).
// Un aviso que falla no frena lo demás, nadie se avisa a sí mismo y las campanas se enteran de lo que cambió.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..', '..');
const SRC = path.join(RAIZ, 'src');
const sustituir = (relativo, exports) => {
  const id = require.resolve(path.join(SRC, relativo));
  require.cache[id] = { id, filename: id, loaded: true, exports };
  return exports;
};
const callado = async (tarea) => {
  const { error, log } = console;
  console.error = () => {};
  console.log = () => {};
  try { return await tarea(); } finally { console.error = error; console.log = log; }
};

// Ningún módulo real debe leer el .env.
sustituir('config/env', { nodeEnv: 'test', push: { habilitado: false } });
sustituir('core/files/supabaseStorage', {});

// --- Vigilantes de Vales ---
const hecho = [];
const falla = () => { throw new Error('sin calendario'); };
sustituir('core/calendario/calendarioService', {
  umbralAvisoMinutos: async () => 60,
  minutosRestantes: async (vence) => (vence === 'roto' ? falla() : 10),
  formatearDuracion: () => '10 min',
  idsDeCsv: () => []
});
sustituir('modules/vales/events', { notificar: (a) => hecho.push(['aviso', a.vale.id]) });
sustituir('modules/vales/repositories/usuarioValeRepository', { obtenerSupervisoresDeAsesor: async () => [] });
sustituir('modules/vales/repositories/valeRepository', {
  listarSinAvisoDeVigencia: async () => [{ id: 1, asesor_id: 7, vigencia_hasta: 'roto' }, { id: 2, asesor_id: 7, vigencia_hasta: 'bien' }],
  marcarAvisoVigencia: async (id) => hecho.push(['marcado', id]),
  listarVigenciaVencida: async () => [{ id: 3 }],
  obtenerPorId: async (id) => ({ id, asesor_id: 7 })
});
sustituir('modules/vales/services/valeCreacionService', { expirarVale: async (id) => hecho.push(['expirado', id]) });
sustituir('modules/vales/services/valeHelpers', { ESTADOS: { RECHAZADO: 'RECHAZADO' }, esValeDeModificacion: () => false });
sustituir('modules/vales/repositories/valeTallerRepository', {
  listarAdjuntosSinAviso: async () => [{ id: 11, vale_id: 1, taller_id: 1, adjuntos_vence_en: 'roto' }, { id: 12, vale_id: 2, taller_id: 1, adjuntos_vence_en: 'bien' }],
  listarPorVale: async () => [{ taller_id: 1 }],
  marcarAvisoAdjuntos: async () => true,
  listarAdjuntosVencidos: async () => [{ vale_id: 4 }]
});
sustituir('modules/vales/repositories/tallerRepository', { obtenerPorId: async () => ({ nombre: 'Taller' }) });
sustituir('modules/vales/services/valeAdjuntosService', { algunTallerProtege: () => false, expirarPorAdjuntos: async (id) => hecho.push(['expirado', id]) });

test('vigencia: el aviso que falla no impide los demás ni los vencimientos', async () => {
  hecho.length = 0;
  await callado(() => require(path.join(SRC, 'modules/vales/vigenciaWatcher')).revisarVigencia());
  assert.deepStrictEqual(hecho, [['aviso', 2], ['marcado', 2], ['expirado', 3]]);
});

test('adjuntos: el aviso que falla no impide los demás ni los vencimientos', async () => {
  hecho.length = 0;
  await callado(() => require(path.join(SRC, 'modules/vales/adjuntosWatcher')).revisarAdjuntos());
  assert.deepStrictEqual(hecho, [['aviso', 2], ['expirado', 4]]);
});

// --- Viáticos ---
let registrados = [];
const consultas = [];
let filasDb = () => [];
sustituir('config/database', {
  query: async (sql, params, tag) => { consultas.push({ sql, params, tag }); return filasDb(tag); },
  transaccion: async (fn) => fn({ query: async (sql, params, tag) => { consultas.push({ sql, params, tag }); return { affectedRows: 1 }; } }),
  listo: Promise.resolve()
});
sustituir('core/notifications/notificacionService', { registrar: async (ids, datos) => registrados.push({ ids, tipo: datos.tipo }) });
const salasAvisadas = [];
sustituir('core/websocket/socketManager', { sendToRooms: (salas, evento) => salasAvisadas.push([salas, evento]), sendToUsers: () => {} });
sustituir('modules/viaticos/repositories/destinatarioRepository', { listarConPermiso: async () => [7, 8] });
sustituir('modules/viaticos/events', { emitirActualizacion: () => {}, emitirBorradoresNuevos: () => {} });
sustituir('modules/viaticos/services/documentoService', { regenerarPdf: async () => {} });
sustituir('modules/viaticos/services/solicitudService', { obtener: async () => ({ id: 1, correlativo: 'S-1', solicitante: { nombre: 'Ana' } }) });

test('Viáticos no avisa a quien hizo la acción', async () => {
  registrados = [];
  const usuario = { id: 7 };
  await callado(async () => {
    await require(path.join(SRC, 'modules/viaticos/services/solicitudGuardadoService')).despuesDelCommit(usuario, 1, false);
    await require(path.join(SRC, 'modules/viaticos/services/liquidacionService')).despuesDelCommit(usuario, { id: 1, correlativo: 'S-1' });
    const gestion = require(path.join(SRC, 'modules/viaticos/services/gestionService'));
    await gestion.despuesDelCommit({ id: 1, correlativo: 'S-1', solicitanteId: 7, estado: 'rechazada' }, 'x', 7);
    await gestion.despuesDelCommit({ id: 1, correlativo: 'S-1', solicitanteId: 7, estado: 'rechazada' }, 'x', 8);
  });
  assert.deepStrictEqual(registrados.map(r => r.ids), [[8], [8], [], [7]]);
});

// --- Proyectos ---
const sellos = new Set();
let vencidoMarcado = false;
let entregas = [];
let romper = true;
const repoProyectos = sustituir('modules/proyectos/repositories/avisosRepository', {
  sellar: async (clave) => (sellos.has(clave) ? false : Boolean(sellos.add(clave))),
  quitarSello: async (clave) => sellos.delete(clave),
  marcarVencidoAvisado: async () => (vencidoMarcado ? false : (vencidoMarcado = true)),
  desmarcarVencido: async () => { vencidoMarcado = false; },
  seguimientosPorVencer: async () => [],
  seguimientosVencidos: async () => [1, 2].map(id => ({ id, asesor_id: 7, proxima_gestion_en: '2020-01-01 09:00:00', proyecto_id: 3, empresa: `E${id}`, proyecto: 'P' })),
  proyectosActivos: async () => [{ id: 3, nombre: 'P', fecha_fin: '2020-01-01', aviso_vencido_en: null }]
});
sustituir('modules/proyectos/services/avisosService', {
  anticipacion: async () => 0,
  notificar: async (clave, datos) => {
    if (romper && (datos.referenciaId === 1 || clave === 'proyecto_vencido')) throw new Error('sin base');
    entregas.push(`${clave}:${datos.referenciaId}`);
  }
});
sustituir('modules/proyectos/services/configService', { valores: async () => ({ 'vencimiento.gracia_dias_habiles': 0 }) });
sustituir('modules/proyectos/services/activacionAutomaticaService', { revisar: async () => ({ estado: 'apagada' }) });
sustituir('modules/proyectos/services/proyectoService', { sumarDiasHabiles: (fin) => fin });

test('Proyectos: lo que no se pudo entregar se reintenta y no frena a los demás', async () => {
  const { revisar } = require(path.join(SRC, 'modules/proyectos/proyectosWatcher'));
  await callado(revisar);
  assert.deepStrictEqual(entregas, ['seguimiento_vencido:2']);
  romper = false;
  entregas = [];
  await callado(revisar);
  assert.deepStrictEqual(entregas, ['seguimiento_vencido:1', 'proyecto_vencido:3']);
  assert.ok(repoProyectos);
});

// --- Vales: reenvío ---
test('reenviar un vale rechazado vuelve a habilitar el aviso «por expirar»', async () => {
  consultas.length = 0;
  await require(path.join(SRC, 'modules/vales/repositories/valeRechazoRepository')).reenviar({ valeId: 1, usuarioId: 7, accionHistorial: 'x' });
  assert.match(consultas.find(c => c.tag === 'vale:reenviar').sql, /vigencia_aviso_en = NULL/);
});

// --- Campanas ---
test('al resolver un aviso pendiente se avisa a las campanas de quienes lo tenían sin leer', async () => {
  const id = require.resolve(path.join(SRC, 'modules/proyectos/services/avisosService'));
  delete require.cache[id];
  sustituir('modules/proyectos/repositories/avisosRepository', { marcarLeidos: async () => [7, 9] });
  sustituir('modules/proyectos/services/aprobadorService', {});
  sustituir('modules/proyectos/repositories/configRepository', {});
  salasAvisadas.length = 0;
  await require(id).resolver('activacion_pedida', 3);
  assert.deepStrictEqual(salasAvisadas, [[['usuario:7', 'usuario:9'], 'notificaciones_cambiaron']]);
});

test('la campana recarga cuando el servidor dice que los avisos cambiaron', async () => {
  let pedidas = 0;
  const alSocket = {};
  const root = { addEventListener() {}, querySelector: () => null, set innerHTML(valor) {} };
  const window = { location: { search: '' } };
  vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'public/js/notificaciones.js'), 'utf8'), {
    window, URLSearchParams, navigator: {},
    document: { title: 'Proyectos', getElementById: () => root, addEventListener() {} },
    fetch: async () => { pedidas += 1; return { ok: true, json: async () => ({ notificaciones: [], noLeidas: 0, hayMas: false }) }; }
  });
  const esperar = () => new Promise(resolver => setImmediate(resolver));
  window.centroNotificaciones.iniciar({ socket: { on: (evento, cb) => { alSocket[evento] = cb; } }, modulo: 'proyectos' });
  await esperar();
  assert.ok(alSocket.notificaciones_cambiaron, 'sin escucha');
  alSocket.notificaciones_cambiaron();
  await esperar();
  assert.strictEqual(pedidas, 2);
});
