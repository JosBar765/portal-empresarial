// public/modules/incidencias/js/views/config/equipos.js
// Equipos: quién supervisa a quien solo reporta. En «Pasar a…» esas personas ven únicamente a los supervisores de sus equipos.
import { h, icono, montar, sinRebote, conservarDesliz } from '../../utils/dom.js';
import * as api from '../../api/configApi.js';
import { abrirHoja, confirmar } from '../../components/modal.js';
import { campoLinea, errorDeCampos, interruptor, nota } from '../../components/campos.js';
import { aviso, avisarError, mensajeDe, botonEditar, botonPrincipal, encabezadoPestana, tablaConfig } from './comun.js';

const personas = (n) => `${n} persona${n === 1 ? '' : 's'}`;
const ELEGIDO = 'incidencias:equipo';

// Otra pestaña puede pedir que Equipos abra uno en particular.
export const recordarEquipo = (id) => { try { sessionStorage.setItem(ELEGIDO, String(id)); } catch (e) { /* solo comodidad */ } };
const equipoPedido = () => { try { const id = Number(sessionStorage.getItem(ELEGIDO)); sessionStorage.removeItem(ELEGIDO); return id; } catch (e) { return 0; } };

export async function mostrarEquipos(cont, { alCambiar, avisar } = {}) {
  let datos = await api.equipos();
  const pedido = equipoPedido();
  let elegidoId = datos.equipos.some(e => e.id === pedido) ? pedido : (datos.equipos.length ? datos.equipos[0].id : null);
  let detalle = elegidoId ? await api.equipo(elegidoId) : null;
  let filtro = '';
  let filtroMiembro = '';
  // En pantallas angostas se ve la lista o la ficha, no las dos.
  let verDetalle = datos.equipos.some(e => e.id === pedido);
  const listaEquipos = h('ul', { class: 'inc-equipos-lista' });

  let turno = 0;
  async function recargar(id = elegidoId) {
    const mio = ++turno;
    const nuevos = await api.equipos();
    // El equipo elegido puede haberlo eliminado otra persona.
    const elegido = nuevos.equipos.some(e => e.id === id) ? id : (nuevos.equipos.length ? nuevos.equipos[0].id : null);
    const ficha = elegido ? await api.equipo(elegido) : null;
    // Una respuesta atrasada no pisa a la de un clic posterior.
    if (mio !== turno) return;
    if (elegido !== elegidoId) filtroMiembro = '';
    datos = nuevos; elegidoId = elegido; detalle = ficha;
    if (alCambiar) alCambiar();
    dibujar();
  }

  // Fallar al refrescar no significa que el cambio no se haya guardado: se avisa aparte.
  async function refrescar(id) {
    try { await recargar(id); } catch (error) { avisarError(error, 'No se pudo actualizar la pantalla'); }
  }

  const posicion = (id) => datos.equipos.findIndex(e => e.id === id);

  let moviendo = false;
  async function mover(equipo, direccion) {
    // Un doble clic no debe saltar dos lugares.
    if (moviendo) return;
    moviendo = true;
    try { await api.moverEquipo(equipo.id, direccion); } catch (error) { avisarError(error, 'No se pudo mover'); }
    await refrescar();
    moviendo = false;
  }

  function flecha(equipo, direccion) {
    const punta = direccion === 'arriba' ? 0 : datos.equipos.length - 1;
    return h('button', { class: 'inc-equipo-flecha', type: 'button', disabled: posicion(equipo.id) === punta, 'aria-label': `${direccion === 'arriba' ? 'Subir' : 'Bajar'} «${equipo.nombre}»`, 'data-mover': direccion,
      onclick: () => mover(equipo, direccion) }, icono(direccion === 'arriba' ? 'arrow-up-outline' : 'arrow-down-outline'));
  }

  function pintarLista() {
    const visibles = datos.equipos.filter(e => e.nombre.toLowerCase().includes(filtro));
    montar(listaEquipos, visibles.length ? visibles.map(e => {
      const supervisan = e.supervisores.map(s => s.nombre).join(', ');
      return h('li', { class: 'inc-equipo-fila' },
        h('button', {
          class: `inc-equipo inc-equipo--conteo${e.id === elegidoId ? ' inc-equipo--activo' : ''}`, type: 'button', 'aria-current': e.id === elegidoId ? 'true' : null, 'data-equipo': e.id,
          onclick: (ev) => abrir(e.id, ev.currentTarget)
        }, h('span', { class: 'inc-equipo-datos' }, h('strong', { text: e.nombre }),
          h('span', { class: `inc-tenue${supervisan ? '' : ' inc-equipo-sin'}`, title: supervisan, text: `${e.activo ? '' : 'Apagado · '}${supervisan || 'Sin supervisor'}` })),
        h('span', { class: 'inc-equipo-conteo', title: personas(e.miembros), text: String(e.miembros) })),
        // Solo el elegido se puede mover; con la lista filtrada se movería respecto a equipos que no se ven.
        e.id === elegidoId && !filtro ? h('span', { class: 'inc-equipo-flechas' }, flecha(e, 'arriba'), flecha(e, 'abajo')) : null);
    }) : [h('li', { class: 'inc-tenue', text: datos.equipos.length ? 'Ningún equipo coincide.' : 'Todavía no hay equipos.' })]);
  }

  async function abrir(id, boton) {
    const antes = verDetalle;
    verDetalle = true;
    // Con red lenta se ve que el toque sí llegó; si falla, no se salta a la ficha de otro equipo.
    boton.setAttribute('aria-busy', 'true');
    try { await recargar(id); } catch (error) { verDetalle = antes; avisarError(error, 'No se pudo abrir el equipo'); return; } finally { boton.removeAttribute('aria-busy'); }
    if (window.matchMedia('(max-width: 860px)').matches) window.scrollTo({ top: 0 });
  }

  function hojaNombre(equipo = null) {
    const nombre = campoLinea({ etiqueta: 'Nombre del equipo', nombre: 'nombre', max: 80, obligatorio: true, valor: equipo ? equipo.nombre : '', placeholder: 'Por ejemplo: Asesores Trofex' });
    abrirHoja({
      titulo: equipo ? 'Renombrar equipo' : 'Equipo nuevo', contenido: h('div', { class: 'inc-formulario-hoja' }, nombre.el),
      acciones: [{ texto: equipo ? 'Guardar' : 'Crear equipo', textoOcupado: 'Guardando…', alHacerClic: async () => {
        if (nombre.valor().length < 3) throw errorDeCampos({ nombre: 'Escribe un nombre de 3 a 80 caracteres.' });
        const r = equipo ? await api.actualizarEquipo(equipo.id, { nombre: nombre.valor() }) : await api.crearEquipo({ nombre: nombre.valor() });
        aviso('success', equipo ? 'Equipo renombrado' : 'Equipo creado', r.equipo.nombre);
        verDetalle = true;
        await refrescar(r.equipo.id);
      } }]
    });
  }

  // Elegir personas: miembros (varias, con atajo por tienda) o supervisores (solo quien puede asignar).
  function hojaPersonas(lista) {
    const esSupervisor = lista === 'supervisores';
    const equipo = detalle.equipo;
    const marcadas = new Map();
    let tiendaId = '';
    let sinEquipo = false;
    let ultimos = [];
    const buscador = h('input', { type: 'search', placeholder: 'Buscar por nombre o correo', 'aria-label': 'Buscar persona', autocomplete: 'off' });
    const tiendas = h('select', { 'aria-label': 'Asesores de una tienda' }, h('option', { value: '', text: 'Todas las tiendas' }));
    const soloLibres = h('input', { type: 'checkbox' });
    const masivo = h('button', { class: 'btn btn--ghost btn--sm', type: 'button', hidden: true });
    const resultados = h('ul', { class: 'inc-personas', 'data-campo': 'usuarioId', 'aria-label': 'Personas encontradas' });
    const cuenta = h('p', { class: 'inc-tenue', role: 'status' });
    const libres = () => ultimos.filter(p => !p.enEste);
    function pintar() {
      montar(resultados, ultimos.map(p => {
        const caja = h('input', { type: 'checkbox', value: String(p.id), checked: p.enEste || marcadas.has(p.id), disabled: p.enEste });
        caja.addEventListener('change', () => { if (caja.checked) marcadas.set(p.id, p); else marcadas.delete(p.id); pintar(); });
        const etiqueta = p.enEste ? 'Ya está en este equipo' : (p.enOtros ? 'En otro equipo' : (esSupervisor ? 'Sin equipos' : null));
        return h('li', null, h('label', { class: 'inc-persona' }, caja,
          h('span', { class: 'inc-persona-datos' }, h('strong', { text: p.nombre }), h('span', { class: 'inc-tenue', text: [p.email, p.tienda || p.rol].filter(Boolean).join(' · ') })),
          etiqueta ? h('span', { class: 'inc-chip inc-chip--neutro', text: etiqueta }) : null));
      }));
      masivo.hidden = esSupervisor || !tiendaId || !libres().length;
      masivo.textContent = `Marcar a todos los de esta tienda (${libres().length})`;
      cuenta.textContent = ultimos.length ? `${marcadas.size} seleccionado${marcadas.size === 1 ? '' : 's'}${esSupervisor ? '' : ' · una persona puede estar en varios equipos'}` : 'No encontramos a nadie con esos filtros.';
    }
    async function buscar() {
      cuenta.textContent = 'Buscando…';
      try {
        const r = await api.candidatosEquipo(equipo.id, lista, { q: buscador.value.trim(), tiendaId, sinEquipo: sinEquipo ? 1 : '' });
        if (tiendas.options.length === 1) tiendas.append(...r.tiendas.map(t => h('option', { value: String(t.id), text: `${t.codigo} · ${t.empresa}` })));
        ultimos = r.candidatos;
        pintar();
      } catch (error) { cuenta.textContent = mensajeDe(error); }
    }
    buscador.addEventListener('input', sinRebote(buscar, 300));
    tiendas.addEventListener('change', () => { tiendaId = tiendas.value; buscar(); });
    soloLibres.addEventListener('change', () => { sinEquipo = soloLibres.checked; buscar(); });
    masivo.addEventListener('click', () => { libres().forEach(p => marcadas.set(p.id, p)); pintar(); });
    abrirHoja({
      titulo: `${esSupervisor ? 'Agregar supervisor' : 'Agregar miembros'} a «${equipo.nombre}»`, alta: true,
      contenido: h('div', { class: 'inc-formulario-hoja' },
        esSupervisor ? nota('Solo aparecen personas cuyo rol puede ver el módulo y asignar incidencias.') : null,
        h('div', { class: 'inc-campo inc-campo--ancho' }, buscador),
        h('div', { class: 'inc-equipos-filtros' }, esSupervisor ? null : tiendas, h('label', { class: 'inc-equipos-check' }, soloLibres, h('span', { text: 'Solo sin equipo' }))),
        masivo, resultados, cuenta),
      acciones: [{ texto: esSupervisor ? 'Agregar supervisor' : 'Agregar miembros', textoOcupado: 'Guardando…', alHacerClic: async () => {
        if (!marcadas.size) throw errorDeCampos({ usuarioId: 'Elige al menos a una persona.' });
        await api.agregarAEquipo(equipo.id, lista, [...marcadas.keys()]);
        aviso('success', 'Equipo actualizado', personas(marcadas.size));
        await refrescar();
      } }]
    });
    buscar();
  }

  async function quitar(lista, p) {
    const deQue = lista === 'supervisores' ? 'dejará de supervisar' : 'dejará de ser parte de';
    if (!(await confirmar({ titulo: 'Quitar del equipo', mensaje: `${p.nombre} ${deQue} «${detalle.equipo.nombre}».`, aceptar: 'Quitar', peligro: true }))) return;
    try { await api.quitarDeEquipo(detalle.equipo.id, lista, p.id); aviso('success', 'Quitado del equipo', p.nombre); } catch (error) { avisarError(error, 'No se pudo quitar'); }
    await refrescar();
  }

  async function encender(activo) {
    const nombre = detalle.equipo.nombre;
    if (!activo && !(await confirmar({ titulo: 'Apagar equipo', mensaje: `Los miembros de «${nombre}» dejarán de ver a sus supervisores de este equipo en «Pasar a…».`, aceptar: 'Apagar', peligro: true }))) return;
    try { await api.actualizarEquipo(detalle.equipo.id, { activo }); aviso('success', activo ? 'Equipo encendido' : 'Equipo apagado', nombre); } catch (error) { avisarError(error); }
    await refrescar();
  }

  async function eliminar() {
    const { equipo, miembros, supervisores } = detalle;
    const cuantos = `Tiene ${miembros.length} miembro${miembros.length === 1 ? '' : 's'} y ${supervisores.length} supervisor${supervisores.length === 1 ? '' : 'es'}.`;
    const mensaje = `${cuantos} Sus miembros dejarán de ver en «Pasar a…» a los supervisores de este equipo (quien no tenga otros verá el respaldo de su tienda)${equipo.verificaTiendas && supervisores.length ? ' y sus supervisores dejarán de verificar tiendas por este equipo' : ''}. Las incidencias y su historial no cambian. Si solo quieres pausarlo, usa «Apagar equipo».`;
    if (!(await confirmar({ titulo: `¿Eliminar «${equipo.nombre}»?`, mensaje, aceptar: 'Eliminar equipo', peligro: true }))) return;
    try {
      await api.eliminarEquipo(equipo.id);
      aviso('success', 'Equipo eliminado', equipo.nombre);
      verDetalle = false;
    } catch (error) { avisarError(error, 'No se pudo eliminar'); }
    await refrescar();
  }

  // El texto y si hay tiendas que mostrar salen de las mismas condiciones.
  function cobertura() {
    const { equipo, supervisores, tiendas } = detalle;
    const sin = (texto) => ({ texto, cubre: false });
    if (!equipo.verificaTiendas) return sin('Apagado: sus supervisores no verifican tiendas por este equipo.');
    if (!tiendas.length) return sin('Hoy no cubre ninguna tienda: sus miembros no tienen tienda asignada.');
    if (!equipo.activo) return sin('No está cubriendo tiendas porque el equipo está apagado.');
    if (!supervisores.some(s => s.activo && s.puedeVerificar)) return sin('No está cubriendo tiendas: ningún supervisor tiene el permiso «Verificar incidencias».');
    return { texto: `Hoy cubre ${tiendas.length} tienda${tiendas.length === 1 ? '' : 's'}`, cubre: true };
  }

  const verTiendas = () => abrirHoja({
    titulo: `Tiendas que cubre «${detalle.equipo.nombre}»`, cancelar: 'Cerrar',
    contenido: h('div', { class: 'inc-formulario-hoja' }, nota('Se actualiza solo al cambiar miembros o supervisores.'), h('ul', { class: 'inc-fichas' }, detalle.tiendas.map(t => h('li', { class: 'inc-chip inc-chip--neutro', text: t }))))
  });

  function bloqueVerificacion() {
    const { equipo } = detalle;
    const { texto, cubre } = cobertura();
    return h('div', { class: 'inc-equipos-verifica' },
      interruptor({ activo: equipo.verificaTiendas, etiqueta: 'Sus supervisores verifican las tiendas de sus miembros', alCambiar: async (nuevo) => {
        try {
          await api.actualizarEquipo(equipo.id, { verificaTiendas: nuevo });
          aviso('success', nuevo ? 'Verificación encendida' : 'Verificación apagada', equipo.nombre);
        } catch (error) { avisarError(error); await refrescar(); throw error; }
        await refrescar();
      } }),
      h('div', null, h('strong', { text: 'Sus supervisores verifican las tiendas de sus miembros' }),
        h('p', { class: 'inc-tenue' }, texto, cubre ? [' · ', h('button', { class: 'inc-enlace', type: 'button', onclick: verTiendas }, 'Ver cuáles')] : null)));
  }

  async function hojaSinSupervisor() {
    let lista;
    try { lista = (await api.sinSupervisor()).personas; } catch (error) { avisarError(error, 'No se pudo abrir'); return; }
    const filas = h('ul', { class: 'inc-equipos-sueltos' });
    let hoja = null;
    function pintar() {
      montar(filas, lista.length ? lista.map(p => {
        const destino = h('select', { 'aria-label': `Asignar a ${p.nombre} a un equipo` }, h('option', { value: '', text: 'Asignar a equipo…' }),
          datos.equipos.filter(e => e.activo && e.supervisores.length).map(e => h('option', { value: String(e.id), text: e.nombre })));
        destino.addEventListener('change', async () => {
          if (!destino.value) return;
          try {
            await api.agregarAEquipo(Number(destino.value), 'miembros', [p.id]);
            aviso('success', 'Asignado al equipo', p.nombre);
            lista = lista.filter(x => x.id !== p.id);
            pintar();
            await refrescar();
          } catch (error) { destino.value = ''; avisarError(error); }
        });
        return h('li', null, h('span', { class: 'inc-persona-datos' }, h('strong', { text: p.nombre }), h('span', { class: 'inc-tenue', text: [p.email, p.tienda || p.rol].filter(Boolean).join(' · ') })), destino);
      }) : [h('li', { class: 'inc-tenue', text: 'Todas las personas tienen supervisor.' })]);
    }
    pintar();
    hoja = abrirHoja({
      titulo: `Personas sin supervisor (${lista.length})`, ancho: 'lg', cancelar: 'Cerrar',
      contenido: h('div', { class: 'inc-formulario-hoja' }, nota('No están en ningún equipo ni tienen supervisor propio: «Pasar a…» usa el respaldo de su tienda. Asígnalas a un equipo para que vean a sus supervisores.'), filas),
      acciones: [{ texto: 'Descargar lista', tipo: 'secundario', alHacerClic: async () => { descargar(lista); return false; } }]
    });
    return hoja;
  }

  function descargar(lista) {
    // Una celda que empiece como fórmula se neutraliza: el archivo se abre en una hoja de cálculo.
    const celda = (v) => `"${String(v || '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const texto = [['Nombre', 'Correo', 'Rol', 'Tienda'], ...lista.map(p => [p.nombre, p.email, p.rol, p.tienda])].map(f => f.map(celda).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`﻿${texto}`], { type: 'text/csv;charset=utf-8' }));
    const a = h('a', { href: url, download: 'personas-sin-supervisor.csv' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // En pantallas angostas las acciones del equipo se juntan en «⋯».
  function hojaAcciones() {
    const { equipo } = detalle;
    const ultimo = datos.equipos.length - 1;
    const opciones = [
      ['create-outline', 'Renombrar', () => hojaNombre(equipo)],
      [equipo.activo ? 'pause-outline' : 'play-outline', equipo.activo ? 'Apagar equipo' : 'Encender equipo', () => encender(!equipo.activo)],
      posicion(equipo.id) > 0 ? ['arrow-up-outline', 'Subir en la lista', () => mover(equipo, 'arriba')] : null,
      posicion(equipo.id) < ultimo ? ['arrow-down-outline', 'Bajar en la lista', () => mover(equipo, 'abajo')] : null,
      ['trash-outline', 'Eliminar', eliminar, true]
    ].filter(Boolean);
    const hoja = abrirHoja({
      titulo: equipo.nombre,
      contenido: h('div', { class: 'inc-mas-lista' }, opciones.map(([nombreIcono, texto, accion, peligro]) => h('button', {
        class: `inc-mas-fila${peligro ? ' inc-mas-fila--peligro' : ''}`, type: 'button', onclick: () => { hoja.cerrar(); accion(); }
      }, icono(nombreIcono), h('span', { text: texto }))))
    });
  }

  const quitarBoton = (lista, p) => h('button', { class: 'inc-boton-icono', type: 'button', title: 'Quitar del equipo', 'aria-label': `Quitar a ${p.nombre}`, onclick: () => quitar(lista, p) }, '×');

  function bloqueMiembros() {
    const { miembros } = detalle;
    const zona = h('div', { class: 'inc-equipos-miembros' });
    const tabla = () => {
      const visibles = miembros.filter(m => !filtroMiembro || [m.nombre, m.email, m.tienda || m.rol].join(' ').toLowerCase().includes(filtroMiembro));
      return tablaConfig({
        columnas: ['Nombre', 'Correo', 'Tienda', ''],
        filas: visibles.map(m => ({ celdas: [h('strong', { text: m.nombre }), m.email, m.tienda || m.rol, quitarBoton('miembros', m)] })),
        vacio: miembros.length ? 'Ningún miembro coincide.' : 'Este equipo todavía no tiene miembros.'
      });
    };
    const buscador = h('input', { type: 'search', placeholder: 'Buscar miembro', 'aria-label': 'Buscar miembro', value: filtroMiembro, autocomplete: 'off' });
    buscador.addEventListener('input', () => { filtroMiembro = buscador.value.trim().toLowerCase(); zona.replaceChildren(tabla()); });
    zona.append(tabla());
    const agregar = botonPrincipal('Agregar miembros', () => hojaPersonas('miembros'));
    agregar.classList.add('btn--sm');
    return [h('div', { class: 'inc-equipos-seccion' }, h('h4', { text: `Miembros · ${miembros.length}` }), h('div', { class: 'inc-equipos-acciones' }, miembros.length ? buscador : null, agregar)), zona];
  }

  function panelDetalle() {
    if (!detalle) return h('section', { class: 'inc-equipos-panel' }, h('p', { class: 'inc-tenue', text: 'Crea un equipo para empezar.' }));
    const { equipo, supervisores } = detalle;
    return h('section', { class: 'inc-equipos-panel', 'aria-label': `Equipo ${equipo.nombre}` },
      h('button', { class: 'inc-enlace inc-equipos-volver', type: 'button', onclick: () => { verDetalle = false; dibujar(); } }, '← Equipos'),
      h('div', { class: 'inc-equipos-titulo' }, h('h3', { text: equipo.nombre }), h('span', { class: `inc-chip ${equipo.activo ? 'inc-chip--ok' : 'inc-chip--neutro'}`, text: equipo.activo ? 'Activo' : 'Apagado' }),
        h('span', { class: 'inc-equipos-botones' }, botonEditar(() => hojaNombre(equipo), 'Renombrar'), botonEditar(() => encender(!equipo.activo), equipo.activo ? 'Apagar' : 'Encender'),
          h('button', { class: 'btn btn--ghost btn--sm inc-btn-eliminar', type: 'button', onclick: eliminar }, 'Eliminar')),
        h('button', { class: 'btn btn--ghost inc-equipos-mas', type: 'button', 'aria-label': 'Acciones del equipo', 'aria-haspopup': 'dialog', onclick: hojaAcciones }, icono('ellipsis-horizontal'))),
      bloqueVerificacion(),
      h('div', { class: 'inc-equipos-seccion inc-equipos-supervisores' },
        h('h4', { title: 'En «Pasar a…», quien solo reporta ve únicamente a sus supervisores; quien atiende los ve primero.', text: 'Supervisores' }),
        supervisores.length ? h('div', { class: 'inc-fichas' }, supervisores.map(s => h('span', { class: 'inc-ficha' }, s.nombre,
          s.sinPermiso ? h('span', { class: 'inc-chip inc-chip--alerta', title: 'Su rol no puede ver el módulo o asignar incidencias', text: 'Sin permiso' }) : null,
          h('button', { class: 'inc-ficha-quitar', type: 'button', 'aria-label': `Quitar a ${s.nombre}`, onclick: () => quitar('supervisores', s) }, '×'))))
          : h('span', { class: 'inc-tenue', text: 'Sin supervisor: se usa el respaldo de la tienda.' }),
        h('button', { class: 'inc-enlace', type: 'button', 'aria-label': 'Agregar supervisor', onclick: () => hojaPersonas('supervisores') }, '+ Agregar')),
      bloqueMiembros());
  }

  // Al cambiar de equipo la ficha empieza arriba; al guardar algo del mismo, se queda donde estaba.
  let dibujado = null;
  function dibujar() {
    if (dibujado === elegidoId) conservarDesliz(cont, pintar); else pintar();
    dibujado = elegidoId;
  }

  function pintar() {
    const buscador = h('input', { type: 'search', placeholder: 'Buscar equipo', 'aria-label': 'Buscar equipo', value: filtro, autocomplete: 'off' });
    buscador.addEventListener('input', () => { filtro = buscador.value.trim().toLowerCase(); pintarLista(); });
    const desplazado = listaEquipos.scrollTop;
    pintarLista();
    const nuevo = botonPrincipal('Equipo nuevo', () => hojaNombre());
    nuevo.classList.add('inc-equipos-nuevo');
    const sueltos = datos.sinSupervisor;
    if (avisar) avisar(sueltos > 0 ? [{ texto: sueltos === 1 ? '1 persona sin supervisor' : `${sueltos} personas sin supervisor`, detalle: '«Pasar a…» les mostrará el respaldo de su tienda.', accion: 'Ver quiénes', alHacerClic: hojaSinSupervisor }] : []);
    montar(cont,
      encabezadoPestana('Equipos', 'Quién supervisa a quienes solo reportan', nuevo),
      h('div', { class: `inc-equipos inc-equipos--maestro${verDetalle ? ' inc-equipos--detalle' : ''}` }, h('aside', { class: 'inc-equipos-lateral' }, h('div', { class: 'inc-campo inc-campo--ancho' }, buscador), listaEquipos), panelDetalle()));
    listaEquipos.scrollTop = desplazado;
  }
  dibujar();
  return {};
}
