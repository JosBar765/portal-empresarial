// public/modules/incidencias/js/views/config/equipos.js
// Equipos: quién supervisa a quien solo reporta. En «Pasar a…» esas personas ven únicamente a los supervisores de sus equipos.
import { h, montar, sinRebote } from '../../utils/dom.js';
import * as api from '../../api/configApi.js';
import { abrirHoja, confirmar } from '../../components/modal.js';
import { campoLinea, errorDeCampos, interruptor, nota } from '../../components/campos.js';
import { aviso, avisarError, mensajeDe, botonEditar, botonPrincipal, encabezadoPestana, tablaConfig } from './comun.js';

const personas = (n) => `${n} persona${n === 1 ? '' : 's'}`;
const ELEGIDO = 'incidencias:equipo';

// Otra pestaña puede pedir que Equipos abra uno en particular.
export const recordarEquipo = (id) => { try { sessionStorage.setItem(ELEGIDO, String(id)); } catch (e) { /* solo comodidad */ } };
const equipoPedido = () => { try { const id = Number(sessionStorage.getItem(ELEGIDO)); sessionStorage.removeItem(ELEGIDO); return id; } catch (e) { return 0; } };

export async function mostrarEquipos(cont, { alCambiar } = {}) {
  let datos = await api.equipos();
  const pedido = equipoPedido();
  let elegidoId = datos.equipos.some(e => e.id === pedido) ? pedido : (datos.equipos.length ? datos.equipos[0].id : null);
  let detalle = elegidoId ? await api.equipo(elegidoId) : null;
  let filtro = '';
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
      onclick: () => mover(equipo, direccion) }, direccion === 'arriba' ? '▲' : '▼');
  }

  function pintarLista() {
    const visibles = datos.equipos.filter(e => e.nombre.toLowerCase().includes(filtro));
    montar(listaEquipos, visibles.length ? visibles.map(e => h('li', { class: 'inc-equipo-fila' },
      // Con la lista filtrada, subir o bajar movería respecto a equipos que no se ven.
      filtro ? null : h('span', { class: 'inc-equipo-flechas' }, flecha(e, 'arriba'), flecha(e, 'abajo')),
      h('button', {
      class: `inc-equipo${e.id === elegidoId ? ' inc-equipo--activo' : ''}`, type: 'button', 'aria-current': e.id === elegidoId ? 'true' : null, 'data-equipo': e.id,
      onclick: () => refrescar(e.id)
    }, h('span', { class: 'inc-equipo-cabeza' }, h('strong', { text: e.nombre }), h('span', { class: 'inc-tenue', title: personas(e.miembros), text: e.activo ? String(e.miembros) : 'Apagado' })),
      h('span', { class: 'inc-tenue', text: e.supervisores.length ? `Supervisa: ${e.supervisores.map(s => s.nombre).join(', ')}` : 'Sin supervisor' })))) : [h('li', { class: 'inc-tenue', text: datos.equipos.length ? 'Ningún equipo coincide.' : 'Todavía no hay equipos.' })]);
  }

  function hojaNombre(equipo = null) {
    const nombre = campoLinea({ etiqueta: 'Nombre del equipo', nombre: 'nombre', max: 80, obligatorio: true, valor: equipo ? equipo.nombre : '', placeholder: 'Por ejemplo: Asesores Trofex' });
    abrirHoja({
      titulo: equipo ? 'Renombrar equipo' : 'Equipo nuevo', contenido: h('div', { class: 'inc-formulario-hoja' }, nombre.el),
      acciones: [{ texto: equipo ? 'Guardar' : 'Crear equipo', textoOcupado: 'Guardando…', alHacerClic: async () => {
        if (nombre.valor().length < 3) throw errorDeCampos({ nombre: 'Escribe un nombre de 3 a 80 caracteres.' });
        const r = equipo ? await api.actualizarEquipo(equipo.id, { nombre: nombre.valor() }) : await api.crearEquipo({ nombre: nombre.valor() });
        aviso('success', equipo ? 'Equipo renombrado' : 'Equipo creado', r.equipo.nombre);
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
    } catch (error) { avisarError(error, 'No se pudo eliminar'); }
    await refrescar();
  }

  function textoCobertura() {
    const { equipo, supervisores, tiendas } = detalle;
    if (!equipo.verificaTiendas) return 'Apagado: sus supervisores no verifican tiendas por este equipo.';
    if (!tiendas.length) return 'Hoy no cubre ninguna tienda: sus miembros no tienen tienda asignada.';
    if (!equipo.activo) return 'No está cubriendo tiendas porque el equipo está apagado.';
    if (!supervisores.some(s => s.activo && s.puedeVerificar)) return 'No está cubriendo tiendas: ningún supervisor tiene el permiso «Verificar incidencias».';
    return `Se actualiza solo al cambiar miembros o supervisores. Hoy cubre ${tiendas.length} tienda${tiendas.length === 1 ? '' : 's'}: ${tiendas.join(', ')}.`;
  }

  function bloqueVerificacion() {
    const { equipo } = detalle;
    return h('div', { class: 'inc-equipos-verifica' },
      interruptor({ activo: equipo.verificaTiendas, etiqueta: 'Sus supervisores verifican las tiendas de sus miembros', alCambiar: async (nuevo) => {
        try {
          await api.actualizarEquipo(equipo.id, { verificaTiendas: nuevo });
          aviso('success', nuevo ? 'Verificación encendida' : 'Verificación apagada', equipo.nombre);
        } catch (error) { avisarError(error); await refrescar(); throw error; }
        await refrescar();
      } }),
      h('div', null, h('strong', { text: 'Sus supervisores verifican las tiendas de sus miembros' }), h('p', { class: 'inc-tenue', text: textoCobertura() })));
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

  function panelDetalle() {
    if (!detalle) return h('section', { class: 'inc-equipos-panel' }, h('p', { class: 'inc-tenue', text: 'Crea un equipo para empezar.' }));
    const { equipo, supervisores, miembros } = detalle;
    return h('section', { class: 'inc-equipos-panel', 'aria-label': `Equipo ${equipo.nombre}` },
      h('div', { class: 'inc-equipos-titulo' }, h('h3', { text: equipo.nombre }), h('span', { class: `inc-chip ${equipo.activo ? 'inc-chip--ok' : 'inc-chip--neutro'}`, text: equipo.activo ? 'Activo' : 'Apagado' }),
        h('span', { class: 'inc-equipos-botones' }, botonEditar(() => hojaNombre(equipo), 'Renombrar'), botonEditar(() => encender(!equipo.activo), equipo.activo ? 'Apagar equipo' : 'Encender equipo'),
          h('button', { class: 'btn btn--ghost btn--sm inc-btn-eliminar', type: 'button', onclick: eliminar }, 'Eliminar'))),
      h('div', { class: 'inc-equipos-mover' }, ['arriba', 'abajo'].map(d => h('button', { class: 'btn btn--ghost btn--sm', type: 'button', disabled: posicion(equipo.id) === (d === 'arriba' ? 0 : datos.equipos.length - 1), onclick: () => mover(equipo, d) }, d === 'arriba' ? '↑ Subir' : '↓ Bajar'))),
      h('p', { class: 'inc-tenue', text: 'En «Pasar a…», quien solo reporta ve únicamente a sus supervisores; quien atiende los ve primero.' }),
      bloqueVerificacion(),
      h('div', { class: 'inc-equipos-seccion' }, h('h4', { text: 'Supervisores' }), botonEditar(() => hojaPersonas('supervisores'), '+ Agregar supervisor')),
      supervisores.length ? h('div', { class: 'inc-fichas' }, supervisores.map(s => h('span', { class: 'inc-ficha' }, s.nombre,
        s.sinPermiso ? h('span', { class: 'inc-chip inc-chip--alerta', title: 'Su rol no puede ver el módulo o asignar incidencias', text: 'Sin permiso' }) : null,
        h('button', { class: 'inc-ficha-quitar', type: 'button', 'aria-label': `Quitar a ${s.nombre}`, onclick: () => quitar('supervisores', s) }, '×'))))
        : h('p', { class: 'inc-tenue', text: 'Sin supervisor: sus miembros verán a otros supervisores suyos o el respaldo de su tienda.' }),
      h('div', { class: 'inc-equipos-seccion' }, h('h4', { text: `Miembros · ${miembros.length}` }), botonPrincipal('Agregar miembros', () => hojaPersonas('miembros'))),
      tablaConfig({
        columnas: ['Nombre', 'Correo', 'Tienda', ''],
        filas: miembros.map(m => ({ celdas: [h('strong', { text: m.nombre }), m.email, m.tienda || m.rol,
          h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'aria-label': `Quitar a ${m.nombre}`, onclick: () => quitar('miembros', m) }, 'Quitar')] })),
        vacio: 'Este equipo todavía no tiene miembros.'
      }));
  }

  function dibujar() {
    const buscador = h('input', { type: 'search', placeholder: 'Buscar equipo', 'aria-label': 'Buscar equipo', value: filtro, autocomplete: 'off' });
    buscador.addEventListener('input', () => { filtro = buscador.value.trim().toLowerCase(); pintarLista(); });
    pintarLista();
    montar(cont,
      encabezadoPestana('Equipos', 'Quién supervisa a quienes solo reportan.', botonPrincipal('Equipo nuevo', () => hojaNombre())),
      datos.sinSupervisor > 0 ? h('div', { class: 'inc-banner inc-banner--atencion' },
        h('span', { text: `${datos.sinSupervisor === 1 ? '1 persona no tiene' : `${datos.sinSupervisor} personas no tienen`} supervisor: «Pasar a…» les mostrará el respaldo de su tienda. ` }),
        h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: hojaSinSupervisor }, 'Ver quiénes')) : null,
      h('div', { class: 'inc-equipos' }, h('aside', { class: 'inc-equipos-lateral' }, h('div', { class: 'inc-campo inc-campo--ancho' }, buscador), listaEquipos), panelDetalle()));
  }
  dibujar();
  return {};
}
