// src/modules/tickets/services/reporteService.js
// Reporte IT: los tickets reportados en un periodo (sin los anulados). Los tiempos van en horas hábiles y no cuentan
// la espera; las compras no entran en los promedios porque no tienen plazo.
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { idOpcional } = require('../../../core/utils/validar');
const calendarioService = require('../../../core/calendario/calendarioService');
const catalogo = require('../repositories/catalogoRepository');
const reporte = require('../repositories/reporteRepository');
const alcance = require('./alcanceService');
const reglas = require('../reglas');
const { NOMBRE_ESTADO, ABIERTOS, ESTADO } = require('../constantes');

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MAX_FILAS = 5000;
const promedio = (lista) => (lista.length ? Math.round(lista.reduce((a, b) => a + b, 0) / lista.length) : null);
const porciento = (parte, total) => (total ? Math.round(parte * 100 / total) : null);

// Agrupa y ordena de más a menos; con `tope`, lo que sobra se junta en «Otras».
function contar(filas, nombreDe, tope) {
  const grupos = new Map();
  for (const f of filas) {
    const nombre = nombreDe(f);
    if (nombre) grupos.set(nombre, (grupos.get(nombre) || 0) + 1);
  }
  const lista = [...grupos].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre));
  if (!tope || lista.length <= tope) return lista;
  return [...lista.slice(0, tope - 1), { nombre: 'Otras', n: lista.slice(tope - 1).reduce((s, g) => s + g.n, 0) }];
}

class ReporteService {
  async _filtros(usuario, query) {
    const persona = await alcance.persona(usuario);
    if (!persona.reportes && !persona.coordina) throw new ErrorDeNegocio('No tienes acceso al reporte IT.', 403);
    const hoy = reglas.ahora().slice(0, 10);
    const desde = query.desde || `${hoy.slice(0, 8)}01`;
    const hasta = query.hasta || hoy;
    const valida = (v) => FECHA.test(String(v)) && !Number.isNaN(Date.parse(v));
    if (!valida(desde) || !valida(hasta) || hasta < desde) throw new ErrorDeNegocio('Elige un rango de fechas válido.', 400);
    if (Date.parse(hasta) - Date.parse(desde) > 731 * 86400000) throw new ErrorDeNegocio('El rango puede ser de hasta dos años.', 400);
    // «remotas» junta todas las tiendas.
    const sedeId = query.sedeId === 'remotas' ? 'remotas' : idOpcional(query.sedeId, 'Sede');
    return { desde, hasta, sedeId, categoriaId: idOpcional(query.categoriaId, 'Categoría'), tecnicoId: idOpcional(query.tecnicoId, 'Técnico') };
  }

  // Minutos hábiles desde que se reportó hasta que se resolvió, sin la espera ni el tiempo que estuvo resuelto.
  _minutosDeAtencion(cfg, ticket, eventos) {
    let pausados = 0;
    let desde = null;
    for (const e of eventos) {
      if (e.creado_en > ticket.resuelto_en) break;
      if (e.tipo === 'espera' || e.tipo === 'solucion') desde = desde || e.creado_en;
      else if (desde) {
        pausados += reglas.minutosEntre(cfg, desde, e.creado_en);
        desde = null;
      }
    }
    return Math.max(0, reglas.minutosEntre(cfg, ticket.creado_en, ticket.resuelto_en) - pausados);
  }

