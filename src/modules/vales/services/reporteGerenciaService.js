// src/modules/vales/services/reporteGerenciaService.js
// Reportes 5 «Talleres de Diseño y Cumplimiento» y 6 «Vendedores y Tiendas», y su configuración. Alcance por permiso, no por rol.
const repositorio = require('../repositories/reporteGerenciaRepository');
const reporteRepository = require('../repositories/reporteRepository');
const tallerRepository = require('../repositories/tallerRepository');
const valeCatalogoService = require('./valeCatalogoService');
const valeReporteEquiposService = require('./valeReporteEquiposService');
const valeReporteGruposService = require('./valeReporteGruposService');
const { periodo, etiquetaTalleresFiltro, etiquetaTiendasFiltro } = require('./valeReportePeriodo');
const { reconstruirVale } = require('./reporteGerenciaHistorial');
const { construirReporteTalleres } = require('./reporteGerenciaTalleres');
const { construirReporteVendedores } = require('./reporteGerenciaVendedores');
const { CLAVE_META, fechaDe, corteDe, validarMeta, metaGuardada, errorDeAcceso } = require('./reporteGerenciaReglas');
const { esDeTaller, esSupervisor, esValeDeModificacion, hoyISO } = require('./valeHelpers');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');

const MAX_ELEGIDOS = 500;
const TITULO = 'Talleres de Diseño y Cumplimiento';
const SELECCION_AJENA = 'Esa selección no existe o no está a tu cargo.';
const TITULO_VENDEDORES = 'Vendedores y Tiendas';
const TIENDA_AJENA = 'Esa tienda no existe o no está a tu cargo.';
const PERMISO_CONFIGURAR = 'vales.configurar_reportes';

