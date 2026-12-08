// src/modules/tickets/services/ticketService.js
// Reportar y consultar. Los cambios de estado viven en flujoService.
const db = require('../../../config/database');
const calendarioService = require('../../../core/calendario/calendarioService');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero, idObligatorio, idOpcional, validarTelefono } = require('../../../core/utils/validar');
const catalogo = require('../repositories/catalogoRepository');
const tickets = require('../repositories/ticketRepository');
const alcance = require('./alcanceService');
const archivos = require('./archivoService');
const avisos = require('./avisosService');
const parametros = require('../parametros');
const ordenPdf = require('./ordenPdfService');
const supabaseStorage = require('../../../core/files/supabaseStorage');
const reglas = require('../reglas');
const { PERMISO, ESTADO, ABIERTOS, EN_MANOS_DE_IT, IMPACTOS, PRIORIDADES, CANALES, NOMBRE_ESTADO } = require('../constantes');

const CLAVE = /^[A-Za-z0-9_-]{8,80}$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const noExiste = () => new ErrorDeNegocio('Ese ticket no existe o no puedes verlo.', 404);

// Lo que no ve quien solo sigue el ticket de otra persona.
const PRIVADOS = ['telefono', 'anydesk', 'ubicacion', 'descripcion', 'firma_url', 'firma_nombre'];
const reservar = (t) => ({ ...t, ...Object.fromEntries(PRIVADOS.map(c => [c, null])) });

const texto = (valor, max) => String(valor ?? '').trim().slice(0, max);

function obligatorio(valor, max, mensaje) {
  const limpio = texto(valor, max + 1);
  if (!limpio) throw new ErrorDeNegocio(mensaje, 400);
  if (limpio.length > max) throw new ErrorDeNegocio(`Ese texto no puede tener más de ${max} caracteres.`, 400);
  return limpio;
}

function anydeskValido(valor) {
  const limpio = texto(valor, 30);
  if (limpio && !/^[0-9A-Za-z@._ -]+$/.test(limpio)) throw new ErrorDeNegocio('El número de AnyDesk solo lleva números o su alias.', 400);
  return limpio || null;
}

class TicketService {
  // Lo que necesitan las pantallas para armar el formulario y saber qué mostrar.
  async formulario(usuario) {
    const [sedes, areas, categorias, listas, prioridades, perfil, persona] = await Promise.all([
      catalogo.sedes(), catalogo.areas(), catalogo.categorias(), catalogo.listas(), catalogo.prioridades(),
      catalogo.perfil(usuario.id), alcance.persona(usuario)
    ]);
    const sedeId = (perfil && perfil.sede_id) || await catalogo.sedeDeSuTienda(usuario.id);
    return {
      sedes: sedes.map(s => ({ ...s, areas: areas.filter(a => a.sede_id === s.id).map(a => ({ id: a.id, nombre: a.nombre })) })),
      categorias,
      prioridades,
      listas: listas.reduce((m, l) => ({ ...m, [l.lista]: [...(m[l.lista] || []), { id: l.id, texto: l.texto }] }), {}),
      contacto: { ...(perfil || {}), sede_id: sedeId },
      persona,
      equipo: persona.equipo || persona.coordina ? await catalogo.equipo() : []
    };
  }

  async personas(usuario, { q }) {
    const persona = await alcance.persona(usuario);
    if (!persona.equipo && !persona.configura) throw new ErrorDeNegocio('Solo el equipo IT puede crear tickets a nombre de otra persona.', 403);
    const busqueda = texto(q, 60);
    return busqueda.length < 2 ? [] : catalogo.personas(busqueda);
  }

  similares({ sedeId, categoriaId }, usuario) {
    const sede = aEntero(sedeId);
    const categoria = aEntero(categoriaId);
    return sede && categoria ? tickets.similares(sede, categoria, usuario.id) : [];
  }

