// public/modules/tickets/js/views/formulario.js
// El formulario de un ticket. Lo usan «Reportar» y «A nombre de alguien» (con `aNombre`).
import { state } from '../state.js';
import { h, icono, sinRebote } from '../utils/dom.js';
import { cuando, duracion } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { linea, area, select, opciones, casilla, nota, validar } from '../components/campos.js';
import { selectorFotos } from '../components/fotos.js';
import { abrirHoja } from '../components/modal.js';
import { chip, chipPrioridad, chipEstado, PRIORIDAD } from '../components/chips.js';

const MAX_FOTOS = 3;

export function ayudaAnydesk() {
  abrirHoja({
    titulo: '¿Dónde está mi número de AnyDesk?', cancelar: 'Entendido',
    contenido: h('div', {}, h('ol', { class: 'tkt-pasos-ayuda' },
      h('li', { text: 'Abre AnyDesk (ícono rojo) en tu computadora.' }),
      h('li', { text: 'Copia el número que dice «Tu dirección».' }),
      h('li', { text: 'Pégalo en el reporte.' })),
    h('p', { class: 'tkt-tenue', text: 'IT te pedirá permiso en pantalla antes de entrar; tú decides si aceptas.' }))
  });
}

// { el, enviar(tomar) → ticket | null, liberar() }
export function crearFormulario({ aNombre = false, anterior = null, alSumarse } = {}) {
  const { sedes, categorias, contacto } = state.catalogo;
  const inicial = anterior ? anterior.ticket : {};
  let tipo = inicial.tipo || 'falla';
  const clave = api.claveDeOperacion();
  const vistos = new Set();

  const categoria = select('¿Con qué es el problema?', [], { obligatorio: true });
  const impresora = h('p', { class: 'tkt-tenue', text: '¿Impresora? Se reporta en Incidencias.' });
  const asunto = linea('Asunto', { max: 120, obligatorio: true, valor: inicial.asunto, placeholder: 'Escribe un título corto' });
  const descripcion = area('Descripción', { max: 4000, obligatorio: true, placeholder: 'Escribe qué pasa en pocas palabras.' });
  const impacto = opciones(aNombre ? '¿Cuánto le afecta?' : '¿Cuánto te afecta?', [
    { valor: 'no_puedo_trabajar', texto: aNombre ? 'No puede trabajar' : 'No puedo trabajar', detalle: 'Alta' },
    { valor: 'a_medias', texto: aNombre ? 'A medias' : 'Trabajo a medias', detalle: 'Media' },
    { valor: 'puede_esperar', texto: 'Puede esperar', detalle: 'Baja' }
  ], { obligatorio: true, alCambiar: () => anunciar() });
  const varios = casilla(`Les pasa lo mismo a otras personas de ${aNombre ? 'su' : 'mi'} área`);
  const necesita = linea('Fecha en que se necesita', { tipo: 'date' });
  const notaCompra = nota('Las compras las aprueba gerencia antes de que IT las trabaje.', 'atencion');
  const fotos = selectorFotos({ max: MAX_FOTOS, etiqueta: 'Foto o captura (opcional)' });

  const sedeInicial = inicial.sede_id || (aNombre ? '' : contacto.sede_id);
  const sede = select('Sede', sedes.map(s => ({ valor: s.id, texto: s.nombre, grupo: s.atencion === 'remota' ? 'Trofex · atención remota' : 'Edificios' })),
    { obligatorio: true, valor: sedeInicial, ayuda: !aNombre && contacto.sede_id ? 'Se elige sola según tu usuario.' : undefined });
  const notaRemota = nota('Atención remota: se apoya por AnyDesk.');
  const zona = select('Área', [], { vacio: 'Sin área' });
  const ubicacion = linea('¿Dónde exactamente?', { max: 160, valor: aNombre ? '' : (inicial.ubicacion || contacto.ubicacion), placeholder: 'Nivel, mesa o puesto' });
  const telefono = linea('Teléfono', { max: 30, obligatorio: true, valor: aNombre ? '' : (inicial.telefono || contacto.telefono), modo: 'tel', placeholder: '5555-0000' });
  const anydesk = linea('AnyDesk', { max: 30, valor: aNombre ? '' : (inicial.anydesk || contacto.anydesk), placeholder: 'Opcional' });
  const anuncio = h('div', { class: 'tkt-anuncio', role: 'status', hidden: true });

  // Solo IT: para quién es y cómo avisó.
  let persona = null;
  const buscar = aNombre ? linea('Persona', { obligatorio: true, placeholder: 'Escribe su nombre', max: 150 }) : null;
  const sugerencias = h('div', { class: 'tkt-sugerencias', hidden: true });
  const canal = aNombre ? select('¿Cómo avisó?', [{ valor: 'llamada', texto: 'Llamada' }, { valor: 'mensaje', texto: 'Mensaje' }, { valor: 'en_persona', texto: 'En persona' }], { vacio: null, valor: 'llamada' }) : null;
  if (aNombre) {
    const elegir = (p) => {
      persona = p;
      buscar.poner(p.nombre);
      sugerencias.hidden = true;
      if (p.sede_id && !sede.valor()) { sede.poner(p.sede_id); sede.control.dispatchEvent(new Event('change', { bubbles: true })); }
    };
    buscar.control.addEventListener('input', sinRebote(async () => {
      persona = null;
      const q = buscar.valor();
      if (q.length < 2) { sugerencias.hidden = true; return; }
      const lista = await api.personas(q).catch(() => []);
      sugerencias.replaceChildren(
        ...lista.map(p => h('button', { type: 'button', class: 'tkt-sugerencia', text: [p.nombre, p.rol, p.sede].filter(Boolean).join(' · '), onclick: () => elegir(p) })),
        h('button', { type: 'button', class: 'tkt-sugerencia', text: `Otra persona: «${q}»`, onclick: () => elegir({ id: null, nombre: q }) }));
      sugerencias.hidden = false;
    }, 300));
  }

  const actual = () => categorias.find(c => String(c.id) === categoria.valor());
  const sedeActual = () => sedes.find(s => String(s.id) === sede.valor());

  function ajustarSede() {
    const s = sedeActual();
    zona.opciones(s ? s.areas.map(a => ({ valor: a.id, texto: a.nombre })) : [], s && String(s.id) === String(inicial.sede_id || contacto.sede_id) ? (inicial.area_id || contacto.area_id) : '');
    const remota = Boolean(s && s.atencion === 'remota');
    notaRemota.hidden = !remota;
    anydesk.rotulo('AnyDesk', remota && tipo === 'falla');
    anydesk.control.placeholder = remota ? '123 456 789' : 'Opcional';
  }

  function ajustarCategoria() {
    const c = actual();
    const compra = Boolean(c && c.requiere_aprobacion);
    const falla = tipo === 'falla';
    categoria.rotulo(falla ? '¿Con qué es el problema?' : '¿Qué necesitas?');
    asunto.rotulo(compra ? 'Equipo que necesitas' : 'Asunto');
    descripcion.rotulo(compra ? '¿Para qué y para quién?' : (falla ? 'Descripción' : 'Detalle'));
    impresora.hidden = !falla;
    impacto.el.hidden = varios.el.hidden = !falla;
    necesita.el.hidden = falla;
    notaCompra.hidden = !compra;
    anydesk.rotulo('AnyDesk', falla && sedeActual()?.atencion === 'remota');
    el.dispatchEvent(new CustomEvent('tkt:tipo', { detail: { compra } }));
  }

  const anunciar = sinRebote(async () => {
    const c = actual();
    anuncio.hidden = true;
    if (!c || (c.tipo === 'falla' && !impacto.valor())) return;
    const p = await api.plazo({ categoriaId: c.id, impacto: impacto.valor(), varios: varios.valor() ? '1' : '' }).catch(() => null);
    if (!p || !p.venceTomar) return;
    anuncio.textContent = `Prioridad ${PRIORIDAD[p.prioridad].toLowerCase()} · IT lo toma en ${duracion(p.minutosTomar)}${p.venceResolver ? ` y lo resuelve antes de ${cuando(p.venceResolver)}` : ''}.`;
    anuncio.hidden = false;
  }, 250);

  // «Ya lo reportaron»: una falla abierta de la misma categoría y sede.
  async function avisarSimilares() {
    const c = actual();
    if (aNombre || !c || c.tipo !== 'falla' || !sede.valor()) return;
    const llave = `${sede.valor()}-${c.id}`;
    if (vistos.has(llave)) return;
    vistos.add(llave);
    const [igual] = await api.similares({ sedeId: sede.valor(), categoriaId: c.id }).catch(() => []);
    if (!igual || !el.isConnected) return;
    const estado = { nuevo: 'Nuevo', en_atencion: 'En atención', visita_programada: 'Visita programada', en_espera: 'En espera' }[igual.estado];
    abrirHoja({
      titulo: 'Ya hay un reporte parecido', subtitulo: 'En tu misma sede y del último día.', cancelar: 'Es otro problema',
      contenido: h('div', { class: 'tkt-parecido' },
        h('div', { class: 'tkt-fila-chips' }, chipEstado({ estado: igual.estado, estado_nombre: estado }), chipPrioridad(igual.prioridad)),
        h('strong', { text: `${igual.correlativo} · ${igual.asunto}` }),
        h('p', { class: 'tkt-tenue', text: `${igual.tecnico ? `Lo atiende ${igual.tecnico}` : 'Todavía sin técnico'}${igual.afectados ? ` · ${igual.afectados + 1} personas afectadas` : ''}` })),
      acciones: [{ texto: 'A mí también', alHacerClic: async () => { await api.accion(igual.id, 'a-mi-tambien'); if (alSumarse) alSumarse(igual.id); } }]
    });
  }

  function ponerTipo(nuevo, elegida = '') {
    tipo = nuevo;
    categoria.opciones(categorias.filter(c => c.tipo === tipo).map(c => ({ valor: c.id, texto: c.nombre })), elegida);
    ajustarCategoria();
    anunciar();
  }

  const pestanas = ['falla', 'solicitud'].map(t => h('button', {
    type: 'button', role: 'tab', class: 'tkt-tab', text: t === 'falla' ? 'Algo falla' : 'Pedir algo',
    onclick: () => { ponerTipo(t); marcarPestana(); }
  }));
  const marcarPestana = () => pestanas.forEach((p, i) => {
    const activa = (i === 0) === (tipo === 'falla');
    p.classList.toggle('tkt-tab--activa', activa);
    p.setAttribute('aria-selected', String(activa));
  });

  const principal = h('section', { class: 'tkt-card tkt-form-principal' },
    aNombre ? h('div', { class: 'tkt-rejilla' }, h('div', {}, buscar.el, sugerencias), canal.el) : null,
    categoria.el, impresora, asunto.el, descripcion.el, impacto.el, varios.el, necesita.el, notaCompra, aNombre ? null : fotos.el);
  const lateral = h('section', { class: 'tkt-card tkt-form-lateral' }, sede.el, notaRemota, zona.el, ubicacion.el, telefono.el, anydesk.el,
    aNombre ? null : h('button', { type: 'button', class: 'tkt-enlace', onclick: ayudaAnydesk }, icono('help-circle-outline'), '¿Dónde lo encuentro?'),
    anuncio);
  const el = h('div', { class: 'tkt-form' },
    h('div', { class: 'tkt-tabs', role: 'tablist' }, pestanas),
    h('div', { class: 'tkt-form-cuerpo' }, principal, lateral));

  categoria.control.addEventListener('change', () => { ajustarCategoria(); anunciar(); avisarSimilares(); });
  sede.control.addEventListener('change', () => { ajustarSede(); avisarSimilares(); });
  varios.control.addEventListener('change', () => anunciar());
  ajustarSede();
  ponerTipo(tipo, inicial.categoria_id);
  marcarPestana();

  async function enviar(tomar = false) {
    const c = actual();
    const falla = tipo === 'falla';
    const bien = validar([
      ...(aNombre ? [[buscar, 'Elige a la persona de la lista.', Boolean(persona)]] : []),
      [categoria, falla ? 'Elige con qué es el problema.' : 'Elige qué necesitas.'],
      [asunto, 'Escribe un título corto.'],
      [descripcion, 'Escribe qué pasa en pocas palabras.'],
      ...(falla ? [[impacto, 'Elige una opción.']] : []),
      [sede, 'Elige la sede.'],
      [telefono, 'Escribe un teléfono para contactarte.'],
      ...(falla && sedeActual()?.atencion === 'remota' ? [[anydesk, 'En esta sede se atiende por AnyDesk: escribe el número.']] : [])
    ]);
    if (!bien) return null;
    const respuesta = await api.crear(api.conArchivos({
      categoriaId: c.id, sedeId: sede.valor(), areaId: zona.valor(), ubicacion: ubicacion.valor(), asunto: asunto.valor(),
      descripcion: descripcion.valor(), impacto: falla ? impacto.valor() : '', variosAfectados: falla && varios.valor(),
      necesitaPara: falla ? '' : necesita.valor(), telefono: telefono.valor(), anydesk: anydesk.valor(),
      solicitanteId: persona?.id, solicitanteNombre: persona && !persona.id ? persona.nombre : '', canal: canal?.valor(),
      tomar, relacionadoCon: anterior?.ticket.id, idempotencyKey: clave
    }, fotos.archivos()));
    // El servidor recuerda estos datos para el próximo reporte; la pantalla también.
    if (!aNombre) Object.assign(contacto, { sede_id: Number(sede.valor()), area_id: Number(zona.valor()) || null, ubicacion: ubicacion.valor(), telefono: telefono.valor(), anydesk: anydesk.valor() || contacto.anydesk });
    return respuesta.ticket;
  }

  return { el, enviar, ocupado: () => fotos.ocupado(), liberar: () => fotos.liberar(), aviso: anterior ? chip(`Continúa ${anterior.ticket.correlativo}`) : null };
}
