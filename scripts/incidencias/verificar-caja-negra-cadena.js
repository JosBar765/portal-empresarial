// scripts/incidencias/verificar-caja-negra-cadena.js
// Pruebas de caja negra de la reasignación en cadena de Incidencias: se hace TODO por HTTP contra el servidor real (inicio de
// sesión con cookies, permisos, límites y rutas de verdad), como lo haría cada persona. Solo se preparan datos de prueba (cuentas,
// permisos de rol, técnico y roles destino) directamente en la base y se restauran al terminar.
//
// Recorre: quién ve y quién puede pasar, la cadena asesor → supervisor → gerencia → supervisor → técnico, atenderla y verificar,
// «quién la resolvió», devolver al buzón, descartar, entradas inválidas y hostiles, acciones fuera de orden, carreras entre dos
// personas, roles destino y que nada responda con error 500.
//
// Uso (base DESECHABLE con las migraciones aplicadas; el servidor y este script deben usar la MISMA base):
//   node --require ./scripts/security/stub-storage.js src/server.js        # en otra terminal, con PORT y DB_NAME de la prueba
//   BASE_URL=http://localhost:3078 node scripts/incidencias/verificar-caja-negra-cadena.js
const bcrypt = require('bcryptjs');
const db = require('../../src/config/database');

const BASE = process.env.BASE_URL || 'http://localhost:3078';
const CLAVE_PRUEBA = 'Prueba123!';
let buenas = 0; let malas = 0; const errores500 = [];
const prueba = (nombre, condicion, detalle = '') => { condicion ? buenas++ : malas++; console.log(`  ${condicion ? 'OK   ' : 'FALLA'} ${nombre}${condicion ? '' : `  -> ${detalle}`}`); };
const j = (x) => JSON.stringify(x);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

class Persona {
  constructor(nombre, email) { this.nombre = nombre; this.email = email; this.cookie = ''; this.id = null; }
  async entrar() {
    const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: j({ email: this.email, password: CLAVE_PRUEBA }) });
    if (r.status !== 200) throw new Error(`No pudo entrar ${this.email}: ${r.status} ${await r.text()}`);
    this.cookie = r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  }
  // `cuerpo`: objeto (JSON), FormData (fotos) o undefined. Devuelve { s: estado, d: datos }.
  async http(metodo, ruta, cuerpo) {
    const cab = { Cookie: this.cookie };
    let body;
    if (cuerpo instanceof FormData) body = cuerpo;
    else if (cuerpo !== undefined) { cab['Content-Type'] = 'application/json'; body = typeof cuerpo === 'string' ? cuerpo : j(cuerpo); }
    const r = await fetch(`${BASE}${ruta}`, { method: metodo, headers: cab, body });
    const d = await r.json().catch(() => null);
    if (r.status >= 500) errores500.push(`${this.nombre} ${metodo} ${ruta} → ${r.status}`);
    return { s: r.status, d, tipo: r.headers.get('content-type') };
  }
  get(ruta) { return this.http('GET', ruta); }
  post(ruta, cuerpo = {}) { return this.http('POST', ruta, cuerpo); }
}

