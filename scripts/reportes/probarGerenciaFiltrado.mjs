// Filtrado en el navegador de los reportes 5 y 6 sobre lo generado (sin consultar). Sin base de datos ni navegador:
// node scripts/reportes/probarGerenciaFiltrado.mjs
import assert from 'node:assert/strict';

const base = new URL('../../public/modules/vales/js/views/reportes2/', import.meta.url);
const { filtrarTalleres, filtrarVendedores } = await import(new URL('gerenciaFiltrado.js', base).href);

let casos = 0;
const caso = (nombre, fn) => { try { fn(); casos++; } catch (error) { console.error(`[FALLO] ${nombre}`); throw error; } };

const periodo = { desde: '2026-10-01', hasta: '2026-10-31', corte: '2026-10-31', cerrado: true };
const fila = (tallerId, disenadorId) => ({ tallerId, disenadorId, retirada: false, rechazosIngreso: 0, propuestasRechazadas: [] });
const entregado = { entregadoTallerEn: '2026-10-09', llegoAlAsesorEn: '2026-10-09' };
const pendiente = { entregadoTallerEn: null, llegoAlAsesorEn: null };

const talleres = {
  titulo: 'Talleres', alcance: 'todas', periodo, meta: 90,
  filtros: {
    talleres: [{ id: 1, nombre: 'Diseño', paises: ['Guatemala'] }, { id: 2, nombre: 'Protextil', paises: ['Guatemala'] }, { id: 3, nombre: 'Local', paises: [] }],
    disenadores: [{ id: 7, nombre: 'Ana · Encargado', tallerIds: [1] }, { id: 8, nombre: 'Beto', tallerIds: [2] }]
  },
  personal: [{ id: 7, tallerIds: [1] }, { id: 8, tallerIds: [2] }],
  personas: [{ id: 7, nombre: 'Ana' }, { id: 8, nombre: 'Beto' }],
  vales: [
    { id: 1, fechaEntrega: '2026-10-10', ...entregado, filas: [fila(1, 7)] },
    { id: 2, fechaEntrega: '2026-10-10', ...pendiente, filas: [fila(2, 8)] }
  ]
};
const R5 = (seleccion) => filtrarTalleres(talleres, seleccion);

caso('R5 sin selección: todo, con rótulos «Todos»', () => {
  const r = R5();
  assert.deepEqual([r.totales.asignados, r.totales.meta, r.nivel], [2, 90, 'grupo']);
  assert.deepEqual(r.resumenFiltros, ['Talleres: Todos', 'Diseñadores: Todos']);
  assert.deepEqual([r.titulo, r.alcance, r.periodo, r.filtros], [talleres.titulo, 'todas', periodo, talleres.filtros]);
});

caso('R5: elegir taller baja a diseñadores; elegir diseñador, a semanas', () => {
  const taller = R5({ tallerIds: [1] });
  assert.deepEqual([taller.totales.asignados, taller.nivel, taller.sujeto], [1, 'persona', 'Diseño']);
  assert.equal(taller.resumenFiltros[0], 'Taller: Diseño');
  const persona = R5({ disenadorIds: [8] });
  assert.deepEqual([persona.nivel, persona.sujeto, persona.totales.pendientes], ['semana', 'Beto', 1]);
  assert.equal(persona.resumenFiltros[1], 'Diseñador: Beto');
});

caso('R5: rótulo de país o cantidad; lo que ya no existe se descarta', () => {
  assert.equal(R5({ tallerIds: [1, 2] }).resumenFiltros[0], 'País: Guatemala');
  assert.equal(R5({ tallerIds: [1, 3] }).resumenFiltros[0], 'Talleres: 2 seleccionados');
  assert.equal(R5({ disenadorIds: [7, 8] }).resumenFiltros[1], 'Diseñadores: 2 seleccionados');
  const r = R5({ tallerIds: [99], disenadorIds: [99] });
  assert.deepEqual([r.tallerIds, r.disenadorIds, r.totales.asignados], [[], [], 2]);
});

caso('R5: personal con 0 vales solo al marcar la casilla; no altera lo generado', () => {
  const antes = JSON.stringify(talleres);
  const sinVales = { ...talleres, vales: [] };
  assert.deepEqual(filtrarTalleres(sinVales).talleres, []);
  assert.deepEqual(filtrarTalleres(sinVales, { incluirSinVales: true }).talleres.map(t => t.disenadores.map(d => d.id)), [[7], [8]]);
  R5({ tallerIds: [1], incluirSinVales: true });
  assert.equal(JSON.stringify(talleres), antes);
});

