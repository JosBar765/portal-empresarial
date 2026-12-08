// src/app.js
const express = require('express');
const multer = require('multer');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');
const config = require('./config/env');
const csp = require('./core/seguridad/csp');
const authRoutes = require('./core/auth/authRoutes');
const tokenService = require('./core/auth/tokenService');
const { authenticateJWT, requireAuth, requirePermission, requireModuleAccess } = require('./core/permissions/permissionMiddleware');
const { MODULOS } = require('./core/permissions/modulesCatalog');
const maintenanceGate = require('./core/permissions/maintenanceMiddleware');
const { destinoSeguro } = require('./core/permissions/destinoLogin');
const valeRoutes = require('./modules/vales/routes');
const atrasoWatcher = require('./modules/vales/atrasoWatcher');
const vigenciaWatcher = require('./modules/vales/vigenciaWatcher');
const adjuntosWatcher = require('./modules/vales/adjuntosWatcher');
const borradorWatcher = require('./modules/vales/borradorWatcher');
const borradorViaticosWatcher = require('./modules/viaticos/borradorWatcher');
const rechazoViaticosWatcher = require('./modules/viaticos/rechazoWatcher');
const retencionArchivosWatcher = require('./modules/vales/retencionArchivosWatcher');
const retencionFotosIncidenciasWatcher = require('./modules/incidencias/retencionFotosWatcher');
const proyectosWatcher = require('./modules/proyectos/proyectosWatcher');
const notificacionLimpieza = require('./core/notifications/notificacionLimpieza');
const adminRoutes = require('./modules/admin/routes');
const promptsRoutes = require('./modules/prompts/routes');
const viaticosRoutes = require('./modules/viaticos/routes');
const incidenciasRoutes = require('./modules/incidencias/routes');
const ticketsRoutes = require('./modules/tickets/routes');
const ticketsCierreWatcher = require('./modules/tickets/cierreWatcher');
const tiemposRoutes = require('./modules/tiempos/routes');
const proyectosRoutes = require('./modules/proyectos/routes');
const pantallasRoutes = require('./modules/pantallas/routes');
const rutasTelevision = require('./modules/pantallas/rutasPublicas');
const { LIMITE_CUERPO: LIMITE_CUERPO_PANTALLAS } = require('./modules/pantallas/constantes');
const notificacionRoutes = require('./core/notifications/notificacionRoutes');
const { MENSAJE_INTERNO } = require('./core/utils/erroresHttp');

const app = express();

// Detrás del proxy inverso del hosting, req.ip es la IP del proxy salvo que se
// le indique cuántos saltos confiar (TRUST_PROXY; 0 = sin proxy): sin esto
// todos los clientes comparten IP en los limitadores de intentos.
if (config.trustProxy > 0) {
  app.set('trust proxy', config.trustProxy);
}

// Cabeceras de seguridad HTTP (X-Frame-Options, X-Content-Type-Options, etc.) y política de seguridad de contenido (src/core/seguridad/csp.js):
// scripts solo de este sitio, del CDN de los íconos y los que ya están en los HTML (por hash); sin unsafe-inline ni unsafe-eval en scripts.
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: csp.directivas({ carpetaPublica: path.join(__dirname, '../public'), urlAlmacenamiento: config.supabase.url })
  }
}));

// Middlewares para parsear cuerpos de solicitudes y cookies. Límite
// explícito de tamaño de body (el default de Express ya es 100kb, esto
// solo lo deja documentado) — los uploads de archivos van aparte, por
// multer, con su propio límite.
// Pantallas guarda tablas pegadas de Excel: su límite va antes del general.
app.use('/api/pantallas', express.json({ limit: LIMITE_CUERPO_PANTALLAS }));
app.use(express.json({ limit: '200kb' }));
app.use(express.urlencoded({ extended: true, limit: '200kb' }));
app.use(cookieParser());

// -------------------------------------------------------------------------
// 1. Recursos Públicos (No requieren sesión activa)
// -------------------------------------------------------------------------
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));
app.use('/css', express.static(path.join(__dirname, '../public/css')));
app.use('/js', express.static(path.join(__dirname, '../public/js')));

