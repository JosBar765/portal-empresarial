// src/modules/admin/services/adminService.js
const bcrypt = require('bcryptjs');
const usuarioAdminRepository = require('../repositories/usuarioAdminRepository');
const rolRepository = require('../repositories/rolRepository');
const permisoRepository = require('../repositories/permisoRepository');
const tiendaAdminRepository = require('../repositories/tiendaAdminRepository');
const tallerAdminRepository = require('../repositories/tallerAdminRepository');
const mantenimientoRepository = require('../repositories/mantenimientoRepository');
const authService = require('../../../core/auth/authService');
const maintenanceGate = require('../../../core/permissions/maintenanceMiddleware');
const socketManager = require('../../../core/websocket/socketManager');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const { aEntero, validarTelefono } = require('../../../core/utils/validar');
const sesionRepository = require('../../../core/auth/sesionRepository');
const { PERMISOS_DE_TODOS } = require('../../../core/permissions/permisosDeTodos');
const pushService = require('../../../core/notifications/pushService');
const valeFiltroAvisosService = require('../../vales/services/valeFiltroAvisosService');
const calendarioService = require('../../../core/calendario/calendarioService');
const dominiosCorreoService = require('./dominiosCorreoService');

// Roles base protegidos: no se pueden eliminar ni renombrar, pero sus
// permisos sí se pueden editar. Asesor de Ventas no está en esta lista — la
// protección real contra desactivarlo ya la da "no se puede desactivar un
// rol con usuarios activos", que en la práctica lo sigue cubriendo.
const ROLES_BASE = [1];
const ROL_ASESOR = 2;
const ROL_ADMINISTRADOR = 1;
const MODULO_ADMIN = 'admin';
// Diseño, Diseño 3D y Protextil son talleres únicos a nivel de toda la
// empresa (a diferencia de Diseño Local, que pertenece a una tienda sede) — un solo
// encargado activo a la vez. Los roles de asistente (hereda_de_rol_id) no son únicos.
const ROLES_ENCARGADO_UNICO = [4, 5, 9];
const ROL_DISENADOR = 6;
const ROL_ENCARGADO_DISENO_LOCAL = 10;
// Igual al VARCHAR de `talleres.nombre`.
const LONGITUD_MAXIMA_NOMBRE_TALLER = 100;
// Diseño/Diseño UV-3D/Protextil son de toda la empresa — cada uno mapea a
// exactamente un taller.
const TALLER_FIJO_POR_ROL = { 4: 'Diseño', 5: 'Diseño UV/3D', 9: 'Protextil' };

class AdminService {
  async _validarEncargadoUnico(rolId, excluirId) {
    if (!ROLES_ENCARGADO_UNICO.includes(Number(rolId))) return;
    const usuarios = await usuarioAdminRepository.listarConDetalle();
    const ocupante = usuarios.find(u => u.activo && Number(u.rol_id) === Number(rolId) && Number(u.id) !== Number(excluirId));
    if (ocupante) {
      throw new Error(`Ya existe un encargado activo para este rol: ${ocupante.nombre}.`);
    }
  }

  // ---------------------------------------------------------------------
  // Gestionar Usuarios
  // ---------------------------------------------------------------------
  async listarUsuarios() {
    const usuarios = await usuarioAdminRepository.listarConDetalle();
    return {
      resumen: {
        total: usuarios.length,
        activos: usuarios.filter(u => u.activo).length,
        inactivos: usuarios.filter(u => !u.activo).length,
        rolesEnUso: new Set(usuarios.map(u => u.rol_id)).size
      },
      usuarios
    };
  }