  async crear(usuario, datos, files, { idempotencyKey } = {}) {
    if (!alcance.tiene(usuario, PERMISO.REPORTAR)) throw new ErrorDeNegocio('No tienes permiso para reportar.', 403);
    if (!CLAVE.test(String(idempotencyKey || ''))) throw new ErrorDeNegocio('No se pudo identificar el envío. Recarga la página e inténtalo de nuevo.', 400);
    const llave = `tkt-crear:${usuario.id}:${idempotencyKey}`;
    const previa = await tickets.resultadoDe(llave);
    if (previa) return { ...(await this.detalle(usuario, previa.ticketId)), repetido: true };

    const persona = await alcance.persona(usuario);
    const config = await parametros.valores();
    const valores = await this._validar(usuario, persona, datos);
    archivos.validar(files, { max: config.fotos_por_envio });
    if (!persona.equipo && await tickets.reportesRecientes(usuario.id) >= config.reportes_por_usuario) {
      throw new ErrorDeNegocio('Llegaste al máximo de reportes de las últimas 24 horas. Llama a IT si es urgente.', 429);
    }

    const { categoria, sede } = valores;
    const porAprobar = Boolean(categoria.requiere_aprobacion);
    const codigo = porAprobar ? null : (categoria.tipo === 'falla' ? reglas.prioridadDeFalla(valores.impacto, valores.varios) : categoria.prioridad);
    const prioridad = (await catalogo.prioridades()).find(p => p.codigo === codigo) || null;
    const cfg = await calendarioService.cargar();
    const ahora = reglas.ahora();
    const { venceTomar, venceResolver } = reglas.plazos(cfg, ahora, categoria, prioridad);
    const tomar = valores.tomar && !porAprobar;
    const anterior = idOpcional(datos.relacionadoCon, 'Ticket anterior');
    if (anterior) await this.cargar(usuario, anterior);

    const subidos = await archivos.subir(files);
    let id;
    let correlativo;
    try {
      await db.transaccion(async (tx) => {
        correlativo = await tickets.siguienteCorrelativo(tx, Number(ahora.slice(0, 4)));
        id = await tickets.insertar(tx, {
          correlativo, categoria_id: categoria.id, sede_id: sede.id, area_id: valores.areaId, ubicacion: valores.ubicacion,
          asunto: valores.asunto, descripcion: valores.descripcion, impacto: valores.impacto, varios_afectados: valores.varios ? 1 : 0,
          prioridad: codigo, estado: porAprobar ? ESTADO.POR_APROBAR : (tomar ? ESTADO.EN_ATENCION : ESTADO.NUEVO),
          solicitante_id: valores.solicitanteId, solicitante_nombre: valores.solicitanteNombre, creado_por: usuario.id,
          canal: valores.canal, telefono: valores.telefono, anydesk: valores.anydesk, necesita_para: valores.necesitaPara,
          tecnico_id: tomar ? usuario.id : null, tomado_en: tomar ? ahora : null,
          vence_tomar: venceTomar, vence_resolver: venceResolver, relacionado_con: anterior
        });
        const aNombre = valores.solicitanteId !== usuario.id;
        const apertura = await tickets.insertarEvento(tx, {
          ticketId: id, tipo: 'apertura', usuarioId: usuario.id,
          texto: aNombre ? `Creó el ticket a nombre de ${valores.solicitanteNombre}.` : 'Reportó el ticket.'
        });
        await tickets.insertarArchivos(tx, id, apertura, 'reporte', subidos, usuario.id);
        if (tomar) await tickets.insertarEvento(tx, { ticketId: id, tipo: 'toma', usuarioId: usuario.id, texto: 'Tomó el ticket.' });
        if (valores.solicitanteId === usuario.id) await catalogo.guardarPerfil(tx, usuario.id, valores);
        await tickets.registrarOperacion(tx, llave, 'tickets.crear', { ticketId: id });
      });
    } catch (error) {
      await archivos.descartar(subidos);
      if (error && error.code === 'ER_DUP_ENTRY') {
        const ganadora = await tickets.resultadoDe(llave);
        if (ganadora) return { ...(await this.detalle(usuario, ganadora.ticketId)), repetido: true };
      }
      throw error;
    }

    const destinatarios = porAprobar ? await catalogo.aprobadores() : (tomar ? [] : await avisos.equipoParaNuevo(codigo));
    await avisos.cambio({
      ticketId: id, actorId: usuario.id, tipo: porAprobar ? 'ticket_por_aprobar' : 'ticket_nuevo', destinatarios,
      involucrados: [usuario.id, valores.solicitanteId], nivel: codigo === 'urgente' ? 'alerta' : 'info',
      mensaje: porAprobar
        ? `Compra por aprobar ${correlativo}: «${valores.asunto}» (${valores.solicitanteNombre}).`
        : `Nuevo ticket ${correlativo}${codigo === 'urgente' ? ' URGENTE' : ''}: «${valores.asunto}» en ${sede.nombre}.`
    });
    return { ...(await this.detalle(usuario, id)), repetido: false };
  }

