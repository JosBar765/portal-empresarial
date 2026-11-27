// Textos de los reportes 5 y 6 (gerencia), en un solo lugar.
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Comunes a ambos reportes.
export const TEXTOS_GERENCIA = {
  dias: (n) => plural(n, 'día', 'días'),
  puntos: (n) => (Math.abs(n) === 1 ? 'punto' : 'puntos'),
  corteCerrado: 'Período cerrado',
  corteCerradoDetalle: 'las cifras no cambian',
  corteEnCurso: 'Período en curso',
  corteEnCursoDetalle: 'las cifras pueden cambiar',
  mostrarSinVales: 'Mostrar personal con 0 vales',
  expandirTodo: 'Expandir todo',
  colapsarTodo: 'Colapsar todo',
  totalGeneral: 'Total general',
  vacioTitulo: 'Sin vales con entrega en este período',
  vacioTexto: 'Cambia el período o los filtros para ver otros vales.',
  verMes: 'Ver el mes completo',
  cargando: 'Cargando el reporte…',
  notasTitulo: 'Cómo funciona este reporte'
};

// Reporte 5.
export const TEXTOS_CUMPLIMIENTO = {
  etiqueta: 'Talleres de Diseño y Cumplimiento',
  filtroTaller: 'Taller de diseño',
  filtroDisenador: 'Diseñador',
  todosTalleres: 'Todos los talleres',
  todosMisTalleres: 'Todos mis talleres',
  todosDisenadores: 'Todos los diseñadores',
  todosMisDisenadores: 'Todos mis diseñadores',
  unidadDisenador: ['diseñador', 'diseñadores'],
  resumen: (asignados, unicos) => `${plural(asignados, 'asignación', 'asignaciones')} · ${plural(unicos, 'vale único', 'vales únicos')}`,

  asignados: 'Asignados',
  valesUnicos: (n) => plural(n, 'vale único', 'vales únicos'),
  entregados: 'Entregados',
  efectividad: (pct) => `${pct} de efectividad`,
  sinAsignados: 'Sin vales asignados',
  pendientes: 'Pendientes',
  pendientesAtrasadosDetalle: (n) => plural(n, 'atrasado', 'atrasados'),
  aTiempo: 'Entregados a tiempo',
  deEntregados: (n) => `De ${plural(n, 'entregado', 'entregados')}`,
  atrasados: 'Entregados atrasados',
  porcentajeDeEntregados: (pct) => `${pct} de los entregados`,
  sinEntregados: 'Sin vales entregados',
  cumplimiento: '% Cumplimiento',
  meta: (meta, diferencia) => `Meta ${meta}%${diferencia ? ` · ${diferencia}` : ''}`,
  promedio: 'Promedio de atraso',
  promedioDetalle: 'En entregas atrasadas',
  rechazos: 'Rechazos (ingreso / propuesta)',
  rechazosDetalle: (ingreso, propuesta) => `Vales: ${ingreso} ingreso · ${propuesta} propuesta`,

  estadoTitulo: 'Estado de vales por taller',
  estadoSub: 'A tiempo, atrasados y pendientes',
  segmentos: {
    aTiempo: 'Entregados a tiempo', atrasados: 'Entregados atrasados',
    pendientesEnTiempo: 'Pendientes en tiempo', pendientesAtrasados: 'Pendientes atrasados'
  },
  total: (n) => `Total: ${n}`,
  cumplimientoTitulo: '% Cumplimiento por taller',
  cumplimientoSub: (meta) => `Entregas a tiempo sobre entregados · Meta ${meta}%`,
  lineaMeta: (meta) => `Línea de meta: ${meta}%`,
  rechazosTitulo: 'Rechazos por taller',
  rechazosSub: 'Cada vale cuenta una sola vez, aunque se rechace varias veces',
  rechazosVista: 'Comparación de rechazos',
  vistas: {
    ingreso: { boton: 'Recibidos vs. rechazados al ingreso', base: 'Vales recibidos', rechazo: 'Rechazados al ingreso', corto: 'Rechazados' },
    propuesta: { boton: 'Entregados vs. propuestas rechazadas', base: 'Vales entregados', rechazo: 'Propuestas rechazadas', corto: 'Rechazadas' }
  },

  tablaTitulo: 'Talleres de diseño y diseñadores',
  tablaSub: 'Presiona un taller para plegar o desplegar sus diseñadores',
  buscar: 'Buscar taller o diseñador…',
  sinCoincidencias: 'Ningún taller ni diseñador coincide con la búsqueda.',
  columnaNombre: 'Taller / Diseñador',
  columnas: {
    asignados: 'Asignados', entregados: 'Entregados', pendientes: 'Pendientes', pendientesAtrasados: 'Pendientes atrasados',
    progreso: 'Progreso %', aTiempo: 'A tiempo', atrasados: 'Atrasados', promedio: 'Promedio de atraso', cumplimiento: '% Cumplimiento',
    rechazosIngreso: 'Rechazados al ingreso', propuestasRechazadas: 'Propuestas rechazadas'
  },
  pendientesConAtrasados: (n, atrasados) => (atrasados ? `${n} (${plural(atrasados, 'atrasado', 'atrasados')})` : String(n)),
  resumenPersona: (f, promedio) => [
    plural(f.asignados, 'asignado', 'asignados'), plural(f.entregados, 'entregado', 'entregados'),
    plural(f.atrasados, 'atrasado', 'atrasados'), ...(f.promedioAtraso === null ? [] : [promedio])
  ].join(' · '),

  notas: [
    '<strong>Vales incluidos:</strong> solo los autorizados, también las modificaciones. No se miden borradores, vales eliminados, rechazos del supervisor ni ventas con orden de venta.',
    '<strong>Período:</strong> se filtra por la <strong>fecha de entrega</strong>. Si ya terminó, las cifras son las del final de su último día; si sigue en curso, las de hoy.',
    '<strong>Entregado:</strong> el Encargado del taller ya aprobó la propuesta. Un vale compartido por varios talleres se entrega, o se atrasa, para todos a la vez.',
    '<strong>Atraso:</strong> en días de calendario, desde la fecha de entrega hasta que el vale llega al asesor; un vale aprobado a tiempo que llegó tarde cuenta como atrasado.',
    '<strong>% Cumplimiento:</strong> entregados a tiempo sobre entregados. Verde desde la meta, ámbar desde 70% y rojo por debajo. <strong>Efectividad</strong> y <strong>Progreso:</strong> entregados sobre asignados.',
    '<strong>Asignaciones y vales únicos:</strong> un vale que pasa por varios talleres cuenta una vez en cada uno.',
    '<strong>Sin asignar:</strong> vales que todavía no tienen diseñador. En «Rechazos por taller» ya van incluidos en los recibidos de su taller, por eso no suman en los totales.',
    '<strong>Rechazados al ingreso:</strong> se miden solo por taller. <strong>Propuestas rechazadas:</strong> solo los rechazos del asesor que el taller aceptó, cargados a quien hizo esa propuesta. Un vale cuenta una sola vez aunque se rechace varias veces.',
    '<strong>Diseñadores:</strong> las cifras van al último diseñador asignado a la fecha del corte.',
    '<strong>Alcance:</strong> quien gestiona talleres ve solo los suyos; los demás ven todos.'
  ]
};
