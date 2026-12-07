// Textos de los reportes 5 y 6 (gerencia), en un solo lugar.
import { formatearPorcentaje } from '../../utils/formatoPorcentaje.js';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
// Metas y umbrales también se muestran con dos decimales (en los campos se escriben enteros).
const pc = (n) => `${formatearPorcentaje(n)}%`;

// Comunes a ambos reportes.
export const TEXTOS_GERENCIA = {
  dias: (n) => plural(n, 'día', 'días'),
  puntos: (n) => (Math.abs(n) === 1 ? 'punto' : 'puntos'),
  corteCerrado: 'Período cerrado',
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
  mostrando: 'Mostrando:',
  limpiarFiltros: 'Limpiar filtros',
  semana: (diaMes) => `Sem ${diaMes}`,
  tipCumplimiento: (pct, aTiempo, entregados) => `${pct} (${aTiempo} a tiempo de ${plural(entregados, 'entregado', 'entregados')})`,
  notasTitulo: 'Cómo funciona este reporte',
  // PDF de los reportes 5 y 6.
  pdf: {
    diagnostico: 'Diagnóstico ejecutivo'
  }
};

// Configuración común (meta de los reportes 5 y 6).
export const TEXTOS_CONFIGURACION = {
  boton: 'Configuración',
  titulo: 'Configuración de reportes',
  meta: 'Meta de cumplimiento (%)',
  ayuda: 'Número entero de 1 a 100. Se usa en los reportes 5 y 6.',
  invalida: 'La meta debe ser un número entero de 1 a 100. Escribe, por ejemplo, 90.',
  metaEfectividad: 'Meta de efectividad (%)',
  ayudaEfectividad: 'Número entero de 1 a 100. Se usa solo en el reporte 5 (entregados sobre asignados).',
  invalidaEfectividad: 'La meta de efectividad debe ser un número entero de 1 a 100. Escribe, por ejemplo, 90.',
  cancelar: 'Cancelar',
  guardar: 'Guardar',
  guardadaTitulo: 'Metas guardadas',
  guardadaTexto: (meta, metaEfectividad) => `Cumplimiento quedó en ${pc(meta)} y efectividad en ${pc(metaEfectividad)}.`,
  errorCargar: 'No se pudo abrir la configuración',
  obsoleto: 'Cambiaste las metas. Presiona «Generar» para actualizar el reporte.'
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
  deAsignados: (n) => `De ${plural(n, 'asignado', 'asignados')}`,
  efectividad: '% Efectividad',
  sinAsignados: 'Sin vales asignados',
  pendientes: 'Pendientes',
  pendientesDetalle: (atrasados, alDia) => `${plural(atrasados, 'atrasado', 'atrasados')} · ${alDia} al día`,
  aTiempo: 'Entregados a tiempo',
  deEntregados: (n) => `De ${plural(n, 'entregado', 'entregados')}`,
  atrasados: 'Entregados atrasados',
  porcentajeDeEntregados: (pct) => `${pct} de los entregados`,
  sinEntregados: 'Sin vales entregados',
  cumplimiento: '% Cumplimiento',
  meta: (meta, diferencia) => `Meta ${pc(meta)}${diferencia ? ` · ${diferencia}` : ''}`,
  promedio: 'Atraso promedio',
  promedioDetalle: 'En atrasadas',
  rechazos: 'Propuestas rechazadas',
  rechazosDetalle: (pct) => `${pct} de las propuestas`,
  sinPropuestas: 'Sin propuestas entregadas',

  // Títulos según el nivel de las gráficas: por taller, por diseñador (un taller) o por semana (un diseñador).
  titulos: {
    grupo: () => ({ estado: 'Estado de vales por taller', cumplimiento: '% Cumplimiento por taller', rechazos: 'Rechazos por taller' }),
    persona: (taller) => ({ estado: 'Estado de vales por diseñador', cumplimiento: '% Cumplimiento por diseñador', rechazos: taller ? `Rechazos por diseñador · ${taller}` : 'Rechazos por diseñador' }),
    semana: (nombre) => ({ estado: `Evolución semanal — ${nombre}`, cumplimiento: '% Cumplimiento semanal', rechazos: `Rechazos · Semanal · ${nombre}` })
  },
  estadoSub: 'A tiempo, atrasados y pendientes',
  estadoSubSemana: 'A tiempo, atrasados y pendientes por semana de entrega',
  segmentos: {
    aTiempo: 'Entregados a tiempo', atrasados: 'Entregados atrasados',
    pendientesEnTiempo: 'Pendientes en tiempo', pendientesAtrasados: 'Pendientes atrasados'
  },
  total: (n) => `Total: ${n}`,
  cumplimientoSub: (meta) => `Entregas a tiempo sobre entregados · Meta ${pc(meta)}`,
  lineaMeta: (meta) => `Línea de meta: ${pc(meta)}`,
  rechazosVista: 'Comparación de rechazos',
  vistas: {
    ingreso: {
      titulo: 'Recibidos vs. rechazados al ingreso', sub: 'Vales que recibió el taller; cada vale cuenta una vez aunque se rechace varias veces',
      tasa: 'Tasa de rechazo al ingreso', base: 'Vales recibidos', rechazo: 'Rechazados al ingreso', corto: 'Rechazados'
    },
    propuesta: {
      titulo: 'Con propuesta vs. propuestas rechazadas', sub: 'Rechazos del asesor que el taller aceptó; cada vale cuenta una vez aunque se rechace varias veces',
      tasa: 'Tasa de propuestas rechazadas', base: 'Vales con propuesta entregada', rechazo: 'Propuestas rechazadas', corto: 'Rechazadas'
    }
  },
  textoTasa: (rotulo, pct, n, total) => `${rotulo}: ${pct} (${n} de ${total})`,
  tipTasa: (pct) => `Tasa: ${pct}`,
  notaIngreso: 'El rechazo al ingreso ocurre antes de asignar diseñador: esta vista se muestra por taller.',
  // Diagnóstico ejecutivo del PDF: tres viñetas armadas con las cifras de los totales (los porcentajes ya vienen con su formato de pantalla).
  pdf: {
    sinAsignados: 'Sin vales asignados en el período: no hay efectividad ni cumplimiento que medir.',
    efectividad: (pct, entregados, asignados, meta) => `Efectividad de entrega de ${pct} (${entregados} de ${plural(asignados, 'asignado', 'asignados')}) frente a la meta de ${pc(meta)}`,
    cumplimiento: (pct, meta) => `cumplimiento de ${pct} frente a la meta de ${pc(meta)}`,
    sinEntregados: 'aún no hay vales entregados para medir el cumplimiento',
    sinPendientesNiAtrasos: 'No hay pendientes ni entregas con atraso.',
    pendientes: (n, atrasados) => (n ? `Hay ${plural(n, 'pendiente', 'pendientes')} (${plural(atrasados, 'atrasado', 'atrasados')})` : 'No hay pendientes'),
    entregasConAtraso: (n) => (n ? plural(n, 'entrega con atraso', 'entregas con atraso') : 'ninguna entrega con atraso'),
    atrasoPromedio: (dias) => `atraso promedio de ${dias}`,
    rechazadas: (n, total, pct) => `Propuestas rechazadas: ${n} de ${total} (${pct}).`,
    sinPropuestas: 'Sin propuestas entregadas en el período.'
  },
  notaIngresoSemana: (talleres) => `El rechazo al ingreso ocurre antes de asignar diseñador: son las cifras semanales de todo el taller (${talleres}).`,

  tablaTitulo: 'Talleres de diseño y diseñadores',
  tablaSub: 'Presiona un taller para plegar o desplegar sus diseñadores',
  buscar: 'Buscar taller o diseñador…',
  sinCoincidencias: 'Ningún taller ni diseñador coincide con la búsqueda.',
  columnaNombre: 'Taller / Diseñador',
  columnas: {
    asignados: 'Asignados', entregados: 'Entregados', pendientes: 'Pendientes', pendientesAtrasados: 'Pendientes atrasados',
    progreso: 'Progreso %', aTiempo: 'A tiempo', atrasados: 'Atrasados', promedio: 'Promedio de atraso', cumplimiento: '% Cumplimiento',
    propuestasRechazadas: 'Propuestas rechazadas'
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
    '<strong>Atraso:</strong> en días de calendario, desde la fecha de entrega hasta que el vale llega al asesor (o hasta el corte, si todavía no llega); un vale aprobado a tiempo que llegó tarde cuenta como atrasado.',
    '<strong>Pendientes:</strong> asignados que todavía no se entregan; son <strong>atrasados</strong> si su fecha de entrega ya venció. Pesan en la efectividad, pero no en el % de cumplimiento ni en el atraso promedio.',
    '<strong>Atraso promedio:</strong> días de atraso de los vales entregados con atraso.',
    `<strong>% Cumplimiento:</strong> entregados a tiempo sobre entregados. Verde desde la meta de cumplimiento, ámbar desde ${pc(70)} y rojo por debajo.`,
    `<strong>% Efectividad</strong> (igual que <strong>Progreso %</strong> en la tabla): entregados sobre asignados. Tiene su propia meta, aparte de la de cumplimiento; verde desde su meta, ámbar desde ${pc(70)} y rojo por debajo.`,
    '<strong>Asignaciones y vales únicos:</strong> un vale que pasa por varios talleres cuenta una vez en cada uno.',
    '<strong>Sin asignar:</strong> vales que todavía no tienen diseñador.',
    '<strong>Propuestas rechazadas:</strong> solo los rechazos del asesor que el taller aceptó, cargados a quien hizo esa propuesta. Un vale cuenta una sola vez aunque se rechace varias veces.',
    '<strong>% de propuestas rechazadas:</strong> sobre los vales que alguna vez entregaron propuesta (entregados o con propuesta rechazada), cada uno una vez.',
    '<strong>Diseñadores:</strong> las cifras van al último diseñador asignado a la fecha del corte.',
    '<strong>Alcance:</strong> quien gestiona talleres ve solo los suyos; los demás ven todos.'
  ]
};