// Si ya hay una sesión válida, /login redirige al dashboard en vez de
// mostrar el formulario — corre antes del estático para cubrir también
// /login/index.html servido directo (mismo patrón que GET '/' más abajo).
// tokenService.autenticar cuenta como sesión viva también una que solo tiene
// refresh token válido (access vencido), para no mostrar el login a alguien
// que aún tiene sesión única activa.
app.use('/login', async (req, res, next) => {
  const decoded = await tokenService.autenticar(req, res);
  if (decoded) {
    return res.redirect(destinoSeguro(req.query.destino) || '/dashboard/');
  }
  next();
});
app.use('/login', express.static(path.join(__dirname, '../public/login')));

// Avisos del sistema: el navegador pide el service worker y el manifest sin sesión. Sin caché para que una versión nueva llegue enseguida.
app.get(['/sw.js', '/manifest.webmanifest'], (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, '../public', req.path));
});

// Televisiones del módulo Pantallas: sin sesión, en /tv/<pantalla>.
app.use(rutasTelevision);

// Rutas de API de autenticación (los endpoints internos deciden si requieren token)
app.use('/api/auth.php', authRoutes);
app.use('/api/auth', authRoutes);

// Redireccionar raíz del portal a la página de login o al dashboard según corresponda
app.get('/', async (req, res) => {
  const decoded = await tokenService.autenticar(req, res);

  if (decoded) {
    return res.redirect('/dashboard/');
  }
  return res.redirect('/login/');
});

// Redireccionamiento explícito para evitar loops o accesos extraños a la carpeta /login
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login/index.html'));
});

// -------------------------------------------------------------------------
// 2. Interceptor de Seguridad Global (JWT como Única Fuente de Verdad)
// -------------------------------------------------------------------------
app.use(authenticateJWT);

// Gate de Modo Mantenimiento — corre justo después de establecerse req.user,
// antes de cualquier recurso protegido.
app.use(maintenanceGate);

// -------------------------------------------------------------------------
// 3. Recursos Protegidos (Requieren JWT válido, interceptados por authenticateJWT)
// -------------------------------------------------------------------------
// Los adjuntos/PDFs de Vales de Arte ya no se sirven desde aquí — viven en
// Supabase Storage (bucket público), ver src/core/files/supabaseStorage.js.

// Servir la carpeta de vistas protegidas del dashboard
app.use('/dashboard', express.static(path.join(__dirname, '../public/dashboard')));

// Servir la carpeta de vistas protegidas de cada módulo
// Cada módulo exige su permiso "ver" (mismo que lo muestra en el dashboard).
app.use('/modules', requireModuleAccess(MODULOS), express.static(path.join(__dirname, '../public/modules')));

// Rutas de API del módulo Vales de Arte
app.use('/api/vales', requireAuth, requirePermission('vales.ver'), valeRoutes);

// Rutas de API del panel de Administrador
app.use('/api/admin', requireAuth, requirePermission('admin.ver'), adminRoutes);

// Rutas de API del Generador de Prompts
app.use('/api/prompts', requireAuth, requirePermission('prompts.ver'), promptsRoutes);

// Rutas de API de la Calculadora de Viáticos
app.use('/api/viaticos', requireAuth, requirePermission('viaticos.ver'), viaticosRoutes);
// Rutas de API del módulo Incidencias
app.use('/api/incidencias', requireAuth, requirePermission('incidencias.ver'), incidenciasRoutes);
// Rutas de API del módulo Tickets IT
app.use('/api/tickets', requireAuth, requirePermission('tickets.ver'), ticketsRoutes);
// Calculadora de Tiempos (editar la tabla exige además tiempos.administrar)
app.use('/api/tiempos', requireAuth, requirePermission('tiempos.ver'), tiemposRoutes);
// Rutas de API del módulo Proyectos (la administración exige además proyectos.administrar)
app.use('/api/proyectos', requireAuth, requirePermission('proyectos.ver'), proyectosRoutes);

// Panel del módulo Pantallas (administrar exige además pantallas.administrar)
app.use('/api/pantallas', requireAuth, requirePermission('pantallas.ver'), pantallasRoutes);

