// Plantillas: convierten un contenido en una o varias "páginas" HTML para la pantalla.
// Cada función recibe (datos, ctx) y devuelve una lista de páginas: [{ html, completa? }].
// Si devuelve una lista vacía, la diapositiva no se muestra (p. ej. no hay cumpleañeros).
(function () {
  const ic = (n, c) => window.icono(n, c);

  // ------------------------------------------------------------ utilidades
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const isoLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deISO = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const esFecha = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const diasEntre = (isoA, isoB) => Math.round((deISO(isoB) - deISO(isoA)) / 86400000);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = window.DIAS_SEMANA;
  const corto = s => s.slice(0, 3);
  const sinAcentos = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const lista = v => Array.isArray(v) ? v.filter(Boolean) : (v ? String(v).split(/\s*[,;]\s*/).filter(Boolean) : []);
  const fmtNum = v => {
    const n = Number(v);
    return v !== '' && v != null && Number.isFinite(n) ? n.toLocaleString('es-GT', { maximumFractionDigits: 2 }) : esc(v);
  };
  function fechaRelativa(iso, hoy) {
    if (!esFecha(iso)) return '';
    const d = diasEntre(hoy, iso), f = deISO(iso);
    if (d === 0) return 'Hoy';
    if (d === 1) return 'Mañana';
    if (d === -1) return 'Ayer';
    return `${corto(DIAS[f.getDay()])} ${f.getDate()} ${corto(MESES[f.getMonth()])}`;
  }
  const fechaCorta = iso => { const f = deISO(iso); return `${f.getDate()} ${corto(MESES[f.getMonth()])}`; };
  function rango(desde, hasta) {
    if (esFecha(desde) && esFecha(hasta)) {
      const a = deISO(desde), b = deISO(hasta);
      if (desde === hasta) return `${corto(DIAS[a.getDay()])} ${fechaCorta(desde)}`;
      return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${corto(MESES[b.getMonth()])}` : `${fechaCorta(desde)} – ${fechaCorta(hasta)}`;
    }
    if (esFecha(desde)) return `Desde ${fechaCorta(desde)}`;
    if (esFecha(hasta)) return `Hasta ${fechaCorta(hasta)}`;
    return '';
  }
  const trozos = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out.length ? out : [[]]; };
  const llena = v => Array.isArray(v) ? v.length > 0 : String(v ?? '').trim() !== '';
  const filasLlenas = filas => (Array.isArray(filas) ? filas : []).filter(f => Object.values(f || {}).some(llena));
  // Si están todos los talleres de un grupo, se muestra solo el nombre del grupo
  function compactar(arr, grupos) {
    let resto = lista(arr);
    const out = [];
    for (const g of Array.isArray(grupos) ? grupos : []) {
      const miembros = lista(g.talleres);
      if (miembros.length && miembros.every(m => resto.includes(m))) {
        out.push({ t: g.nombre, grupo: true });
        resto = resto.filter(x => !miembros.includes(x));
      }
    }
    return out.concat(resto.map(t => ({ t })));
  }
  const chips = (arr, ctx) => compactar(arr, ctx?.grupos)
    .map(x => `<span class="pastilla p-taller${x.grupo ? ' p-grupo' : ''}">${esc(x.t)}</span>`).join(' ');

  // ------------------------------------------------------------ texto con formato
  // Solo se permiten estas etiquetas y clases; todo lo demás se convierte en texto.
  const CLASE_OK = /^r[ftca]-[a-z]+$/;
  const esHTML = v => /<[a-z][^>]*>/i.test(String(v || ''));

  function limpiarHTML(html, linea) {
    if (!esHTML(html)) return linea ? esc(html) : parrafos(html);
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
    const raiz = doc.body.firstElementChild;
    const BLOQUES = ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE'];
    function dentro(el) {
      let h = '';
      for (const n of el.childNodes) {
        if (n.nodeType === 3) { h += esc(n.textContent); continue; }
        if (n.nodeType !== 1) continue;
        const t = n.tagName;
        if (['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'IFRAME', 'OBJECT'].includes(t)) continue;
        const c = dentro(n);
        if (t === 'B' || t === 'STRONG') h += c ? `<b>${c}</b>` : '';
        else if (t === 'I' || t === 'EM') h += c ? `<i>${c}</i>` : '';
        else if (t === 'U') h += c ? `<u>${c}</u>` : '';
        else if (t === 'BR') h += linea ? ' ' : '<br>';
        else if (t === 'SPAN' || t === 'FONT') {
          const cls = [...n.classList].filter(x => CLASE_OK.test(x));
          h += cls.length && c ? `<span class="${cls.join(' ')}">${c}</span>` : c;
        } else if (BLOQUES.includes(t)) h += linea ? c + ' ' : bloque(n, c);
        else h += c;
      }
      return h;
    }
    function bloque(n, c) {
      const t = n.tagName;
      if (t === 'UL' || t === 'OL') return `<${t.toLowerCase()}>${c}</${t.toLowerCase()}>`;
      if (t === 'LI') return `<li>${c}</li>`;
      const al = n.style?.textAlign || n.getAttribute('align') || '';
      const cls = [...n.classList].filter(x => /^ra-(centro|der)$/.test(x));
      if (al === 'center') cls.push('ra-centro'); else if (al === 'right') cls.push('ra-der');
      const vacio = !c.replace(/<br>/g, '').trim();
      return `<p${cls.length ? ` class="${[...new Set(cls)].join(' ')}"` : ''}>${vacio ? '<br>' : c}</p>`;
    }
    if (linea) return dentro(raiz).replace(/\s+/g, ' ').trim();
    // Agrupa el texto suelto del primer nivel en párrafos
    let out = '', suelto = '';
    const vaciar = () => { if (suelto.replace(/<br>/g, '').trim()) out += `<p>${suelto}</p>`; suelto = ''; };
    for (const n of raiz.childNodes) {
      if (n.nodeType === 1 && BLOQUES.includes(n.tagName)) { vaciar(); out += bloque(n, dentro(n)); }
      else if (n.nodeType === 1 && n.tagName === 'BR') vaciar();
      else { const tmp = document.createElement('div'); tmp.append(n.cloneNode(true)); suelto += dentro(tmp); }
    }
    vaciar();
    return out;
  }
  const textoPlano = v => {
    if (!esHTML(v)) return String(v ?? '');
    const d = new DOMParser().parseFromString(String(v).replace(/<\/(p|div|li)>/gi, ' </$1>'), 'text/html');
    return d.body.textContent.replace(/\s+/g, ' ').trim();
  };
  const rl = v => limpiarHTML(v, true);   // una línea con formato
  const rb = v => limpiarHTML(v, false);  // párrafos con formato

  function parrafos(texto) {
    const lineas = String(texto || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let html = '', enLista = false;
    for (const l of lineas) {
      const viñeta = /^[-•*·]\s*/.test(l);
      if (viñeta && !enLista) { html += '<ul>'; enLista = true; }
      if (!viñeta && enLista) { html += '</ul>'; enLista = false; }
      html += viñeta ? `<li>${esc(l.replace(/^[-•*·]\s*/, ''))}</li>` : `<p>${esc(l)}</p>`;
    }
    return html + (enLista ? '</ul>' : '');
  }
  const tamTitulo = s => { const n = textoPlano(s).length; return n > 70 ? 't-s' : n > 38 ? 't-m' : 't-l'; };
  const tamTexto = s => { const n = textoPlano(s).length; return n > 420 ? 'x-s' : n > 220 ? 'x-m' : 'x-l'; };

  function cabeza(acento, iconoN, etiqueta, tituloHTML) {
    return `<header class="s-cabeza" style="--acento:${acento}">
      <span class="s-chip">${ic(iconoN)}${esc(etiqueta)}</span>
      <h1 class="s-titulo">${tituloHTML}</h1></header>`;
  }
  const pag = (i, todas) => todas.length > 1 ? ` · ${i + 1}/${todas.length}` : '';
  const pagina = (acento, cuerpo, clase = '') => ({ html: `<section class="slide ${clase}" style="--acento:${acento}">${cuerpo}</section>` });
  // Categorías por defecto (si el servidor no envía las de Ajustes)
  const CATEGORIAS_BASE = [{ nombre: 'RRHH', color: '#7c3aed', icono: 'usuario' }, { nombre: 'Planta', color: '', icono: 'megafono' },
    { nombre: 'Seguridad', color: '#d97706', icono: 'alerta' }, { nombre: 'General', color: '#2563eb', icono: 'info' }];

  // ------------------------------------------------------------ plantillas
  const R = {};

  R.anuncio = (d, ctx) => {
    const cats = Array.isArray(ctx.categorias) && ctx.categorias.length ? ctx.categorias : CATEGORIAS_BASE;
    const cat = cats.find(x => sinAcentos(x.nombre) === sinAcentos(d.categoria)) || {};
    const acento = cat.color || ctx.tema;
    const icoCat = cat.icono || 'megafono';
    const texto = `<div class="an-texto">
        <span class="s-chip">${ic(icoCat)}${esc(d.categoria || 'Aviso')}</span>
        <h1 class="an-titulo ${tamTitulo(d.titulo)}">${rl(d.titulo)}</h1>
        <div class="an-mensaje ${tamTexto(d.mensaje)}">${rb(d.mensaje)}</div>
        ${textoPlano(d.firma) ? `<div class="an-firma">— ${rl(d.firma)}</div>` : ''}
      </div>`;
    const img = d.imagen ? `<div class="an-img"><img src="${esc(d.imagen)}" alt=""></div>` : '';
    return [pagina(acento, `<div class="anuncio ${d.imagen ? 'con-img' : ''}">${texto}${img}</div>`)];
  };

  R.cumpleanos = (d, ctx) => {
    const hoy = ctx.ahora, y = hoy.getFullYear();
    let ini, fin;
    if (d.alcance === 'hoy') { ini = fin = new Date(y, hoy.getMonth(), hoy.getDate()); }
    else if (d.alcance === 'semana') {
      const dow = (hoy.getDay() + 6) % 7; // lunes = 0
      ini = new Date(y, hoy.getMonth(), hoy.getDate() - dow); fin = new Date(ini); fin.setDate(ini.getDate() + 6);
    } else { ini = new Date(y, hoy.getMonth(), 1); fin = new Date(y, hoy.getMonth() + 1, 0); }
    const areas = lista(d.areas ?? d.area).map(sinAcentos);
    const personas = [];
    for (const p of ctx.cumpleanos || []) {
      if (areas.length && !areas.includes(sinAcentos(p.area))) continue;
      for (const anio of new Set([ini.getFullYear(), fin.getFullYear()])) {
        const f = new Date(anio, p.mes - 1, p.dia);
        if (f >= ini && f <= fin) { personas.push({ ...p, f }); break; }
      }
    }
    if (!personas.length) return []; // nadie cumple: se omite la diapositiva
    personas.sort((a, b) => a.f - b.f || a.nombre.localeCompare(b.nombre));
    const hoyISO = isoLocal(hoy);
    let periodo = d.alcance === 'hoy' ? `Hoy, ${hoy.getDate()} de ${MESES[hoy.getMonth()]}`
      : d.alcance === 'semana' ? 'Esta semana' : `Mes de ${MESES[hoy.getMonth()]}`;
    if (areas.length) periodo += ` · ${compactar(d.areas ?? d.area, ctx.grupos).map(x => x.t).join(', ')}`;
    const acento = '#db2777';
    return trozos(personas, ctx.vertical ? 10 : 8).map((grupo, i, todas) => {
      const tam = grupo.length <= 2 ? 'g-1' : grupo.length <= 4 ? 'g-2' : grupo.length <= 6 ? 'g-3' : 'g-4';
      const tarjetas = grupo.map(p => {
        const esHoy = isoLocal(p.f) === hoyISO;
        return `<div class="cu-tarjeta ${esHoy ? 'hoy' : ''}">
          <div class="cu-fecha"><b>${p.f.getDate()}</b><span>${corto(MESES[p.f.getMonth()])}</span></div>
          <div class="cu-info"><div class="cu-nombre">${esc(p.nombre)}</div>${p.area ? `<div class="cu-area">${esc(p.area)}</div>` : ''}</div>
          ${esHoy && d.alcance !== 'hoy' ? `<span class="cu-hoy">${ic('pastel')}¡Hoy!</span>` : ''}
        </div>`;
      }).join('');
      return pagina(acento, `${confeti()}
        ${cabeza(acento, 'pastel', periodo + pag(i, todas), rl(d.titulo || '¡Feliz cumpleaños!'))}
        <div class="cu-grid ${tam}">${tarjetas}</div>
        ${textoPlano(d.mensaje) ? `<p class="cu-mensaje">${rl(d.mensaje)}</p>` : ''}`, 'cumple');
    });
  };
  function confeti() {
    const colores = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#c084fc', '#fb923c'];
    let h = '<div class="confeti" aria-hidden="true">';
    for (let i = 0; i < 26; i++) {
      const x = (i * 37) % 100, y = (i * 53) % 100, r = (i * 47) % 180, c = colores[i % colores.length];
      h += `<i style="left:${x}%;top:${y}%;transform:rotate(${r}deg);background:${c};animation-delay:${(i % 7) * -1.3}s"></i>`;
    }
    return h + '</div>';
  }

  R.actividad = (d, ctx) => {
    const hoyISO = isoLocal(ctx.ahora);
    if (esFecha(d.fecha) && d.fecha < hoyISO) return []; // ya pasó
    const acento = '#ea580c';
    let bloque = '';
    if (esFecha(d.fecha)) {
      const f = deISO(d.fecha), faltan = diasEntre(hoyISO, d.fecha);
      const cuenta = faltan === 0 ? '¡Es hoy!' : faltan === 1 ? 'Mañana' : `Faltan ${faltan} días`;
      bloque = `<div class="ac-fecha"><span class="ac-dia">${DIAS[f.getDay()]}</span><b>${f.getDate()}</b>
        <span class="ac-mes">${MESES[f.getMonth()]}</span><span class="ac-cuenta">${cuenta}</span></div>`;
    }
    const detalles = [
      d.hora && `<div class="ac-det">${ic('reloj')}${esc(hora12(d.hora))}</div>`,
      d.lugar && `<div class="ac-det">${ic('ubicacion')}${esc(d.lugar)}</div>`,
    ].filter(Boolean).join('');
    return [pagina(acento, `<div class="actividad ${d.imagen ? 'con-img' : ''}">
        ${bloque}
        <div class="ac-texto">
          <span class="s-chip">${ic('fiesta')}Actividad especial</span>
          <h1 class="an-titulo ${tamTitulo(d.titulo)}">${rl(d.titulo)}</h1>
          <div class="ac-dets">${detalles}</div>
          ${textoPlano(d.descripcion) ? `<div class="an-mensaje ${tamTexto(d.descripcion)}">${rb(d.descripcion)}</div>` : ''}
        </div>
        ${d.imagen ? `<div class="an-img"><img src="${esc(d.imagen)}" alt=""></div>` : ''}
      </div>`)];
  };
  function hora12(h) {
    if (!/^\d{2}:\d{2}$/.test(h || '')) return h || '';
    let [H, M] = h.split(':').map(Number);
    const s = H >= 12 ? 'p. m.' : 'a. m.'; H = H % 12 || 12;
    return `${H}:${pad(M)} ${s}`;
  }

  R.descarga = (d, ctx) => {
    const hoyISO = isoLocal(ctx.ahora);
    const turnos = filasLlenas(d.turnos).filter(t => t.departamento && esFecha(t.desde))
      .map(t => ({ ...t, hasta: esFecha(t.hasta) ? t.hasta : t.desde })).sort((a, b) => a.desde.localeCompare(b.desde));
    const actual = turnos.find(t => t.desde <= hoyISO && hoyISO <= t.hasta);
    const proximos = turnos.filter(t => t.desde > hoyISO).slice(0, 3);
    const especiales = filasLlenas(d.filas).filter(f => esFecha(f.fecha) && f.fecha >= hoyISO)
      .sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')));
    if (!actual && !proximos.length && !especiales.length) return [];
    const acento = '#0284c7';
    const titulo = rl(d.titulo || 'Descarga de material');

    const panelTurno = `<div class="de-turno ${especiales.length ? '' : 'solo'}">
        <div class="de-etq">${actual ? 'Esta semana descarga' : 'Sin turno asignado esta semana'}</div>
        ${actual ? `<div class="de-depto">${esc(actual.departamento)}</div>
          <div class="de-fechas">${ic('calendario')}${esc(rango(actual.desde, actual.hasta))}</div>
          ${actual.nota ? `<div class="de-nota">${esc(actual.nota)}</div>` : ''}` : ''}
        ${proximos.length ? `<div class="de-prox"><div class="de-etq">Próximas semanas</div>
          ${proximos.map(t => `<div class="de-prox-fila"><span>${esc(rango(t.desde, t.hasta))}</span><b>${esc(t.departamento)}</b></div>`).join('')}</div>` : ''}
      </div>`;

    if (!especiales.length) {
      return [pagina(acento, `${cabeza(acento, 'camion', 'Turno de descarga', titulo)}<div class="descarga">${panelTurno}</div>`)];
    }
    return trozos(especiales, ctx.vertical ? 7 : 6).map((grupo, i, todas) => pagina(acento, `
      ${cabeza(acento, 'camion', 'Turno de descarga' + pag(i, todas), titulo)}
      <div class="descarga">${panelTurno}
        <div class="de-esp"><div class="de-etq">${ic('paquete')}Descargas especiales</div>
        <table class="tabla compacta">
          <thead><tr><th>Día</th><th>Material</th><th>Talleres</th></tr></thead>
          <tbody>${grupo.map(f => `<tr class="${f.fecha === hoyISO ? 'resalta' : ''}">
            <td class="fuerte nowrap">${f.fecha === hoyISO ? '<span class="pastilla p-acento">HOY</span>' : esc(fechaRelativa(f.fecha, hoyISO))}
              ${f.hora ? `<div class="suave chico">${esc(hora12(f.hora))}</div>` : ''}</td>
            <td><div class="fuerte">${esc(f.material)}</div>${f.proveedor ? `<div class="suave chico">${esc(f.proveedor)}</div>` : ''}</td>
            <td>${chips(f.talleres, ctx) || '<span class="suave">Todos</span>'}</td></tr>`).join('')}
          </tbody></table></div>
      </div>`));
  };

  R.limpieza = (d, ctx) => {
    const hoyISO = isoLocal(ctx.ahora), hoyNombre = DIAS[ctx.ahora.getDay()];
    const diasDe = f => {
      const l = lista(f.dias);
      if (l.length) return l;
      if (f.dia && f.dia !== 'Diario') return [f.dia]; // formato anterior
      return [];
    };
    const vigente = f => (!esFecha(f.desde) || f.desde <= hoyISO) && (!esFecha(f.hasta) || hoyISO <= f.hasta);
    const toca = f => vigente(f) && (!diasDe(f).length || diasDe(f).includes(hoyNombre));
    const ORDEN_DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const filas = filasLlenas(d.filas).filter(f => f.area || f.responsable)
      .filter(f => !esFecha(f.hasta) || f.hasta >= hoyISO) // oculta lo vencido
      .sort((a, b) => (a.desde || '').localeCompare(b.desde || '') ||
        ORDEN_DIAS.indexOf(diasDe(a)[0]) - ORDEN_DIAS.indexOf(diasDe(b)[0]));
    if (!filas.length) return [];
    const deHoy = filas.filter(toca);
    const acento = '#059669';
    const diasTxt = f => { const l = diasDe(f); return l.length === 0 || l.length === 7 ? 'Todos' : l.map(x => corto(x)).join(', '); };
    return trozos(filas, ctx.vertical ? 10 : 8).map((grupo, i, pags) => pagina(acento, `
      ${cabeza(acento, 'escoba', (d.semana || 'Rol de limpieza') + pag(i, pags), rl(d.titulo || 'Limpieza de áreas comunes'))}
      <div class="limpieza">
        <div class="li-hoy">
          <div class="li-hoy-tit">Hoy · ${hoyNombre}</div>
          ${deHoy.length ? deHoy.slice(0, 4).map(f => `<div class="li-tarea">
              <div class="li-area">${esc(f.area)}</div>
              <div class="li-resp">${ic('usuario')}${esc(f.responsable)}</div>
              ${f.horario ? `<div class="li-hora">${ic('reloj')}${esc(f.horario)}</div>` : ''}</div>`).join('')
            : '<div class="li-nada">Sin asignaciones para hoy</div>'}
          ${deHoy.length > 4 ? `<div class="li-nada">y ${deHoy.length - 4} más (vea la tabla)</div>` : ''}
        </div>
        <table class="tabla compacta">
          <thead><tr><th>Fechas</th><th>Días</th><th>Área</th><th>Responsable</th><th>Horario</th></tr></thead>
          <tbody>${grupo.map(f => `<tr class="${toca(f) ? 'resalta' : ''}"><td class="fuerte nowrap">${esc(rango(f.desde, f.hasta) || 'Siempre')}</td>
            <td>${esc(diasTxt(f))}</td><td>${esc(f.area)}</td><td>${esc(f.responsable)}</td><td class="suave">${esc(f.horario)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`));
  };

  function estadoMetrica(valor, meta, sentido) {
    const v = Number(valor), m = Number(meta);
    if (valor === '' || valor == null || meta === '' || meta == null || !Number.isFinite(v) || !Number.isFinite(m) || m === 0) return { est: 'neutro', pct: null };
    const cumpl = sentido === 'menor' ? (v === 0 ? 1.5 : m / v) : v / m;
    return { est: cumpl >= 1 ? 'bien' : cumpl >= 0.85 ? 'cerca' : 'mal', pct: cumpl };
  }
  const conUnidad = (v, unidad) => {
    unidad = String(unidad || '').trim();
    return unidad === '%' ? `${fmtNum(v)}%` : `${fmtNum(v)}${unidad ? `<small> ${esc(unidad)}</small>` : ''}`;
  };

  R.metricas = (d, ctx) => {
    const ind = filasLlenas(d.indicadores).filter(f => f.nombre);
    if (!ind.length) return [];
    const acento = '#16a34a';
    return trozos(ind, 8).map((grupo, i, pags) => {
      const n = grupo.length;
      const cols = ctx.vertical ? (n <= 3 ? 1 : 2) : (n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4);
      const tiles = grupo.map(f => {
        const { est, pct } = estadoMetrica(f.valor, f.meta, f.sentido);
        const unidad = String(f.unidad || '').trim();
        const etiqueta = { bien: 'Cumple meta', cerca: 'Cerca de la meta', mal: 'Bajo la meta', neutro: '' }[est];
        return `<div class="me-tile ${est}">
          <div class="me-nombre">${esc(f.nombre)}</div>
          <div class="me-valor">${conUnidad(f.valor, unidad)}</div>
          ${pct != null ? `<div class="me-barra"><i style="width:${Math.min(100, Math.max(2, pct * 100)).toFixed(1)}%"></i></div>
            <div class="me-pie"><span>Meta ${f.sentido === 'menor' ? '≤' : ''} ${unidad === '%' ? fmtNum(f.meta) + '%' : fmtNum(f.meta) + (unidad ? ' ' + esc(unidad) : '')}</span>
            <span class="me-est">${etiqueta}</span></div>` : ''}
        </div>`;
      }).join('');
      return pagina(acento, `
        ${cabeza(acento, 'grafico', (d.periodo || 'Métricas') + pag(i, pags), esc(d.taller ? `Taller ${d.taller}` : 'Indicadores'))}
        <div class="me-grid" style="--cols:${cols}">${tiles}</div>
        ${textoPlano(d.comentario) ? `<p class="me-coment">${ic('info')}<span>${rl(d.comentario)}</span></p>` : ''}`);
    });
  };

  R.ranking = (d, ctx) => {
    const menor = d.sentido === 'menor';
    const filas = filasLlenas(d.filas).filter(f => f.taller && f.valor !== '' && f.valor != null && Number.isFinite(Number(f.valor)))
      .map(f => ({ ...f, v: Number(f.valor) })).sort((a, b) => menor ? a.v - b.v : b.v - a.v);
    if (!filas.length) return [];
    // posiciones con empates
    filas.forEach((f, i) => { f.pos = i > 0 && f.v === filas[i - 1].v ? filas[i - 1].pos : i + 1; });
    const hayMeta = d.meta !== '' && d.meta != null && Number.isFinite(Number(d.meta));
    const valores = filas.map(f => f.v).concat(hayMeta ? [Number(d.meta)] : []);
    const max = Math.max(...valores), min = Math.min(...valores);
    // Barras escaladas entre el peor y el mejor para que se noten las diferencias (el peor queda en 15 %)
    const ancho = v => {
      if (max === min) return 100;
      const t = menor ? (max - v) / (max - min) : (v - min) / (max - min);
      return 15 + 85 * Math.min(1, Math.max(0, t));
    };
    const porPag = ctx.vertical ? 12 : 6;
    const nPags = Math.ceil(filas.length / porPag);
    const grupos = trozos(filas, Math.ceil(filas.length / nPags)); // páginas parejas
    const acento = '#ca8a04';
    const sub = [d.metrica, d.periodo].filter(Boolean).join(' · ') || 'Ranking';
    return grupos.map((grupo, i, pags) => pagina(acento, `
      ${cabeza(acento, 'trofeo', sub + pag(i, pags), rl(d.titulo || 'Ranking de talleres'))}
      <div class="rk-lista ${grupo.length <= 4 ? 'grande' : ''}">
        ${grupo.map(f => {
          const cumple = hayMeta ? (menor ? f.v <= Number(d.meta) : f.v >= Number(d.meta)) : null;
          const medalla = f.pos <= 3 ? `rk-p${f.pos}` : '';
          return `<div class="rk-fila ${medalla}">
            <div class="rk-pos">${f.pos <= 3 ? ic(f.pos === 1 ? 'trofeo' : 'medalla') : ''}<b>${f.pos}</b></div>
            <div class="rk-nombre">${esc(f.taller)}${f.nota ? `<small>${esc(f.nota)}</small>` : ''}</div>
            <div class="rk-barra"><i style="width:${ancho(f.v).toFixed(1)}%"></i>${hayMeta ? `<span class="rk-meta" style="left:${ancho(Number(d.meta)).toFixed(1)}%"></span>` : ''}</div>
            <div class="rk-valor">${conUnidad(f.v, d.unidad)}</div>
            ${hayMeta ? `<div class="rk-ok ${cumple ? 'si' : 'no'}">${cumple ? ic('check') : ''}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
      ${hayMeta || textoPlano(d.comentario) ? `<p class="me-coment">${ic('info')}<span>${hayMeta ? `Meta: ${menor ? '≤ ' : ''}${conUnidad(d.meta, d.unidad)}${textoPlano(d.comentario) ? ' · ' : ''}` : ''}${rl(d.comentario)}</span></p>` : ''}`, 'ranking'));
  };

  R.ordenes = (d, ctx) => {
    const hoyISO = isoLocal(ctx.ahora);
    const P = { Urgente: 0, Alta: 1, Normal: 2 };
    const filas = filasLlenas(d.filas).filter(f => f.orden || f.descripcion)
      .filter(f => f.estado !== 'Lista' || !esFecha(f.entrega) || f.entrega >= hoyISO)
      .sort((a, b) => (P[a.prioridad] ?? 3) - (P[b.prioridad] ?? 3) || (a.entrega || '9999').localeCompare(b.entrega || '9999'));
    if (!filas.length) return [];
    const acento = '#dc2626';
    const claseEstado = { Pendiente: 'p-gris', 'En proceso': 'p-azul', Detenida: 'p-rojo', Lista: 'p-verde' };
    const conOrigen = filas.some(f => String(f.origen || '').trim()); // la columna solo aparece si se usa
    const clasePrio = { Urgente: 'p-rojo', Alta: 'p-ambar', Normal: 'p-gris' };
    const porPag = ctx.vertical ? 9 : 5;
    const nPags = Math.ceil(filas.length / porPag);
    return trozos(filas, Math.ceil(filas.length / nPags)).map((grupo, i, pags) => pagina(acento, `
      ${cabeza(acento, 'lista', (d.taller ? `${d.taller}` : 'Todos los talleres') + pag(i, pags), rl(d.titulo || 'Órdenes importantes'))}
      <table class="tabla ordenes">
        <thead><tr><th>Prioridad</th>${conOrigen ? '<th>Origen</th>' : ''}<th>Orden</th><th>Talleres</th><th>Producto</th><th class="num">Cant.</th><th>Entrega</th><th>Estado</th></tr></thead>
        <tbody>${grupo.map(f => {
          let entrega = esc(fechaRelativa(f.entrega, hoyISO)), cls = '';
          if (esFecha(f.entrega) && f.estado !== 'Lista') {
            const dd = diasEntre(hoyISO, f.entrega);
            if (dd < 0) { entrega = `<span class="pastilla p-rojo">Atrasada ${-dd} d</span>`; cls = 'atrasada'; }
            else if (dd === 0) entrega = '<span class="pastilla p-ambar">Hoy</span>';
          }
          const talleres = chips(f.talleres, ctx) || esc(f.cliente || ''); // "cliente": formato anterior
          return `<tr class="${cls}"><td><span class="pastilla ${clasePrio[f.prioridad] || 'p-gris'}">${esc(f.prioridad || '—')}</span></td>
            ${conOrigen ? `<td class="origen">${esc(f.origen || '')}</td>` : ''}<td class="fuerte nowrap">${esc(f.orden)}</td><td class="talleres">${talleres}</td><td>${esc(f.descripcion)}</td>
            <td class="num">${f.cantidad !== '' && f.cantidad != null ? fmtNum(f.cantidad) : ''}</td><td class="nowrap">${entrega}</td>
            <td><span class="pastilla ${claseEstado[f.estado] || 'p-gris'}">${esc(f.estado || '')}</span></td></tr>`;
        }).join('')}</tbody></table>`));
  };

  R.imagen = d => {
    if (!d.imagen) return [];
    const ajuste = d.ajuste === 'cover' ? 'cover' : 'contain';
    const html = `<section class="slide img-slide"><img src="${esc(d.imagen)}" style="object-fit:${ajuste}" alt=""></section>`;
    return [{ html, completa: d.completa !== 'no' }];
  };

  // ------------------------------------------------------------ visibilidad por programación
  function visibleAhora(c, ahora) {
    if (c.activo === false) return false;
    const hoy = isoLocal(ahora);
    if (c.desde && hoy < c.desde) return false;
    if (c.hasta && hoy > c.hasta) return false;
    if (Array.isArray(c.dias) && c.dias.length && !c.dias.includes(ahora.getDay())) return false;
    const hm = `${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`;
    if (c.hora_desde && hm < c.hora_desde) return false;
    if (c.hora_hasta && hm >= c.hora_hasta) return false;
    return true;
  }

  function renderizar(c, ctx) {
    const f = R[c.tipo];
    if (!f) return [];
    try { return f(c.datos || {}, ctx, c) || []; }
    catch (e) { console.error('Error en plantilla', c, e); return []; }
  }

  window.Plantillas = { compactar, renderizar, visibleAhora, isoLocal, esc, MESES, limpiarHTML, textoPlano, esHTML, lista, sinAcentos };
})();
