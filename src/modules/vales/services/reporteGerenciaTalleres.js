// src/modules/vales/services/reporteGerenciaTalleres.js
// Reglas puras del reporte 5: la unidad es el vale en un taller. Un taller suma los vales con diseñador; los que no lo
// tienen van a «Sin asignar»; recibidos y rechazos se quedan siempre en su taller.
const { fechaDe, diasEntre, porcentaje } = require('./reporteGerenciaReglas');

const SIN_ASIGNAR = { id: 0, nombre: 'Sin asignar' };

const nuevaCuenta = () => ({
  asignados: 0, entregados: 0, pendientes: 0, pendientesAtrasados: 0, aTiempo: 0, atrasados: 0, diasAtraso: 0,
  recibidos: 0, rechazosIngreso: 0, propuestasRechazadas: 0, vales: new Set()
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

// `deTaller` falso (diseñador): recibidos y rechazos al ingreso no se miden por persona.
function cifras(c, deTaller = true) {
  return {
    asignados: c.asignados, valesUnicos: c.vales.size,
    entregados: c.entregados, efectividad: porcentaje(c.entregados, c.asignados),
    pendientes: c.pendientes, pendientesAtrasados: c.pendientesAtrasados,
    aTiempo: c.aTiempo, atrasados: c.atrasados, porcentajeAtrasados: porcentaje(c.atrasados, c.entregados),
    cumplimiento: porcentaje(c.aTiempo, c.entregados),
    promedioAtraso: c.atrasados ? Math.round(c.diasAtraso / c.atrasados) : null,
    recibidos: deTaller ? c.recibidos : null,
    rechazosIngreso: deTaller ? c.rechazosIngreso : null,
    porcentajeRechazosIngreso: deTaller ? porcentaje(c.rechazosIngreso, c.recibidos) : null,
    propuestasRechazadas: c.propuestasRechazadas, porcentajePropuestasRechazadas: porcentaje(c.propuestasRechazadas, c.entregados)
  };
}

const barra = (g) => ({
  id: g.id, nombre: g.nombre, total: g.asignados, aTiempo: g.aTiempo, atrasados: g.atrasados,
  pendientesEnTiempo: g.pendientes - g.pendientesAtrasados, pendientesAtrasados: g.pendientesAtrasados,
  cumplimiento: g.cumplimiento, recibidos: g.recibidos, rechazosIngreso: g.rechazosIngreso,
  entregados: g.entregados, propuestasRechazadas: g.propuestasRechazadas
});

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.id - b.id;

// `vales`: [{ id, fechaEntrega, filas, entregadoTallerEn, llegoAlAsesorEn }] (reconstruidos al corte, solo autorizados).
// `tallerSel`: null = todos; un Set (aunque vacío) acota. `disSel`: Set de diseñadores (vacío = todos).
// `personal`: [{ id, tallerIds }] solo si se pide mostrar a quien no tiene vales.
function construirReporteTalleres({ vales, corte, meta, tallerSel = null, disSel = new Set(), personal = [], nombresTaller, nombresPersona }) {
  const talleres = new Map();
  const total = nuevaCuenta();
  const sinAsignar = nuevaCuenta();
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
      const cuentaFila = elegido(fila.disenadorId);
      const cargados = [...new Set(fila.propuestasRechazadas.map(p => p.disenadorId))].filter(elegido);
      if (!cuentaFila && !cargados.length) continue;
      const t = taller(fila.tallerId);

      if (cuentaFila) {
        for (const cuenta of [t.cuenta, total]) {
          cuenta.recibidos += 1;
          if (fila.rechazosIngreso) cuenta.rechazosIngreso += 1;
        }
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
    }
  }

  for (const p of personal) {
    if (!elegido(p.id)) continue;
    p.tallerIds.filter(enTaller).forEach(id => persona(taller(id), p.id));
  }

  const lista = [...talleres].map(([id, t]) => ({
    id, nombre: nombresTaller.get(id) || `Taller ${id}`, ...cifras(t.cuenta),
    disenadores: [...t.disenadores].map(([dis, c]) => ({ id: dis, nombre: nombresPersona.get(dis) || `#${dis}`, ...cifras(c, false) })).sort(porNombre)
  })).sort(porNombre);

  // «Recibidos» de «Sin asignar» ya está dentro de su taller: no suma en los totales.
  sinAsignar.recibidos = sinAsignar.asignados;
  const grupoSinAsignar = sinAsignar.asignados ? { ...SIN_ASIGNAR, ...cifras(sinAsignar) } : null;
  const totales = cifras(total);

  return {
    totales: { ...totales, meta, diferenciaMeta: totales.cumplimiento === null ? null : Math.round(totales.cumplimiento - meta) },
    talleres: lista,
    sinAsignar: grupoSinAsignar,
    grafica: [...lista, ...(grupoSinAsignar ? [grupoSinAsignar] : [])].map(barra)
  };
}

module.exports = { construirReporteTalleres };
