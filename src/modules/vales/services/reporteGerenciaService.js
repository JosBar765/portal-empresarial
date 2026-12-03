// src/modules/vales/services/reporteGerenciaService.js
// Reportes 5 «Talleres de Diseño y Cumplimiento» y 6 «Vendedores y Tiendas», y su configuración. Alcance por permiso, no por rol.
// Devuelve los hechos del período ya acotados al alcance; los filtros y las cifras se resuelven en el navegador.
const repositorio = require('../repositories/reporteGerenciaRepository');
const reporteRepository = require('../repositories/reporteRepository');
const tallerRepository = require('../repositories/tallerRepository');
const valeCatalogoService = require('./valeCatalogoService');
const valeReporteEquiposService = require('./valeReporteEquiposService');
const valeReporteGruposService = require('./valeReporteGruposService');
const valeReportePdfService = require('./valeReportePdfService');
const { cargarModulos, seleccionDeTalleres, seleccionDeVendedores } = require('./reporteGerenciaPdfService');
const { periodo } = require('./valeReportePeriodo');
const { reconstruirVale } = require('./reporteGerenciaHistorial');
const {
  CLAVE_META, CLAVE_META_EFECTIVIDAD, fechaDe, corteDe, cambiosDeConfiguracion, metaGuardada, metaEfectividadGuardada, errorDeAcceso
} = require('./reporteGerenciaReglas');
const { esDeTaller, esSupervisor, esValeDeModificacion, hoyISO } = require('./valeHelpers');

const TITULO = 'Talleres de Diseño y Cumplimiento';
const TITULO_VENDEDORES = 'Vendedores y Tiendas';
const PERMISO_CONFIGURAR = 'vales.configurar_reportes';