  async _validar(usuario, persona, datos) {
    const categoria = await catalogo.categoria(idObligatorio(datos.categoriaId, 'Categoría'));
    if (!categoria) throw new ErrorDeNegocio('Esa categoría ya no está disponible.', 400);
    const sede = await catalogo.sede(idObligatorio(datos.sedeId, 'Sede'));
    if (!sede) throw new ErrorDeNegocio('Esa sede ya no está disponible.', 400);
    const areaId = idOpcional(datos.areaId, 'Área');
    if (areaId && !(await catalogo.areaDeSede(areaId, sede.id))) throw new ErrorDeNegocio('Esa área no corresponde a la sede.', 400);

    const falla = categoria.tipo === 'falla';
    const impacto = falla ? String(datos.impacto || '') : null;
    if (falla && !IMPACTOS.includes(impacto)) throw new ErrorDeNegocio('Indica cuánto te afecta.', 400);
    const telefono = obligatorio(datos.telefono, 30, 'Escribe un teléfono para contactarte.');
    validarTelefono(telefono);
    const anydesk = anydeskValido(datos.anydesk);
    if (falla && sede.atencion === 'remota' && !anydesk) throw new ErrorDeNegocio('En tu sede se atiende de forma remota: escribe tu número de AnyDesk.', 400);
    const necesitaPara = !falla && datos.necesitaPara ? String(datos.necesitaPara) : null;
    if (necesitaPara && (!FECHA.test(necesitaPara) || Number.isNaN(Date.parse(necesitaPara)))) throw new ErrorDeNegocio('La fecha en que se necesita no es válida.', 400);

    let solicitante = { id: usuario.id, nombre: usuario.nombre };
    let canal = 'portal';
    const otraPersona = idOpcional(datos.solicitanteId, 'Persona');
    const nombreLibre = texto(datos.solicitanteNombre, 150);
    if ((otraPersona && otraPersona !== usuario.id) || nombreLibre) {
      if (!persona.equipo) throw new ErrorDeNegocio('Solo el equipo IT puede crear tickets a nombre de otra persona.', 403);
      if (otraPersona) {
        solicitante = await catalogo.usuarioActivo(otraPersona);
        if (!solicitante) throw new ErrorDeNegocio('Esa persona ya no está disponible.', 400);
      } else {
        solicitante = { id: null, nombre: nombreLibre };
      }
      canal = CANALES.includes(datos.canal) ? datos.canal : 'llamada';
    }

    return {
      categoria, sede, sedeId: sede.id, areaId, impacto, telefono, anydesk, necesitaPara, canal,
      ubicacion: texto(datos.ubicacion, 160) || null,
      asunto: obligatorio(datos.asunto, 120, 'Escribe un asunto corto.'),
      descripcion: obligatorio(datos.descripcion, 4000, 'Describe lo que pasa o lo que necesitas.'),
      varios: falla && (datos.variosAfectados === true || datos.variosAfectados === 'true' || datos.variosAfectados === '1'),
      solicitanteId: solicitante.id, solicitanteNombre: solicitante.nombre,
      tomar: persona.equipo && (datos.tomar === true || datos.tomar === 'true' || datos.tomar === '1')
    };
  }

  // El ticket y la relación de la persona con él; 404 si no puede verlo (no se confirma que exista).
  async cargar(usuario, id) {
    const ticket = await tickets.obtener(id);
    if (!ticket) throw noExiste();
    const [persona, afectado, config] = await Promise.all([alcance.persona(usuario), tickets.esAfectado(id, usuario.id), parametros.valores()]);
    const reabrible = reglas.dentroDeReapertura(reglas.ahora(), ticket.cerrado_en, config.dias_reapertura);
    const relacion = alcance.relacion(persona, usuario, ticket, { afectado, reabrible });
    if (!relacion.ve) throw noExiste();
    return { ticket, relacion, config };
  }

  // La orden en PDF: la ve IT y quien reportó.
  async orden(usuario, id) {
    const { ticket, relacion } = await this.cargar(usuario, id);
    if (!reglas.permite('orden', relacion, ticket.estado)) throw noExiste();
    const [causa, visitas] = await Promise.all([ticket.causa_id ? catalogo.textoDe(ticket.causa_id) : null, tickets.visitas(id)]);
    const visita = visitas.filter(v => ['programada', 'hecha'].includes(v.situacion)).map(v => v.programada_para).sort().pop() || null;
    let firma = null;
    if (ticket.firma_url) {
      try { firma = await supabaseStorage.tickets.descargar(ticket.firma_url); } catch (error) {
        throw new ErrorDeNegocio('No se pudo leer la firma guardada. Intenta de nuevo en unos minutos.', 503);
      }
    }
    return { nombre: `${ticket.correlativo}.pdf`, pdf: await ordenPdf.generar({ ticket, causa, visita, firma }) };
  }

