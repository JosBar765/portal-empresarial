// Reporte 6 «Vendedores y Tiendas»: «Generar» trae el período y sus filtros acotan en el navegador.
import { state } from '../../state.js';
import { crearFiltroTiendas } from '/js/menuCascada.js';
import { resolverTiendaIds } from '../../utils/filtroTiendas.js';
import { obtenerReporteActividad, descargarReporteActividadPdf } from '../../api/valesApi.js';
import { aplicarPeriodoAQuery } from '../../components/barraPeriodoReportes.js';
import { crearSelectorMultiple } from '../../components/selectorMultiple.js';
import { normalizarValorTiendas } from './valorTiendas.js';
import { asesoresDeLaTienda } from './asesoresDeTienda.js';
import { TEXTOS_VENDEDORES as T } from './textosGerencia.js';
import { htmlEsqueletoGerencia, conectarGraficas, conectarVerMes, campoFiltro, casillaSinVales } from './gerenciaPiezas.js';
import { conectarTablaJerarquica } from './tablaJerarquica.js';
import { htmlVendedoresTiendas, gruposDe } from './vendedoresTiendasVista.js';
import { conectarInteracciones } from './gerenciaInteracciones.js';
import { filtrarVendedores } from './gerenciaFiltrado.js';

const RUTA = 'vendedores-tiendas';
let tiendasDelFiltro = [];

// La consulta lleva solo el período: cambiar tienda, asesor o la casilla no deja viejo lo generado.
function construirQuery(periodo) {
  const qs = new URLSearchParams();
  aplicarPeriodoAQuery(qs, periodo);
  return qs;
}

// El PDF sale de lo generado (su período) y lleva la selección de ahora: el servidor aplica los mismos filtros que esta pantalla.
function consultaPdf(periodo, consultaGenerada) {
  const qs = consultaGenerada ? new URLSearchParams(consultaGenerada) : construirQuery(periodo);
  const r = state.reporte2;
  const tiendaIds = resolverTiendaIds(r.vendTiendaId, tiendasDelFiltro);
  if (tiendaIds.length) qs.set('tiendaIds', tiendaIds.join(','));
  if (r.vendAsesorIds.length) qs.set('asesorIds', r.vendAsesorIds.join(','));
  if (r.vendSinVales) qs.set('incluirSinVales', 'true');
  return qs;
}

const seleccionDe = (data) => ({
  tiendaIds: resolverTiendaIds(state.reporte2.vendTiendaId, data.filtros.tiendas),
  asesorIds: state.reporte2.vendAsesorIds,
  incluirSinVales: state.reporte2.vendSinVales
});

function montarFiltros(destino, data, alCambiar) {
  const r = state.reporte2;
  const acotado = data.alcance === 'acotadas';
  tiendasDelFiltro = data.filtros.tiendas;
  // Lo guardado que ya no existe se descarta.
  r.vendTiendaId = normalizarValorTiendas(r.vendTiendaId, tiendasDelFiltro);
  const vigentes = new Set(data.filtros.asesores.map(a => String(a.id)));
  r.vendAsesorIds = r.vendAsesorIds.filter(id => vigentes.has(String(id)));

  const fila = document.createElement('div');
  fila.className = 'rger-filtros';
  destino.replaceChildren(fila);
  const zonaTienda = campoFiltro(fila, T.filtroTienda);
  const zonaAsesor = campoFiltro(fila, T.filtroAsesor);

  // Las tiendas elegidas acotan los asesores que se ofrecen.
  const pintarAsesores = () => {
    const opciones = asesoresDeLaTienda(data.filtros.asesores, resolverTiendaIds(r.vendTiendaId, tiendasDelFiltro));
    const visibles = new Set(opciones.map(a => String(a.id)));
    r.vendAsesorIds = r.vendAsesorIds.filter(id => visibles.has(String(id)));
    crearSelectorMultiple(zonaAsesor, {
      uid: 'rep2-f-vend-asesor', vacio: acotado ? T.todosMisAsesores : T.todosAsesores, plural: T.unidadAsesor,
      opciones, seleccion: r.vendAsesorIds,
      alAplicar: (ids) => { r.vendAsesorIds = ids; alCambiar(); zonaAsesor.querySelector('.rep-selector-btn').focus(); }
    });
  };
  zonaTienda.appendChild(crearFiltroTiendas({
    tiendas: tiendasDelFiltro,
    etiquetaVacio: acotado ? T.todasMisTiendas : T.todasTiendas,
    ariaLabel: T.filtroTienda,
    multiple: true,
    valorActual: r.vendTiendaId || '',
    onSeleccionar: (valor) => { r.vendTiendaId = valor === '' || valor == null ? '' : String(valor); pintarAsesores(); alCambiar(); }
  }).elemento);
  pintarAsesores();
  fila.appendChild(casillaSinVales('rep2-f-vend-sinvales', r.vendSinVales, (marcada) => { r.vendSinVales = marcada; alCambiar(); }));
}

function render(cont, periodo, data, { verMes, alCambiar, repintar, remontarFiltros }) {
  const reporte = filtrarVendedores(data, seleccionDe(data));
  cont.innerHTML = htmlVendedoresTiendas(reporte, periodo);
  conectarGraficas(cont);
  // El período no se toca.
  conectarInteracciones(cont.querySelector('.rger'), {
    limpiar: () => {
      Object.assign(state.reporte2, { vendTiendaId: '', vendAsesorIds: [], vendSinVales: false });
      remontarFiltros();
      alCambiar();
      repintar();
    }
  });
  conectarTablaJerarquica(cont, gruposDe(reporte));
  conectarVerMes(cont, periodo, verMes);
}

export const reporteVendedoresTiendas = {
  ruta: RUTA,
  filtroLocal: true,
  montarFiltros,
  consulta: (periodo) => construirQuery(periodo).toString(),
  generar: (periodo) => obtenerReporteActividad(RUTA, construirQuery(periodo)),
  pdf: (periodo, consultaGenerada = null) => descargarReporteActividadPdf(RUTA, consultaPdf(periodo, consultaGenerada)),
  render,
  esqueleto: () => htmlEsqueletoGerencia(5)
};
