// src/modules/vales/services/reporteGerenciaVendedores.js
// Reglas puras del reporte 6: la unidad es el vale, bajo la tienda del vale y quien lo creó. «Recibido» = llegó al asesor.
const { diasEntre, porcentaje, cumplimiento } = require('./reporteGerenciaReglas');

const nuevaCuenta = () => ({ creados: 0, aTiempo: 0, atrasados: 0, noRecibidos: 0, urgentes: 0, modificaciones: 0 });

function sumar(cuenta, vale) {
  cuenta.creados += 1;
  if (!vale.llegoAlAsesorEn) cuenta.noRecibidos += 1;
  else if (diasEntre(vale.fechaEntrega, vale.llegoAlAsesorEn) > 0) cuenta.atrasados += 1;
  else cuenta.aTiempo += 1;
  if (vale.urgente) cuenta.urgentes += 1;
  if (vale.esMod) cuenta.modificaciones += 1;
}

// Cumplimiento y atraso van sobre recibidos; urgentes y modificaciones, sobre creados.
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
function construirReporteVendedores({ vales, meta, tiendaSel = null, asesorSel = new Set(), personal = [], nombresTienda, nombresPersona }) {
  const tiendas = new Map();
  const total = nuevaCuenta();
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
  }
  for (const p of personal) {
    if (p.tiendaId && enTienda(p.tiendaId) && elegido(p.id)) asesor(tienda(p.tiendaId), p.id);
  }

  const lista = [...tiendas].map(([id, t]) => ({
    id, nombre: nombresTienda.get(id) || `Tienda ${id}`, ...cifras(t.cuenta, meta),
    asesores: [...t.asesores].map(([quien, c]) => ({ id: quien, nombre: nombresPersona.get(quien) || `#${quien}`, ...cifras(c, meta) })).sort(porNombre)
  })).sort(porNombre);
  const totales = cifras(total, meta);

  return {
    totales: { ...totales, meta, diferenciaMeta: totales.cumplimiento === null ? null : Math.round(totales.cumplimiento - meta) },
    tiendas: lista,
    grafica: {
      tiendas: lista.map(t => ({ id: t.id, nombre: t.nombre, creados: t.creados, urgentes: t.urgentes, modificaciones: t.modificaciones })),
      recepcion: { total: totales.creados, aTiempo: totales.aTiempo, atrasados: totales.atrasados, noRecibidos: totales.noRecibidos }
    }
  };
}

module.exports = { construirReporteVendedores };
