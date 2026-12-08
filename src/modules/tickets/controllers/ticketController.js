// src/modules/tickets/controllers/ticketController.js
// HTTP de Tickets IT. Solo traduce la petición; las reglas viven en los servicios. La identidad sale siempre de `req.user`.
const ticketService = require('../services/ticketService');
const equipoService = require('../services/equipoService');
const flujoService = require('../services/flujoService');
const reporteService = require('../services/reporteService');
const reporteArchivo = require('../services/reporteArchivoService');
const configService = require('../services/configService');
const { responderError } = require('../../../core/utils/erroresHttp');
const { idObligatorio } = require('../../../core/utils/validar');

const comoObjeto = (valor) => (valor && typeof valor === 'object' && !Array.isArray(valor) ? valor : {});
const claveDe = (req) => ({ idempotencyKey: comoObjeto(req.body).idempotencyKey || req.get('Idempotency-Key') });

const descargar = (tipo, fn) => async (req, res) => {
  try {
    const { nombre, contenido } = await fn(req);
    res.set({ 'Content-Type': tipo, 'Content-Disposition': `attachment; filename="${nombre}"`, 'Cache-Control': 'private, no-store' });
    res.send(contenido);
  } catch (error) {
    responderError(res, error);
  }
};

const accion = (estado, fn) => async (req, res) => {
  try {
    return res.status(estado).json(await fn(req));
  } catch (error) {
    return responderError(res, error, 400);
  }
};

// Acción de estado sin archivos: (usuario, id, cuerpo).
const sobre = (metodo) => accion(200, req => flujoService[metodo](req.user, idObligatorio(req.params.id), comoObjeto(req.body)));

module.exports = {
  avisosGenerales: accion(200, req => equipoService.avisos(req.user)),
  publicarAviso: accion(201, req => equipoService.publicarAviso(req.user, comoObjeto(req.body))),
  quitarAviso: accion(200, req => equipoService.quitarAviso(req.user, idObligatorio(req.params.id))),
  ausencias: accion(200, req => equipoService.ausencias(req.user)),
  registrarAusencia: accion(201, req => equipoService.registrarAusencia(req.user, comoObjeto(req.body))),
  quitarAusencia: accion(200, req => equipoService.quitarAusencia(req.user, idObligatorio(req.params.id))),
  formulario: accion(200, req => ticketService.formulario(req.user)),
  personas: accion(200, req => ticketService.personas(req.user, comoObjeto(req.query))),
  similares: accion(200, req => ticketService.similares(comoObjeto(req.query), req.user)),
  resumen: accion(200, req => ticketService.resumen(req.user)),
  agenda: accion(200, req => ticketService.agenda(req.user, comoObjeto(req.query))),
  plazo: accion(200, req => ticketService.plazo(comoObjeto(req.query))),
  disponibilidad: accion(200, req => ticketService.disponibilidad(req.user, comoObjeto(req.query))),
  listar: accion(200, req => ticketService.listar(req.user, comoObjeto(req.query))),
  detalle: accion(200, req => ticketService.detalle(req.user, idObligatorio(req.params.id))),
  firmar: accion(200, req => flujoService.firmar(req.user, idObligatorio(req.params.id), comoObjeto(req.body), req.files, claveDe(req))),
  reporte: accion(200, req => reporteService.pantalla(req.user, req.query)),
  reporteCsv: descargar('text/csv; charset=utf-8', req => reporteArchivo.csv(req.user, req.query)),
  reportePdf: descargar('application/pdf', req => reporteArchivo.pdf(req.user, req.query, { filtrosTexto: String(req.query.filtros || 'Todas las sedes').slice(0, 120) })),
  config: accion(200, req => configService.todo(req.user)),
  guardarTecnico: accion(200, req => configService.guardarTecnico(req.user, comoObjeto(req.body))),
  quitarTecnico: accion(200, req => configService.quitarTecnico(req.user, req.params.id)),
  guardarCategoria: accion(200, req => configService.guardarCategoria(req.user, comoObjeto(req.body))),
  guardarPrioridades: accion(200, req => configService.guardarPrioridades(req.user, comoObjeto(req.body))),
  guardarSede: accion(200, req => configService.guardarSede(req.user, comoObjeto(req.body))),
  guardarElemento: accion(200, req => configService.guardarElemento(req.user, comoObjeto(req.body))),
  quitarElemento: accion(200, req => configService.quitarElemento(req.user, req.params.id)),
  guardarReglas: accion(200, req => configService.guardarReglas(req.user, comoObjeto(req.body))),
  orden: async (req, res) => {
    try {
      const { nombre, pdf } = await ticketService.orden(req.user, idObligatorio(req.params.id));
      res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${nombre}"`, 'Cache-Control': 'private, no-store' });
      res.send(pdf);
    } catch (error) {
      responderError(res, error);
    }
  },
  crear: accion(201, req => ticketService.crear(req.user, comoObjeto(req.body), req.files, claveDe(req))),

  tomar: sobre('tomar'),
  asignar: sobre('asignar'),
  devolver: sobre('devolver'),
  programarVisita: sobre('programarVisita'),
  visitaNoHecha: sobre('visitaNoHecha'),
  otraFecha: sobre('otraFecha'),
  espera: sobre('ponerEnEspera'),
  reanudar: sobre('reanudar'),
  responder: sobre('responder'),
  confirmar: sobre('confirmar'),
  sigueFallando: sobre('sigueFallando'),
  reabrir: sobre('reabrir'),
  anular: sobre('anular'),
  duplicado: sobre('duplicado'),
  prioridad: sobre('prioridad'),
  aprobar: sobre('aprobar'),
  rechazar: sobre('rechazar'),
  contacto: sobre('contacto'),
  aMiTambien: sobre('aMiTambien'),
  resolver: accion(200, req => flujoService.resolver(req.user, idObligatorio(req.params.id), comoObjeto(req.body), req.files, claveDe(req))),
  comentar: accion(201, req => flujoService.comentar(req.user, idObligatorio(req.params.id), comoObjeto(req.body), req.files, claveDe(req)))
};
