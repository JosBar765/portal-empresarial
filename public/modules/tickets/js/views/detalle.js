// public/modules/tickets/js/views/detalle.js
// La ficha de un ticket. Solo muestra los botones de las `acciones` que el servidor permite a esta persona.
import { state } from '../state.js';
import { h, icono, montar, montarSinSaltar } from '../utils/dom.js';
import { fechaHora, fechaVisita, cuando, hora, diaMes, diaSemana, soloNombre } from '../utils/formato.js';
import * as api from '../api/ticketsApi.js';
import { chipEstado, chipPrioridad, chipPlazo, chip, PRIORIDAD } from '../components/chips.js';
import { menu } from '../components/menu.js';
import { miniaturaAbrible } from '../components/visorFotos.js';
import { reducirImagen } from '../utils/imagen.js';
import * as hojas from './acciones.js';
import { firmarEnPantalla, subirHoja, abrirOrden, compartirOrden, enlaceOrden } from './firma.js';
import { boton, mostrarError } from './estados.js';

const SITUACION = { programada: 'programada', hecha: 'hecha', no_hecha: 'no se hizo', cancelada: 'cancelada' };

const aviso = (tipo, nombreIcono, texto, ...extra) => h('div', { class: `tkt-aviso tkt-aviso--${tipo}${extra.length ? ' tkt-aviso--accion' : ''}` }, icono(nombreIcono), h('span', { text: texto }), extra);
const bloque = (titulo, ...hijos) => h('section', { class: 'tkt-card tkt-bloque' }, h('h2', { text: titulo }), hijos);

