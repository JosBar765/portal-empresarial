// src/core/notifications/notificacionService.js
// Centro de notificaciones: cada notificación pertenece a un módulo (`modulo`) y se guarda por usuario (se purgan
// a los 30 días de emitidas); se empuja en vivo a la sala personal `usuario:<id>` de cada destinatario.
const notificacionRepository = require('./notificacionRepository');
const socketManager = require('../websocket/socketManager');
const pushService = require('./pushService');
const alcanceRepository = require('./alcanceRepository');
const { MODULOS } = require('../permissions/modulesCatalog');
const { ErrorDeNegocio } = require('../utils/erroresHttp');

const POR_PAGINA = 20;
const MAX_MENSAJE = 500; // ancho de `notificaciones.mensaje`

// Un texto que no cabe haría fallar el INSERT y nadie recibiría el aviso. Se cuenta por caracteres, no por unidades UTF-16.
function recortar(mensaje) {
  const letras = Array.from(String(mensaje));
  return letras.length > MAX_MENSAJE ? `${letras.slice(0, MAX_MENSAJE - 1).join('')}…` : mensaje;
}

// El módulo debe existir en el catálogo del portal.
function validarModulo(modulo) {
  if (!MODULOS.some(m => m.id === modulo)) throw new ErrorDeNegocio('El módulo de las notificaciones no es válido.');
  return modulo;
}

class NotificacionService {
  async registrar(usuariosIds, datos) {
    validarModulo(datos.modulo);
    const porUsuario = await notificacionRepository.crearParaUsuarios([...new Set(usuariosIds)], { ...datos, mensaje: recortar(datos.mensaje) });
    porUsuario.forEach((notificacion, usuarioId) => socketManager.sendToRooms([`usuario:${usuarioId}`], 'notificacion_nueva', notificacion));
    pushService.enviar(datos.modulo, datos.tipo, porUsuario); // sin esperar: el push nunca frena la operación
  }

  async obtener(usuarioId, id) {
    const notificacion = await notificacionRepository.obtener(usuarioId, id);
    if (!notificacion) throw new ErrorDeNegocio('Ese aviso ya no está disponible.', 404);
    return notificacion;
  }

  async listar(usuarioId, { modulo, limite, desplazamiento }) {
    validarModulo(modulo);
    const limiteSeguro = Math.min(Math.max(Number(limite) || POR_PAGINA, 1), 50);
    const desde = Math.max(Number(desplazamiento) || 0, 0);
    const filas = await notificacionRepository.listar(usuarioId, modulo, limiteSeguro + 1, desde);
    const filtrada = await alcanceRepository.activo(usuarioId, modulo);
    const fuera = filtrada ? await notificacionRepository.fueraDeSeleccion(usuarioId, modulo) : [];
    return {
      notificaciones: filas.slice(0, limiteSeguro),
      hayMas: filas.length > limiteSeguro,
      noLeidas: await notificacionRepository.contarNoLeidas(usuarioId, modulo),
      filtrada,
      fuera: fuera.map(f => ({ tiendaId: f.tienda_id, tienda: f.tienda, asesorId: f.asesor_id, asesor: f.asesor, noLeidas: Number(f.n) }))
    };
  }

  marcarLeida(usuarioId, id) {
    return notificacionRepository.marcarLeida(usuarioId, id);
  }

  purgarAntiguas(dias) {
    return notificacionRepository.purgarAntiguas(dias);
  }

  marcarTodasLeidas(usuarioId, modulo) {
    return notificacionRepository.marcarTodasLeidas(usuarioId, validarModulo(modulo));
  }

  // { vales: 3, admin: 0 }: las no leídas de cada módulo.
  async resumen(usuarioId) {
    const filas = await notificacionRepository.contarNoLeidasPorModulo(usuarioId);
    return Object.fromEntries(MODULOS.map(m => [m.id, Number((filas.find(f => f.modulo === m.id) || {}).n || 0)]));
  }
}

module.exports = new NotificacionService();
