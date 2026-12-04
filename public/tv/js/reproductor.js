// Reproductor de la pantalla: descarga el contenido, lo rota y se actualiza solo.
(function () {
  const $ = id => document.getElementById(id);
  const P = window.Plantillas;
  const params = new URLSearchParams(location.search);
  const PREVIA = params.get('vista') === 'previa';
  // La dirección es /tv/<pantalla>/<clave>.
  const [, slug = '', clave = ''] = location.pathname.match(/\/tv\/([^/?#]+)\/([a-f0-9]{32})/) || [];
  const CACHE = `pantalla:${slug}:${clave}`;
  const REVISAR_CADA = 30 * 1000;            // busca cambios cada 30 s
  const RECARGAR_CADA = 12 * 60 * 60 * 1000; // recarga la página cada 12 h (memoria limpia)
  const inicio = Date.now();

  let datos = null, firma = '', cola = [], idx = 0, reconstruir = true, temporizador = null, capaActiva = 'capaA';

  // ---------------- escala del lienzo a la pantalla
  function escalar() {
    const l = $('lienzo');
    const W = l.offsetWidth, H = l.offsetHeight;
    const s = Math.min(innerWidth / W, innerHeight / H);
    l.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  addEventListener('resize', escalar);

  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  // ---------------- reloj
  function reloj() {
    const d = new Date();
    let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0');
    const suf = h >= 12 ? 'p. m.' : 'a. m.'; h = h % 12 || 12;
    $('hora').innerHTML = `${h}:${m} <span style="font-size:.45em;font-weight:600;color:var(--suave)">${suf}</span>`;
    $('fecha').textContent = mayus(d.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    const rh = document.querySelector('.reposo-hora'); if (rh) rh.textContent = `${h}:${m}`;
  }
  setInterval(reloj, 1000);

  // ---------------- marco (encabezado, tema, cinta)
  function aplicarMarco() {
    const p = datos.pantalla, l = $('lienzo');
    document.title = p.nombre;
    l.classList.toggle('vertical', p.orientacion === 'vertical');
    l.style.setProperty('--tema', p.tema || '#C8102E');
    $('empresa').textContent = datos.empresa || '';
    $('nombrePantalla').textContent = p.nombre || '';
    $('reloj').style.display = p.mostrar_reloj === false ? 'none' : '';
    if (datos.logo) { $('logo').src = datos.logo; $('logo').hidden = false; } else $('logo').hidden = true;

    const avisos = String(p.cinta || '').split(/\n|\|/).map(s => s.trim()).filter(Boolean);
    $('cinta').hidden = !avisos.length;
    if (avisos.length) {
      const t = $('cintaTexto');
      const html = avisos.map(a => `<span>${P.esc(a)}</span>`).join('');
      if (t.dataset.html !== html) {
        t.dataset.html = html; t.innerHTML = html;
        requestAnimationFrame(() => { t.style.animationDuration = `${Math.max(15, t.scrollWidth / 130)}s`; });
      }
    }
    escalar();
  }

  // ---------------- cola de diapositivas
  function construirCola() {
    const ahora = new Date();
    const ctx = { ahora, cumpleanos: datos.cumpleanos || [], categorias: datos.categorias, grupos: datos.grupos, tema: datos.pantalla.tema, vertical: datos.pantalla.orientacion === 'vertical' };
    const nueva = [];
    for (const c of datos.contenidos || []) {
      if (!PREVIA && !P.visibleAhora(c, ahora)) continue;
      const dur = (c.duracion || datos.pantalla.duracion_def || 12) * 1000;
      for (const pg of P.renderizar(c, ctx)) nueva.push({ ...pg, dur, id: c.id });
    }
    // precarga de imágenes
    for (const pg of nueva) for (const m of pg.html.matchAll(/<img src="([^"]+)"/g)) { const i = new Image(); i.src = m[1].replace(/&amp;/g, '&'); }
    cola = nueva; idx = 0; reconstruir = false;
  }

  function mostrar(html, completa, dur) {
    const siguiente = capaActiva === 'capaA' ? 'capaB' : 'capaA';
    $(siguiente).innerHTML = html;
    $(siguiente).classList.add('visible');
    $(capaActiva).classList.remove('visible');
    const anterior = capaActiva; capaActiva = siguiente;
    setTimeout(() => { if (capaActiva !== anterior) $(anterior).innerHTML = ''; }, 1000);
    $('lienzo').classList.toggle('completa', !!completa);
    const acento = $(siguiente).querySelector('.slide')?.style.getPropertyValue('--acento');
    const bar = $('progreso');
    bar.style.setProperty('--acento', acento || '');
    bar.style.transition = 'none'; bar.style.width = '0';
    if (dur) requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${dur}ms linear`; bar.style.width = '100%'; }));
  }

  function reposo() {
    mostrar(`<div class="reposo">${datos?.logo ? `<img src="${P.esc(datos.logo)}" alt="">` : ''}
      <div class="reposo-hora"></div><div class="reposo-fecha">${mayus(new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' }))}</div></div>`, false, 0);
    reloj();
  }

  function avanzar() {
    clearTimeout(temporizador);
    if (!PREVIA && Date.now() - inicio > RECARGAR_CADA && navigator.onLine) return location.reload();
    if (!datos) return;
    if (reconstruir || idx >= cola.length) construirCola();
    if (!cola.length) { reposo(); temporizador = setTimeout(avanzar, 20000); return; }
    const pg = cola[idx++];
    mostrar(pg.html, pg.completa, cola.length > 1 || !PREVIA ? pg.dur : 0);
    temporizador = setTimeout(avanzar, cola.length === 1 && !PREVIA ? Math.max(pg.dur, 30000) : pg.dur);
  }

  // ---------------- datos del servidor
  async function cargar() {
    try {
      const resp = await fetch(`/api/tv/${slug}/${clave}`, { cache: 'no-store' });
      if (resp.status === 404) return retirar();
      if (!resp.ok) throw new Error(resp.status);
      const texto = await resp.text();
      $('estado').classList.remove('sin-conexion');
      try { localStorage.setItem(CACHE, texto); } catch (e) { /* sin almacenamiento: no pasa nada */ }
      recibir(JSON.parse(texto), texto);
    } catch (e) {
      $('estado').classList.add('sin-conexion');
      if (!datos) { // usa la última copia guardada si el servidor no responde
        let guardado = null;
        try { guardado = localStorage.getItem(CACHE); } catch (_) {}
        if (guardado) recibir(JSON.parse(guardado), guardado);
      }
    }
  }
  function recibir(nuevos, texto) {
    if (texto === firma) return;
    const primera = !datos;
    datos = nuevos; firma = texto; reconstruir = true;
    aplicarMarco();
    if (primera) avanzar();
  }
  function mensajeError(msg) {
    mostrar(`<div class="reposo"><div class="reposo-fecha" style="text-transform:none">${P.esc(msg)}</div></div>`, false, 0);
  }
  // La dirección dejó de valer: se detiene la rotación y se borra la copia guardada.
  function retirar() {
    clearTimeout(temporizador);
    datos = null; firma = ''; cola = [];
    try { localStorage.removeItem(CACHE); } catch (e) { /* sin almacenamiento */ }
    $('cinta').hidden = true;
    mensajeError(`Esta dirección ya no muestra la pantalla “${slug}”. Copie la dirección nueva desde el panel.`);
  }

  // ---------------- inicio
  reloj(); escalar();
  if (PREVIA) {
    // vista previa dentro del panel: recibe el contenido por mensaje
    addEventListener('message', e => {
      if (e.origin !== location.origin || e.data?.tipo !== 'previa') return;
      datos = e.data.datos; reconstruir = true; aplicarMarco(); avanzar();
    });
    parent.postMessage({ tipo: 'previa-lista' }, location.origin);
  } else if (!slug) {
    mensajeError('La dirección está incompleta. Copie la dirección de la televisión desde el panel.');
  } else {
    cargar();
    setInterval(cargar, REVISAR_CADA);
  }
})();