export async function mostrarDetalle(cont, id) {
  let datos = await api.detalle(id);
  // Lo que se está escribiendo sobrevive a los refrescos en vivo.
  const borrador = { texto: '', interno: false, archivos: [], clave: api.claveDeOperacion() };

  const listo = (nuevos) => {
    if (nuevos && nuevos.eventos) { datos = nuevos; dibujar(); } else recargar();
  };
  const recargar = async () => {
    try { datos = await api.detalle(id); dibujar(); } catch (error) {
      if (error.status === 404) mostrarError(cont, error);
    }
  };
  const directa = async (ruta) => {
    try { listo(await api.accion(id, ruta)); } catch (error) { if (window.toast) window.toast.error('No se pudo completar', error.message); else mostrarError(cont, error, recargar); }
  };

  function botones(t, puede, esIT) {
    const principales = [];
    const mas = [];
    const si = (accion, lista, elemento) => { if (puede.has(accion)) lista.push(elemento); };
    if (esIT) {
      si('duplicado', mas, { texto: 'Marcar duplicado', alElegir: () => hojas.duplicado(t, listo) });
      if (t.estado !== 'nuevo') si('prioridad', mas, { texto: 'Cambiar prioridad', alElegir: () => hojas.prioridad(t, '', listo) });
      if (puede.has('asignar')) {
        if (t.estado === 'nuevo') principales.push(boton('Asignar a…', () => hojas.asignar(t, datos.equipo, listo), false));
        else mas.push({ texto: 'Reasignar', alElegir: () => hojas.asignar(t, datos.equipo, listo) });
      }
      si('devolver', mas, { texto: 'Devolver a la bandeja', alElegir: () => hojas.devolver(t, listo) });
      if (puede.has('orden') && !['resuelto', 'cerrado'].includes(t.estado)) {
        const celular = window.matchMedia('(max-width: 640px)').matches;
        mas.push({ texto: celular ? 'Compartir orden' : 'Imprimir orden', alElegir: () => (celular ? compartirOrden(t) : abrirOrden(t)) });
      }
      si('firmar', mas, { texto: 'Subir hoja firmada', alElegir: () => subirHoja(t, listo) });
      si('firmar', principales, boton('Firmar en pantalla', () => firmarEnPantalla(t, listo)));
      si('firmar', principales, boton('Imprimir orden', () => abrirOrden(t), false));
      si('anular', mas, { texto: 'Anular', peligro: true, alElegir: () => hojas.anular(t, listo) });
      si('tomar', principales, boton('Tomar', () => hojas.tomar(t, listo)));
      si('espera', principales, boton('Poner en espera', () => hojas.espera(t, listo), false));
      if (puede.has('programar_visita') && t.atencion !== 'remota') {
        si('visita_no_hecha', principales, boton('No se pudo visitar', () => hojas.visitaNoHecha(t, listo), false));
        principales.push(boton(t.estado === 'visita_programada' ? 'Cambiar fecha' : 'Programar visita', () => hojas.programarVisita(t, listo), false));
      }
      si('reanudar', principales, boton('Reanudar', () => directa('reanudar')));
      si('resolver', principales, boton('Resolver', () => hojas.resolver(t, listo)));
    } else {
      si('anular', principales, boton('Anular ticket', () => hojas.anular(t, listo), false));
    }
    si('rechazar', principales, boton('Rechazar', () => hojas.rechazar(t, listo), false));
    si('aprobar', principales, boton('Aprobar', () => hojas.aprobar(t, listo)));
    si('sigue_fallando', principales, boton('Sigue fallando', () => hojas.sigueFallando(t, listo), false));
    si('confirmar', principales, boton('Confirmar solución', () => hojas.confirmar(t, listo)));
    si('reabrir', principales, boton('Reabrir', () => hojas.reabrir(t, listo), false));
    if (t.estado === 'cerrado' && !puede.has('reabrir') && t.solicitante_id === state.user.id) {
      principales.push(h('a', { class: 'btn btn--ghost', href: `#/reportar?de=${t.id}`, text: 'Reportar de nuevo' }));
    }
    let visibles = principales;
    if (window.matchMedia('(max-width: 640px)').matches && principales.length > 1) {
      const principal = [...principales].reverse().find(b => b.classList.contains('btn--primary')) || principales[principales.length - 1];
      const otros = principales.filter(b => b !== principal);
      const segunda = otros.pop();
      mas.unshift(...otros.map(b => ({ texto: b.textContent, alElegir: () => b.click() })));
      visibles = [segunda, principal]; // la principal, siempre a la derecha
    }
    return h('div', { class: 'tkt-acciones' }, mas.length ? menu('Más', mas) : null, visibles);
  }

  function banners(t, puede) {
    const lista = [];
    const mio = t.solicitante_id === state.user.id;
    const visita = datos.visitas.find(v => v.situacion === 'programada');
    if (t.estado === 'visita_programada' && visita) {
      lista.push(aviso('info', 'calendar-outline', mio
        ? `${soloNombre(visita.tecnico)} irá el ${diaSemana(visita.programada_para)} ${diaMes(visita.programada_para)} a las ${hora(visita.programada_para)}. Ten el equipo a mano.`
        : `Visita: ${fechaVisita(visita.programada_para)} · ${visita.tecnico}`,
      ...(puede.has('otra_fecha') ? [boton('No puedo a esa hora', () => hojas.otraFecha(t, listo), false)] : [])));
    }
    if (t.estado === 'en_espera') {
      const motivo = [...datos.eventos].reverse().find(e => e.tipo === 'espera');
      lista.push(aviso('atencion', 'pause-circle-outline', motivo ? motivo.texto : 'En espera.',
        ...(puede.has('responder') ? [boton('Responder', () => hojas.responder(t, listo))] : [])));
    }
    if (t.estado === 'resuelto') {
      const falta = puede.has('firmar') ? ' Falta la confirmación o la firma.' : '';
      lista.push(aviso('exito', 'checkmark-circle-outline', `Resuelto: ${t.solucion || ''}${falta}${t.confirmar_antes ? ` Se cierra solo el ${diaMes(t.confirmar_antes)} si no ${mio ? 'respondes' : 'hay respuesta'}.` : ''}`));
    }
    if (t.estado === 'cerrado') {
      lista.push(aviso('info', 'lock-closed-outline', `Cerrado el ${diaMes(t.cerrado_en)}.${mio && t.reabrir_hasta ? ` Puedes reabrirlo hasta el ${diaMes(t.reabrir_hasta)}.` : ''}`));
    }
    if (t.estado === 'anulado') {
      const motivo = [...datos.eventos].reverse().find(e => ['anulacion', 'duplicado', 'rechazo'].includes(e.tipo));
      lista.push(aviso('peligro', 'close-circle-outline', t.principal ? `Anulado como duplicado de ${t.principal.correlativo}.` : (motivo ? motivo.texto : 'Anulado.'),
        ...(t.principal ? [h('a', { class: 'btn btn--ghost', href: `#/ticket/${t.principal.id}`, text: `Ver ${t.principal.correlativo}` })] : [])));
    }
    if (t.atencion === 'remota' && puede.has('resolver')) lista.push(aviso('info', 'desktop-outline', 'Sede remota: conéctate por AnyDesk. Si el equipo debe viajar a central, usa «Poner en espera».'));
    return lista;
  }

  function resumenTicket(t) {
    const fotos = datos.archivos.filter(a => !/\.pdf$/i.test(a.url)).map((a, i, todas) => ({ url: a.url, titulo: `Foto ${i + 1} de ${todas.length}`, detalle: `${t.correlativo} · ${fechaHora(a.creado_en)}`, nombreArchivo: a.nombre }));
    const otros = datos.archivos.filter(a => /\.pdf$/i.test(a.url));
    return h('section', { class: 'tkt-card' },
      h('div', { class: 'tkt-fila-chips' }, chipEstado(t), chipPrioridad(t.prioridad), chipPlazo(t),
        t.afectados ? chip(`${t.afectados + 1} personas afectadas`) : null, t.anterior ? h('a', { class: 'tkt-chip tkt-chip--neutro', href: `#/ticket/${t.anterior.id}`, text: `Continúa ${t.anterior.correlativo}` }) : null),
      t.descripcion ? h('p', { class: 'tkt-descripcion', text: t.descripcion }) : null,
      t.necesita_para ? h('p', { class: 'tkt-tenue', text: `Se necesita: ${diaMes(t.necesita_para)}/${t.necesita_para.slice(0, 4)}` }) : null,
      fotos.length ? h('ul', { class: 'tkt-fotos-lista tkt-fotos-lista--solo-ver' }, fotos.map((f, i) => h('li', { class: 'tkt-foto' }, miniaturaAbrible(fotos, i)))) : null,
      otros.length ? h('div', { class: 'tkt-fila-chips' }, otros.map(a => h('a', { class: 'tkt-chip tkt-chip--neutro', href: a.url, target: '_blank', rel: 'noopener noreferrer' }, icono('document-outline'), a.nombre))) : null);
  }

  function redactar(t, esIT) {
    const campo = h('textarea', { class: 'tkt-redactar-texto', rows: 2, maxlength: 2000, 'aria-label': 'Mensaje', placeholder: esIT ? 'Escribe una respuesta…' : 'Escribe un mensaje a IT…' });
    campo.value = borrador.texto;
    campo.addEventListener('input', () => { borrador.texto = campo.value; });
    const adjuntos = h('div', { class: 'tkt-fila-chips' });
    const dibujarAdjuntos = () => montar(adjuntos, borrador.archivos.map((a, i) => h('button', { type: 'button', class: 'tkt-chip tkt-chip--neutro', 'aria-label': `Quitar ${a.name}`, onclick: () => { borrador.archivos.splice(i, 1); dibujarAdjuntos(); } }, a.name, icono('close-outline'))));
    const archivo = h('input', { type: 'file', class: 'tkt-oculto', multiple: true, accept: esIT ? 'image/jpeg,image/png,image/webp,application/pdf' : 'image/jpeg,image/png,image/webp', tabindex: '-1', 'aria-hidden': 'true' });
    archivo.addEventListener('change', async () => {
      for (const f of Array.from(archivo.files).slice(0, 3 - borrador.archivos.length)) borrador.archivos.push(await reducirImagen(f));
      archivo.value = '';
      dibujarAdjuntos();
    });
    const interno = h('input', { type: 'checkbox', checked: borrador.interno });
    interno.addEventListener('change', () => { borrador.interno = interno.checked; });
    const error = h('p', { class: 'tkt-campo-error', role: 'alert', hidden: true });
    const enviar = boton('Enviar', async () => {
      if (!campo.value.trim() && !borrador.archivos.length) { campo.focus(); return; }
      enviar.disabled = true;
      error.hidden = true;
      try {
        const nuevos = await api.accion(t.id, 'comentarios', api.conArchivos({ texto: campo.value.trim(), interno: esIT && interno.checked, idempotencyKey: borrador.clave }, borrador.archivos));
        Object.assign(borrador, { texto: '', archivos: [], clave: api.claveDeOperacion() });
        listo(nuevos);
      } catch (e) {
        error.textContent = e.message;
        error.hidden = false;
        enviar.disabled = false;
      }
    });
    const rapidas = state.catalogo.listas.respuesta_rapida || [];
    dibujarAdjuntos();
    return h('div', { class: 'tkt-redactar' }, campo, adjuntos, error,
      h('div', { class: 'tkt-redactar-pie' },
        boton([icono('attach-outline'), esIT ? 'Adjuntar' : 'Foto'], () => archivo.click(), false), archivo,
        esIT && rapidas.length ? menu('Respuestas rápidas', rapidas.map(r => ({ texto: r.texto, alElegir: () => { campo.value = borrador.texto = r.texto; campo.focus(); } })), { arriba: true }) : null,
        esIT ? h('label', { class: 'tkt-casilla' }, interno, h('span', { text: 'Nota interna' })) : null,
        enviar));
  }

  function seguimiento(t, puede, esIT) {
    const porEvento = new Map();
    datos.archivos.filter(a => a.etapa !== 'reporte').forEach(a => porEvento.set(a.evento_id, [...(porEvento.get(a.evento_id) || []), a]));
    return h('section', { class: 'tkt-card' }, h('h2', { text: 'Seguimiento' }),
      h('ol', { class: 'tkt-hilo' }, datos.eventos.map(e => h('li', { class: `tkt-evento${e.interno ? ' tkt-evento--interno' : ''}` },
        h('time', { text: fechaHora(e.creado_en) }),
        h('div', {},
          h('strong', { text: `${e.usuario || 'Sistema'}${e.interno ? ' · nota interna' : ''}` }),
          e.texto ? h('p', { text: e.texto }) : null,
          (porEvento.get(e.id) || []).map(a => h('a', { class: 'tkt-chip tkt-chip--neutro', href: a.url, target: '_blank', rel: 'noopener noreferrer' }, icono('attach-outline'), a.nombre)))))),
      puede.has('comentar') ? redactar(t, esIT) : null);
  }

  function lateralIT(t, puede) {
    const telefono = String(t.telefono || '').replace(/[^\d+]/g, '');
    const selector = puede.has('prioridad')
      ? menu(`Prioridad: ${PRIORIDAD[t.prioridad] || '—'}`, state.catalogo.prioridades.filter(p => p.codigo !== t.prioridad).map(p => ({ texto: `${p.nombre} · resolver en ${p.minutos_resolver / 60} h`, alElegir: () => hojas.prioridad(t, p.codigo, listo) })))
      : h('p', { text: `Prioridad: ${PRIORIDAD[t.prioridad] || 'sin definir'}` });
    const copiar = boton('Copiar AnyDesk', async () => {
      try { await navigator.clipboard.writeText(t.anydesk); copiar.textContent = 'Copiado'; } catch (e) { copiar.textContent = t.anydesk; }
    }, false);
    return [
      bloque('Contacto',
        h('p', { text: `${t.solicitante_nombre}${t.telefono ? ` · ${t.telefono}` : ''}` }),
        t.anydesk ? h('p', { class: 'tkt-tenue', text: `AnyDesk ${t.anydesk}` }) : null,
        h('div', { class: 'tkt-botones' },
          telefono ? h('a', { class: 'btn btn--ghost', href: `tel:${telefono}`, text: 'Llamar' }) : null,
          t.anydesk ? copiar : (puede.has('comentar') && t.solicitante_id ? boton('Pedir AnyDesk', () => { borrador.texto = '¿Me compartes tu número de AnyDesk?'; borrador.interno = false; dibujar(); cont.querySelector('.tkt-redactar-texto')?.focus(); }, false) : null),
          !['cerrado', 'anulado'].includes(t.estado) ? boton('Corregir', () => hojas.contacto(t, false, listo), false) : null)),
      bloque('Atención',
        h('p', { text: `Técnico: ${t.tecnico || 'sin asignar'}` }),
        t.vence_resolver && !['resuelto', 'cerrado', 'anulado'].includes(t.estado) ? h('p', { class: 'tkt-tenue', text: hojas.plazoTexto(t) }) : null,
        t.calificacion ? h('p', { class: 'tkt-tenue', text: `Calificación: ${t.calificacion}` }) : null,
        selector),
      bloque('Visitas', datos.visitas.length
        ? datos.visitas.map(v => h('p', { class: `tkt-visita tkt-visita--${v.situacion}`, text: `${fechaVisita(v.programada_para)} · ${SITUACION[v.situacion]}${v.motivo ? ` (${v.motivo})` : ''}` }))
        : h('p', { class: 'tkt-tenue', text: 'Sin visitas' })),
      ['resuelto', 'cerrado'].includes(t.estado) && puede.has('orden') ? enlaceOrden(t) : null,
      datos.anteriores.length ? bloque('Anteriores de esta persona', datos.anteriores.map(a => h('p', {}, h('a', { href: `#/ticket/${a.id}`, text: `${a.correlativo} · ${a.asunto}` })))) : null
    ];
  }

  function lateralPersona(t, puede) {
    const mio = t.solicitante_id === state.user.id;
    return [
      bloque('Quién te atiende',
        h('p', { text: t.tecnico ? `${t.tecnico} · Soporte IT` : (t.estado === 'por_aprobar' ? 'Pendiente de que gerencia apruebe' : 'Todavía nadie lo ha tomado') }),
        t.vence_resolver && !['resuelto', 'cerrado', 'anulado'].includes(t.estado) ? h('p', { class: 'tkt-tenue', text: `Plazo: ${cuando(t.vence_resolver)}` }) : null),
      mio ? bloque('Tus datos de contacto',
        h('p', { text: `Teléfono ${t.telefono || '—'} · ${t.anydesk ? `AnyDesk ${t.anydesk}` : 'Sin AnyDesk'}` }),
        !['cerrado', 'anulado'].includes(t.estado) ? boton('Corregir datos', () => hojas.contacto(t, true, listo), false) : null) : null,
      ['resuelto', 'cerrado'].includes(t.estado) && puede.has('orden') ? enlaceOrden(t) : null
    ];
  }

  function dibujar() {
    const t = datos.ticket;
    const puede = new Set(datos.acciones);
    const esIT = state.catalogo.persona.equipo || state.catalogo.persona.coordina;
    const lugar = [t.sede, [t.area, t.ubicacion].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
    const lateral = esIT ? lateralIT(t, puede) : lateralPersona(t, puede);
    montarSinSaltar(cont,
      h('div', { class: 'tkt-detalle-cabeza' },
        h('div', {}, h('h1', { class: 'tkt-detalle-titulo', text: `${t.correlativo} · ${t.asunto}` }),
          h('p', { class: 'tkt-tenue', text: `${lugar} · reportó ${t.solicitante_nombre} el ${fechaHora(t.creado_en)}` })),
        botones(t, puede, esIT)),
      h('div', { class: 'tkt-detalle-cuerpo' },
        h('div', { class: 'tkt-detalle-principal' }, banners(t, puede), resumenTicket(t), seguimiento(t, puede, esIT)),
        h('aside', { class: 'tkt-detalle-lateral' }, lateral)));
  }

  dibujar();
  // Con una hoja abierta o escribiendo, no se redibuja debajo de la persona.
  return { id, refrescar: () => { if (!document.querySelector('.modal-overlay') && !cont.contains(document.activeElement?.closest?.('.tkt-redactar'))) recargar(); } };
}
