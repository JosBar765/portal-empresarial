// public/modules/incidencias/js/views/config/verificadores.js
// Verificadores: quién aprueba que una incidencia quedó resuelta, por tienda o por país entero.
import { h, montar } from '../../utils/dom.js';
import * as api from '../../api/configApi.js';
import { abrirHoja, confirmar } from '../../components/modal.js';
import { recordarEquipo } from './equipos.js';
import { campoSelect, nota } from '../../components/campos.js';
import { nombreDeGrupo, nombreDeTienda } from '../../utils/tiendas.js';
import { aviso, avisarError, tablaConfig, botonPrincipal, encabezadoPestana, selectorPersonas } from './comun.js';

export async function mostrarVerificadores(cont, { alCambiar } = {}) {
  let datos = await api.verificadores();

  function formulario(tienda = null) {
    const persona = selectorPersonas({ buscar: api.candidatosVerificador, etiqueta: 'Persona' });
    const opciones = [...datos.paises.map(p => ({ valor: `p${p.id}`, texto: `Todo ${p.nombre}`, grupo: 'A nivel país' })), ...datos.tiendas.map(t => ({ valor: `t${t.id}`, texto: `${t.codigo} · ${nombreDeTienda(t, datos.tiendas)}`, grupo: `${t.pais} · ${nombreDeGrupo(t.departamento)}` }))];
    const donde = campoSelect({ etiqueta: 'Qué verifica', nombre: 'tiendaId', opciones, vacio: 'Elige una tienda o un país', valor: tienda ? `t${tienda.id}` : '' });
    abrirHoja({
      titulo: 'Agregar verificador', contenido: h('div', { class: 'inc-formulario-hoja' }, persona.el, donde.el, nota('Quien trabajó una incidencia nunca la verifica. Si una tienda no tiene verificador, vale el del país.')),
      acciones: [{ texto: 'Agregar verificador', textoOcupado: 'Guardando…', alHacerClic: async () => {
        const p = persona.elegida();
        const v = donde.valor();
        const cuerpo = { usuarioId: p ? p.id : undefined };
        if (v.startsWith('t')) cuerpo.tiendaId = Number(v.slice(1)); else if (v.startsWith('p')) cuerpo.paisId = Number(v.slice(1));
        datos = await api.agregarVerificador(cuerpo);
        aviso('success', 'Verificador agregado', p ? p.nombre : '');
        if (alCambiar) alCambiar();
        dibujar();
      } }]
    });
  }

  async function quitar(v, donde) {
    if (!(await confirmar({ titulo: 'Quitar verificador', mensaje: `${v.nombre} dejará de verificar ${donde}. Las incidencias que ya revisó no cambian.`, aceptar: 'Quitar', peligro: true }))) return;
    try { datos = await api.quitarVerificador(v.id); aviso('success', 'Verificador quitado', v.nombre); if (alCambiar) alCambiar(); dibujar(); } catch (error) { avisarError(error, 'No se pudo quitar'); }
  }

  const verEquipo = (id) => { recordarEquipo(id); window.location.hash = '#/configuracion/equipos'; };
  const enlace = (texto, alHacerClic, etiqueta) => h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'aria-label': etiqueta, onclick: alHacerClic }, texto);

  const persona = (v) => h('span', null, v.nombre, v.sinPermiso ? h('span', { class: 'inc-chip inc-chip--alerta', title: 'Su rol no puede verificar', text: 'Sin permiso' }) : null);
  const fila = (donde, quien, origen, accion, clase) => ({ clase, celdas: [h('strong', { text: donde }), quien, origen, accion] });
  const manual = (donde, corto, v) => fila(donde, persona(v), h('span', { class: 'inc-chip inc-chip--neutro', text: 'Manual' }), enlace('Quitar', () => quitar(v, corto), `Quitar a ${v.nombre} de ${corto}`));

  // Una fila por persona y lugar; las tiendas sin nadie propio van al final, diciendo quién las cubre.
  function filas() {
    const deTienda = [];
    const sinPropio = [];
    for (const t of datos.tiendas) {
      const donde = `${t.codigo} · ${t.empresa}`;
      for (const u of [...new Set(t.porEquipo.map(x => x.usuarioId))]) {
        const suyos = t.porEquipo.filter(x => x.usuarioId === u);
        deTienda.push(fila(donde, suyos[0].nombre, h('span', { class: 'inc-fichas' }, suyos.map(x => h('span', { class: 'inc-chip inc-chip--gestion', text: `Por equipo · ${x.equipo}` }))),
          enlace('Ver equipo', () => verEquipo(suyos[0].equipoId), `Ver el equipo ${suyos[0].equipo}`)));
      }
      for (const m of t.verificadores) deTienda.push(manual(donde, t.codigo, m));
      if (!t.porEquipo.length && !t.verificadores.length) {
        sinPropio.push(fila(donde, t.efectivo === 'pais' ? h('span', { class: 'inc-tenue', text: 'Los del país' }) : h('span', { class: 'inc-chip inc-chip--alerta', text: 'Nadie' }),
          h('span', { class: 'inc-tenue', text: '—' }), enlace('Agregar', () => formulario(t), `Agregar verificador a ${t.codigo}`), t.efectivo ? '' : 'inc-fila-alerta'));
      }
    }
    const dePais = datos.paises.flatMap(p => p.verificadores.map(m => manual(`País: ${p.nombre}`, `todo ${p.nombre}`, m)));
    return [...deTienda, ...dePais, ...sinPropio];
  }

  function dibujar() {
    montar(cont,
      encabezadoPestana('Verificadores', 'Quién aprueba que una incidencia quedó resuelta. Los de equipo se cambian en la pestaña Equipos; los manuales, aquí.', botonPrincipal('Agregar verificador', () => formulario())),
      datos.sinVerificador > 0 ? h('div', { class: 'inc-banner inc-banner--atencion' }, h('span', { text: `${datos.sinVerificador} tienda${datos.sinVerificador === 1 ? '' : 's'} sin verificador: sus cierres los verá cualquiera con el permiso de verificar.` })) : null,
      tablaConfig({ columnas: ['Tienda o país', 'Verifica', 'De dónde sale', ''], filas: filas(), vacio: 'No hay países encendidos.' }));
  }
  dibujar();
  return {};
}
