// src/modules/tickets/services/archivoService.js
// Fotos (y, para IT, cotizaciones en PDF): se validan por su tipo REAL, se optimizan y se suben al Storage; en la base
// solo queda la URL. Si la operación no termina, lo subido se borra (solo en producción).
const crypto = require('crypto');
const { tipoRealCoincide } = require('../../../core/files/fileSignature');
const { excedeElLimiteDePixeles } = require('../../../core/files/imagenDimensiones');
const imageOptimizer = require('../../../core/files/imageOptimizer');
const supabaseStorage = require('../../../core/files/supabaseStorage');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');

const IMAGENES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const PDF = 'application/pdf';
const MAX_BYTES = 5 * 1024 * 1024;

const limpio = (nombre) => String(nombre || 'archivo').replace(/[<>"'&]/g, '').slice(0, 120);

class ArchivoService {
  validar(files, { max, conPdf = false }) {
    const lista = files || [];
    if (lista.length > max) throw new ErrorDeNegocio(`Puedes agregar hasta ${max} archivo${max === 1 ? '' : 's'}.`, 400);
    const tipos = conPdf ? [...IMAGENES, PDF] : IMAGENES;
    for (const f of lista) {
      const nombre = limpio(f.originalname);
      if (!tipos.includes(f.mimetype) || !tipoRealCoincide(f.buffer, f.mimetype)) {
        throw new ErrorDeNegocio(`«${nombre}» no es un archivo válido. Usa JPG, PNG o WebP${conPdf ? ' o PDF' : ''}.`, 400);
      }
      if (f.size > MAX_BYTES) throw new ErrorDeNegocio(`«${nombre}» pesa más de 5 MB.`, 400);
      if (f.mimetype !== PDF && excedeElLimiteDePixeles(f.buffer, f.mimetype)) throw new ErrorDeNegocio(`«${nombre}» es demasiado grande o no se puede leer.`, 400);
    }
    return lista;
  }

  // [{ url, nombre }]
  async subir(files) {
    const subidos = [];
    try {
      for (const f of files || []) {
        const buffer = f.mimetype === PDF ? f.buffer : await imageOptimizer.optimizar(f.buffer, f.mimetype);
        const subida = await supabaseStorage.tickets.subir(buffer, f.originalname, f.mimetype, `tkt-${crypto.randomBytes(12).toString('hex')}`);
        subidos.push({ url: subida.url, nombre: limpio(f.originalname) });
      }
    } catch (error) {
      await this.descartar(subidos);
      throw error;
    }
    return subidos;
  }

  async descartar(archivos) {
    for (const archivo of archivos || []) {
      try { await supabaseStorage.tickets.eliminar(archivo.url); } catch (error) { console.error('[Tickets] No se pudo borrar un archivo huérfano:', error.message); }
    }
  }
}

module.exports = new ArchivoService();
