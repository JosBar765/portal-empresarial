// src/modules/pantallas/services/reglas.js
// Reglas puras (sin base ni HTTP): quién ve y cambia qué, y cómo se limpia lo que llega.
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero } = require('../../../core/utils/validar');
const { PERMISOS, TIPOS, NIVEL_CUMPLE, LARGOS, DEFECTOS, TEXTOS } = require('../constantes');

const prohibido = (mensaje) => new ErrorDeNegocio(mensaje, 403);

// ---- Persona y permisos

function actorDe(usuario, permisoCumpleGuardado, asignadas, todasLasPantallas) {
  const permisos = usuario.permissions || [];
  const esAdmin = permisos.includes(PERMISOS.ADMINISTRAR);
  const puedeEditar = esAdmin || permisos.includes(PERMISOS.EDITAR);
  let permisoCumple = 'ninguno';
  if (esAdmin) permisoCumple = 'completo';
  else if (puedeEditar && permisoCumpleGuardado) permisoCumple = permisoCumpleGuardado;
  return {
    id: usuario.id, nombre: usuario.nombre, esAdmin, puedeEditar, permisoCumple,
    pantallas: esAdmin ? todasLasPantallas : asignadas
  };
}

function exigirEdicion(actor) {
  if (!actor.puedeEditar) throw prohibido(TEXTOS.soloLectura);
}

// Ver: está en alguna de sus pantallas (o en todas), o es un borrador sin pantalla que creó.
function puedeVer(actor, c) {
  if (actor.esAdmin) return true;
  if (c.todas) return actor.pantallas.length > 0;
  if (!c.pantallas.length) return c.creado_por === actor.id;
  return c.pantallas.some(p => actor.pantallas.includes(p));
}

// Cambiar: no puede afectar pantallas ajenas.
function puedeModificar(actor, c) {
  if (actor.esAdmin) return true;
  if (!actor.puedeEditar || c.todas) return false;
  if (!c.pantallas.length) return c.creado_por === actor.id;
  return c.pantallas.every(p => actor.pantallas.includes(p));
}

function validarDestinos(actor, { todas, pantallas }) {
  if (actor.esAdmin) return;
  if (todas) throw prohibido(TEXTOS.soloAdminTodas);
  if (pantallas.some(p => !actor.pantallas.includes(p))) throw prohibido(TEXTOS.pantallaNoAsignada);
}

function exigirCumple(actor, nivel) {
  if (NIVEL_CUMPLE[actor.permisoCumple] >= NIVEL_CUMPLE[nivel]) return;
  throw prohibido(nivel === 'completo' && actor.permisoCumple === 'agregar' ? TEXTOS.cumpleSoloAgregar : TEXTOS.cumpleSinPermiso);
}

function exigirApagado(c) {
  if (c.activo) throw new ErrorDeNegocio(TEXTOS.apagarAntes(c.titulo), 409);
}

// ---- Limpieza de entradas

// Corta por caracteres, no por unidades UTF-16, para no partir un emoji.
const texto = (v, max) => (v == null ? null : Array.from(String(v)).slice(0, max).join(''));
const recortado = (v, max) => (texto(v, max) || '').trim();
const acotar = (v, min, max) => Math.max(min, Math.min(max, v));
const color = (v) => (/^#[0-9a-fA-F]{6}$/.test(v || '') ? v : null);
const hora = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') ? v : null);

function fecha(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) ? v : null;
}

const idsUnicos = (lista) => [...new Set((Array.isArray(lista) ? lista : []).map(aEntero).filter(Boolean))];

function normalizarContenido(b = {}) {
  if (!TIPOS.includes(b.tipo)) throw new ErrorDeNegocio(TEXTOS.tipoInvalido, 400);
  const duracion = Number(b.duracion);
  const dias = (Array.isArray(b.dias) ? b.dias : []).map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6);
  return {
    tipo: b.tipo,
    titulo: texto(b.titulo, LARGOS.TITULO) || DEFECTOS.TITULO,
    datos: b.datos && typeof b.datos === 'object' && !Array.isArray(b.datos) ? b.datos : {},
    duracion: duracion ? acotar(Math.round(duracion), 3, 300) : null,
    orden: acotar(Math.trunc(Number(b.orden) || 0), -1000000, 1000000),
    activo: b.activo !== false,
    todas: !!b.todas,
    desde: fecha(b.desde),
    hasta: fecha(b.hasta),
    dias: [...new Set(dias)].sort((x, y) => x - y),
    hora_desde: hora(b.hora_desde),
    hora_hasta: hora(b.hora_hasta),
    pantallas: idsUnicos(b.pantallas)
  };
}

function normalizarPantalla(b = {}) {
  return {
    nombre: texto(b.nombre, LARGOS.NOMBRE_PANTALLA) || DEFECTOS.PANTALLA,
    descripcion: texto(b.descripcion, LARGOS.DESCRIPCION),
    orientacion: b.orientacion === 'vertical' ? 'vertical' : 'horizontal',
    tema: color(b.tema) || DEFECTOS.TEMA,
    cinta: texto(b.cinta, LARGOS.CINTA),
    duracion_def: acotar(Math.round(Number(b.duracion_def) || DEFECTOS.DURACION_PANTALLA), 5, 120),
    mostrar_reloj: b.mostrar_reloj !== false
  };
}

function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, LARGOS.SLUG) || 'pantalla';
}

// Carpetas de public/tv: una pantalla con ese nombre chocaría con ellas.
const RESERVADOS = new Set(['comun', 'js']);

function slugLibre(base, ocupados) {
  const raiz = slugify(base);
  let slug = raiz;
  for (let i = 2; ocupados.has(slug) || RESERVADOS.has(slug); i++) slug = `${raiz}-${i}`;
  return slug;
}

