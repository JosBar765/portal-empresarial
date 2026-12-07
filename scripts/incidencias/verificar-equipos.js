// scripts/incidencias/verificar-equipos.js
// Pruebas de caja negra de los equipos de Incidencias: Configuración › Equipos y «Pasar a…» de quien solo reporta, todo por HTTP.
//
// Uso (base DESECHABLE con las migraciones aplicadas; el servidor y este script deben usar la MISMA base):
//   node --require ./scripts/security/stub-storage.js src/server.js        # en otra terminal, con PORT y DB_NAME de la prueba
//   BASE_URL=http://localhost:3078 node scripts/incidencias/verificar-equipos.js
const bcrypt = require('bcryptjs');
const db = require('../../src/config/database');

const BASE = process.env.BASE_URL || 'http://localhost:3078';
const CLAVE = 'Prueba123!';
let buenas = 0; let malas = 0; const errores500 = [];
const prueba = (nombre, condicion, detalle = '') => { condicion ? buenas++ : malas++; console.log(`  ${condicion ? 'OK   ' : 'FALLA'} ${nombre}${condicion ? '' : `  -> ${detalle}`}`); };
const j = (x) => JSON.stringify(x).slice(0, 300);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

class Persona {
  constructor(email) { this.email = email; this.cookie = ''; }
  async entrar() {
    const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: this.email, password: CLAVE }) });
    if (r.status !== 200) throw new Error(`No pudo entrar ${this.email}: ${r.status} ${await r.text()}`);
    this.cookie = r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  }
  async http(metodo, ruta, cuerpo) {
    const cab = { Cookie: this.cookie };
    let body;
    if (cuerpo instanceof FormData) body = cuerpo;
    else if (cuerpo !== undefined) { cab['Content-Type'] = 'application/json'; body = JSON.stringify(cuerpo); }
    const r = await fetch(`${BASE}/api/incidencias${ruta}`, { method: metodo, headers: cab, body });
    const d = await r.json().catch(() => null);
    if (r.status >= 500) errores500.push(`${this.email} ${metodo} ${ruta} → ${r.status}`);
    return { s: r.status, d };
  }
  get(ruta) { return this.http('GET', ruta); }
  post(ruta, cuerpo = {}) { return this.http('POST', ruta, cuerpo); }
  put(ruta, cuerpo = {}) { return this.http('PUT', ruta, cuerpo); }
  del(ruta) { return this.http('DELETE', ruta); }
}