const agrupar = (filas) => filas.reduce((mapa, f) => mapa.set(f.vale_id, [...(mapa.get(f.vale_id) || []), f]), new Map());
const fechaCorta = (iso) => iso.split('-').reverse().join('/');
const fechaONulo = (momento) => (momento ? fechaDe(momento) : null);
// Fecha y hora de Guatemala (UTC-6) para el «Generado:» del PDF, igual que los reportes de actividad.
function ahoraGuatemala() {
  const [fecha, hora] = new Date(Date.now() - 6 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 16).split(' ');
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio} ${hora}`;
}

class ReporteGerenciaService {
  // Quien gestiona un taller ve solo los suyos; cualquier otro con el permiso del reporte, todo.
  async _acceso(usuario) {
    if (!esDeTaller(usuario)) return { global: true, talleres: new Set() };
    try {
      const idEfectivo = await valeCatalogoService.idEncargadoEfectivo(usuario);
      const propios = (await tallerRepository.listarActivos()).filter(t => t.encargado_id === idEfectivo);
      return { global: false, talleres: new Set(propios.map(t => t.id)) };
    } catch (error) {
      throw errorDeAcceso(error);
    }
  }

  async _opciones(acceso) {
    // Un Diseño Local tiene tienda sede; los generales, no.
    const locales = new Set((await tallerRepository.listarTodos()).filter(t => t.tienda_id != null).map(t => t.id));
    const talleres = (await valeReporteEquiposService._opcionesTalleres(acceso)).map(t => ({ ...t, local: locales.has(t.id) }));
    const disenadores = (await reporteRepository.listarDisenadores())
      .map(d => ({
        id: d.id, nombre: valeReporteGruposService.etiquetaNombre(d.nombre, d.rol_id, d.hereda_de_rol_id),
        tallerIds: String(d.taller_ids || '').split(',').map(Number).filter(Boolean)
      }))
      .filter(d => acceso.global || d.tallerIds.some(id => acceso.talleres.has(id)));
    return { talleres, disenadores };
  }

  async obtenerOpcionesTalleres(usuario) {
    const acceso = await this._acceso(usuario);
    return { alcance: acceso.global ? 'todas' : 'acotadas', filtros: await this._opciones(acceso) };
  }

  // `filtros`: ventana, fecha, desde y hasta.
  async obtenerReporteTalleres(usuario, filtros = {}) {
    const rango = periodo.rangoDe(periodo.resolverVentanaReporte(filtros));
    const { corte, cerrado } = corteDe(rango, hoyISO());
    const acceso = await this._acceso(usuario);
    const opciones = await this._opciones(acceso);
    const visibles = new Set(opciones.talleres.map(t => t.id));
    const enAlcance = (id) => acceso.global || visibles.has(id);
    // De un vale solo viajan las filas de los talleres visibles; su entrega y llegada ya son las del vale completo.
    const vales = (await this._valesAlCorte(rango, corte))
      .map(v => ({
        id: v.id, fechaEntrega: v.fechaEntrega, entregadoTallerEn: fechaONulo(v.entregadoTallerEn), llegoAlAsesorEn: fechaONulo(v.llegoAlAsesorEn),
        filas: v.filas.filter(f => enAlcance(f.tallerId)).map(f => ({
          tallerId: f.tallerId, disenadorId: f.disenadorId, retirada: f.retirada, rechazosIngreso: f.rechazosIngreso,
          propuestasRechazadas: f.propuestasRechazadas.map(p => ({ disenadorId: p.disenadorId }))
        }))
      }))
      .filter(v => v.filas.length);
    const activos = new Set((await tallerRepository.listarActivos()).map(t => t.id));
    // Para «Mostrar personal con 0 vales»: solo el personal actual, en talleres activos y visibles (el filtro sí ofrece a quien tuvo vales).
    const actuales = (await repositorio.listarPersonalActual()).reduce((mapa, f) => mapa.set(f.usuario_id, [...(mapa.get(f.usuario_id) || []), f.taller_id]), new Map());
    const personal = opciones.disenadores.map(d => ({ id: d.id, tallerIds: (actuales.get(d.id) || []).filter(id => activos.has(id) && enAlcance(id)) }));
    const idsPersonas = new Set(personal.map(p => p.id));
    vales.forEach(v => v.filas.forEach(f => [f.disenadorId, ...f.propuestasRechazadas.map(p => p.disenadorId)]
      .filter(Boolean).forEach(id => idsPersonas.add(id))));

    return {
      titulo: TITULO,
      alcance: acceso.global ? 'todas' : 'acotadas',
      periodo: this._periodo(rango, corte, cerrado),
      meta: await this._meta(),
      metaEfectividad: await this._metaEfectividad(),
      filtros: opciones,
      personal,
      personas: await this._personas([...idsPersonas]),
      vales
    };
  }

  // Misma regla que «Actividad de tiendas»: quien supervisa ve las tiendas que cubre; cualquier otro con el permiso, todas.
  // Los asesores del filtro son los de esas tiendas; quien supervisa también crea vales, así que aparece como «(yo)».
  async _opcionesTiendas(usuario) {
    const acotado = esSupervisor(usuario);
    const tiendas = (await (acotado ? reporteRepository.listarTiendasPorSupervisor(usuario.id) : reporteRepository.listarTiendas()))
      // Gerencia identifica cada tienda por su código, no por el nombre largo empresa + subdivisión.
      .map(t => ({ id: t.id, nombre: t.codigo || t.nombre, codigo: t.codigo ?? null, pais_nombre: t.pais_nombre ?? null, departamento_nombre: t.departamento_nombre ?? null }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));
    const visibles = new Set(tiendas.map(t => t.id));
    const asesores = (await reporteRepository.listarAsesores())
      .map(a => ({ id: a.id, nombre: a.nombre, tiendaId: a.tienda_id ?? null }))
      .filter(a => !acotado || visibles.has(a.tiendaId) || a.id === usuario.id);
    if (acotado && !asesores.some(a => a.id === usuario.id)) asesores.unshift({ id: usuario.id, nombre: `${usuario.nombre} (yo)`, tiendaId: null });
    return { acotado, filtros: { tiendas, asesores } };
  }

  async obtenerOpcionesVendedores(usuario) {
    const { acotado, filtros } = await this._opcionesTiendas(usuario);
    return { alcance: acotado ? 'acotadas' : 'todas', filtros };
  }

  // `filtros`: ventana, fecha, desde y hasta.
  async obtenerReporteVendedores(usuario, filtros = {}) {
    const rango = periodo.rangoDe(periodo.resolverVentanaReporte(filtros));
    const { corte, cerrado } = corteDe(rango, hoyISO());
    const { acotado, filtros: opciones } = await this._opcionesTiendas(usuario);
    const visibles = new Set(opciones.tiendas.map(t => t.id));
    // Un supervisor sin tiendas queda con un conjunto vacío: no ve nada.
    const vales = (await this._valesAlCorte(rango, corte))
      .filter(v => !acotado || visibles.has(v.tiendaId))
      .map(v => ({
        id: v.id, tiendaId: v.tiendaId, asesorId: v.asesorId, fechaEntrega: v.fechaEntrega,
        llegoAlAsesorEn: fechaONulo(v.llegoAlAsesorEn), urgente: v.urgente, esMod: v.esMod
      }));

    return {
      titulo: TITULO_VENDEDORES,
      alcance: acotado ? 'acotadas' : 'todas',
      periodo: this._periodo(rango, corte, cerrado),
      meta: await this._meta(),
      filtros: opciones,
      personas: await this._personas([...new Set([...opciones.asesores.map(a => a.id), ...vales.map(v => v.asesorId)])]),
      vales
    };
  }

  // PDF del reporte 5: los datos salen con el alcance del usuario y la selección de la pantalla (taller, diseñador, personal sin vales) se aplica
  // con el mismo filtrado puro que usa el navegador, así las cifras impresas son las que se ven.
  async generarPdfTalleres(usuario, filtros = {}) {
    const datos = await this.obtenerReporteTalleres(usuario, filtros);
    const { filtrarTalleres } = await cargarModulos();
    const reporte = { ...filtrarTalleres(datos, seleccionDeTalleres(filtros)), tipo: 'cumplimiento-talleres' };
    return { reporte, pdf: await valeReportePdfService.generar(reporte, { generadoPor: usuario.nombre, ahora: ahoraGuatemala() }) };
  }

  // PDF del reporte 6, con la misma lógica.
  async generarPdfVendedores(usuario, filtros = {}) {
    const datos = await this.obtenerReporteVendedores(usuario, filtros);
    const { filtrarVendedores } = await cargarModulos();
    const reporte = { ...filtrarVendedores(datos, seleccionDeVendedores(filtros)), tipo: 'vendedores-tiendas' };
    return { reporte, pdf: await valeReportePdfService.generar(reporte, { generadoPor: usuario.nombre, ahora: ahoraGuatemala() }) };
  }

  _periodo(rango, corte, cerrado) {
    const etiqueta = periodo.etiquetaPeriodo(rango);
    return { ...rango, corte, cerrado, etiqueta, titulo: `Fecha de entrega: ${etiqueta}`, etiquetaCorte: `Datos al ${fechaCorta(corte)}` };
  }

  // Nombres sin el sufijo de rol que llevan las opciones de los filtros.
  async _personas(ids) {
    return (await reporteRepository.listarNombres(ids)).map(u => ({ id: u.id, nombre: u.nombre }));
  }

  // Vales del período reconstruidos al corte; tres lecturas por lote, sin consultas por vale.
  async _valesAlCorte(rango, corte) {
    const vales = await repositorio.listarValesAutorizados(rango.desde, rango.hasta);
    const ids = vales.map(v => v.id);
    const filas = agrupar(await repositorio.listarFilasTaller(ids));
    const historial = agrupar(await repositorio.listarHistorial(ids));
    return vales
      .map(v => ({
        id: v.id, fechaEntrega: fechaDe(v.fecha_entrega),
        tiendaId: v.tienda_id, asesorId: v.asesor_id, urgente: !!Number(v.urgente), esMod: esValeDeModificacion(v),
        ...reconstruirVale({ vale: v, filas: filas.get(v.id) || [], historial: historial.get(v.id) || [], corte })
      }))
      .filter(v => v.autorizado);
  }

  async _meta() {
    return metaGuardada(await repositorio.obtenerParametro(CLAVE_META));
  }

  async _metaEfectividad() {
    return metaEfectividadGuardada(await repositorio.obtenerParametro(CLAVE_META_EFECTIVIDAD));
  }

  async obtenerConfiguracion(usuario) {
    return {
      metaCumplimiento: await this._meta(), metaEfectividad: await this._metaEfectividad(),
      puedeConfigurar: (usuario.permissions || []).includes(PERMISO_CONFIGURAR)
    };
  }

  async guardarConfiguracion(usuario, datos = {}) {
    for (const [clave, valor] of cambiosDeConfiguracion(datos)) await repositorio.guardarParametro(clave, valor);
    return this.obtenerConfiguracion(usuario);
  }
}

module.exports = new ReporteGerenciaService();
