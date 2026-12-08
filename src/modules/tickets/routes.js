// src/modules/tickets/routes.js
// El montaje exige `tickets.ver`; quién puede cada cosa lo deciden los servicios según su relación con el ticket.
const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const c = require('./controllers/ticketController');

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (TIPOS_PERMITIDOS.includes(file.mimetype)) return cb(null, true);
    const error = new multer.MulterError('TIPO_NO_PERMITIDO');
    error.archivo = file.originalname;
    return cb(error);
  }
});
const archivos = upload.array('fotos', 10);

const limiteSubidas = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 60,
  keyGenerator: req => `tickets-subidas:${req.user.id}`,
  validate: { keyGeneratorIpFallback: false },
  message: { error: 'Hiciste muchos envíos seguidos. Espera unos minutos.' }
});

const router = express.Router();

router.get('/formulario', c.formulario);
router.get('/personas', c.personas);
router.get('/similares', c.similares);
router.get('/resumen', c.resumen);
router.get('/agenda', c.agenda);
router.get('/plazo', c.plazo);
router.get('/disponibilidad', c.disponibilidad);
router.get('/avisos', c.avisosGenerales);
router.post('/avisos', c.publicarAviso);
router.delete('/avisos/:id', c.quitarAviso);
router.get('/ausencias', c.ausencias);
router.post('/ausencias', c.registrarAusencia);
router.delete('/ausencias/:id', c.quitarAusencia);
router.get('/reporte', c.reporte);
router.get('/reporte.csv', c.reporteCsv);
router.get('/reporte.pdf', c.reportePdf);
router.get('/config', c.config);
router.post('/config/equipo', c.guardarTecnico);
router.delete('/config/equipo/:id', c.quitarTecnico);
router.post('/config/categorias', c.guardarCategoria);
router.post('/config/prioridades', c.guardarPrioridades);
router.post('/config/sedes', c.guardarSede);
router.post('/config/listas', c.guardarElemento);
router.delete('/config/listas/:id', c.quitarElemento);
router.post('/config/reglas', c.guardarReglas);
router.get('/', c.listar);
router.post('/', limiteSubidas, archivos, c.crear);
router.get('/:id', c.detalle);
router.get('/:id/orden', c.orden);

router.post('/:id/tomar', c.tomar);
router.post('/:id/asignar', c.asignar);
router.post('/:id/devolver', c.devolver);
router.post('/:id/visita', c.programarVisita);
router.post('/:id/visita-no-hecha', c.visitaNoHecha);
router.post('/:id/otra-fecha', c.otraFecha);
router.post('/:id/espera', c.espera);
router.post('/:id/reanudar', c.reanudar);
router.post('/:id/responder', c.responder);
router.post('/:id/resolver', limiteSubidas, archivos, c.resolver);
router.post('/:id/confirmar', c.confirmar);
router.post('/:id/firma', limiteSubidas, archivos, c.firmar);
router.post('/:id/sigue-fallando', c.sigueFallando);
router.post('/:id/reabrir', c.reabrir);
router.post('/:id/anular', c.anular);
router.post('/:id/duplicado', c.duplicado);
router.post('/:id/prioridad', c.prioridad);
router.post('/:id/aprobar', c.aprobar);
router.post('/:id/rechazar', c.rechazar);
router.post('/:id/contacto', c.contacto);
router.post('/:id/a-mi-tambien', c.aMiTambien);
router.post('/:id/comentarios', limiteSubidas, archivos, c.comentar);

module.exports = router;
