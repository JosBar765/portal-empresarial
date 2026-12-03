// src/modules/incidencias/services/equipoConfigService.js
// Configuración › Equipos: equipos, sus miembros y supervisores, y quién se quedó sin supervisor.
const equipos = require('../repositories/equipoRepository');
const configRepository = require('../repositories/configRepository');
const { errorDeValidacion, conflicto, limpio } = require('../errores');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero } = require('../../../core/utils/validar');

const REVISAR = 'Revisa los datos marcados.';
const LISTAS = ['miembros', 'supervisores'];
const siNo = (v) => v === true || v === 'true' || v === 1 || v === '1';
const aPersona = (f) => ({ id: f.id, nombre: f.nombre, email: f.email, rol: f.rol, tienda: f.tienda || null, activo: f.activo === undefined ? true : Boolean(f.activo) });
const aSupervisor = (f) => ({ ...aPersona(f), sinPermiso: !f.con_permiso });

class EquipoConfigService {
  async _historial(usuario, clave, accion, antes, despues) {
    try { await configRepository.registrarHistorial({ usuarioId: usuario.id, entidad: 'equipo', clave, accion, antes, despues }); } catch (error) { console.error('[Incidencias] No se pudo anotar el cambio de configuración:', error.message); }
  }

  async _equipo(id) {
    const equipo = await equipos.obtener(id);
    if (!equipo) throw new ErrorDeNegocio('Ese equipo no existe.', 404);
    return equipo;
  }

  _lista(lista) {
    if (!LISTAS.includes(lista)) throw new ErrorDeNegocio('Esa lista no existe.', 404);
    return lista;
  }

  async listar() {
    const [filas, supervisores, sinSupervisor] = await Promise.all([equipos.listar(), equipos.supervisores(), equipos.sinSupervisor()]);
    return {
      equipos: filas.map(f => ({ id: f.id, nombre: f.nombre, activo: Boolean(f.activo), miembros: Number(f.miembros), supervisores: supervisores.filter(s => s.equipo_id === f.id).map(aSupervisor) })),
      sinSupervisor: sinSupervisor.length
    };
  }

  async detalle(id) {
    const equipo = await this._equipo(id);
    const [miembros, supervisores] = await Promise.all([equipos.miembros(id), equipos.supervisores(id)]);
    return { equipo: { id: equipo.id, nombre: equipo.nombre, activo: Boolean(equipo.activo) }, miembros: miembros.map(aPersona), supervisores: supervisores.map(aSupervisor) };
  }

  async sinSupervisor() {
    return { personas: (await equipos.sinSupervisor()).map(aPersona) };
  }

  async _nombre(valor, propioId = null) {
    const nombre = typeof valor === 'string' ? limpio(valor) : '';
    if (nombre.length < 3 || nombre.length > 80) throw errorDeValidacion(REVISAR, { nombre: 'Escribe un nombre de 3 a 80 caracteres.' });
    const otro = await equipos.porNombre(nombre);
    if (otro && otro.id !== propioId) throw errorDeValidacion(REVISAR, { nombre: 'Ya hay un equipo con ese nombre.' });
    return nombre;
  }

  async crear(usuario, datos) {
    const nombre = await this._nombre(datos.nombre);
    const id = await equipos.crear(nombre);
    await this._historial(usuario, nombre, 'crear', null, { nombre });
    return this.detalle(id);
  }

  async actualizar(usuario, id, datos) {
    const equipo = await this._equipo(id);
    const nombre = datos.nombre === undefined ? equipo.nombre : await this._nombre(datos.nombre, id);
    const activo = datos.activo === undefined ? Boolean(equipo.activo) : siNo(datos.activo);
    if (nombre === equipo.nombre && activo === Boolean(equipo.activo)) return this.detalle(id);
    await equipos.actualizar(id, { nombre, activo });
    const accion = activo === Boolean(equipo.activo) ? 'cambiar' : (activo ? 'encender' : 'apagar');
    await this._historial(usuario, nombre, accion, { nombre: equipo.nombre, activo: Boolean(equipo.activo) }, { nombre, activo });
    return this.detalle(id);
  }

  async candidatos(id, lista, query = {}) {
    await this._equipo(id);
    this._lista(lista);
    const filtros = { q: limpio(query.q).slice(0, 60), tiendaId: aEntero(query.tiendaId), sinEquipo: siNo(query.sinEquipo) };
    const [filas, tiendas] = await Promise.all([equipos.candidatos(id, lista, filtros), lista === 'miembros' ? equipos.tiendasConAsesores() : Promise.resolve([])]);
    return { candidatos: filas.map(f => ({ ...aPersona(f), enEste: Boolean(f.en_este), enOtros: Number(f.en_otros) })), tiendas };
  }

  async agregar(usuario, id, lista, datos) {
    const equipo = await this._equipo(id);
    this._lista(lista);
    const pedidos = Array.isArray(datos.usuarioIds) ? datos.usuarioIds : [datos.usuarioId];
    const ids = [...new Set(pedidos.map(aEntero).filter(Boolean))].slice(0, 200);
    if (!ids.length) throw errorDeValidacion(REVISAR, { usuarioId: 'Elige al menos a una persona.' });
    const validos = await equipos.usuariosValidos(ids, { supervisor: lista === 'supervisores' });
    if (validos.length !== ids.length) {
      throw errorDeValidacion(REVISAR, { usuarioId: lista === 'supervisores' ? 'Solo puede supervisar quien tiene el permiso «Asignar incidencias».' : 'Alguna de esas personas no existe o está desactivada.' });
    }
    await equipos.agregar(lista, id, ids);
    await this._historial(usuario, equipo.nombre, 'cambiar', null, { [`agrega_${lista}`]: validos.map(v => v.nombre) });
    return this.detalle(id);
  }

  async quitar(usuario, id, lista, usuarioId) {
    const equipo = await this._equipo(id);
    this._lista(lista);
    if (!(await equipos.quitar(lista, id, usuarioId))) throw conflicto('Esa persona ya no estaba en el equipo.');
    await this._historial(usuario, equipo.nombre, 'cambiar', { [`quita_${lista}`]: usuarioId }, null);
    return this.detalle(id);
  }
}

module.exports = new EquipoConfigService();
