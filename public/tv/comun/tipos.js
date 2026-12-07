// Definición de los tipos de contenido (plantillas).
// El panel usa esto para construir los formularios; la pantalla usa plantillas.js para dibujarlos.
// Para agregar un campo a una plantilla, agréguelo aquí y úselo en plantillas.js.
//
// Tipos de campo:
//   text, textarea, number, date, time, select, color, imagen, tabla
//   rico   texto con formato (fuente, tamaño, color, negrita…). Con linea: true es de una sola línea (títulos).
//   multi  selección de varias opciones (se guarda como lista)
// En "select" y "multi", op puede ser una lista de textos, una lista de [valor, etiqueta],
// '@talleres' (lista de talleres de Ajustes) o '@areas' (talleres + áreas de la lista de cumpleaños).
// En "select", libre: true permite escribir un valor que no está en la lista.
// '@ubicaciones' muestra la lista de ubicaciones de Ajustes, ordenada por grupo (se elige una sola).

window.DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DIAS_LUN_DOM = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

window.TIPOS = {
  anuncio: {
    nombre: 'Anuncio', icono: 'megafono', color: '#7c3aed',
    descripcion: 'Avisos de RRHH, de la planta o de seguridad',
    campos: [
      { k: 'categoria', l: 'Categoría', t: 'select', op: '@categorias', def: 'RRHH' },
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, req: true, ph: 'Ej.: Pago de aguinaldo' },
      { k: 'mensaje', l: 'Mensaje', t: 'rico', ph: 'Escriba el aviso. Puede cambiar fuente, tamaño y color de cada parte.' },
      { k: 'imagen', l: 'Imagen (opcional)', t: 'imagen' },
      { k: 'firma', l: 'Firma', t: 'rico', linea: true, ph: 'Ej.: Recursos Humanos' },
    ],
  },
  cumpleanos: {
    nombre: 'Cumpleaños', icono: 'pastel', color: '#db2777',
    descripcion: 'Muestra automáticamente a los cumpleañeros de la lista',
    ayuda: 'Los nombres salen de la pestaña "Cumpleaños". Si nadie del área elegida cumple años en el periodo (por ejemplo "Hoy"), esta diapositiva se omite sola.',
    campos: [
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, def: '¡Feliz cumpleaños!' },
      { k: 'alcance', l: 'Mostrar cumpleaños de', t: 'select', op: [['hoy', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes']], def: 'mes' },
      { k: 'areas', l: 'Solo de estas áreas', t: 'multi', op: '@areas', vacio: 'Todas las áreas' },
      { k: 'mensaje', l: 'Mensaje', t: 'rico', linea: true, def: 'Les deseamos un excelente día de parte de toda la familia.' },
    ],
  },
  actividad: {
    nombre: 'Actividad especial', icono: 'fiesta', color: '#ea580c',
    descripcion: 'Eventos, capacitaciones, celebraciones',
    ayuda: 'Muestra cuántos días faltan. Después de la fecha deja de mostrarse solo.',
    campos: [
      { k: 'titulo', l: 'Nombre de la actividad', t: 'rico', linea: true, req: true, ph: 'Ej.: Convivio de fin de año' },
      { k: 'fecha', l: 'Fecha', t: 'date' },
      { k: 'hora', l: 'Hora', t: 'time' },
      { k: 'lugar', l: 'Lugar', t: 'text', ph: 'Ej.: Comedor de planta' },
      { k: 'descripcion', l: 'Descripción', t: 'rico' },
      { k: 'imagen', l: 'Imagen (opcional)', t: 'imagen' },
    ],
  },
  descarga: {
    nombre: 'Descarga de material', icono: 'camion', color: '#0284c7',
    descripcion: 'Departamento de turno por semana y descargas especiales',
    ayuda: 'En "Turnos semanales" ponga qué departamento descarga cada semana. En "Descargas especiales" anote material específico en el que participan uno o varios talleres. Lo pasado deja de mostrarse solo.',
    campos: [
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, def: 'Descarga de material' },
      {
        k: 'turnos', l: 'Turnos semanales', t: 'tabla', columnas: [
          { k: 'desde', l: 'Desde', t: 'date' },
          { k: 'hasta', l: 'Hasta', t: 'date' },
          { k: 'departamento', l: 'Departamento a cargo', t: 'select', op: '@talleres', libre: true },
          { k: 'nota', l: 'Nota', t: 'text' },
        ],
      },
      {
        k: 'filas', l: 'Descargas especiales (opcional)', t: 'tabla', columnas: [
          { k: 'fecha', l: 'Fecha', t: 'date' },
          { k: 'hora', l: 'Hora', t: 'time' },
          { k: 'material', l: 'Material', t: 'text' },
          { k: 'proveedor', l: 'Proveedor', t: 'text' },
          { k: 'talleres', l: 'Talleres que participan', t: 'multi', op: '@talleres' },
        ],
      },
    ],
  },
  limpieza: {
    nombre: 'Limpieza de áreas', icono: 'escoba', color: '#059669',
    descripcion: 'Rol de limpieza por fechas y días',
    ayuda: 'Cada asignación tiene un rango de fechas y, si quiere, días específicos (sin días = todos los días del rango). Lo que toca hoy se muestra en grande; lo vencido deja de mostrarse.',
    campos: [
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, def: 'Limpieza de áreas comunes' },
      { k: 'semana', l: 'Subtítulo (opcional)', t: 'text', ph: 'Ej.: Diciembre 2026' },
      {
        k: 'filas', l: 'Asignaciones', t: 'tabla', columnas: [
          { k: 'area', l: 'Área', t: 'text' },
          { k: 'responsable', l: 'Responsable(s)', t: 'text' },
          { k: 'desde', l: 'Desde', t: 'date' },
          { k: 'hasta', l: 'Hasta', t: 'date' },
          { k: 'dias', l: 'Días', t: 'multi', op: DIAS_LUN_DOM, vacio: 'Todos' },
          { k: 'horario', l: 'Horario', t: 'text' },
        ],
      },
    ],
  },
  metricas: {
    nombre: 'Métricas de taller', icono: 'grafico', color: '#16a34a',
    descripcion: 'Varios indicadores de un taller contra su meta',
    ayuda: 'Verde: cumple la meta. Amarillo: a menos de 15 %. Rojo: lejos de la meta.',
    campos: [
      { k: 'taller', l: 'Taller / departamento', t: 'select', op: '@talleres', libre: true },
      { k: 'periodo', l: 'Periodo', t: 'text', ph: 'Ej.: Noviembre 2026' },
      {
        k: 'indicadores', l: 'Indicadores', t: 'tabla', columnas: [
          { k: 'nombre', l: 'Indicador', t: 'text' },
          { k: 'valor', l: 'Valor', t: 'number' },
          { k: 'meta', l: 'Meta', t: 'number' },
          { k: 'unidad', l: 'Unidad', t: 'text' },
          { k: 'sentido', l: 'Mejor si es', t: 'select', op: [['mayor', 'Mayor'], ['menor', 'Menor']], def: 'mayor' },
        ],
      },
      { k: 'comentario', l: 'Comentario (opcional)', t: 'rico', linea: true },
    ],
  },
  ranking: {
    nombre: 'Ranking de talleres', icono: 'trofeo', color: '#ca8a04',
    descripcion: 'Compara una métrica entre varios talleres y los ordena',
    ayuda: 'Escriba la métrica y el valor de cada taller; la pantalla los ordena sola del mejor al peor. Si pone una meta, se marca quién la cumple.',
    campos: [
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, def: 'Ranking de talleres' },
      { k: 'metrica', l: 'Métrica', t: 'text', req: true, ph: 'Ej.: Entregas a tiempo' },
      { k: 'periodo', l: 'Periodo', t: 'text', ph: 'Ej.: Noviembre 2026' },
      { k: 'unidad', l: 'Unidad', t: 'text', ph: 'Ej.: %, piezas, días', corto: true },
      { k: 'sentido', l: 'Gana el que tiene', t: 'select', op: [['mayor', 'Valor más alto'], ['menor', 'Valor más bajo']], def: 'mayor' },
      { k: 'meta', l: 'Meta (opcional)', t: 'number' },
      {
        k: 'filas', l: 'Talleres', t: 'tabla', columnas: [
          { k: 'taller', l: 'Taller', t: 'select', op: '@talleres', libre: true },
          { k: 'valor', l: 'Valor', t: 'number' },
          { k: 'nota', l: 'Nota (opcional)', t: 'text' },
        ],
      },
      { k: 'comentario', l: 'Comentario (opcional)', t: 'rico', linea: true },
    ],
  },
  ordenes: {
    nombre: 'Órdenes importantes', icono: 'lista', color: '#dc2626',
    descripcion: 'Órdenes prioritarias y los talleres que participan',
    ayuda: 'Se ordenan por prioridad y fecha de entrega. Las atrasadas se marcan en rojo.',
    campos: [
      { k: 'titulo', l: 'Título', t: 'rico', linea: true, def: 'Órdenes importantes' },
      { k: 'taller', l: 'Subtítulo', t: 'select', op: '@talleres', libre: true, vacio: 'Todos los talleres' },
      {
        k: 'filas', l: 'Órdenes', t: 'tabla', columnas: [
          { k: 'origen', l: 'Origen', t: 'select', op: '@ubicaciones' },
          { k: 'orden', l: 'Orden', t: 'text' },
          { k: 'talleres', l: 'Talleres', t: 'multi', op: '@talleres' },
          { k: 'descripcion', l: 'Producto / descripción', t: 'text' },
          { k: 'cantidad', l: 'Cant.', t: 'number' },
          { k: 'entrega', l: 'Entrega', t: 'date' },
          { k: 'estado', l: 'Estado', t: 'select', op: ['Pendiente', 'En proceso', 'Detenida', 'Lista'], def: 'Pendiente' },
          { k: 'prioridad', l: 'Prioridad', t: 'select', op: ['Urgente', 'Alta', 'Normal'], def: 'Alta' },
        ],
      },
    ],
  },
  imagen: {
    nombre: 'Imagen', icono: 'imagen', color: '#475569',
    descripcion: 'Un diseño ya hecho (Canva, PowerPoint exportado, foto)',
    ayuda: 'Para pantalla horizontal use imágenes de 1920 × 1080 px.',
    campos: [
      { k: 'imagen', l: 'Imagen', t: 'imagen', req: true },
      { k: 'completa', l: 'Tamaño', t: 'select', op: [['si', 'Pantalla completa (oculta encabezado)'], ['no', 'Dentro del marco']], def: 'si' },
      { k: 'ajuste', l: 'Ajuste', t: 'select', op: [['contain', 'Mostrar completa'], ['cover', 'Llenar (puede recortar)']], def: 'contain' },
    ],
  },
};

