// scripts/incidencias/verificar-auditoria.js
// Auditoría de caja negra: que todo se pueda cambiar desde pantalla y que cada cambio tenga su efecto. Todo se hace por HTTP;
// la base solo se toca para dar contraseña a las cuentas de partida y para leer identificadores.
//
// Uso (base DESECHABLE recién creada, con las migraciones aplicadas; el servidor y este script deben usar la MISMA base):
//   node --require ./scripts/security/stub-storage.js src/server.js        # en otra terminal, con PORT y DB_NAME de la prueba
//   BASE_URL=http://localhost:3078 node scripts/incidencias/verificar-auditoria.js
const bcrypt = require('bcryptjs');
const db = require('../../src/config/database');

const BASE = process.env.BASE_URL || 'http://localhost:3078';
const CLAVE = 'Prueba123!';
let buenas = 0; let malas = 0; const errores500 = [];
const prueba = (nombre, condicion, detalle = '') => { condicion ? buenas++ : malas++; console.log(`  ${condicion ? 'OK   ' : 'FALLA'} ${nombre}${condicion ? '' : `  -> ${detalle}`}`); };
const j = (x) => String(JSON.stringify(x)).slice(0, 300);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
let serie = 0;
const llave = () => `aud-${Date.now()}-${++serie}-${Math.random().toString(36).slice(2, 8)}`;

class Persona {
  constructor(email, clave = CLAVE) { this.email = email; this.clave = clave; this.cookie = ''; }
  async entrar() {
    this.cookie = '';
    const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: this.email, password: this.clave }) });
    if (r.status !== 200) throw new Error(`No pudo entrar ${this.email}: ${r.status} ${await r.text()}`);
    this.cookie = r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
    return this;
  }
  // Cierra la sesión anterior por la base (queda una sola por persona) y vuelve a entrar con los permisos de ahora.
  async reentrar() { await db.query('DELETE FROM sesiones_activas WHERE usuario_id = ?', [this.id], 'aud:sesion'); return this.entrar(); }
  async http(metodo, ruta, cuerpo) {
    const cab = { Cookie: this.cookie };
    let body;
    if (cuerpo instanceof FormData) body = cuerpo;
    else if (cuerpo !== undefined) { cab['Content-Type'] = 'application/json'; body = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo); }
    const r = await fetch(`${BASE}${ruta}`, { method: metodo, headers: cab, body });
    const d = await r.json().catch(() => null);
    if (r.status >= 500) errores500.push(`${this.email} ${metodo} ${ruta} ${j(cuerpo)} → ${r.status}`);
    return { s: r.status, d };
  }
  get(ruta) { return this.http('GET', `/api/incidencias${ruta}`); }
  post(ruta, cuerpo = {}) { return this.http('POST', `/api/incidencias${ruta}`, cuerpo); }
  put(ruta, cuerpo = {}) { return this.http('PUT', `/api/incidencias${ruta}`, cuerpo); }
  del(ruta) { return this.http('DELETE', `/api/incidencias${ruta}`); }
}

