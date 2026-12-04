// public/modules/pantallas/js/state.js
export const state = {
  user: null,        // sesión del portal
  yo: null,          // quién es dentro del módulo (nivel, pantallas, cumpleaños)
  ajustes: null,
  socket: null,
  sucio: false,      // hay cambios sin guardar en el editor
  limpiezas: []      // se ejecutan al salir de la vista
};
