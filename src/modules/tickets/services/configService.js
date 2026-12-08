// src/modules/tickets/services/configService.js
// Configuración del módulo: equipo IT, categorías y plazos, sedes y áreas, listas y reglas. Solo quien configura.
// Los permisos de cada rol se muestran, pero se cambian en Administración.
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { idObligatorio, idOpcional } = require('../../../core/utils/validar');
const calendarioService = require('../../../core/calendario/calendarioService');
const catalogo = require('../repositories/catalogoRepository');
const config = require('../repositories/configRepository');
const equipoRepository = require('../repositories/equipoRepository');
const alcance = require('./alcanceService');
const parametros = require('../parametros');
const reglas = require('../reglas');
const { PRIORIDADES, PERMISO } = require('../constantes');

const LISTAS = ['motivo_espera', 'motivo_sin_visita', 'causa', 'respuesta_rapida'];
// Sin al menos uno, esas acciones no se podrían completar.
const LISTAS_OBLIGATORIAS = ['motivo_espera', 'motivo_sin_visita'];
const si = (v) => (v === true || v === 1 || v === '1' || v === 'true' ? 1 : 0);

function nombre(valor, max, mensaje) {
  const limpio = String(valor ?? '').replace(/\s+/g, ' ').trim();
  if (!limpio || limpio.length > max) throw new ErrorDeNegocio(mensaje, 400);
  return limpio;
}

// Un nombre repetido choca con la restricción de la tabla.
async function sinRepetir(operacion, mensaje) {
  try {
    return await operacion();
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new ErrorDeNegocio(mensaje, 409);
    throw error;
  }
}

class ConfigService {
  async _configura(usuario) {
    const persona = await alcance.persona(usuario);
    if (!persona.configura) throw new ErrorDeNegocio('La configuración la usa quien coordina IT.', 403);
  }

  async todo(usuario) {
    await this._configura(usuario);
    const [equipo, ausencias, categorias, prioridades, sedes, tiendas, listas, valores, cfg, roles] = await Promise.all([
      config.equipo(), equipoRepository.ausenciasVigentes(), config.categorias(), catalogo.prioridades(), config.sedes(),
      config.tiendasLibres(), catalogo.listas(), parametros.valores(), calendarioService.cargar(), config.permisosPorRol()
    ]);
    const hoy = reglas.ahora().slice(0, 10);
    return {
      equipo: equipo.map(e => ({ ...e, ausencia: ausencias.find(a => a.usuario_id === e.id) || null })),
      hoy,
      categorias,
      prioridades,
      sedes,
      tiendas,
      listas: Object.fromEntries(LISTAS.map(l => [l, listas.filter(x => x.lista === l).map(x => ({ id: x.id, texto: x.texto }))])),
      parametros: valores,
      feriados: this._feriados(cfg, hoy.slice(0, 4)),
      permisos: this._permisos(roles)
    };
  }

  _feriados(cfg, anio) {
    let total = 0;
    for (let ms = Date.parse(`${anio}-01-01`); new Date(ms).getUTCFullYear() === Number(anio); ms += 86400000) {
      const iso = new Date(ms).toISOString().slice(0, 10);
      const horario = cfg.horarios[((new Date(ms).getUTCDay() + 6) % 7) + 1];
      if (horario && horario.laboral && !reglas.esDiaLaboral(cfg, iso)) total += 1;
    }
    return { anio, total };
  }

  _permisos(filas) {
    const roles = new Map();
    for (const f of filas) {
      if (!roles.has(f.id)) roles.set(f.id, { nombre: f.nombre, codigos: new Set() });
      if (f.codigo) roles.get(f.id).codigos.add(f.codigo);
    }
    const de = (rol) => ([...roles.values()].find(r => r.nombre === rol) || { codigos: new Set() }).codigos;
    const todos = new Set([PERMISO.VER, PERMISO.REPORTAR].filter(p => [...roles.values()].every(r => r.codigos.has(p))));
    const tecnico = new Set([...de('Técnico'), ...todos]);
    const coordina = new Set([...tecnico, PERMISO.COORDINAR, PERMISO.CONFIGURAR]);
    const gerente = new Set([...de('Gerente'), ...todos]);
    // [acción, prueba sobre los permisos de la columna]
    const acciones = [
      ['Reportar y ver lo suyo', c => c.has(PERMISO.REPORTAR)],
      ['Ver la bandeja y atender', c => c.has(PERMISO.ATENDER)],
      ['Asignar, reasignar y anular', c => c.has(PERMISO.COORDINAR)],
      ['Aprobar compras', c => c.has(PERMISO.APROBAR)],
      ['Ver reporte IT', c => c.has(PERMISO.REPORTES) || c.has(PERMISO.ATENDER)],
      ['Publicar aviso general', c => c.has(PERMISO.ATENDER) || c.has(PERMISO.COORDINAR)],
      ['Configurar el módulo', c => c.has(PERMISO.CONFIGURAR)]
    ];
    const columnas = [['Cualquier usuario', todos], ['Técnico IT', tecnico], ['Coordina IT', coordina], ['Gerente', gerente]];
    return { columnas: columnas.map(c => c[0]), filas: acciones.map(([accion, puede]) => ({ accion, valores: columnas.map(c => puede(c[1])) })) };
  }