function normalizarCumple(b = {}) {
  const nombre = recortado(b.nombre, LARGOS.NOMBRE_CUMPLE);
  if (!nombre) throw new ErrorDeNegocio(TEXTOS.cumpleSinNombre, 400);
  const dia = Number(b.dia);
  const mes = Number(b.mes);
  if (!Number.isInteger(dia) || !Number.isInteger(mes) || dia < 1 || dia > 31 || mes < 1 || mes > 12) {
    throw new ErrorDeNegocio(TEXTOS.cumpleFecha(nombre), 400);
  }
  return { nombre, dia, mes, area: texto(b.area, LARGOS.AREA) };
}

const listaDeTextos = (lista, max) => [...new Set((Array.isArray(lista) ? lista : []).map(t => recortado(t, max)).filter(Boolean))];

// Se queda con la primera aparición de cada nombre, sin distinguir mayúsculas.
function sinNombresRepetidos(lista) {
  const vistos = new Set();
  return lista.filter(x => {
    const clave = x.nombre.toLowerCase();
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

function normalizarGrupos(lista, campo, max) {
  const grupos = (Array.isArray(lista) ? lista : [])
    .map(g => ({ nombre: recortado(g?.nombre, LARGOS.TALLER), [campo]: listaDeTextos(g?.[campo], max) }))
    .filter(g => g.nombre && g[campo].length);
  return sinNombresRepetidos(grupos);
}

// Devuelve solo las claves que llegaron.
function normalizarAjustes(b = {}) {
  const salida = {};
  if (b.empresa != null) salida.empresa = texto(b.empresa, LARGOS.EMPRESA);
  if (b.logo != null) salida.logo = texto(b.logo, LARGOS.LOGO);
  if (Array.isArray(b.talleres) || Array.isArray(b.grupos)) {
    const grupos = normalizarGrupos(b.grupos, 'talleres', LARGOS.TALLER);
    // La lista completa de talleres incluye siempre los de los grupos.
    salida.talleres = listaDeTextos([...grupos.flatMap(g => g.talleres), ...(Array.isArray(b.talleres) ? b.talleres : [])], LARGOS.TALLER);
    salida.grupos = grupos;
  }
  if (b.ubicaciones && typeof b.ubicaciones === 'object') {
    const grupos = normalizarGrupos(b.ubicaciones.grupos, 'ubicaciones', LARGOS.UBICACION);
    const enGrupo = new Set(grupos.flatMap(g => g.ubicaciones));
    salida.ubicaciones = { grupos, sueltas: listaDeTextos(b.ubicaciones.sueltas, LARGOS.UBICACION).filter(u => !enGrupo.has(u)) };
  }
  if (Array.isArray(b.categorias)) {
    salida.categorias = sinNombresRepetidos(b.categorias.map(c => ({
      nombre: recortado(c?.nombre, LARGOS.CATEGORIA),
      color: color(c?.color) || '',
      icono: /^[a-zA-Z]{2,20}$/.test(c?.icono || '') ? c.icono : DEFECTOS.ICONO
    })).filter(c => c.nombre));
  }
  return salida;
}

// ---- Archivos del bucket del módulo

// `prefijo` es la URL pública del bucket; así nunca se toca un archivo ajeno.
function urlsDeArchivo(valor, prefijo) {
  const escapado = prefijo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patron = new RegExp(`${escapado}[A-Za-z0-9_-]+\\.[a-z0-9]+`, 'g');
  const encontradas = new Set();
  const recorrer = (v) => {
    if (typeof v === 'string') (v.match(patron) || []).forEach(u => encontradas.add(u));
    else if (v && typeof v === 'object') Object.values(v).forEach(recorrer);
  };
  recorrer(valor);
  return [...encontradas];
}

function urlsQuitadas(antes, despues, prefijo) {
  const quedan = new Set(urlsDeArchivo(despues, prefijo));
  return urlsDeArchivo(antes, prefijo).filter(u => !quedan.has(u));
}

// ---- Orden

// De lo que el actor puede ver, lo que tiene en la lista filtrada.
function enVista(visibles, enPantalla) {
  if (!Array.isArray(enPantalla)) return visibles;
  const pedidos = new Set(enPantalla.map(Number));
  return visibles.filter(id => pedidos.has(id));
}

function exigirFilasParaReemplazar(filas, reemplazar) {
  if (reemplazar && !filas.length) throw new ErrorDeNegocio(TEXTOS.cumpleReemplazoVacio, 400);
}

// Intercambia con el vecino visible y renumera todo; devuelve solo las filas cuyo orden cambia.
function reordenar(todos, visibles, id, paso) {
  const vecino = visibles[visibles.indexOf(id) + paso];
  if (visibles.indexOf(id) < 0 || vecino === undefined) return [];
  const lista = [...todos];
  const a = lista.findIndex(c => c.id === id);
  const b = lista.findIndex(c => c.id === vecino);
  [lista[a], lista[b]] = [lista[b], lista[a]];
  return lista.map((c, k) => ({ id: c.id, orden: k * 10, antes: c.orden }))
    .filter(c => c.orden !== c.antes).map(({ id: fila, orden }) => ({ id: fila, orden }));
}

module.exports = {
  actorDe, exigirEdicion, puedeVer, puedeModificar, validarDestinos, exigirCumple, exigirApagado,
  normalizarContenido, normalizarPantalla, slugify, slugLibre, normalizarCumple, normalizarAjustes,
  urlsDeArchivo, urlsQuitadas, reordenar, enVista, exigirFilasParaReemplazar
};