// Centro de notificaciones (de cualquier usuario autenticado, sin permiso de módulo)
app.use('/api/notificaciones', requireAuth, notificacionRoutes);

// Vigilante de atraso — corre en el mismo proceso (monolito modular), revisa
// cada 60s qué vales acaban de cruzar su fecha_entrega y dispara la alerta
// roja una sola vez por vale.
atrasoWatcher.iniciar();
vigenciaWatcher.iniciar();
adjuntosWatcher.iniciar();
borradorWatcher.iniciar();
borradorViaticosWatcher.iniciar();
rechazoViaticosWatcher.iniciar();
retencionArchivosWatcher.iniciar();
retencionFotosIncidenciasWatcher.iniciar();
ticketsCierreWatcher.iniciar();
proyectosWatcher.iniciar();
notificacionLimpieza.iniciar();

// Estado del mantenimiento para el aviso con cuenta regresiva (segundos restantes, sin depender del reloj del cliente).
app.get('/api/mantenimiento/estado', requireAuth, (req, res) => res.json(maintenanceGate.obtenerEstado()));

// Endpoint dinámico de Módulos del Dashboard
app.get('/api/modules', requireAuth, (req, res) => {
  const user = req.user;
  const permissions = req.user.permissions || [];

  // Filtrar módulos en base a los permisos del usuario
  const userModules = MODULOS.filter(modulo => {
    return !modulo.oculto && permissions.includes(modulo.permission);
  });

  return res.json(userModules);
});

// Manejo de errores con la subida de archivos
const MENSAJES_MULTER = {
  LIMIT_FILE_SIZE: 'El archivo adjunto supera el tamaño máximo permitido (5 MB).',
  LIMIT_FILE_COUNT: 'Se adjuntaron demasiados archivos.',
  LIMIT_UNEXPECTED_FILE: 'Se recibió un archivo en un campo inesperado.'
};
// Multer lanza LIMIT_UNEXPECTED_FILE también al pasar el máximo de un campo: se explica según el campo.
const MENSAJES_EXCESO_POR_CAMPO = {
  imagenes: 'Un vale admite hasta 10 imágenes.',
  documentos: 'Un vale admite hasta 5 documentos.',
  propuesta: 'Adjunta un solo archivo de propuesta.',
  fusion: 'Adjunta un solo documento de fusión.',
  defectos: 'Una solicitud de viáticos admite hasta 20 fotos de defectos.',
  archivo: 'Adjunta un solo archivo.'
};
// Los archivos de viáticos admiten hasta 25 MB (el máximo configurable), no los 5 MB de Vales.
const MENSAJES_TAMANO_POR_CAMPO = {
  defectos: 'El archivo adjunto supera el tamaño máximo absoluto permitido (25 MB).',
  archivo: 'El archivo adjunto supera el tamaño máximo absoluto permitido (25 MB).'
};

app.use((err, req, res, next) => {
  // Solo la pila (nombre, mensaje y líneas): el objeto completo de un error de
  // mysql2 incluye el SQL con los valores.
  console.error('[Global Error Handler]', (err && err.stack) || String(err));
  if (err instanceof multer.MulterError) {
    const mensaje = err.code === 'TIPO_NO_PERMITIDO'
      ? `Formato de archivo no permitido${err.archivo ? `: ${err.archivo}` : ''}. Solo se aceptan JPG, PNG, WEBP y PDF.`
      : (err.code === 'LIMIT_UNEXPECTED_FILE' && MENSAJES_EXCESO_POR_CAMPO[err.field]) || (err.code === 'LIMIT_FILE_SIZE' && MENSAJES_TAMANO_POR_CAMPO[err.field]) || MENSAJES_MULTER[err.code] || 'No se pudo procesar el archivo adjunto.';
    return res.status(400).json({ error: mensaje });
  }
  // Errores de lectura del cuerpo: mensaje fijo, sin el texto del analizador.
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la solicitud no es un JSON válido.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
  }
  const status = err.status || 500;
  const mensaje = status < 500 ? 'No se pudo procesar la solicitud.' : MENSAJE_INTERNO;
  res.status(status).json({ error: mensaje });
});

module.exports = app;