async function verificar() {
  await db.listo;
  // ---------------------------------------------------------------- datos de prueba
  const quien = async (email) => { const [u] = await db.query('SELECT id, rol_id, password_hash FROM usuarios WHERE email = ? AND activo = 1', [email], 'cb:usuario'); if (!u) throw new Error(`Falta el usuario ${email} en la base`); return u; };
  const cuentas = {
    A: new Persona('Asesora A', 'ventas2@grupopremia.com'), B: new Persona('Asesora B', 'ventas3@grupopremia.com'),
    S: new Persona('Supervisor S', 'ventas1@grupopremia.com'), G: new Persona('Gerente', 'gerente@grupopremia.com'),
    T: new Persona('Técnico', 'encargado.diseno@grupopremia.com'), X: new Persona('Ajeno', 'asistente@grupopremia.com'), ADM: new Persona('Administrador', 'admin@grupopremia.com')
  };
  const [s2fila] = await db.query("SELECT email FROM usuarios WHERE rol_id = (SELECT rol_id FROM usuarios WHERE email = 'ventas1@grupopremia.com') AND email <> 'ventas1@grupopremia.com' AND activo = 1 ORDER BY id LIMIT 1", [], 'cb:s2');
  cuentas.S2 = new Persona('Supervisor S2', s2fila.email);
  const originales = new Map();
  for (const p of Object.values(cuentas)) { const u = await quien(p.email); p.id = u.id; p.rol = u.rol_id; originales.set(p.id, u.password_hash); }
  const hash = await bcrypt.hash(CLAVE_PRUEBA, 10);
  const idsCuentas = Object.values(cuentas).map(p => p.id);
  await db.query('UPDATE usuarios SET password_hash = ? WHERE id IN (?)', [hash, idsCuentas], 'cb:claves');
  await db.query('DELETE FROM sesiones_activas WHERE usuario_id IN (?)', [idsCuentas], 'cb:sesiones');

  const permisos = await db.query("SELECT id, codigo FROM permisos WHERE modulo = 'incidencias'", [], 'cb:permisos');
  const pid = (c) => permisos.find(p => p.codigo === c).id;
  const porRol = { [cuentas.A.rol]: ['ver', 'reportar'], [cuentas.S.rol]: ['ver', 'reportar', 'resolver', 'verificar', 'asignar'], [cuentas.G.rol]: ['ver', 'reportar', 'ver_todas'], [cuentas.T.rol]: ['ver', 'resolver'], [cuentas.X.rol]: ['ver'] };
  const rolesTocados = Object.keys(porRol).map(Number);
  const permisosAntes = await db.query('SELECT rol_id, permiso_id FROM rol_permisos WHERE rol_id IN (?) AND permiso_id IN (?)', [rolesTocados, permisos.map(p => p.id)], 'cb:permisos_antes');
  await db.query('DELETE FROM rol_permisos WHERE rol_id IN (?) AND permiso_id IN (?)', [rolesTocados, permisos.map(p => p.id)], 'cb:permisos_borrar');
  for (const [rol, lista] of Object.entries(porRol)) for (const c of lista) await db.query('INSERT INTO rol_permisos (rol_id, permiso_id) VALUES (?, ?)', [Number(rol), pid(`incidencias.${c}`)], 'cb:permiso_poner');
  const tecnicosAntes = await db.query('SELECT usuario_id FROM incidencia_tecnicos WHERE usuario_id = ?', [cuentas.T.id], 'cb:tecnico_antes');
  await db.query('INSERT INTO incidencia_tecnicos (usuario_id, activo, todas_las_tiendas) VALUES (?, 1, 1) ON DUPLICATE KEY UPDATE activo = 1, todas_las_tiendas = 1', [cuentas.T.id], 'cb:tecnico');
  const destinosAntes = await db.query('SELECT rol_id, activo, orden FROM incidencia_roles_destino', [], 'cb:destinos_antes');
  await db.query('DELETE FROM incidencia_roles_destino', [], 'cb:destinos_vaciar');
  for (const rol of new Set([cuentas.A.rol, cuentas.S.rol, cuentas.G.rol])) await db.query('INSERT INTO incidencia_roles_destino (rol_id, activo, orden) VALUES (?, 1, ?)', [rol, rol], 'cb:destino');
  // La base es desechable: se parte sin el personal que siembran las migraciones. A y B solo reportan: sus supervisores son
  // S, S2 y G (equipo 1); G no puede asignar, así que no se ofrece; G tampoco asigna, y su supervisor es S2 (equipo 2).
  for (const tabla of ['incidencia_verificadores', 'incidencia_equipos']) await db.query(`DELETE FROM ${tabla}`, [], 'cb:partir_limpio');
  await db.query('DELETE FROM incidencia_tecnicos WHERE usuario_id <> ?', [cuentas.T.id], 'cb:otros_tecnicos');
  for (const [nombre, miembros, supervisores] of [['Caja negra asesoras', [cuentas.A, cuentas.B], [cuentas.S, cuentas.S2, cuentas.G]], ['Caja negra gerencia', [cuentas.G], [cuentas.S2]]]) {
    const { insertId } = await db.query('INSERT INTO incidencia_equipos (nombre) VALUES (?)', [nombre], 'cb:equipo');
    for (const p of miembros) await db.query('INSERT INTO incidencia_equipo_miembros VALUES (?, ?)', [insertId, p.id], 'cb:miembro');
    for (const p of supervisores) await db.query('INSERT INTO incidencia_equipo_supervisores VALUES (?, ?)', [insertId, p.id], 'cb:supervisor');
  }
  const [{ tienda }] = await db.query('SELECT tienda_id AS tienda FROM asesores WHERE usuario_id = ?', [cuentas.A.id], 'cb:tienda');
  const [{ z }] = await db.query('SELECT id AS z FROM incidencia_zonas WHERE tienda_id IS NULL ORDER BY orden LIMIT 1', [], 'cb:zona');
  const [{ cat }] = await db.query("SELECT id AS cat FROM incidencia_categorias WHERE nombre = 'Eléctrica'", [], 'cb:cat');
  const [{ motivoEspera }] = await db.query('SELECT id AS motivoEspera FROM incidencia_motivos_espera ORDER BY orden LIMIT 1', [], 'cb:motivo');
  await db.query("INSERT INTO parametros_sistema (clave, valor) VALUES ('incidencias.reportes_por_usuario', '200') ON DUPLICATE KEY UPDATE valor = '200'", [], 'cb:limite');
  for (const p of Object.values(cuentas)) await p.entrar();
  const { A, B, S, S2, G, T, X, ADM } = cuentas;

  let numero = 0;
  const clave = () => `cb-${Date.now()}-${++numero}-${Math.random().toString(36).slice(2, 8)}`;
  const reportar = async (quienReporta, titulo = 'El aire acondicionado de la sala no enfría') => {
    const fd = new FormData();
    Object.entries({ tiendaId: tienda, zonaId: z, categoriaId: cat, titulo, descripcion: 'El aire sopla caliente desde ayer y no se puede atender a los clientes.', impacto: 'trabajo_con_limitaciones', idempotencyKey: clave() }).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('fotos', new Blob([PNG], { type: 'image/png' }), 'a.png');
    const r = await quienReporta.http('POST', '/api/incidencias', fd);
    if (r.s !== 201) throw new Error(`No se pudo reportar: ${r.s} ${j(r.d)}`);
    return r.d.incidencia.id;
  };
  const enviarVerificacion = async (persona, id, extra = {}) => {
    const fd = new FormData();
    Object.entries({ resumen: 'Cambiaron el capacitor y la sala enfría a 22 grados.', confirmo: 'true', idempotencyKey: clave(), ...extra }).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('fotos', new Blob([PNG], { type: 'image/png' }), 'b.png');
    return persona.http('POST', `/api/incidencias/${id}/verificacion`, fd);
  };
  const avance = async (persona, id, extra = {}) => {
    const fd = new FormData();
    Object.entries({ texto: 'Se contrató a un proveedor; revisaron el compresor.', evolucion: 'mejoro', idempotencyKey: clave(), ...extra }).forEach(([k, v]) => fd.append(k, String(v)));
    return persona.http('POST', `/api/incidencias/${id}/avances`, fd);
  };
  const estado = async (persona, id) => { const r = await persona.get(`/api/incidencias/${id}`); return r.s === 200 ? r.d.incidencia.estado : `HTTP ${r.s}`; };
  const pasar = (persona, id, tecnicoId, motivo = 'Necesita que la vea otra persona.') => persona.post(`/api/incidencias/${id}/reasignar`, { tecnicoId, motivo });
  const campana = async (persona) => { const r = await persona.get('/api/notificaciones/resumen'); return r.s === 200 ? Number(r.d.incidencias || 0) : -1; };

  try {
    // ============================================================ 1. Sin sesión
    console.log('Sin sesión');
    const anonimo = new Persona('Anónimo', 'nadie@x.com');
    for (const [m, r] of [['GET', '/api/incidencias'], ['GET', '/api/incidencias/1'], ['POST', '/api/incidencias/1/reasignar'], ['POST', '/api/incidencias/1/atender'], ['GET', '/api/incidencias/configuracion/destinos']]) {
      const x = await anonimo.http(m, r, m === 'POST' ? {} : undefined);
      prueba(`${m} ${r} sin sesión → 401`, x.s === 401, String(x.s));
    }
    const falso = new Persona('Cookie falsa', 'x@x.com'); falso.cookie = 'token=abc.def.ghi';
    prueba('una cookie inventada → 401', (await falso.get('/api/incidencias')).s === 401);

    // ============================================================ 2. Quién ve y quién puede pasar
    console.log('Quién ve y quién puede pasar');
    const id1 = await reportar(A);
    let r = await B.get(`/api/incidencias/${id1}`);
    prueba('otra asesora no ve la incidencia de su compañera → 404', r.s === 404, String(r.s));
    r = await pasar(B, id1, S.id);
    prueba('y tampoco puede pasarla → 404 (sin revelar que existe)', r.s === 404, `${r.s} ${j(r.d)}`);
    r = await B.post(`/api/incidencias/${id1}/atender`);
    prueba('ni atenderla → 404', r.s === 404, String(r.s));
    r = await X.get(`/api/incidencias/${id1}`);
    prueba('una persona ajena (solo «Ver») no la ve → 404', r.s === 404, String(r.s));
    r = await G.get(`/api/incidencias/${id1}`);
    prueba('gerencia con «ver todas» la ve en solo lectura, sin ninguna acción', r.s === 200 && Object.values(r.d.acciones).every(v => v === false), j(r.d && r.d.acciones));
    r = await A.get(`/api/incidencias/${id1}`);
    const destinos = (r.d.opciones && r.d.opciones.destinos) || [];
    prueba('quien reportó puede pasarla mientras nadie la toma', r.s === 200 && r.d.acciones.reasignar === true && r.d.incidencia.estado === 'en_buzon');
    prueba('y ve SOLO a sus supervisores que pueden asignar: ni técnicos, ni quien no asigna, ni nadie más', destinos.length === 2 && [S.id, S2.id].every(id => destinos.some(d => d.id === id)), j(destinos.map(d => d.nombre)));
    prueba('a quien la reciba le llega «En gestión» y la pantalla sabe que viene de su equipo', destinos.every(d => d.queda === 'en_gestion' && d.grupo === 'supervisor') && r.d.opciones.supervision.origen === 'equipo', j(r.d.opciones.supervision));
    r = await T.get('/api/incidencias?vista=buzon');
    prueba('un técnico la ve en el buzón mientras está sin tomar', r.s === 200 && r.d.items.some(i => i.id === id1));

    // ============================================================ 3. Entradas inválidas al pasar
    console.log('Entradas inválidas al pasar');
    const casos = [
      ['motivo de 2 letras', { tecnicoId: S.id, motivo: 'ok' }],
      ['motivo de 300 letras', { tecnicoId: S.id, motivo: 'x'.repeat(300) }], ['sin destinatario', { motivo: 'Para que la vea otra persona' }],
      ['destinatario texto', { tecnicoId: 'abc', motivo: 'Para que la vea otra persona' }], ['destinatario 0', { tecnicoId: 0, motivo: 'Para que la vea otra persona' }],
      ['destinatario negativo', { tecnicoId: -5, motivo: 'Para que la vea otra persona' }], ['destinatario inexistente', { tecnicoId: 99999999, motivo: 'Para que la vea otra persona' }],
      ['destinatario objeto', { tecnicoId: { $gt: 0 }, motivo: 'Para que la vea otra persona' }], ['destinatario con SQL', { tecnicoId: '1 OR 1=1', motivo: 'Para que la vea otra persona' }],
      ['persona que no es su supervisor', { tecnicoId: X.id, motivo: 'Para que la vea otra persona' }],
      ['un técnico (no es su supervisor)', { tecnicoId: T.id, motivo: 'Para que la vea otra persona' }]
    ];
    for (const [nombre, cuerpo] of casos) { r = await A.post(`/api/incidencias/${id1}/reasignar`, cuerpo); prueba(`pasar con ${nombre} → 400`, r.s === 400, `${r.s} ${j(r.d)}`); }
    r = await A.http('POST', `/api/incidencias/${id1}/reasignar`, '{"tecnicoId": 1, ');
    prueba('un cuerpo que no es JSON válido → 4xx, no 500', r.s >= 400 && r.s < 500, String(r.s));
    prueba('después de tantos intentos fallidos la incidencia sigue igual (en buzón, sin responsable)', await estado(A, id1) === 'en_buzon');
    r = await A.post('/api/incidencias/abc/reasignar', { tecnicoId: S.id, motivo: 'Para que la vea otra persona' });
    prueba('un número de incidencia que no es número → 4xx', r.s >= 400 && r.s < 500, String(r.s));
    r = await A.post('/api/incidencias/99999999/reasignar', { tecnicoId: S.id, motivo: 'Para que la vea otra persona' });
    prueba('una incidencia que no existe → 404', r.s === 404, String(r.s));

    // ============================================================ 4. La cadena completa
    console.log('Cadena: asesora → supervisor → gerencia → supervisor 2 → técnico');
    const antesS = await campana(S);
    r = await pasar(A, id1, S.id, 'No hay técnico de aire acondicionado; hay que contratar un proveedor.');
    prueba('la asesora la pasa a su supervisor → En gestión a nombre del supervisor', r.s === 200 && r.d.incidencia.estado === 'en_gestion' && r.d.incidencia.tecnico.id === S.id, `${r.s} ${j(r.d).slice(0, 160)}`);
    prueba('el supervisor recibe aviso en su campana', await campana(S) === antesS + 1, `${antesS} → ${await campana(S)}`);
    r = await pasar(A, id1, G.id);
    prueba('la asesora ya no puede pasarla otra vez → 403', r.s === 403, String(r.s));
    r = await A.get(`/api/incidencias/${id1}`);
    prueba('pero sigue viendo cómo va (En gestión, con el responsable)', r.s === 200 && r.d.incidencia.estado === 'en_gestion' && r.d.incidencia.tecnico.nombre && Object.entries(r.d.acciones).every(([k, v]) => k === 'comentar' || v === false), j(r.d && r.d.acciones));
    r = await T.get('/api/incidencias?vista=buzon');
    prueba('los técnicos ya no la ven en el buzón', r.s === 200 && !r.d.items.some(i => i.id === id1));
    r = await T.get(`/api/incidencias/${id1}`);
    prueba('ni pueden abrirla → 404', r.s === 404);
    r = await S.get('/api/incidencias?vista=gestion');
    prueba('el supervisor la ve en su lista «En gestión»', r.s === 200 && r.d.items.some(i => i.id === id1 && i.estado === 'en_gestion'));
    r = await S.get('/api/incidencias/resumen');
    prueba('el resumen cuenta su gestión y dice que puede recibir', r.s === 200 && r.d.gestion.total >= 1 && r.d.gestion.puedeRecibir === true, j(r.d && r.d.gestion));
    r = await A.get('/api/incidencias?vista=gestion');
    prueba('la asesora no ve esa lista con la incidencia (no es suya para decidir)', r.s === 200 && !r.d.items.some(i => i.id === id1));
    r = await S.get(`/api/incidencias/${id1}`);
    const a = r.d.acciones;
    prueba('el supervisor puede atenderla, pasarla, devolverla, descartar, cambiar prioridad y comentar; aún no dar avances', a.atender && a.reasignar && a.devolver && a.descartar && a.cambiarPrioridad && a.comentar && !a.avance && !a.enviarVerificacion && !a.espera, j(a));
    r = await avance(S, id1);
    prueba('un avance estando En gestión → 4xx', r.s >= 400 && r.s < 500, `${r.s} ${j(r.d)}`);
    r = await enviarVerificacion(S, id1);
    prueba('enviar a verificación estando En gestión → 4xx', r.s >= 400 && r.s < 500, `${r.s}`);
    r = await S.post(`/api/incidencias/${id1}/espera`, { motivoId: motivoEspera });
    prueba('poner en espera estando En gestión → 4xx', r.s >= 400 && r.s < 500, `${r.s}`);
    r = await S.post(`/api/incidencias/${id1}/reanudar`);
    prueba('reanudar estando En gestión → 4xx', r.s >= 400 && r.s < 500, `${r.s}`);
    r = await S.post(`/api/incidencias/${id1}/tomar`);
    prueba('«Tomar» del buzón estando En gestión → 4xx', r.s >= 400 && r.s < 500, `${r.s}`);
    r = await S.post(`/api/incidencias/${id1}/comentarios`, { texto: 'Voy a pedir cotización a dos proveedores.', idempotencyKey: clave() });
    prueba('puede comentar', r.s === 200 || r.s === 201, `${r.s} ${j(r.d)}`);
    r = await pasar(S, id1, G.id, 'Necesita aprobación de presupuesto.');
    prueba('el supervisor la pasa a gerencia → En gestión de gerencia', r.s === 200 && r.d.incidencia.estado === 'en_gestion' && r.d.incidencia.tecnico.id === G.id, `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await S.get(`/api/incidencias/${id1}`);
    prueba('el supervisor conserva la lectura; ya no puede atenderla ni devolverla (solo pasarla, por ser quien asigna en la tienda)', r.s === 200 && !r.d.acciones.atender && !r.d.acciones.devolver && r.d.acciones.reasignar === true, j(r.d && r.d.acciones));
    r = await S.post(`/api/incidencias/${id1}/devolver`, { motivo: 'Ya no la tengo yo.' });
    prueba('y devolverla ya no es suyo → 403', r.s === 403, String(r.s));
    r = await S.post(`/api/incidencias/${id1}/atender`);
    prueba('ni atenderla → 403', r.s === 403, String(r.s));
    r = await G.get(`/api/incidencias/${id1}`);
    prueba('gerencia (sin permiso de atender) puede pasarla, devolverla y comentar, pero no «Atenderla yo»', r.s === 200 && r.d.acciones.reasignar && r.d.acciones.devolver && r.d.acciones.comentar && !r.d.acciones.atender, j(r.d && r.d.acciones));
    r = await G.post(`/api/incidencias/${id1}/atender`);
    prueba('«Atenderla yo» sin el permiso de atender → 403', r.s === 403, String(r.s));
    r = await pasar(G, id1, S2.id, 'Aprobado: que la coordine otro supervisor.');
    prueba('gerencia la pasa a otro supervisor → En gestión de S2', r.s === 200 && r.d.incidencia.tecnico.id === S2.id && r.d.incidencia.estado === 'en_gestion', `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await pasar(S2, id1, T.id, 'Aprobado: que la atienda el técnico.');
    prueba('el supervisor 2 la pasa a un técnico que cubre la tienda → En proceso', r.s === 200 && r.d.incidencia.estado === 'en_proceso' && r.d.incidencia.tecnico.id === T.id, `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await T.get('/api/incidencias?vista=tecnico&estado=en_proceso');
    prueba('al técnico le aparece en «Mías»', r.s === 200 && r.d.items.some(i => i.id === id1));
    r = await avance(T, id1, { externoNombre: 'Climas del Norte, S.A.', externoContacto: '5555-1234' });
    prueba('el técnico registra un avance con «quién la resolvió»', (r.s === 200 || r.s === 201) && r.d.eventos.some(e => e.tipo === 'avance' && e.datos && e.datos.externo && e.datos.externo.nombre === 'Climas del Norte, S.A.'), `${r.s} ${j(r.d).slice(0, 200)}`);
    r = await enviarVerificacion(T, id1);
    prueba('y la envía a verificación', r.s === 200 && r.d.incidencia.estado === 'en_verificacion', `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await T.post(`/api/incidencias/${id1}/aprobar`, {});
    prueba('el técnico no puede aprobar (no verifica) → 403', r.s === 403, String(r.s));
    r = await S.post(`/api/incidencias/${id1}/aprobar`, { comentario: 'Revisado en sitio.' });
    prueba('un verificador la aprueba y queda cerrada', r.s === 200 && r.d.incidencia.estado === 'cerrada', `${r.s} ${j(r.d).slice(0, 200)}`);
    r = await A.get(`/api/incidencias/${id1}`);
    const tipos = r.d.eventos.map(e => e.tipo);
    prueba('el historial cuenta toda la cadena en orden', r.s === 200 && tipos.filter(t => t === 'reasignacion').length === 4 && tipos.includes('avance') && tipos.includes('a_verificacion') && tipos[0] === 'cierre' && tipos[tipos.length - 1] === 'apertura', j(tipos));
    prueba('la asesora que reportó ve a quién se la pasó cada vez y al externo', r.d.eventos.filter(e => e.tipo === 'reasignacion').every(e => e.datos && e.datos.a && e.datos.a.nombre) && r.d.eventos.some(e => e.datos && e.datos.externo));
    r = await pasar(S2, id1, S.id);
    prueba('una incidencia cerrada ya no se puede pasar → 4xx', r.s >= 400 && r.s < 500, String(r.s));
    r = await T.post(`/api/incidencias/${id1}/devolver`, { motivo: 'Ya cerrada' });
    prueba('ni devolver → 4xx', r.s >= 400 && r.s < 500, String(r.s));

    // ============================================================ 5. Atenderla y verificarla quien la atendió
    console.log('Atenderla yo, «quién la resolvió» y verificación por quien la atendió');
    const id2 = await reportar(A, 'El aire de la bodega no enfría');
    await pasar(A, id2, S.id, 'Hay que contratar un proveedor.');
    r = await S.post(`/api/incidencias/${id2}/atender`);
    prueba('«Atenderla yo» → En proceso a nombre del supervisor, con el evento «atención»', r.s === 200 && r.d.incidencia.estado === 'en_proceso' && r.d.incidencia.tecnico.id === S.id && r.d.eventos.some(e => e.tipo === 'atencion'), `${r.s} ${j(r.d).slice(0, 200)}`);
    r = await S.post(`/api/incidencias/${id2}/atender`);
    prueba('atenderla otra vez → 4xx (ya no está En gestión)', r.s >= 400 && r.s < 500, String(r.s));
    r = await avance(S, id2, { externoContacto: '5555-1234' });
    prueba('un contacto sin decir quién lo hizo → 400', r.s === 400 && r.d.campos && r.d.campos.externoNombre, `${r.s} ${j(r.d)}`);
    r = await avance(S, id2, { externoNombre: 'x'.repeat(121) });
    prueba('un nombre externo de 121 caracteres → 400', r.s === 400 && r.d.campos && r.d.campos.externoNombre, `${r.s}`);
    r = await avance(S, id2, { externoNombre: 'Climas', externoContacto: 'y'.repeat(121) });
    prueba('un contacto de 121 caracteres → 400', r.s === 400 && r.d.campos && r.d.campos.externoContacto, `${r.s}`);
    const hostil = '<img src=x onerror=alert(1)>Climas & "Hijos"';
    r = await avance(S, id2, { externoNombre: hostil, externoContacto: "5555'; DROP TABLE incidencias;--" });
    const ev = r.d && r.d.eventos && r.d.eventos.find(e => e.datos && e.datos.externo);
    prueba('un nombre con HTML o SQL se guarda como texto y vuelve igual (la pantalla lo escribe como texto, no como HTML)', (r.s === 200 || r.s === 201) && ev && ev.datos.externo.nombre === hostil && /json/.test(r.tipo || ''), `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await S.get(`/api/incidencias/${id2}`);
    prueba('la tabla de incidencias sigue intacta tras el intento de SQL', r.s === 200);
    r = await enviarVerificacion(S, id2, { externoNombre: 'Climas del Norte, S.A.' });
    prueba('envía a verificación con el externo', r.s === 200 && r.d.incidencia.estado === 'en_verificacion', `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await S.get(`/api/incidencias/${id2}`);
    prueba('quien la atendió y es verificador de la tienda ve «Revisar cierre»', r.s === 200 && r.d.acciones.aprobar === true && r.d.acciones.pedirCorreccion === true && r.d.relacion.responsable === true, j(r.d && r.d.acciones));
    r = await S.post(`/api/incidencias/${id2}/aprobar`, {});
    const cierre = r.d && r.d.eventos && r.d.eventos.find(e => e.tipo === 'cierre');
    prueba('la aprueba él mismo y el historial deja constancia', r.s === 200 && r.d.incidencia.estado === 'cerrada' && cierre && cierre.datos && cierre.datos.mismaPersona === true, `${r.s} ${j(cierre)}`);
    r = await A.get(`/api/incidencias/${id2}`);
    prueba('la asesora ve la constancia y al proveedor en el historial', r.s === 200 && r.d.eventos.some(e => e.tipo === 'cierre' && e.datos && e.datos.mismaPersona) && r.d.eventos.some(e => e.datos && e.datos.externo));
    // Quien aprueba otro trabajo no deja constancia de «misma persona».
    const id3 = await reportar(A, 'Falla el tomacorriente de la caja');
    await pasar(A, id3, S.id, 'Es de electricidad.');
    await pasar(S, id3, T.id, 'Es de electricidad.');
    await enviarVerificacion(T, id3);
    r = await S.post(`/api/incidencias/${id3}/aprobar`, {});
    prueba('cuando aprueba otra persona no hay constancia de «misma persona»', r.s === 200 && !(r.d.eventos.find(e => e.tipo === 'cierre').datos || {}).mismaPersona, j(r.d && r.d.eventos.find(e => e.tipo === 'cierre')));

    // ============================================================ 6. Devolver, prioridad y descartar desde gestión
    console.log('Devolver, prioridad y descartar desde gestión');
    const id4 = await reportar(A, 'La puerta del taller no cierra');
    await pasar(A, id4, S.id, 'Decide tú qué hacer.');
    r = await S.post(`/api/incidencias/${id4}/devolver`, { motivo: '' });
    prueba('devolver sin motivo → 400', r.s === 400, String(r.s));
    r = await S.post(`/api/incidencias/${id4}/devolver`, { motivo: 'Que la tome un técnico.' });
    prueba('quien la tiene en gestión la devuelve al buzón', r.s === 200 && r.d.incidencia.estado === 'en_buzon' && !r.d.incidencia.tecnico, `${r.s} ${j(r.d).slice(0, 160)}`);
    r = await T.get('/api/incidencias?vista=buzon');
    prueba('y un técnico ya la ve en su buzón', r.s === 200 && r.d.items.some(i => i.id === id4));
    r = await S.get(`/api/incidencias/${id4}`);
    prueba('quien la devolvió sigue pudiendo verla', r.s === 200 && r.d.incidencia.estado === 'en_buzon');
    const id5 = await reportar(A, 'Se cayó una lámpara en la sala');
    await pasar(A, id5, S.id, 'Decide tú qué hacer.');
    r = await S.http('PUT', `/api/incidencias/${id5}/prioridad`, { prioridadId: 1, motivo: 'Hay riesgo de que caiga otra.' });
    prueba('quien asigna cambia la prioridad estando En gestión', r.s === 200 && r.d.incidencia.prioridad.codigo === 'P1', `${r.s} ${j(r.d).slice(0, 140)}`);
    r = await G.http('PUT', `/api/incidencias/${id5}/prioridad`, { prioridadId: 4, motivo: 'No es tan grave.' });
    prueba('gerencia (solo lectura / sin asignar) no puede cambiar la prioridad → 403/404', r.s === 403 || r.s === 404, String(r.s));
    r = await S.post(`/api/incidencias/${id5}/descartar`, { motivo: 'Ya la repusieron en tienda.' });
    prueba('descartar estando En gestión', r.s === 200 && r.d.incidencia.estado === 'descartada', `${r.s} ${j(r.d).slice(0, 140)}`);
    r = await pasar(S, id5, G.id);
    prueba('una descartada ya no se pasa → 4xx', r.s >= 400 && r.s < 500, String(r.s));

    // ============================================================ 7. Carreras entre dos personas
    console.log('Carreras entre dos personas');
    const id6 = await reportar(A, 'El aire de la oficina gotea');
    await pasar(A, id6, S.id, 'Decide tú qué hacer.');
    const [r1, r2] = await Promise.all([pasar(S, id6, G.id, 'La pasa a gerencia.'), pasar(S, id6, S2.id, 'La pasa al otro supervisor.')]);
    const rf = await ADM.get(`/api/incidencias/${id6}`);
    const ganadas = [r1, r2].filter(x => x.s === 200).length;
    prueba('dos pases a la vez del mismo supervisor: ninguno da error 500 y los rechazados son 4xx', [r1, r2].every(x => x.s === 200 || (x.s >= 400 && x.s < 500)) && ganadas >= 1, `${r1.s} ${r2.s}`);
    prueba('y el historial cuenta exactamente los pases que se hicieron (sin pases perdidos ni dobles)', rf.s === 200 && rf.d.eventos.filter(e => e.tipo === 'reasignacion').length === 1 + ganadas && [G.id, S2.id].includes(rf.d.incidencia.tecnico.id), `${ganadas} ${j(rf.d && rf.d.eventos.map(e => e.tipo))}`);
    const id7 = await reportar(A, 'El aire del taller hace ruido');
    await pasar(A, id7, S.id, 'Decide tú qué hacer.');
    const [q1, q2] = await Promise.all([S.post(`/api/incidencias/${id7}/atender`), pasar(S, id7, S2.id, 'La pasa al otro supervisor.')]);
    const fq = await ADM.get(`/api/incidencias/${id7}`);
    const hechas = [q1, q2].filter(x => x.s === 200).length;
    const evq = fq.d.eventos.filter(e => e.tipo === 'atencion' || e.tipo === 'reasignacion').length - 1;
    prueba('atenderla y pasarla a la vez: sin errores 500 y el historial cuadra con lo que se hizo', [q1, q2].every(x => x.s === 200 || (x.s >= 400 && x.s < 500)) && hechas >= 1 && evq === hechas, `${q1.s} ${q2.s} ${j(fq.d.eventos.map(e => e.tipo))}`);
    const tq = fq.d.incidencia;
    prueba('y la incidencia queda consistente (En proceso o En gestión, con un único responsable)', ['en_proceso', 'en_gestion'].includes(tq.estado) && tq.tecnico && [S.id, S2.id].includes(tq.tecnico.id), j(tq));
    const id8 = await reportar(A, 'El aire del almacén no arranca');
    const [p1, p2] = await Promise.all([pasar(A, id8, S.id, 'Para el supervisor.'), pasar(A, id8, G.id, 'Para gerencia.')]);
    prueba('si quien reportó la pasa a dos personas a la vez, solo una gana', [p1, p2].filter(x => x.s === 200).length === 1 && [p1, p2].filter(x => x.s !== 200).every(x => x.s >= 400 && x.s < 500), `${p1.s} ${p2.s}`);
    const id9 = await reportar(A, 'El aire de la caja no enfría');
    const tomando = await Promise.all([T.post(`/api/incidencias/${id9}/tomar`), pasar(A, id9, S.id, 'Para el supervisor.')]);
    prueba('que un técnico la tome y la asesora la pase a la vez: no quedan dos responsables', tomando.filter(x => x.s === 200).length >= 1 && await (async () => { const f = await ADM.get(`/api/incidencias/${id9}`); const t = f.d.eventos.filter(e => ['toma', 'reasignacion'].includes(e.tipo)).length; return f.s === 200 && ((f.d.incidencia.estado === 'en_proceso' && f.d.incidencia.tecnico.id === T.id) || (f.d.incidencia.estado === 'en_gestion' && f.d.incidencia.tecnico.id === S.id)) && t >= 1; })(), j(tomando.map(x => x.s)));

    // ============================================================ 8. Roles destino
    console.log('Roles destino');
    r = await A.get('/api/incidencias/configuracion/destinos');
    prueba('quien no configura no entra a los destinos → 403', r.s === 403, String(r.s));
    r = await S.http('PUT', '/api/incidencias/configuracion/destinos', { roles: [] });
    prueba('ni los puede cambiar → 403', r.s === 403, String(r.s));
    r = await ADM.get('/api/incidencias/configuracion/destinos');
    prueba('el administrador ve los roles y cuáles reciben', r.s === 200 && r.d.roles.filter(x => x.recibe).length === 3 && r.d.vacia === false, j(r.d && r.d.roles.filter(x => x.recibe).map(x => x.nombre)));
    const id10 = await reportar(A, 'El aire del pasillo gotea');
    r = await ADM.http('PUT', '/api/incidencias/configuracion/destinos', { roles: [{ rolId: S.rol, recibe: false }] });
    prueba('el administrador apaga el rol de supervisión', r.s === 200 && r.d.roles.find(x => x.id === S.rol).recibe === false, `${r.s}`);
    r = await S2.get(`/api/incidencias/${id10}`);
    prueba('los supervisores dejan de aparecer entre los destinos de quien asigna', r.s === 200 && !r.d.opciones.destinos.some(d => d.id === S.id) && r.d.opciones.destinos.some(d => d.id === G.id));
    r = await pasar(S2, id10, S.id);
    prueba('y pasársela a un supervisor por la fuerza → 400', r.s === 400, `${r.s} ${j(r.d)}`);
    r = await A.get(`/api/incidencias/${id10}`);
    prueba('quien solo reporta no depende de los roles destino: sigue viendo a sus supervisores', r.s === 200 && r.d.opciones.destinos.some(d => d.id === S.id));
    await ADM.http('PUT', '/api/incidencias/configuracion/destinos', { roles: [{ rolId: S.rol, recibe: true }] });
    r = await pasar(S2, id10, S.id, 'Ya puede recibir otra vez.');
    prueba('al volver a encenderlo, ya se la puede pasar', r.s === 200 && r.d.incidencia.estado === 'en_gestion', `${r.s} ${j(r.d)}`);
    // Persona desactivada.
    const id11 = await reportar(A, 'El aire de la sala de juntas falla');
    await db.query('UPDATE usuarios SET activo = 0 WHERE id = ?', [S2.id], 'cb:desactivar');
    r = await pasar(A, id11, S2.id);
    prueba('pasársela a una persona desactivada → 400', r.s === 400, `${r.s} ${j(r.d)}`);
    r = await A.get(`/api/incidencias/${id11}`);
    prueba('y no se ofrece entre los destinos', r.s === 200 && !r.d.opciones.destinos.some(d => d.id === S2.id));
    await db.query('UPDATE usuarios SET activo = 1 WHERE id = ?', [S2.id], 'cb:reactivar');

    // ============================================================ 9. Nada de errores 500
    console.log('Estabilidad');
    prueba('ninguna respuesta de toda la prueba fue un error 500', errores500.length === 0, errores500.slice(0, 5).join(' | '));
  } finally {
    await db.query('DELETE FROM incidencias WHERE reportada_por IN (?)', [idsCuentas], 'cb:limpiar_incidencias');
    await db.query("DELETE FROM notificaciones WHERE modulo = 'incidencias' AND usuario_id IN (?)", [idsCuentas], 'cb:limpiar_notificaciones');
    await db.query("DELETE FROM idempotency_keys WHERE idempotency_key LIKE 'inc-%' OR idempotency_key LIKE 'cb-%'", [], 'cb:limpiar_claves');
    await db.query("DELETE FROM parametros_sistema WHERE clave = 'incidencias.reportes_por_usuario'", [], 'cb:limpiar_parametro');
    await db.query('DELETE FROM rol_permisos WHERE rol_id IN (?) AND permiso_id IN (?)', [rolesTocados, permisos.map(p => p.id)], 'cb:permisos_limpiar');
    for (const p of permisosAntes) await db.query('INSERT INTO rol_permisos (rol_id, permiso_id) VALUES (?, ?)', [p.rol_id, p.permiso_id], 'cb:permisos_restaurar');
    if (!tecnicosAntes.length) await db.query('DELETE FROM incidencia_tecnicos WHERE usuario_id = ?', [cuentas.T.id], 'cb:tecnico_quitar');
    await db.query('DELETE FROM incidencia_roles_destino', [], 'cb:destinos_limpiar');
    for (const d of destinosAntes) await db.query('INSERT INTO incidencia_roles_destino (rol_id, activo, orden) VALUES (?, ?, ?)', [d.rol_id, d.activo, d.orden], 'cb:destinos_restaurar');
    for (const [id, h] of originales) await db.query('UPDATE usuarios SET password_hash = ?, activo = 1 WHERE id = ?', [h, id], 'cb:claves_restaurar');
    await db.query('DELETE FROM sesiones_activas WHERE usuario_id IN (?)', [idsCuentas], 'cb:sesiones_limpiar');
  }
}

verificar()
  .then(() => { console.log(`\n${buenas} OK, ${malas} fallas`); process.exit(malas ? 1 : 0); })
  .catch((error) => { console.error('ERROR', error); process.exit(2); });
