// HTML del reporte 5 «Talleres de Diseño y Cumplimiento» a partir del resultado ya filtrado (sin DOM ni estado).
import { escapeHtml } from '../../utils/formato.js';
import { TEXTOS_CUMPLIMIENTO as T } from './textosGerencia.js';
import { RAYA, textoPorcentaje, textoDias, textoDiferencia, nivelCumplimiento, razon, nombreSemana, textoTasa, tipCumplimiento } from './gerenciaFormato.js';
import {
  htmlAvisoCorte, htmlMostrando, htmlTarjetas, htmlSeccionGrafica, htmlApiladas, htmlBarrasMeta, htmlPares, htmlNotas, htmlSinVales
} from './gerenciaPiezas.js';
import { htmlTablaJerarquica } from './tablaJerarquica.js';

const SEGMENTOS = [
  { clave: 'aTiempo', color: 'verde' }, { clave: 'atrasados', color: 'coral' },
  { clave: 'pendientesEnTiempo', color: 'ambar' }, { clave: 'pendientesAtrasados', color: 'granate' }
].map(s => ({ ...s, rotulo: T.segmentos[s.clave] }));

// Cifras, porcentaje de los totales y colores de cada vista de rechazos.
const CAMPOS_VISTA = {
  ingreso: { campos: ['recibidos', 'rechazosIngreso'], porcentaje: 'porcentajeRechazosIngreso', colores: { base: 'base', rechazo: 'ambar' } },
  propuesta: { campos: ['conPropuesta', 'propuestasRechazadas'], porcentaje: 'porcentajePropuestasRechazadas', colores: { base: 'verde', rechazo: 'rojo' } }
};

// `conDisenador`: con ese filtro, el ingreso sigue siendo del taller y la tarjeta lo dice.
function tarjetas(t, conDisenador) {
  return htmlTarjetas([
    { rotulo: T.asignados, valor: t.asignados, detalle: T.valesUnicos(t.valesUnicos) },
    { rotulo: T.entregados, valor: t.entregados, detalle: t.efectividad === null ? T.sinAsignados : T.efectividad(textoPorcentaje(t.efectividad)) },
    { rotulo: T.pendientes, valor: t.pendientes, detalle: T.pendientesAtrasadosDetalle(t.pendientesAtrasados), tonoDetalle: t.pendientesAtrasados ? 'rojo' : '' },
    { rotulo: T.aTiempo, valor: t.aTiempo, tono: 'verde', detalle: T.deEntregados(t.entregados) },
    { rotulo: T.atrasados, valor: t.atrasados, tono: 'rojo', detalle: t.porcentajeAtrasados === null ? T.sinEntregados : T.porcentajeDeEntregados(textoPorcentaje(t.porcentajeAtrasados)) },
    { rotulo: T.cumplimiento, valor: textoPorcentaje(t.cumplimiento), tono: nivelCumplimiento(t.cumplimiento, t.meta), detalle: T.meta(t.meta, textoDiferencia(t.diferenciaMeta)) },
    { rotulo: T.promedio, valor: textoDias(t.promedioAtraso), detalle: T.promedioDetalle },
    { rotulo: T.rechazos, valor: `${t.rechazosIngreso} / ${t.propuestasRechazadas}`, detalle: [T.rechazosDetalle(textoPorcentaje(t.porcentajeRechazosIngreso), textoPorcentaje(t.porcentajePropuestasRechazadas)), ...(conDisenador ? [T.ingresoDeTaller] : [])].join(' · ') }
  ]);
}

// La comparación de rechazos al ingreso está oculta por decisión del dueño; para mostrarla, agregar 'ingreso' aquí.
const VISTAS_VISIBLES = ['propuesta'];

