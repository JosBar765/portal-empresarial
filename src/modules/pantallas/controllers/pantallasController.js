// src/modules/pantallas/controllers/pantallasController.js
// Capa HTTP del módulo: lee la petición, llama al servicio y responde.
const contenidoService = require('../services/contenidoService');
const pantallaService = require('../services/pantallaService');
const cumpleanosService = require('../services/cumpleanosService');
const ajustesService = require('../services/ajustesService');
const imagenService = require('../services/imagenService');
const { responderError } = require('../../../core/utils/erroresHttp');
const { idObligatorio } = require('../../../core/utils/validar');

const responder = (accion) => async (req, res) => {
  try {
    res.json(await accion(req));
  } catch (error) {
    responderError(res, error);
  }
};
const id = (req) => idObligatorio(req.params.id);

module.exports = {
  contexto: responder(req => ajustesService.contexto(req.user)),
  guardarAjustes: responder(req => ajustesService.guardar(req.body || {})),
  listarAccesos: responder(() => ajustesService.listarAccesos()),
  guardarAcceso: responder(req => ajustesService.guardarAcceso(id(req), req.body || {})),

  listarPantallas: responder(req => pantallaService.listar(req.user)),
  crearPantalla: responder(req => pantallaService.crear(req.body || {})),
  actualizarPantalla: responder(req => pantallaService.actualizar(req.user, id(req), req.body || {})),
  regenerarClave: responder(req => pantallaService.regenerarClave(id(req))),
  eliminarPantalla: responder(req => pantallaService.eliminar(id(req))),

  listarContenidos: responder(req => contenidoService.listar(req.user)),
  obtenerContenido: responder(req => contenidoService.obtener(req.user, id(req))),
  crearContenido: responder(req => contenidoService.crear(req.user, req.body || {})),
  actualizarContenido: responder(req => contenidoService.actualizar(req.user, id(req), req.body || {})),
  duplicarContenido: responder(req => contenidoService.duplicar(req.user, id(req))),
  activarContenido: responder(req => contenidoService.cambiarActivo(req.user, id(req), req.body || {})),
  moverContenido: responder(req => contenidoService.mover(req.user, id(req), req.body?.direccion)),
  eliminarContenido: responder(req => contenidoService.eliminar(req.user, id(req))),

  listarCumpleanos: responder(() => cumpleanosService.listar()),
  crearCumpleanos: responder(req => cumpleanosService.crear(req.user, req.body || {})),
  importarCumpleanos: responder(req => cumpleanosService.importar(req.user, req.body || {})),
  actualizarCumpleanos: responder(req => cumpleanosService.actualizar(req.user, id(req), req.body || {})),
  eliminarCumpleanos: responder(req => cumpleanosService.eliminar(req.user, id(req))),

  subirImagen: responder(req => imagenService.subir(req.user, req.file))
};
