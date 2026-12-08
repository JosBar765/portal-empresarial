// scripts/tickets/verificar-flujo.js
// Verifica el servidor de Tickets IT por HTTP contra las rutas reales: reportar, quién ve qué, cada acción según la persona,
// dos que toman a la vez, reintentos, plazos, compras, «A mí también», duplicados y cierre automático.
//
// Uso (base DESECHABLE con las migraciones aplicadas; crea sus propios usuarios de prueba y los borra al terminar):
//   node --require ./scripts/security/stub-storage.js scripts/tickets/verificar-flujo.js
const express = require('express');
const multer = require('multer');
const db = require('../../src/config/database');
const { requirePermission } = require('../../src/core/permissions/permissionMiddleware');
const calendario = require('../../src/core/calendario/calendarioLaboral');
const rutas = require('../../src/modules/tickets/routes');
const reglas = require('../../src/modules/tickets/reglas');
const { cerrarVencidos } = require('../../src/modules/tickets/cierreWatcher');

let buenas = 0;
let malas = 0;
const prueba = (nombre, condicion, detalle = '') => {
  condicion ? buenas++ : malas++;
  console.log(`  ${condicion ? 'OK   ' : 'FALLA'} ${nombre}${condicion ? '' : `  -> ${detalle}`}`);
};
const como_json = (r) => `${r.status} ${JSON.stringify(r.datos).slice(0, 220)}`;

const P_REPORTA = ['tickets.ver', 'tickets.reportar'];
const P_TECNICO = [...P_REPORTA, 'tickets.atender'];
const P_GERENTE = [...P_REPORTA, 'tickets.aprobar', 'tickets.reportes'];
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function levantar() {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    req.user = { id: Number(req.headers['x-usuario']), nombre: `Prueba ${req.headers['x-usuario']}`, permissions: (req.headers['x-permisos'] || '').split(',').filter(Boolean) };
    next();
  });
  app.use('/api/tickets', requirePermission('tickets.ver'), rutas);
  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Archivo no válido.' });
    console.error(err);
    return res.status(500).json({ error: 'interno' });
  });
  return new Promise(resolver => { const s = app.listen(0, '127.0.0.1', () => resolver(s)); });
}

function reglasPuras() {
  console.log('\nReglas y plazos');
  const horarios = [1, 2, 3, 4, 5].map(d => ({ dia_semana: d, laboral: 1, hora_inicio: '08:00', hora_fin: '18:00' }));
  horarios.push({ dia_semana: 6, laboral: 1, hora_inicio: '08:00', hora_fin: '12:00' }, { dia_semana: 7, laboral: 0 });
  const cfg = calendario.crearConfig({ horarios, paisGuatemalaId: 1 });
  const alta = { minutos_tomar: 60, minutos_resolver: 240 };
  const p = reglas.plazos(cfg, '2026-12-11 17:00:00', { tipo: 'falla' }, alta); // viernes a las 17:00
  prueba('El plazo salta la noche: alta del viernes 17:00 se toma antes del viernes 18:00', p.venceTomar === '2026-12-11 18:00:00', p.venceTomar);
  prueba('…y se resuelve el sábado 11:00', p.venceResolver === '2026-12-12 11:00:00', p.venceResolver);
  const s = reglas.plazos(cfg, '2026-12-10 09:00:00', { tipo: 'solicitud', plazo_cantidad: 3, plazo_unidad: 'dias' }, { minutos_tomar: 480 });
  prueba('Solicitud de 3 días hábiles pedida el jueves vence al cierre del lunes', s.venceResolver === '2026-12-14 18:00:00', s.venceResolver);
  prueba('Compra: sin plazo', reglas.plazos(cfg, '2026-12-10 09:00:00', { tipo: 'solicitud' }, null).venceResolver === null);
  const faltan = reglas.minutosAlDetener(cfg, '2026-12-10 09:00:00', '2026-12-10 11:00:00');
  prueba('Al poner en espera guarda lo que faltaba y al reanudar lo suma', faltan === 120 && reglas.reanudarPlazo(cfg, '2026-12-11 17:00:00', null, faltan) === '2026-12-12 09:00:00', faltan);
  prueba('Prioridad según cuánto afecta', ['no_puedo_trabajar', 'a_medias', 'puede_esperar'].map(i => reglas.prioridadDeFalla(i, false)).join() === 'alta,media,baja' && reglas.prioridadDeFalla('no_puedo_trabajar', true) === 'urgente');
  prueba('No se programa visita en domingo ni fuera de horario', reglas.errorDeVisita(cfg, '2026-12-10 09:00:00', '2026-12-13 09:00:00') && reglas.errorDeVisita(cfg, '2026-12-10 09:00:00', '2026-12-11 19:00:00') && !reglas.errorDeVisita(cfg, '2026-12-10 09:00:00', '2026-12-11 10:00:00'));
}