  async detalle(usuario, id) {
    const { ticket, relacion, config } = await this.cargar(usuario, id);
    const interno = relacion.equipo || relacion.coordina;
    const [eventos, lista, visitas, [vista], anteriores, equipo] = await Promise.all([
      tickets.eventos(id, interno),
      tickets.archivos(id, interno || (relacion.aprueba && Boolean(ticket.requiere_aprobacion))),
      tickets.visitas(id),
      this._conSemaforo([ticket], config),
      interno && ticket.solicitante_id ? tickets.listar({ solicitanteId: ticket.solicitante_id, exceptoId: id, limite: 5 }) : [],
      relacion.coordina ? catalogo.equipo() : []
    ]);
    const confirmarAntes = ticket.estado === ESTADO.RESUELTO
      ? reglas.venceConfirmacion(await calendarioService.cargar(), ticket.resuelto_en, config.dias_cierre_automatico) : null;
    const sigue = relacion.soloSigue;
    const enlaces = await Promise.all([vista.duplicado_de, vista.relacionado_con].map(x => (x ? tickets.referencia(x) : null)));
    const reabrirHasta = ticket.estado === ESTADO.CERRADO && relacion.reabrible ? reglas.finDeReapertura(ticket.cerrado_en, config.dias_reapertura) : null;
    return {
      ticket: {
        ...(sigue ? reservar(vista) : vista), confirmar_antes: confirmarAntes, reabrir_hasta: reabrirHasta,
        principal: enlaces[0], anterior: enlaces[1]
      },
      eventos: sigue
        ? eventos.filter(e => !['comentario', 'otra_fecha', 'reapertura'].includes(e.tipo)).map(e => (e.tipo === 'cierre' ? { ...e, texto: 'El ticket se cerró.' } : e))
        : eventos,
      archivos: sigue ? [] : lista,
      visitas,
      anteriores: anteriores.map(t => ({ id: t.id, correlativo: t.correlativo, asunto: t.asunto, estado: t.estado })),
      equipo,
      // En una sede remota no hay visitas que programar.
      acciones: reglas.accionesPosibles(relacion, ticket.estado).filter(a => !(a === 'programar_visita' && ticket.atencion === 'remota'))
    };
  }

  async _conSemaforo(filas, config, ahora = reglas.ahora()) {
    const [cfg, prioridades] = await Promise.all([calendarioService.cargar(), catalogo.prioridades()]);
    return filas.map((t) => {
      const p = prioridades.find(x => x.codigo === t.prioridad);
      const total = p ? (t.estado === ESTADO.NUEVO ? p.minutos_tomar : p.minutos_resolver) : 0;
      return {
        ...t,
        estado_nombre: NOMBRE_ESTADO[t.estado],
        semaforo: reglas.semaforo(cfg, ahora, t, total, config.porcentaje_por_vencer)
      };
    });
  }

  async listar(usuario, query) {
    const persona = await alcance.persona(usuario);
    const vista = query.vista || 'mios';
    const estado = String(query.estado || '');
    const filtros = {};
    if (vista === 'bandeja') {
      if (!persona.equipo && !persona.coordina) throw new ErrorDeNegocio('La bandeja es del equipo IT.', 403);
      const pestana = String(query.pestana || 'abiertos');
      if (pestana === 'sin_tomar') filtros.estados = [ESTADO.NUEVO];
      else if (pestana === 'mios') { filtros.estados = EN_MANOS_DE_IT; filtros.tecnicoId = usuario.id; }
      else if (pestana === 'cerrados') filtros.estados = [ESTADO.RESUELTO, ESTADO.CERRADO, ESTADO.ANULADO];
      else filtros.estados = [ESTADO.NUEVO, ...EN_MANOS_DE_IT];
      if (query.sedeId === 'remotas') filtros.remotas = true;
      else filtros.sedeId = aEntero(query.sedeId);
      filtros.categoriaId = aEntero(query.categoriaId);
      filtros.prioridad = PRIORIDADES.includes(query.prioridad) ? query.prioridad : null;
      if (query.tecnicoId === 'sin') filtros.sinTecnico = true;
      else if (aEntero(query.tecnicoId)) filtros.tecnicoId = aEntero(query.tecnicoId);
      if (NOMBRE_ESTADO[estado]) filtros.estados = [estado];
      filtros.q = texto(query.q, 60) || null;
    } else if (vista === 'compras') {
      if (!persona.aprueba) throw new ErrorDeNegocio('No tienes permiso para aprobar compras.', 403);
      filtros.soloCompras = true;
      filtros.soloRechazadas = estado === 'rechazadas';
      if (estado === 'aprobadas') filtros.estados = [ESTADO.NUEVO, ...EN_MANOS_DE_IT, ESTADO.RESUELTO, ESTADO.CERRADO];
      else filtros.estados = estado === 'rechazadas' ? [ESTADO.ANULADO] : [ESTADO.POR_APROBAR];
    } else {
      filtros.mios = usuario.id;
      if (estado === 'abiertos') filtros.estados = [...ABIERTOS, ESTADO.RESUELTO];
      else if (estado === 'cerrados') filtros.estados = [ESTADO.CERRADO, ESTADO.ANULADO];
      filtros.q = texto(query.q, 60) || null;
    }
    let filas = await tickets.listar(filtros);
    if (vista === 'mios') filas = filas.map(t => (t.solicitante_id === usuario.id || t.creado_por === usuario.id ? t : reservar(t)));
    return this._conSemaforo(filas, await parametros.valores());
  }