  // "Gestionar Usuarios" solo crea usuarios y edita su información personal
  // (nombre/correo/contraseña/teléfono) — ninguna asignación de tienda o
  // taller pasa por aquí; esa vive en "Gestionar Tiendas"/"Gestionar
  // Talleres". Como no queda ningún paso fallible después del insert base,
  // no puede quedar un usuario huérfano a medio crear.
  async crearUsuario(datos) {
    const { nombre, password, rolId, telefono } = datos;
    if (!nombre || !datos.email || typeof datos.email !== 'string' || !password || !rolId) {
      throw new Error('Nombre, correo, contraseña y rol son obligatorios.');
    }
    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.');
    }
    validarTelefono(telefono);
    const email = await dominiosCorreoService.exigirPermitido(datos.email);
    const existente = await usuarioAdminRepository.obtenerPorEmail(email);
    if (existente) {
      throw new Error('Ya existe un usuario con ese correo electrónico.');
    }
    await this._validarEncargadoUnico(rolId, null);
    const passwordHash = await bcrypt.hash(password, 10);
    const rolNum = Number(rolId);
    // La fila de supervisor la decide el permiso del rol, no su número.
    const esSupervisor = await usuarioAdminRepository.rolPuedeSupervisar(rolNum);
    const esAsesor = rolNum === ROL_ASESOR;
    const id = await usuarioAdminRepository.crear({ nombre, email, passwordHash, rolId: rolNum });
    if (esAsesor) {
      await usuarioAdminRepository.crearAsesor(id, null, telefono || null);
    } else if (esSupervisor) {
      await usuarioAdminRepository.crearSupervisor(id, telefono || null);
    }
    return usuarioAdminRepository.obtenerPorId(id);
  }

  // El rol nunca cambia al editar — se fija en la creación.
  async actualizarUsuario(id, datos, actorId) {
    const { nombre, password, telefono } = datos;
    validarTelefono(telefono);
    const usuario = await usuarioAdminRepository.obtenerPorId(id);
    if (!usuario) throw new Error('Usuario no encontrado.');
    if (Number(usuario.rol_id) === ROL_ADMINISTRADOR) {
      throw new Error('El usuario Administrador no se puede modificar desde este panel.');
    }
    if (!nombre || !datos.email || typeof datos.email !== 'string') {
      throw new Error('Nombre y correo son obligatorios.');
    }
    // Solo se exige el dominio al cambiar el correo: las cuentas que ya existen se pueden seguir editando.
    const cambiaCorreo = datos.email.trim().toLowerCase() !== String(usuario.email).toLowerCase();
    const email = cambiaCorreo ? await dominiosCorreoService.exigirPermitido(datos.email) : usuario.email;
    const existente = await usuarioAdminRepository.obtenerPorEmail(email);
    if (existente && existente.id !== Number(id)) {
      throw new Error('Ya existe otro usuario con ese correo electrónico.');
    }
    if (password && Number(id) === Number(actorId) && Number(usuario.rol_id) === ROL_ADMINISTRADOR) {
      throw new Error('No puedes cambiar tu propia contraseña de administrador.');
    }
    const rolNum = Number(usuario.rol_id);
    await usuarioAdminRepository.actualizar(id, { nombre, email, rolId: rolNum });
    if (password) {
      if (password.length < 8) {
        throw new Error('La contraseña debe tener al menos 8 caracteres.');
      }
      const passwordHash = await bcrypt.hash(password, 10);
      await usuarioAdminRepository.actualizarPassword(id, passwordHash);
      // Con la contraseña cambiada, cualquier sesión abierta (incluido su
      // refresh token, que duraría hasta 12 h) debe dejar de servir: si la
      // cuenta estaba comprometida, el atacante no conserva el acceso.
      await sesionRepository.eliminarPorUsuario(id);
      await pushService.revocarUsuario(id);
      socketManager.sendToUser(id, 'sesion_revocada', {});
    }
    if (rolNum === ROL_ASESOR) {
      const asesorExistente = await usuarioAdminRepository.obtenerAsesorPorUsuarioId(id);
      await usuarioAdminRepository.actualizarAsesor(id, asesorExistente ? asesorExistente.tienda_id : null, telefono || null);
    } else if (await usuarioAdminRepository.rolPuedeSupervisar(rolNum)) {
      await usuarioAdminRepository.actualizarSupervisor(id, telefono || null);
    }
    return usuarioAdminRepository.obtenerPorId(id);
  }

  async establecerActivoUsuario(id, activo, usuarioActualId) {
    const usuario = await usuarioAdminRepository.obtenerPorId(id);
    // El rol Administrador tampoco se puede desactivar desde este panel.
    if (usuario && Number(usuario.rol_id) === ROL_ADMINISTRADOR) {
      throw new Error('El usuario Administrador no se puede desactivar.');
    }
    if (Number(id) === Number(usuarioActualId) && !activo) {
      throw new Error('No puedes desactivar tu propia cuenta.');
    }
    if (activo && usuario) {
      await this._validarEncargadoUnico(usuario.rol_id, id);
    }
    const cambiar = () => usuarioAdminRepository.establecerActivo(id, activo);
    // Activar o desactivar un asesor cambia las tiendas que cubren sus supervisores.
    const resultado = await (usuario && Number(usuario.rol_id) === ROL_ASESOR ? valeFiltroAvisosService.trasCambioDeAsignaciones(cambiar) : cambiar());
    // Su JWT ya emitido sigue siendo válido (firma/expiración intactas)
    // hasta que expire por su cuenta — authenticateJWT nunca reconsulta
    // `usuarios.activo` en cada request. Si sigue con el socket conectado,
    // esto lo desloguea de inmediato; si no, su sesión sigue viva hasta
    // que el JWT expire por sí solo (documentado como límite conocido en
    // correcciones_25 — ver "Riesgos que permanecerán").
    if (!activo) {
      // Borra también la sesión: su refresh token deja de servir de inmediato
      // (antes caía recién en la siguiente renovación del access token).
      await sesionRepository.eliminarPorUsuario(id);
      await pushService.revocarUsuario(id);
      socketManager.sendToUser(id, 'sesion_revocada', {});
    }
    return resultado;
  }

  async obtenerTiendasSupervisadas(usuarioId) {
    return tiendaAdminRepository.listarTiendaIdsCubiertasDirectamente(usuarioId);
  }

  // ---------------------------------------------------------------------
  // Roles y Permisos
  // ---------------------------------------------------------------------
  async listarRoles() {
    const roles = await rolRepository.listarConConteo();
    return {
      roles: roles.map(r => ({ ...r, base: ROLES_BASE.includes(r.id), es_supervisor: Boolean(r.es_supervisor) }))
    };
  }

  async obtenerPermisosDeRol(rolId) {
    return rolRepository.listarPermisoIds(rolId);
  }

  async listarPermisosAgrupados() {
    const permisos = await permisoRepository.listarTodos();
    const grupos = {};
    permisos.forEach(p => {
      if (!grupos[p.modulo]) grupos[p.modulo] = [];
      grupos[p.modulo].push(p);
    });
    return grupos;
  }

  async crearRol({ nombre, descripcion, permisoIds }) {
    if (!nombre) throw new Error('El nombre del rol es obligatorio.');
    const id = await rolRepository.crear({ nombre, descripcion });
    if (Array.isArray(permisoIds) && permisoIds.length) {
      await rolRepository.establecerPermisos(id, permisoIds);
    }
    await rolRepository.otorgarPorCodigo(id, PERMISOS_DE_TODOS);
    return id;
  }

  async actualizarRol(id, { nombre, descripcion }) {
    if (ROLES_BASE.includes(Number(id))) {
      throw new Error('No se puede renombrar un rol base del sistema.');
    }
    if (!nombre) throw new Error('El nombre del rol es obligatorio.');
    return rolRepository.actualizar(id, { nombre, descripcion });
  }

  async actualizarPermisosRol(id, permisoIds) {
    if (!Array.isArray(permisoIds)) throw new Error('La lista de permisos debe ser un arreglo.');
    const ids = permisoIds.map(aEntero);
    if (ids.some(n => n === null)) throw new Error('La lista de permisos contiene valores inválidos.');
    // Al Administrador no se le puede quitar ningún permiso del módulo admin
    // (los actuales ni los que se le agreguen); los de otros módulos, como
    // vales, sí. Se valida aquí, no solo en la UI.
    if (Number(id) === ROL_ADMINISTRADOR) {
      const [actuales, todos] = await Promise.all([rolRepository.listarPermisoIds(id), permisoRepository.listarTodos()]);
      const idsAdmin = new Set(todos.filter(p => p.modulo === MODULO_ADMIN).map(p => p.id));
      const nuevos = new Set(ids);
      if (actuales.some(p => idsAdmin.has(p) && !nuevos.has(p))) {
        throw new Error('No se pueden quitar al Administrador los permisos del módulo de administración.');
      }
    }
    const nuevos = [...new Set(ids)];
    const rol = await rolRepository.obtenerPorId(id);
    if (rol && rol.hereda_de_rol_id != null) {
      const permisosPadre = new Set(await rolRepository.listarPermisoIds(rol.hereda_de_rol_id));
      const sobrantes = nuevos.filter(p => !permisosPadre.has(p));
      if (sobrantes.length) {
        const todos = await permisoRepository.listarTodos();
        const codigos = sobrantes.map(p => (todos.find(t => t.id === p) || {}).codigo || p);
        throw new Error(`Un rol de asistente no puede tener permisos que su encargado no tiene: ${codigos.join(', ')}.`);
      }
    }
    // Lo que se quita a este rol se quita también de sus roles de asistente.
    const hijoIds = await rolRepository.listarIdsHijos(id);
    const resultado = await rolRepository.establecerPermisosEnCascada(id, nuevos, hijoIds);
    // Avisa a los usuarios de esos roles conectados ahora mismo para que
    // renueven su JWT sin cerrar sesión.
    socketManager.sendToRooms([id, ...hijoIds].map(r => `role_${r}`), 'permisos_actualizados', {});
    return resultado;
  }

  async establecerActivoRol(id, activo) {
    if (!activo) {
      if (ROLES_BASE.includes(Number(id))) {
        throw new Error('No se puede desactivar un rol base del sistema.');
      }
      const totalUsuarios = await rolRepository.contarUsuarios(id);
      if (totalUsuarios > 0) {
        throw new Error(`No se puede desactivar: hay ${totalUsuarios} usuario(s) con este rol. Reasígnalos primero.`);
      }
    }
    return rolRepository.establecerActivo(id, activo);
  }

  // ---------------------------------------------------------------------
  // Gestionar Tiendas
  // ---------------------------------------------------------------------
  async listarTiendas() {
    const tiendas = await tiendaAdminRepository.listarConDetalle();
    return { tiendas };
  }

  // La tienda no tiene "nombre" propio (se deriva de la empresa) ni "país"
  // propio (viene de `empresas.pais_id`) — el formulario elige Empresa +
  // Departamento + Subdivisión. La subdivisión puede ser una existente
  // (`subdivisionId`) o una nueva a crear al vuelo (`subdivisionNombre` +
  // `paisId`, ya que un departamento puede agrupar subdivisiones de varios
  // países). Un departamento nuevo creado desde aquí es siempre de UN solo
  // país (pais_id fijo) — el caso multi-país ("Ventas Centroamérica") sigue
  // siendo exclusivo del seed.
  async _resolverDepartamento({ departamentoId, departamentoNombre, paisId }) {
    if (departamentoId) return Number(departamentoId);
    if (departamentoNombre) {
      if (!paisId) throw new Error('El país es obligatorio para crear un departamento nuevo.');
      return tiendaAdminRepository.crearDepartamento(departamentoNombre, Number(paisId));
    }
    throw new Error('Debe seleccionar o crear un departamento.');
  }

  async _resolverSubdivision({ departamentoId, subdivisionId, subdivisionNombre, paisId }) {
    if (subdivisionId) return Number(subdivisionId);
    if (subdivisionNombre) {
      if (!paisId) throw new Error('El país es obligatorio para crear una subdivisión nueva.');
      return tiendaAdminRepository.crearSubdivision(Number(departamentoId), subdivisionNombre, Number(paisId));
    }
    return null;
  }

  async crearTienda({ codigo, empresaId, departamentoId, departamentoNombre, subdivisionId, subdivisionNombre, paisId }) {
    if (!codigo || !empresaId) {
      throw new Error('Código y empresa son obligatorios.');
    }
    const existente = await tiendaAdminRepository.obtenerPorCodigo(codigo);
    if (existente) throw new Error('Ya existe una tienda con ese código.');
    const depId = await this._resolverDepartamento({ departamentoId, departamentoNombre, paisId });
    const subId = await this._resolverSubdivision({ departamentoId: depId, subdivisionId, subdivisionNombre, paisId });
    return tiendaAdminRepository.crear({ codigo, empresaId: Number(empresaId), departamentoId: depId, subdivisionId: subId });
  }

  async actualizarTienda(id, { codigo, empresaId, departamentoId, departamentoNombre, subdivisionId, subdivisionNombre, paisId, activo }) {
    if (!codigo || !empresaId) {
      throw new Error('Código y empresa son obligatorios.');
    }
    const existente = await tiendaAdminRepository.obtenerPorCodigo(codigo);
    if (existente && existente.id !== Number(id)) {
      throw new Error('Ya existe otra tienda con ese código.');
    }
    const depId = await this._resolverDepartamento({ departamentoId, departamentoNombre, paisId });
    const subId = await this._resolverSubdivision({ departamentoId: depId, subdivisionId, subdivisionNombre, paisId });
    const resultado = await tiendaAdminRepository.actualizar(id, { codigo, empresaId: Number(empresaId), departamentoId: depId, subdivisionId: subId, activo });
    calendarioService.invalidar();
    return resultado;
  }

  async listarPersonalTienda(tiendaId) {
    return tiendaAdminRepository.listarPersonalDetalle(tiendaId);
  }

  // Cambiar quién cubre qué ajusta las tiendas marcadas de cada supervisor.
  agregarPersonalATienda(tiendaId, usuarioId) {
    return valeFiltroAvisosService.trasCambioDeAsignaciones(() => this._agregarPersonal(tiendaId, usuarioId));
  }

  async _agregarPersonal(tiendaId, usuarioId) {
    const usuario = await usuarioAdminRepository.obtenerPorId(usuarioId);
    if (!usuario) throw new Error('Usuario no encontrado.');
    // Cubre tiendas quien tiene `vales.supervisar`, sea cual sea su rol.
    if (await usuarioAdminRepository.rolPuedeSupervisar(usuario.rol_id)) {
      return tiendaAdminRepository.agregarSupervisorATienda(usuarioId, tiendaId);
    }
    if (Number(usuario.rol_id) === ROL_ASESOR) {
      const asesor = await usuarioAdminRepository.obtenerAsesorPorUsuarioId(usuarioId);
      if (asesor && asesor.tienda_id != null && Number(asesor.tienda_id) !== Number(tiendaId)) {
        throw new Error('Este asesor ya está asignado a otra tienda. Desasígnalo primero antes de asignarlo a una nueva.');
      }
      return usuarioAdminRepository.actualizarAsesor(usuarioId, tiendaId, asesor ? asesor.telefono : null);
    }
    throw new Error('Este rol no se asigna a una tienda desde aquí — su ubicación depende de su taller (ver Gestionar Talleres).');
  }

  quitarPersonalDeTienda(tiendaId, usuarioId) {
    return valeFiltroAvisosService.trasCambioDeAsignaciones(() => this._quitarPersonal(tiendaId, usuarioId));
  }

  async _quitarPersonal(tiendaId, usuarioId) {
    const usuario = await usuarioAdminRepository.obtenerPorId(usuarioId);
    if (!usuario) throw new Error('Usuario no encontrado.');
    if (await usuarioAdminRepository.rolPuedeSupervisar(usuario.rol_id)) {
      return tiendaAdminRepository.quitarSupervisorDeTienda(usuarioId, tiendaId);
    }
    if (Number(usuario.rol_id) === ROL_ASESOR) {
      const asesor = await usuarioAdminRepository.obtenerAsesorPorUsuarioId(usuarioId);
      return usuarioAdminRepository.actualizarAsesor(usuarioId, null, asesor ? asesor.telefono : null);
    }
    throw new Error('Este rol no se asigna a una tienda desde aquí — su ubicación depende de su taller (ver Gestionar Talleres).');
  }

  async obtenerOrganizacion() {
    return {
      empresas: await tiendaAdminRepository.listarEmpresas(),
      departamentos: await tiendaAdminRepository.listarDepartamentos(),
      subdivisiones: await tiendaAdminRepository.listarSubdivisiones(),
      paises: await tiendaAdminRepository.listarPaises()
    };
  }

  // Catálogo de talleres para poblar el selector "Taller" del modal "Editar
  // usuario" (Diseñador, Encargado de taller local y Asistente).
  async listarTalleres() {
    return { talleres: await tallerAdminRepository.listarConDetalle() };
  }

  async listarPersonalTaller(tallerId) {
    return tallerAdminRepository.listarPersonalDetalle(tallerId);
  }

  // Diseño/UV-3D/Protextil solo aceptan su rol fijo; cualquier otro taller
  // (un "Diseño Local - X") solo acepta rol 10.
  _rolEsperadoDeTaller(taller) {
    const fijo = Object.entries(TALLER_FIJO_POR_ROL).find(([, nombre]) => nombre === taller.nombre);
    return fijo ? Number(fijo[0]) : ROL_ENCARGADO_DISENO_LOCAL;
  }

  async asignarEncargadoDeTaller(tallerId, usuarioId) {
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new Error('Taller no encontrado.');
    const usuario = await usuarioAdminRepository.obtenerPorId(usuarioId);
    if (!usuario) throw new Error('Usuario no encontrado.');
    if (Number(usuario.rol_id) !== this._rolEsperadoDeTaller(taller)) {
      throw new Error('Este usuario no tiene el rol correcto para ser encargado de este taller.');
    }
    if (taller.encargado_id != null && Number(taller.encargado_id) !== Number(usuarioId)) {
      const ocupante = await usuarioAdminRepository.obtenerPorId(taller.encargado_id);
      if (ocupante && ocupante.activo) {
        throw new Error(`Ya existe un encargado activo para ${taller.nombre}: ${ocupante.nombre}. Desasígnalo primero.`);
      }
    }
    await this._validarQueNoEncargueOtroTaller(usuario, tallerId);
    return tallerAdminRepository.asignarEncargado(tallerId, usuarioId);
  }

  // Un encargado trabaja físicamente en UN taller: no puede serlo de dos ni
  // ser además diseñador de otro (misma lógica que el asesor con su tienda).
  async _validarQueNoEncargueOtroTaller(usuario, tallerActualId = null) {
    const comoEncargado = await tallerAdminRepository.obtenerTallerDeEncargado(usuario.id, tallerActualId);
    if (comoEncargado) {
      throw new Error(`${usuario.nombre} ya es encargado de ${comoEncargado.nombre}: un encargado no puede atender dos talleres.`);
    }
    const comoDisenador = await tallerAdminRepository.obtenerTallerDeDisenador(usuario.id);
    if (comoDisenador) {
      throw new Error(`${usuario.nombre} ya trabaja en ${comoDisenador.nombre} y no puede ser encargado de otro taller.`);
    }
  }

  // Devuelve el nombre válido; la unicidad se comprueba antes para no exponer el error de MySQL.
  async _validarNombreTaller(valor) {
    const nombre = typeof valor === 'string' ? valor : '';
    if (!nombre.trim()) throw new Error('Escribe el nombre del taller.');
    if (nombre !== nombre.trim()) throw new Error('El nombre del taller no puede empezar ni terminar con espacios. Quita los espacios sobrantes.');
    if (nombre.length > LONGITUD_MAXIMA_NOMBRE_TALLER) {
      throw new Error(`El nombre del taller tiene ${nombre.length} caracteres y el máximo es ${LONGITUD_MAXIMA_NOMBRE_TALLER}. Acórtalo.`);
    }
    if (await tallerAdminRepository.obtenerPorNombre(nombre)) {
      throw new Error(`Ya existe un taller llamado "${nombre}". Elige un nombre distinto.`);
    }
    return nombre;
  }

  // Los únicos talleres que se crean desde el panel son los de Diseño Local:
  // nombre libre y tienda principal (la sede, que puede repetirse entre Locales),
  // con un encargado opcional que debe tener el rol Diseño Local y no encargarse ya
  // de otro taller.
  async crearTallerLocal({ nombre: nombreIngresado, tiendaId, encargadoId } = {}) {
    const nombre = await this._validarNombreTaller(nombreIngresado);
    const idTienda = aEntero(tiendaId);
    const tienda = idTienda ? await tiendaAdminRepository.obtenerPorId(idTienda) : null;
    if (!tienda) throw new Error('Selecciona la tienda a la que pertenecerá el taller.');
    if (!tienda.activo) throw new Error('La tienda seleccionada está inactiva.');
    let encargado = null;
    if (encargadoId !== undefined && encargadoId !== null && encargadoId !== '') {
      const idEncargado = aEntero(encargadoId);
      encargado = idEncargado ? await usuarioAdminRepository.obtenerPorId(idEncargado) : null;
      if (!encargado || !encargado.activo) throw new Error('El encargado seleccionado no existe o está inactivo.');
      if (Number(encargado.rol_id) !== ROL_ENCARGADO_DISENO_LOCAL) {
        throw new Error('Solo un usuario con el rol Diseño Local puede ser encargado de un taller de Diseño Local.');
      }
      await this._validarQueNoEncargueOtroTaller(encargado);
    }
    const id = await tallerAdminRepository.crearLocal({ nombre, tiendaId: tienda.id, encargadoId: encargado ? encargado.id : null });
    calendarioService.invalidar();
    return { id, nombre };
  }

  // No se puede desactivar un taller con vales de arte en proceso; sí uno
  // sin vales o con todos sus vales terminados. Activar no tiene condición.
  async establecerActivoTaller(tallerId, activo) {
    if (typeof activo !== 'boolean') throw new Error('Indica si el taller debe quedar activo o inactivo.');
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new Error('Taller no encontrado.');
    if (!activo) {
      const enProceso = await tallerAdminRepository.contarValesEnProceso(taller.id);
      if (enProceso > 0) {
        throw new Error(`No se puede desactivar ${taller.nombre}: tiene ${enProceso} vale${enProceso === 1 ? '' : 's'} de arte en proceso. Podrás desactivarlo cuando terminen.`);
      }
    }
    await tallerAdminRepository.establecerActivo(taller.id, activo);
  }

  async quitarEncargadoDeTaller(tallerId) {
    return tallerAdminRepository.asignarEncargado(tallerId, null);
  }

  // Límite diario opcional de vales de arte entrantes por fecha de ENTREGA
  // (analisis_correcciones_28.md) — NULL/vacío quita el límite; si se
  // define, debe ser >= 3. Esta es la validación real e inapelable — el
  // formulario del panel de administración solo la repite para dar
  // feedback inmediato.
  async actualizarLimiteDiarioTaller(tallerId, limiteDiarioRaw) {
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new Error('Taller no encontrado.');
    let limiteDiario = null;
    if (limiteDiarioRaw !== null && limiteDiarioRaw !== undefined && limiteDiarioRaw !== '') {
      limiteDiario = Number(limiteDiarioRaw);
      if (!Number.isInteger(limiteDiario) || limiteDiario < 3) {
        throw new Error('El límite diario debe ser un número entero mayor o igual a 3, o dejarse vacío para no limitar el taller.');
      }
    }
    return tallerAdminRepository.actualizarLimiteDiario(tallerId, limiteDiario);
  }

  // Hora máxima de recibimiento: HH:MM de 24 h, obligatoria (sin 24:00 ni vacío).
  async actualizarHoraMaximaTaller(tallerId, horaRaw) {
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new ErrorDeNegocio('Taller no encontrado.', 404);
    if (typeof horaRaw !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horaRaw)) {
      throw new ErrorDeNegocio('La hora máxima de recibimiento debe tener el formato HH:MM de 24 horas (de 00:00 a 23:59).');
    }
    const resultado = await tallerAdminRepository.actualizarHoraMaxima(tallerId, horaRaw);
    calendarioService.invalidar();
    return resultado;
  }

  // Un Local siempre atiende su sede; solo los Locales tienen tiendas asignadas.
  async _obtenerLocal(tallerId) {
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new ErrorDeNegocio('Taller no encontrado.', 404);
    if (taller.tienda_id == null) {
      throw new ErrorDeNegocio(`${taller.nombre} es un taller general y atiende a todas las tiendas: solo los talleres de Diseño Local tienen tiendas asignadas.`);
    }
    return taller;
  }

  async listarTiendasDeLocal(tallerId) {
    await this._obtenerLocal(tallerId);
    return { tiendas: await tallerAdminRepository.listarTiendasDeLocal(tallerId) };
  }

  // Cualquier tienda activa, de cualquier país y aunque ya use otro Local.
  async agregarTiendaALocal(tallerId, tiendaId) {
    const taller = await this._obtenerLocal(tallerId);
    const tienda = await tiendaAdminRepository.obtenerPorId(tiendaId);
    if (!tienda) throw new ErrorDeNegocio('La tienda seleccionada ya no existe. Recarga la página e inténtalo de nuevo.', 404);
    if (!tienda.activo) throw new ErrorDeNegocio(`La tienda ${tienda.codigo} está inactiva: actívala antes de asignarla a ${taller.nombre}.`);
    const actuales = await tallerAdminRepository.listarTiendasDeLocal(taller.id);
    if (actuales.some(t => Number(t.id) === Number(tienda.id))) {
      throw new ErrorDeNegocio(`La tienda ${tienda.codigo} ya está asignada a ${taller.nombre}.`, 409);
    }
    await tallerAdminRepository.agregarTiendaALocal(taller.id, tienda.id);
    return { ok: true };
  }

  // La sede no se quita (define nombre, país y feriados). Quitar otra tienda solo afecta a los vales nuevos: los abiertos conservan sus talleres.
  async quitarTiendaDeLocal(tallerId, tiendaId) {
    const taller = await this._obtenerLocal(tallerId);
    if (Number(taller.tienda_id) === Number(tiendaId)) {
      throw new ErrorDeNegocio(`No se puede quitar la tienda sede de ${taller.nombre}: de ella salen su nombre, su país y sus feriados. Solo se pueden quitar las tiendas que agregaste después.`);
    }
    const actuales = await tallerAdminRepository.listarTiendasDeLocal(taller.id);
    if (!actuales.some(t => Number(t.id) === Number(tiendaId))) {
      throw new ErrorDeNegocio(`Esa tienda no está asignada a ${taller.nombre}. Recarga la página para ver la lista actual.`, 404);
    }
    await tallerAdminRepository.quitarTiendaDeLocal(taller.id, tiendaId);
    return { ok: true };
  }

  // Grupos que pueden compartir propuestas: los generales juntos y los Locales por país de su sede (misma regla que el módulo de vales).
  async listarGruposPropuestasCompartidas() {
    const filas = await tallerAdminRepository.listarParaPropuestasCompartidas();
    const grupos = new Map();
    for (const f of filas) {
      const esLocal = f.tienda_id != null;
      // Un Local sin país definido no comparte con nadie: queda en su propio grupo.
      const clave = !esLocal ? 'general' : (f.pais_id != null ? `local:${f.pais_id}` : `local:sin-pais:${f.id}`);
      const etiqueta = !esLocal ? 'Talleres generales' : `Diseño Local — ${f.pais_nombre || 'país sin definir'}`;
      if (!grupos.has(clave)) grupos.set(clave, { clave, etiqueta, talleres: [] });
      grupos.get(clave).talleres.push({ id: f.id, nombre: f.nombre, activo: !!f.activo, comparte: !!f.comparte_propuestas });
    }
    const lista = [...grupos.values()].sort((a, b) => (b.clave === 'general') - (a.clave === 'general') || a.etiqueta.localeCompare(b.etiqueta));
    return { grupos: lista };
  }

  async actualizarComparteDePropuestas(tallerId, comparte) {
    if (typeof comparte !== 'boolean') throw new ErrorDeNegocio('Indica si el taller comparte propuestas (sí o no).');
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new ErrorDeNegocio('Taller no encontrado.', 404);
    await tallerAdminRepository.actualizarComparteDePropuestas(tallerId, comparte);
    return { ok: true };
  }

  async asignarDisenadorATaller(tallerId, usuarioId) {
    const taller = await tallerAdminRepository.obtenerPorId(tallerId);
    if (!taller) throw new Error('Taller no encontrado.');
    const usuario = await usuarioAdminRepository.obtenerPorId(usuarioId);
    if (!usuario) throw new Error('Usuario no encontrado.');
    const rolNum = Number(usuario.rol_id);
    const rol = await rolRepository.obtenerPorId(rolNum);
    const padreId = rol ? rol.hereda_de_rol_id : null;
    if (rolNum !== ROL_DISENADOR && padreId == null) {
      throw new Error('Solo un Diseñador o un Asistente pueden agregarse como personal de un taller.');
    }
    if (padreId != null && Number(padreId) !== this._rolEsperadoDeTaller(taller)) {
      throw new Error(`El rol ${rol.nombre} no corresponde al tipo de taller de ${taller.nombre}.`);
    }
    return tallerAdminRepository.asignarDisenador(usuarioId, tallerId);
  }

  async quitarDisenadorDeTaller(usuarioId) {
    return tallerAdminRepository.quitarDisenador(usuarioId);
  }

  // ---------------------------------------------------------------------
  // Modo Mantenimiento
  // ---------------------------------------------------------------------
  async obtenerMantenimiento() {
    const fila = await mantenimientoRepository.obtener();
    return { ...fila, ...maintenanceGate.obtenerEstado() };
  }

  async actualizarMantenimiento({ activo, mensaje, password }, usuario) {
    const antes = maintenanceGate.obtenerEstado();
    if (activo) {
      if (antes.activo) throw new Error('El Modo Mantenimiento ya está activo.');
      if (!password) throw new Error('Debes ingresar tu contraseña para activar el Modo Mantenimiento.');
      try {
        await authService.authenticate(usuario.email, password);
      } catch {
        throw new Error('Contraseña incorrecta.');
      }
    }
    await mantenimientoRepository.actualizar({
      activo, mensaje, activadoPor: usuario.id, minutosCuenta: maintenanceGate.MINUTOS_CUENTA_REGRESIVA
    });
    const despues = await maintenanceGate.refrescar();
    if (despues.enCuentaRegresiva) {
      socketManager.broadcast('mantenimiento_programado', { segundosRestantes: despues.segundosRestantes, mensaje: despues.mensaje });
    } else if (!despues.activo && antes.enCuentaRegresiva) {
      socketManager.broadcast('mantenimiento_cancelado', {});
    }
    return this.obtenerMantenimiento();
  }
}

module.exports = new AdminService();