// `barras`: por vista (el ingreso no se puede medir por diseñador y va siempre por taller).
function graficaRechazos(barras, totales, nota, vista) {
  const opciones = Object.entries(T.vistas).filter(([clave]) => VISTAS_VISIBLES.includes(clave));
  const activa = VISTAS_VISIBLES.includes(vista) ? vista : VISTAS_VISIBLES[0];
  const botones = opciones.map(([clave, v]) => `<button type="button" data-vista-rechazos="${clave}" aria-pressed="${clave === activa}">${escapeHtml(v.titulo)}</button>`).join('');
  const lista = opciones.map(([clave, v]) => `<option value="${clave}"${clave === activa ? ' selected' : ''}>${escapeHtml(v.titulo)}</option>`).join('');
  const paneles = opciones.map(([clave, v]) => {
    const { campos: [base, rechazo], porcentaje, colores } = CAMPOS_VISTA[clave];
    // «Sin asignar» no entra: un rechazo siempre tiene quien hizo la propuesta.
    const grupos = barras[clave].filter(g => g[base] !== null && g.id !== 0).map(g => ({ nombre: g.nombre, base: g[base], rechazo: g[rechazo] }));
    const tasa = T.textoTasa(v.tasa, textoPorcentaje(totales[porcentaje]), totales[rechazo], totales[base]);
    return `<div data-panel-rechazos="${clave}"${clave === activa ? '' : ' hidden'}>
      <div class="rger-panel-cab">
        <div><h4>${escapeHtml(v.titulo)}</h4><p class="rger-sub">${escapeHtml(v.sub)}</p></div>
        <p class="rger-tasa rger-tasa--${colores.rechazo}">${escapeHtml(tasa)}</p>
      </div>${clave === 'ingreso' && nota ? `
      <p class="rger-nota">${escapeHtml(nota)}</p>` : ''}
      ${htmlPares(grupos, v, colores, (g) => T.tipTasa(textoTasa(g.rechazo, g.base)))}
    </div>`;
  }).join('');
  // Con una sola comparación no hay nada que elegir.
  const selector = opciones.length < 2 ? '' : `<div class="rger-rechazos-cab">
      <div class="rger-vistas" role="group" aria-label="${escapeHtml(T.rechazosVista)}">${botones}</div>
      <select class="rger-vistas-lista" aria-label="${escapeHtml(T.rechazosVista)}">${lista}</select>
    </div>`;
  return `${selector}${paneles}`;
}

// Los grupos de la tabla: los talleres y, al final, «Sin asignar» (sin personas).
export const gruposDe = (data) => [...data.talleres, ...(data.sinAsignar ? [data.sinAsignar] : [])]
  .map(g => ({ ...g, hijos: g.disenadores || [] }));