async function verificar() {
  reglasPuras();

  const [{ id: rolId }] = await db.query('SELECT id FROM roles ORDER BY id LIMIT 1', [], 'tp:rol');
  const marca = `tp${Date.now()}`;
  const nuevo = async (nombre) => (await db.query(
    "INSERT INTO usuarios (nombre, email, password_hash, rol_id, activo) VALUES (?, ?, 'x', ?, 1)",
    [nombre, `${nombre.replace(/\W/g, '')}.${marca}@prueba.local`, rolId], 'tp:usuario')).insertId;
  const R = await nuevo('Reporta');
  const O = await nuevo('Otra persona');
  const T1 = await nuevo('Tecnica uno');
  const T2 = await nuevo('Tecnico dos');
  const TS = await nuevo('Rol tecnico sin equipo');
  const J = await nuevo('Gerencia');
  const J0 = await nuevo('Coordina');
  const ids = [R, O, T1, T2, TS, J, J0];
  await db.query('INSERT INTO ticket_tecnicos (usuario_id, coordina, avisar_nuevos, activo) VALUES (?, 0, 1, 1), (?, 0, 1, 1), (?, 1, 1, 1)', [T1, T2, J0], 'tp:equipo');

  const sede = async (nombre) => (await db.query('SELECT id FROM ticket_sedes WHERE nombre = ?', [nombre], 'tp:sede'))[0].id;
  const edificio = await sede('Edificio MT');
  const [{ id: remota }] = await db.query("SELECT id FROM ticket_sedes WHERE atencion = 'remota' ORDER BY id LIMIT 1", [], 'tp:remota');
  const [{ id: area }] = await db.query('SELECT id FROM ticket_areas WHERE sede_id = ? ORDER BY orden LIMIT 1', [edificio], 'tp:area');
  const cat = async (nombre) => (await db.query('SELECT id FROM ticket_categorias WHERE nombre = ?', [nombre], 'tp:cat'))[0].id;
  const computadora = await cat('Computadora');
  const internet = await cat('Internet y red');
  const compra = await cat('Compra de equipo');
  const lista = async (tipo) => (await db.query('SELECT id FROM ticket_listas WHERE lista = ? ORDER BY orden LIMIT 1', [tipo], 'tp:lista'))[0].id;
  const motivoEspera = await lista('motivo_espera');
  const motivoSinVisita = await lista('motivo_sin_visita');
  const causa = await lista('causa');

  const servidor = await levantar();
  const base = `http://127.0.0.1:${servidor.address().port}/api/tickets`;
  const como = (usuario, permisos) => async (metodo, ruta, cuerpo, fotos) => {
    const cab = { 'x-usuario': String(usuario), 'x-permisos': permisos.join(',') };
    let body;
    if (fotos !== undefined) {
      const f = new FormData();
      for (const [k, v] of Object.entries(cuerpo || {})) if (v !== undefined && v !== null) f.append(k, String(v));
      fotos.forEach((x, i) => f.append('fotos', new Blob([x.datos || x], { type: x.tipo || 'image/png' }), `foto${i}.png`));
      body = f;
    } else if (cuerpo !== undefined) { cab['content-type'] = 'application/json'; body = JSON.stringify(cuerpo); }
    const res = await fetch(base + ruta, { method: metodo, headers: cab, body });
    return { status: res.status, datos: await res.json().catch(() => null) };
  };
  const rep = como(R, P_REPORTA);
  const otro = como(O, P_REPORTA);
  const t1 = como(T1, P_TECNICO);
  const t2 = como(T2, P_TECNICO);
  const sinEquipo = como(TS, P_TECNICO);
  const jefe = como(J, P_GERENTE);
  const coord = como(J0, P_TECNICO);

  let n = 0;
  const reporte = (extra = {}) => ({
    categoriaId: computadora, sedeId: edificio, areaId: area, asunto: 'No enciende la computadora', descripcion: 'Desde la mañana no enciende.',
    impacto: 'no_puedo_trabajar', telefono: '+502 55551234', idempotencyKey: `clave-${marca}-${++n}`, ...extra
  });

  console.log('\nReportar');
  let r = await rep('POST', '', reporte(), [PNG]);
  prueba('Reporta con foto: queda Nuevo, prioridad alta y con plazos', r.status === 201 && r.datos.ticket.estado === 'nuevo' && r.datos.ticket.prioridad === 'alta' && r.datos.ticket.vence_resolver && r.datos.archivos.length === 1, como_json(r));
  const A = r.datos.ticket.id;
  const codigoA = r.datos.ticket.correlativo;
  prueba('El código es IT-año-número', /^IT-\d{4}-\d{4}$/.test(codigoA), codigoA);
  const repetida = reporte();
  const uno = await rep('POST', '', repetida);
  const dos = await rep('POST', '', repetida);
  prueba('Reintentar el mismo envío no crea otro', uno.status === 201 && dos.datos.repetido === true && uno.datos.ticket.id === dos.datos.ticket.id, como_json(dos));
  const a_la_vez = reporte();
  const [x, y] = await Promise.all([rep('POST', '', a_la_vez), rep('POST', '', a_la_vez)]);
  prueba('Doble clic simultáneo: un solo ticket', x.status === 201 && y.status === 201 && x.datos.ticket.id === y.datos.ticket.id, `${como_json(x)} | ${como_json(y)}`);
  r = await rep('POST', '', reporte({ telefono: '' }));
  prueba('Sin teléfono se rechaza', r.status === 400, como_json(r));
  r = await rep('POST', '', reporte({ sedeId: remota, areaId: undefined }));
  prueba('Falla en sede remota sin AnyDesk se rechaza', r.status === 400 && /AnyDesk/.test(r.datos.error), como_json(r));
  r = await rep('POST', '', reporte(), [{ datos: Buffer.from('<script>alert(1)</script>'), tipo: 'image/png' }]);
  prueba('Un archivo que no es foto se rechaza', r.status === 400, como_json(r));
  r = await rep('POST', '', reporte({ solicitanteId: O }));
  prueba('Quien no es de IT no puede reportar a nombre de otro', r.status === 403, como_json(r));
  r = await como(R, ['tickets.ver'])('POST', '', reporte());
  prueba('Sin permiso de reportar: 403', r.status === 403, como_json(r));
  r = await rep('GET', '/formulario');
  prueba('El formulario recuerda sede y teléfono', r.datos.contacto.sede_id === edificio && r.datos.contacto.telefono === '+502 55551234' && r.datos.equipo.length === 0, como_json(r));
  const peligro = await rep('POST', '', reporte({ asunto: '<img src=x onerror=alert(1)>', impacto: 'puede_esperar' }));
  prueba('El texto se guarda tal cual (la pantalla lo escapa)', peligro.datos.ticket.asunto === '<img src=x onerror=alert(1)>', como_json(peligro));

  console.log('\nQuién ve qué');
  r = await otro('GET', `/${A}`);
  prueba('Otra persona no ve el ticket (404)', r.status === 404, como_json(r));
  r = await sinEquipo('GET', `/${A}`);
  prueba('Rol técnico que no está en el equipo IT tampoco', r.status === 404, como_json(r));
  r = await sinEquipo('GET', '?vista=bandeja');
  prueba('…ni entra a la bandeja', r.status === 403, como_json(r));
  r = await rep('GET', '?vista=bandeja');
  prueba('Quien reporta no entra a la bandeja', r.status === 403, como_json(r));
  r = await t1('GET', '?vista=bandeja&pestana=sin_tomar&q=' + codigoA);
  prueba('La bandeja busca por código', r.status === 200 && r.datos.length === 1 && r.datos[0].semaforo, como_json(r));
  r = await otro('GET', '?vista=mios');
  prueba('«Mis tickets» solo trae los propios', r.status === 200 && r.datos.length === 0, como_json(r));
  r = await jefe('GET', `/${A}`);
  prueba('Gerencia no ve fallas ajenas', r.status === 404, como_json(r));

  console.log('\nTomar y atender');
  const [m, k] = await Promise.all([t1('POST', `/${A}/tomar`), t2('POST', `/${A}/tomar`)]);
  prueba('Dos toman a la vez: solo uno lo logra', [m.status, k.status].filter(s => s === 200).length === 1 && [m.status, k.status].includes(409), `${como_json(m)} | ${como_json(k)}`);
  const duena = m.status === 200 ? t1 : t2;
  const ajeno = m.status === 200 ? t2 : t1;
  const ID_AJENO = m.status === 200 ? T2 : T1;
  r = await ajeno('POST', `/${A}/resolver`, { idempotencyKey: `res-${marca}-${++n}`, modalidad: 'presencial', solucion: 'x' });
  prueba('Otro técnico no puede resolver lo que no es suyo', r.status === 409, como_json(r));
  r = await rep('POST', `/${A}/tomar`);
  prueba('Quien reporta no puede tomar', r.status === 409, como_json(r));
  r = await duena('POST', `/${A}/comentarios`, { texto: 'La fuente huele a quemado', interno: true, idempotencyKey: `nota-${marca}` });
  const repiteNota = await duena('POST', `/${A}/comentarios`, { texto: 'La fuente huele a quemado', interno: true, idempotencyKey: `nota-${marca}` });
  prueba('La nota interna no se duplica al reintentar', repiteNota.datos.eventos.filter(e => e.texto === 'La fuente huele a quemado').length === 1, como_json(repiteNota));
  r = await rep('GET', `/${A}`);
  prueba('Quien reporta no ve la nota interna', !r.datos.eventos.some(e => e.interno) && r.datos.anteriores.length === 0, como_json(r));
  r = await rep('POST', `/${A}/comentarios`, { texto: 'Gracias', interno: true, idempotencyKey: `resp-${marca}` });
  prueba('Su comentario nunca es interno', r.status === 201 && r.datos.eventos.some(e => e.texto === 'Gracias' && !e.interno), como_json(r));

  r = await duena('POST', `/${A}/visita`, { fecha: '2020-01-02', hora: '10:00' });
  prueba('Visita en el pasado se rechaza', r.status === 400, como_json(r));
  const lunes = reglas.finDelDiaHabil(await require('../../src/core/calendario/calendarioService').cargar(), reglas.ahora(), 3).slice(0, 10);
  r = await duena('POST', `/${A}/visita`, { fecha: lunes, hora: '09:00', mensaje: 'Llego a las 9.' });
  prueba('Programa la visita', r.status === 200 && r.datos.ticket.estado === 'visita_programada' && r.datos.visitas.length === 1, como_json(r));
  r = await duena('GET', `/agenda?desde=${lunes}&hasta=${lunes}`);
  prueba('La visita sale en la agenda', r.status === 200 && r.datos.some(v => v.ticket_id === A), como_json(r));
  r = await rep('POST', `/${A}/otra-fecha`, { texto: 'Mejor por la tarde' });
  prueba('Quien reporta pide otra fecha', r.status === 200 && r.datos.ticket.estado === 'en_atencion' && r.datos.visitas[0].situacion === 'cancelada', como_json(r));
  await duena('POST', `/${A}/visita`, { fecha: lunes, hora: '15:00' });
  r = await duena('POST', `/${A}/visita-no-hecha`, { motivoId: motivoSinVisita });
  prueba('Visita que no se pudo hacer, con motivo', r.status === 200 && r.datos.ticket.estado === 'en_atencion' && r.datos.visitas[0].situacion === 'no_hecha', como_json(r));

  const antes = (await duena('GET', `/${A}`)).datos.ticket;
  r = await duena('POST', `/${A}/espera`, { motivoId: motivoEspera, mensaje: 'Pedimos la fuente.' });
  prueba('Pone en espera y detiene el reloj', r.status === 200 && r.datos.ticket.estado === 'en_espera' && r.datos.ticket.semaforo.situacion === 'detenido', como_json(r));
  r = await rep('POST', `/${A}/responder`, { texto: 'Ya la dejé en recepción.' });
  prueba('La respuesta de quien reporta reanuda', r.status === 200 && r.datos.ticket.estado === 'en_atencion' && r.datos.ticket.vence_resolver >= antes.vence_resolver, como_json(r));

  r = await ajeno('POST', `/${A}/prioridad`, { prioridad: 'urgente', motivo: 'Es la caja principal' });
  prueba('IT cambia la prioridad y se recalcula el plazo', r.status === 200 && r.datos.ticket.prioridad === 'urgente' && r.datos.ticket.vence_resolver < antes.vence_resolver, como_json(r));
  r = await ajeno('POST', `/${A}/asignar`, { tecnicoId: ID_AJENO });
  prueba('Solo coordinación asigna', r.status === 409, como_json(r));
  r = await coord('POST', `/${A}/asignar`, { tecnicoId: TS });
  prueba('No se asigna a quien no está en el equipo', r.status === 400, como_json(r));
  r = await coord('POST', `/${A}/asignar`, { tecnicoId: ID_AJENO, nota: 'Te toca' });
  prueba('Coordinación reasigna', r.status === 200 && r.datos.ticket.tecnico_id === ID_AJENO, como_json(r));
  const tec = ajeno;

  console.log('\nResolver, confirmar y reabrir');
  await tec('POST', `/${A}/visita`, { fecha: lunes, hora: '11:00' });
  r = await tec('POST', `/${A}/resolver`, { idempotencyKey: `res-${marca}-${++n}`, modalidad: 'presencial', solucion: 'Se cambió la fuente.', causaId: causa, repuestos: 'Fuente 500 W' }, [PNG]);
  prueba('Resuelve con foto y queda por confirmar', r.status === 200 && r.datos.ticket.estado === 'resuelto' && r.datos.ticket.confirmar_antes && r.datos.archivos.some(f => f.etapa === 'solucion'), como_json(r));
  prueba('Resuelto antes de la visita, esta queda cancelada y no cuenta como hecha', r.datos.visitas.every(v => !['programada', 'hecha'].includes(v.situacion)), como_json(r));
  r = await rep('POST', `/${A}/sigue-fallando`, { texto: 'Se volvió a apagar' });
  prueba('«Sigue fallando» lo devuelve a su técnico', r.status === 200 && r.datos.ticket.estado === 'en_atencion' && r.datos.ticket.tecnico_id === ID_AJENO && r.datos.ticket.reaperturas === 1, como_json(r));
  await tec('POST', `/${A}/resolver`, { idempotencyKey: `res-${marca}-${++n}`, modalidad: 'presencial', solucion: 'Se cambió el cable.' }, []);
  r = await tec('POST', `/${A}/confirmar`, {});
  prueba('El técnico no puede confirmar por quien reportó', r.status === 409, como_json(r));
  r = await rep('POST', `/${A}/confirmar`, { calificacion: 'buena' });
  prueba('Quien reportó confirma y califica', r.status === 200 && r.datos.ticket.estado === 'cerrado' && r.datos.ticket.calificacion === 'buena' && r.datos.acciones.includes('reabrir'), como_json(r));
  await db.query('UPDATE tickets SET cerrado_en = NOW() - INTERVAL 8 DAY WHERE id = ?', [A], 'tp:viejo');
  r = await rep('POST', `/${A}/reabrir`, { texto: 'Otra vez' });
  prueba('Pasados 7 días ya no se reabre', r.status === 409, como_json(r));

  console.log('\nCompras');
  r = await rep('POST', '', reporte({ categoriaId: compra, asunto: 'Monitor nuevo', impacto: undefined }));
  prueba('Una compra nace «Por aprobar», sin plazo', r.datos.ticket.estado === 'por_aprobar' && r.datos.ticket.vence_resolver === null && r.datos.ticket.prioridad === null, como_json(r));
  const C = r.datos.ticket.id;
  r = await t1('POST', `/${C}/tomar`);
  prueba('IT no puede tomarla antes de que gerencia apruebe', r.status === 409, como_json(r));
  r = await t1('POST', `/${C}/aprobar`, {});
  prueba('IT no aprueba compras', r.status === 409, como_json(r));
  r = await jefe('GET', '?vista=compras');
  prueba('Gerencia ve la compra pendiente', r.status === 200 && r.datos.some(t => t.id === C), como_json(r));
  r = await jefe('POST', `/${C}/aprobar`, { comentario: 'Adelante' });
  prueba('Gerencia aprueba y pasa a IT', r.status === 200 && r.datos.ticket.estado === 'nuevo', como_json(r));
  const C2 = (await rep('POST', '', reporte({ categoriaId: compra, asunto: 'Silla gamer', impacto: undefined }))).datos.ticket.id;
  r = await jefe('POST', `/${C2}/rechazar`, {});
  prueba('Rechazar exige motivo', r.status === 400, como_json(r));
  r = await jefe('POST', `/${C2}/rechazar`, { motivo: 'No es de informática' });
  prueba('Gerencia rechaza', r.status === 200 && r.datos.ticket.estado === 'anulado', como_json(r));

  console.log('\n«A mí también», duplicados y a nombre de otro');
  r = await rep('POST', '', reporte({ categoriaId: internet, asunto: 'Sin internet' }));
  const RED = r.datos.ticket.id;
  const codigoRed = r.datos.ticket.correlativo;
  r = await otro('GET', `/similares?sedeId=${edificio}&categoriaId=${internet}`);
  prueba('Avisa que ya hay un reporte parecido', r.status === 200 && r.datos.some(t => t.id === RED), como_json(r));
  r = await otro('POST', `/${RED}/a-mi-tambien`);
  await otro('POST', `/${RED}/a-mi-tambien`);
  r = await otro('GET', `/${RED}`);
  prueba('«A mí también» lo sube a urgente y no cuenta dos veces', r.status === 200 && r.datos.ticket.prioridad === 'urgente' && r.datos.ticket.afectados === 1, como_json(r));
  prueba('…sin ver teléfono, descripción ni conversación de quien reportó', r.datos.ticket.telefono === null && r.datos.ticket.descripcion === null && r.datos.archivos.length === 0 && !r.datos.eventos.some(e => e.tipo === 'comentario') && !r.datos.acciones.includes('comentar'), como_json(r));
  r = await otro('GET', '?vista=mios');
  prueba('…tampoco en su lista', r.datos.length === 1 && r.datos[0].telefono === null, como_json(r));
  r = await otro('POST', `/${A}/a-mi-tambien`);
  prueba('«A mí también» no abre un ticket ya cerrado', r.status === 404, como_json(r));
  r = await otro('POST', `/${RED}/confirmar`, {});
  prueba('Un afectado mira, pero no decide', r.status === 409, como_json(r));
  r = await t1('POST', '', reporte({ solicitanteNombre: 'Don Julio (bodega)', canal: 'llamada', asunto: 'Sin red en bodega', categoriaId: internet, tomar: true }));
  prueba('IT crea a nombre de alguien sin cuenta y lo toma', r.status === 201 && r.datos.ticket.solicitante_id === null && r.datos.ticket.estado === 'en_atencion' && r.datos.ticket.canal === 'llamada', como_json(r));
  r = await t1('POST', '', reporte({ solicitanteId: R, canal: 'mensaje', asunto: 'Sin red otra vez', categoriaId: internet }));
  const DUP = r.datos.ticket.id;
  r = await t1('POST', `/${DUP}/duplicado`, { correlativo: codigoRed });
  prueba('Se marca como duplicado del principal', r.status === 200 && r.datos.ticket.estado === 'anulado' && r.datos.ticket.duplicado_de === RED, como_json(r));

  console.log('\nDevolver y anular');
  await t1('POST', `/${RED}/tomar`);
  r = await rep('POST', `/${RED}/anular`, { motivo: 'x' });
  prueba('Ya tomado, quien reportó no lo anula', r.status === 409, como_json(r));
  r = await t1('POST', `/${RED}/devolver`, { motivo: 'Es del proveedor' });
  prueba('Devuelve a la bandeja', r.status === 200 && r.datos.ticket.estado === 'nuevo' && r.datos.ticket.tecnico_id === null, como_json(r));
  r = await otro('POST', `/${RED}/anular`, { motivo: 'x' });
  prueba('Un afectado no puede anular', r.status === 409, como_json(r));
  r = await rep('POST', `/${RED}/anular`, { motivo: 'Ya volvió el internet' });
  prueba('Quien reportó anula', r.status === 200 && r.datos.ticket.estado === 'anulado', como_json(r));

  console.log('\nCierre automático, resumen y avisos');
  const B = uno.datos.ticket.id;
  await t1('POST', `/${B}/tomar`);
  await t1('POST', `/${B}/resolver`, { idempotencyKey: `res-${marca}-${++n}`, modalidad: 'remoto', solucion: 'Reiniciado.' }, []);
  prueba('Recién resuelto no se cierra solo', await cerrarVencidos() === 0);
  await db.query('UPDATE tickets SET resuelto_en = NOW() - INTERVAL 15 DAY WHERE id = ?', [B], 'tp:resuelto_viejo');
  const cerrados = await cerrarVencidos();
  r = await rep('GET', `/${B}`);
  prueba('Sin respuesta en el plazo se cierra solo', cerrados === 1 && r.datos.ticket.estado === 'cerrado', `${cerrados} ${como_json(r)}`);
  r = await rep('POST', `/${B}/reabrir`, { texto: 'Volvió a fallar' });
  prueba('…y se puede reabrir dentro de los 7 días', r.status === 200 && r.datos.ticket.estado === 'en_atencion', como_json(r));
  r = await t1('GET', '/resumen');
  prueba('El resumen de IT trae los contadores', r.status === 200 && r.datos.bandeja && typeof r.datos.bandeja.sin_tomar === 'number', como_json(r));
  r = await rep('GET', '/resumen');
  prueba('El de quien reporta no', r.status === 200 && !r.datos.bandeja && !r.datos.compras, como_json(r));
  const avisos = await db.query("SELECT tipo, COUNT(*) AS n FROM notificaciones WHERE modulo = 'tickets' AND usuario_id IN (?) GROUP BY tipo", [ids], 'tp:avisos');
  const tipos = avisos.map(a => a.tipo);
  prueba('Se guardaron los avisos', ['ticket_nuevo', 'ticket_tomado', 'ticket_visita', 'ticket_resuelto', 'ticket_por_aprobar'].every(t => tipos.includes(t)), tipos.join(', '));

  console.log('\nSedes remotas, aviso general y ausencias');
  r = await rep('POST', '', reporte({ sedeId: remota, areaId: undefined, anydesk: '123 456 789' }));
  const REM = r.datos.ticket.id;
  await t1('POST', `/${REM}/tomar`);
  r = await t1('POST', `/${REM}/visita`, { fecha: lunes, hora: '09:00' });
  prueba('En sede remota no se programan visitas', r.status === 400, como_json(r));
  r = await t1('GET', `/${REM}`);
  prueba('…y la ficha no ofrece programarla', r.status === 200 && !r.datos.acciones.includes('programar_visita'), como_json(r));
  r = await rep('POST', '/avisos', { mensaje: 'x', tipo: 'falla', hasta: lunes });
  prueba('Solo IT publica avisos generales', r.status === 403, como_json(r));
  await db.query('INSERT INTO ticket_perfiles (usuario_id, sede_id) VALUES (?, ?)', [O, edificio], 'tp:perfil_o');
  r = await t1('POST', '/avisos', { mensaje: 'Sin internet en Edificio MT: ya estamos en ello.', tipo: 'falla', sedeId: edificio, hasta: `${lunes} 12:00` });
  const aviso = r.datos && r.datos.find(a => a.mensaje.startsWith('Sin internet en Edificio MT'));
  prueba('IT publica un aviso y todos lo ven', r.status === 201 && aviso && (await rep('GET', '/avisos')).datos.some(a => a.id === aviso.id), como_json(r));
  r = await t1('DELETE', `/avisos/${aviso.id}`);
  prueba('IT lo quita', r.status === 200 && !r.datos.some(a => a.id === aviso.id), como_json(r));
  r = await t1('POST', '/ausencias', { usuarioId: T2, desde: lunes, hasta: lunes });
  prueba('Un técnico no registra ausencias ajenas', r.status === 403, como_json(r));
  const hoy = reglas.ahora().slice(0, 10);
  r = await coord('POST', '/ausencias', { usuarioId: T1, desde: hoy, hasta: lunes, reasignarA: T2 });
  prueba('Coordinación registra la ausencia y reasigna sus tickets', r.status === 201 && r.datos.reasignados >= 1 && (await t2('GET', `/${REM}`)).datos.ticket.tecnico_id === T2, como_json(r));
  r = await coord('GET', '/formulario');
  prueba('El equipo marca quién está ausente', r.datos.equipo.some(e => e.id === T1 && e.ausente), como_json(r));
  r = await coord('GET', '/ausencias');
  const mia = r.datos.find(a => a.usuario_id === T1);
  r = await coord('DELETE', `/ausencias/${mia.id}`);
  prueba('La ausencia se puede quitar', r.status === 200 && !r.datos.some(a => a.id === mia.id), como_json(r));

  console.log('\nLo que piden las pantallas');
  r = await rep('GET', `/plazo?categoriaId=${computadora}&impacto=no_puedo_trabajar&varios=1`);
  prueba('Anuncia prioridad y plazo antes de enviar', r.status === 200 && r.datos.prioridad === 'urgente' && r.datos.venceResolver, como_json(r));
  r = await rep('GET', `/plazo?categoriaId=${compra}`);
  prueba('…y que una compra va a aprobación', r.datos.requiereAprobacion === true, como_json(r));
  r = await t1('GET', `/disponibilidad?mes=${lunes.slice(0, 7)}`);
  prueba('El calendario marca los días no laborales', r.status === 200 && r.datos.dias.some(d => !d.laboral) && r.datos.dias.find(d => d.fecha === lunes).ini === 480, como_json(r));
  r = await rep('GET', `/disponibilidad?mes=${lunes.slice(0, 7)}`);
  prueba('Solo IT consulta la disponibilidad', r.status === 403, como_json(r));
  r = await rep('POST', '', reporte({ relacionadoCon: A, asunto: 'Volvió a pasar' }));
  prueba('Un reporte nuevo queda enlazado con el anterior', r.status === 201 && r.datos.ticket.anterior && r.datos.ticket.anterior.id === A, como_json(r));
  r = await otro('POST', '', reporte({ relacionadoCon: A }));
  prueba('No se enlaza con un ticket ajeno', r.status === 404, como_json(r));
  const [generales] = await db.query("SELECT SUM(usuario_id = ?) AS propio, SUM(usuario_id = ?) AS ajeno FROM notificaciones WHERE tipo = 'ticket_aviso_general'", [O, R], 'tp:generales');
  prueba('El aviso general llega a la campana de esa sede y no de otra', Number(generales.propio) === 1 && Number(generales.ajeno) === 0, JSON.stringify(generales));

  console.log('\nFirma, orden en PDF y avisos de plazo');
  const watcher = require('../../src/modules/tickets/cierreWatcher');
  const TRAZO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const orden = async (usuario, permisos, id) => {
    const res = await fetch(`${base}/${id}/orden`, { headers: { 'x-usuario': String(usuario), 'x-permisos': permisos.join(',') } });
    return { status: res.status, tipo: res.headers.get('content-type'), cuerpo: Buffer.from(await res.arrayBuffer()) };
  };
  const resuelto = async () => {
    const id = (await rep('POST', '', reporte())).datos.ticket.id;
    await t1('POST', `/${id}/tomar`);
    await t1('POST', `/${id}/resolver`, { modalidad: 'presencial', solucion: 'Cable nuevo — probado ✔', idempotencyKey: `res-${marca}-${id}` }, []);
    return id;
  };
  const F = (await rep('POST', '', reporte())).datos.ticket.id;
  let o = await orden(R, P_REPORTA, F);
  prueba('Sin técnico todavía no hay orden', o.status === 404, o.status);
  await t1('POST', `/${F}/tomar`);
  o = await orden(T1, P_TECNICO, F);
  prueba('IT imprime la orden en blanco', o.status === 200 && o.tipo === 'application/pdf' && o.cuerpo.subarray(0, 4).toString() === '%PDF', o.status);
  o = await orden(O, P_REPORTA, F);
  prueba('Otra persona no ve la orden', o.status === 404, o.status);
  await t1('POST', `/${F}/resolver`, { modalidad: 'presencial', solucion: 'Cable nuevo — probado ✔', idempotencyKey: `res-${marca}-${F}` }, []);
  const firma = (extra = {}) => ({ nombre: 'Ana López', idempotencyKey: `firma-${marca}-${F}`, ...extra });
  r = await rep('POST', `/${F}/firma`, firma(), [TRAZO]);
  prueba('Quien reportó no firma por la pantalla del técnico', r.status === 409, como_json(r));
  r = await t1('POST', `/${F}/firma`, firma({ nombre: '' }), [TRAZO]);
  prueba('La firma pide el nombre', r.status === 400, como_json(r));
  r = await t1('POST', `/${F}/firma`, firma(), []);
  prueba('…y el dibujo', r.status === 400, como_json(r));
  r = await t1('POST', `/${F}/firma`, firma(), [TRAZO]);
  prueba('Firmar en pantalla cierra el ticket', r.status === 200 && r.datos.ticket.estado === 'cerrado' && r.datos.ticket.firma_nombre === 'Ana López' && r.datos.ticket.firmado_en, como_json(r));
  r = await t1('POST', `/${F}/firma`, firma(), [TRAZO]);
  prueba('Repetir la firma no la duplica', r.status === 200 && r.datos.eventos.filter(e => e.texto.includes('firmó de conformidad')).length === 1, como_json(r));
  o = await orden(R, P_REPORTA, F);
  prueba('Quien reportó descarga la orden firmada', o.status === 200 && o.cuerpo.length > 1500, o.status);
  r = await rep('POST', `/${F}/reabrir`, { texto: 'Volvió a fallar' });
  prueba('Al reabrir, la firma anterior ya no cuenta', r.datos.ticket.firmado_en === null && r.datos.ticket.firma_url === null, como_json(r));

  const P = await resuelto();
  r = await t1('POST', `/${P}/firma`, { medio: 'papel', nombre: 'Ana López', idempotencyKey: `papel-${marca}` }, [TRAZO]);
  prueba('La hoja firmada en papel cierra el ticket y queda adjunta', r.status === 200 && r.datos.ticket.estado === 'cerrado' && !r.datos.ticket.firma_url && r.datos.archivos.some(a => a.etapa === 'orden_firmada'), como_json(r));

  const contar = async (tipo, id, usuario) => (await db.query(
    'SELECT COUNT(*) AS n FROM notificaciones WHERE tipo = ? AND referencia_id = ? AND usuario_id = ?', [tipo, id, usuario], 'tp:plazos'))[0].n;
  const V = (await rep('POST', '', reporte())).datos.ticket.id;
  await db.query("UPDATE tickets SET vence_tomar = '2020-01-01 08:00:00' WHERE id = ?", [V], 'tp:vencer_tomar');
  await watcher.avisarPlazos();
  await watcher.avisarPlazos();
  prueba('Sin tomar a tiempo: avisa una sola vez a quien coordina', (await contar('ticket_sin_tomar', V, J0)) === 1, await contar('ticket_sin_tomar', V, J0));
  await t1('POST', `/${V}/tomar`);
  await db.query("UPDATE tickets SET vence_resolver = '2020-01-01 08:00:00' WHERE id = ?", [V], 'tp:vencer');
  await watcher.avisarPlazos();
  await watcher.avisarPlazos();
  prueba('Vencido: avisa al técnico y a quien coordina, una vez', (await contar('ticket_vencido', V, T1)) === 1 && (await contar('ticket_vencido', V, J0)) === 1);
  await db.query("UPDATE tickets SET vence_resolver = '2020-01-02 08:00:00' WHERE id = ?", [V], 'tp:vencer_otra');
  await watcher.avisarPlazos();
  prueba('Si el plazo cambia, vuelve a avisar', (await contar('ticket_vencido', V, T1)) === 2);
  r = await t1('GET', '/personas?q=Reporta');
  prueba('La búsqueda de personas dice su sede', r.status === 200 && r.datos.some(p => p.sede), como_json(r));

  console.log('\nReporte IT');
  const bajarF5 = async (usuario, permisos, ruta) => {
    const res = await fetch(`${base}${ruta}`, { headers: { 'x-usuario': String(usuario), 'x-permisos': permisos.join(',') } });
    return { status: res.status, tipo: res.headers.get('content-type'), cuerpo: Buffer.from(await res.arrayBuffer()) };
  };
  r = await rep('GET', '/reporte');
  prueba('Quien solo reporta no ve el reporte', r.status === 403, como_json(r));
  r = await t1('GET', '/reporte');
  prueba('IT ve las cifras del mes', r.status === 200 && r.datos.cifras.recibidos > 0 && r.datos.cifras.resueltos <= r.datos.cifras.recibidos && !r.datos.filas, como_json(r));
  prueba('…con sede, categoría y técnico', r.datos.porSede.length > 0 && r.datos.porCategoria.length > 0 && r.datos.tecnicos.length > 0, como_json(r));
  prueba('Las categorías se juntan en cinco como máximo', r.datos.porCategoria.length <= 5);
  r = await t1('GET', '/reporte?desde=2020-01-01&hasta=2020-01-31');
  prueba('Un periodo sin tickets sale en cero', r.status === 200 && r.datos.cifras.recibidos === 0 && r.datos.cifras.a_tiempo === null, como_json(r));
  r = await t1('GET', '/reporte?desde=2026-02-01&hasta=2026-01-01');
  prueba('Un rango al revés se rechaza', r.status === 400, como_json(r));
  let a = await bajarF5(T1, P_TECNICO, '/reporte.pdf?lista=1');
  prueba('El reporte baja en PDF', a.status === 200 && a.tipo === 'application/pdf' && a.cuerpo.subarray(0, 4).toString() === '%PDF', a.status);
  a = await bajarF5(T1, P_TECNICO, '/reporte.csv');
  prueba('…y en CSV para Excel', a.status === 200 && a.cuerpo.toString('utf8').includes('"Ticket","Reportado"'), a.status);
  a = await bajarF5(R, P_REPORTA, '/reporte.csv');
  prueba('Quien solo reporta no lo descarga', a.status === 403, a.status);
  const { celda } = require('../../src/modules/tickets/services/reporteArchivoService');
  prueba('Un asunto que parece fórmula se guarda como texto', celda('=1+1') === `"'=1+1"` && celda('Normal') === '"Normal"');

  console.log('\nConfiguración');
  r = await t1('GET', '/config');
  prueba('Un técnico que no coordina no configura', r.status === 403, como_json(r));
  r = await coord('GET', '/config');
  prueba('Coordinación ve toda la configuración', r.status === 200 && r.datos.equipo.length >= 2 && r.datos.categorias.length > 5 && r.datos.sedes.length > 2 && r.datos.permisos.filas.length === 7, como_json(r));
  const equipoInicialF5 = r.datos.equipo;
  // La base puede traer otra persona que coordina: aquí debe quedar una sola.
  await db.query('UPDATE ticket_tecnicos SET coordina = 0 WHERE usuario_id <> ?', [J0], 'tp:un_coordinador');
  r = await coord('POST', '/config/equipo', { usuarioId: J0, coordina: false, avisarNuevos: true });
  prueba('No se puede quedar sin quien coordine', r.status === 409, como_json(r));
  r = await coord('DELETE', `/config/equipo/${J0}`);
  prueba('…ni quitando a esa persona', r.status === 409, como_json(r));
  r = await coord('POST', '/config/equipo', { usuarioId: O, coordina: false, avisarNuevos: false });
  prueba('Agrega a alguien al equipo', r.status === 200 && r.datos.equipo.length === equipoInicialF5.length + 1 && r.datos.equipo.some(e => e.id === O && e.puede_atender !== undefined), como_json(r));
  r = await coord('DELETE', `/config/equipo/${O}`);
  prueba('…y lo quita', r.status === 200 && !r.datos.equipo.some(e => e.id === O), como_json(r));

  r = await coord('POST', '/config/categorias', { nombre: `Prueba ${marca}`, tipo: 'solicitud', plazoCantidad: 2, plazoUnidad: 'dias' });
  const nuevaF5 = r.datos.categorias?.find(c => c.nombre === `Prueba ${marca}`);
  prueba('Crea una categoría de solicitud con plazo', r.status === 200 && nuevaF5 && nuevaF5.prioridad === 'baja' && nuevaF5.plazo_cantidad === 2, como_json(r));
  r = await coord('POST', '/config/categorias', { nombre: `Prueba ${marca}`, tipo: 'falla' });
  prueba('No repite el nombre', r.status === 409, como_json(r));
  r = await coord('POST', '/config/categorias', { id: nuevaF5.id, nombre: nuevaF5.nombre, tipo: 'falla', activo: false });
  const apagadaF5 = r.datos.categorias?.find(c => c.id === nuevaF5.id);
  prueba('Al editar se oculta, y el tipo no cambia', r.status === 200 && !apagadaF5.activo && apagadaF5.tipo === 'solicitud', como_json(r));

  const plazosAntes = (await coord('GET', '/config')).datos.prioridades;
  const enHoras = plazosAntes.map(p => ({ codigo: p.codigo, tomar: p.minutos_tomar / 60, resolver: p.minutos_resolver / 60 }));
  r = await coord('POST', '/config/prioridades', { prioridades: enHoras.map(p => (p.codigo === 'alta' ? { ...p, resolver: 0.1 } : p)) });
  prueba('Resolver no puede ser menor que tomar', r.status === 400, como_json(r));
  r = await coord('POST', '/config/prioridades', { prioridades: enHoras });
  prueba('Guarda los plazos en minutos', r.status === 200 && r.datos.prioridades.every((p, i) => p.minutos_resolver === plazosAntes[i].minutos_resolver), como_json(r));

  r = await coord('POST', '/config/sedes', { nombre: `Bodega ${marca}`, atencion: 'presencial', areas: ['Recepción', 'recepción', 'Patio'] });
  const bodegaF5 = r.datos.sedes?.find(s => s.nombre === `Bodega ${marca}`);
  prueba('Crea una sede con sus áreas, sin repetirlas', r.status === 200 && bodegaF5 && bodegaF5.areas.length === 2, como_json(r));
  r = await coord('POST', '/config/sedes', { id: bodegaF5.id, nombre: bodegaF5.nombre, atencion: 'remota', areas: ['Patio'], activo: false });
  const cambiadaF5 = r.datos.sedes?.find(s => s.id === bodegaF5.id);
  prueba('Edita la sede: quita un área y la apaga', r.status === 200 && cambiadaF5.areas.join() === 'Patio' && !cambiadaF5.activo && cambiadaF5.atencion === 'remota', como_json(r));

  r = await coord('POST', '/config/listas', { lista: 'causa', texto: `Causa ${marca}` });
  const causaF5 = r.datos.listas?.causa.find(x => x.texto === `Causa ${marca}`);
  prueba('Agrega a una lista', r.status === 200 && Boolean(causaF5), como_json(r));
  r = await coord('DELETE', `/config/listas/${causaF5.id}`);
  prueba('…y lo quita', r.status === 200 && !r.datos.listas.causa.some(x => x.id === causaF5.id), como_json(r));

  r = await coord('POST', '/config/reglas', { dias_reapertura: 999 });
  prueba('Una regla fuera de rango se rechaza', r.status === 400, como_json(r));
  r = await coord('POST', '/config/reglas', { aviso_tomado: 0 });
  prueba('Guarda un aviso apagado', r.status === 200 && r.datos.parametros.aviso_tomado === 0, como_json(r));
  const ZF5 = (await rep('POST', '', reporte())).datos.ticket.id;
  await t1('POST', `/${ZF5}/tomar`);
  const avisosF5 = (await db.query("SELECT COUNT(*) AS n FROM notificaciones WHERE tipo = 'ticket_tomado' AND referencia_id = ?", [ZF5], 'tp:apagado'))[0].n;
  prueba('…y ya no se envía', avisosF5 === 0, avisosF5);
  await coord('POST', '/config/reglas', { aviso_tomado: 1, aviso_resumen: 1 });
  await db.query("DELETE FROM parametros_sistema WHERE clave = 'tickets.resumen_enviado'", [], 'tp:resumen');
  const watchF5 = require('../../src/modules/tickets/cierreWatcher');
  const primeroF5 = await watchF5.resumenDiario('2026-12-09 08:05:00');
  const segundoF5 = await watchF5.resumenDiario('2026-12-09 09:00:00');
  const tempranoF5 = await watchF5.resumenDiario('2026-12-10 07:00:00');
  prueba('El resumen diario sale una vez, desde las 8', primeroF5 === true && segundoF5 === false && tempranoF5 === false, [primeroF5, segundoF5, tempranoF5].join());
  await coord('POST', '/config/reglas', { aviso_resumen: 0 });

  console.log('\nSeguridad: todas las rutas');
  const todas = require('../../src/modules/tickets/routes').stack.filter(x => x.route)
    .map(x => ({ metodo: Object.keys(x.route.methods)[0].toUpperCase(), ruta: x.route.path }));
  // Abiertas a cualquiera con `tickets.ver`: cada una entrega solo lo propio o catálogos.
  const ABIERTAS = ['GET /formulario', 'GET /similares', 'GET /resumen', 'GET /plazo', 'GET /avisos', 'GET /', 'POST /'];
  const propio = (await rep('POST', '', reporte({ categoriaId: compra, impacto: undefined, asunto: 'Compra privada' }))).datos.ticket.id;
  const nadie = como(O, []);
  const fallan = { sinVer: [], ajeno: [], gestion: [] };
  for (const { metodo, ruta } of todas) {
    const url = ruta.replace(':id', String(propio));
    const cuerpo = metodo === 'POST' ? { idempotencyKey: `sec-${marca}-${++n}` } : undefined;
    let res = await nadie(metodo, url, cuerpo);
    if (res.status !== 403) fallan.sinVer.push(`${metodo} ${ruta} ${res.status}`);
    if (ABIERTAS.includes(`${metodo} ${ruta}`)) continue;
    res = await otro(metodo, url, cuerpo);
    const deUnTicket = ruta.startsWith('/:id');
    if (res.status !== (deUnTicket ? 404 : 403)) (deUnTicket ? fallan.ajeno : fallan.gestion).push(`${metodo} ${ruta} ${res.status}`);
  }
  prueba(`Sin «tickets.ver», las ${todas.length} rutas se niegan`, todas.length > 45 && !fallan.sinVer.length, fallan.sinVer.join('; '));
  prueba('Un ticket ajeno responde «no existe» en todas sus rutas', !fallan.ajeno.length, fallan.ajeno.join('; '));
  prueba('Lo de IT, reporte y configuración se niega a quien solo reporta', !fallan.gestion.length, fallan.gestion.join('; '));
  r = await rep('GET', `/${propio}`);
  prueba('…y el ticket quedó como estaba', r.status === 200 && r.datos.ticket.estado === 'por_aprobar', como_json(r));
  for (const [quien, actor] of [['quien solo reporta', otro], ['rol técnico fuera del equipo', sinEquipo], ['gerencia', jefe]]) {
    r = await actor('GET', '/?vista=bandeja');
    prueba(`La bandeja se niega a ${quien}`, r.status === 403, como_json(r));
  }
  r = await t1('GET', '/?vista=compras');
  prueba('Un técnico no ve las compras por aprobar', r.status === 403, como_json(r));
  r = await jefe('POST', '/config/reglas', { dias_reapertura: 1 });
  prueba('Gerencia ve el reporte pero no configura', r.status === 403 && (await jefe('GET', '/reporte')).status === 200, como_json(r));

  console.log('\nSeguridad: privacidad y configuración');
  const falla = (await rep('POST', '', reporte({ anydesk: '987 654 321', asunto: 'Caída compartida' }))).datos.ticket.id;
  await otro('POST', `/${falla}/a-mi-tambien`);
  r = await otro('GET', '/?q=987%20654');
  prueba('Quien solo sigue no encuentra el ticket buscando el AnyDesk ajeno', r.status === 200 && !r.datos.some(x => x.id === falla), como_json(r));
  r = await rep('GET', '/?q=987%20654');
  prueba('…quien reportó sí', r.datos.some(x => x.id === falla), como_json(r));
  await t1('POST', `/${falla}/tomar`);
  await t1('POST', `/${falla}/resolver`, { modalidad: 'remota', solucion: 'Listo', idempotencyKey: `sec-${marca}-${++n}` });
  await rep('POST', `/${falla}/confirmar`, { comentario: 'Mi clave es secreta' });
  r = await otro('GET', `/${falla}`);
  prueba('Quien solo sigue no lee el comentario de cierre ni los datos de contacto', r.status === 200 && !JSON.stringify(r.datos).includes('secreta') && !r.datos.ticket.telefono && !r.datos.ticket.anydesk, como_json(r));
  const configurador = como(J, [...P_REPORTA, 'tickets.configurar']);
  r = await configurador('GET', '/personas?q=Otra');
  prueba('Quien configura sin ser del equipo puede buscar personas', r.status === 200 && r.datos.length > 0, como_json(r));
  const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  r = await configurador('POST', '/ausencias', { usuarioId: T2, desde: manana, hasta: manana });
  prueba('…y registrar una ausencia', r.status === 201, como_json(r));
  // Una persona marcada como coordinación cuyo rol no puede atender no cuenta.
  const [sinAtender] = await db.query("SELECT r.id FROM roles r WHERE NOT EXISTS (SELECT 1 FROM rol_permisos rp JOIN permisos p ON p.id = rp.permiso_id WHERE rp.rol_id = r.id AND p.codigo = 'tickets.atender') LIMIT 1", [], 'tp:rol_sin');
  await db.query('UPDATE usuarios SET rol_id = ? WHERE id = ?', [sinAtender.id, O], 'tp:rol_o');
  await db.query('INSERT INTO ticket_tecnicos (usuario_id, coordina, avisar_nuevos, activo) VALUES (?, 1, 0, 1) ON DUPLICATE KEY UPDATE coordina = 1, activo = 1', [O], 'tp:falso_coordinador');
  r = await coord('POST', '/config/equipo', { usuarioId: J0, coordina: false, avisarNuevos: true });
  prueba('No deja como único coordinador a quien no puede atender', r.status === 409, como_json(r));
  r = await coord('DELETE', `/config/equipo/${O}`);
  prueba('…y a esa persona sí se puede quitar', r.status === 200, como_json(r));

  console.log('\nCorrelativos');
  const codigos = (await db.query('SELECT correlativo FROM tickets WHERE creado_por IN (?) ORDER BY id', [ids], 'tp:codigos')).map(c => c.correlativo);
  prueba('Sin códigos repetidos', new Set(codigos).size === codigos.length, codigos.join(', '));

  servidor.close();
  await limpiar(ids, marca);
}

