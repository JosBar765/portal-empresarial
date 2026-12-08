// src/modules/tickets/services/equipoService.js
// Aviso general (para que no lleguen veinte reportes de la misma caída) y ausencias del equipo IT.
const db = require('../../../config/database');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { idObligatorio, idOpcional } = require('../../../core/utils/validar');
const catalogo = require('../repositories/catalogoRepository');
const equipo = require('../repositories/equipoRepository');
const tickets = require('../repositories/ticketRepository');
const alcance = require('./alcanceService');
const avisos = require('./avisosService');
const reglas = require('../reglas');
const { EN_MANOS_DE_IT } = require('../constantes');

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const fechaValida = (v) => FECHA.test(String(v)) && !Number.isNaN(Date.parse(v));

class EquipoService {
  async _it(usuario) {
    const persona = await alcance.persona(usuario);
    if (!persona.equipo && !persona.coordina && !persona.configura) throw new ErrorDeNegocio('Eso lo hace el equipo IT.', 403);
    // Quien configura el módulo maneja las ausencias como quien coordina.
    return { ...persona, coordina: persona.coordina || persona.configura };
  }

  avisos() {
    return equipo.avisosVigentes();
  }

  async publicarAviso(usuario, datos) {
    await this._it(usuario);
    const mensaje = String(datos.mensaje || '').trim();
    if (!mensaje || mensaje.length > 300) throw new ErrorDeNegocio('Escribe el aviso (hasta 300 caracteres).', 400);
    const sedeId = idOpcional(datos.sedeId, 'Sede');
    if (sedeId && !(await catalogo.sede(sedeId))) throw new ErrorDeNegocio('Esa sede ya no está disponible.', 400);
    // «2026-12-10» (todo el día) o «2026-12-10 14:00».
    const [dia, hora = '23:59'] = String(datos.hasta || '').trim().split(' ');
    const hasta = `${dia} ${hora}:00`;
    if (!fechaValida(dia) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora) || reglas.aMs(hasta) <= reglas.aMs(reglas.ahora())) {
      throw new ErrorDeNegocio('Indica hasta cuándo se muestra el aviso.', 400);
    }
    const falla = datos.tipo === 'falla';
    const creado = await equipo.crearAviso({ mensaje, tipo: falla ? 'falla' : 'informativo', sedeId, hasta, usuarioId: usuario.id });
    await avisos.general({ avisoId: creado.insertId, actorId: usuario.id, destinatarios: await equipo.destinatarios(sedeId), mensaje: `Aviso de IT: ${mensaje}`, falla });
    return equipo.avisosVigentes();
  }

  async quitarAviso(usuario, id) {
    await this._it(usuario);
    if (!(await equipo.retirarAviso(id))) throw new ErrorDeNegocio('Ese aviso ya no está publicado.', 404);
    return equipo.avisosVigentes();
  }

  async ausencias(usuario) {
    await this._it(usuario);
    return equipo.ausenciasVigentes();
  }

  // Cada quien registra la suya; coordinación, la de cualquiera y puede pasar sus tickets abiertos a otra persona.
  async registrarAusencia(usuario, datos) {
    const persona = await this._it(usuario);
    const usuarioId = idOpcional(datos.usuarioId, 'Persona') || usuario.id;
    const reasignarA = idOpcional(datos.reasignarA, 'Técnico');
    if ((usuarioId !== usuario.id || reasignarA) && !persona.coordina) throw new ErrorDeNegocio('Eso lo hace quien coordina.', 403);
    const ausente = await catalogo.tecnico(usuarioId);
    if (!ausente || !ausente.activo) throw new ErrorDeNegocio('Esa persona no está en el equipo IT.', 400);
    const { desde, hasta } = datos;
    if (!fechaValida(desde) || !fechaValida(hasta) || hasta < desde || hasta < reglas.ahora().slice(0, 10)) {
      throw new ErrorDeNegocio('Indica un rango de fechas válido.', 400);
    }
    let destino = null;
    if (reasignarA) {
      destino = await catalogo.tecnico(reasignarA);
      if (!destino || !destino.activo || reasignarA === usuarioId) throw new ErrorDeNegocio('Elige a otra persona del equipo para sus tickets.', 400);
    }
    const abiertos = destino ? await tickets.listar({ tecnicoId: usuarioId, estados: EN_MANOS_DE_IT, limite: 500 }) : [];
    const movidos = [];
    await db.transaccion(async (tx) => {
      await equipo.crearAusencia(tx, usuarioId, desde, hasta);
      for (const t of abiertos) {
        if (!(await tickets.actualizarSi(tx, t.id, { estado: t.estado, tecnicoId: usuarioId }, { tecnico_id: reasignarA }))) continue;
        await tickets.pasarVisita(tx, t.id, reasignarA);
        await tickets.insertarEvento(tx, { ticketId: t.id, usuarioId: usuario.id, tipo: 'asignacion', texto: `Asignó el ticket a ${destino.nombre}.` });
        movidos.push(t);
      }
    });
    for (const t of movidos) {
      await avisos.cambio({
        ticketId: t.id, actorId: usuario.id, tipo: 'ticket_asignado', destinatarios: [reasignarA], involucrados: [usuarioId, t.solicitante_id],
        mensaje: `Te asignaron ${t.correlativo}: «${t.asunto}».`
      });
    }
    return { ausencias: await equipo.ausenciasVigentes(), reasignados: movidos.length };
  }

  async quitarAusencia(usuario, id) {
    const persona = await this._it(usuario);
    const ausencia = await equipo.ausencia(idObligatorio(id));
    if (!ausencia) throw new ErrorDeNegocio('Esa ausencia ya no existe.', 404);
    if (ausencia.usuario_id !== usuario.id && !persona.coordina) throw new ErrorDeNegocio('Eso lo hace quien coordina.', 403);
    await equipo.quitarAusencia(ausencia.id);
    return equipo.ausenciasVigentes();
  }
}

module.exports = new EquipoService();