  async resumen(usuario) {
    const persona = await alcance.persona(usuario);
    const mios = await tickets.listar({ mios: usuario.id, estados: [...ABIERTOS, ESTADO.RESUELTO] });
    const respuesta = {
      mios: {
        abiertos: mios.length,
        por_confirmar: mios.filter(t => t.estado === ESTADO.RESUELTO && t.solicitante_id === usuario.id).length
      }
    };
    if (persona.equipo || persona.coordina || persona.aprueba) {
      const c = await tickets.contadores();
      if (persona.equipo || persona.coordina) respuesta.bandeja = c;
      if (persona.aprueba) respuesta.compras = { pendientes: c.por_aprobar };
    }
    return respuesta;
  }

  // Lo que el formulario anuncia antes de enviar: prioridad y para cuándo.
  async plazo(query) {
    const categoria = await catalogo.categoria(idObligatorio(query.categoriaId, 'Categoría'));
    if (!categoria) throw new ErrorDeNegocio('Esa categoría ya no está disponible.', 400);
    if (categoria.requiere_aprobacion) return { requiereAprobacion: true };
    const falla = categoria.tipo === 'falla';
    if (falla && !IMPACTOS.includes(query.impacto)) return {};
    const codigo = falla ? reglas.prioridadDeFalla(query.impacto, query.varios === '1') : categoria.prioridad;
    const prioridad = (await catalogo.prioridades()).find(p => p.codigo === codigo) || null;
    const { venceTomar, venceResolver } = reglas.plazos(await calendarioService.cargar(), reglas.ahora(), categoria, prioridad);
    return { prioridad: codigo, minutosTomar: prioridad ? prioridad.minutos_tomar : null, venceTomar, venceResolver };
  }

  // Los días de un mes para elegir la visita: cuáles son laborales y en qué horario.
  async disponibilidad(usuario, { mes }) {
    const persona = await alcance.persona(usuario);
    if (!persona.equipo && !persona.coordina) throw new ErrorDeNegocio('La agenda es del equipo IT.', 403);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(mes))) throw new ErrorDeNegocio('Indica el mes.', 400);
    const cfg = await calendarioService.cargar();
    const [anio, numero] = mes.split('-').map(Number);
    const total = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
    return {
      ahora: reglas.ahora(),
      dias: Array.from({ length: total }, (_, i) => {
        const fecha = `${mes}-${String(i + 1).padStart(2, '0')}`;
        return { fecha, ...reglas.horarioDe(cfg, fecha) };
      })
    };
  }

  async agenda(usuario, query) {
    const persona = await alcance.persona(usuario);
    if (!persona.equipo && !persona.coordina) throw new ErrorDeNegocio('La agenda es del equipo IT.', 403);
    const { desde, hasta } = query;
    if (!FECHA.test(String(desde)) || !FECHA.test(String(hasta)) || hasta < desde) throw new ErrorDeNegocio('Indica un rango de fechas válido.', 400);
    return tickets.agenda({ desde, hasta, tecnicoId: aEntero(query.tecnicoId), sedeId: aEntero(query.sedeId) });
  }
}

module.exports = new TicketService();
module.exports.noExiste = noExiste;
module.exports.obligatorio = obligatorio;
module.exports.anydeskValido = anydeskValido;
module.exports.CLAVE = CLAVE;
