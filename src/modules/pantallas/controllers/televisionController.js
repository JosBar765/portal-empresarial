// src/modules/pantallas/controllers/televisionController.js
const televisionService = require('../services/televisionService');
const { responderError } = require('../../../core/utils/erroresHttp');

async function pantalla(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    res.json(await televisionService.obtener(req.params.slug, req.params.clave));
  } catch (error) {
    responderError(res, error);
  }
}

module.exports = { pantalla };
