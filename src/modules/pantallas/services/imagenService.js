// src/modules/pantallas/services/imagenService.js
// Subida de imágenes al bucket del módulo y limpieza de las que ya nada usa.
const config = require('../../../config/env');
const storage = require('../../../core/files/supabaseStorage');
const subirYRegistrarArchivo = require('../../../core/files/subirYRegistrarArchivo');
const { tipoRealCoincide } = require('../../../core/files/fileSignature');
const { excedeElLimiteDePixeles } = require('../../../core/files/imagenDimensiones');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');
const contenidoRepository = require('../repositories/contenidoRepository');
const ajustesRepository = require('../repositories/ajustesRepository');
const { exigirEdicion, urlsQuitadas } = require('./reglas');
const { obtenerActor } = require('./actorService');
const { IMAGEN, TEXTOS } = require('../constantes');

const prefijoBucket = () => `${config.supabase.url.replace(/\/+$/, '')}/storage/v1/object/public/${config.supabase.bucketPantallas}/`;

async function subir(usuario, archivo) {
  exigirEdicion(await obtenerActor(usuario));
  if (!archivo) throw new ErrorDeNegocio(TEXTOS.sinArchivo, 400);
  const { buffer, mimetype, originalname } = archivo;
  if (!IMAGEN.TIPOS.includes(mimetype) || !tipoRealCoincide(buffer, mimetype)) throw new ErrorDeNegocio(TEXTOS.imagenTipo(originalname), 400);
  if (excedeElLimiteDePixeles(buffer, mimetype)) throw new ErrorDeNegocio(TEXTOS.imagenDimensiones(originalname), 400);
  const subida = await subirYRegistrarArchivo({
    buffer, nombreOriginal: originalname, mimeType: mimetype, storage: storage.pantallas, registrar: async (resultado) => resultado
  });
  return { url: subida.url };
}

// Se llama después de guardar: borra lo que se quitó y ya ningún contenido ni el logo usa. Fuera de producción no borra.
async function limpiar(antes, despues) {
  try {
    const quitadas = urlsQuitadas(antes, despues, prefijoBucket());
    if (!quitadas.length) return;
    const { logo } = await ajustesRepository.leer();
    for (const url of quitadas) {
      if (url === logo || await contenidoRepository.usaArchivo(url)) continue;
      await storage.pantallas.eliminar(url);
    }
  } catch (error) {
    // El cambio ya está guardado: un archivo sin borrar solo ocupa espacio.
    console.error('[Pantallas] No se pudo limpiar un archivo:', error.message);
  }
}

module.exports = { subir, limpiar };
