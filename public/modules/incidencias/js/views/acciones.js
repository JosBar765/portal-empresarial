// public/modules/incidencias/js/views/acciones.js
// Lo que se puede hacer con una incidencia, cada acción en una hoja modal. `d` es el detalle que devolvió el servidor
// (`acciones` dice qué cabe y `opciones` trae las listas de cada formulario); `alCambiar(respuesta)` redibuja la pantalla.
import { h, icono, montar } from '../utils/dom.js';
import * as api from '../api/incidenciasApi.js';
import { abrirHoja } from '../components/modal.js';
import { selectorFotos } from '../components/fotos.js';
import { campoTexto, campoLinea, campoSelect, nota, errorDeCampos } from '../components/campos.js';
import { claveDeOperacion, fechaHora, ordinal } from '../utils/formato.js';
import { miniaturaAbrible } from '../components/visorFotos.js';

const aviso = (tipo, titulo, texto) => { if (window.toast) window.toast[tipo](titulo, texto); };

// «¿Lo hizo alguien externo?»: opcional. Guarda quién lo hizo (persona o empresa) y su contacto; el responsable sigue siendo quien registra.
function bloqueExterno() {
  const activo = h('input', { type: 'checkbox', id: 'acc-externo' });
  const nombre = campoLinea({ etiqueta: '¿Quién lo hizo?', nombre: 'externoNombre', max: 120, placeholder: 'Nombre de la persona o empresa' });
  const contacto = campoLinea({ etiqueta: 'Contacto (opcional)', nombre: 'externoContacto', max: 120, placeholder: 'Teléfono o correo' });
  const campos = h('div', { class: 'inc-externo-campos', hidden: true }, nombre.el, contacto.el);
  activo.addEventListener('change', () => { campos.hidden = !activo.checked; });
  return {
    el: h('div', { class: 'inc-externo' }, h('label', { class: 'inc-casilla', for: 'acc-externo' }, activo, h('span', { class: 'inc-externo-texto' }, h('strong', { text: '¿Lo hizo alguien externo?' }), h('small', { text: 'Opcional. Tú sigues como responsable.' }))), campos),
    validar: (errores) => { if (activo.checked && !nombre.valor()) errores.externoNombre = 'Escribe quién lo hizo.'; },
    aplicar: (datos) => { if (activo.checked && nombre.valor()) { datos.set('externoNombre', nombre.valor()); if (contacto.valor()) datos.set('externoContacto', contacto.valor()); } }
  };
}
export function crearAcciones(d, alCambiar) {
  const id = d.incidencia.id;
  const correlativo = d.incidencia.correlativo;
  const fotosMax = (d.opciones && d.opciones.fotosPorAvance) || 3;
  const terminado = (respuesta, titulo, texto) => { aviso('success', titulo, texto); alCambiar(respuesta); };

  // «Pasar a…» de quien solo reporta: sus supervisores y nada más. El comentario es opcional.
  function pasarASupervisor() {
    const destinos = d.opciones.destinos || [];
    const origen = d.opciones.supervision.origen;
    const conBuzon = d.incidencia.estado !== 'en_buzon';
    const textos = {
      equipo: 'Estos son tus supervisores. Quien la reciba decide si la atiende o la pasa a un técnico.',
      propio: 'Estos son tus supervisores. Quien la reciba decide si la atiende o la pasa a un técnico.',
      tienda: 'Estos son los supervisores de tu tienda. Quien la reciba decide si la atiende o la pasa a un técnico.',
      verificadores: 'Todavía no tienes supervisor asignado, así que te mostramos a quienes verifican la tienda. Puedes pedir a un administrador que te agregue a un equipo.'
    };
    let elegido = destinos.length ? destinos[0].id : null;
    let hoja = null;
    const lista = h('div', { class: 'inc-destinos', 'data-campo': 'tecnicoId', role: 'radiogroup', 'aria-label': 'A quién se la pasas' });
    const nombreElegido = () => (elegido === 'buzon' ? null : (destinos.find(x => x.id === elegido) || {}).nombre);
    function rotular() {
      const boton = hoja && hoja.el.querySelector('[data-accion="Pasar incidencia"]');
      if (!boton) return;
      const texto = elegido === 'buzon' ? 'Devolver al buzón' : (nombreElegido() ? `Pasar a ${nombreElegido()}` : 'Pasar incidencia');
      boton.textContent = texto;
      boton.dataset.original = texto;
    }
    function pintar() {
      const fila = (valor, titulo, detalle) => {
        const radio = h('input', { type: 'radio', name: 'destino', value: String(valor), checked: elegido === valor });
        radio.addEventListener('change', () => { elegido = valor; pintar(); rotular(); lista.querySelector('input:checked').focus(); });
        return h('label', { class: `inc-destino${elegido === valor ? ' inc-destino--elegido' : ''}` }, radio, h('span', { class: 'inc-destino-datos' }, h('strong', { text: titulo }), h('span', { class: 'inc-tenue', text: detalle })));
      };
      montar(lista, destinos.map(x => fila(x.id, x.nombre, x.rol)), conBuzon ? fila('buzon', 'Devolver al buzón', 'Cualquier técnico podrá tomarla') : null,
        !destinos.length && !conBuzon ? h('p', { class: 'inc-tenue', text: 'Todavía no hay nadie a quien pasársela. Los técnicos ya la ven en su buzón.' }) : null);
    }
    pintar();
    const comentario = campoTexto({ etiqueta: 'Comentario para quien la reciba (opcional)', nombre: 'motivo', max: 255 });
    hoja = abrirHoja({
      titulo: `Pasar a… · ${correlativo}`, subtitulo: d.incidencia.titulo,
      contenido: h('div', { class: 'inc-formulario-hoja' },
        d.incidencia.tecnico ? nota(`La tiene ahora: ${d.incidencia.tecnico.nombre}.`) : null,
        textos[origen] ? h('p', { class: 'inc-tenue', text: textos[origen] }) : null, lista, comentario.el),
      acciones: destinos.length || conBuzon ? [{ texto: 'Pasar incidencia', textoOcupado: 'Guardando…', alHacerClic: async () => {
        if (!elegido) throw errorDeCampos({ tecnicoId: 'Elige a quién se la pasas.' });
        const aBuzon = elegido === 'buzon';
        const motivo = comentario.valor();
        if (aBuzon && motivo.length < 3) throw errorDeCampos({ motivo: 'Cuenta por qué vuelve al buzón.' });
        const persona = nombreElegido();
        terminado(await api.reasignar(id, aBuzon ? { destino: 'buzon', motivo } : { tecnicoId: Number(elegido), motivo }), 'Incidencia pasada', aBuzon ? `${correlativo} volvió al buzón.` : `${correlativo} pasó a ${persona}.`);
      } }] : []
    });
    rotular();
  }

  return {
    async tomar(boton) {
      if (boton) boton.disabled = true;
      try { terminado(await api.tomar(id), 'Incidencia tomada', `${correlativo} ahora es tuya.`); } catch (error) { aviso('error', 'No se pudo tomar', error.message); if (boton) boton.disabled = false; alCambiar(null); }
    },

    async reanudar(boton) {
      if (boton) boton.disabled = true;
      try { terminado(await api.reanudar(id), 'Trabajo retomado', `${correlativo} vuelve a estar en proceso.`); } catch (error) { aviso('error', 'No se pudo retomar', error.message); if (boton) boton.disabled = false; }
    },

    avance() {
      const clave = claveDeOperacion();
      const texto = campoTexto({ etiqueta: 'Qué hiciste y cómo evolucionó el problema', nombre: 'texto', filas: 4, max: 1000, placeholder: 'Cuenta qué hiciste. Quedará en el historial con fecha y hora.', obligatorio: true });
      let evolucion = '';
      const opciones = [['mejoro', 'Mejoró'], ['sin_cambios', 'Sin cambios'], ['empeoro', 'Empeoró']];
      const grupo = h('div', { class: 'inc-campo inc-campo--ancho', 'data-campo': 'evolucion' }, h('span', { class: 'inc-etiqueta', text: '¿Cómo evolucionó el problema? *' }),
        h('div', { class: 'inc-segmentos', role: 'radiogroup', 'aria-label': 'Evolución del problema' },
          opciones.map(([valor, etiqueta]) => h('label', { class: 'inc-segmento' }, h('input', { type: 'radio', name: 'evolucion', value: valor, onchange: () => { evolucion = valor; } }), h('span', { text: etiqueta })))));
      const fotos = selectorFotos({ max: fotosMax, etiqueta: 'Fotos del avance (opcional)' });
      const externo = bloqueExterno();
      const visible = h('input', { type: 'checkbox', id: 'acc-visible', checked: true });
      const contenido = h('div', { class: 'inc-formulario-hoja' }, texto.el, grupo, externo.el, fotos.el,
        h('label', { class: 'inc-casilla', for: 'acc-visible' }, visible, h('span', { text: 'Visible para quien reportó' })));
      abrirHoja({
        titulo: `Nuevo avance · ${correlativo}`, subtitulo: d.incidencia.titulo, contenido, alta: true,
        acciones: [{ texto: 'Publicar avance', textoOcupado: 'Publicando…', alHacerClic: async () => {
          const campos = {};
          if (!texto.valor()) campos.texto = 'Cuenta qué hiciste.';
          if (!evolucion) campos.evolucion = 'Indica cómo evolucionó el problema.';
          if (fotos.ocupado()) campos.fotos = 'Espera a que termine de prepararse la foto.';
          externo.validar(campos);
          if (Object.keys(campos).length) throw errorDeCampos(campos);
          const datos = new FormData();
          externo.aplicar(datos);
          datos.set('idempotencyKey', clave); datos.set('texto', texto.valor()); datos.set('evolucion', evolucion); datos.set('visibleReportante', visible.checked ? 'true' : 'false');
          fotos.archivos().forEach(a => datos.append('fotos', a, a.name));
          const r = await api.avance(id, datos);
          fotos.liberar();
          terminado(r, 'Avance publicado', 'Quedó en el historial.');
        } }]
      });
    },

    espera() {
      const motivo = campoSelect({ etiqueta: 'Motivo de la espera', nombre: 'motivoId', opciones: (d.opciones.motivosEspera || []).map(m => ({ valor: m.id, texto: m.nombre })), vacio: 'Elige el motivo' });
      const detalle = campoTexto({ etiqueta: 'Detalle para quien reportó', nombre: 'detalle', max: 500, placeholder: 'Por ejemplo: se pidió el repuesto, llega en 2 días.' });
      abrirHoja({
        titulo: `Poner en espera · ${correlativo}`, subtitulo: d.incidencia.titulo,
        contenido: h('div', { class: 'inc-formulario-hoja' }, motivo.el, detalle.el, nota('Quien reportó verá el motivo. Al retomar el trabajo, la incidencia vuelve a «En proceso».')),
        acciones: [{ texto: 'Poner en espera', textoOcupado: 'Guardando…', alHacerClic: async () => {
          if (!motivo.valor()) throw errorDeCampos({ motivoId: 'Elige el motivo de la espera.' });
          terminado(await api.ponerEnEspera(id, { motivoId: Number(motivo.valor()), detalle: detalle.valor() }), 'Puesta en espera', `${correlativo} quedó en espera.`);
        } }]
      });
    },

    enviarVerificacion() {
      const clave = claveDeOperacion();
      const resumen = campoTexto({ etiqueta: 'Resumen de lo realizado y estado final', nombre: 'resumen', filas: 4, max: 1000, placeholder: 'Qué hiciste y en qué estado quedó.', obligatorio: true });
      const fotos = selectorFotos({ max: fotosMax, obligatorio: true, etiqueta: 'Fotos del trabajo terminado' });
      const confirmo = h('input', { type: 'checkbox', id: 'acc-confirmo' });
      const casilla = h('label', { class: 'inc-casilla', for: 'acc-confirmo', 'data-campo': 'confirmo' }, confirmo, h('span', { text: 'Confirmo que el problema quedó resuelto y probado.' }));
      const revisa = (d.incidencia.verifica || []).map(p => p.nombre);
      const externo = bloqueExterno();
      abrirHoja({
        titulo: `Enviar a verificación · ${correlativo}`, subtitulo: d.incidencia.titulo,
        contenido: h('div', { class: 'inc-formulario-hoja' }, fotos.el, resumen.el, externo.el, casilla,
          nota(revisa.length ? `La revisará ${revisa.join(', ')}.` : 'La revisará quien verifica tu tienda.')),
        acciones: [{ texto: 'Enviar a verificación', textoOcupado: 'Enviando…', alHacerClic: async () => {
          const campos = {};
          if (resumen.valor().length < 10) campos.resumen = 'Cuenta qué hiciste (al menos 10 caracteres).';
          if (!fotos.cantidad()) campos.fotos = 'Agrega al menos una foto del trabajo terminado.';
          if (fotos.ocupado()) campos.fotos = 'Espera a que termine de prepararse la foto.';
          if (!confirmo.checked) campos.confirmo = 'Confirma que quedó resuelto.';
          externo.validar(campos);
          if (Object.keys(campos).length) { fotos.marcarError(campos.fotos); throw errorDeCampos(campos); }
          const datos = new FormData();
          externo.aplicar(datos);
          datos.set('idempotencyKey', clave); datos.set('resumen', resumen.valor()); datos.set('confirmo', 'true');
          fotos.archivos().forEach(a => datos.append('fotos', a, a.name));
          const r = await api.enviarVerificacion(id, datos);
          fotos.liberar();
          terminado(r, 'Enviada a verificación', 'Te avisamos cuando la revisen.');
        } }]
      });
    },

    devolver() {
      const motivo = campoTexto({ etiqueta: 'Por qué la devuelves', nombre: 'motivo', max: 255, placeholder: 'Por ejemplo: necesita otra especialidad.', obligatorio: true });
      abrirHoja({
        titulo: `Devolver al buzón · ${correlativo}`, subtitulo: d.incidencia.titulo,
        contenido: h('div', { class: 'inc-formulario-hoja' }, motivo.el, nota('Vuelve al buzón de técnicos y queda en el historial con tu motivo.')),
        acciones: [{ texto: 'Devolver al buzón', textoOcupado: 'Devolviendo…', alHacerClic: async () => {
          if (motivo.valor().length < 3) throw errorDeCampos({ motivo: 'Cuenta por qué la devuelves.' });
          terminado(await api.devolver(id, { motivo: motivo.valor() }), 'Devuelta al buzón', `${correlativo} volvió al buzón.`);
        } }]
      });
    },

    // Quien verifica: ve el trabajo, aprueba o pide una corrección.
    revisarCierre() {
      const envio = d.eventos.find(e => e.tipo === 'a_verificacion');
      const fotosReporte = (d.incidencia.fotos || []).filter(f => !f.eliminada);
      // Antes y después forman una sola secuencia en el visor: se pasa de la foto del problema a la del cierre sin cerrarlo.
      const antes = fotosReporte.map(f => ({ url: f.url, titulo: 'Antes · lo que se reportó', detalle: `${d.incidencia.reportante.nombre} · ${fechaHora(d.incidencia.creadaEn)}` }));
      const despues = ((envio && envio.fotos) || []).filter(f => !f.eliminada).map(f => ({ url: f.url, titulo: 'Después · foto de cierre', detalle: `${envio.usuario ? envio.usuario.nombre : 'El técnico'} · ${fechaHora(envio.creadoEn)}` }));
      const secuencia = [...antes, ...despues];
      const galeria = (titulo, lista, desde) => (lista && lista.length ? h('div', { class: 'inc-revision-fotos' }, h('span', { class: 'inc-etiqueta', text: titulo }),
        h('ul', { class: 'inc-fotos-lista inc-fotos-lista--solo-ver' }, lista.map((f, i) => h('li', { class: 'inc-foto' }, miniaturaAbrible(secuencia, desde + i, { alt: `${titulo} ${i + 1}` }))))) : null);
      const comentario = campoTexto({ etiqueta: 'Comentario o qué debe corregirse', nombre: 'comentario', max: 500, placeholder: 'Obligatorio si pides una corrección.', ayuda: 'Si apruebas, el comentario es opcional.' });
      const fotos = selectorFotos({ max: fotosMax, etiqueta: 'Fotos de apoyo para la corrección (opcional)' });
      const ronda = d.incidencia.ronda ? ` · ${ordinal(d.incidencia.ronda)} revisión` : '';
      const botones = [];
      if (d.acciones.pedirCorreccion) botones.push({ texto: 'Pedir corrección', tipo: 'peligro', textoOcupado: 'Enviando…', alHacerClic: async () => {
        if (comentario.valor().length < 3) throw errorDeCampos({ comentario: 'Escribe qué debe corregirse.' });
        const datos = new FormData();
        datos.set('comentario', comentario.valor());
        fotos.archivos().forEach(a => datos.append('fotos', a, a.name));
        const r = await api.pedirCorreccion(id, datos);
        fotos.liberar();
        terminado(r, 'Corrección pedida', 'El técnico recibió el aviso.');
      } });
      if (d.acciones.aprobar) botones.push({ texto: 'Aprobar y cerrar', tipo: 'primario', textoOcupado: 'Cerrando…', alHacerClic: async () => {
        terminado(await api.aprobar(id, { comentario: comentario.valor() }), 'Incidencia cerrada', `${correlativo} quedó resuelta.`);
      } });
      abrirHoja({
        titulo: `Revisar cierre · ${correlativo}${ronda}`, subtitulo: d.incidencia.titulo, ancho: 'lg',
        contenido: h('div', { class: 'inc-formulario-hoja' },
          nota(d.relacion && d.relacion.responsable ? 'Tú la atendiste y también revisas esta tienda: puedes aprobarla. Quedará anotado en el historial.' : `La resolvió ${d.incidencia.tecnico ? d.incidencia.tecnico.nombre : 'el técnico'}. Revisa que el problema haya quedado resuelto.`, 'info'),
          envio && envio.datos && envio.datos.externo ? h('p', { class: 'inc-externo-resumen' }, h('strong', { text: 'Lo hizo: ' }), `${envio.datos.externo.nombre}${envio.datos.externo.contacto ? ` · ${envio.datos.externo.contacto}` : ''}`) : null,
          h('div', { class: 'inc-revision' }, galeria('Antes · lo que se reportó', fotosReporte, 0), galeria('Después · foto de cierre', envio && envio.fotos && envio.fotos.filter(f => !f.eliminada), antes.length)),
          envio && envio.texto ? h('div', { class: 'inc-revision-resumen' }, h('span', { class: 'inc-etiqueta', text: 'Resumen del trabajo' }), h('p', { text: envio.texto })) : null,
          comentario.el, d.acciones.pedirCorreccion ? fotos.el : null),
        acciones: botones, cancelar: 'Cancelar'
      });
    },

    // «Atenderla yo»: quien la tiene en gestión la pasa a «En proceso» a su nombre.
    atender() {
      const puntos = ['Quedas como responsable.', 'Anotas los avances y la envías a revisar.', 'Si la arregla alguien externo, también lo anotas.', 'Los técnicos dejan de verla.'];
      abrirHoja({
        titulo: `Atenderla yo · ${correlativo}`, subtitulo: 'Pasará a «En proceso» a tu nombre',
        contenido: h('div', { class: 'inc-formulario-hoja' }, h('ul', { class: 'inc-lista-checks' }, puntos.map(t => h('li', null, icono('checkmark-outline'), h('span', { text: t })))), nota('Quedará en el historial como «La atendió».')),
        acciones: [{ texto: 'Sí, atenderla yo', textoOcupado: 'Guardando…', alHacerClic: async () => {
          terminado(await api.atender(id), 'Ahora la atiendes tú', `${correlativo} quedó en proceso a tu nombre.`);
        } }]
      });
    },

    // «Pasar a…»: a otra persona (técnico que cubre la tienda, o de un rol que puede recibir) o de vuelta al buzón.
    reasignar() {
      if (d.opciones.supervision) { pasarASupervisor(); return; }
      const destinos = (d.opciones.destinos || []).filter(x => !d.incidencia.tecnico || x.id !== d.incidencia.tecnico.id);
      let elegido = null; // id de la persona, o 'buzon'
      let filtro = 'todos'; // todos, tus supervisores, técnicos u otros roles
      const tituloDe = (x) => (x.grupo === 'tecnico' ? 'Técnicos que cubren la tienda' : (x.grupo === 'supervisor' ? 'Tus supervisores' : x.rol));
      // Tus supervisores arriba y los técnicos al final.
      const PESOS = { supervisor: 0, tecnico: 2 };
      const peso = (x) => (x.grupo in PESOS ? PESOS[x.grupo] : 1);
      const claseDe = (x) => (x.grupo === 'tecnico' || x.grupo === 'supervisor' ? x.grupo : 'otros');
      const FILTROS = [['supervisor', 'Tus supervisores'], ['tecnico', 'Técnicos'], ['otros', 'Otros roles']];
      const filtros = h('div', { class: 'inc-filtros-destino', role: 'group', 'aria-label': 'Filtrar por tipo' });
      const buscador = h('input', { type: 'search', placeholder: 'Buscar por nombre', 'aria-label': 'Buscar por nombre', autocomplete: 'off' });
      const lista = h('div', { class: 'inc-destinos', 'data-campo': 'tecnicoId', role: 'radiogroup', 'aria-label': 'A quién se la pasas' });
      const filaDe = (valor, titulo, detalle, etiqueta, claseEtiqueta) => {
        const radio = h('input', { type: 'radio', name: 'destino', value: String(valor), checked: elegido === valor });
        radio.addEventListener('change', () => { elegido = valor; pintar(); });
        return h('label', { class: `inc-destino${elegido === valor ? ' inc-destino--elegido' : ''}` }, radio,
          h('span', { class: 'inc-destino-datos' }, h('strong', { text: titulo }), detalle ? h('span', { class: 'inc-tenue', text: detalle }) : null),
          etiqueta ? h('span', { class: `inc-chip ${claseEtiqueta}`, text: etiqueta }) : null);
      };
      function pintar() {
        const q = buscador.value.trim().toLowerCase();
        const visibles = destinos.filter(x => (!q || x.nombre.toLowerCase().includes(q)) && (filtro === 'todos' || claseDe(x) === filtro));
        const grupos = [];
        for (const x of visibles) {
          const titulo = tituloDe(x);
          let g = grupos.find(y => y.titulo === titulo);
          if (!g) { g = { titulo, peso: peso(x), filas: [] }; grupos.push(g); }
          g.filas.push(x);
        }
        grupos.sort((a, b) => a.peso - b.peso);
        const partes = grupos.map(g => h('div', { class: 'inc-destinos-grupo' }, h('span', { class: 'inc-etiqueta', text: g.titulo.toUpperCase() }),
          g.filas.map(x => filaDe(x.id, x.nombre, x.grupo === 'tecnico' ? `${x.especialidades ? `${x.especialidades} · ` : ''}${x.abiertas} abierta${x.abiertas === 1 ? '' : 's'}` : x.rol,
            x.queda === 'en_proceso' ? 'Para trabajar' : 'Para decidir', x.queda === 'en_proceso' ? 'inc-chip--estado-en_proceso' : 'inc-chip--gestion'))));
        if (d.incidencia.estado !== 'en_buzon' && !q && filtro === 'todos') partes.push(h('div', { class: 'inc-destinos-grupo' }, h('span', { class: 'inc-etiqueta', text: 'O' }), filaDe('buzon', 'Devolver al buzón', 'Cualquier técnico podrá tomarla', null, '')));
        if (!partes.length) partes.push(h('p', { class: 'inc-tenue', text: destinos.length ? 'Nadie coincide con esa búsqueda.' : 'No hay nadie a quien pasársela. Pide al administrador que elija los roles que pueden recibirla (Configuración › Destinos).' }));
        montar(lista, partes);
      }
      function pintarFiltros() {
        const hay = FILTROS.filter(([clave]) => destinos.some(x => claseDe(x) === clave));
        if (hay.length < 2) { filtros.replaceChildren(); return; }
        const chip = (clave, texto) => {
          const b = h('button', { class: `inc-filtro${filtro === clave ? ' inc-filtro--activo' : ''}`, type: 'button', 'aria-pressed': String(filtro === clave), text: texto });
          b.addEventListener('click', () => { filtro = clave; pintarFiltros(); pintar(); });
          return b;
        };
        montar(filtros, [chip('todos', 'Todos'), ...hay.map(([clave, texto]) => chip(clave, texto))]);
      }
      buscador.addEventListener('input', pintar);
      pintarFiltros();
      pintar();
      const motivo = campoTexto({ etiqueta: 'Motivo', nombre: 'motivo', max: 255, placeholder: 'Por ejemplo: necesita aprobación de gerencia.', obligatorio: true });
      abrirHoja({
        titulo: `Pasar a… · ${correlativo}`, subtitulo: `${d.incidencia.titulo} · ${d.incidencia.tecnico ? `La tiene: ${d.incidencia.tecnico.nombre}` : 'Nadie la ha tomado'}`, alta: true,
        contenido: h('div', { class: 'inc-formulario-hoja' },
          h('div', { class: 'inc-campo inc-campo--ancho' }, h('span', { class: 'inc-etiqueta', text: 'Pasársela a *' }), buscador, filtros, lista), motivo.el,
          h('p', { class: 'inc-tenue', text: 'Un técnico de la tienda la recibe para trabajarla; los demás, para decidir. Le avisaremos.' })),
        acciones: [{ texto: 'Pasar incidencia', textoOcupado: 'Guardando…', alHacerClic: async () => {
          const campos = {};
          if (!elegido) campos.tecnicoId = 'Elige a quién se la pasas.';
          if (motivo.valor().length < 3) campos.motivo = 'Cuenta el motivo.';
          if (Object.keys(campos).length) throw errorDeCampos(campos);
          const aBuzon = elegido === 'buzon';
          const persona = destinos.find(x => x.id === elegido);
          const cuerpo = aBuzon ? { destino: 'buzon', motivo: motivo.valor() } : { tecnicoId: Number(elegido), motivo: motivo.valor() };
          terminado(await api.reasignar(id, cuerpo), 'Incidencia pasada', aBuzon ? `${correlativo} volvió al buzón.` : `${correlativo} pasó a ${persona ? persona.nombre.replace(' (tú)', '') : 'otra persona'}.`);
        } }]
      });
    },

    descartar() {
      const motivo = campoTexto({ etiqueta: 'Motivo', nombre: 'motivo', max: 255, placeholder: 'Por ejemplo: es el mismo problema de otra incidencia.', obligatorio: true });
      const original = h('input', { id: 'acc-original', name: 'originalId', type: 'text', inputmode: 'numeric', placeholder: 'Por ejemplo: INC-000214', autocomplete: 'off' });
      const campoOriginal = h('div', { class: 'inc-campo inc-campo--ancho', 'data-campo': 'originalId' }, h('label', { for: 'acc-original', text: 'Es repetida de (opcional)' }), original);
      abrirHoja({
        titulo: `Descartar · ${correlativo}`, subtitulo: d.incidencia.titulo,
        contenido: h('div', { class: 'inc-formulario-hoja' }, motivo.el, campoOriginal,
          nota('Quien reportó será notificado y verá el motivo. La incidencia queda en el historial como descartada.', 'peligro')),
        acciones: [{ texto: 'Descartar incidencia', tipo: 'peligro', textoOcupado: 'Descartando…', alHacerClic: async () => {
          if (motivo.valor().length < 3) throw errorDeCampos({ motivo: 'Cuenta por qué se descarta.' });
          const cuerpo = { motivo: motivo.valor() };
          const numero = original.value.replace(/\D/g, '');
          if (original.value.trim() && !numero) throw errorDeCampos({ originalId: 'Escribe el número de la otra incidencia.' });
          if (numero) cuerpo.originalId = Number(numero);
          terminado(await api.descartar(id, cuerpo), 'Incidencia descartada', `${correlativo} quedó descartada.`);
        } }]
      });
    },

    cambiarPrioridad() {
      const actual = d.incidencia.prioridad.id;
      const prioridad = campoSelect({ etiqueta: 'Nueva prioridad', nombre: 'prioridadId', opciones: (d.opciones.prioridades || []).filter(p => p.id !== actual).map(p => ({ valor: p.id, texto: `${p.codigo} · ${p.nombre}` })), vacio: 'Elige la prioridad' });
      const motivo = campoTexto({ etiqueta: 'Por qué la cambias', nombre: 'motivo', max: 255, placeholder: 'Por ejemplo: no hay riesgo real, solo una molestia.', obligatorio: true });
      abrirHoja({
        titulo: `Cambiar la prioridad · ${correlativo}`, subtitulo: d.incidencia.titulo,
        contenido: h('div', { class: 'inc-formulario-hoja' }, prioridad.el, motivo.el, nota('El cambio queda en el historial; quien reportó no ve este detalle.')),
        acciones: [{ texto: 'Cambiar prioridad', textoOcupado: 'Guardando…', alHacerClic: async () => {
          const campos = {};
          if (!prioridad.valor()) campos.prioridadId = 'Elige la prioridad.';
          if (motivo.valor().length < 3) campos.motivo = 'Cuenta por qué la cambias.';
          if (Object.keys(campos).length) throw errorDeCampos(campos);
          terminado(await api.cambiarPrioridad(id, { prioridadId: Number(prioridad.valor()), motivo: motivo.valor() }), 'Prioridad cambiada', 'Quedó en el historial.');
        } }]
      });
    }
  };
}
