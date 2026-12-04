// scripts/pantallas/verificar-api.js
// Checks the Pantallas panel API over HTTP against the real routes. Storage is replaced in memory.
//
// Use only on a DISPOSABLE database with the migrations applied (it wipes the pantalla_* tables):
//   BASE_DESECHABLE=si node scripts/pantallas/verificar-api.js
if (process.env.BASE_DESECHABLE !== 'si') {
  console.error('Refusing to run: set BASE_DESECHABLE=si only when DB_* point to a disposable database.');
  process.exit(1);
}
const express = require('express');
const db = require('../../src/config/database');
const config = require('../../src/config/env');
const storage = require('../../src/core/files/supabaseStorage');
const { requirePermission } = require('../../src/core/permissions/permissionMiddleware');
const rutas = require('../../src/modules/pantallas/routes');
const rutasTelevision = require('../../src/modules/pantallas/rutasPublicas');
const { LIMITE_CUERPO } = require('../../src/modules/pantallas/constantes');

const PREFIJO = `${config.supabase.url.replace(/\/+$/, '')}/storage/v1/object/public/${config.supabase.bucketPantallas}/`;
const borrados = [];
let subidas = 0;
storage.pantallas.subir = async (buffer) => ({ path: 'x', url: `${PREFIJO}img${++subidas}.png`, size: buffer.length });
storage.pantallas.eliminar = async (url) => { borrados.push(url); return true; };

let buenas = 0;
let malas = 0;
const prueba = (nombre, condicion, detalle) => {
  condicion ? buenas++ : malas++;
  console.log(`  ${condicion ? 'OK   ' : 'FALLA'} ${nombre}${condicion ? '' : `  -> ${JSON.stringify(detalle)}`}`);
};

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const GIF = Buffer.from('R0lGODlhAQABAIAAAP///wAAACwAAAAAAQABAAACAkQBADs=', 'base64');

const PERMISOS = {
  admin: 'pantallas.ver,pantallas.editar,pantallas.administrar',
  editor: 'pantallas.ver,pantallas.editar',
  lector: 'pantallas.ver'
};

async function levantar() {
  const app = express();
  app.use(rutasTelevision);
  app.use('/api/pantallas', express.json({ limit: LIMITE_CUERPO }));
  app.use((req, res, next) => {
    const nivel = req.headers['x-nivel'];
    req.user = { id: Number(req.headers['x-usuario']), nombre: `Persona ${nivel}`, permissions: PERMISOS[nivel].split(',') };
    next();
  });
  app.use('/api/pantallas', requirePermission('pantallas.ver'), rutas);
  return new Promise(listo => { const s = app.listen(0, '127.0.0.1', () => listo(s)); });
}

async function crearUsuario(nombre, permisos) {
  const email = `${nombre}.pantallas@prueba.local`;
  await db.query('DELETE FROM usuarios WHERE email = ?', [email]);
  await db.query('DELETE FROM roles WHERE nombre = ?', [`Prueba ${nombre}`]);
  const rol = await db.query('INSERT INTO roles (nombre) VALUES (?)', [`Prueba ${nombre}`]);
  await db.query('INSERT INTO rol_permisos (rol_id, permiso_id) SELECT ?, id FROM permisos WHERE codigo IN (?, ?, ?)',
    [rol.insertId, ...[0, 1, 2].map(i => permisos.split(',')[i] || '')]);
  const u = await db.query('INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)', [nombre, email, 'x', rol.insertId]);
  return u.insertId;
}