function tabla(data, grupos) {
  const { meta } = data.totales;
  const numero = (campo, clase) => (f) => ({ texto: f[campo] ?? RAYA, clase: f[campo] === null ? 'rger-nulo' : (clase?.(f) || '') });
  const rojoSiHay = (campo) => (f) => (f[campo] > 0 ? 'rger-tono--rojo' : '');
  const tono = (f) => { const n = nivelCumplimiento(f.cumplimiento, meta); return n ? `rger-tono--${n}` : 'rger-nulo'; };
  const C = T.columnas;
  const columnas = [
    { titulo: C.asignados, celda: numero('asignados') },
    { titulo: C.entregados, celda: numero('entregados') },
    { titulo: C.pendientes, celda: numero('pendientes') },
    { titulo: C.pendientesAtrasados, celda: numero('pendientesAtrasados', rojoSiHay('pendientesAtrasados')) },
    {
      titulo: C.progreso,
      celda: (f, nivel) => ({
        html: `${nivel === 'total' ? '' : `<span class="rger-progreso rger-progreso--${nivel}" aria-hidden="true"><span style="--razon:${razon(f.efectividad, 100)}"></span></span>`}${escapeHtml(textoPorcentaje(f.efectividad))}`
      })
    },
    { titulo: C.aTiempo, celda: numero('aTiempo', (f) => (f.aTiempo > 0 ? 'rger-tono--verde' : '')) },
    { titulo: C.atrasados, celda: numero('atrasados', rojoSiHay('atrasados')) },
    { titulo: C.promedio, celda: (f) => ({ texto: textoDias(f.promedioAtraso) }) },
    { titulo: C.cumplimiento, celda: (f) => ({ texto: textoPorcentaje(f.cumplimiento), clase: tono(f) }) },
    { titulo: C.rechazosIngreso, celda: numero('rechazosIngreso') },
    { titulo: C.propuestasRechazadas, celda: numero('propuestasRechazadas') }
  ];
  const dato = (rotulo, texto, clase = '') => ({ rotulo, texto, clase });
  const tarjeta = {
    marca: (f) => ({ texto: textoPorcentaje(f.cumplimiento), clase: tono(f) }),
    datos: (f) => [
      dato(C.asignados, f.asignados),
      dato(C.entregados, f.entregados),
      dato(C.pendientes, T.pendientesConAtrasados(f.pendientes, f.pendientesAtrasados)),
      dato(C.aTiempo, f.aTiempo, f.aTiempo > 0 ? 'rger-tono--verde' : ''),
      dato(C.atrasados, f.atrasados, rojoSiHay('atrasados')(f)),
      dato(C.promedio, textoDias(f.promedioAtraso)),
      dato(C.rechazosIngreso, f.rechazosIngreso ?? RAYA),
      dato(C.propuestasRechazadas, f.propuestasRechazadas)
    ],
    resumen: (f) => T.resumenPersona(f, textoDias(f.promedioAtraso))
  };
  return htmlTablaJerarquica({
    grupos, total: data.totales, columnas, tarjeta,
    textos: { titulo: T.tablaTitulo, sub: T.tablaSub, buscar: T.buscar, sinCoincidencias: T.sinCoincidencias, columnaNombre: T.columnaNombre }
  });
}

// `vista`: comparación elegida en «Rechazos por taller» (ingreso | propuesta).
export function htmlCumplimientoTalleres(data, periodo, { vista = 'ingreso' } = {}) {
  const grupos = gruposDe(data);
  const t = data.totales;
  const mostrando = htmlMostrando(data.resumenFiltros, data.periodo, T.resumen(t.asignados, t.valesUnicos));
  if (!grupos.length) return `<div class="rger">${mostrando}${htmlSinVales(periodo)}</div>`;
  const nivel = data.nivel || 'grupo';
  const titulos = T.titulos[nivel](data.sujeto);
  const conSemana = (lista) => (nivel === 'semana' ? lista.map(g => ({ ...g, nombre: nombreSemana(g.id) })) : lista);
  const barras = conSemana(data.grafica);
  const notas = { grupo: '', persona: T.notaIngreso, semana: T.notaIngresoSemana(data.talleres.map(g => g.nombre).join(', ')) };
  // «Sin asignar» no puede entregar: no entra en la gráfica de cumplimiento.
  const conEntregas = barras.filter(g => g.id !== 0).map(g => ({ nombre: g.nombre, valor: g.cumplimiento, detalle: tipCumplimiento(g) }));
  const estadoSub = nivel === 'semana' ? T.estadoSubSemana : T.estadoSub;
  return `<div class="rger">
    ${htmlAvisoCorte(data.periodo)}
    ${mostrando}
    ${tarjetas(t, !!data.disenadorIds?.length)}
    <div class="rger-par-graficas">
      ${htmlSeccionGrafica(titulos.estado, 'cumpl-estado', `<p class="rger-sub">${escapeHtml(estadoSub)}</p>${htmlApiladas(barras, SEGMENTOS, T.total)}`)}
      ${htmlSeccionGrafica(titulos.cumplimiento, 'cumpl-meta', `<p class="rger-sub">${escapeHtml(T.cumplimientoSub(t.meta))}</p>${htmlBarrasMeta(conEntregas, t.meta, T.lineaMeta(t.meta))}`)}
    </div>
    ${htmlSeccionGrafica(titulos.rechazos, 'cumpl-rechazos', graficaRechazos({ ingreso: conSemana(data.ingreso), propuesta: barras }, t, notas[nivel], vista))}
    ${tabla(data, grupos)}
    ${htmlNotas(T.notas)}
  </div>`;
}
