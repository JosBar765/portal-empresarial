// Reglas puras del reporte 6: la unidad es el vale, bajo la tienda del vale y quien lo creó. «Recibido» = llegó al asesor.
// Un vale vencido que no llegó cuenta como con atraso; sin recibir queda solo para los que aún están en plazo.
import { diasEntre, lunesDe, semanasDelPeriodo, nivelGrafica, porcentaje, cumplimiento } from './gerenciaReglas.js';

const nuevaCuenta = () => ({ creados: 0, aTiempo: 0, atrasados: 0, noRecibidos: 0, urgentes: 0, modificaciones: 0 });

function sumar(cuenta, vale) {
  cuenta.creados += 1;
  if (!vale.llegoAlAsesorEn) cuenta[vale.vencido ? 'atrasados' : 'noRecibidos'] += 1;
  else if (diasEntre(vale.fechaEntrega, vale.llegoAlAsesorEn) > 0) cuenta.atrasados += 1;
  else cuenta.aTiempo += 1;
  if (vale.urgente) cuenta.urgentes += 1;
  if (vale.esMod) cuenta.modificaciones += 1;
}

// Cumplimiento y atraso van sobre los medidos (recibidos más vencidos sin recibir); urgentes y modificaciones, sobre creados.
function cifras(c, meta) {
  const recibidos = c.aTiempo + c.atrasados;
  return {
    ...c, recibidos,
    cumplimiento: cumplimiento(c.aTiempo, recibidos, meta),
    porcentajeAtrasados: porcentaje(c.atrasados, recibidos),
    porcentajeUrgentes: porcentaje(c.urgentes, c.creados),
    porcentajeModificaciones: porcentaje(c.modificaciones, c.creados)
  };
}

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.id - b.id;

// `vales`: [{ id, tiendaId, asesorId, fechaEntrega, llegoAlAsesorEn, urgente, esMod }] (reconstruidos al corte, solo autorizados).
// `tiendaSel`: null = todas; un Set (aunque vacío) acota. `asesorSel`: Set de asesores (vacío = todos).
// `personal`: [{ id, tiendaId }] solo si se pide mostrar a quien no tiene vales.
// `plantilla`: [{ id, nombre, tiendaId }] asesores del filtro; la gráfica de una tienda los muestra todos. `periodo`: { desde, hasta }.
export function construirReporteVendedores({ vales, meta, tiendaSel = null, asesorSel = new Set(), personal = [], plantilla = [], periodo, nombresTienda, nombresPersona }) {
  vales = vales.map(v => ({ ...v, vencido: !v.llegoAlAsesorEn && !!periodo.corte && diasEntre(v.fechaEntrega, periodo.corte) > 0 }));
  const tiendas = new Map();
  const total = nuevaCuenta();
  const contados = [];
  const enTienda = (id) => !tiendaSel || tiendaSel.has(id);
  const elegido = (id) => !asesorSel.size || asesorSel.has(id);
  const tienda = (id) => {
    if (!tiendas.has(id)) tiendas.set(id, { cuenta: nuevaCuenta(), asesores: new Map() });
    return tiendas.get(id);
  };
  const asesor = (t, id) => {
    if (!t.asesores.has(id)) t.asesores.set(id, nuevaCuenta());
    return t.asesores.get(id);
  };

  for (const vale of vales) {
    if (!enTienda(vale.tiendaId) || !elegido(vale.asesorId)) continue;
    const t = tienda(vale.tiendaId);
    for (const cuenta of [total, t.cuenta, asesor(t, vale.asesorId)]) sumar(cuenta, vale);
    contados.push(vale);
  }
  for (const p of personal) {
    if (p.tiendaId && enTienda(p.tiendaId) && elegido(p.id)) asesor(tienda(p.tiendaId), p.id);
  }

  const lista = [...tiendas].map(([id, t]) => ({
    id, nombre: nombresTienda.get(id) || `Tienda ${id}`, ...cifras(t.cuenta, meta),
    asesores: [...t.asesores].map(([quien, c]) => ({ id: quien, nombre: nombresPersona.get(quien) || `#${quien}`, ...cifras(c, meta) })).sort(porNombre)
  })).sort(porNombre);
  const totales = cifras(total, meta);

  const barra = (id, nombre, c) => ({ id, nombre, creados: c.creados, urgentes: c.urgentes, modificaciones: c.modificaciones });
  const nivel = nivelGrafica(tiendaSel, asesorSel);
  let sujeto = null;
  let items = lista.map(t => barra(t.id, t.nombre, t));
  if (nivel === 'persona') {
    const [id] = tiendaSel?.size === 1 ? tiendaSel : [];
    sujeto = id ? nombresTienda.get(id) || `Tienda ${id}` : null;
    // Una barra por asesor sumando sus tiendas; también los elegidos o de la tienda que no tienen vales.
    const cuentas = new Map(plantilla.filter(p => elegido(p.id) && (id ? p.tiendaId === id : enTienda(p.tiendaId)))
      .map(p => [p.id, nuevaCuenta()]));
    contados.forEach(v => {
      if (!cuentas.has(v.asesorId)) cuentas.set(v.asesorId, nuevaCuenta());
      sumar(cuentas.get(v.asesorId), v);
    });
    const nombreDe = (quien) => nombresPersona.get(quien) || (plantilla.find(p => p.id === quien) || {}).nombre || `#${quien}`;
    items = [...cuentas].map(([quien, c]) => barra(quien, nombreDe(quien), c)).sort(porNombre);
  } else if (nivel === 'semana') {
    const [id] = asesorSel;
    sujeto = nombresPersona.get(id) || `#${id}`;
    items = semanasDelPeriodo(periodo).map(lunes => {
      const cuenta = nuevaCuenta();
      contados.filter(v => lunesDe(v.fechaEntrega) === lunes).forEach(v => sumar(cuenta, v));
      return barra(lunes, null, cuenta);
    });
  }

  return {
    totales: { ...totales, meta, diferenciaMeta: totales.cumplimiento === null ? null : Math.round(totales.cumplimiento - meta) },
    tiendas: lista,
    grafica: {
      nivel,
      sujeto,
      items,
      recepcion: { total: totales.creados, aTiempo: totales.aTiempo, atrasados: totales.atrasados, noRecibidos: totales.noRecibidos }
    }
  };
}