async function verificar() {
  await db.listo;
  const una = async (sql, params = []) => (await db.query(sql, params, 'eq:una'))[0];
  // ------------------------------------------------------------ lo que dejaron las migraciones
  console.log('Lo que dejan las migraciones');
  const permisosDe = async (rol) => (await db.query("SELECT p.codigo FROM roles r JOIN rol_permisos rp ON rp.rol_id = r.id JOIN permisos p ON p.id = rp.permiso_id WHERE r.nombre = ? AND p.modulo = 'incidencias' ORDER BY p.codigo", [rol], 'eq:permisos')).map(f => f.codigo.split('.')[1]).join(',');
  prueba('el rol Técnico ve, reporta y atiende', await permisosDe('Técnico') === 'reportar,resolver,ver', await permisosDe('Técnico'));
  prueba('el Supervisor de Ventas ve, reporta, atiende, verifica y asigna', await permisosDe('Supervisor de Ventas') === 'asignar,reportar,resolver,ver,verificar', await permisosDe('Supervisor de Ventas'));
  const conAcceso = (await db.query("SELECT DISTINCT r.nombre FROM roles r JOIN rol_permisos rp ON rp.rol_id = r.id JOIN permisos p ON p.id = rp.permiso_id AND p.modulo = 'incidencias' ORDER BY r.nombre", [], 'eq:acceso')).map(f => f.nombre).sort();
  const ESPERADOS = ['Administrador', 'Encargado de taller de Diseño', 'Encargado de taller de Diseño 3d', 'Encargado de taller de Protextil', 'Gerente', 'Supervisor de Ventas', 'Técnico'].sort();
  prueba('solo entran administración, supervisores, encargados, gerencia y técnicos', j(conAcceso) === j(ESPERADOS), j(conAcceso));
  const nuevos = await una("SELECT COUNT(*) AS n FROM usuarios WHERE password_hash = '!sin-clave'");
  prueba('se crean los 13 usuarios que faltaban', Number(nuevos.n) === 13, nuevos.n);
  const sinClave = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'mpirir@grupopremia.com', password: '!sin-clave' }) });
  prueba('un usuario recién creado no puede entrar (sin error del servidor)', sinClave.status >= 400 && sinClave.status < 500, sinClave.status);
  const equiposSembrados = await una('SELECT COUNT(*) AS n FROM incidencia_equipos');
  prueba('los 21 equipos quedan creados', Number(equiposSembrados.n) === 21, equiposSembrados.n);

  // ------------------------------------------------------------ cuentas
  const A = new Persona('sanmarcos@trofex.com'); const S = new Persona('supervisor@trofex.com'); const S2 = new Persona('ventas1@grupopremia.com');
  const D = new Persona('disenadorpremia1@grupopremia.com'); const ADM = new Persona('admin@grupopremia.com');
  const dis = await una("SELECT u.email FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE r.nombre = 'Diseñador' AND u.activo = 1 ORDER BY u.id LIMIT 1");
  D.email = dis.email;
  const cuentas = [A, S, S2, D, ADM];
  for (const p of cuentas) { const u = await una('SELECT id FROM usuarios WHERE email = ? AND activo = 1', [p.email]); if (!u) throw new Error(`Falta ${p.email}`); p.id = u.id; }
  await db.query('UPDATE usuarios SET password_hash = ? WHERE id IN (?)', [await bcrypt.hash(CLAVE, 10), cuentas.map(p => p.id)], 'eq:claves');
  await db.query('DELETE FROM sesiones_activas WHERE usuario_id IN (?)', [cuentas.map(p => p.id)], 'eq:sesiones');
  for (const p of cuentas) await p.entrar();
  prueba('un asesor no entra al módulo mientras no se le dé acceso', (await A.get('/resumen')).s === 403);
  // Para probar los equipos con quien solo reporta se le da acceso, como se haría desde «Roles y permisos».
  await db.query("INSERT IGNORE INTO rol_permisos (rol_id, permiso_id) SELECT r.id, p.id FROM roles r JOIN permisos p ON p.codigo IN ('incidencias.ver', 'incidencias.reportar') WHERE r.id IN (SELECT rol_id FROM usuarios WHERE id IN (?))", [[A.id, D.id]], 'eq:acceso_reportante');
  for (const p of [A, D]) { await db.query('DELETE FROM sesiones_activas WHERE usuario_id = ?', [p.id], 'eq:sesion'); await p.entrar(); }

  // ------------------------------------------------------------ configuración
  console.log('Configuración › Equipos');
  for (const [m, r] of [['GET', '/configuracion/equipos'], ['GET', '/configuracion/equipos/sin-supervisor'], ['POST', '/configuracion/equipos'], ['POST', '/configuracion/equipos/1/miembros'], ['DELETE', `/configuracion/equipos/1/supervisores/${S.id}`]]) {
    for (const p of [A, S]) { const x = await p.http(m, r, m === 'POST' ? {} : undefined); prueba(`${p.email.split('@')[0]}: ${m} ${r} → 403`, x.s === 403, x.s); }
  }
  let r = await ADM.get('/configuracion/equipos');
  const trofex = r.d.equipos.find(e => e.nombre === 'Asesores Trofex');
  prueba('lista los equipos con sus supervisores', r.s === 200 && trofex && trofex.supervisores.some(s => s.id === S.id) && trofex.miembros > 0, j(r.d));
  r = await ADM.post('/configuracion/equipos', { nombre: 'ab' });
  prueba('un nombre muy corto → 400', r.s === 400, r.s);
  r = await ADM.post('/configuracion/equipos', { nombre: 'asesores trofex' });
  prueba('un nombre repetido (sin importar mayúsculas) → 400', r.s === 400, r.s);
  r = await ADM.post('/configuracion/equipos', { nombre: { $gt: 1 } });
  prueba('un nombre que no es texto → 4xx', r.s >= 400 && r.s < 500, r.s);
  r = await ADM.post('/configuracion/equipos', { nombre: 'Equipo de prueba' });
  prueba('crea un equipo', r.s === 201 && r.d.equipo.nombre === 'Equipo de prueba', j(r.d));
  const eq = r.d.equipo.id;
  r = await ADM.post(`/configuracion/equipos/${eq}/supervisores`, { usuarioIds: [A.id] });
  prueba('no puede supervisar quien no puede asignar → 400', r.s === 400, r.s);
  r = await ADM.post(`/configuracion/equipos/${eq}/supervisores`, { usuarioIds: [S2.id] });
  prueba('agrega un supervisor', r.s === 201 && r.d.supervisores.length === 1, j(r.d));
  r = await ADM.post(`/configuracion/equipos/${eq}/miembros`, { usuarioIds: [D.id, D.id] });
  prueba('agrega un miembro (sin duplicarlo)', r.s === 201 && r.d.miembros.length === 1, j(r.d));
  for (const [n, cuerpo] of [['nadie', {}], ['lista vacía', { usuarioIds: [] }], ['persona inexistente', { usuarioIds: [999999] }], ['SQL', { usuarioIds: ['1 OR 1=1'] }]]) {
    r = await ADM.post(`/configuracion/equipos/${eq}/miembros`, cuerpo);
    prueba(`agregar ${n} → 400`, r.s === 400, `${r.s} ${j(r.d)}`);
  }
  r = await ADM.post(`/configuracion/equipos/${eq}/otracosa`, { usuarioIds: [D.id] });
  prueba('una lista inventada → 404', r.s === 404, r.s);
  r = await ADM.get('/configuracion/equipos/999999');
  prueba('un equipo inexistente → 404', r.s === 404, r.s);
  r = await ADM.get(`/configuracion/equipos/${eq}/miembros/candidatos?q=${encodeURIComponent("' OR 1=1 --")}`);
  prueba('buscar con comillas no rompe nada', r.s === 200 && r.d.candidatos.length === 0, j(r.d));
  r = await ADM.get(`/configuracion/equipos/${trofex.id}/miembros/candidatos`);
  prueba('los candidatos marcan quién ya está y traen las tiendas', r.s === 200 && r.d.candidatos.length > 0 && r.d.tiendas.length > 0, j(r.d));
  const tienda = r.d.tiendas[0].id;
  r = await ADM.get(`/configuracion/equipos/${eq}/miembros/candidatos?tiendaId=${tienda}`);
  prueba('filtra por tienda', r.s === 200 && r.d.candidatos.length > 0 && r.d.candidatos.every(c => c.tienda), j(r.d));
  r = await ADM.get(`/configuracion/equipos/${eq}/supervisores/candidatos`);
  const conAsignar = await db.query("SELECT u.id FROM usuarios u JOIN rol_permisos rp ON rp.rol_id = u.rol_id JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'incidencias.asignar'", [], 'eq:asignan');
  prueba('para supervisar solo ofrece a quien puede asignar', r.s === 200 && r.d.candidatos.every(c => conAsignar.some(x => x.id === c.id)), j(r.d));
  r = await ADM.get('/configuracion/equipos/sin-supervisor');
  prueba('quien tiene equipo no sale en «sin supervisor» y los supervisores tampoco', r.s === 200 && ![A.id, D.id, S.id].some(id => r.d.personas.some(p => p.id === id)), j(r.d.personas.map(p => p.email)));

  // ------------------------------------------------------------ pasar a…
  console.log('«Pasar a…» de quien solo reporta');
  const [{ t }] = [await una('SELECT tienda_id AS t FROM asesores WHERE usuario_id = ?', [A.id])];
  const { z } = await una('SELECT id AS z FROM incidencia_zonas WHERE tienda_id IS NULL ORDER BY orden LIMIT 1');
  const { c } = await una("SELECT id AS c FROM incidencia_categorias WHERE nombre = 'Eléctrica'");
  let n = 0;
  const reportar = async (p, titulo) => {
    const fd = new FormData();
    Object.entries({ tiendaId: t, zonaId: z, categoriaId: c, titulo, descripcion: 'No hay corriente desde ayer en la sala de ventas.', impacto: 'molestia_menor', idempotencyKey: `inc-eq-${Date.now()}-${++n}` }).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('fotos', new Blob([PNG], { type: 'image/png' }), 'a.png');
    const x = await p.http('POST', '', fd);
    if (x.s !== 201) throw new Error(`No se pudo reportar: ${x.s} ${j(x.d)}`);
    return x.d.incidencia.id;
  };
  const id = await reportar(A, 'Falla el tomacorriente de la sala');
  r = await A.get(`/${id}`);
  prueba('la asesora ve solo a su supervisor, por su equipo', r.s === 200 && r.d.opciones.supervision.origen === 'equipo' && r.d.opciones.destinos.map(x => x.id).join() === String(S.id), j(r.d.opciones));
  r = await A.post(`/${id}/reasignar`, { tecnicoId: S2.id });
  prueba('pasarla a otro supervisor → 400', r.s === 400 && r.d.campos.tecnicoId, `${r.s} ${j(r.d)}`);
  r = await A.post(`/${id}/reasignar`, { tecnicoId: S.id });
  prueba('pasarla a su supervisor sin comentario → En gestión a su nombre', r.s === 200 && r.d.incidencia.estado === 'en_gestion' && r.d.incidencia.tecnico.id === S.id, `${r.s} ${j(r.d)}`);

  r = await A.get('?vista=reportadas');
  prueba('sin pedirlas, la lista no calcula opciones', r.s === 200 && !r.d.opciones, r.s);
  r = await A.get('?vista=reportadas&conOpciones=1');
  prueba('la lista ofrece las tiendas y prioridades que contiene', r.s === 200 && r.d.opciones.tiendas.map(x => x.id).join() === String(t) && r.d.opciones.prioridades.length === 1, j(r.d.opciones));
  const otraPrioridad = Number(r.d.opciones.prioridades[0].id) + 1000;
  r = await A.get(`?vista=reportadas&tiendaId=${t}`);
  prueba('filtrar por tienda conserva lo de esa tienda', r.s === 200 && r.d.total === 1, j(r.d.total));
  r = await A.get(`?vista=reportadas&prioridadId=${otraPrioridad}&conOpciones=1`);
  prueba('filtrar por otra prioridad deja la lista vacía sin perder las opciones', r.s === 200 && r.d.total === 0 && r.d.opciones.prioridades.length === 1, j(r.d));
  r = await A.get('?vista=reportadas&tiendaId=1%20OR%201=1');
  prueba('un filtro de tienda inválido → 400', r.s === 400, r.s);
  r = await A.get('?vista=todas&conOpciones=1');
  prueba('las opciones de una lista sin permiso no se entregan', r.s === 403 && !r.d.opciones, r.s);
  r = await A.get('?vista=reportadas&conOpciones=1&q=zzzz');
  prueba('las opciones no dependen de la búsqueda', r.s === 200 && r.d.total === 0 && r.d.opciones.tiendas.length === 1, j(r.d.total));

  const id2 = await reportar(D, 'La lámpara del estudio parpadea');
  r = await D.get(`/${id2}`);
  prueba('un diseñador ve a los supervisores de sus equipos', r.s === 200 && r.d.opciones.destinos.some(x => x.id === S2.id) && !r.d.opciones.destinos.some(x => x.id === S.id), j(r.d.opciones));
  r = await ADM.put(`/configuracion/equipos/${eq}`, { activo: false });
  prueba('apaga el equipo', r.s === 200 && r.d.equipo.activo === false, j(r.d));
  r = await D.get(`/${id2}`);
  prueba('con el equipo apagado deja de ver a ese supervisor', r.s === 200 && (r.d.opciones.supervision.origen !== 'equipo' || !r.d.opciones.destinos.some(x => x.id === S2.id)), j(r.d.opciones));
  await ADM.put(`/configuracion/equipos/${eq}`, { activo: true, nombre: 'Equipo de prueba 2' });
  r = await ADM.del(`/configuracion/equipos/${eq}/miembros/${D.id}`);
  prueba('quita un miembro', r.s === 200 && r.d.miembros.length === 0, j(r.d));
  r = await ADM.del(`/configuracion/equipos/${eq}/miembros/${D.id}`);
  prueba('quitar a quien ya no está → 409', r.s === 409, r.s);

  // Respaldo sin equipo: supervisores de la tienda y, sin ellos, verificadores.
  await db.query('DELETE FROM incidencia_equipo_miembros WHERE usuario_id = ?', [A.id], 'eq:sin_equipo');
  await db.query('DELETE FROM asesor_supervisores WHERE asesor_id = ?', [A.id], 'eq:sin_propios');
  await db.query('DELETE FROM supervisor_tiendas WHERE tienda_id = ?', [t], 'eq:sin_tienda');
  await db.query('INSERT INTO supervisor_tiendas (usuario_id, tienda_id) VALUES (?, ?)', [S2.id, t], 'eq:con_tienda');
  const id3 = await reportar(A, 'No enciende la impresora de recibos');
  r = await A.get(`/${id3}`);
  prueba('sin equipo ve a los supervisores de su tienda', r.s === 200 && r.d.opciones.supervision.origen === 'tienda' && r.d.opciones.destinos.map(x => x.id).join() === String(S2.id), j(r.d.opciones));
  await db.query('DELETE FROM supervisor_tiendas WHERE tienda_id = ?', [t], 'eq:sin_tienda2');
  r = await A.get(`/${id3}`);
  prueba('sin supervisores, ve a quienes verifican la tienda', r.s === 200 && r.d.opciones.supervision.origen === 'verificadores' && r.d.opciones.destinos.length > 0, j(r.d.opciones));
  r = await ADM.get('/configuracion/equipos/sin-supervisor');
  prueba('y aparece en «sin supervisor»', r.s === 200 && r.d.personas.some(p => p.id === A.id), j(r.d.personas.map(p => p.email)));
  r = await S.get(`/${id}`);
  prueba('el supervisor, que asigna, sigue viendo técnicos y roles destino', r.s === 200 && !r.d.opciones.supervision && r.d.opciones.destinos.some(x => x.grupo === 'tecnico'), j(r.d.opciones));
  r = await ADM.get('/configuracion/historial?limite=60');
  prueba('el historial anota los cambios de equipos', r.s === 200 && r.d.cambios.filter(x => x.entidad === 'equipo').length >= 5, j(r.d.cambios.map(x => x.entidad)));
  prueba('ninguna respuesta fue un error 500', errores500.length === 0, errores500.join(' | '));
}

verificar()
  .then(() => { console.log(`\n${buenas} OK, ${malas} fallas`); process.exit(malas ? 1 : 0); })
  .catch((error) => { console.error('ERROR', error); process.exit(2); });
