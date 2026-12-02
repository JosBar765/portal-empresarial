// Reglas puras del reporte 5: la unidad es el vale en un taller. Un taller suma los vales con diseñador; los que no lo
// tienen van a «Sin asignar»; recibidos y rechazos se quedan siempre en su taller, aun con filtro de diseñador.
import { fechaDe, diasEntre, lunesDe, semanasDelPeriodo, nivelGrafica, porcentaje, cumplimiento } from './gerenciaReglas.js';

const SIN_ASIGNAR = { id: 0, nombre: 'Sin asignar' };
const META_EFECTIVIDAD_POR_DEFECTO = 90; // el servidor la envía; esto solo cubre una respuesta sin ella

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
function cifras(c, { meta, metaEfectividad }, deTaller = true) {
  return {
    asignados: c.asignados, valesUnicos: c.vales.size,
    // Mismo redondeo que el cumplimiento: una meta no cumplida nunca se ve como cumplida.
    entregados: c.entregados, efectividad: cumplimiento(c.entregados, c.asignados, metaEfectividad),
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

// Cifras por taller, sus diseñadores y totales del conjunto de vales recibido.
// `vales`: [{ id, fechaEntrega, filas, entregadoTallerEn, llegoAlAsesorEn }] (reconstruidos al corte, solo autorizados).
// `tallerSel`: null = todos; un Set (aunque vacío) acota. `disSel`: Set de diseñadores (vacío = todos).
// `personal`: [{ id, tallerIds }] solo si se pide mostrar a quien no tiene vales.
function acumular({ vales, corte, meta, metaEfectividad = META_EFECTIVIDAD_POR_DEFECTO, tallerSel = null, disSel = new Set(), personal = [], nombresTaller, nombresPersona, locales = new Set() }) {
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

  const metas = { meta, metaEfectividad };
  const lista = [...talleres].map(([id, t]) => ({
    id, nombre: nombresTaller.get(id) || `Taller ${id}`, ...cifras(t.cuenta, metas),
    disenadores: [...t.disenadores].map(([dis, c]) => ({ id: dis, nombre: nombresPersona.get(dis) || `#${dis}`, ...cifras(c, metas, false) })).sort(porNombre)
  })).sort((a, b) => Number(locales.has(a.id)) - Number(locales.has(b.id)) || porNombre(a, b)); // Generales antes que Diseño Local.

  // Los recibidos de «Sin asignar» ya están en su taller: van nulos para no contarlos dos veces.
  const grupoSinAsignar = sinAsignar.asignados ? { ...SIN_ASIGNAR, ...cifras(sinAsignar, metas, false) } : null;
  const totales = cifras(total, metas);

  return { totales, talleres: lista, sinAsignar: grupoSinAsignar };
}

function ingresoSemanal(vales, periodo, talleres) {
  return semanasDelPeriodo(periodo).map(lunes => {
    const filas = vales.filter(v => lunesDe(v.fechaEntrega) === lunes).flatMap(v => v.filas).filter(f => talleres.has(f.tallerId));
    return { id: lunes, nombre: null, recibidos: filas.length, rechazosIngreso: filas.filter(f => f.rechazosIngreso).length };
  });
}

// Además de lo anterior, las barras de las gráficas según lo filtrado. `periodo`: { desde, hasta } para las semanas.
export function construirReporteTalleres(datos) {
  const { meta, metaEfectividad = META_EFECTIVIDAD_POR_DEFECTO, tallerSel = null, disSel = new Set(), periodo, nombresTaller, nombresPersona } = datos;
  const { totales, talleres, sinAsignar } = acumular(datos);
  const nivel = nivelGrafica(tallerSel, disSel);
  const extra = sinAsignar ? [sinAsignar] : [];
  let sujeto = null;
  let barras = [...talleres, ...extra];
  let ingreso = talleres.map(barra); // El rechazo al ingreso ocurre antes de asignar: nunca por diseñador.
  if (nivel === 'persona') {
    const [id] = tallerSel?.size === 1 ? tallerSel : [];
    sujeto = id ? nombresTaller.get(id) || `Taller ${id}` : null;
    // Con diseñadores elegidos, una barra por cada uno sumando todos sus talleres.
    barras = disSel.size
      ? [...disSel].map(dis => ({ ...acumular({ ...datos, personal: [], disSel: new Set([dis]) }).totales, id: dis, nombre: nombresPersona.get(dis) || `#${dis}` })).sort(porNombre)
      : [...talleres.flatMap(t => t.disenadores), ...extra];
  } else if (nivel === 'semana') {
    const [id] = disSel;
    sujeto = nombresPersona.get(id) || `#${id}`;
    // Cada semana se calcula con las mismas reglas que las tarjetas, para que sumen igual.
    barras = semanasDelPeriodo(periodo).map(lunes => ({
      ...acumular({ ...datos, personal: [], vales: datos.vales.filter(v => lunesDe(v.fechaEntrega) === lunes) }).totales,
      id: lunes, nombre: null
    }));
    // El ingreso, semana a semana, es el de todo el taller del diseñador.
    ingreso = ingresoSemanal(datos.vales, periodo, new Set(talleres.map(t => t.id)));
  }

  return {
    totales: {
      ...totales, meta, diferenciaMeta: totales.cumplimiento === null ? null : Math.round(totales.cumplimiento - meta),
      metaEfectividad, diferenciaMetaEfectividad: totales.efectividad === null ? null : Math.round(totales.efectividad - metaEfectividad)
    },
    talleres,
    sinAsignar,
    nivel,
    sujeto,
    grafica: barras.map(barra),
    ingreso
  };
}
