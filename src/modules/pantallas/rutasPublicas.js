// src/modules/pantallas/rutasPublicas.js
// La televisión: sin sesión, solo lectura, se abre con /tv/<pantalla>. app.js la monta antes de authenticateJWT.
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('./controllers/televisionController');
const { TELEVISION, TEXTOS } = require('./constantes');

const CARPETA = path.join(__dirname, '../../../public/tv');
const router = express.Router();

// Holgado: varias televisiones de la planta salen por la misma IP.
const limite = rateLimit({
  windowMs: TELEVISION.VENTANA_MS,
  max: TELEVISION.CONSULTAS_POR_VENTANA,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: TEXTOS.demasiadasConsultas }
});

router.use('/tv', express.static(CARPETA));
router.get('/tv/:slug', (req, res) => res.sendFile(path.join(CARPETA, 'index.html')));
router.get('/api/tv/:slug', limite, controller.pantalla);

module.exports = router;
