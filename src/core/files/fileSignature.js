// src/core/files/fileSignature.js
// Verifica el tipo REAL de un archivo por sus primeros bytes (magic
// number/firma) en vez de confiar solo en el Content-Type que el propio
// cliente declara en el multipart — un .svg/.html renombrado con
// Content-Type: image/png pasaría cualquier validación que solo mire el
// mimetype declarado, y terminaría servido bajo esa extensión en el bucket
// público de Supabase (XSS almacenado). Cubre únicamente los tipos que este
// proyecto realmente acepta (vale_documentos.tipo/`validarArchivos` en
// valeController.js) — cualquier otro tipo se rechaza sin excepción.
const FIRMAS = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png': [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
  // WEBP es un contenedor RIFF — 'RIFF' en los primeros 4 bytes y 'WEBP' en
  // los bytes 8-11 (entre medio va el tamaño del archivo, irrelevante aquí).
  'image/webp': [[0x52, 0x49, 0x46, 0x46]],
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // '%PDF'
  'image/gif': [[0x47, 0x49, 0x46, 0x38, 0x37, 0x61], [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]] // 'GIF87a' | 'GIF89a'
};

const EXTENSION_POR_TIPO = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'image/gif': '.gif'
};

function coincideFirma(buffer, firma) {
  if (buffer.length < firma.length) return false;
  return firma.every((byte, i) => buffer[i] === byte);
}

// `mimetypeDeclarado` es el que manda el cliente en el multipart — se usa
// solo para saber CONTRA QUÉ firma comparar, nunca se confía en él por sí
// solo. Devuelve false tanto si el tipo declarado no es uno de los
// permitidos como si los bytes reales no coinciden con esa firma.
function tipoRealCoincide(buffer, mimetypeDeclarado) {
  const normalizado = mimetypeDeclarado === 'image/jpg' ? 'image/jpeg' : mimetypeDeclarado;
  const firmas = FIRMAS[normalizado];
  if (!firmas || !buffer || !buffer.length) return false;
  if (!firmas.some(f => coincideFirma(buffer, f))) return false;
  if (normalizado === 'image/webp') {
    return buffer.length >= 12 && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  }
  return true;
}

// La extensión física del archivo en Storage se deriva del tipo YA
// VERIFICADO por tipoRealCoincide, nunca del nombre que mandó el usuario
// (path.extname(nombreOriginal) es 100% controlado por quien sube el archivo).
function extensionParaTipo(mimetypeDeclarado) {
  return EXTENSION_POR_TIPO[mimetypeDeclarado] || '';
}

const { excedeElLimiteDePixeles } = require('./imagenDimensiones');

const ARCHIVO_MAX_BYTES = 5 * 1024 * 1024;

// Valida las imágenes y PDF subidos (campos `imagenes` y `documentos`); compartido
// por la creación de vales y el generador de PDF de Administración.
function validarArchivos(files) {
  const imagenes = (files && files.imagenes) || [];
  const documentos = (files && files.documentos) || [];

  for (const img of imagenes) {
    // El Content-Type del multipart lo declara el propio cliente — nunca es
    // suficiente por sí solo (un .svg/.html renombrado podría pasarlo). Se
    // exige además que los primeros bytes del archivo coincidan de verdad
    // con ese tipo.
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(img.mimetype) || !tipoRealCoincide(img.buffer, img.mimetype)) {
      throw new Error(`Formato de imagen no soportado: ${img.originalname}`);
    }
    if (img.size > ARCHIVO_MAX_BYTES) {
      throw new Error(`La imagen ${img.originalname} supera los 5MB permitidos.`);
    }
    // Un archivo pequeño puede declarar miles de megapíxeles ("bomba de
    // descompresión") y agotar la memoria al decodificarlo para el PDF: se
    // rechaza leyendo solo la cabecera, antes de guardar nada.
    if (excedeElLimiteDePixeles(img.buffer, img.mimetype)) {
      throw new Error(`La imagen ${img.originalname} tiene dimensiones demasiado grandes o no se puede leer (máximo 40 megapíxeles).`);
    }
  }
  for (const doc of documentos) {
    if (doc.mimetype !== 'application/pdf' || !tipoRealCoincide(doc.buffer, doc.mimetype)) {
      throw new Error(`Formato de documento no soportado: ${doc.originalname} (solo se permite PDF).`);
    }
    if (doc.size > ARCHIVO_MAX_BYTES) {
      throw new Error(`El documento ${doc.originalname} supera los 5MB permitidos.`);
    }
  }
  return { imagenes, documentos };
}

module.exports = { tipoRealCoincide, extensionParaTipo, validarArchivos };
