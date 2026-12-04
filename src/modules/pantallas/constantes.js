// src/modules/pantallas/constantes.js
// Permisos, límites y textos del módulo Pantallas.
const PERMISOS = { VER: 'pantallas.ver', EDITAR: 'pantallas.editar', ADMINISTRAR: 'pantallas.administrar' };

const TIPOS = ['anuncio', 'cumpleanos', 'actividad', 'descarga', 'limpieza', 'metricas', 'ranking', 'ordenes', 'imagen'];

const NIVEL_CUMPLE = { ninguno: 0, agregar: 1, completo: 2 };

const IMAGEN = {
  TIPOS: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  MAX_MB: 10,
  MAX_BYTES: 10 * 1024 * 1024,
  CAMPO: 'archivo',
  SUBIDAS_POR_VENTANA: 60,
  VENTANA_MS: 10 * 60 * 1000
};

const TELEVISION = { CONSULTAS_POR_VENTANA: 600, VENTANA_MS: 60 * 1000 };

// El cuerpo de un contenido (tablas pegadas de Excel) o una importación pasa del límite general del portal.
const LIMITE_CUERPO = '2mb';

const LARGOS = {
  TITULO: 200, NOMBRE_PANTALLA: 100, DESCRIPCION: 300, CINTA: 1000, SLUG: 60, AUTOR: 150,
  NOMBRE_CUMPLE: 120, AREA: 80, EMPRESA: 120, LOGO: 300, TALLER: 60, UBICACION: 80, CATEGORIA: 40
};

const DEFECTOS = { TITULO: 'Sin título', PANTALLA: 'Pantalla', TEMA: '#C8102E', DURACION_PANTALLA: 12, ICONO: 'megafono' };

const TEXTOS = {
  tipoInvalido: 'El tipo de contenido no es válido. Elige una de las plantillas disponibles.',
  contenidoNoExiste: 'Ese contenido ya no existe. Recarga la lista.',
  sinAccesoContenido: 'No tienes acceso a este contenido: no se muestra en ninguna de tus pantallas.',
  contenidoAjeno: 'Este contenido también se muestra en pantallas que no tienes asignadas. Pide a un administrador que lo cambie.',
  soloAdminTodas: 'Solo un administrador puede publicar en todas las pantallas.',
  pantallaNoAsignada: 'Elegiste una pantalla que no tienes asignada.',
  soloLectura: 'Tu usuario solo puede consultar. Para cambiar algo necesitas el permiso «Editar contenidos de Pantallas».',
  apagarAntes: (titulo) => `«${titulo}» está encendido. Apágalo antes de eliminarlo.`,
  direccionInvalida: 'Indica si el contenido sube o baja.',
  pantallaNoExiste: 'Esa pantalla ya no existe. Recarga la lista.',
  noTienesPantalla: 'No tienes asignada esta pantalla.',
  cumpleSoloAgregar: 'Tu usuario solo puede agregar cumpleaños, no modificarlos ni borrarlos.',
  cumpleSinPermiso: 'Tu usuario no tiene permiso para la lista de cumpleaños.',
  cumpleSinReemplazo: 'Tu usuario solo puede agregar cumpleaños; no puede reemplazar la lista.',
  cumpleReemplazoVacio: 'No hay ninguna persona para importar, así que la lista actual no se reemplazó. Pega al menos una fila.',
  cumpleNoExiste: 'Ese cumpleaños ya no existe. Recarga la lista.',
  cumpleSinNombre: 'Falta el nombre.',
  cumpleFecha: (nombre) => `La fecha de «${nombre}» no es válida: el día va de 1 a 31 y el mes de 1 a 12.`,
  sinArchivo: 'Elige una imagen JPG, PNG, WEBP o GIF.',
  imagenTipo: (nombre) => `«${nombre}» no es una imagen válida. Usa JPG, PNG, WEBP o GIF.`,
  imagenPesada: 'La imagen pesa más de 10 MB. Redúcela y vuelve a subirla.',
  imagenDimensiones: (nombre) => `«${nombre}» tiene dimensiones demasiado grandes o no se puede leer (máximo 40 megapíxeles).`,
  televisionNoExiste: 'Esta dirección ya no muestra ninguna pantalla. Copia la dirección nueva desde el panel.',
  demasiadasConsultas: 'Demasiadas consultas seguidas.',
  demasiadasSubidas: 'Subiste demasiadas imágenes seguidas. Espera unos minutos.',
  usuarioSinModulo: 'Ese usuario no tiene acceso al módulo Pantallas.',
  usuarioAdmin: 'Un administrador de Pantallas ya tiene todas las pantallas y el permiso completo de cumpleaños.'
};

module.exports = { PERMISOS, TIPOS, NIVEL_CUMPLE, IMAGEN, TELEVISION, LIMITE_CUERPO, LARGOS, DEFECTOS, TEXTOS };