// Base de los porcentajes de recepción del reporte 6: los vales de los que ya se sabe si cumplieron.
const vencidosORecibidos = (n) => plural(n, 'vencido o recibido', 'vencidos o recibidos');

// Reporte 6.
export const TEXTOS_VENDEDORES = {
  etiqueta: 'Vendedores y Tiendas',
  filtroTienda: 'Tienda',
  filtroAsesor: 'Asesor',
  todasTiendas: 'Todas las tiendas',
  todasMisTiendas: 'Todas mis tiendas',
  todosAsesores: 'Todos los asesores',
  todosMisAsesores: 'Todos mis asesores',
  unidadAsesor: ['asesor', 'asesores'],
  resumen: (n) => plural(n, 'vale creado', 'vales creados'),

  creados: 'Vales creados',
  baseCreados: vencidosORecibidos,
  aTiempo: 'Recibidos a tiempo',
  deRecibidos: (pct, n) => `${pct} de ${vencidosORecibidos(n)}`,
  atrasoSinRecibir: 'Con atraso / Pendientes aún en plazo',
  deRecibidosConAtraso: (pct, n) => `${pct} de ${vencidosORecibidos(n)}`,
  sinRecibidos: 'Sin vales vencidos o recibidos',
  urgentes: 'Urgentes',
  modificaciones: 'Modificaciones',
  deCreados: (pct) => `${pct} de los creados`,
  sinCreados: 'Sin vales creados',

  volumenTitulos: {
    grupo: () => 'Volumen comercial por tienda',
    persona: (tienda) => (tienda ? `Asesores — ${tienda}` : 'Asesores seleccionados'),
    semana: (nombre) => `Evolución semanal — ${nombre}`
  },
  volumenSub: 'Vales creados, urgentes y modificaciones',
  series: { creados: 'Creados', urgentes: 'Urgentes', modificaciones: 'Modificaciones' },
  recepcionTitulo: 'Recepción a tiempo',
  recepcionSub: (n) => (n ? `Porcentaje sobre ${n === 1 ? 'el' : 'los'} ${plural(n, 'vale vencido o recibido', 'vales vencidos o recibidos')}` : 'Sin vales vencidos o recibidos'),
  recepcion: { aTiempo: 'Recibidos a tiempo', atrasados: 'Con atraso', noRecibidos: 'Pendientes aún en plazo' },
  vales: (n) => plural(n, 'vale', 'vales'),

  // Diagnóstico ejecutivo del PDF: tres viñetas armadas con las cifras de los totales.
  pdf: {
    sinCreados: 'Sin vales creados en el período: no hay urgentes ni modificaciones.',
    creados: (n) => `Se ${n === 1 ? 'creó' : 'crearon'} ${plural(n, 'vale', 'vales')}`,
    medidos: (aTiempo, pct, atrasados) => `: ${plural(aTiempo, 'recibido', 'recibidos')} a tiempo (${pct} de los vencidos o recibidos) y ${atrasados} con atraso.`,
    sinMedidos: '; aún no hay vales vencidos ni recibidos.',
    sinRecibirNinguno: 'Ningún vale queda pendiente en plazo.',
    sinRecibir: (n) => `${plural(n, 'vale', 'vales')} ${n === 1 ? 'sigue pendiente' : 'siguen pendientes'}, aún en plazo.`,
    urgentesModificaciones: (urgentes, pctUrgentes, modificaciones, pctModificaciones) =>
      `Urgentes: ${urgentes} (${pctUrgentes} de los creados); modificaciones: ${modificaciones} (${pctModificaciones}).`
  },
  tablaTitulo: 'Tiendas y asesores',
  tablaSub: 'Presiona una tienda para plegar o desplegar sus asesores',
  buscar: 'Buscar tienda o asesor…',
  sinCoincidencias: 'Ninguna tienda ni asesor coincide con la búsqueda.',
  columnaNombre: 'Tienda / Asesor',
  columnas: {
    creados: 'Creados', aTiempo: 'Recibidos a tiempo', atrasados: 'Con atraso', noRecibidos: 'Pendientes aún en plazo',
    cumplimiento: '% a tiempo', urgentes: 'Urgentes', modificaciones: 'Modificaciones'
  },
  datos: { aTiempo: 'Recibidos a tiempo', atrasados: 'Con atraso' },
  resumenPersona: (f) => [
    plural(f.creados, 'creado', 'creados'), `${plural(f.aTiempo, 'recibido', 'recibidos')} a tiempo`, `${f.atrasados} con atraso`, `${plural(f.noRecibidos, 'pendiente', 'pendientes')} aún en plazo`
  ].join(' · '),

  notas: (meta) => [
    '<strong>Vales incluidos:</strong> solo los autorizados, también las modificaciones. No se miden borradores, vales eliminados, rechazos del supervisor ni ventas con orden de venta.',
    '<strong>Período:</strong> se filtra por la <strong>fecha de entrega</strong>. Si ya terminó, las cifras son las del final de su último día; si sigue en curso, las de hoy.',
    '<strong>Recibido:</strong> el vale ya llegó al asesor. <strong>Pendiente aún en plazo:</strong> todavía no le había llegado a la fecha del corte, pero su fecha de entrega no había vencido.',
    '<strong>Con atraso:</strong> llegó al asesor después de su fecha de entrega, o su fecha ya venció y todavía no le había llegado; <strong>recibido a tiempo:</strong> llegó ese día o antes.',
    `<strong>% a tiempo:</strong> vales recibidos a tiempo sobre los vencidos o recibidos (los que siguen en plazo sin haber llegado no cuentan). Verde desde la meta de cumplimiento (${pc(meta)}), ámbar desde ${pc(70)} y rojo por debajo.`,
    '<strong>Comparación con el reporte de talleres:</strong> allí el % de cumplimiento mide solo lo ya entregado; aquí también pesan los vales vencidos que no llegaron, así que no son comparables entre sí.',
    '<strong>Urgentes</strong> y <strong>modificaciones:</strong> su porcentaje va sobre los vales creados.',
    '<strong>Tienda y asesor:</strong> cada vale cuenta en su tienda y a nombre de quien lo creó.',
    '<strong>Alcance:</strong> quien supervisa ve las tiendas que cubre; los demás ven todas.'
  ]
};
