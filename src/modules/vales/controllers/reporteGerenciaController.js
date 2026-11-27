// src/modules/vales/controllers/reporteGerenciaController.js
const reporteGerenciaService = require('../services/reporteGerenciaService');
const { idObligatorio, idOpcional } = require('../../../core/utils/validar');
const { responderErrorReporte } = require('../utils/reporteErrores');

const lista = (valor, etiqueta) => String(valor ?? '').split(',').filter(t => t.trim() !== '').map(t => idObligatorio(t.trim(), etiqueta));

const filtrosTalleres = (query) => ({
  ventana: query.ventana, fecha: query.fecha, desde: query.desde, hasta: query.hasta,
  tallerId: idOpcional(query.tallerId, 'Taller'), tallerIds: lista(query.tallerIds, 'Taller'),
  disenadorIds: lista(query.disenadorIds, 'Diseñador'), incluirSinVales: query.incluirSinVales === '1'
});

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
      () => reporteGerenciaService.obtenerReporteTalleres(req.user, filtrosTalleres(req.query)));
  }

  opcionesCumplimientoTalleres(req, res) {
    return responder(req, res, { reporte: 'cumplimiento-talleres', etapa: 'opciones' },
      () => reporteGerenciaService.obtenerOpcionesTalleres(req.user));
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
