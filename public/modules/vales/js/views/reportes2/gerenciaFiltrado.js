// Filtros secundarios de los reportes 5 y 6 sobre lo ya generado: el servidor manda solo lo del alcance y aquí solo se acota.
// Puro (sin DOM ni estado). Los rótulos repiten los de los demás reportes (services/valeReportePeriodo.js).
import { construirReporteTalleres } from './gerenciaTalleres.js';
import { construirReporteVendedores } from './gerenciaVendedores.js';

const SIN_PAIS = 'Sin país';

// Lo elegido que ya no viene en lo generado se descarta.
function vigentes(ids = [], opciones = []) {
  const conocidos = new Set(opciones.map(o => o.id));
  return [...new Set(ids.map(Number))].filter(id => conocidos.has(id));
}

const nombreDe = (id, opciones) => (opciones.find(o => o.id === id) || {}).nombre || id;

// Nombre del grupo cuyos miembros son exactamente los elegidos, o null.
function grupoExacto(ids, opciones, clavesDe) {
  const grupos = new Map();
  opciones.forEach(o => clavesDe(o).filter(Boolean).forEach(k => grupos.set(k, [...(grupos.get(k) || []), o])));
  const elegidos = new Set(ids);
  for (const [clave, miembros] of grupos) if (miembros.length === elegidos.size && miembros.every(m => elegidos.has(m.id))) return clave;
  return null;
}

function resumenTalleres(ids, talleres) {
  if (!ids.length) return 'Talleres: Todos';
  if (ids.length === 1) return `Taller: ${nombreDe(ids[0], talleres)}`;
  const pais = grupoExacto(ids, talleres, t => (t.paises && t.paises.length ? t.paises : [SIN_PAIS]));
  return pais ? `País: ${pais}` : `Talleres: ${ids.length} seleccionados`;
}

function resumenTiendas(ids, tiendas) {
  if (!ids.length) return 'Tiendas: Todas';
  if (ids.length === 1) return `Tienda: ${nombreDe(ids[0], tiendas)}`;
  const pais = grupoExacto(ids, tiendas, t => [t.pais_nombre || SIN_PAIS]);
  if (pais) return `País: ${pais}`;
  const depto = grupoExacto(ids, tiendas, t => [/trofex/i.test(t.departamento_nombre || '') ? t.departamento_nombre : null]);
  return depto ? `Grupo: ${depto.replace(/^Ventas\s+/i, '')}` : `Tiendas: ${ids.length} seleccionadas`;
}

function resumenPersonas(ids, opciones, uno, varios) {
  if (!ids.length) return `${varios}: Todos`;
  return ids.length === 1 ? `${uno}: ${nombreDe(ids[0], opciones)}` : `${varios}: ${ids.length} seleccionados`;
}

const nombresDe = (lista) => new Map(lista.map(x => [x.id, x.nombre]));
const comunes = ({ titulo, alcance, periodo, filtros }) => ({ titulo, alcance, periodo, filtros });
// Sin selección, un alcance acotado cuenta como «lo suyo elegido»; con todo visible, sin acotar.
const gruposElegidos = (ids, alcance, grupos) => (ids.length ? new Set(ids) : (alcance === 'todas' ? null : new Set(grupos.map(g => g.id))));

// `data`: respuesta del reporte 5; `seleccion`: { tallerIds, disenadorIds, incluirSinVales }.
export function filtrarTalleres(data, { tallerIds = [], disenadorIds = [], incluirSinVales = false } = {}) {
  const { talleres, disenadores } = data.filtros;
  const grupos = vigentes(tallerIds, talleres);
  const personas = vigentes(disenadorIds, disenadores);
  return {
    ...comunes(data),
    tallerIds: grupos,
    disenadorIds: personas,
    incluirSinVales,
    resumenFiltros: [resumenTalleres(grupos, talleres), resumenPersonas(personas, disenadores, 'Diseñador', 'Diseñadores')],
    ...construirReporteTalleres({
      vales: data.vales, corte: data.periodo.corte, meta: data.meta, metaEfectividad: data.metaEfectividad, periodo: data.periodo,
      tallerSel: gruposElegidos(grupos, data.alcance, talleres), disSel: new Set(personas),
      personal: incluirSinVales ? data.personal : [],
      nombresTaller: nombresDe(talleres), nombresPersona: nombresDe(data.personas), locales: new Set(talleres.filter(t => t.local).map(t => t.id))
    })
  };
}

// `data`: respuesta del reporte 6; `seleccion`: { tiendaIds, asesorIds, incluirSinVales }.
export function filtrarVendedores(data, { tiendaIds = [], asesorIds = [], incluirSinVales = false } = {}) {
  const { tiendas, asesores } = data.filtros;
  const grupos = vigentes(tiendaIds, tiendas);
  const personas = vigentes(asesorIds, asesores);
  return {
    ...comunes(data),
    tiendaIds: grupos,
    asesorIds: personas,
    incluirSinVales,
    resumenFiltros: [resumenTiendas(grupos, tiendas), resumenPersonas(personas, asesores, 'Asesor', 'Asesores')],
    ...construirReporteVendedores({
      vales: data.vales, meta: data.meta, periodo: data.periodo,
      tiendaSel: gruposElegidos(grupos, data.alcance, tiendas), asesorSel: new Set(personas),
      personal: incluirSinVales ? asesores : [], plantilla: asesores,
      nombresTienda: nombresDe(tiendas), nombresPersona: nombresDe(data.personas)
    })
  };
}
