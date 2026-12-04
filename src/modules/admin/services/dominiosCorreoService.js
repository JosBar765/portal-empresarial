// src/modules/admin/services/dominiosCorreoService.js
// Con qué dominios de correo se pueden crear (o cambiar) usuarios. La lista se edita en Gestionar Usuarios; vacía, vale cualquiera.
const horarioRepository = require('../repositories/horarioRepository');
const { ErrorDeNegocio } = require('../../../core/utils/erroresHttp');

const CLAVE = 'admin.dominios_correo';
// El tamaño de `parametros_sistema.valor`.
const LARGO_MAXIMO = 100;
const DOMINIO = /^(?=.{3,80}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

class DominiosCorreoService {
  async listar() {
    const valor = await horarioRepository.obtenerParametro(CLAVE);
    return { dominios: String(valor || '').split(',').map(d => d.trim()).filter(Boolean) };
  }

  async guardar(datos) {
    if (!datos || !Array.isArray(datos.dominios)) throw new ErrorDeNegocio('Envía la lista de dominios.', 400);
    const dominios = [];
    for (const pedido of datos.dominios) {
      const dominio = typeof pedido === 'string' ? pedido.trim().toLowerCase().replace(/^@/, '') : '';
      if (!DOMINIO.test(dominio)) throw new ErrorDeNegocio('Escribe cada dominio así: empresa.com', 400);
      if (!dominios.includes(dominio)) dominios.push(dominio);
    }
    const valor = dominios.join(',');
    if (valor.length > LARGO_MAXIMO) throw new ErrorDeNegocio('La lista de dominios quedó demasiado larga. Quita alguno antes de agregar otro.', 400);
    await horarioRepository.guardarParametro(CLAVE, valor);
    return { dominios };
  }

  // Devuelve el correo limpio o falla diciendo con qué dominios se puede.
  async exigirPermitido(email) {
    const correo = email.trim();
    const { dominios } = await this.listar();
    if (!dominios.length) return correo;
    const partes = correo.toLowerCase().split('@');
    if (partes.length !== 2 || !partes[0] || /\s/.test(correo) || !dominios.includes(partes[1])) {
      const lista = dominios.map(d => `@${d}`);
      const texto = lista.length > 1 ? `${lista.slice(0, -1).join(', ')} o ${lista[lista.length - 1]}` : lista[0];
      throw new ErrorDeNegocio(`Usa un correo de: ${texto}.`, 400);
    }
    return correo;
  }
}

module.exports = new DominiosCorreoService();
