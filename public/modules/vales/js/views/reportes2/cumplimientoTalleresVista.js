// HTML del reporte 5 «Talleres de Diseño y Cumplimiento» a partir de la respuesta del servidor (sin DOM ni estado).
import { escapeHtml } from '../../utils/formato.js';
import { TEXTOS_CUMPLIMIENTO as T } from './textosGerencia.js';
import { RAYA, textoPorcentaje, textoDias, textoDiferencia, nivelCumplimiento, razon } from './gerenciaFormato.js';
import {
  htmlAvisoCorte, htmlTarjetas, htmlSeccionGrafica, htmlApiladas, htmlBarrasMeta, htmlPares, htmlNotas, htmlSinVales
} from './gerenciaPiezas.js';
import { htmlTablaJerarquica } from './tablaJerarquica.js';

const SEGMENTOS = [
  { clave: 'aTiempo', color: 'verde' }, { clave: 'atrasados', color: 'coral' },
  { clave: 'pendientesEnTiempo', color: 'ambar' }, { clave: 'pendientesAtrasados', color: 'granate' }
].map(s => ({ ...s, rotulo: T.segmentos[s.clave] }));

// Cómo se leen las dos cifras de cada vista de rechazos en `grafica`.
const CAMPOS_VISTA = { ingreso: ['recibidos', 'rechazosIngreso'], propuesta: ['conPropuesta', 'propuestasRechazadas'] };

function tarjetas(t) {
  return htmlTarjetas([
    { rotulo: T.asignados, valor: t.asignados, detalle: T.valesUnicos(t.valesUnicos) },
    { rotulo: T.entregados, valor: t.entregados, detalle: t.efectividad === null ? T.sinAsignados : T.efectividad(textoPorcentaje(t.efectividad)) },
    { rotulo: T.pendientes, valor: t.pendientes, detalle: T.pendientesAtrasadosDetalle(t.pendientesAtrasados), tonoDetalle: t.pendientesAtrasados ? 'rojo' : '' },
    { rotulo: T.aTiempo, valor: t.aTiempo, tono: 'verde', detalle: T.deEntregados(t.entregados) },
    { rotulo: T.atrasados, valor: t.atrasados, tono: 'rojo', detalle: t.porcentajeAtrasados === null ? T.sinEntregados : T.porcentajeDeEntregados(textoPorcentaje(t.porcentajeAtrasados)) },
    { rotulo: T.cumplimiento, valor: textoPorcentaje(t.cumplimiento), tono: nivelCumplimiento(t.cumplimiento, t.meta), detalle: T.meta(t.meta, textoDiferencia(t.diferenciaMeta)) },
    { rotulo: T.promedio, valor: textoDias(t.promedioAtraso), detalle: T.promedioDetalle },
    { rotulo: T.rechazos, valor: `${t.rechazosIngreso} / ${t.propuestasRechazadas}`, detalle: T.rechazosDetalle(textoPorcentaje(t.porcentajeRechazosIngreso), textoPorcentaje(t.porcentajePropuestasRechazadas)) }
  ]);
}

function graficaRechazos(grafica, vista) {
  const opciones = Object.entries(T.vistas);
  const botones = opciones.map(([clave, v]) => `<button type="button" data-vista-rechazos="${clave}" aria-pressed="${clave === vista}">${escapeHtml(v.boton)}</button>`).join('');
  const lista = opciones.map(([clave, v]) => `<option value="${clave}"${clave === vista ? ' selected' : ''}>${escapeHtml(v.boton)}</option>`).join('');
  const paneles = opciones.map(([clave, v]) => {
    const [base, rechazo] = CAMPOS_VISTA[clave];
    return `<div data-panel-rechazos="${clave}"${clave === vista ? '' : ' hidden'}>${htmlPares(grafica.filter(g => g[base] !== null).map(g => ({ nombre: g.nombre, base: g[base], rechazo: g[rechazo] })), v)}</div>`;
  }).join('');
  return `<div class="rger-rechazos-cab">
      <p class="rger-sub">${escapeHtml(T.rechazosSub)}</p>
      <div class="rger-vistas" role="group" aria-label="${escapeHtml(T.rechazosVista)}">${botones}</div>
      <select class="rger-vistas-lista" aria-label="${escapeHtml(T.rechazosVista)}">${lista}</select>
    </div>${paneles}`;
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
  if (!grupos.length) return `<div class="rger">${htmlSinVales(periodo)}</div>`;
  const t = data.totales;
  // «Sin asignar» no puede entregar: no entra en la gráfica de cumplimiento.
  const conEntregas = data.grafica.filter(g => g.id !== 0).map(g => ({ nombre: g.nombre, valor: g.cumplimiento }));
  return `<div class="rger">
    ${htmlAvisoCorte(data.periodo, T.resumen(t.asignados, t.valesUnicos))}
    ${tarjetas(t)}
    <div class="rger-par-graficas">
      ${htmlSeccionGrafica(T.estadoTitulo, 'cumpl-estado', `<p class="rger-sub">${escapeHtml(T.estadoSub)}</p>${htmlApiladas(data.grafica, SEGMENTOS, T.total)}`)}
      ${htmlSeccionGrafica(T.cumplimientoTitulo, 'cumpl-meta', `<p class="rger-sub">${escapeHtml(T.cumplimientoSub(t.meta))}</p>${htmlBarrasMeta(conEntregas, t.meta, T.lineaMeta(t.meta))}`)}
    </div>
    ${htmlSeccionGrafica(T.rechazosTitulo, 'cumpl-rechazos', graficaRechazos(data.grafica, vista))}
    ${tabla(data, grupos)}
    ${htmlNotas(T.notas)}
  </div>`;
}
