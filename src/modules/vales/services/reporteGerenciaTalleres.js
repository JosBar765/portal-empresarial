// src/modules/vales/services/reporteGerenciaTalleres.js
// Reglas puras del reporte 5: la unidad es el vale en un taller. Un taller suma los vales con diseñador; los que no lo
// tienen van a «Sin asignar»; recibidos y rechazos se quedan siempre en su taller, aun con filtro de diseñador.
const { fechaDe, diasEntre, porcentaje, cumplimiento } = require('./reporteGerenciaReglas');

const SIN_ASIGNAR = { id: 0, nombre: 'Sin asignar' };

const nuevaCuenta = () => ({
  asignados: 0, entregados: 0, pendientes: 0, pendientesAtrasados: 0, aTiempo: 0, atrasados: 0, diasAtraso: 0,
  recibidos: 0, rechazosIngreso: 0, propuestasRechazadas: 0, conPropuesta: 0, vales: new Set()
});

function sumarAsignado(cuenta, valeId, { entregado, diasTarde, vencido }) {
  cuenta.asignados += 1;
  cuenta.vales.add(valeId);
  if (!entregado) {
    cuenta.pendientes += 1;
    if (vencido) cuenta.pendientesAtrasados += 1;
    return;
  }
  cuenta.entregados += 1;
  if (diasTarde > 0) {
    cuenta.atrasados += 1;
    cuenta.diasAtraso += diasTarde;
  } else cuenta.aTiempo += 1;
}

// `deTaller` falso (diseñador y «Sin asignar»): ahí no se miden recibidos ni rechazos al ingreso.
function cifras(c, meta, deTaller = true) {
  return {
    asignados: c.asignados, valesUnicos: c.vales.size,
    entregados: c.entregados, efectividad: porcentaje(c.entregados, c.asignados),
    pendientes: c.pendientes, pendientesAtrasados: c.pendientesAtrasados,
    aTiempo: c.aTiempo, atrasados: c.atrasados, porcentajeAtrasados: porcentaje(c.atrasados, c.entregados),
    cumplimiento: cumplimiento(c.aTiempo, c.entregados, meta),
    promedioAtraso: c.atrasados ? Math.round(c.diasAtraso / c.atrasados) : null,
    recibidos: deTaller ? c.recibidos : null,
    rechazosIngreso: deTaller ? c.rechazosIngreso : null,
    porcentajeRechazosIngreso: deTaller ? porcentaje(c.rechazosIngreso, c.recibidos) : null,
    propuestasRechazadas: c.propuestasRechazadas, conPropuesta: c.conPropuesta, porcentajePropuestasRechazadas: porcentaje(c.propuestasRechazadas, c.conPropuesta)
  };
}

const barra = (g) => ({
  id: g.id, nombre: g.nombre, total: g.asignados, aTiempo: g.aTiempo, atrasados: g.atrasados,
  pendientesEnTiempo: g.pendientes - g.pendientesAtrasados, pendientesAtrasados: g.pendientesAtrasados,
  cumplimiento: g.cumplimiento, recibidos: g.recibidos, rechazosIngreso: g.rechazosIngreso,
  conPropuesta: g.conPropuesta, propuestasRechazadas: g.propuestasRechazadas
});

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.id - b.id;

