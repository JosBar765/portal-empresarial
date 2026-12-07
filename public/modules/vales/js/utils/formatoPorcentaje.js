// Porcentajes de Reportes, siempre con dos decimales y punto decimal. Funciones puras (sin DOM ni estado).
// Sin toLocaleString: su salida cambia según el navegador y el idioma.

// A dos decimales; un valor mayor que 0 y menor que 0.01 se conserva para no mostrarlo como cero. Sin base: null.
export function porcentajeONulo(parte, total) {
  if (!total) return null;
  const exacto = (parte / total) * 100;
  return exacto > 0 && exacto < 0.01 ? exacto : Math.round((parte / total) * 10000) / 100;
}

export function formatearPorcentaje(n) {
  if (n === null || n === undefined || n === '' || !Number.isFinite(Number(n))) return '—';
  const valor = Number(n);
  if (valor > 0 && valor < 0.01) return '<0.01';
  // `|| 0` evita el «-0.00».
  return (Math.round(valor * 100) / 100 || 0).toFixed(2);
}

export const conSimboloPorcentaje = (n) => {
  const texto = formatearPorcentaje(n);
  return texto === '—' ? texto : `${texto} %`;
};
