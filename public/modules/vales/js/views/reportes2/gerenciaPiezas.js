// Piezas visuales que comparten los reportes 5 y 6: filtros, aviso de corte, tarjetas, gráficas, notas, vacío y esqueleto.
import { escapeHtml } from '../../utils/formato.js';
import { htmlCabeceraPlegable, htmlCuerpoPlegable, clasePlegada, conectarPlegable } from './graficaPlegable.js';
import { TEXTOS_GERENCIA as T } from './textosGerencia.js';
import { textoPorcentaje, nivelCumplimiento, razon } from './gerenciaFormato.js';

// Rótulo sobre un selector; devuelve la zona donde se monta.
export function campoFiltro(destino, rotulo) {
  const caja = document.createElement('div');
  caja.className = 'rger-filtro';
  caja.innerHTML = `<span class="rep-filtro-rotulo">${escapeHtml(rotulo)}</span>`;
  const zona = document.createElement('div');
  caja.appendChild(zona);
  destino.appendChild(caja);
  return zona;
}

export function casillaSinVales(id, marcada, alCambiar) {
  const casilla = document.createElement('label');
  casilla.className = 'rger-casilla';
  casilla.innerHTML = `<input type="checkbox" id="${id}"${marcada ? ' checked' : ''}><span>${escapeHtml(T.mostrarSinVales)}</span>`;
  casilla.querySelector('input').addEventListener('change', (e) => alCambiar(e.target.checked));
  return casilla;
}

export function htmlAvisoCorte(periodo, resumen) {
  const [titulo, detalle] = periodo.cerrado
    ? [`${periodo.etiquetaCorte} · ${T.corteCerrado}`, T.corteCerradoDetalle]
    : [T.corteEnCurso, T.corteEnCursoDetalle];
  return `<div class="rger-aviso">
    <p class="rger-aviso-corte">${escapeHtml(titulo)}<span class="rger-aviso-detalle">: ${escapeHtml(detalle)}.</span></p>
    <p class="rger-aviso-resumen">${escapeHtml(resumen)}</p>
  </div>`;
}

// `tarjetas`: [{ rotulo, valor, detalle, tono?, tonoDetalle? }]; tono = verde | ambar | rojo | azul.
export const htmlTarjetas = (tarjetas, variante = '') => `<div class="rger-tarjetas${variante ? ` rger-tarjetas--${variante}` : ''}">${tarjetas.map(t => `
  <div class="rger-tarjeta">
    <span class="rger-tarjeta-rotulo">${escapeHtml(t.rotulo)}</span>
    <span class="rger-tarjeta-valor${t.tono ? ` rger-tono--${t.tono}` : ''}">${escapeHtml(t.valor)}</span>
    <span class="rger-tarjeta-detalle${t.tonoDetalle ? ` rger-tono--${t.tonoDetalle}` : ''}">${escapeHtml(t.detalle)}</span>
  </div>`).join('')}</div>`;

export const htmlSeccionGrafica = (titulo, clave, cuerpo) => `<section class="rep2-gt rger-grafica${clasePlegada(clave)}" id="rep2-grafica-${clave}" data-clave="${clave}" aria-label="${escapeHtml(titulo)}">
    ${htmlCabeceraPlegable(titulo, clave)}
    ${htmlCuerpoPlegable(clave, cuerpo)}
  </section>`;

export const conectarGraficas = (raiz) => raiz.querySelectorAll('.rger-grafica').forEach(s => conectarPlegable(s, s.dataset.clave));

export const htmlLeyenda = (items) => `<div class="rger-leyenda">${items.map(i => `<span><i class="rger-punto rger-color--${i.color}"></i>${escapeHtml(i.rotulo)}</span>`).join('')}</div>`;

// Columnas apiladas (en celular, barras horizontales). `grupos`: [{ nombre, total, ... }]; `segmentos`: [{ clave, color, rotulo }].
export function htmlApiladas(grupos, segmentos, textoTotal) {
  const maximo = Math.max(0, ...grupos.map(g => g.total));
  const columna = (g) => {
    const detalle = `${g.nombre}: ${segmentos.map(s => `${s.rotulo} ${g[s.clave]}`).join(', ')}`;
    // La cifra solo va dentro del tramo si cabe.
    const tramos = segmentos.filter(s => g[s.clave] > 0).map(s => `<span class="rger-tramo rger-color--${s.color}" style="flex:${g[s.clave]}">${g[s.clave] / maximo >= 0.1 ? g[s.clave] : ''}</span>`).join('');
    return `<li class="rger-col" title="${escapeHtml(detalle)}" aria-label="${escapeHtml(detalle)}">
      <span class="rger-col-total"><span class="rger-solo-ancho">${escapeHtml(textoTotal(g.total))}</span><span class="rger-solo-angosto">${g.total}</span></span>
      <span class="rger-pista"><span class="rger-pila" style="--razon:${razon(g.total, maximo)}">${tramos}</span></span>
      <span class="rger-col-nombre">${escapeHtml(g.nombre)}</span>
    </li>`;
  };
  return `<ul class="rger-columnas">${grupos.map(columna).join('')}</ul>${htmlLeyenda(segmentos)}`;
}

