// src/modules/vales/controllers/reporteGerenciaController.js
const reporteGerenciaService = require('../services/reporteGerenciaService');
const { responderErrorReporte } = require('../utils/reporteErrores');

// Solo el período: los filtros de taller, tienda y persona se aplican en el navegador.
const ventana = ({ ventana, fecha, desde, hasta }) => ({ ventana, fecha, desde, hasta });
// El PDF sí lleva la selección de la pantalla: el servicio la valida y la acota al alcance del usuario.
const ventanaConSeleccion = ({ tallerIds, disenadorIds, tiendaIds, asesorIds, incluirSinVales, ...periodo }) => ({ ...ventana(periodo), tallerIds, disenadorIds, tiendaIds, asesorIds, incluirSinVales });

// Descarga el PDF que arma `generar`; `nombre` es la raíz del archivo.
async function responderPdf(req, res, { reporte, nombre }, generar) {
  try {
    const { reporte: generado, pdf } = await generar(req.user, ventanaConSeleccion(req.query));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-${nombre}-${generado.periodo.desde || 'historial'}.pdf"`);
    res.setHeader('Content-Length', pdf.length);
    return res.end(pdf);
  } catch (error) {
    return responderErrorReporte(req, res, error, { reporte, etapa: 'pdf' });
  }
}

async function responder(req, res, contexto, accion) {
  try {
    return res.json(await accion());
  } catch (error) {
    return responderErrorReporte(req, res, error, contexto);
  }
}

class ReporteGerenciaController {
  cumplimientoTalleres(req, res) {
    return responder(req, res, { reporte: 'cumplimiento-talleres', etapa: 'generar' },
      () => reporteGerenciaService.obtenerReporteTalleres(req.user, ventana(req.query)));
  }

  cumplimientoTalleresPdf(req, res) {
    return responderPdf(req, res, { reporte: 'cumplimiento-talleres', nombre: 'cumplimiento-talleres' }, (u, f) => reporteGerenciaService.generarPdfTalleres(u, f));
  }

  vendedoresTiendasPdf(req, res) {
    return responderPdf(req, res, { reporte: 'vendedores-tiendas', nombre: 'vendedores-tiendas' }, (u, f) => reporteGerenciaService.generarPdfVendedores(u, f));
  }

  opcionesCumplimientoTalleres(req, res) {
    return responder(req, res, { reporte: 'cumplimiento-talleres', etapa: 'opciones' },
      () => reporteGerenciaService.obtenerOpcionesTalleres(req.user));
  }

  vendedoresTiendas(req, res) {
    return responder(req, res, { reporte: 'vendedores-tiendas', etapa: 'generar' },
      () => reporteGerenciaService.obtenerReporteVendedores(req.user, ventana(req.query)));
  }

  opcionesVendedoresTiendas(req, res) {
    return responder(req, res, { reporte: 'vendedores-tiendas', etapa: 'opciones' },
      () => reporteGerenciaService.obtenerOpcionesVendedores(req.user));
  }

  configuracion(req, res) {
    return responder(req, res, { reporte: 'configuracion', etapa: 'opciones' },
      () => reporteGerenciaService.obtenerConfiguracion(req.user));
  }

  guardarConfiguracion(req, res) {
    return responder(req, res, { reporte: 'configuracion', etapa: 'guardar' },
      () => reporteGerenciaService.guardarConfiguracion(req.user, req.body || {}));
  }
}

module.exports = new ReporteGerenciaController();