  _unicaQueCoordina(equipo, usuarioId) {
    const efectivas = equipo.filter(e => e.coordina && e.puede_atender);
    return efectivas.length === 1 && efectivas[0].id === usuarioId;
  }

  async guardarTecnico(usuario, datos) {
    await this._configura(usuario);
    const usuarioId = idObligatorio(datos.usuarioId);
    if (!(await catalogo.usuarioActivo(usuarioId))) throw new ErrorDeNegocio('Esa persona ya no tiene una cuenta activa.', 400);
    const equipo = await config.equipo();
    const coordina = si(datos.coordina);
    if (!coordina && this._unicaQueCoordina(equipo, usuarioId)) throw new ErrorDeNegocio('Debe quedar al menos una persona que coordine.', 409);
    await config.guardarTecnico(usuarioId, { coordina, avisarNuevos: si(datos.avisarNuevos) });
    return this.todo(usuario);
  }

  async quitarTecnico(usuario, id) {
    await this._configura(usuario);
    const equipo = await config.equipo();
    const persona = equipo.find(e => e.id === idObligatorio(id));
    if (!persona) throw new ErrorDeNegocio('Esa persona ya no está en el equipo.', 404);
    if (this._unicaQueCoordina(equipo, persona.id)) throw new ErrorDeNegocio('Debe quedar al menos una persona que coordine.', 409);
    if (persona.abiertos) throw new ErrorDeNegocio(`Primero reasigna sus ${persona.abiertos} tickets abiertos.`, 409);
    await config.quitarTecnico(persona.id);
    return this.todo(usuario);
  }

