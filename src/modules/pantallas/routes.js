// src/modules/pantallas/routes.js
// API del panel; app.js ya exige sesión y `pantallas.ver`.
const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const controller = require('./controllers/pantallasController');
const { requirePermission } = require('../../core/permissions/permissionMiddleware');
const { PERMISOS, IMAGEN, TEXTOS } = require('./constantes');

const router = express.Router();
const administrar = requirePermission(PERMISOS.ADMINISTRAR);

const subida = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGEN.MAX_BYTES, files: 1 }
}).single(IMAGEN.CAMPO);

// Errores de la subida con los límites de este módulo (el manejador global habla de los de Vales).
const recibirImagen = (req, res, next) => subida(req, res, (error) => {
  if (!error) return next();
  if (!(error instanceof multer.MulterError)) return next(error);
  return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? TEXTOS.imagenPesada : TEXTOS.sinArchivo });
});

const limiteSubidas = rateLimit({
  windowMs: IMAGEN.VENTANA_MS,
  max: IMAGEN.SUBIDAS_POR_VENTANA,
  keyGenerator: (req) => String(req.user.id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: TEXTOS.demasiadasSubidas }
});

router.get('/contexto', controller.contexto);
router.put('/ajustes', administrar, controller.guardarAjustes);
router.get('/accesos', administrar, controller.listarAccesos);
router.put('/accesos/:id', administrar, controller.guardarAcceso);

router.get('/pantallas', controller.listarPantallas);
router.post('/pantallas', administrar, controller.crearPantalla);
router.put('/pantallas/:id', controller.actualizarPantalla);
router.post('/pantallas/:id/clave', administrar, controller.regenerarClave);
router.delete('/pantallas/:id', administrar, controller.eliminarPantalla);

router.get('/contenidos', controller.listarContenidos);
router.get('/contenidos/:id', controller.obtenerContenido);
router.post('/contenidos', controller.crearContenido);
router.put('/contenidos/:id', controller.actualizarContenido);
router.patch('/contenidos/:id', controller.activarContenido);
router.post('/contenidos/:id/duplicar', controller.duplicarContenido);
router.post('/contenidos/:id/mover', controller.moverContenido);
router.delete('/contenidos/:id', controller.eliminarContenido);

router.get('/cumpleanos', controller.listarCumpleanos);
router.post('/cumpleanos', controller.crearCumpleanos);
router.post('/cumpleanos/importar', controller.importarCumpleanos);
router.put('/cumpleanos/:id', controller.actualizarCumpleanos);
router.delete('/cumpleanos/:id', controller.eliminarCumpleanos);

router.post('/subir', limiteSubidas, recibirImagen, controller.subirImagen);

module.exports = router;