caso('R5 acotado: sin selección cuenta como elegidos solo sus talleres', () => {
  const propio = { ...talleres, alcance: 'acotadas', filtros: { ...talleres.filtros, talleres: [talleres.filtros.talleres[0]] }, vales: [talleres.vales[0]] };
  assert.deepEqual([filtrarTalleres(propio).nivel, filtrarTalleres(propio).sujeto], ['persona', 'Diseño']);
  const sinTalleres = { ...propio, filtros: { talleres: [], disenadores: [] }, personal: [], vales: [] };
  assert.equal(filtrarTalleres(sinTalleres).totales.asignados, 0);
});

const venta = (id, tiendaId, asesorId) => ({ id, tiendaId, asesorId, fechaEntrega: '2026-10-10', llegoAlAsesorEn: null, urgente: false, esMod: false });
const vendedores = {
  titulo: 'Vendedores', alcance: 'todas', periodo, meta: 90,
  filtros: {
    tiendas: [{ id: 1, nombre: 'Zona 10', pais_nombre: 'Guatemala', departamento_nombre: 'Ventas Trofex' }, { id: 2, nombre: 'Antigua', pais_nombre: 'Guatemala', departamento_nombre: null },
      { id: 3, nombre: 'San Salvador', pais_nombre: 'El Salvador', departamento_nombre: null }],
    asesores: [{ id: 7, nombre: 'Beto', tiendaId: 1 }, { id: 8, nombre: 'Ana', tiendaId: 2 }, { id: 5, nombre: 'Super (yo)', tiendaId: null }]
  },
  personas: [{ id: 7, nombre: 'Beto' }, { id: 8, nombre: 'Ana' }, { id: 5, nombre: 'Super' }],
  vales: [venta(1, 1, 7), venta(2, 2, 8), venta(3, 2, 8)]
};
const R6 = (seleccion) => filtrarVendedores(vendedores, seleccion);

caso('R6: tienda, asesor y casilla filtran sobre lo generado', () => {
  assert.deepEqual([R6().totales.creados, R6().grafica.nivel], [3, 'grupo']);
  assert.deepEqual(R6().resumenFiltros, ['Tiendas: Todas', 'Asesores: Todos']);
  const tienda = R6({ tiendaIds: [2] });
  assert.deepEqual([tienda.totales.creados, tienda.grafica.nivel, tienda.grafica.sujeto, tienda.resumenFiltros[0]], [2, 'persona', 'Antigua', 'Tienda: Antigua']);
  const asesor = R6({ asesorIds: [5] });
  assert.deepEqual([asesor.totales.creados, asesor.grafica.nivel, asesor.grafica.sujeto, asesor.resumenFiltros[1]], [0, 'semana', 'Super', 'Asesor: Super (yo)']);
  const sinVales = { ...vendedores, vales: [] };
  assert.deepEqual(filtrarVendedores(sinVales, { incluirSinVales: true }).tiendas.map(t => t.asesores.map(a => a.id)), [[8], [7]]);
});

caso('R6: rótulos de país, grupo y cantidad', () => {
  assert.equal(R6({ tiendaIds: [1, 2] }).resumenFiltros[0], 'País: Guatemala');
  assert.equal(R6({ tiendaIds: [1, 3] }).resumenFiltros[0], 'Tiendas: 2 seleccionadas');
  const dos = { ...vendedores, filtros: { ...vendedores.filtros, tiendas: [vendedores.filtros.tiendas[0], vendedores.filtros.tiendas[1], { id: 4, nombre: 'Xela', pais_nombre: 'Guatemala', departamento_nombre: 'Ventas Trofex' }] } };
  assert.equal(filtrarVendedores(dos, { tiendaIds: [1, 4] }).resumenFiltros[0], 'Grupo: Trofex');
});

caso('R6 acotado sin tiendas no muestra nada', () => {
  const r = filtrarVendedores({ ...vendedores, alcance: 'acotadas', filtros: { tiendas: [], asesores: [] } });
  assert.deepEqual([r.totales.creados, r.tiendas], [0, []]);
});

console.log(`Filtrado de los reportes de gerencia: ${casos} casos correctos.`);
