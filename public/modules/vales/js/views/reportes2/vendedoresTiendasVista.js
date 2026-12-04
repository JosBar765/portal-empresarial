// HTML del reporte 6 «Vendedores y Tiendas» a partir del resultado ya filtrado (sin DOM ni estado).
import { escapeHtml } from '../../utils/formato.js';
import { TEXTOS_VENDEDORES as T } from './textosGerencia.js';
import { RAYA, textoPorcentaje, nivelCumplimiento, razon, nombreSemana } from './gerenciaFormato.js';
import { htmlAvisoCorte, htmlMostrando, htmlTarjetas, htmlSeccionGrafica, htmlSeries, htmlNotas, htmlSinVales } from './gerenciaPiezas.js';
import { htmlTablaJerarquica } from './tablaJerarquica.js';

const SERIES = [
  { clave: 'creados', color: 'base' }, { clave: 'urgentes', color: 'ambar' }, { clave: 'modificaciones', color: 'celeste' }
].map(s => ({ ...s, rotulo: T.series[s.clave] }));

function tarjetas(t) {
  const sobre = (pct, texto, sinDato) => (pct === null ? sinDato : texto(textoPorcentaje(pct), t.recibidos));
  return htmlTarjetas([
    { rotulo: T.creados, valor: t.creados, detalle: T.baseCreados(t.recibidos) },
    { rotulo: T.aTiempo, valor: t.aTiempo, tono: 'verde', detalle: sobre(t.cumplimiento, T.deRecibidos, T.sinRecibidos) },
    { rotulo: T.atrasoSinRecibir, valor: `${t.atrasados} / ${t.noRecibidos}`, tono: 'rojo', detalle: sobre(t.porcentajeAtrasados, T.deRecibidosConAtraso, T.sinRecibidos) },
    { rotulo: T.urgentes, valor: t.urgentes, tono: 'ambar', detalle: sobre(t.porcentajeUrgentes, T.deCreados, T.sinCreados) },
    { rotulo: T.modificaciones, valor: t.modificaciones, tono: 'azul', detalle: sobre(t.porcentajeModificaciones, T.deCreados, T.sinCreados) }
  ], 'cinco');
}

// A tiempo y con atraso van sobre los recibidos; sin recibir es un conteo (su barra, sobre los creados).
function recepcion(r, totales) {
  const recibidos = r.aTiempo + r.atrasados;
  const fila = (clave, fondo, maximo, ancho, angosto) => `<li class="rger-meta-fila" tabindex="0" data-tip="${escapeHtml(`${T.recepcion[clave]}\n${ancho}`)}" aria-label="${escapeHtml(`${T.recepcion[clave]}. ${ancho}`)}">
      <span class="rger-meta-nombre">${escapeHtml(T.recepcion[clave])}</span>
      <span class="rger-meta-pista" aria-hidden="true"><span class="rger-meta-barra ${fondo}" style="--razon:${razon(r[clave], maximo)}"></span></span>
      <strong class="rger-meta-valor"><span class="rger-solo-ancho">${escapeHtml(ancho)}</span><span class="rger-solo-angosto">${escapeHtml(angosto)}</span></strong>
    </li>`;
  const conPorcentaje = (clave, fondo, pct) => fila(clave, fondo, recibidos, `${r[clave]} · ${textoPorcentaje(pct)}`, textoPorcentaje(pct));
  return `<p class="rger-sub">${escapeHtml(T.recepcionSub(recibidos))}</p>
    <ul class="rger-metas rger-metas--recepcion">
      ${conPorcentaje('aTiempo', 'rger-fondo--verde', totales.cumplimiento)}
      ${conPorcentaje('atrasados', 'rger-color--coral', totales.porcentajeAtrasados)}
      ${fila('noRecibidos', 'rger-fondo--ambar', r.total, T.vales(r.noRecibidos), String(r.noRecibidos))}
    </ul>`;
}

export const gruposDe = (data) => data.tiendas.map(t => ({ ...t, hijos: t.asesores }));

function tabla(data, grupos) {
  const { meta } = data.totales;
  const siHay = (campo, color) => (f) => (f[campo] > 0 ? `rger-tono--${color}` : '');
  const tono = (f) => { const n = nivelCumplimiento(f.cumplimiento, meta); return n ? `rger-tono--${n}` : 'rger-nulo'; };
  const numero = (campo, clase) => (f) => ({ texto: f[campo] ?? RAYA, clase: clase?.(f) || '' });
  const enVerde = siHay('aTiempo', 'verde');
  const enRojo = siHay('atrasados', 'rojo');
  const enAmbar = siHay('noRecibidos', 'ambar');
  const C = T.columnas;
  const columnas = [
    { titulo: C.creados, celda: numero('creados') },
    { titulo: C.aTiempo, celda: numero('aTiempo', enVerde) },
    { titulo: C.atrasados, celda: numero('atrasados', enRojo) },
    { titulo: C.noRecibidos, celda: numero('noRecibidos', enAmbar) },
    { titulo: C.cumplimiento, celda: (f) => ({ texto: textoPorcentaje(f.cumplimiento), clase: tono(f) }) },
    { titulo: C.urgentes, celda: numero('urgentes') },
    { titulo: C.modificaciones, celda: numero('modificaciones') }
  ];
  const dato = (rotulo, texto, clase = '') => ({ rotulo, texto, clase });
  const tarjeta = {
    marca: (f) => ({ texto: textoPorcentaje(f.cumplimiento), clase: tono(f) }),
    datos: (f) => [
      dato(C.creados, f.creados),
      dato(T.datos.aTiempo, f.aTiempo, enVerde(f)),
      dato(T.datos.atrasados, f.atrasados, enRojo(f)),
      dato(C.noRecibidos, f.noRecibidos, enAmbar(f)),
      dato(C.urgentes, f.urgentes),
      dato(C.modificaciones, f.modificaciones)
    ],
    resumen: T.resumenPersona
  };
  return htmlTablaJerarquica({
    grupos, total: data.totales, columnas, tarjeta,
    textos: { titulo: T.tablaTitulo, sub: T.tablaSub, buscar: T.buscar, sinCoincidencias: T.sinCoincidencias, columnaNombre: T.columnaNombre }
  });
}

export function htmlVendedoresTiendas(data, periodo) {
  const grupos = gruposDe(data);
  const t = data.totales;
  const mostrando = htmlMostrando(data.resumenFiltros, data.periodo);
  if (!grupos.length) return `<div class="rger">${mostrando}${htmlSinVales(periodo)}</div>`;
  const { nivel = 'grupo', sujeto, items } = data.grafica;
  const barras = nivel === 'semana' ? items.map(g => ({ ...g, nombre: nombreSemana(g.id) })) : items;
  return `<div class="rger">
    ${htmlAvisoCorte(data.periodo)}
    ${mostrando}
    ${tarjetas(t)}
    <div class="rger-par-graficas">
      ${htmlSeccionGrafica(T.volumenTitulos[nivel](sujeto), 'vend-volumen', `<p class="rger-sub">${escapeHtml(T.volumenSub)}</p>${htmlSeries(barras, SERIES)}`)}
      ${htmlSeccionGrafica(T.recepcionTitulo, 'vend-recepcion', recepcion(data.grafica.recepcion, t))}
    </div>
    ${tabla(data, grupos)}
    ${htmlNotas(T.notas(t.meta))}
  </div>`;
}
