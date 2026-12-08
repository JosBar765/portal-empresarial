// public/modules/tickets/js/views/reporte.js
// Reporte IT: cifras, gráficas y tabla por técnico de los tickets reportados en un periodo. Se descarga en PDF o para Excel.
import { h, montar } from '../utils/dom.js';
import * as api from '../api/ticketsApi.js';
import { hoyISO, sumarDias, MESES } from '../utils/formato.js';
import { select, linea, casilla, validar } from '../components/campos.js';
import { abrirHoja } from '../components/modal.js';
import { boton, vacio, cargando, mostrarError } from './estados.js';
import { doble } from './lista.js';

const PERIODOS = [['hoy', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['anterior', 'Mes anterior'], ['anio', 'Este año'], ['rango', 'Rango de fechas…']];
// Los filtros se conservan al salir y volver.
const filtros = { periodo: 'mes', desde: '', hasta: '', sedeId: '', categoriaId: '', tecnicoId: '' };

function fechas() {
  const hoy = hoyISO();
  const primero = `${hoy.slice(0, 8)}01`;
  if (filtros.periodo === 'hoy') return { desde: hoy, hasta: hoy };
  if (filtros.periodo === 'semana') return { desde: sumarDias(hoy, -((new Date(`${hoy}T00:00:00Z`).getUTCDay() + 6) % 7)), hasta: hoy };
  if (filtros.periodo === 'anterior') {
    const fin = sumarDias(primero, -1);
    return { desde: `${fin.slice(0, 8)}01`, hasta: fin };
  }
  if (filtros.periodo === 'anio') return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
  if (filtros.periodo === 'rango') return { desde: filtros.desde, hasta: filtros.hasta };
  return { desde: primero, hasta: hoy };
}

function enPalabras(desde, hasta) {
  const largo = (v, conMes = true, conAnio = true) => `${Number(v.slice(8, 10))}${conMes ? ` de ${MESES[Number(v.slice(5, 7)) - 1]}` : ''}${conAnio ? ` de ${v.slice(0, 4)}` : ''}`;
  if (desde === hasta) return largo(desde);
  const mismoAnio = desde.slice(0, 4) === hasta.slice(0, 4);
  const mismoMes = mismoAnio && desde.slice(0, 7) === hasta.slice(0, 7);
  return `${largo(desde, !mismoMes, !mismoAnio)} al ${largo(hasta)}`;
}

const pct = (v) => (v === null ? '—' : `${v} %`);
const duracion = (m) => (m === null ? '—' : (m < 60 ? `${m} min` : `${Math.round(m / 6) / 10} h`));

const kpi = ([titulo, valor, nota]) => h('div', { class: 'tkt-kpi' },
  h('span', { class: 'tkt-kpi-titulo', text: titulo }), h('strong', { class: 'tkt-kpi-valor', text: String(valor) }), nota ? h('span', { class: 'tkt-kpi-nota', text: nota }) : null);

function barras(titulo, lista) {
  const maximo = Math.max(1, ...lista.map(g => g.n));
  return h('section', { class: 'tkt-card' }, h('h2', { text: titulo }),
    lista.length
      ? h('ul', { class: 'tkt-barras' }, lista.map(g => {
        const barra = h('div', { class: 'tkt-barra', 'aria-hidden': 'true' });
        barra.style.width = `${g.n / maximo * 100}%`;
        return h('li', {}, h('span', { text: g.nombre, title: g.nombre }), h('div', {}, barra), h('strong', { text: String(g.n) }));
      }))
      : h('p', { class: 'tkt-tenue', text: 'Todavía no hay datos.' }));
}

function porTecnico(tecnicos) {
  if (!tecnicos.length) return h('section', { class: 'tkt-card' }, h('h2', { text: 'Por técnico' }), h('p', { class: 'tkt-tenue', text: 'Nadie ha tomado tickets de este periodo.' }));
  const columnas = [['Técnico', t => t.nombre], ['Tomados', t => t.tomados], ['Resueltos', t => t.resueltos], ['A tiempo', t => pct(t.a_tiempo)], ['Promedio', t => duracion(t.min_promedio)], ['Visitas', t => t.visitas], ['Calificación buena', t => pct(t.buena)]];
  return [
    h('div', { class: 'tkt-tabla-contenedor', role: 'region', 'aria-label': 'Por técnico', tabindex: '0' }, h('table', { class: 'tkt-tabla' },
      h('thead', {}, h('tr', {}, columnas.map(c => h('th', { scope: 'col', text: c[0] })))),
      h('tbody', {}, tecnicos.map(t => h('tr', {}, columnas.map(c => h('td', {}, String(c[1](t))))))))),
    h('ul', { class: 'tkt-tarjetas', 'aria-label': 'Por técnico' }, tecnicos.map(t => h('li', { class: 'tkt-tarjeta' },
      doble(t.nombre, `${t.tomados} tomados · ${t.resueltos} resueltos · ${pct(t.a_tiempo)} a tiempo`),
      h('span', { class: 'tkt-tenue', text: `Promedio ${duracion(t.min_promedio)} · ${t.visitas} visitas · ${pct(t.buena)} buena` }))))
  ];
}

export async function mostrarReporte(cont) {
  const zona = h('div', {});
  const subtitulo = h('p', {});
  let datos = null;
  let pedido = 0;

  const parametros = () => ({ ...fechas(), sedeId: filtros.sedeId, categoriaId: filtros.categoriaId, tecnicoId: filtros.tecnicoId });
  const descargar = async (formato, extra) => {
    try {
      await api.descargarReporte(formato, { ...parametros(), ...extra });
    } catch (error) {
      window.toast?.error('No se pudo descargar', error.message);
    }
  };

  // Lo que dice el encabezado del PDF sobre los filtros elegidos.
  function textoDeFiltros() {
    const o = datos.opciones;
    const nombre = (lista, id) => lista.find(x => String(x.id) === String(id))?.nombre;
    const sede = filtros.sedeId === 'remotas' ? 'Tiendas Trofex' : (nombre(o.sedes, filtros.sedeId) || 'Todas las sedes');
    return [sede, nombre(o.categorias, filtros.categoriaId), nombre(o.tecnicos, filtros.tecnicoId)].filter(Boolean).join(' · ');
  }

  function opcionesPdf() {
    const partes = [['cifras', casilla('Cifras principales', true)], ['graficas', casilla('Gráficas por sede, categoría y causa', true)], ['tecnicos', casilla('Tabla por técnico', true)],
      ['vencidos', casilla('Lista de tickets vencidos', true)], ['lista', casilla('Lista completa de tickets', false)]];
    abrirHoja({
      titulo: 'Descargar PDF', subtitulo: 'Hoja A4 vertical.',
      contenido: h('fieldset', { class: 'tkt-campo' }, h('legend', { text: 'Contenido' }), partes.map(p => p[1].el)),
      acciones: [{
        texto: 'Descargar', textoOcupado: 'Generando…', alHacerClic: async () => {
          if (!partes.some(p => p[1].valor())) throw new Error('Elige al menos una parte.');
          await api.descargarReporte('pdf', { ...parametros(), filtros: textoDeFiltros(), ...Object.fromEntries(partes.map(([k, c]) => [k, c.valor() ? '1' : '0'])) });
        }
      }]
    });
  }

  const excel = boton('Exportar Excel', () => descargar('csv'), false);
  const pdf = boton('Descargar PDF', opcionesPdf);

  const periodo = select('Periodo', PERIODOS.map(([valor, texto]) => ({ valor, texto })), { vacio: null, valor: filtros.periodo });
  const sede = select('Sede', [], { vacio: 'Todas' });
  const categoria = select('Categoría', [], { vacio: 'Todas' });
  const tecnico = select('Técnico', [], { vacio: 'Todos' });

  function llenarFiltros(o) {
    const remotas = o.sedes.filter(s => s.atencion === 'remota');
    sede.opciones([
      ...o.sedes.filter(s => s.atencion !== 'remota').map(s => ({ valor: s.id, texto: s.nombre })),
      ...(remotas.length ? [{ valor: 'remotas', texto: `Todas las tiendas Trofex (${remotas.length})` }] : []),
      ...remotas.map(s => ({ valor: s.id, texto: s.nombre, grupo: 'Tiendas Trofex' }))
    ], filtros.sedeId);
    categoria.opciones(o.categorias.map(c => ({ valor: c.id, texto: c.nombre })), filtros.categoriaId);
    tecnico.opciones(o.tecnicos.map(t => ({ valor: t.id, texto: t.nombre })), filtros.tecnicoId);
  }

  function pintar() {
    const c = datos.cifras;
    subtitulo.textContent = `${enPalabras(datos.desde, datos.hasta)} · según la fecha del reporte`;
    excel.disabled = pdf.disabled = !c.recibidos;
    if (!c.recibidos) {
      montar(zona, vacio({
        icono: 'bar-chart-outline', titulo: 'No hay tickets en ese periodo', texto: 'Cambia las fechas o quita filtros.',
        acciones: [boton('Ver este mes', () => { Object.assign(filtros, { periodo: 'mes', sedeId: '', categoriaId: '', tecnicoId: '' }); periodo.poner('mes'); cargar(); })]
      }));
      return;
    }
    montar(zona,
      datos.truncado ? h('p', { class: 'tkt-aviso tkt-aviso--atencion' }, h('span', { text: 'Hay demasiados tickets para un solo reporte: acorta el periodo.' })) : null,
      h('div', { class: 'tkt-rep-kpis' }, [
        ['Tickets recibidos', c.recibidos], ['Resueltos', c.resueltos], ['Resueltos a tiempo', pct(c.a_tiempo)],
        ['Tiempo para tomarlo', duracion(c.min_tomar), 'en horas hábiles'], ['Tiempo para resolver', duracion(c.min_resolver), 'sin contar esperas'], ['Reabiertos', c.reabiertos]
      ].map(kpi)),
      h('div', { class: 'tkt-rep-graficas' }, barras('Por sede', datos.porSede), barras('Por categoría', datos.porCategoria), barras('Causas', datos.causas)),
      porTecnico(datos.tecnicos));
  }

  async function cargar() {
    const turno = ++pedido;
    montar(zona, cargando());
    excel.disabled = pdf.disabled = true;
    try {
      const respuesta = await api.reporte(parametros());
      if (turno !== pedido) return;
      datos = respuesta;
      llenarFiltros(datos.opciones);
      pintar();
    } catch (error) {
      if (turno === pedido) mostrarError(zona, error, cargar);
    }
  }

  function pedirRango() {
    const actual = datos || { desde: hoyISO(), hasta: hoyISO() };
    const desde = linea('Desde', { tipo: 'date', valor: filtros.desde || actual.desde, obligatorio: true });
    const hasta = linea('Hasta', { tipo: 'date', valor: filtros.hasta || actual.hasta, obligatorio: true });
    let aplicado = false;
    const hoja = abrirHoja({
      titulo: 'Rango de fechas',
      contenido: h('div', { class: 'tkt-conf-par' }, desde.el, hasta.el),
      acciones: [{
        texto: 'Aplicar', alHacerClic: () => {
          if (!validar([[desde, 'Elige la fecha inicial.'], [hasta, hasta.valor() ? 'No puede ser antes de la inicial.' : 'Elige la fecha final.', hasta.valor() && hasta.valor() >= desde.valor()]])) return false;
          Object.assign(filtros, { periodo: 'rango', desde: desde.valor(), hasta: hasta.valor() });
          aplicado = true;
          cargar();
          return true;
        }
      }]
    });
    // Si se cierra sin aplicar, el selector vuelve al periodo anterior.
    const vigilante = new MutationObserver(() => {
      if (hoja.el.isConnected) return;
      vigilante.disconnect();
      if (!aplicado) periodo.poner(filtros.periodo);
    });
    vigilante.observe(document.querySelector('#modals-root'), { childList: true });
  }

  periodo.control.addEventListener('change', () => {
    if (periodo.valor() === 'rango') { pedirRango(); return; }
    filtros.periodo = periodo.valor();
    cargar();
  });
  for (const [campo, clave] of [[sede, 'sedeId'], [categoria, 'categoriaId'], [tecnico, 'tecnicoId']]) {
    campo.control.addEventListener('change', () => { filtros[clave] = campo.valor(); cargar(); });
  }

  montar(cont,
    h('div', { class: 'tkt-pagina-titulo' }, h('div', {}, h('h1', { text: 'Reporte IT' }), subtitulo), h('div', { class: 'tkt-acciones-titulo' }, excel, pdf)),
    h('div', { class: 'tkt-rep-filtros' }, periodo.el, sede.el, categoria.el, tecnico.el),
    zona);
  await cargar();
  return {};
}
