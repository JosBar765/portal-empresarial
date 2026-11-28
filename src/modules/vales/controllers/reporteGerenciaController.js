// src/modules/vales/controllers/reporteGerenciaController.js
const reporteGerenciaService = require('../services/reporteGerenciaService');
const { responderErrorReporte } = require('../utils/reporteErrores');

// Solo el período: los filtros de taller, tienda y persona se aplican en el navegador.
const ventana = ({ ventana, fecha, desde, hasta }) => ({ ventana, fecha, desde, hasta });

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