async function verificar() {
  await db.listo;
  const una = async (sql, params = []) => (await db.query(sql, params, 'aud:una'))[0];
  const idDeRol = async (nombre) => (await una('SELECT id FROM roles WHERE nombre = ?', [nombre])).id;

  const hash = await bcrypt.hash(CLAVE, 10);
  const cuenta = async (email) => {
    const u = await una('SELECT id FROM usuarios WHERE email = ? AND activo = 1', [email]);
    if (!u) throw new Error(`Falta ${email}`);
    await db.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [hash, u.id], 'aud:clave');
    const p = new Persona(email); p.id = u.id;
    return p.reentrar();
  };
  // Asesores y diseñadores no entran de fábrica: aquí se les da acceso para auditar lo que pasa cuando lo tengan.
  await db.query("INSERT IGNORE INTO rol_permisos (rol_id, permiso_id) SELECT r.id, p.id FROM roles r JOIN permisos p ON p.codigo IN ('incidencias.ver', 'incidencias.reportar') WHERE r.id IN (SELECT rol_id FROM usuarios WHERE email IN ('sanmarcos@trofex.com', 'disenopremiagt2@grupopremia.com'))", [], 'aud:acceso_reportante');
  const ADM = await cuenta('admin@grupopremia.com');
  const A = await cuenta('sanmarcos@trofex.com');
  const S = await cuenta('supervisor@trofex.com');
  const GER = await cuenta((await una("SELECT u.email FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE r.nombre = 'Gerente' AND u.activo = 1 ORDER BY u.id LIMIT 1")).email);
  const DIS = await cuenta('disenopremiagt2@grupopremia.com');
  const { t: tienda } = await una('SELECT tienda_id AS t FROM asesores WHERE usuario_id = ?', [A.id]);
  const codigo = (await una('SELECT codigo FROM tiendas WHERE id = ?', [tienda])).codigo;
  const { z: zona } = await una('SELECT id AS z FROM incidencia_zonas WHERE tienda_id IS NULL AND activo = 1 ORDER BY orden LIMIT 1');

  const reportar = async (quien, categoriaId, titulo, extra = {}) => {
    const fd = new FormData();
    Object.entries({ tiendaId: tienda, zonaId: zona, categoriaId, titulo, descripcion: 'No funciona desde ayer y detiene la atención a clientes.', impacto: 'trabajo_con_limitaciones', idempotencyKey: llave(), ...extra })
      .forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('fotos', new Blob([PNG], { type: 'image/png' }), 'a.png');
    return quien.post('', fd);
  };
  const aVerificacion = (quien, id) => {
    const fd = new FormData();
    Object.entries({ resumen: 'Se cambió la pieza y quedó funcionando con normalidad.', confirmo: 'true', idempotencyKey: llave() }).forEach(([k, v]) => fd.append(k, v));
    fd.append('fotos', new Blob([PNG], { type: 'image/png' }), 'b.png');
    return quien.post(`/${id}/verificacion`, fd);
  };
  const lista = async (quien, vista) => (await quien.get(`?vista=${vista}`)).d;
  const enLista = async (quien, vista, id) => { const d = await lista(quien, vista); return Boolean(d && d.items && d.items.some(i => i.id === id)); };
  const destinosDe = async (quien, id) => { const r = await quien.get(`/${id}`); return { r, destinos: (r.d && r.d.opciones && r.d.opciones.destinos) || [] }; };
  const verificadores = async () => (await ADM.get('/configuracion/verificadores')).d;
  const cubre = async (usuarioId, tiendaId = tienda) => (await verificadores()).tiendas.find(t => t.id === tiendaId).porEquipo.some(v => v.usuarioId === usuarioId);
  await ADM.put('/configuracion/parametros', { valores: { 'incidencias.reportes_por_usuario': 200 } });
  await db.query("INSERT INTO parametros_sistema (clave, valor) VALUES ('incidencias.reportes_por_usuario', '200') ON DUPLICATE KEY UPDATE valor = '200'", [], 'aud:limite');

  // ------------------------------------------------------------ dominios de correo
  console.log('Administración: dominios de correo');
  const dominios = (cuerpo, quien = ADM) => quien.http(cuerpo === undefined ? 'GET' : 'PUT', '/api/admin/usuarios/dominios', cuerpo);
  let r = await dominios();
  prueba('la lista nace con grupopremia.com y trofex.com', r.s === 200 && j(r.d.dominios) === j(['grupopremia.com', 'trofex.com']), j(r.d));
  prueba('no quedan correos con dominios mal escritos y hay al menos uno corregido', Number((await una("SELECT COUNT(*) AS n FROM usuarios WHERE email LIKE '%@grupropremia.com' OR email LIKE '%@grupopremeia.com'")).n) === 0
    && Number((await una("SELECT COUNT(*) AS n FROM usuarios WHERE email IN ('ventas13@grupopremia.com', 'escalon@grupopremia.com')")).n) >= 1);
  for (const p of [A, S]) {
    prueba(`${p.email.split('@')[0]} no ve ni cambia los dominios → 403`, (await dominios(undefined, p)).s === 403 && (await dominios({ dominios: [] }, p)).s === 403);
  }
  for (const [n, cuerpo] of [['sin lista', {}], ['texto suelto', { dominios: 'a.com' }], ['con arroba y espacios', { dominios: ['a b.com'] }], ['sin punto', { dominios: ['empresa'] }], ['SQL', { dominios: ["x.com'; DROP TABLE usuarios;--"] }], ['no texto', { dominios: [{ a: 1 }] }],
    ['demasiados', { dominios: Array.from({ length: 20 }, (_, i) => `empresa-larga-${i}.com`) }]]) {
    r = await dominios(cuerpo);
    prueba(`guardar ${n} → 400`, r.s === 400, `${r.s} ${j(r.d)}`);
  }
  const crear = (datos) => ADM.http('POST', '/api/admin/usuarios', datos);
  const rolTecnico = await idDeRol('Técnico');
  const rolSupervisor = await idDeRol('Supervisor de Ventas');
  r = await crear({ nombre: 'Mal Escrito', email: 'alguien@grupropremia.com', password: CLAVE, rolId: rolTecnico });
  prueba('crear con un dominio mal escrito → 400 diciendo con cuáles se puede', r.s === 400 && /@grupopremia\.com o @trofex\.com/.test(r.d.error), j(r.d));
  for (const email of ['sin-arroba', 'a@b@grupopremia.com', '@grupopremia.com', 12345, ['x@grupopremia.com']]) {
    r = await crear({ nombre: 'Raro', email, password: CLAVE, rolId: rolTecnico });
    prueba(`crear con el correo ${j(email)} → 400`, r.s === 400, `${r.s} ${j(r.d)}`);
  }
  r = await crear({ nombre: 'Técnica Auditoría', email: '  Auditoria.Tecnica@GrupoPremia.com ', password: CLAVE, rolId: rolTecnico });
  prueba('crea una técnica nueva (sin importar mayúsculas ni espacios)', r.s === 201, j(r.d));
  const T = new Persona('auditoria.tecnica@grupopremia.com'); T.id = r.d.id; await T.entrar();
  r = await crear({ nombre: 'Supervisor Auditoría', email: 'auditoria.supervisor@grupopremia.com', password: CLAVE, rolId: rolSupervisor });
  prueba('crea un supervisor nuevo', r.s === 201, j(r.d));
  const SN = new Persona('auditoria.supervisor@grupopremia.com'); SN.id = r.d.id; await SN.entrar();
  await db.query("UPDATE usuarios SET email = 'viejo.auditoria@otrodominio.com' WHERE id = ?", [T.id], 'aud:legado');
  const editar = (id, datos) => ADM.http('PUT', `/api/admin/usuarios/${id}`, datos);
  r = await editar(T.id, { nombre: 'Técnica Auditoría Dos', email: 'viejo.auditoria@otrodominio.com' });
  prueba('una cuenta que ya tenía otro dominio se puede seguir editando', r.s === 200, j(r.d));
  r = await editar(T.id, { nombre: 'Técnica Auditoría Dos', email: 'nuevo@otrodominio.com' });
  prueba('pero no cambiar su correo a un dominio no permitido → 400', r.s === 400, j(r.d));
  r = await editar(T.id, { nombre: 'Técnica Auditoría', email: 'auditoria.tecnica@grupopremia.com' });
  prueba('y sí corregirlo a uno permitido', r.s === 200, j(r.d));
  r = await dominios({ dominios: ['@GrupoPremia.com', 'grupopremia.com', 'trofex.com', 'nuevaempresa.com.gt'] });
  prueba('agrega un dominio (limpia arrobas, mayúsculas y repetidos)', r.s === 200 && r.d.dominios.length === 3, j(r.d));
  r = await crear({ nombre: 'De Empresa Nueva', email: 'persona@nuevaempresa.com.gt', password: CLAVE, rolId: rolTecnico });
  prueba('ya se puede crear con el dominio nuevo', r.s === 201, j(r.d));
  await dominios({ dominios: [] });
  r = await crear({ nombre: 'Sin Restricción', email: 'libre@cualquiera.net', password: CLAVE, rolId: rolTecnico });
  prueba('con la lista vacía se acepta cualquiera', r.s === 201, j(r.d));
  r = await dominios({ dominios: ['grupopremia.com', 'trofex.com'] });
  prueba('se restaura la lista', r.s === 200);

  // ------------------------------------------------------------ recorrido sin programar
  console.log('Recorrido completo desde las pantallas');
  r = await ADM.post('/configuracion/catalogos/especialidades', { nombre: 'Auditoría especial' });
  prueba('crea una especialidad', r.s === 201, j(r.d));
  const esp = (await una("SELECT id FROM incidencia_especialidades WHERE nombre = 'Auditoría especial'")).id;
  r = await ADM.post('/configuracion/catalogos/categorias', { nombre: 'Categoría auditoría', especialidadId: esp });
  prueba('crea una categoría de esa especialidad', r.s === 201, j(r.d));
  const cat = (await una("SELECT id FROM incidencia_categorias WHERE nombre = 'Categoría auditoría'")).id;
  r = await ADM.get(`/configuracion/especialidades/${esp}`);
  prueba('la especialidad muestra su categoría y que no tiene técnicos', r.s === 200 && r.d.categorias.some(c => c.id === cat) && r.d.tecnicos.length === 0, j(r.d));
  r = await ADM.get(`/configuracion/especialidades/${esp}/candidatos?q=auditoria.tecnica`);
  prueba('ofrece a la persona nueva diciendo que se registrará como técnico', r.s === 200 && r.d.candidatos.length === 1 && r.d.candidatos[0].esTecnico === false && r.d.candidatos[0].sinPermiso === false, j(r.d));
  const dobles = await Promise.all([ADM.post(`/configuracion/especialidades/${esp}/tecnicos`, { usuarioIds: [T.id] }), ADM.post(`/configuracion/especialidades/${esp}/tecnicos`, { usuarioIds: [T.id] })]);
  prueba('agregarla dos veces a la vez no duplica ni falla', dobles.every(x => x.s === 201) && Number((await una('SELECT COUNT(*) AS n FROM incidencia_tecnico_especialidades WHERE especialidad_id = ?', [esp])).n) === 1, j(dobles.map(x => x.s)));
  r = await ADM.get('/configuracion/tecnicos');
  const ficha = r.d.tecnicos.find(t => t.usuarioId === T.id);
  prueba('quedó como técnica de todas las tiendas con esa especialidad', Boolean(ficha) && ficha.todasLasTiendas && ficha.especialidades.some(e => e.id === esp), j(ficha));
  r = await ADM.post(`/configuracion/especialidades/${esp}/tecnicos`, { usuarioIds: [(await una("SELECT id FROM usuarios WHERE email = 'mpirir@grupopremia.com'")).id] });
  prueba('a quien ya era técnico se le suma sin perder la suya', r.s === 201 && Number((await una("SELECT COUNT(*) AS n FROM incidencia_tecnico_especialidades te JOIN usuarios u ON u.id = te.usuario_id WHERE u.email = 'mpirir@grupopremia.com'")).n) === 2, j(r.d));
  const pirir = r.d.tecnicos.find(t => t.email === 'mpirir@grupopremia.com').usuarioId;
  r = await ADM.del(`/configuracion/especialidades/${esp}/tecnicos/${pirir}`);
  prueba('y se le quita sin dejar de ser técnico', r.s === 200 && Boolean(await una('SELECT 1 AS ok FROM incidencia_tecnicos WHERE usuario_id = ?', [pirir])), j(r.d));
  r = await ADM.del(`/configuracion/especialidades/${esp}/tecnicos/${pirir}`);
  prueba('quitar dos veces → 409', r.s === 409, r.s);

  r = await ADM.post('/configuracion/equipos', { nombre: 'Equipo auditoría' });
  const eq = r.d.equipo.id;
  prueba('crea un equipo (nace sin verificar tiendas)', r.s === 201 && r.d.equipo.verificaTiendas === false, j(r.d));
  // El asesor sale de su equipo de origen para que se vea solo el efecto del nuevo.
  const origen = (await ADM.get('/configuracion/equipos')).d.equipos.find(e => e.nombre === 'Asesores Trofex');
  r = await ADM.del(`/configuracion/equipos/${origen.id}/miembros/${A.id}`);
  prueba('saca al asesor de su equipo anterior', r.s === 200, j(r.d));
  await ADM.post(`/configuracion/equipos/${eq}/supervisores`, { usuarioIds: [SN.id] });
  r = await ADM.post(`/configuracion/equipos/${eq}/miembros`, { usuarioIds: [A.id] });
  prueba('agrega supervisor y miembro; el detalle dice qué tienda cubriría', r.s === 201 && r.d.tiendas.includes(codigo), j(r.d));
  prueba('apagado el interruptor, el supervisor no verifica por el equipo', !(await cubre(SN.id)));
  for (const valor of ['quizá', 7, null]) {
    r = await ADM.put(`/configuracion/equipos/${eq}`, { verificaTiendas: valor });
    prueba(`verificaTiendas = ${j(valor)} → 400`, r.s === 400, `${r.s} ${j(r.d)}`);
  }
  r = await ADM.put(`/configuracion/equipos/${eq}`, { verificaTiendas: true });
  prueba('enciende la verificación', r.s === 200 && r.d.equipo.verificaTiendas === true, j(r.d));
  prueba('el supervisor aparece como verificador de la tienda, «por equipo»', await cubre(SN.id));

  r = await reportar(A, cat, 'Equipo de auditoría sin funcionar');
  prueba('el asesor reporta con la categoría nueva', r.s === 201, j(r.d));
  const inc = r.d.incidencia.id;
  prueba('la técnica nueva la ve en su buzón', await enLista(T, 'buzon', inc));
  r = await T.http('GET', '/api/notificaciones/resumen');
  prueba('y le llegó el aviso', r.s === 200 && Number(r.d.incidencias) > 0, j(r.d));
  let v = await destinosDe(A, inc);
  prueba('«Pasar a…» ofrece al supervisor nuevo, por su equipo', v.destinos.some(d => d.id === SN.id) && v.r.d.opciones.supervision.origen === 'equipo' && !v.destinos.some(d => d.id === T.id), j(v.destinos));
  r = await A.post(`/${inc}/reasignar`, { tecnicoId: SN.id });
  prueba('se la pasa → En gestión', r.s === 200 && r.d.incidencia.estado === 'en_gestion', j(r.d));
  v = await destinosDe(SN, inc);
  prueba('el supervisor puede pasarla a la técnica', v.destinos.some(d => d.id === T.id && d.queda === 'en_proceso'), j(v.destinos.slice(0, 5)));
  r = await SN.post(`/${inc}/reasignar`, { tecnicoId: T.id, motivo: 'Es de tu especialidad.' });
  prueba('la pasa → En proceso a nombre de la técnica', r.s === 200 && r.d.incidencia.estado === 'en_proceso', j(r.d));

  // La técnica entra a un equipo cuyo supervisor es de un rol que nadie marcó como destino.
  r = await ADM.post('/configuracion/equipos', { nombre: 'Equipo técnicos auditoría' });
  const eqT = r.d.equipo.id;
  await ADM.post(`/configuracion/equipos/${eqT}/supervisores`, { usuarioIds: [S.id] });
  await ADM.post(`/configuracion/equipos/${eqT}/miembros`, { usuarioIds: [T.id] });
  await db.query('UPDATE incidencia_roles_destino SET activo = 0 WHERE rol_id = ?', [rolSupervisor], 'aud:sin_destino');
  v = await destinosDe(T, inc);
  prueba('quien atiende ve primero a sus supervisores', v.destinos[0] && v.destinos[0].id === S.id && v.destinos[0].grupo === 'supervisor', j(v.destinos.slice(0, 3)));
  prueba('sin perder los demás destinos (técnicos)', v.destinos.some(d => d.grupo === 'tecnico'), j(v.destinos.map(d => d.grupo)));
  r = await T.post(`/${inc}/reasignar`, { tecnicoId: SN.id, motivo: 'Probando un rol que no recibe.' });
  prueba('a quien no es destino ni su supervisor no se la puede pasar → 400', r.s === 400, `${r.s} ${j(r.d)}`);
  r = await T.post(`/${inc}/reasignar`, { tecnicoId: S.id, motivo: 'Necesito tu aprobación.' });
  prueba('a su supervisor sí, aunque su rol no sea destino', r.s === 200 && r.d.incidencia.tecnico.id === S.id, `${r.s} ${j(r.d)}`);
  await db.query('UPDATE incidencia_roles_destino SET activo = 1 WHERE rol_id = ?', [rolSupervisor], 'aud:con_destino');
  r = await S.post(`/${inc}/reasignar`, { tecnicoId: T.id, motivo: 'Aprobado, continúa.' });
  prueba('el supervisor se la devuelve para trabajarla', r.s === 200 && r.d.incidencia.estado === 'en_proceso', j(r.d));
  r = await aVerificacion(T, inc);
  prueba('la técnica la envía a verificación', r.s === 200 || r.s === 201, `${r.s} ${j(r.d)}`);
  prueba('el supervisor del equipo la ve en «Por verificar»', await enLista(SN, 'verificar', inc));
  r = await SN.get(`/${inc}`);
  prueba('y la pantalla le ofrece aprobar', r.s === 200 && r.d.acciones.aprobar === true && r.d.incidencia.origenVerificador === 'tienda', j(r.d && r.d.acciones));

  // ------------------------------------------------------------ la verificación sigue al equipo
  console.log('La verificación sigue al equipo');
  // Con otra persona verificando la tienda a mano, dejar de verificar se nota (sin nadie, vale cualquiera con el permiso).
  r = await ADM.post('/configuracion/verificadores', { usuarioId: ADM.id, tiendaId: tienda });
  prueba('un verificador a mano convive con los del equipo', r.s === 201 && await cubre(SN.id), `${r.s} ${j(r.d && r.d.sinVerificador)}`);
  const efecto = async (nombre, cambiar, revertir) => {
    await cambiar();
    const sin = !(await cubre(SN.id)) && !(await enLista(SN, 'verificar', inc));
    await revertir();
    const con = (await cubre(SN.id)) && (await enLista(SN, 'verificar', inc));
    prueba(`${nombre}: deja de verificar, y al deshacerlo vuelve`, sin && con, `sin=${sin} con=${con}`);
  };
  await efecto('apagar el interruptor', () => ADM.put(`/configuracion/equipos/${eq}`, { verificaTiendas: false }), () => ADM.put(`/configuracion/equipos/${eq}`, { verificaTiendas: true }));
  await efecto('apagar el equipo', () => ADM.put(`/configuracion/equipos/${eq}`, { activo: false }), () => ADM.put(`/configuracion/equipos/${eq}`, { activo: true }));
  await efecto('quitar al miembro', () => ADM.del(`/configuracion/equipos/${eq}/miembros/${A.id}`), () => ADM.post(`/configuracion/equipos/${eq}/miembros`, { usuarioIds: [A.id] }));
  await efecto('quitar al supervisor', () => ADM.del(`/configuracion/equipos/${eq}/supervisores/${SN.id}`), () => ADM.post(`/configuracion/equipos/${eq}/supervisores`, { usuarioIds: [SN.id] }));
  await efecto('bloquear al miembro en Administración', () => ADM.http('PATCH', `/api/admin/usuarios/${A.id}/activo`, { activo: false }), async () => { await ADM.http('PATCH', `/api/admin/usuarios/${A.id}/activo`, { activo: true }); await A.reentrar(); });
  const permisosDe = async (rolId) => (await ADM.get('/configuracion/roles')).d.roles.find(x => x.id === rolId).permisos;
  const ponerPermisos = async (rolId, permisos, ...personas) => { const x = await ADM.put(`/configuracion/roles/${rolId}`, { permisos }); for (const p of personas) await p.reentrar(); return x; };
  const delSupervisor = await permisosDe(rolSupervisor);
  r = await ponerPermisos(rolSupervisor, delSupervisor.filter(p => p !== 'incidencias.verificar'), SN, S);
  prueba('quitar «verificar» al rol desde Roles y permisos', r.s === 200 && !(await cubre(SN.id)), j(r.d));
  r = await SN.post(`/${inc}/aprobar`, {});
  prueba('y ya no puede aprobar → 403', r.s === 403, r.s);
  await ponerPermisos(rolSupervisor, delSupervisor, SN, S);
  r = await SN.post(`/${inc}/aprobar`, { comentario: 'Revisado en sitio.' });
  prueba('devuelto el permiso, aprueba y la incidencia se cierra', r.s === 200 && r.d.incidencia.estado === 'cerrada', `${r.s} ${j(r.d)}`);

  // ------------------------------------------------------------ supervisores sin permiso de asignar
  console.log('Solo se ofrece a quien puede recibir');
  r = await reportar(A, cat, 'Segunda prueba de auditoría');
  const inc2 = r.d.incidencia.id;
  await ponerPermisos(rolSupervisor, delSupervisor.filter(p => p !== 'incidencias.asignar'), SN, S);
  v = await destinosDe(A, inc2);
  prueba('quien ya no asigna deja de ofrecerse como supervisor; queda el respaldo de quien verifica la tienda', v.r.d.opciones.supervision.origen === 'verificadores' && !v.destinos.some(d => d.id === S.id) && v.destinos.length > 0, j(v.destinos));
  r = await A.post(`/${inc2}/reasignar`, { tecnicoId: S.id });
  prueba('ni se le puede pasar a la fuerza → 400', r.s === 400, r.s);
  r = await ADM.get(`/configuracion/equipos/${eq}`);
  prueba('Equipos lo marca «sin permiso»', r.d.supervisores[0].sinPermiso === true, j(r.d.supervisores));
  r = await ADM.get('/configuracion/equipos/sin-supervisor');
  prueba('y el asesor aparece como persona sin supervisor', r.d.personas.some(p => p.id === A.id) || Boolean(await una('SELECT 1 AS ok FROM asesor_supervisores WHERE asesor_id = ?', [A.id])), j(r.d.personas.length));
  await ponerPermisos(rolSupervisor, delSupervisor, SN, S);
  v = await destinosDe(A, inc2);
  prueba('devuelto el permiso, se vuelve a ofrecer', v.destinos.some(d => d.id === SN.id), j(v.destinos));

  // ------------------------------------------------------------ eliminar y ordenar equipos
  console.log('Sin «ver» no se puede supervisar ni verificar');
  const quitarVer = () => db.query("DELETE rp FROM rol_permisos rp JOIN permisos p ON p.id = rp.permiso_id AND p.codigo = 'incidencias.ver' WHERE rp.rol_id = ?", [rolSupervisor], 'aud:sin_ver');
  const darVer = () => db.query("INSERT IGNORE INTO rol_permisos (rol_id, permiso_id) SELECT ?, id FROM permisos WHERE codigo = 'incidencias.ver'", [rolSupervisor], 'aud:con_ver');
  const eqVer = (await ADM.post('/configuracion/equipos', { nombre: 'Equipo sin ver' })).d.equipo.id;
  await ADM.put(`/configuracion/equipos/${eqVer}`, { verificaTiendas: true });
  await ADM.post(`/configuracion/equipos/${eqVer}/miembros`, { usuarioIds: [A.id] });
  r = await ADM.post(`/configuracion/equipos/${eqVer}/supervisores`, { usuarioIds: [SN.id] });
  const antesCubria = await cubre(SN.id);
  await quitarVer();
  prueba('un supervisor que pierde «ver» deja de contar como verificador', r.s === 201 && antesCubria && !(await cubre(SN.id)), `${r.s} ${antesCubria}`);
  r = await ADM.get(`/configuracion/equipos/${eqVer}`);
  prueba('y el equipo lo marca sin permiso', r.d.supervisores[0].sinPermiso === true, j(r.d.supervisores));
  await ADM.del(`/configuracion/equipos/${eqVer}/supervisores/${SN.id}`);
  r = await ADM.post(`/configuracion/equipos/${eqVer}/supervisores`, { usuarioIds: [SN.id] });
  prueba('ni se puede agregar como supervisor → 400', r.s === 400, `${r.s} ${j(r.d)}`);
  await darVer();
  await ADM.del(`/configuracion/equipos/${eqVer}`);

  console.log('Eliminar y ordenar equipos');
  const nombres = async () => (await ADM.get('/configuracion/equipos')).d.equipos.map(e => e.nombre);
  let orden = await nombres();
  const ultimo = orden[orden.length - 1];
  const mover = (id, direccion, quien = ADM) => quien.post(`/configuracion/equipos/${id}/mover`, { direccion });
  r = await mover(eqT, 'arriba');
  let ahora = await nombres();
  prueba('subir un equipo cambia su lugar', r.s === 200 && ahora.indexOf(ultimo) === orden.length - 2, j(ahora.slice(-3)));
  await mover(eqT, 'abajo');
  prueba('bajarlo lo regresa', j(await nombres()) === j(orden));
  r = await mover(eqT, 'abajo');
  prueba('bajar el último no cambia nada ni falla', r.s === 200 && j(await nombres()) === j(orden));
  for (const direccion of ['izquierda', '__proto__', 'constructor', 1, null]) {
    r = await mover(eqT, direccion);
    prueba(`mover «${direccion}» → 400`, r.s === 400, `${r.s} ${j(r.d)}`);
  }
  const rafaga = await Promise.all(Array.from({ length: 8 }, (_, i) => mover(i % 2 ? eq : eqT, i % 3 ? 'arriba' : 'abajo')));
  const ordenes = await db.query('SELECT orden FROM incidencia_equipos ORDER BY orden', [], 'aud:orden');
  prueba('ocho movimientos a la vez: sin errores y sin lugares repetidos', rafaga.every(x => x.s === 200) && new Set(ordenes.map(o => o.orden)).size === ordenes.length, j(rafaga.map(x => x.s)));
  for (const p of [A, S, T]) prueba(`${p.email.split('@')[0]} no puede eliminar ni mover → 403`, (await p.del(`/configuracion/equipos/${eq}`)).s === 403 && (await mover(eq, 'arriba', p)).s === 403);
  const antesDeBorrar = Number((await una('SELECT COUNT(*) AS n FROM incidencias')).n);
  const borrados = await Promise.all([ADM.del(`/configuracion/equipos/${eq}`), ADM.del(`/configuracion/equipos/${eq}`)]);
  prueba('eliminar dos veces a la vez: una lo borra y la otra avisa', borrados.filter(x => x.s === 200).length === 1 && borrados.every(x => [200, 404, 409].includes(x.s)), j(borrados.map(x => x.s)));
  prueba('se van miembros y supervisores, y las incidencias no cambian', Number((await una('SELECT (SELECT COUNT(*) FROM incidencia_equipo_miembros WHERE equipo_id = ?) + (SELECT COUNT(*) FROM incidencia_equipo_supervisores WHERE equipo_id = ?) AS n', [eq, eq])).n) === 0
    && Number((await una('SELECT COUNT(*) AS n FROM incidencias')).n) === antesDeBorrar);
  v = await destinosDe(A, inc2);
  prueba('el asesor cae al respaldo de su tienda y nunca queda sin salida', v.destinos.length > 0 && v.r.d.opciones.supervision.origen !== 'equipo', j(v.r.d.opciones.supervision));
  prueba('y el supervisor eliminado deja de verificar por ese equipo', !(await cubre(SN.id)));
  r = await ADM.get('/configuracion/historial?limite=60');
  prueba('queda anotado en el historial', r.s === 200 && r.d.cambios.some(c => c.entidad === 'equipo' && c.accion === 'quitar' && c.clave === 'Equipo auditoría'), j(r.d.cambios.slice(0, 3)));

  // ------------------------------------------------------------ especialidad sin técnicos y apagada
  console.log('Especialidades');
  r = await ADM.del(`/configuracion/especialidades/${esp}/tecnicos/${T.id}`);
  prueba('queda sin técnicos', r.s === 200 && r.d.tecnicos.length === 0, j(r.d));
  r = await reportar(A, cat, 'Nadie atiende esta especialidad');
  prueba('una incidencia sin especialista sigue llegando al buzón de los técnicos', r.s === 201 && await enLista(T, 'buzon', r.d.incidencia.id), j(r.d));
  r = await ADM.put(`/configuracion/catalogos/especialidades/${esp}`, { activo: false });
  prueba('apagar la especialidad no rompe nada', r.s === 200 && (await ADM.get(`/configuracion/especialidades/${esp}`)).d.especialidad.activo === false, j(r.d));

  // ------------------------------------------------------------ el resto de la configuración y su efecto
  console.log('Cada cambio de Configuración tiene efecto');
  const { pais } = await una('SELECT e.pais_id AS pais FROM tiendas t JOIN empresas e ON e.id = t.empresa_id WHERE t.id = ?', [tienda]);
  await ADM.put(`/configuracion/paises/${pais}`, { habilitado: false, aviso: 'Pausa de auditoría' });
  r = await reportar(A, cat, 'Con el país apagado');
  prueba('país apagado: no se puede reportar', r.s >= 400 && r.s < 500, `${r.s} ${j(r.d)}`);
  await ADM.put(`/configuracion/paises/${pais}`, { habilitado: true });
  await ADM.put(`/configuracion/catalogos/categorias/${cat}`, { activo: false });
  r = await reportar(A, cat, 'Con la categoría apagada');
  prueba('categoría apagada: no se puede usar', r.s === 400, `${r.s} ${j(r.d)}`);
  await ADM.put(`/configuracion/catalogos/categorias/${cat}`, { activo: true });
  r = await ADM.post('/configuracion/catalogos/zonas', { nombre: 'Zona auditoría', tiendaId: tienda });
  const zonaNueva = (await una("SELECT id FROM incidencia_zonas WHERE nombre = 'Zona auditoría'")).id;
  r = await reportar(A, cat, 'En la zona recién creada', { zonaId: zonaNueva });
  prueba('una zona recién creada se usa de inmediato', r.s === 201 && r.d.incidencia.zona === 'Zona auditoría', `${r.s} ${j(r.d)}`);
  const rolAsesor = await idDeRol('Asesor de Ventas');
  const delAsesor = await permisosDe(rolAsesor);
  await ponerPermisos(rolAsesor, delAsesor.filter(p => p !== 'incidencias.reportar'), A);
  r = await reportar(A, cat, 'Sin permiso de reportar');
  prueba('quitar «reportar» a un rol surte efecto', r.s === 403, `${r.s} ${j(r.d)}`);
  await ADM.put(`/configuracion/roles/${rolAsesor}`, { permisos: delAsesor });
  r = await A.get('?vista=reportadas');
  prueba('al cambiar permisos, la sesión abierta se actualiza o se cierra (nunca falla)', [200, 401].includes(r.s), r.s);
  await A.reentrar();
  r = await reportar(T, cat, 'La técnica reporta un problema');
  prueba('el rol Técnico puede reportar', r.s === 201, `${r.s} ${j(r.d)}`);

  // ------------------------------------------------------------ quién entra a configurar
  console.log('Permisos por rol');
  const RUTAS = [['GET', 'estado'], ['GET', 'historial'], ['GET', 'paises'], ['PUT', 'paises/1'], ['GET', 'catalogos/zonas'], ['POST', 'catalogos/zonas'], ['GET', 'prioridades'], ['PUT', 'parametros'], ['GET', 'tecnicos'], ['POST', 'tecnicos'],
    ['GET', 'verificadores'], ['POST', 'verificadores'], ['DELETE', 'verificadores/1'], ['GET', 'equipos'], ['POST', 'equipos'], ['PUT', 'equipos/1'], ['DELETE', 'equipos/1'], ['POST', 'equipos/1/mover'], ['POST', 'equipos/1/miembros'],
    [`GET`, `especialidades/${esp}`], ['GET', `especialidades/${esp}/candidatos`], ['POST', `especialidades/${esp}/tecnicos`], ['DELETE', `especialidades/${esp}/tecnicos/1`], ['GET', 'destinos'], ['PUT', 'destinos'], ['GET', 'roles'], ['PUT', `roles/${rolAsesor}`]];
  const anonimo = new Persona('anonimo');
  for (const [nombre, p, esperado] of [['sin sesión', anonimo, 401], ['asesor', A, 403], ['supervisor', S, 403], ['técnica', T, 403], ['diseñador', DIS, 403], ['gerencia', GER, 403]]) {
    if (p !== anonimo) await p.reentrar();
    const malos = [];
    for (const [m, ruta] of RUTAS) { const x = await p.http(m, `/api/incidencias/configuracion/${ruta}`, m === 'GET' || m === 'DELETE' ? undefined : {}); if (x.s !== esperado) malos.push(`${m} ${ruta} → ${x.s}`); }
    prueba(`${nombre}: las ${RUTAS.length} rutas de configuración → ${esperado}`, !malos.length, j(malos));
  }
  const dom = await Promise.all([DIS, GER, T].map(p => dominios({ dominios: [] }, p)));
  prueba('ni diseñador, gerencia o técnica cambian los dominios', dom.every(x => x.s === 403), j(dom.map(x => x.s)));

  // ------------------------------------------------------------ entradas hostiles
  console.log('Muchos pases a la vez');
  const simultaneas = [];
  for (let n = 0; n < 14; n += 1) simultaneas.push((await reportar(A, cat, `Pase simultáneo número ${n + 1}`)).d.incidencia.id);
  const quienRecibe = (await destinosDe(A, simultaneas[0])).destinos[0];
  const pases = await Promise.all(simultaneas.map(id => fetch(`${BASE}/api/incidencias/${id}/reasignar`, { method: 'POST', headers: { Cookie: A.cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ tecnicoId: quienRecibe.id }), signal: AbortSignal.timeout(20000) }).then(x => x.status).catch(() => 'sin respuesta')));
  prueba('14 pases simultáneos de quien solo reporta terminan todos', pases.every(s => s === 200), j(pases));

  console.log('Entradas hostiles');
  const RAROS = ['abc', '-1', '0', '1e30', '999999999999999999', '1%27%20OR%201=1', 'null', '%00'];
  const CUERPOS = [{}, [], { usuarioIds: 'todos' }, { usuarioIds: [null, {}, [], -5, 1e30] }, { usuarioId: { $ne: 0 } }, { direccion: {} }, { nombre: 'x'.repeat(5000) }, { dominios: [null] }, '{"roto":', '"texto"', 'null'];
  const malos = [];
  const intentar = async (m, ruta, cuerpo) => { const x = await ADM.http(m, ruta, cuerpo); if (x.s >= 500 || (x.s < 300 && m !== 'GET')) malos.push(`${m} ${ruta} ${j(cuerpo)} → ${x.s}`); };
  for (const id of RAROS) {
    for (const [m, ruta] of [['GET', `equipos/${id}`], ['DELETE', `equipos/${id}`], ['POST', `equipos/${id}/mover`], ['GET', `especialidades/${id}`], ['GET', `especialidades/${id}/candidatos`], ['POST', `especialidades/${id}/tecnicos`], ['DELETE', `especialidades/${esp}/tecnicos/${id}`]]) {
      await intentar(m, `/api/incidencias/configuracion/${ruta}`, m === 'POST' ? { direccion: 'arriba', usuarioIds: [T.id] } : undefined);
    }
  }
  for (const cuerpo of CUERPOS) {
    for (const [m, ruta] of [['POST', `/api/incidencias/configuracion/equipos/${eqT}/mover`], ['POST', `/api/incidencias/configuracion/equipos/${eqT}/miembros`], ['POST', `/api/incidencias/configuracion/especialidades/${esp}/tecnicos`], ['POST', '/api/incidencias/configuracion/equipos'], ['PUT', '/api/admin/usuarios/dominios'], ['POST', '/api/admin/usuarios']]) {
      if (cuerpo && cuerpo.dominios && !ruta.includes('dominios')) continue;
      await intentar(m, ruta, cuerpo);
    }
  }
  prueba('ids y cuerpos raros: siempre un rechazo claro, nada cambia y nunca un error del servidor', !malos.length, j(malos.slice(0, 6)));
  r = await ADM.get(`/configuracion/especialidades/${esp}/candidatos?q=${encodeURIComponent("' OR 1=1 --")}`);
  prueba('buscar con comillas o comodines no devuelve a todos', r.s === 200 && r.d.candidatos.length === 0 && (await ADM.get(`/configuracion/especialidades/${esp}/candidatos?q=%25`)).d.candidatos.length === 0, j(r.d));
  r = await ADM.get(`/configuracion/especialidades/${esp}/candidatos?q[a]=1`);
  prueba('un parámetro de búsqueda que no es texto no rompe', r.s < 500, r.s);

  prueba('ninguna petición respondió con error del servidor', !errores500.length, j(errores500.slice(0, 5)));
}

verificar()
  .catch((error) => { malas++; console.error('ERROR', error); })
  .finally(async () => {
    console.log(`\n${buenas} OK, ${malas} fallas`);
    process.exit(malas ? 1 : 0);
  });