const unicos = (ids) => [...new Set(ids.filter(Boolean))].slice(0, MAX_ELEGIDOS);
const agrupar = (filas) => filas.reduce((mapa, f) => mapa.set(f.vale_id, [...(mapa.get(f.vale_id) || []), f]), new Map());
const fechaCorta = (iso) => iso.split('-').reverse().join('/');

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
    const talleres = await valeReporteEquiposService._opcionesTalleres(acceso);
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

  // `filtros`: ventana, fecha, desde, hasta, tallerId, tallerIds, disenadorIds e incluirSinVales (ids ya validados).
  async obtenerReporteTalleres(usuario, filtros = {}) {
    const rango = periodo.rangoDe(periodo.resolverVentanaReporte(filtros));
    const { corte, cerrado } = corteDe(rango, hoyISO());
    const acceso = await this._acceso(usuario);
    const opciones = await this._opciones(acceso);
    const tallerIds = unicos([filtros.tallerId, ...(filtros.tallerIds || [])]);
    const disenadorIds = unicos(filtros.disenadorIds || []);
    const ajena = (ids, lista) => ids.some(id => !lista.some(o => o.id === id));
    // Fuera de lo visible no se filtra en silencio ni se revela si existe.
    if (ajena(tallerIds, opciones.talleres) || ajena(disenadorIds, opciones.disenadores)) throw new ErrorDeNegocio(SELECCION_AJENA, 400);

    const vales = await this._valesAlCorte(rango, corte);
    const tallerSel = tallerIds.length ? new Set(tallerIds) : (acceso.global ? null : new Set(opciones.talleres.map(t => t.id)));
    const activos = new Set((await tallerRepository.listarActivos()).map(t => t.id));
    const personal = filtros.incluirSinVales
      ? opciones.disenadores.map(d => ({ id: d.id, tallerIds: d.tallerIds.filter(id => activos.has(id)) })) : [];
    const idsPersonas = new Set([...personal.map(p => p.id), ...disenadorIds]);
    vales.forEach(v => v.filas.forEach(f => [f.disenadorId, ...f.propuestasRechazadas.map(p => p.disenadorId)]
      .filter(Boolean).forEach(id => idsPersonas.add(id))));

    const datos = construirReporteTalleres({
      vales, corte, tallerSel, disSel: new Set(disenadorIds), personal, periodo: rango,
      meta: await this._meta(),
      nombresTaller: new Map(opciones.talleres.map(t => [t.id, t.nombre])),
      nombresPersona: new Map((await reporteRepository.listarNombres([...idsPersonas])).map(u => [u.id, u.nombre]))
    });
    return {
      titulo: TITULO,
      alcance: acceso.global ? 'todas' : 'acotadas',
      periodo: this._periodo(rango, corte, cerrado),
      tallerIds,
      disenadorIds,
      incluirSinVales: !!filtros.incluirSinVales,
      resumenFiltros: [
        tallerIds.length ? etiquetaTalleresFiltro(tallerIds, opciones.talleres) : 'Talleres: Todos',
        this._resumenPersonas(disenadorIds, opciones.disenadores, 'Diseñador', 'Diseñadores')
      ],
      ...datos,
      filtros: opciones
    };
  }

  // Misma regla que «Actividad de tiendas»: quien supervisa ve las tiendas que cubre; cualquier otro con el permiso, todas.
  // Los asesores del filtro son los de esas tiendas; quien supervisa también crea vales, así que aparece como «(yo)».
  async _opcionesTiendas(usuario) {
    const acotado = esSupervisor(usuario);
    const tiendas = (await (acotado ? reporteRepository.listarTiendasPorSupervisor(usuario.id) : reporteRepository.listarTiendas()))
      .map(t => ({ id: t.id, nombre: t.nombre, codigo: t.codigo ?? null, pais_nombre: t.pais_nombre ?? null, departamento_nombre: t.departamento_nombre ?? null }));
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

  // `filtros`: ventana, fecha, desde, hasta, tiendaId, tiendaIds, asesorIds e incluirSinVales (ids ya validados).
  async obtenerReporteVendedores(usuario, filtros = {}) {
    const rango = periodo.rangoDe(periodo.resolverVentanaReporte(filtros));
    const { corte, cerrado } = corteDe(rango, hoyISO());
    const { acotado, filtros: opciones } = await this._opcionesTiendas(usuario);
    const tiendaIds = unicos([filtros.tiendaId, ...(filtros.tiendaIds || [])]);
    const asesorIds = unicos(filtros.asesorIds || []);
    const ajena = (ids, lista) => ids.some(id => !lista.some(o => o.id === id));
    if (ajena(tiendaIds, opciones.tiendas)) throw new ErrorDeNegocio(TIENDA_AJENA, 400);
    if (ajena(asesorIds, opciones.asesores)) throw new ErrorDeNegocio(SELECCION_AJENA, 400);

    const vales = await this._valesAlCorte(rango, corte);
    // Un supervisor sin tiendas queda con un conjunto vacío: no ve nada.
    const tiendaSel = tiendaIds.length ? new Set(tiendaIds) : (acotado ? new Set(opciones.tiendas.map(t => t.id)) : null);
    const personal = filtros.incluirSinVales ? opciones.asesores : [];
    const idsPersonas = [...new Set([...personal.map(p => p.id), ...asesorIds, ...vales.map(v => v.asesorId)])];

    const datos = construirReporteVendedores({
      vales, tiendaSel, asesorSel: new Set(asesorIds), personal, plantilla: opciones.asesores, periodo: rango,
      meta: await this._meta(),
      nombresTienda: new Map(opciones.tiendas.map(t => [t.id, t.nombre])),
      nombresPersona: new Map((await reporteRepository.listarNombres(idsPersonas)).map(u => [u.id, u.nombre]))
    });
    return {
      titulo: TITULO_VENDEDORES,
      alcance: acotado ? 'acotadas' : 'todas',
      periodo: this._periodo(rango, corte, cerrado),
      tiendaIds,
      asesorIds,
      incluirSinVales: !!filtros.incluirSinVales,
      resumenFiltros: [
        tiendaIds.length ? etiquetaTiendasFiltro(tiendaIds, opciones.tiendas) : 'Tiendas: Todas',
        this._resumenPersonas(asesorIds, opciones.asesores, 'Asesor', 'Asesores')
      ],
      ...datos,
      filtros: opciones
    };
  }

  _periodo(rango, corte, cerrado) {
    const etiqueta = periodo.etiquetaPeriodo(rango);
    return { ...rango, corte, cerrado, etiqueta, titulo: `Fecha de entrega: ${etiqueta}`, etiquetaCorte: `Datos al ${fechaCorta(corte)}` };
  }

  _resumenPersonas(ids, opciones, uno, varios) {
    if (!ids.length) return `${varios}: Todos`;
    if (ids.length === 1) return `${uno}: ${(opciones.find(o => o.id === ids[0]) || {}).nombre || ids[0]}`;
    return `${varios}: ${ids.length} seleccionados`;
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

  async obtenerConfiguracion(usuario) {
    return { metaCumplimiento: await this._meta(), puedeConfigurar: (usuario.permissions || []).includes(PERMISO_CONFIGURAR) };
  }

  async guardarConfiguracion(usuario, datos = {}) {
    await repositorio.guardarParametro(CLAVE_META, validarMeta(datos.metaCumplimiento));
    return this.obtenerConfiguracion(usuario);
  }
}

module.exports = new ReporteGerenciaService();
