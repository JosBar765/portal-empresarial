// src/core/permissions/modulesCatalog.js
// Catálogo único de módulos del portal. Lo consumen /api/modules (qué
// tarjetas ve cada usuario en su dashboard) y el gate de /modules/<id> (a
// qué módulos puede entrar): ambos dependen del MISMO permiso "ver", así que
// un módulo que no aparece en el dashboard tampoco se puede abrir a mano.
const MODULOS = [
  {
    id: 'vales',
    nombre: 'Vales de Arte',
    descripcion: 'Gestión, creación y control de vales artísticos y órdenes de diseño.',
    icono: 'color-palette-outline',
    path: '/modules/vales',
    permission: 'vales.ver',
    color: '#3B4C8C'
  },
  {
    id: 'admin',
    nombre: 'Administración Central',
    descripcion: 'Gestión de roles, permisos, usuarios y reportería del portal.',
    icono: 'settings-outline',
    path: '/modules/admin',
    permission: 'admin.ver',
    color: '#52525B'
  },
  {
    id: 'prompts',
    nombre: 'Generador de Prompts',
    descripcion: 'Arma prompts para generar imágenes de productos a partir de sus parámetros.',
    icono: 'sparkles-outline',
    path: '/modules/prompts',
    permission: 'prompts.ver',
    color: '#0E7C7B'
  },
  {
    id: 'viaticos',
    nombre: 'Calculadora de Viáticos',
    descripcion: 'Solicita, autoriza y liquida los viáticos de viajes de trabajo.',
    icono: 'car-outline',
    path: '/modules/viaticos',
    permission: 'viaticos.ver',
    color: '#6B7A3A'
  },
  {
    id: 'incidencias',
    nombre: 'Incidencias',
    descripcion: 'Reporta problemas de tus tiendas con fotos; los técnicos los resuelven y quedan registrados.',
    icono: 'construct-outline',
    path: '/modules/incidencias',
    permission: 'incidencias.ver',
    color: '#C2410C'
  },
  {
    id: 'tiempos',
    nombre: 'Calculadora de Tiempos',
    descripcion: 'Calcula en cuántos días se entrega un pedido y consulta la tabla de tiempos de producción.',
    icono: 'timer-outline',
    path: '/modules/tiempos',
    permission: 'tiempos.ver',
    color: '#00695C'
  },
  {
    id: 'proyectos',
    nombre: 'Proyectos',
    descripcion: 'Proyectos de venta por nicho: reparto de empresas entre asesores, gestión y cierre.',
    icono: 'folder-open-outline',
    path: '/modules/proyectos',
    permission: 'proyectos.ver',
    color: '#7A3F5C'
  },
  {
    id: 'pantallas',
    nombre: 'Pantallas',
    descripcion: 'Anuncios, cumpleaños, métricas y órdenes en las televisiones de la planta.',
    icono: 'tv-outline',
    path: '/modules/pantallas',
    permission: 'pantallas.ver',
    color: '#2F6B8A'
  },
  {
    id: 'tickets',
    nombre: 'Tickets IT',
    descripcion: 'Pide ayuda al equipo de informática y sigue la atención de tu caso.',
    icono: 'headset-outline',
    path: '/modules/tickets',
    permission: 'tickets.ver',
    color: '#5B4B9A',
    oculto: true // sin pantallas todavía: se muestra al terminar la fase 3
  }
];

module.exports = { MODULOS };
