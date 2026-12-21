// KyoWidgets · Kit de prensa · el motor de la página (hojas A4, idiomas, PDF y vista previa del Estudio).
// Lo usan prensa.html (Kyo) y namy/prensa/ (Namy). Cada página pone antes su aspecto en window.KYO_PRENSA_TEMA
// (raíz de las rutas, decoración, pie, imágenes y colores); sin él, todo es como el kit de Kyo.
(function () {
  const T = window.KYO_PRENSA_TEMA || {}, RAIZ = T.raiz || '', NOMBRE = T.nombre || 'KyoSumiVT';
  const ISO = T.isotipo || RAIZ + '2027/marca/logo/kyosumi-isotipo-color.svg';
  const q = new URLSearchParams(location.search);
  const PREVIEW = q.get('preview') === '1';
  let lang = q.get('lang') === 'en' ? 'en' : 'es';
  let datos = Object.assign({}, window.KYO_PRENSA_DEF || {});
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tx = o => (o && typeof o === 'object') ? (o[lang] || o.es || o.en || '') : (o || '');
  const L = {
    es: { kit: 'Kit de prensa', sobre: 'Sobre mí', redes: 'Dónde me encuentras', seguidores: 'seguidores', contenido: 'Mi contenido', audiencia: 'Mi comunidad', destacados: 'Destacados', colabora: 'Colabora conmigo', tarifas: 'Tarifas a consultar', tarifasNota: 'Cuéntame tu idea y te preparo una propuesta a medida.', marcas: 'Han confiado en mí', hablamos: '¿Hablamos?', sinCorreo: 'Añade tu correo en Shark Studio → Kit de prensa', actualizado: 'Actualizado', pdf: '⬇ Descargar PDF', gracias: '¡Gracias por nadar conmigo!', titulo: 'Kit de prensa' },
    en: { kit: 'Media kit', sobre: 'About me', redes: 'Where to find me', seguidores: 'followers', contenido: 'My content', audiencia: 'My community', destacados: 'Highlights', colabora: 'Work with me', tarifas: 'Rates available on request', tarifasNota: 'Tell me your idea and I\'ll put together a tailored proposal.', marcas: 'Brands I\'ve worked with', hablamos: 'Let\'s talk!', sinCorreo: 'Add your email in Shark Studio → Kit de prensa', actualizado: 'Updated', pdf: '⬇ Download PDF', gracias: 'Thanks for swimming with me!', titulo: 'Media kit' }
  };
  // Iconos propios (nada de logos de otras marcas)
  const IC = {
    directo: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 21h8M10 10l4 2-4 2z" fill="#0A1030"/><path d="M8 2l4 4 4-4"/></svg>',
    nota: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="#0A1030"/><circle cx="17" cy="16" r="3" fill="#0A1030"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="#0A1030"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5" stroke-linecap="round"/></svg>',
    grupo: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14.2c3 0 6 1.6 6 4.8"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="#0A1030" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
    aleta: '<svg viewBox="0 0 24 24"><path d="M3 20c4-1 8-5 9-16 2 5 5 11 9 16z" fill="#0A1030"/></svg>'
  };
  const ICON_OPS = ['directo', 'nota', 'play', 'chat', 'grupo', 'web', 'aleta'];
  const MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="#6FE3F0" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>';
  const ESTRELLA = c => '<svg viewBox="0 0 100 100"><path d="M50 0C53 38 62 47 100 50 62 53 53 62 50 100 47 62 38 53 0 50 38 47 47 38 50 0Z" fill="' + c + '"/></svg>';
  const ico = (n, c) => '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C53 38 62 47 100 50 62 53 53 62 50 100 47 62 38 53 0 50 38 47 47 38 50 0Z" fill="' + (c || T.oro || '#F4C542') + '"/></svg>';
  const IMGS = T.imgs || { kyo: 'prensa/kyo.webp', kyo3d: 'prensa/kyo-3d.webp', piruleta: '2027/marca/personaje/kyo-piruleta.webp', chibi: '2027/marca/personaje/kyo-chibi-palomitas.webp', guino: '2027/marca/personaje/kyo-3d-guino.webp', sonrisa: '2027/marca/personaje/kyo-3d-sonrisa.webp', banner: '2027/marca/personaje/kyo-3d-banner.webp' };
  const img = v => (IMGS[v] ? RAIZ + IMGS[v] : '') || (/^https:\/\//.test(v || '') ? v : '');

  // Decoración del arrecife (siempre igual, para que el PDF salga idéntico): rayos de luz, corrientes, burbujas
  // y, si se pide, corales de píxel que crecen desde el borde de abajo
  function deco(semilla, corales) {
    if (T.deco) return T.deco(semilla, corales);
    let s = semilla; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    let svg = '<g opacity=".07" fill="#C9E6F2">';
    for (const [a, b] of [[.12, .2], [.34, .4], [.58, .63], [.78, .85]]) svg += '<path d="M' + (794 * a) + ' 0H' + (794 * b) + 'L' + (794 * (b + .12)) + ' 1123H' + (794 * (a + .05)) + 'Z"/>';
    svg += '</g><g fill="none" stroke-linecap="round" stroke-dasharray="22 16" stroke-width="3.5">' +
      '<path d="M-10 ' + (300 + r() * 60) + ' C 260 ' + (240 + r() * 60) + ', 520 ' + (360 + r() * 60) + ', 804 ' + (280 + r() * 60) + '" stroke="rgba(111,227,240,.26)"/>' +
      '<path d="M-10 ' + (760 + r() * 60) + ' C 240 ' + (820 + r() * 40) + ', 560 ' + (700 + r() * 40) + ', 804 ' + (780 + r() * 40) + '" stroke="rgba(255,111,97,.2)"/></g>';
    for (let i = 0; i < 12; i++) { const x = r() * 794, y = 120 + r() * 900, rad = 4 + r() * 9; svg += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + rad.toFixed(1) + '" fill="none" stroke="rgba(201,230,242,.6)" stroke-width="1.6"/><circle cx="' + (x - rad * .35).toFixed(1) + '" cy="' + (y - rad * .35).toFixed(1) + '" r="' + (rad * .22).toFixed(1) + '" fill="rgba(255,255,255,.5)"/>'; }
    if (corales) {
      const P = 8, cols = ['#2B2F7A', '#3A7BD5', '#FFB4A8', '#2B2F7A', '#6FE3F0'];
      for (let x = 0; x < 794; x += P) { const h = P * (2 + Math.floor(r() * 3)); svg += '<rect x="' + x + '" y="' + (1123 - h) + '" width="' + P + '" height="' + h + '" fill="#0A1030"/>'; }
      for (let x = P * 2; x < 794; x += P * (5 + Math.floor(r() * 6))) {
        const col = cols[Math.floor(r() * cols.length)], len = 3 + Math.floor(r() * 6), x0 = x - x % P;
        for (let k = 0; k < len; k++) { svg += '<rect x="' + x0 + '" y="' + (1123 - P - k * P) + '" width="' + P + '" height="' + P + '" fill="' + col + '"/>'; if (r() < .3) { const d = r() < .5 ? -1 : 1; for (let j = 1; j <= 2; j++) svg += '<rect x="' + (x0 + d * j * P) + '" y="' + (1123 - P - k * P - j * P) + '" width="' + P + '" height="' + P + '" fill="' + col + '"/>'; } }
      }
    }
    return '<svg class="deco" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">' + svg + '</svg>';
  }
  // Pie de la hoja 1: la superficie del agua con borde pegatina, la aleta nadando (su base, tapada por el agua) y corales
  // la base de la aleta (y = 33 en su dibujo) queda en y ≈ 80, por debajo del punto más hondo de la ola en su tramo (≈ 70): nunca se ve
  const FIN = '<g transform="translate(560 24) scale(1.7)"><path d="M2 33C6 16 16 4 36 1c-6 9-7 20-3 32z" fill="#2B2F7A" stroke="#0A1030" stroke-width="5" stroke-linejoin="round"/><path d="M2 33C6 16 16 4 36 1c-6 9-7 20-3 32z" fill="#3A7BD5" stroke="#F5F3FB" stroke-width="2" stroke-linejoin="round"/></g>';
  let corPie = ''; { let s = 5; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const cols = ['#2B2F7A', '#0A1030', '#FFB4A8', '#2B2F7A'];
    for (let x = 14; x < 794; x += 8 * (5 + Math.floor(r() * 6))) { const col = cols[Math.floor(r() * cols.length)], len = 2 + Math.floor(r() * 4), x0 = x - x % 8; for (let k = 0; k < len; k++) corPie += '<rect x="' + x0 + '" y="' + (129 - 8 - k * 8) + '" width="8" height="8" fill="' + col + '" opacity=".75"/>'; } }
  const OLA = '<svg viewBox="0 0 794 129" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FE3F0"/><stop offset="1" stop-color="#3A7BD5"/></linearGradient></defs>' + FIN +
    '<path d="M0 62 Q50 46 100 62 T200 62 T300 62 T400 62 T500 62 T600 62 T700 62 T800 62 V129 H0Z" fill="url(#agua)" stroke="#0A1030" stroke-width="10"/><path d="M0 62 Q50 46 100 62 T200 62 T300 62 T400 62 T500 62 T600 62 T700 62 T800 62" fill="none" stroke="#F5F3FB" stroke-width="4"/>' + corPie + '</svg>';

  const PIE = T.pie || OLA, EMOJI = T.emoji || '🦈', ORO = T.oro || '#F4C542';
  // los iconos de las redes y el sobre, con los colores del tema
  if (T.tinta) Object.keys(IC).forEach(k => { IC[k] = IC[k].split('#0A1030').join(T.tinta); });
  const SOBRE = T.acento ? MAIL.split('#6FE3F0').join(T.acento) : MAIL;
  function hoja1(d) {
    const datosOk = (d.datos || []).filter(x => String(x.valor || '').trim());
    const dest = (d.destacados || []).map(tx).filter(Boolean);
    const nombre = esc(d.nombre || NOMBRE).replace(/VT$/, '<span>VT</span>');
    const handles = (d.redes || []).slice(0, 3).map(r => '<span>' + esc(r.red) + ' · ' + esc(r.usuario) + '</span>').join('');
    return '<section class="hoja">' + deco(7, false) +
      '<div class="dentro">' +
        '<div class="arriba"><span class="marca"><img src="' + ISO + '" alt="" width="512" height="369"><span class="chip">' + L[lang].kit + '</span></span><small>' + (d.actualizado ? L[lang].actualizado + ' · ' + fecha(d.actualizado) : '') + '</small></div>' +
        '<div class="hero"><div>' +
          '<h1 class="nombre">' + nombre + '</h1>' +
          '<div class="rol"><span class="chip rosa">' + esc(tx(d.rol)) + '</span></div>' +
          '<p class="lema">' + esc(tx(d.lema)) + '</p>' +
          '<div class="handle">' + handles + '</div>' +
        '</div><div class="arte"><div class="brillo"></div>' + (img(d.imagen) ? '<img src="' + esc(img(d.imagen)) + '" alt="">' : T.emblema ? '<img class="emblema" src="' + T.emblema + '" alt="">' : '') + '</div></div>' +
        '<div class="tarjeta pega bio"><h2 class="titulo">' + ico() + L[lang].sobre + '</h2><p>' + esc(tx(d.bio)) + '</p></div>' +
        (datosOk.length ? '<div class="datos" style="--n:' + datosOk.length + '">' + datosOk.map(x => '<div class="tarjeta pega dato"><b>' + esc(x.valor) + '</b><span>' + esc(tx(x)) + '</span></div>').join('') + '</div>' : '') +
        (dest.length ? '<div><h2 class="titulo">' + ico() + L[lang].destacados + '</h2><ul class="lista">' + dest.map(x => '<li>' + ESTRELLA(ORO) + '<span>' + esc(x) + '</span></li>').join('') + '</ul></div>' : '') +
        '<div class="pie-ola">' + PIE + '<p>' + ((T.gracias && T.gracias[lang]) || L[lang].gracias) + ' ' + EMOJI + '</p></div>' +
      '</div></section>';
  }
  function hoja2(d) {
    const redes = (d.redes || []).filter(r => r.red || r.usuario);
    const cont = (d.contenido || []).map(tx).filter(Boolean);
    const aud = (d.audiencia || []).filter(a => String(a.valor || '').trim() || tx(a.texto));
    const serv = (d.servicios || []).map(tx).filter(Boolean);
    const marcas = (d.marcas || []).filter(m => m.nombre);
    const c = d.contacto || {};
    return '<section class="hoja">' + deco(21, true) +
      '<div class="dentro">' +
        '<div><h2 class="titulo">' + ico() + L[lang].redes + '</h2><div class="redes">' +
          redes.map(r => '<div class="red"><span class="ic">' + (IC[r.icono] || IC.aleta) + '</span><div><b>' + esc(r.red) + '</b><small>' + esc(r.usuario) + '</small>' +
            (String(r.seguidores || '').trim() ? '<em>' + esc(r.seguidores) + ' ' + L[lang].seguidores + '</em>' : '') + '</div></div>').join('') +
        '</div></div>' +
        '<div class="dos">' +
          (cont.length ? '<div class="tarjeta pega"><h2 class="titulo">' + ico('', T.acento || '#6FE3F0') + L[lang].contenido + '</h2><div class="chips">' + cont.map(x => '<span>' + esc(x) + '</span>').join('') + '</div></div>' : '<div></div>') +
          (aud.length ? '<div class="tarjeta pega"><h2 class="titulo">' + ico('', T.suave || '#FFB4A8') + L[lang].audiencia + '</h2><div class="aud">' + aud.map(a => '<div><span>' + esc(tx(a)) + '</span><b>' + esc(tx(a.texto) || a.valor) + '</b></div>').join('') + '</div></div>' : '<div></div>') +
        '</div>' +
        '<div class="tarjeta pega"><h2 class="titulo">' + ico('', T.acento || '#6FE3F0') + L[lang].colabora + '</h2>' +
          (serv.length ? '<div class="chips servicios">' + serv.map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' : '') +
          '<div class="tarifa"><span class="chip perla">' + L[lang].tarifas + '</span><p>' + L[lang].tarifasNota + '</p></div>' +
          (marcas.length ? '<h2 class="titulo" style="margin-top:4mm;font-size:18px">' + L[lang].marcas + '</h2><div class="chips marcas">' + marcas.map(m => '<span>' + esc(m.nombre) + (tx(m) ? ' · ' + esc(tx(m)) : '') + '</span>').join('') + '</div>' : '') +
        '</div>' +
        '<div class="contacto"><div class="tarjeta pega"><h3>' + L[lang].hablamos + '</h3>' +
          (c.email ? '<div class="mail">' + SOBRE + esc(c.email) + '</div>' : '<div class="mail falta">' + L[lang].sinCorreo + '</div>') +
          '<small>' + [c.web, tx(c.extra)].filter(Boolean).map(esc).join(' · ') + '</small></div>' +
          (img(d.imagen2) ? '<img src="' + esc(img(d.imagen2)) + '" alt="">' : '<div></div>') + '</div>' +
      '</div>' +
      '<div class="actualizado">@' + esc((d.nombre || NOMBRE)) + ' · ' + L[lang].titulo + '</div>' +
      '</section>';
  }
  function fecha(iso) { const f = new Date(iso); return isNaN(f) ? '' : f.toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { month: 'long', year: 'numeric' }); }

  function pintar() {
    document.documentElement.lang = lang;
    document.title = (datos.nombre || NOMBRE) + ' · ' + L[lang].titulo + (lang === 'en' ? ' (EN)' : ' (ES)');
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'));
    document.getElementById('pdf').textContent = L[lang].pdf;
    document.getElementById('hojas').innerHTML = hoja1(datos) + hoja2(datos);
    encajar();
  }
  // En pantallas pequeñas las hojas se reducen para caber (al imprimir salen a tamaño real)
  function encajar() {
    const k = Math.min(1, (window.innerWidth - 32) / 794);
    document.querySelectorAll('.hoja').forEach(h => h.style.zoom = k < 1 ? k : '');
  }
  window.addEventListener('resize', encajar);
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); pintar();
  }));
  async function listo() { try { await document.fonts.ready; } catch (e) {} await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); }
  document.getElementById('pdf').addEventListener('click', async () => { await listo(); window.print(); });

  if (PREVIEW) {
    document.getElementById('barra').hidden = true;
    window.addEventListener('message', e => {
      if (!e.data || e.data.tipo !== 'kyo-prensa') return;
      if (e.data.datos) datos = Object.assign({}, window.KYO_PRENSA_DEF || {}, e.data.datos);
      if (e.data.lang) lang = e.data.lang === 'en' ? 'en' : 'es';
      pintar();
    });
    pintar();
    return;
  }
  pintar();
  (async () => {
    const K = window.KYO || {};
    if (K.SUPABASE_URL && !/TU-PROYECTO/.test(K.SUPABASE_URL)) {
      try {
        const r = await fetch(K.SUPABASE_URL + '/functions/v1/prensa?t=' + Date.now(), { headers: { apikey: K.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + K.SUPABASE_ANON_KEY }, cache: 'no-store' });
        const d = await r.json();
        if (d && d.ok && d.datos) { datos = Object.assign({}, window.KYO_PRENSA_DEF || {}, d.datos); pintar(); }
      } catch (e) { /* sin conexión: se queda con los datos por defecto */ }
    }
    if (q.get('imprimir') === '1') { await listo(); setTimeout(() => window.print(), 300); }
  })();
})();
