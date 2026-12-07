// Formato, color y búsqueda de los reportes 5 y 6. Funciones puras (sin DOM ni estado).
import { TEXTOS_GERENCIA as T } from './textosGerencia.js';
import { formatearPorcentaje } from '../../utils/formatoPorcentaje.js';

export const RAYA = '—';
const AMBAR_DESDE = 70;
const sinDato = (n) => n === null || n === undefined || !Number.isFinite(Number(n));

export function textoPorcentaje(n) {
  if (sinDato(n)) return RAYA;
  return `${formatearPorcentaje(n)}%`; // en gerencia el símbolo va pegado
}

export const textoDias = (n) => (sinDato(n) ? RAYA : T.dias(Number(n)));

export function textoDiferencia(n) {
  if (sinDato(n)) return '';
  const signo = n > 0 ? '+' : (n < 0 ? '−' : '');
  return `${signo}${formatearPorcentaje(Math.abs(n))} ${T.puntos(n)}`;
}

export function nivelCumplimiento(porcentaje, meta) {
  if (sinDato(porcentaje)) return '';
  if (porcentaje >= meta) return 'verde';
  return porcentaje >= AMBAR_DESDE ? 'ambar' : 'rojo';
}

export const nombreSemana = (lunes) => T.semana(`${lunes.slice(8, 10)}/${lunes.slice(5, 7)}`);

export const textoTasa = (parte, total) => textoPorcentaje(total ? (parte / total) * 100 : null);

export function tipCumplimiento({ cumplimiento, aTiempo, atrasados }) {
  return T.tipCumplimiento(textoPorcentaje(cumplimiento), aTiempo, aTiempo + atrasados);
}

// Meta escrita por la persona: entero de 1 a 100, o null.
export function leerMeta(texto) {
  const limpio = String(texto ?? '').trim();
  const meta = /^\d{1,3}$/.test(limpio) ? Number(limpio) : 0;
  return meta >= 1 && meta <= 100 ? meta : null;
}

// Fracción de 0 a 1 para el largo de una barra.
export const razon = (n, maximo) => (maximo > 0 ? Math.min(Math.max(Number(n) / maximo || 0, 0), 1).toFixed(4) : '0');

export const normalizar = (texto) => String(texto ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

// Qué se ve de una jerarquía [{ nombre, hijos: [{ nombre }] }]; `plegados` = índices de grupos cerrados.
export function vistaJerarquia(grupos, { busqueda = '', plegados = new Set() } = {}) {
  const texto = normalizar(busqueda);
  const coincide = (x) => normalizar(x.nombre).includes(texto);
  return grupos.map((g, i) => {
    const abierto = !plegados.has(i);
    const todo = !texto || coincide(g);
    const hijos = g.hijos.map(h => todo || coincide(h));
    return { visible: todo || hijos.some(Boolean), abierto, hijos: hijos.map(ok => ok && abierto) };
  });
}
