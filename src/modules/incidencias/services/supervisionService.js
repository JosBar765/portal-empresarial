// src/modules/incidencias/services/supervisionService.js
// A quién puede pasar una incidencia quien solo reporta: a SUS supervisores, nunca a cualquiera de la empresa.
const equipos = require('../repositories/equipoRepository');
const personal = require('../repositories/personalRepository');

const deEquipoDetalle = (p) => ({ id: p.id, nombre: p.nombre, detalle: `${p.rol} · ${p.equipos}` });

class SupervisionService {
  async supervisoresDeEquipo(usuarioId, ejecutor) {
    return (await equipos.supervisoresDeSusEquipos(usuarioId, ejecutor)).map(deEquipoDetalle);
  }

  // { origen: 'equipo'|'propio'|'tienda'|'verificadores'|null, personas: [{ id, nombre, detalle }] }
  // El primer origen que tenga a alguien manda; así nadie queda sin salida aunque no esté en un equipo.
  // `ejecutor`: dentro de una transacción hay que consultar con ella; pedir otra conexión puede agotar el pool y colgar el portal.
  async destinosDe(usuarioId, tiendaId, ejecutor) {
    const deEquipo = await this.supervisoresDeEquipo(usuarioId, ejecutor);
    if (deEquipo.length) return { origen: 'equipo', personas: deEquipo };
    const asignados = await equipos.supervisoresAsignados(usuarioId, ejecutor);
    if (asignados.length) return { origen: 'propio', personas: asignados.map(p => ({ id: p.id, nombre: p.nombre, detalle: p.rol })) };
    const deTienda = await equipos.supervisoresDeSuTienda(usuarioId, ejecutor);
    if (deTienda.length) return { origen: 'tienda', personas: deTienda.map(p => ({ id: p.id, nombre: p.nombre, detalle: p.rol })) };
    const vigentes = (await personal.verificadoresDe(tiendaId, ejecutor)).personas.filter(p => p.id !== usuarioId);
    // Un verificador cuyo rol no abre el módulo no podría hacer nada con lo que le pasen.
    const conAcceso = await equipos.conAcceso(vigentes.map(p => p.id), ejecutor);
    const verificadores = vigentes.filter(p => conAcceso.has(p.id));
    const roles = await equipos.rolesDe(verificadores.map(p => p.id), ejecutor);
    return { origen: verificadores.length ? 'verificadores' : null, personas: verificadores.map(p => ({ id: p.id, nombre: p.nombre, detalle: `Verifica la tienda · ${roles.get(p.id)}` })) };
  }
}

module.exports = new SupervisionService();