// Barras de porcentaje con la línea de meta. `items`: [{ nombre, valor }] (valor null = raya, sin barra).
export function htmlBarrasMeta(items, meta, textoMeta) {
  const fila = (i) => {
    const nivel = nivelCumplimiento(i.valor, meta);
    return `<li class="rger-meta-fila">
      <span class="rger-meta-nombre">${escapeHtml(i.nombre)}</span>
      <span class="rger-meta-pista" aria-hidden="true"><span class="rger-meta-barra${nivel ? ` rger-fondo--${nivel}` : ''}" style="--razon:${razon(i.valor, 100)}"></span><span class="rger-meta-linea" style="--meta:${razon(meta, 100)}"></span></span>
      <strong class="rger-meta-valor">${escapeHtml(textoPorcentaje(i.valor))}</strong>
    </li>`;
  };
  return `<ul class="rger-metas">${items.map(fila).join('')}</ul><p class="rger-leyenda"><span><i class="rger-punto rger-color--meta"></i>${escapeHtml(textoMeta)}</span></p>`;
}

// Dos barras por grupo en una misma escala. `grupos`: [{ nombre, base, rechazo }]; `rotulos`: { base, rechazo, corto }.
export function htmlPares(grupos, rotulos) {
  const maximo = Math.max(0, ...grupos.flatMap(g => [g.base, g.rechazo]));
  const barra = (valor, color, rotuloCorto) => `<span class="rger-par-barra">
      <span class="rger-par-rotulo">${escapeHtml(rotuloCorto)}</span>
      <span class="rger-pista" aria-hidden="true"><span class="rger-pila rger-color--${color}" style="--razon:${razon(valor, maximo)}"></span></span>
      <strong class="rger-par-valor">${valor}</strong>
    </span>`;
  const grupo = (g) => {
    const detalle = `${g.nombre}: ${rotulos.base} ${g.base}, ${rotulos.rechazo} ${g.rechazo}`;
    return `<li class="rger-par" title="${escapeHtml(detalle)}" aria-label="${escapeHtml(detalle)}">
      <span class="rger-par-barras">${barra(g.base, 'base', g.nombre)}${barra(g.rechazo, 'ambar', rotulos.corto)}</span>
      <span class="rger-par-nombre">${escapeHtml(g.nombre)}</span>
    </li>`;
  };
  return `<ul class="rger-pares">${grupos.map(grupo).join('')}</ul>${htmlLeyenda([{ color: 'base', rotulo: rotulos.base }, { color: 'ambar', rotulo: rotulos.rechazo }])}`;
}

// Una barra por serie en cada grupo; en celular el nombre del grupo va junto a la primera. `series`: [{ clave, color, rotulo }].
export function htmlSeries(grupos, series) {
  const maximo = Math.max(0, ...grupos.flatMap(g => series.map(s => g[s.clave])));
  const barra = (g, s, i) => `<span class="rger-par-barra">
      <span class="rger-par-rotulo">${i === 0 ? escapeHtml(g.nombre) : ''}</span>
      <span class="rger-pista" aria-hidden="true"><span class="rger-pila rger-color--${s.color}" style="--razon:${razon(g[s.clave], maximo)}"></span></span>
      <strong class="rger-par-valor">${g[s.clave]}</strong>
    </span>`;
  const grupo = (g) => {
    const detalle = `${g.nombre}: ${series.map(s => `${s.rotulo} ${g[s.clave]}`).join(', ')}`;
    return `<li class="rger-par" title="${escapeHtml(detalle)}" aria-label="${escapeHtml(detalle)}">
      <span class="rger-par-barras">${series.map((s, i) => barra(g, s, i)).join('')}</span>
      <span class="rger-par-nombre">${escapeHtml(g.nombre)}</span>
    </li>`;
  };
  return `<ul class="rger-pares rger-pares--series">${grupos.map(grupo).join('')}</ul>${htmlLeyenda(series)}`;
}

export const htmlNotas = (notas) => `<details class="rend-notas">
    <summary>${escapeHtml(T.notasTitulo)}</summary>
    <ul>${notas.map(n => `<li>${n}</li>`).join('')}</ul>
  </details>`;

export function htmlSinVales(periodo) {
  return `<div class="rep-estado rep-estado--tarjeta">
    <span class="rep-estado-icono"><ion-icon name="document-text-outline" aria-hidden="true"></ion-icon></span>
    <h4>${escapeHtml(T.vacioTitulo)}</h4>
    <p>${escapeHtml(T.vacioTexto)}</p>
    ${periodo.tipo !== 'mes' ? `<button type="button" class="btn btn--ghost btn--sm" id="rep2-ver-mes">${escapeHtml(T.verMes)}</button>` : ''}
  </div>`;
}

export function conectarVerMes(raiz, periodo, verMes) {
  raiz.querySelector('#rep2-ver-mes')?.addEventListener('click', () => verMes({ tipo: 'mes', fecha: periodo.tipo === 'rango' ? periodo.hasta : periodo.fecha }));
}

export function htmlEsqueletoGerencia(tarjetas = 8) {
  const bloques = (n, clase) => `<span class="rger-esq-bloque ${clase}"></span>`.repeat(n);
  return `<div class="rger rger-esq" role="status">
    <p>${escapeHtml(T.cargando)}</p>
    <div class="rger-tarjetas">${bloques(tarjetas, 'rger-esq-bloque--tarjeta')}</div>
    ${bloques(1, 'rger-esq-bloque--grafica')}
    ${bloques(4, 'rger-esq-bloque--fila')}
  </div>`;
}
