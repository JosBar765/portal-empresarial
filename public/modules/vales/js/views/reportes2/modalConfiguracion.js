// Modal «Configuración de reportes»: la meta de cumplimiento de los reportes 5 y 6.
import { abrirModal, mostrarErrorModal } from '../../components/modal.js';
import { marcarErrorCampo, limpiarErrorCampo } from '../../components/validacion.js';
import { obtenerConfiguracionReportes, guardarConfiguracionReportes } from '../../api/valesApi.js';
import { escapeHtml } from '../../utils/formato.js';
import { leerMeta } from './gerenciaFormato.js';
import { TEXTOS_CONFIGURACION as T } from './textosGerencia.js';

export async function abrirConfiguracion({ disparador, alGuardar }) {
  let config;
  try {
    config = await obtenerConfiguracionReportes();
  } catch (error) {
    window.toast?.error(T.errorCargar, error.message);
    return;
  }
  const { overlay, cerrar } = abrirModal({
    title: T.titulo,
    bodyHtml: `<form class="rger-config" id="rger-config-form" novalidate>
      <div class="form-field">
        <label for="rger-config-meta">${escapeHtml(T.meta)}</label>
        <input type="text" id="rger-config-meta" inputmode="numeric" autocomplete="off" maxlength="3" value="${escapeHtml(config.metaCumplimiento)}" aria-describedby="rger-config-ayuda">
        <span class="campo-ayuda" id="rger-config-ayuda">${escapeHtml(T.ayuda)}</span>
      </div>
      <div class="form-field">
        <label for="rger-config-efectividad">${escapeHtml(T.metaEfectividad)}</label>
        <input type="text" id="rger-config-efectividad" inputmode="numeric" autocomplete="off" maxlength="3" value="${escapeHtml(config.metaEfectividad)}" aria-describedby="rger-config-ayuda-efectividad">
        <span class="campo-ayuda" id="rger-config-ayuda-efectividad">${escapeHtml(T.ayudaEfectividad)}</span>
      </div>
    </form>`,
    footerHtml: `<button type="button" class="btn btn--ghost" data-config="cancelar">${escapeHtml(T.cancelar)}</button><button type="submit" class="btn btn--primary" form="rger-config-form" data-config="guardar">${escapeHtml(T.guardar)}</button>`,
    alCerrar: () => setTimeout(() => disparador?.focus(), 0) // el botón puede seguir deshabilitado en este instante
  });
  const campo = overlay.querySelector('#rger-config-meta');
  const guardar = overlay.querySelector('[data-config="guardar"]');
  overlay.querySelector('[data-config="cancelar"]').addEventListener('click', cerrar);
  const campoEfectividad = overlay.querySelector('#rger-config-efectividad');
  campo.addEventListener('input', () => limpiarErrorCampo(campo));
  campoEfectividad.addEventListener('input', () => limpiarErrorCampo(campoEfectividad));
  overlay.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (guardar.disabled) return;
    const meta = leerMeta(campo.value);
    const metaEfectividad = leerMeta(campoEfectividad.value);
    limpiarErrorCampo(campo);
    limpiarErrorCampo(campoEfectividad);
    // Se marcan ambos errores y el foco va al primero.
    if (meta === null) marcarErrorCampo(campo, T.invalida);
    if (metaEfectividad === null) marcarErrorCampo(campoEfectividad, T.invalidaEfectividad);
    if (meta === null || metaEfectividad === null) { (meta === null ? campo : campoEfectividad).focus(); return; }
    guardar.disabled = true;
    try {
      await guardarConfiguracionReportes({ metaCumplimiento: meta, metaEfectividad });
      window.toast?.success(T.guardadaTitulo, T.guardadaTexto(meta, metaEfectividad));
      if (overlay.isConnected) cerrar();
      alGuardar();
    } catch (error) {
      guardar.disabled = false;
      mostrarErrorModal(overlay, error.message);
    }
  });
  campo.focus();
  campo.select();
}