  async datos(usuario, query) {
    const filtros = await this._filtros(usuario, query);
    const todas = await reporte.tickets(filtros, MAX_FILAS + 1);
    const filas = todas.slice(0, MAX_FILAS);
    const ids = filas.map(t => t.id);
    const [cfg, eventos, visitas, sedes] = await Promise.all([calendarioService.cargar(), reporte.pausas(ids), reporte.visitasHechas(ids), catalogo.sedes()]);
    const porTicket = new Map();
    for (const e of eventos) porTicket.set(e.ticket_id, [...(porTicket.get(e.ticket_id) || []), e]);
    const ahora = reglas.ahora();

    for (const t of filas) {
      const conPlazo = !t.requiere_aprobacion;
      t.resuelto = Boolean(t.resuelto_en);
      t.min_tomar = conPlazo && t.tomado_en ? reglas.minutosEntre(cfg, t.creado_en, t.tomado_en) : null;
      t.min_resolver = conPlazo && t.resuelto ? this._minutosDeAtencion(cfg, t, porTicket.get(t.id) || []) : null;
      t.a_tiempo = t.resuelto && t.vence_resolver ? t.resuelto_en <= t.vence_resolver : null;
      // Atraso: de lo resuelto tarde y de lo abierto que ya venció (en espera el reloj está detenido).
      const hasta = t.resuelto ? t.resuelto_en : (ABIERTOS.includes(t.estado) && t.estado !== ESTADO.EN_ESPERA ? ahora : null);
      t.atraso = t.vence_resolver && hasta && hasta > t.vence_resolver ? reglas.minutosEntre(cfg, t.vence_resolver, hasta) : null;
    }

    const resueltos = filas.filter(t => t.resuelto);
    const medidos = resueltos.filter(t => t.a_tiempo !== null);
    const remotas = sedes.filter(s => s.atencion === 'remota').length;
    const unaSede = filtros.sedeId && filtros.sedeId !== 'remotas';
    const tecnicos = [...new Map(filas.filter(t => t.tecnico_id).map(t => [t.tecnico_id, t.tecnico])).entries()].map(([id, nombre]) => {
      const suyos = filas.filter(t => t.tecnico_id === id);
      const hechos = suyos.filter(t => t.resuelto);
      const conPlazo = hechos.filter(t => t.a_tiempo !== null);
      const calificados = hechos.filter(t => t.calificacion);
      return {
        id, nombre, tomados: suyos.length, resueltos: hechos.length,
        a_tiempo: porciento(conPlazo.filter(t => t.a_tiempo).length, conPlazo.length),
        min_promedio: promedio(hechos.filter(t => t.min_resolver !== null).map(t => t.min_resolver)),
        visitas: visitas.filter(v => v.tecnico_id === id).length,
        buena: porciento(calificados.filter(t => t.calificacion === 'buena').length, calificados.length)
      };
    }).sort((a, b) => b.tomados - a.tomados || a.nombre.localeCompare(b.nombre));

    return {
      ...filtros,
      truncado: todas.length > MAX_FILAS,
      cifras: {
        recibidos: filas.length,
        resueltos: resueltos.length,
        a_tiempo: porciento(medidos.filter(t => t.a_tiempo).length, medidos.length),
        min_tomar: promedio(filas.filter(t => t.min_tomar !== null).map(t => t.min_tomar)),
        min_resolver: promedio(resueltos.filter(t => t.min_resolver !== null).map(t => t.min_resolver)),
        reabiertos: filas.filter(t => t.reaperturas > 0).length
      },
      porSede: contar(filas, t => (t.atencion === 'remota' && !unaSede ? `Trofex (${remotas})` : t.sede)),
      porCategoria: contar(filas, t => t.categoria, 5),
      causas: contar(resueltos, t => t.causa),
      tecnicos,
      vencidos: filas.filter(t => t.atraso !== null).sort((a, b) => b.atraso - a.atraso)
        .map(t => ({ id: t.id, correlativo: t.correlativo, asunto: t.asunto, sede: t.sede, tecnico: t.tecnico, atraso: t.atraso })),
      abiertos: contar(filas.filter(t => ABIERTOS.includes(t.estado)), t => NOMBRE_ESTADO[t.estado]),
      filas
    };
  }

  // La pantalla no necesita la lista completa.
  async pantalla(usuario, query) {
    const { filas, ...datos } = await this.datos(usuario, query);
    const [sedes, categorias, equipo] = await Promise.all([catalogo.sedes(), catalogo.categorias(), catalogo.equipo()]);
    const opciones = {
      sedes: sedes.map(s => ({ id: s.id, nombre: s.nombre, atencion: s.atencion })),
      categorias: categorias.map(c => ({ id: c.id, nombre: c.nombre })),
      tecnicos: equipo.map(t => ({ id: t.id, nombre: t.nombre }))
    };
    return { ...datos, opciones };
  }
}

module.exports = new ReporteService();
