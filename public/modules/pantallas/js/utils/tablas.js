// public/modules/pantallas/js/utils/tablas.js
// Reglas de las filas de las tablas de una plantilla.

// Una fila cuenta si tiene algo escrito en alguna columna que no sea de lista (las listas traen valor por defecto).
export const filaUtil = (campo, fila) => campo.columnas.some(col => col.t !== 'select' && String(fila?.[col.k] ?? '').trim() !== '');

// Copia sin filas vacías: lo que está en el formulario no se toca, para que siga coincidiendo con lo dibujado.
export function datosParaGuardar(campos, datos) {
  const copia = { ...datos };
  for (const f of campos) if (f.t === 'tabla') copia[f.k] = (copia[f.k] || []).filter(fila => filaUtil(f, fila));
  return copia;
}
