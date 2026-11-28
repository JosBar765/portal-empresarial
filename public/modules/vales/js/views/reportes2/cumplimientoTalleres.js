// Reporte 5 «Talleres de Diseño y Cumplimiento»: sus filtros, la consulta y la conexión de la vista.
import { state } from '../../state.js';
import { crearFiltroTalleres } from '/js/menuCascada.js';
import { paramsDeTaller, resolverTallerIds } from '../../utils/filtroTiendas.js';
import { obtenerReporteActividad } from '../../api/valesApi.js';
import { aplicarPeriodoAQuery } from '../../components/barraPeriodoReportes.js';
import { crearSelectorMultiple } from '../../components/selectorMultiple.js';
import { normalizarValorTalleres } from './valorTalleres.js';
import { disenadoresDeLosTalleres } from './disenadoresDeTaller.js';
import { TEXTOS_CUMPLIMIENTO as T } from './textosGerencia.js';
import { htmlEsqueletoGerencia, conectarGraficas, conectarVerMes, campoFiltro, casillaSinVales } from './gerenciaPiezas.js';
import { conectarTablaJerarquica } from './tablaJerarquica.js';
import { htmlCumplimientoTalleres, gruposDe } from './cumplimientoTalleresVista.js';
import { conectarInteracciones } from './gerenciaInteracciones.js';

const RUTA = 'cumplimiento-talleres';
let talleresDelFiltro = [];
let vistaRechazos = 'ingreso';

function construirQuery(periodo) {
  const r = state.reporte2;
  const qs = new URLSearchParams();
  aplicarPeriodoAQuery(qs, periodo);
  Object.entries(paramsDeTaller(r.cumplTallerId, talleresDelFiltro)).forEach(([clave, valor]) => qs.set(clave, valor));
  if (r.cumplDisenadorIds.length) qs.set('disenadorIds', r.cumplDisenadorIds.join(','));
  if (r.cumplSinVales) qs.set('incluirSinVales', '1');
  return qs;
}

function montarFiltros(destino, data, alCambiar) {
  const r = state.reporte2;
  const acotado = data.alcance === 'acotadas';
  talleresDelFiltro = data.filtros.talleres;
  // Lo guardado que ya no existe se descarta.
  r.cumplTallerId = normalizarValorTalleres(r.cumplTallerId, talleresDelFiltro);
  const vigentes = new Set(data.filtros.disenadores.map(d => String(d.id)));
  r.cumplDisenadorIds = r.cumplDisenadorIds.filter(id => vigentes.has(String(id)));

  const fila = document.createElement('div');
  fila.className = 'rger-filtros';
  destino.replaceChildren(fila);
  const zonaTaller = campoFiltro(fila, T.filtroTaller);
  const zonaDisenador = campoFiltro(fila, T.filtroDisenador);

  // Los talleres elegidos acotan los diseñadores que se ofrecen.
  const pintarDisenadores = () => {
    const opciones = disenadoresDeLosTalleres(data.filtros.disenadores, resolverTallerIds(r.cumplTallerId, talleresDelFiltro));
    const visibles = new Set(opciones.map(d => String(d.id)));
    r.cumplDisenadorIds = r.cumplDisenadorIds.filter(id => visibles.has(String(id)));
    crearSelectorMultiple(zonaDisenador, {
      uid: 'rep2-f-cumpl-disenador', vacio: acotado ? T.todosMisDisenadores : T.todosDisenadores, plural: T.unidadDisenador,
      opciones, seleccion: r.cumplDisenadorIds,
      alAplicar: (ids) => { r.cumplDisenadorIds = ids; alCambiar(); }
    });
  };
  zonaTaller.appendChild(crearFiltroTalleres({
    talleres: talleresDelFiltro,
    etiquetaVacio: acotado ? T.todosMisTalleres : T.todosTalleres,
    ariaLabel: T.filtroTaller,
    multiple: true,
    valorActual: r.cumplTallerId || '',
    onSeleccionar: (valor) => { r.cumplTallerId = valor === '' || valor == null ? '' : String(valor); pintarDisenadores(); alCambiar(); }
  }).elemento);
  pintarDisenadores();

  fila.appendChild(casillaSinVales('rep2-f-cumpl-sinvales', r.cumplSinVales, (marcada) => { r.cumplSinVales = marcada; alCambiar(); }));
}

// Cambiar de comparación solo muestra el otro panel: no repinta ni consulta.
function conectarVistaRechazos(raiz) {
  const mostrar = (vista) => {
    vistaRechazos = vista;
    raiz.querySelectorAll('[data-panel-rechazos]').forEach(p => { p.hidden = p.dataset.panelRechazos !== vista; });
    raiz.querySelectorAll('[data-vista-rechazos]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vistaRechazos === vista)));
    const lista = raiz.querySelector('.rger-vistas-lista');
    if (lista) lista.value = vista;
  };
  raiz.querySelectorAll('[data-vista-rechazos]').forEach(b => b.addEventListener('click', () => mostrar(b.dataset.vistaRechazos)));
  raiz.querySelector('.rger-vistas-lista')?.addEventListener('change', (e) => mostrar(e.target.value));
}

function render(cont, periodo, data, { verMes, alCambiar, remontarFiltros }) {
  cont.innerHTML = htmlCumplimientoTalleres(data, periodo, { vista: vistaRechazos });
  const raiz = cont.querySelector('.rger'); // `cont` es temporal: lo que escuche después va en la raíz
  conectarGraficas(cont);
  conectarVistaRechazos(raiz);
  // El período no se toca; el resultado queda viejo hasta «Generar».
  conectarInteracciones(raiz, {
    limpiar: () => {
      Object.assign(state.reporte2, { cumplTallerId: '', cumplDisenadorIds: [], cumplSinVales: false });
      remontarFiltros();
      alCambiar();
    }
  });
  conectarTablaJerarquica(cont, gruposDe(data));
  conectarVerMes(cont, periodo, verMes);
}

export const reporteCumplimientoTalleres = {
  ruta: RUTA,
  montarFiltros,
  consulta: (periodo) => construirQuery(periodo).toString(),
  generar: (periodo) => obtenerReporteActividad(RUTA, construirQuery(periodo)),
  render,
  esqueleto: htmlEsqueletoGerencia
};
