// public/modules/tickets/js/views/config.js
// Configuración del módulo en seis pestañas. Cada guardado devuelve la configuración completa y se vuelve a pintar.
import { h, icono, montar } from '../utils/dom.js';
import * as api from '../api/ticketsApi.js';
import { diaMes, mayuscula, hoyISO } from '../utils/formato.js';
import { linea, select, casilla, nota, validar } from '../components/campos.js';
import { abrirHoja, confirmar } from '../components/modal.js';
import { boton } from './estados.js';
import { doble, pestanas } from './lista.js';

const PESTANAS = [['equipo', 'Equipo IT'], ['categorias', 'Categorías y plazos'], ['sedes', 'Sedes y áreas'], ['listas', 'Listas y respuestas'], ['reglas', 'Reglas y avisos'], ['permisos', 'Permisos']];
const LISTAS = [['motivo_espera', 'Motivos de espera', 'motivo'], ['motivo_sin_visita', 'Motivos de visita no hecha', 'motivo'], ['causa', 'Causas al resolver', 'causa'], ['respuesta_rapida', 'Respuestas rápidas', 'respuesta rápida']];
const NOMBRE_PRIORIDAD = { urgente: 'Urgente', alta: 'Alta', media: 'Media', baja: 'Baja' };
let activa = 'equipo';

const chip = (texto, tipo = 'neutro') => h('span', { class: `tkt-chip tkt-chip--${tipo}`, text: texto });
const estado = (activo) => chip(activo ? 'Activa' : 'Oculta', activo ? 'exito' : 'neutro');
const horas = (minutos) => (minutos < 60 ? `${minutos} min` : `${Math.round(minutos / 6) / 10} h`);

// Tabla en la computadora y tarjetas en el celular. columnas: [[título, celda(f)]]
function tabla(etiqueta, columnas, filas, { acciones, tarjeta }) {
  return [
    h('div', { class: 'tkt-tabla-contenedor', role: 'region', 'aria-label': etiqueta, tabindex: '0' }, h('table', { class: 'tkt-tabla' },
      h('thead', {}, h('tr', {}, columnas.map(c => h('th', { scope: 'col', text: c[0] })), h('th', { scope: 'col' }, h('span', { class: 'tkt-oculto', text: 'Acciones' })))),
      h('tbody', {}, filas.map(f => h('tr', {}, columnas.map(c => h('td', {}, c[1](f))), h('td', {}, h('div', { class: 'tkt-conf-botones' }, acciones(f)))))))),
    h('ul', { class: 'tkt-tarjetas', 'aria-label': etiqueta }, filas.map(f => h('li', { class: 'tkt-tarjeta' }, tarjeta(f), h('div', { class: 'tkt-conf-botones' }, acciones(f)))))
  ];
}

const barra = (texto, accion) => h('div', { class: 'tkt-conf-barra' }, h('span', { class: 'tkt-tenue', text: texto }), accion);
const botonIcono = (nombre, etiqueta, alHacerClic) => h('button', { type: 'button', class: 'tkt-icono-boton', 'aria-label': etiqueta, title: etiqueta, onclick: alHacerClic }, icono(nombre));