// `vales`: [{ id, fechaEntrega, filas, entregadoTallerEn, llegoAlAsesorEn }] (reconstruidos al corte, solo autorizados).
// `tallerSel`: null = todos; un Set (aunque vacío) acota. `disSel`: Set de diseñadores (vacío = todos).
// `personal`: [{ id, tallerIds }] solo si se pide mostrar a quien no tiene vales.
function construirReporteTalleres({ vales, corte, meta, tallerSel = null, disSel = new Set(), personal = [], nombresTaller, nombresPersona }) {
  const talleres = new Map();
  const total = nuevaCuenta();
  const sinAsignar = nuevaCuenta();
  const ingresos = new Map(); // Ocurren antes de asignar: no los acota el filtro de diseñador.
  const taller = (id) => {
    if (!talleres.has(id)) talleres.set(id, { cuenta: nuevaCuenta(), disenadores: new Map() });
    return talleres.get(id);
  };
  const persona = (t, id) => {
    if (!t.disenadores.has(id)) t.disenadores.set(id, nuevaCuenta());
    return t.disenadores.get(id);
  };
  const enTaller = (id) => !tallerSel || tallerSel.has(id);
  const elegido = (id) => !disSel.size || disSel.has(id);

  for (const vale of vales) {
    const entregado = !!vale.entregadoTallerEn;
    // El atraso del vale es uno solo y termina cuando llega al asesor; si aún no llegó, corre hasta el corte.
    const estado = {
      entregado,
      diasTarde: entregado ? diasEntre(vale.fechaEntrega, vale.llegoAlAsesorEn || corte) : 0,
      vencido: !entregado && fechaDe(vale.fechaEntrega) < corte
    };
    for (const fila of vale.filas) {
      if (!enTaller(fila.tallerId)) continue;
      const ingreso = ingresos.get(fila.tallerId) || { recibidos: 0, rechazosIngreso: 0 };
      ingreso.recibidos += 1;
      if (fila.rechazosIngreso) ingreso.rechazosIngreso += 1;
      ingresos.set(fila.tallerId, ingreso);
      const cuentaFila = elegido(fila.disenadorId);
      const cargados = [...new Set(fila.propuestasRechazadas.map(p => p.disenadorId))].filter(elegido);
      if (!cuentaFila && !cargados.length) continue;
      const t = taller(fila.tallerId);

      if (cuentaFila) {
        if (!fila.retirada) {
          sumarAsignado(total, vale.id, estado);
          if (fila.disenadorId) {
            sumarAsignado(t.cuenta, vale.id, estado);
            sumarAsignado(persona(t, fila.disenadorId), vale.id, estado);
          } else sumarAsignado(sinAsignar, vale.id, estado);
        }
      }
      if (cargados.length) {
        t.cuenta.propuestasRechazadas += 1;
        total.propuestasRechazadas += 1;
        cargados.filter(Boolean).forEach(id => { persona(t, id).propuestasRechazadas += 1; });
      }
      // Base del % de rechazadas: alguna vez entregó propuesta (entregado o rechazado), cada vale una vez.
      const entrego = cuentaFila && !fila.retirada && entregado;
      if (!entrego && !cargados.length) continue;
      total.conPropuesta += 1;
      if (cargados.length || fila.disenadorId) t.cuenta.conPropuesta += 1;
      else sinAsignar.conPropuesta += 1;
      new Set([entrego ? fila.disenadorId : null, ...cargados].filter(Boolean)).forEach(id => { persona(t, id).conPropuesta += 1; });
    }
  }

  for (const p of personal) {
    if (!elegido(p.id)) continue;
    p.tallerIds.filter(enTaller).forEach(id => persona(taller(id), p.id));
  }

  for (const [id, t] of talleres) {
    const ingreso = ingresos.get(id);
    if (!ingreso) continue;
    for (const cuenta of [t.cuenta, total]) {
      cuenta.recibidos += ingreso.recibidos;
      cuenta.rechazosIngreso += ingreso.rechazosIngreso;
    }
  }

  const lista = [...talleres].map(([id, t]) => ({
    id, nombre: nombresTaller.get(id) || `Taller ${id}`, ...cifras(t.cuenta, meta),
    disenadores: [...t.disenadores].map(([dis, c]) => ({ id: dis, nombre: nombresPersona.get(dis) || `#${dis}`, ...cifras(c, meta, false) })).sort(porNombre)
  })).sort(porNombre);

  // Los recibidos de «Sin asignar» ya están en su taller: van nulos para no contarlos dos veces.
  const grupoSinAsignar = sinAsignar.asignados ? { ...SIN_ASIGNAR, ...cifras(sinAsignar, meta, false) } : null;
  const totales = cifras(total, meta);

  return {
    totales: { ...totales, meta, diferenciaMeta: totales.cumplimiento === null ? null : Math.round(totales.cumplimiento - meta) },
    talleres: lista,
    sinAsignar: grupoSinAsignar,
    grafica: [...lista, ...(grupoSinAsignar ? [grupoSinAsignar] : [])].map(barra)
  };
}

module.exports = { construirReporteTalleres };
