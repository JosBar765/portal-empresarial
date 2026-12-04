// Si la vuelta anterior sigue corriendo, devuelve esa misma en vez de empezar otra encima.
module.exports = (tarea) => {
  let enCurso = null;
  return (...argumentos) => {
    if (!enCurso) enCurso = Promise.resolve(tarea(...argumentos)).finally(() => { enCurso = null; });
    return enCurso;
  };
};
