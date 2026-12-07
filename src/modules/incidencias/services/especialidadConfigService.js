// src/modules/incidencias/services/especialidadConfigService.js
// Catálogos › Especialidades: qué categorías le llegan a cada una y quién la atiende.
const configRepository = require('../repositories/configRepository');
const { errorDeValidacion, conflicto, limpio } = require('../errores');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero } = require('../../../core/utils/validar');

const REVISAR = 'Revisa los datos marcados.';

class EspecialidadConfigService {
  async _historial(usuario, clave, antes, despues) {
    try { await configRepository.registrarHistorial({ usuarioId: usuario.id, entidad: 'especialidades', clave, accion: 'cambiar', antes, despues }); } catch (error) { console.error('[Incidencias] No se pudo anotar el cambio de configuración:', error.message); }
  }

  async _especialidad(id) {
    const especialidad = await configRepository.especialidad(id);
    if (!especialidad) throw new ErrorDeNegocio('Esa especialidad no existe.', 404);
    return especialidad;
  }

  async detalle(id) {
    const especialidad = await this._especialidad(id);
    const [categorias, tecnicos] = await Promise.all([configRepository.categoriasDeEspecialidad(id), configRepository.tecnicosDeEspecialidad(id)]);
    return {
      especialidad: { id: especialidad.id, nombre: especialidad.nombre, activo: Boolean(especialidad.activo) },
      categorias: categorias.map(c => ({ id: c.id, nombre: c.nombre, activo: Boolean(c.activo) })),
      tecnicos: tecnicos.map(t => ({ usuarioId: t.id, nombre: t.nombre, email: t.email, rol: t.rol, activo: Boolean(t.activo), todasLasTiendas: Boolean(t.todas_las_tiendas), tiendas: t.tiendas || '', sinPermiso: !t.con_permiso }))
    };
  }

  async candidatos(id, query = {}) {
    await this._especialidad(id);
    const filas = await configRepository.candidatosEspecialidad(id, limpio(query.q).slice(0, 60));
    return { candidatos: filas.map(f => ({ id: f.id, nombre: f.nombre, email: f.email, rol: f.rol, esTecnico: Boolean(f.es_tecnico), tecnicoActivo: Boolean(f.tecnico_activo), sinPermiso: !f.con_permiso })) };
  }

  async agregar(usuario, id, datos) {
    const especialidad = await this._especialidad(id);
    const pedidos = Array.isArray(datos.usuarioIds) ? datos.usuarioIds : [datos.usuarioId];
    const ids = [...new Set(pedidos.map(aEntero).filter(Boolean))].slice(0, 100);
    if (!ids.length) throw errorDeValidacion(REVISAR, { usuarioId: 'Elige al menos a una persona.' });
    const validos = await configRepository.usuariosActivos(ids);
    if (validos.length !== ids.length) throw errorDeValidacion(REVISAR, { usuarioId: 'Alguna de esas personas no existe o está desactivada.' });
    await configRepository.darEspecialidad(id, ids);
    await this._historial(usuario, especialidad.nombre, null, { agrega_tecnicos: validos.map(v => v.nombre) });
    return this.detalle(id);
  }

  async quitar(usuario, id, usuarioId) {
    const especialidad = await this._especialidad(id);
    if (!(await configRepository.quitarEspecialidad(id, usuarioId))) throw conflicto('Esa persona ya no tenía esta especialidad.');
    await this._historial(usuario, especialidad.nombre, { quita_tecnico: usuarioId }, null);
    return this.detalle(id);
  }
}

module.exports = new EspecialidadConfigService();