export async function mostrarConfig(cont) {
  let datos = await api.config();
  const zona = h('div', {});
  const tabs = h('div', {});

  const aplicar = (nuevos, mensaje = 'Cambios guardados.') => {
    datos = nuevos;
    pintar();
    window.toast?.success('Listo', mensaje);
  };
  const recargar = async (mensaje) => aplicar(await api.config(), mensaje);
  // Para lo que se hace con un clic, sin hoja: el error se avisa arriba.
  const hacer = async (operacion) => {
    try { await operacion(); } catch (error) { window.toast?.error('No se pudo guardar', error.message); }
  };
  const hoja = (titulo, contenido, texto, guardar, extra = {}) => abrirHoja({
    titulo, contenido: h('div', { class: 'tkt-formulario-hoja' }, contenido), ...extra,
    acciones: [...(extra.otras || []), { texto, textoOcupado: 'Guardando…', alHacerClic: guardar }]
  });

  /* ---------- Equipo IT ---------- */
  function agregarPersona() {
    let elegida = null;
    const buscar = linea('Usuario del portal', { obligatorio: true, placeholder: 'Buscar por nombre…', max: 150 });
    const sugerencias = h('div', { class: 'tkt-sugerencias', hidden: true });
    const coordina = casilla('Coordina (asigna, anula, configura)');
    const avisar = casilla('Recibe aviso de cada ticket nuevo', true);
    let espera = null;
    buscar.control.addEventListener('input', () => {
      elegida = null;
      clearTimeout(espera);
      espera = setTimeout(async () => {
        const q = buscar.valor();
        if (q.length < 2) { sugerencias.hidden = true; return; }
        const lista = (await api.personas(q).catch(() => [])).filter(p => !datos.equipo.some(e => e.id === p.id));
        sugerencias.replaceChildren(...(lista.length
          ? lista.map(p => h('button', { type: 'button', class: 'tkt-sugerencia', text: [p.nombre, p.rol].filter(Boolean).join(' · '), onclick: () => { elegida = p; buscar.poner(p.nombre); sugerencias.hidden = true; } }))
          : [h('p', { class: 'tkt-sugerencia', text: 'Nadie más con ese nombre.' })]));
        sugerencias.hidden = false;
      }, 300);
    });
    hoja('Agregar al equipo IT', [buscar.el, sugerencias, coordina.el, avisar.el], 'Agregar', async () => {
      if (!validar([[buscar, 'Elige a la persona en la lista.', Boolean(elegida)]])) return false;
      aplicar(await api.guardarConfig('equipo', { usuarioId: elegida.id, coordina: coordina.valor(), avisarNuevos: avisar.valor() }), `${elegida.nombre} ya está en el equipo.`);
      return true;
    });
  }

  function editarPersona(p) {
    const coordina = casilla('Coordina (asigna, anula, configura)', Boolean(p.coordina));
    const avisar = casilla('Recibe aviso de cada ticket nuevo', Boolean(p.avisar_nuevos));
    hoja(p.nombre, [coordina.el, avisar.el], 'Guardar', async () => {
      aplicar(await api.guardarConfig('equipo', { usuarioId: p.id, coordina: coordina.valor(), avisarNuevos: avisar.valor() }));
    }, {
      otras: [{
        texto: 'Quitar del equipo', tipo: 'peligro', alHacerClic: async () => {
          if (!(await confirmar({ titulo: `¿Quitar a ${p.nombre} del equipo?`, mensaje: 'Deja de recibir tickets y avisos de IT. Su historial se conserva.', aceptar: 'Quitar', peligro: true }))) return false;
          aplicar(await api.quitarConfig('equipo', p.id), `${p.nombre} ya no está en el equipo.`);
          return true;
        }
      }]
    });
  }

  function registrarAusencia(p) {
    const desde = linea('Desde', { tipo: 'date', valor: hoyISO(), obligatorio: true });
    const hasta = linea('Hasta', { tipo: 'date', valor: '', obligatorio: true });
    const pendientes = p.abiertos > 0;
    const reasignar = pendientes ? select('¿Qué hacer con sus tickets?', datos.equipo.filter(e => e.id !== p.id && !e.ausencia).map(e => ({ valor: e.id, texto: `Pasarlos a ${e.nombre}` })), { vacio: 'Dejarlos con esta persona' }) : null;
    hoja(`Ausencia de ${p.nombre}`, [h('div', { class: 'tkt-conf-par' }, desde.el, hasta.el), reasignar && reasignar.el], 'Guardar', async () => {
      if (!validar([[desde, 'Elige desde cuándo.'], [hasta, hasta.valor() ? 'No puede ser antes de la fecha inicial.' : 'Elige hasta cuándo.', hasta.valor() && hasta.valor() >= desde.valor()]])) return false;
      const r = await api.registrarAusencia({ usuarioId: p.id, desde: desde.valor(), hasta: hasta.valor(), reasignarA: reasignar ? reasignar.valor() : '' });
      await recargar(r.reasignados ? `Ausencia guardada y ${r.reasignados} tickets reasignados.` : 'Ausencia guardada.');
      return true;
    }, { subtitulo: `Tiene ${p.abiertos} tickets abiertos y ${p.visitas} visitas programadas.` });
  }

  function situacion(p) {
    if (!p.puede_atender) return chip('Su rol no puede atender', 'media');
    const a = p.ausencia;
    if (!a) return chip('Activo', 'exito');
    return chip(a.desde > datos.hoy ? `Ausente del ${diaMes(a.desde)} al ${diaMes(a.hasta)}` : `Ausente hasta ${diaMes(a.hasta)}`, 'media');
  }

  function vistaEquipo() {
    const recibe = (p) => (p.avisar_nuevos ? 'Todos los tickets' : 'Solo urgentes y asignados');
    const acciones = (p) => [
      boton('Editar', () => editarPersona(p), false),
      p.ausencia
        ? boton('Volvió', () => hacer(async () => { await api.quitarAusencia(p.ausencia.id); await recargar(`${p.nombre} vuelve a estar disponible.`); }), false)
        : boton('Ausencia', () => registrarAusencia(p), false)
    ];
    return [
      barra(`${datos.equipo.length} en el equipo`, boton('Agregar persona', agregarPersona)),
      tabla('Equipo IT', [['Persona', p => h('strong', { text: p.nombre })], ['Coordina', p => (p.coordina ? 'Sí' : 'No')], ['Recibe avisos', recibe], ['Abiertos', p => String(p.abiertos)], ['Situación', situacion]], datos.equipo,
        { acciones, tarjeta: p => [doble(p.nombre, `${p.coordina ? 'Coordina · ' : ''}${recibe(p)} · ${p.abiertos} abiertos`), situacion(p)] }),
      h('p', { class: 'tkt-tenue', text: 'La persona que coordina puede asignar, reasignar, anular y configurar. Debe quedar al menos una.' }),
      datos.equipo.some(p => !p.puede_atender) ? nota('Para atender, el rol de la persona necesita el permiso «Atender tickets» (Administración → Roles).', 'atencion') : null
    ];
  }

  /* ---------- Categorías y plazos ---------- */
  const plazoDe = (c) => {
    if (c.tipo === 'falla') return 'Según prioridad';
    if (!c.plazo_cantidad) return 'Sin plazo';
    const unidad = c.plazo_unidad === 'dias' ? (c.plazo_cantidad === 1 ? 'día hábil' : 'días hábiles') : (c.plazo_cantidad === 1 ? 'hora hábil' : 'horas hábiles');
    return `${c.plazo_cantidad} ${unidad}`;
  };
  const prioridadDe = (c) => (c.tipo === 'falla' ? 'Según afecte' : (NOMBRE_PRIORIDAD[c.prioridad] || '—'));

  function editarCategoria(c) {
    const nombre = linea('Nombre', { obligatorio: true, max: 80, valor: c ? c.nombre : '' });
    const tipo = c ? null : select('Tipo', [{ valor: 'falla', texto: 'Falla (algo no funciona)' }, { valor: 'solicitud', texto: 'Solicitud (algo que necesitan)' }], { vacio: null, valor: 'falla' });
    const prioridad = select('Prioridad', Object.entries(NOMBRE_PRIORIDAD).map(([valor, texto]) => ({ valor, texto })), { vacio: 'Sin prioridad', valor: c ? c.prioridad : 'baja' });
    const cantidad = linea('Plazo', { tipo: 'number', modo: 'numeric', valor: c && c.plazo_cantidad ? String(c.plazo_cantidad) : '', placeholder: 'Sin plazo' });
    const unidad = select('Unidad', [{ valor: 'dias', texto: 'Días hábiles' }, { valor: 'horas', texto: 'Horas hábiles' }], { vacio: null, valor: (c && c.plazo_unidad) || 'dias' });
    const aprobacion = casilla('Requiere aprobación de gerencia', Boolean(c && c.requiere_aprobacion));
    const visible = casilla('Visible al reportar', c ? Boolean(c.activo) : true);
    const solicitud = h('div', {}, prioridad.el, h('div', { class: 'tkt-conf-par' }, cantidad.el, unidad.el), aprobacion.el);
    const falla = nota('En una falla, la prioridad sale de cuánto afecta y el plazo de esa prioridad.');
    const esSolicitud = () => (c ? c.tipo : tipo.valor()) === 'solicitud';
    const ajustar = () => { solicitud.hidden = !esSolicitud(); falla.hidden = esSolicitud(); };
    if (tipo) tipo.control.addEventListener('change', ajustar);
    ajustar();
    hoja(c ? `Editar «${c.nombre}»` : 'Nueva categoría', [nombre.el, tipo && tipo.el, solicitud, falla, visible.el], 'Guardar', async () => {
      if (!validar([[nombre, 'Escribe el nombre.']])) return false;
      aplicar(await api.guardarConfig('categorias', {
        id: c ? c.id : null, nombre: nombre.valor(), tipo: tipo ? tipo.valor() : c.tipo, prioridad: prioridad.valor(),
        plazoCantidad: cantidad.valor(), plazoUnidad: unidad.valor(), requiereAprobacion: aprobacion.valor(), activo: visible.valor()
      }));
      return true;
    });
  }

  function editarPlazos() {
    const campos = datos.prioridades.map(p => ({
      codigo: p.codigo,
      tomar: linea(`${NOMBRE_PRIORIDAD[p.codigo]}: tomar en (h)`, { tipo: 'number', modo: 'decimal', valor: String(p.minutos_tomar / 60) }),
      resolver: linea('Resolver en (h)', { tipo: 'number', modo: 'decimal', valor: String(p.minutos_resolver / 60) })
    }));
    hoja('Editar plazos', campos.map(c => h('div', { class: 'tkt-conf-par' }, c.tomar.el, c.resolver.el)), 'Guardar', async () => {
      aplicar(await api.guardarConfig('prioridades', { prioridades: campos.map(c => ({ codigo: c.codigo, tomar: c.tomar.valor(), resolver: c.resolver.valor() })) }));
    }, { subtitulo: 'En horas hábiles. Aplican a los tickets nuevos.' });
  }

  function vistaCategorias() {
    const aprueba = (c) => (c.requiere_aprobacion ? 'Gerencia' : 'No');
    return [
      barra(`${datos.categorias.filter(c => c.activo).length} visibles al reportar`, boton('Nueva categoría', () => editarCategoria(null))),
      tabla('Categorías', [['Categoría', c => h('strong', { text: c.nombre })], ['Tipo', c => mayuscula(c.tipo)], ['Prioridad por defecto', prioridadDe], ['Plazo', plazoDe], ['Aprobación', aprueba], ['Estado', c => estado(c.activo)]], datos.categorias,
        { acciones: c => [boton('Editar', () => editarCategoria(c), false)], tarjeta: c => [doble(c.nombre, `${mayuscula(c.tipo)} · ${plazoDe(c)}${c.requiere_aprobacion ? ' · Aprueba gerencia' : ''}`), estado(c.activo)] }),
      h('p', { class: 'tkt-tenue', text: 'Las fallas de impresoras se siguen reportando en Incidencias.' }),
      h('section', { class: 'tkt-card' }, h('h2', { text: 'Plazos por prioridad' }),
        h('ul', { class: 'tkt-conf-lista' }, datos.prioridades.map(p => h('li', {}, h('span', { text: NOMBRE_PRIORIDAD[p.codigo] }), h('span', { class: 'tkt-tenue', text: `Tomar en ${horas(p.minutos_tomar)} · resolver en ${horas(p.minutos_resolver)}` })))),
        boton('Editar plazos', editarPlazos, false))
    ];
  }

  /* ---------- Sedes y áreas ---------- */
  let todasLasTiendas = false;

  function editarSede(s) {
    const areas = s ? [...s.areas] : [];
    const nombre = linea('Nombre', { obligatorio: true, max: 80, valor: s ? s.nombre : '' });
    const atencion = select('Atención', [{ valor: 'presencial', texto: 'Con visita' }, { valor: 'remota', texto: 'Remota' }], { vacio: null, valor: s ? s.atencion : 'presencial' });
    const lista = h('ul', { class: 'tkt-conf-lista' });
    const nueva = linea('Nueva área', { max: 80 });
    const activa_ = casilla('Sede activa', s ? Boolean(s.activo) : true);
    const dibujar = () => montar(lista, areas.length
      ? areas.map((a, i) => h('li', {}, h('span', { text: a }), botonIcono('close-outline', `Quitar ${a}`, () => { areas.splice(i, 1); dibujar(); })))
      : h('li', {}, h('span', { class: 'tkt-tenue', text: 'Sin áreas.' })));
    const agregar = () => {
      const valor = nueva.valor();
      if (valor && !areas.some(a => a.toLowerCase() === valor.toLowerCase())) areas.push(valor);
      nueva.poner('');
      dibujar();
    };
    nueva.control.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(); } });
    dibujar();
    hoja(`Editar «${s.nombre}»`, [nombre.el, atencion.el, h('p', { class: 'tkt-conf-grupo', text: 'Áreas' }), lista, nueva.el, boton('Agregar área', agregar, false), activa_.el], 'Guardar', async () => {
      if (!validar([[nombre, 'Escribe el nombre.']])) return false;
      agregar();
      aplicar(await api.guardarConfig('sedes', { id: s.id, nombre: nombre.valor(), atencion: atencion.valor(), areas, activo: activa_.valor() }));
      return true;
    });
  }

  function agregarSede() {
    const tienda = select('Tienda del portal', datos.tiendas.map(t => ({ valor: t.id, texto: `${t.nombre} · ${t.codigo}` })), { vacio: datos.tiendas.length ? 'Elegir tienda…' : 'No quedan tiendas sin sede', ayuda: 'Para un edificio que no es tienda, escribe su nombre abajo.' });
    const nombre = linea('Nombre del edificio o la sede', { max: 80, placeholder: 'Opcional si elegiste tienda' });
    const atencion = select('Atención', [{ valor: 'presencial', texto: 'Con visita' }, { valor: 'remota', texto: 'Remota' }], { vacio: null, valor: 'presencial' });
    const area = linea('Primera área', { max: 80 });
    tienda.control.addEventListener('change', () => { atencion.poner(tienda.valor() ? 'remota' : 'presencial'); });
    hoja('Agregar sede', [tienda.el, nombre.el, atencion.el, area.el], 'Agregar', async () => {
      if (!validar([[nombre, 'Escribe el nombre o elige una tienda.', Boolean(nombre.valor() || tienda.valor())]])) return false;
      aplicar(await api.guardarConfig('sedes', { tiendaId: tienda.valor(), nombre: nombre.valor(), atencion: atencion.valor(), areas: area.valor() ? [area.valor()] : [] }), 'Sede agregada.');
      return true;
    });
  }

  function vistaSedes() {
    const remotas = datos.sedes.filter(s => s.atencion === 'remota');
    const ocultas = todasLasTiendas ? 0 : Math.max(0, remotas.length - 3);
    const filas = [...datos.sedes.filter(s => s.atencion !== 'remota'), ...(ocultas ? remotas.slice(0, 3) : remotas)];
    const atencion = (s) => (s.atencion === 'remota' ? 'Remota' : 'Con visita');
    const areas = (s) => s.areas.join(' · ') || 'Sin áreas';
    return [
      barra(`${datos.sedes.filter(s => s.activo).length} sedes activas`, boton('Agregar sede', agregarSede)),
      tabla('Sedes', [['Sede', s => h('strong', { text: s.nombre })], ['Atención', atencion], ['Áreas', areas], ['Estado', s => estado(s.activo)]], filas,
        { acciones: s => [boton('Editar', () => editarSede(s), false)], tarjeta: s => [doble(s.nombre, `${atencion(s)} · ${areas(s)}`), estado(s.activo)] }),
      remotas.length > 3 ? boton(ocultas ? `Ver ${ocultas} sedes remotas más` : 'Ver menos', () => { todasLasTiendas = !todasLasTiendas; pintar(); }, false) : null,
      h('p', { class: 'tkt-tenue', text: 'Las tiendas salen del catálogo del portal. Aquí solo se indica cómo se atienden y sus áreas.' })
    ];
  }

  /* ---------- Listas y respuestas ---------- */
  function editarElemento(lista, singular, elemento) {
    const texto = linea('Texto', { obligatorio: true, max: 160, valor: elemento ? elemento.texto : '' });
    hoja(elemento ? `Editar ${singular}` : `Agregar ${singular}`, [texto.el], elemento ? 'Guardar' : 'Agregar', async () => {
      if (!validar([[texto, 'Escribe el texto.']])) return false;
      aplicar(await api.guardarConfig('listas', { id: elemento ? elemento.id : null, lista, texto: texto.valor() }));
      return true;
    });
  }

  async function quitarElemento(elemento) {
    if (!(await confirmar({ titulo: `¿Quitar «${elemento.texto}»?`, mensaje: 'Los tickets que ya lo usaron lo conservan.', aceptar: 'Quitar', peligro: true }))) return;
    await hacer(async () => aplicar(await api.quitarConfig('listas', elemento.id)));
  }

  const vistaListas = () => h('div', { class: 'tkt-conf-listas' }, LISTAS.map(([lista, titulo, singular]) => h('section', { class: 'tkt-card' }, h('h2', { text: titulo }),
    h('ul', { class: 'tkt-conf-lista' }, datos.listas[lista].map(e => h('li', {}, h('span', { text: e.texto }),
      botonIcono('create-outline', `Editar ${e.texto}`, () => editarElemento(lista, singular, e)),
      botonIcono('close-outline', `Quitar ${e.texto}`, () => quitarElemento(e))))),
    boton('Agregar', () => editarElemento(lista, singular, null), false))));

  /* ---------- Reglas y avisos ---------- */
  function vistaReglas() {
    const p = datos.parametros;
    const numeros = [['dias_cierre_automatico', 'Cerrar solo si no responden en (días hábiles)'], ['dias_reapertura', 'Permitir reabrir durante (días)'], ['porcentaje_por_vencer', 'Avisar «por vencer» cuando falte (%)']]
      .map(([clave, texto]) => [clave, linea(texto, { tipo: 'number', modo: 'numeric', valor: String(p[clave]) })]);
    const grupo = (lista) => lista.map(([clave, texto]) => [clave, casilla(texto, Boolean(p[clave]))]);
    const aIT = grupo([['aviso_nuevos', 'Ticket nuevo'], ['aviso_sin_tomar', 'Nadie lo tomó a tiempo: avisar a quien coordina'], ['aviso_plazos', 'Plazo por vencer y vencido'], ['aviso_resumen', 'Resumen diario a las 8:00']]);
    const alSolicitante = grupo([['aviso_tomado', 'Alguien tomó su ticket'], ['aviso_visita', 'Visita programada o cambiada'], ['aviso_respuestas', 'Respuesta de IT y ticket resuelto']]);
    const guardar = boton('Guardar cambios', async () => {
      guardar.disabled = true;
      await hacer(async () => aplicar(await api.guardarConfig('reglas', {
        ...Object.fromEntries(numeros.map(([k, c]) => [k, c.valor()])),
        ...Object.fromEntries([...aIT, ...alSolicitante].map(([k, c]) => [k, c.valor() ? 1 : 0]))
      })));
      guardar.disabled = false;
    });
    const f = datos.feriados;
    return [
      h('div', { class: 'tkt-conf-barra tkt-conf-barra--guardar' }, h('span', { class: 'tkt-tenue', text: 'Aplican desde que se guardan.' }), guardar),
      h('div', { class: 'tkt-conf-dos' },
        h('section', { class: 'tkt-card' }, h('h2', { text: 'Cierre y reapertura' }), numeros.map(n => n[1].el)),
        h('section', { class: 'tkt-card' }, h('h2', { text: 'Avisos' }),
          h('h3', { text: 'A IT' }), aIT.map(a => a[1].el), h('h3', { text: 'A quien reportó' }), alSolicitante.map(a => a[1].el))),
      nota('Horario y feriados: se usa el calendario del portal (lun–vie 8:00–18:00, sáb 8:00–12:00).'),
      f.total < 8 ? nota(`Para ${f.anio} hay ${f.total === 1 ? 'un feriado cargado' : `${f.total} feriados cargados`} en días de trabajo. Si faltan, los plazos corren en días de asueto.`, 'atencion') : null
    ];
  }

  /* ---------- Permisos (solo lectura) ---------- */
  function vistaPermisos() {
    const { columnas, filas } = datos.permisos;
    return [
      h('div', { class: 'tkt-tabla-contenedor tkt-matriz-caja', role: 'region', 'aria-label': 'Permisos por rol', tabindex: '0' }, h('table', { class: 'tkt-tabla tkt-matriz' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Acción' }), columnas.map(c => h('th', { scope: 'col', text: c })))),
        h('tbody', {}, filas.map(f => h('tr', {}, h('th', { scope: 'row', text: f.accion }),
          f.valores.map(v => h('td', {}, v ? [icono('checkmark-outline'), h('span', { class: 'tkt-oculto', text: 'Sí' })] : [h('span', { 'aria-hidden': 'true', text: '—' }), h('span', { class: 'tkt-oculto', text: 'No' })]))))))),
      nota('Aquí se consultan. Para cambiarlos, ve a Administración → Roles. Reportar queda permitido para todos los roles, incluidos los que se creen después.')
    ];
  }

  const VISTAS = { equipo: vistaEquipo, categorias: vistaCategorias, sedes: vistaSedes, listas: vistaListas, reglas: vistaReglas, permisos: vistaPermisos };

  function pintar() {
    montar(tabs, pestanas(PESTANAS.map(([valor, texto]) => ({ valor, texto })), activa, (valor) => { activa = valor; pintar(); }));
    // Las pestañas devuelven listas dentro de listas (la tabla son dos nodos).
    montar(zona, [VISTAS[activa]()].flat(3));
    tabs.querySelector('.tkt-tab--activa')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  montar(cont, h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Configuración' }))), tabs, zona);
  pintar();
  return {};
}
