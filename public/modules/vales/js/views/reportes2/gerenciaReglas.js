// Reglas de cálculo de los reportes 5 y 6: días, semanas, nivel de las gráficas y porcentajes. Puras (sin DOM ni estado).
import { porcentajeONulo } from '../../utils/formatoPorcentaje.js';

export const fechaDe = (valor) => String(valor || '').slice(0, 10);

// Atraso por día calendario: solo cuentan las fechas, nunca la hora.
export const diasEntre = (desde, hasta) => Math.max(0, Math.round((Date.parse(`${fechaDe(hasta)}T00:00:00Z`) - Date.parse(`${fechaDe(desde)}T00:00:00Z`)) / 864e5));

const sumarDias = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const lunesDe = (valor) => sumarDias(fechaDe(valor), -((new Date(`${fechaDe(valor)}T00:00:00Z`).getUTCDay() + 6) % 7));

// Lunes de cada semana que toca el período, en orden (también las semanas sin vales).
export function semanasDelPeriodo({ desde, hasta }) {
  const semanas = [];
  for (let lunes = lunesDe(desde); lunes <= fechaDe(hasta); lunes = sumarDias(lunes, 7)) semanas.push(lunes);
  return semanas;
}

// Una sola persona elegida: sus semanas; varias personas o un solo taller o tienda: por persona; si no, por grupo.
export function nivelGrafica(gruposSel, personasSel) {
  if (personasSel.size === 1) return 'semana';
  return personasSel.size > 1 || gruposSel?.size === 1 ? 'persona' : 'grupo';
}

// A dos decimales; entre 0 y 0.01 se conserva para que la pantalla pueda mostrar «<0.01%».
export const porcentaje = porcentajeONulo;

// Puntos porcentuales respecto de la meta, a dos decimales.
export const diferencia = (valor, meta) => (valor === null ? null : Math.round((valor - meta) * 100) / 100);

// Si el redondeo alcanzaría la meta o el 100% sin cumplirlos, se redondea hacia abajo.
export function cumplimiento(aTiempo, total, meta) {
  const valor = porcentaje(aTiempo, total);
  if (valor === null || ![meta, 100].some(limite => valor >= limite && aTiempo * 100 < limite * total)) return valor;
  return Math.floor((aTiempo * 10000) / total) / 100;
}
