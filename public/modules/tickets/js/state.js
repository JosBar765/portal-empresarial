// public/modules/tickets/js/state.js
export const state = {
  user: null,
  socket: null,
  catalogo: null,   // lo que entrega /api/tickets/formulario (sedes, categorías, listas, persona, equipo)
  vista: null       // la pantalla abierta ahora: { id?, liberar?, refrescar? }
};