  async guardarCategoria(usuario, datos) {
    await this._configura(usuario);
    const id = idOpcional(datos.id, 'Categoría');
    const actuales = await config.categorias();
    const actual = id ? actuales.find(c => c.id === id) : null;
    if (id && !actual) throw new ErrorDeNegocio('Esa categoría ya no existe.', 404);
    // El tipo no cambia: los tickets ya reportados siguen sus reglas.
    const tipo = actual ? actual.tipo : (datos.tipo === 'solicitud' ? 'solicitud' : 'falla');
    const activo = datos.activo === undefined ? 1 : si(datos.activo);
    if (!activo && !actuales.some(c => c.activo && c.id !== id)) throw new ErrorDeNegocio('Debe quedar al menos una categoría visible.', 409);
    const categoria = { nombre: nombre(datos.nombre, 80, 'Escribe el nombre (hasta 80 letras).'), tipo, prioridad: null, plazoCantidad: null, plazoUnidad: null, requiereAprobacion: 0, activo };
    if (tipo === 'solicitud') {
      categoria.requiereAprobacion = si(datos.requiereAprobacion);
      const cantidad = Number(datos.plazoCantidad || 0);
      if (cantidad) {
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 90 || !['horas', 'dias'].includes(datos.plazoUnidad)) {
          throw new ErrorDeNegocio('El plazo es un número entero de 1 a 90, en horas o días hábiles.', 400);
        }
        categoria.plazoCantidad = cantidad;
        categoria.plazoUnidad = datos.plazoUnidad;
      }
      if (PRIORIDADES.includes(datos.prioridad)) categoria.prioridad = datos.prioridad;
      else if (cantidad) categoria.prioridad = 'baja';
    }
    await sinRepetir(() => config.guardarCategoria(id, categoria), 'Ya hay una categoría con ese nombre.');
    return this.todo(usuario);
  }

  // Llegan en horas (0.5 = 30 min) y aplican a los tickets nuevos.
  async guardarPrioridades(usuario, datos) {
    await this._configura(usuario);
    const lista = PRIORIDADES.map((codigo) => {
      const p = (Array.isArray(datos.prioridades) ? datos.prioridades : []).find(x => x && x.codigo === codigo) || {};
      const tomar = Math.round(Number(p.tomar) * 60);
      const resolver = Math.round(Number(p.resolver) * 60);
      if (!(tomar >= 15 && resolver >= tomar && resolver <= 24000)) {
        throw new ErrorDeNegocio('Revisa los plazos: tomar desde 0.25 h, y resolver no puede ser menor que tomar.', 400);
      }
      return { codigo, tomar, resolver };
    });
    await config.guardarPrioridades(lista);
    return this.todo(usuario);
  }

  async guardarSede(usuario, datos) {
    await this._configura(usuario);
    const id = idOpcional(datos.id, 'Sede');
    const actuales = await config.sedes();
    if (id && !actuales.some(s => s.id === id)) throw new ErrorDeNegocio('Esa sede ya no existe.', 404);
    let tienda = null;
    const tiendaId = id ? null : idOpcional(datos.tiendaId, 'Tienda');
    if (tiendaId) {
      tienda = (await config.tiendasLibres()).find(t => t.id === tiendaId);
      if (!tienda) throw new ErrorDeNegocio('Esa tienda ya pertenece a una sede.', 409);
    }
    const activo = datos.activo === undefined ? 1 : si(datos.activo);
    if (!activo && !actuales.some(s => s.activo && s.id !== id)) throw new ErrorDeNegocio('Debe quedar al menos una sede activa.', 409);
    const areas = [];
    for (const valor of Array.isArray(datos.areas) ? datos.areas.slice(0, 40) : []) {
      const area = nombre(valor, 80, 'Cada área lleva un nombre de hasta 80 letras.');
      if (!areas.some(a => a.toLowerCase() === area.toLowerCase())) areas.push(area);
    }
    const sede = {
      nombre: nombre(datos.nombre || (tienda && tienda.nombre), 80, 'Escribe el nombre de la sede.'),
      atencion: datos.atencion === 'remota' ? 'remota' : 'presencial',
      activo, areas, tiendaId
    };
    await sinRepetir(() => config.guardarSede(id, sede), 'Ya hay una sede con ese nombre.');
    return this.todo(usuario);
  }

  async guardarElemento(usuario, datos) {
    await this._configura(usuario);
    const texto = nombre(datos.texto, 160, 'Escribe el texto (hasta 160 letras).');
    const id = idOpcional(datos.id, 'Elemento');
    if (id) {
      const actual = await config.elementoDeLista(id);
      if (!actual || !actual.activo) throw new ErrorDeNegocio('Eso ya no está en la lista.', 404);
      await sinRepetir(() => config.cambiarTexto(id, texto), 'Ese texto ya está en la lista.');
    } else {
      if (!LISTAS.includes(datos.lista)) throw new ErrorDeNegocio('Esa lista no existe.', 400);
      await config.agregarALista(datos.lista, texto);
    }
    return this.todo(usuario);
  }

  async quitarElemento(usuario, id) {
    await this._configura(usuario);
    const actual = await config.elementoDeLista(idObligatorio(id));
    if (!actual || !actual.activo) throw new ErrorDeNegocio('Eso ya no está en la lista.', 404);
    if (LISTAS_OBLIGATORIAS.includes(actual.lista) && (await config.cuantosEnLista(actual.lista)) === 1) {
      throw new ErrorDeNegocio('Debe quedar al menos un motivo en esta lista.', 409);
    }
    await config.quitarDeLista(actual.id);
    return this.todo(usuario);
  }

  async guardarReglas(usuario, datos) {
    await this._configura(usuario);
    const cambios = parametros.PARAMETROS.filter(def => datos[def.clave] !== undefined).map((def) => {
      const valor = Number(datos[def.clave]);
      if (datos[def.clave] === '' || !Number.isInteger(valor) || valor < def.min || valor > def.max) {
        throw new ErrorDeNegocio(`«${def.etiqueta}» va de ${def.min} a ${def.max}.`, 400);
      }
      return [def.clave, valor];
    });
    for (const [clave, valor] of cambios) await config.guardarParametro(parametros.PREFIJO + clave, valor);
    return this.todo(usuario);
  }
}

module.exports = new ConfigService();