async function limpiar(ids, marca) {
  const mios = (await db.query('SELECT id FROM tickets WHERE creado_por IN (?)', [ids], 'tp:mios')).map(t => t.id);
  if (mios.length) {
    await db.query('UPDATE tickets SET duplicado_de = NULL, relacionado_con = NULL WHERE id IN (?)', [mios], 'tp:limpia_dup');
    for (const tabla of ['ticket_archivos', 'ticket_visitas', 'ticket_afectados', 'ticket_eventos']) {
      await db.query(`DELETE FROM ${tabla} WHERE ticket_id IN (?)`, [mios], 'tp:limpia');
    }
    await db.query('DELETE FROM tickets WHERE id IN (?)', [mios], 'tp:limpia_tickets');
  }
  await db.query('DELETE FROM notificaciones WHERE usuario_id IN (?)', [ids], 'tp:limpia_avisos');
  await db.query('DELETE FROM ticket_avisos WHERE creado_por IN (?)', [ids], 'tp:limpia_generales');
  await db.query('DELETE FROM ticket_ausencias WHERE usuario_id IN (?)', [ids], 'tp:limpia_ausencias');
  await db.query('DELETE FROM ticket_perfiles WHERE usuario_id IN (?)', [ids], 'tp:limpia_perfiles');
  await db.query('DELETE FROM ticket_tecnicos WHERE usuario_id IN (?)', [ids], 'tp:limpia_equipo');
  await db.query('DELETE FROM idempotency_keys WHERE idempotency_key LIKE ?', [`%${marca}%`], 'tp:limpia_claves');
  await db.query('DELETE FROM usuarios WHERE id IN (?)', [ids], 'tp:limpia_usuarios');
}

db.listo
  .then(verificar)
  .then(() => { console.log(`\n${buenas} correctas, ${malas} con falla.`); process.exit(malas ? 1 : 0); })
  .catch((error) => { console.error(error); process.exit(1); });