async function verificar() {
  for (const tabla of ['pantalla_asignaciones', 'pantalla_personas', 'pantalla_contenido_destinos', 'pantalla_contenidos', 'pantalla_cumpleanos', 'pantallas']) {
    await db.query(`DELETE FROM ${tabla}`);
  }
  const ids = {};
  for (const nivel of Object.keys(PERMISOS)) ids[nivel] = await crearUsuario(nivel, PERMISOS[nivel]);
  const servidor = await levantar();
  const base = `http://127.0.0.1:${servidor.address().port}/api/pantallas`;
  const pedir = async (nivel, metodo, ruta, cuerpo) => {
    const archivo = cuerpo instanceof FormData;
    const r = await fetch(base + ruta, {
      method: metodo,
      headers: { 'x-nivel': nivel, 'x-usuario': String(ids[nivel]), ...(cuerpo && !archivo ? { 'content-type': 'application/json' } : {}) },
      body: archivo ? cuerpo : cuerpo && JSON.stringify(cuerpo)
    });
    return { s: r.status, b: await r.json().catch(() => null) };
  };
  const imagen = (buffer, tipo, nombre) => { const f = new FormData(); f.append('archivo', new Blob([buffer], { type: tipo }), nombre); return f; };

  console.log('Pantallas');
  const p1 = (await pedir('admin', 'POST', '/pantallas', { nombre: 'Planta' })).b;
  const p2 = (await pedir('admin', 'POST', '/pantallas', { nombre: 'Planta', orientacion: 'vertical' })).b;
  prueba('slug único', p1.slug === 'planta' && p2.slug === 'planta-2', [p1.slug, p2.slug]);
  prueba('la pantalla no tiene clave', !('clave' in p1), p1);
  prueba('editor no crea pantallas', (await pedir('editor', 'POST', '/pantallas', { nombre: 'X' })).s === 403);

  console.log('Accesos');
  prueba('sin registro no ve pantallas', (await pedir('editor', 'GET', '/pantallas')).b.length === 0);
  const accesos = (await pedir('admin', 'GET', '/accesos')).b;
  prueba('lista usuarios con acceso', [ids.admin, ids.editor, ids.lector].every(i => accesos.some(a => a.id === i)), accesos);
  prueba('marca administradores', accesos.find(a => a.id === ids.admin)?.es_admin === true, accesos);
  prueba('editor no ve accesos', (await pedir('editor', 'GET', '/accesos')).s === 403);
  await pedir('admin', 'PUT', `/accesos/${ids.editor}`, { pantallas: [p1.id, 9999], permiso_cumple: 'agregar' });
  const yo = (await pedir('editor', 'GET', '/contexto')).b;
  prueba('contexto del editor', yo.usuario.pantallas.join() === String(p1.id) && yo.usuario.permiso_cumple === 'agregar', yo.usuario);
  prueba('ajustes iniciales', yo.ajustes.talleres.length === 8 && yo.ajustes.categorias.length === 4, yo.ajustes);
  prueba('no se cambia el acceso de un administrador', (await pedir('admin', 'PUT', `/accesos/${ids.admin}`, { pantallas: [] })).s === 400);

  console.log('Pantallas del editor');
  prueba('cambia la cinta de la suya', (await pedir('editor', 'PUT', `/pantallas/${p1.id}`, { nombre: 'Otro', cinta: 'Hola' })).b.nombre === 'Planta');
  prueba('no toca una ajena', (await pedir('editor', 'PUT', `/pantallas/${p2.id}`, { cinta: 'x' })).s === 403);
  prueba('lector no cambia la cinta', (await pedir('lector', 'PUT', `/pantallas/${p1.id}`, { cinta: 'x' })).s === 403);

  console.log('Contenidos');
  const sub = await pedir('editor', 'POST', '/subir', imagen(PNG, 'image/png', 'a.png'));
  prueba('sube PNG', sub.s === 200 && sub.b.url.startsWith(PREFIJO), sub);
  prueba('sube GIF', (await pedir('editor', 'POST', '/subir', imagen(GIF, 'image/gif', 'a.gif'))).s === 200);
  prueba('rechaza un texto disfrazado', (await pedir('editor', 'POST', '/subir', imagen(Buffer.from('<svg/>'), 'image/png', 'a.png'))).s === 400);
  const grande = await pedir('editor', 'POST', '/subir', imagen(Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png', 'g.png'));
  prueba('rechaza más de 10 MB', grande.s === 400 && /10 MB/.test(grande.b.error), grande);
  prueba('lector no sube', (await pedir('lector', 'POST', '/subir', imagen(PNG, 'image/png', 'a.png'))).s === 403);

  const url = sub.b.url;
  const c = (await pedir('editor', 'POST', '/contenidos', { tipo: 'imagen', titulo: 'Foto', datos: { img: url }, pantallas: [p1.id], desde: '2026-12-01', dias: [1, 2] })).b;
  prueba('crea y devuelve como el original', c.editable === true && c.activo === true && c.desde === '2026-12-01' && c.dias.join() === '1,2' && c.datos.img === url, c);
  prueba('editor no publica en todas', (await pedir('editor', 'POST', '/contenidos', { tipo: 'anuncio', todas: true })).s === 403);
  prueba('editor no publica en ajena', (await pedir('editor', 'POST', '/contenidos', { tipo: 'anuncio', pantallas: [p2.id] })).s === 403);
  prueba('cuerpo de 500 KB', (await pedir('editor', 'POST', '/contenidos', { tipo: 'ordenes', datos: { t: 'a'.repeat(500000) }, pantallas: [p1.id] })).s === 200);
  const mixto = (await pedir('admin', 'POST', '/contenidos', { tipo: 'anuncio', titulo: 'Mixto', pantallas: [p1.id, p2.id] })).b;
  const visto = (await pedir('editor', 'GET', `/contenidos/${mixto.id}`)).b;
  prueba('ve el mixto sin poder cambiarlo', visto.editable === false, visto);
  prueba('no apaga el mixto', (await pedir('editor', 'PATCH', `/contenidos/${mixto.id}`, { activo: false })).s === 403);
  const copia = (await pedir('editor', 'POST', `/contenidos/${mixto.id}/duplicar`)).b;
  prueba('copia apagada y solo en las suyas', copia.activo === false && copia.pantallas.join() === String(p1.id) && copia.titulo === 'Mixto (copia)', copia);
  const doble = (await pedir('editor', 'POST', `/contenidos/${c.id}/duplicar`)).b;

  const orden = async () => (await pedir('admin', 'GET', '/contenidos')).b.map(x => x.id);
  const antes = await orden();
  await pedir('admin', 'POST', `/contenidos/${antes[1]}/mover`, { direccion: 'subir' });
  const despues = await orden();
  prueba('mover sube un lugar', despues[0] === antes[1] && despues[1] === antes[0], [antes, despues]);
  await pedir('admin', 'POST', `/contenidos/${despues[2]}/mover`, { direccion: 'subir', visibles: [despues[0], despues[2]] });
  const filtrado = await orden();
  prueba('mover con filtro salta las filas ocultas', filtrado[0] === despues[2] && filtrado[2] === despues[0] && filtrado[1] === despues[1], [despues, filtrado]);

  prueba('no elimina encendido', (await pedir('editor', 'DELETE', `/contenidos/${c.id}`)).s === 409);
  await pedir('editor', 'PATCH', `/contenidos/${c.id}`, { activo: false });
  prueba('elimina apagado', (await pedir('editor', 'DELETE', `/contenidos/${c.id}`)).s === 200);
  prueba('conserva la imagen que usa la copia', !borrados.includes(url), borrados);
  await pedir('editor', 'DELETE', `/contenidos/${doble.id}`);
  prueba('borra la imagen que ya nadie usa', borrados.includes(url), borrados);

  console.log('Cumpleaños');
  const cumple = (await pedir('editor', 'POST', '/cumpleanos', { nombre: 'Ana', dia: 4, mes: 12 })).b;
  prueba('con «agregar» agrega', cumple.nombre === 'Ana', cumple);
  prueba('con «agregar» no borra', (await pedir('editor', 'DELETE', `/cumpleanos/${cumple.id}`)).s === 403);
  prueba('con «agregar» no reemplaza', (await pedir('editor', 'POST', '/cumpleanos/importar', { filas: [], reemplazar: true })).s === 403);
  prueba('lector no agrega', (await pedir('lector', 'POST', '/cumpleanos', { nombre: 'B', dia: 1, mes: 1 })).s === 403);
  const mala = await pedir('admin', 'POST', '/cumpleanos/importar', { filas: [{ nombre: 'C', dia: 1, mes: 1 }, { nombre: 'D', dia: 40, mes: 1 }], reemplazar: true });
  prueba('una fila mala no importa nada', mala.s === 400 && (await pedir('lector', 'GET', '/cumpleanos')).b.length === 1, mala);
  const vacia = await pedir('admin', 'POST', '/cumpleanos/importar', { filas: [], reemplazar: true });
  prueba('reemplazar sin filas no borra la lista', vacia.s === 400 && (await pedir('admin', 'GET', '/cumpleanos')).b.length === 1, vacia);
  await pedir('admin', 'POST', '/cumpleanos/importar', { filas: [{ nombre: 'C', dia: 1, mes: 1 }], reemplazar: true });
  prueba('reemplaza la lista', (await pedir('admin', 'GET', '/cumpleanos')).b.map(x => x.nombre).join() === 'C');

  console.log('Ajustes');
  prueba('editor no cambia ajustes', (await pedir('editor', 'PUT', '/ajustes', { empresa: 'X' })).s === 403);
  const logo = (await pedir('admin', 'POST', '/subir', imagen(PNG, 'image/png', 'l.png'))).b.url;
  await pedir('admin', 'PUT', '/ajustes', { empresa: 'Mundi', logo });
  const ajustes = (await pedir('admin', 'PUT', '/ajustes', { logo: '' })).b;
  prueba('guarda solo lo enviado', ajustes.empresa === 'Mundi' && ajustes.logo === '' && ajustes.talleres.length === 8, ajustes);
  prueba('borra el logo quitado', borrados.includes(logo), borrados);

  console.log('Televisión');
  const raiz = `http://127.0.0.1:${servidor.address().port}`;
  const tv = async (ruta) => {
    const r = await fetch(raiz + ruta);
    const tipo = r.headers.get('content-type') || '';
    return { s: r.status, h: r.headers, b: tipo.includes('json') ? await r.json() : await r.text() };
  };
  await pedir('admin', 'PUT', '/ajustes', { empresa: 'Mundi' });
  await pedir('admin', 'POST', '/contenidos', { tipo: 'anuncio', titulo: 'En todas', todas: true });
  await pedir('admin', 'POST', '/contenidos', { tipo: 'anuncio', titulo: 'Apagado', todas: true, activo: false });
  await pedir('admin', 'POST', '/contenidos', { tipo: 'anuncio', titulo: 'Solo la otra', pantallas: [p2.id] });
  const actual = (await pedir('admin', 'GET', '/pantallas')).b.find(p => p.id === p1.id);
  const feed = await tv(`/api/tv/${actual.slug}`);
  const titulos = (feed.b.contenidos || []).map(x => x.titulo);
  prueba('entra sin sesión', feed.s === 200 && feed.b.empresa === 'Mundi' && feed.b.pantalla.nombre === actual.nombre, feed.b);
  prueba('solo lo activo de esa pantalla', titulos.includes('En todas') && !titulos.includes('Apagado') && !titulos.includes('Solo la otra'), titulos);
  const enPanel = (await pedir('admin', 'GET', '/contenidos')).b.filter(x => x.activo && (x.todas || x.pantallas.includes(p1.id))).map(x => x.titulo);
  prueba('la televisión sigue el orden de la lista', titulos.join('|') === enPanel.join('|'), [enPanel, titulos]);
  prueba('no revela datos internos', feed.b.contenidos.every(x => !('pantallas' in x) && !('autor' in x) && !('creado_por' in x)), feed.b);
  prueba('sin cumpleaños si nadie los usa', feed.b.cumpleanos.length === 0, feed.b.cumpleanos);
  prueba('no se guarda en caché', feed.h.get('cache-control') === 'no-store', feed.h.get('cache-control'));
  await pedir('admin', 'POST', '/contenidos', { tipo: 'cumpleanos', todas: true });
  const conCumple = (await tv(`/api/tv/${actual.slug}`)).b.cumpleanos;
  prueba('cumpleaños sin identificadores', conCumple.length === 1 && Object.keys(conCumple[0]).sort().join() === 'area,dia,mes,nombre', conCumple);
  prueba('pantalla inexistente', (await tv('/api/tv/nada')).s === 404);
  const pagina = await tv(`/tv/${actual.slug}`);
  prueba('sirve la página', pagina.s === 200 && pagina.b.includes('id="lienzo"'), pagina.s);
  for (const archivo of ['js/reproductor.js', 'comun/plantillas.js', 'comun/plantillas.css', 'comun/fuentes/inter-latin-400-normal.woff2']) {
    prueba(`sirve ${archivo}`, (await tv(`/tv/${archivo}`)).s === 200);
  }

  await pedir('admin', 'DELETE', `/pantallas/${p2.id}`);
  prueba('eliminar pantalla', (await pedir('admin', 'GET', '/pantallas')).b.length === 1);

  servidor.close();
  console.log(`\n${buenas} OK, ${malas} fallas`);
  process.exit(malas ? 1 : 0);
}

verificar().catch(error => { console.error(error); process.exit(1); });
