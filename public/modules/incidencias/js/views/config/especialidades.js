// public/modules/incidencias/js/views/config/especialidades.js
// Catálogos › Especialidades: qué categorías le llegan a cada una y quién la atiende.
import { h, montar, sinRebote, montarSinSaltar } from '../../utils/dom.js';
import * as api from '../../api/configApi.js';
import { abrirHoja, confirmar } from '../../components/modal.js';
import { errorDeCampos, nota } from '../../components/campos.js';
import { aviso, avisarError, mensajeDe, botonEditar, botonPrincipal, encabezadoPestana, tablaConfig } from './comun.js';

const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export async function mostrarEspecialidades(cont, { alEditar, alCambiar } = {}) {
  let items = [];
  let elegidoId = null;
  let detalle = null;

  async function recargar(id = elegidoId) {
    items = (await api.catalogo('especialidades')).items;
    elegidoId = items.some(i => i.id === id) ? id : (items[0] ? items[0].id : null);
    detalle = elegidoId ? await api.especialidad(elegidoId) : null;
    dibujar();
  }
  const cambio = async (id) => { await recargar(id); if (alCambiar) alCambiar(); };

  function lista() {
    return h('ul', { class: 'inc-equipos-lista' }, items.map(i => h('li', null, h('button', {
      class: `inc-equipo${i.id === elegidoId ? ' inc-equipo--activo' : ''}`, type: 'button', 'aria-current': i.id === elegidoId ? 'true' : null, 'data-especialidad': i.id,
      onclick: async () => { try { await recargar(i.id); } catch (error) { avisarError(error, 'No se pudo abrir'); } }
    }, h('span', { class: 'inc-equipo-cabeza' }, h('strong', { text: i.nombre }), i.activo ? null : h('span', { class: 'inc-tenue', text: 'Apagada' })),
      Number(i.tecnicos) ? h('span', { class: 'inc-tenue', text: `${cuantos(Number(i.tecnicos), 'técnico', 'técnicos')} · ${cuantos(Number(i.categorias), 'categoría', 'categorías')}` })
        : h('span', { class: 'inc-especialidad-vacia', text: 'Sin técnicos: se avisa a todos' })))));
  }

  function hojaAgregar() {
    const { especialidad } = detalle;
    const marcadas = new Set();
    let ultimos = [];
    const buscador = h('input', { type: 'search', placeholder: 'Buscar por nombre o correo', 'aria-label': 'Buscar persona', autocomplete: 'off' });
    const resultados = h('ul', { class: 'inc-personas', 'data-campo': 'usuarioId', 'aria-label': 'Personas encontradas' });
    const cuenta = h('p', { class: 'inc-tenue', role: 'status' });
    const contar = () => { cuenta.textContent = ultimos.length ? `${cuantos(marcadas.size, 'seleccionada', 'seleccionadas')}` : 'No encontramos a nadie con ese nombre.'; };
    function pintar() {
      montar(resultados, ultimos.map(p => {
        const caja = h('input', { type: 'checkbox', value: String(p.id), checked: marcadas.has(p.id) });
        caja.addEventListener('change', () => { if (caja.checked) marcadas.add(p.id); else marcadas.delete(p.id); contar(); });
        const etiqueta = !p.esTecnico ? 'Se registrará como técnico' : (p.tecnicoActivo ? 'Ya es técnico' : 'Técnico desactivado');
        return h('li', null, h('label', { class: 'inc-persona' }, caja,
          h('span', { class: 'inc-persona-datos' }, h('strong', { text: p.nombre }), h('span', { class: 'inc-tenue', text: `${p.email} · ${p.rol}` })),
          h('span', { class: `inc-chip ${p.esTecnico && p.tecnicoActivo ? 'inc-chip--neutro' : 'inc-chip--mejoro'}`, text: etiqueta }),
          p.sinPermiso ? h('span', { class: 'inc-chip inc-chip--alerta', title: 'Su rol no puede atender: se lo das en «Roles y permisos»', text: 'Su rol no puede atender' }) : null));
      }));
      contar();
    }
    async function buscar() {
      cuenta.textContent = 'Buscando…';
      try { ultimos = (await api.candidatosEspecialidad(especialidad.id, buscador.value.trim())).candidatos; pintar(); } catch (error) { cuenta.textContent = mensajeDe(error); }
    }
    buscador.addEventListener('input', sinRebote(buscar, 300));
    abrirHoja({
      titulo: `Agregar técnico a «${especialidad.nombre}»`, alta: true,
      contenido: h('div', { class: 'inc-formulario-hoja' }, h('div', { class: 'inc-campo inc-campo--ancho' }, buscador), resultados, cuenta,
        nota('Quien no era técnico queda cubriendo todas las tiendas (se ajusta en Técnicos). Si su rol no puede atender, dale el permiso en «Roles y permisos».')),
      acciones: [{ texto: 'Agregar', textoOcupado: 'Guardando…', alHacerClic: async () => {
        if (!marcadas.size) throw errorDeCampos({ usuarioId: 'Elige al menos a una persona.' });
        await api.agregarAEspecialidad(especialidad.id, [...marcadas]);
        aviso('success', 'Especialidad actualizada', cuantos(marcadas.size, 'persona', 'personas'));
        await cambio(especialidad.id);
      } }]
    });
    buscar();
  }

  async function quitar(t) {
    const { especialidad, tecnicos } = detalle;
    const queda = tecnicos.filter(x => x.activo && x.usuarioId !== t.usuarioId).length;
    const mensaje = `${t.nombre} dejará de atender «${especialidad.nombre}» como especialidad; sigue siendo técnico.${queda ? '' : ' La especialidad se queda sin técnicos: se avisará a todos.'}`;
    if (!(await confirmar({ titulo: 'Quitar de la especialidad', mensaje, aceptar: 'Quitar', peligro: true }))) return;
    try { await api.quitarDeEspecialidad(especialidad.id, t.usuarioId); aviso('success', 'Especialidad actualizada', t.nombre); } catch (error) { avisarError(error, 'No se pudo quitar'); }
    try { await cambio(especialidad.id); } catch (error) { avisarError(error, 'No se pudo actualizar la pantalla'); }
  }

  async function encender(activo) {
    const { especialidad } = detalle;
    try { await api.actualizarEnCatalogo('especialidades', especialidad.id, { activo }); aviso('success', activo ? 'Encendida' : 'Apagada', especialidad.nombre); await cambio(especialidad.id); } catch (error) { avisarError(error); }
  }

  function panel() {
    if (!detalle) return h('section', { class: 'inc-equipos-panel' }, h('p', { class: 'inc-tenue', text: 'Crea una especialidad para empezar.' }));
    const { especialidad, categorias, tecnicos } = detalle;
    const item = items.find(i => i.id === especialidad.id);
    const activos = tecnicos.filter(t => t.activo).length;
    return h('section', { class: 'inc-equipos-panel', 'aria-label': `Especialidad ${especialidad.nombre}` },
      h('div', { class: 'inc-equipos-titulo' }, h('h3', { text: especialidad.nombre }), h('span', { class: `inc-chip ${especialidad.activo ? 'inc-chip--ok' : 'inc-chip--neutro'}`, text: especialidad.activo ? 'Activa' : 'Apagada' }),
        h('span', { class: 'inc-equipos-botones' }, botonEditar(() => alEditar(item, () => cambio(especialidad.id))), botonEditar(() => encender(!especialidad.activo), especialidad.activo ? 'Apagar' : 'Encender'))),
      h('div', { class: 'inc-equipos-seccion' }, h('h4', { text: 'Categorías que le llegan' })),
      categorias.length ? h('div', { class: 'inc-fichas' }, categorias.map(c => h('span', { class: `inc-chip ${c.activo ? 'inc-chip--gestion' : 'inc-chip--neutro'}`, text: c.activo ? c.nombre : `${c.nombre} (apagada)` })))
        : h('p', { class: 'inc-tenue', text: 'Ninguna todavía: se elige en Categorías.' }),
      h('div', { class: 'inc-equipos-seccion' }, h('h4', { text: `Técnicos · ${tecnicos.length}` }), botonPrincipal('Agregar técnico', hojaAgregar)),
      activos ? null : h('div', { class: 'inc-banner inc-banner--atencion' }, h('span', { text: 'Sin técnicos activos: de sus incidencias se avisa a todos los técnicos de la tienda.' })),
      tablaConfig({
        columnas: ['Nombre', 'Correo', 'Tiendas', ''],
        filas: tecnicos.map(t => ({ celdas: [h('span', null, h('strong', { class: t.activo ? '' : 'inc-apagado', text: t.nombre }), t.sinPermiso ? h('span', { class: 'inc-chip inc-chip--alerta', title: 'Su rol no puede atender', text: 'Sin permiso' }) : null),
          t.email, t.todasLasTiendas ? 'Todas' : (t.tiendas || 'Ninguna'),
          h('button', { class: 'inc-boton-icono', type: 'button', title: 'Quitar de la especialidad', 'aria-label': `Quitar a ${t.nombre}`, onclick: () => quitar(t) }, '×')] })),
        vacio: 'Todavía no la atiende nadie en particular.'
      }),
      h('p', { class: 'inc-tenue', text: 'Quitar solo le quita esta especialidad; la persona sigue siendo técnico.' }));
  }

  function dibujar() {
    montarSinSaltar(cont,
      encabezadoPestana('Especialidades', 'Lo que sabe atender cada técnico.', botonPrincipal('Nueva especialidad', () => alEditar(null, () => cambio(null)))),
      h('div', { class: 'inc-equipos' }, h('aside', { class: 'inc-equipos-lateral' }, lista()), panel()));
  }
  await recargar();
}