// Íconos disponibles para las categorías de anuncios
window.ICONOS_CATEGORIA = [['megafono', 'Megáfono'], ['usuario', 'Persona'], ['alerta', 'Alerta'], ['escudo', 'Escudo'], ['info', 'Información'],
  ['calendario', 'Calendario'], ['fiesta', 'Celebración'], ['check', 'Visto bueno'], ['trofeo', 'Trofeo'], ['camion', 'Camión'], ['escoba', 'Limpieza'], ['grafico', 'Gráfica']];

// Opciones de formato del editor de texto
window.RICO = {
  fuentes: [['rf-sans', 'Normal (Inter)'], ['rf-serif', 'Clásica (Merriweather)'], ['rf-display', 'Angosta (Oswald)'], ['rf-mano', 'Manuscrita (Caveat)'], ['rf-mono', 'Máquina (Roboto Mono)']],
  tamanos: [['rt-xs', 'Muy pequeño'], ['rt-s', 'Pequeño'], ['rt-n', 'Normal'], ['rt-l', 'Grande'], ['rt-xl', 'Muy grande'], ['rt-xxl', 'Enorme']],
  colores: [['rc-normal', '#f4f5f7', 'Blanco'], ['rc-gris', '#9ca3af', 'Gris'], ['rc-rojo', '#f87171', 'Rojo'], ['rc-naranja', '#fb923c', 'Naranja'],
    ['rc-amarillo', '#facc15', 'Amarillo'], ['rc-verde', '#4ade80', 'Verde'], ['rc-azul', '#60a5fa', 'Azul'], ['rc-morado', '#c084fc', 'Morado'], ['rc-acento', null, 'Color de la plantilla']],
};
