// Temporada 2027 · Miniaturas (sección Videos del panel 2027)
// Compone miniaturas de YouTube (1920×1080) y portadas verticales de Shorts/TikTok (1080×1920) por capas:
// imágenes del juego (una de fondo, o dos separadas por una línea diagonal: «Dos temas»), personajes,
// el título en pegatina (contorno de las letras o nube) y el isotipo. Encima de todo, siempre fijos,
// el marco del color de la categoría (Historia coral, Gacha oro, LoL aleta, Multijugador bioluz,
// Varios perla) y la etiqueta de episodio.
// Cada capa se selecciona con un clic en la vista previa (o en la lista) y se transforma con sus
// agarres: arrastrar para mover, esquinas para el tamaño y el círculo de arriba para girar.
// Descarga en PNG o en JPG de menos de 2 MB (el límite de YouTube para miniaturas).
// Los ajustes se guardan en este navegador; las imágenes subidas, en IndexedDB.
(function () {
  // rutas relativas a este archivo (2027/), no a la página: funciona igual en la raíz y en 2027/perfiles.html
  const AQUI = (document.currentScript && document.currentScript.src) || location.href;
  const R = (p) => new URL(p, AQUI).href;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const C = { abisal: '#0A1030', indigo: '#2B2F7A', aleta: '#3A7BD5', bioluz: '#6FE3F0', espuma: '#C9E6F2', perla: '#F5F3FB', coral: '#FF6F61', oro: '#F4C542' };

  // marco = color de la categoría (también el de la línea diagonal); l1 / l2 = colores de las dos líneas del título
  const CATS = {
    historia: { n: 'Historia', marco: C.coral, l1: C.coral, l2: C.aleta },
    gacha: { n: 'Gacha', marco: C.oro, l1: C.oro, l2: C.coral },
    lol: { n: 'LoL', marco: C.aleta, l1: C.aleta, l2: C.coral },
    multi: { n: 'Multijugador', marco: C.bioluz, l1: C.bioluz, l2: C.coral },
    varios: { n: 'Varios', marco: C.perla, l1: C.indigo, l2: C.coral }
  };
  const FMT = { h: { W: 1920, H: 1080, n: 'Horizontal · YouTube' }, v: { W: 1080, H: 1920, n: 'Vertical · Shorts y TikTok' } };
  const PERSONAJES = {
    banner: { n: '3D · para banner', src: R('marca/personaje/kyo-3d-banner.webp'), cortada: true },
    sonrisa: { n: '3D · sonrisa', src: R('marca/personaje/kyo-3d-sonrisa.webp'), cortada: true },
    guino: { n: '3D · guiño', src: R('marca/personaje/kyo-3d-guino.webp'), cortada: true },
    piruleta: { n: 'Dibujo · piruleta', src: R('marca/personaje/kyo-piruleta.webp') },
    chibi: { n: 'Chibi palomitas', src: R('marca/personaje/kyo-chibi-palomitas.webp') }
  };
  const ISOTIPO = R('marca/logo/kyosumi-isotipo-color.svg');
  const VISTAS = [['1', '100 %'], ['0.8', '80 %'], ['0.6', '60 %']]; // tamaño del lienzo dentro de la mesa de trabajo

  const nid = () => 'c' + Math.random().toString(36).slice(2, 9);
  const rad = (g) => g * Math.PI / 180;
  const grados = (r) => r * 180 / Math.PI;
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const normAng = (g) => { g = ((g + 180) % 360 + 360) % 360 - 180; return Math.round(g * 10) / 10; };
  const grosorMarco = (W, H) => Math.round(Math.min(W, H) * .016);

  // ---------- modelo ----------
  // S = { ver: 2, fmt, h: Formato, v: Formato, subidas: [{ clave, nombre }] }
  // Formato = { cat, l1, l2, ep, fondoTit, capas: [...] } con las capas de abajo arriba.
  // Capa = { id, tipo, x, y (centro, en fracción del lienzo), esc, rot (grados), voltear, oculta, bloq, ... }
  //   imagen:    src (clave en IndexedDB o null) y mitad ('todo' | 'a' | 'b': el lado de la línea en el que se recorta)
  //   personaje: img (clave de PERSONAJES o 'subida:<clave>')
  //   titulo:    los textos están en el formato; auto = posición rápida pendiente de calcular
  //   isotipo:   el logo pequeño
  //   linea:     x1, y1, x2, y2 (dos puntos por los que pasa, de borde a borde) y grosor en px
  const CLAVE = 'kyo2027_miniaturas';
  const TEXTOS = ['cat', 'l1', 'l2', 'ep', 'fondoTit'];
  const textos = () => ({ cat: 'historia', l1: 'Nuevo vídeo', l2: '¡Ya está aquí!', ep: '', fondoTit: 'contorno' });
  const capa = (tipo, extra) => Object.assign({ id: nid(), tipo, x: .5, y: .5, esc: 1, rot: 0, voltear: false, oculta: false, bloq: false }, extra);
  function capasIniciales(fmt) {
    const c = [capa('imagen', { src: null, mitad: 'todo' })];
    if (fmt === 'h') c.push(capa('personaje', { img: 'banner', x: .72, y: .515 }));
    c.push(capa('titulo', { auto: fmt === 'v' ? 'centro' : 'izq' }));
    if (fmt === 'v') c.push(capa('isotipo', { auto: 'iso' }));
    return c;
  }
  const formatoInicial = (fmt) => Object.assign(textos(), { capas: capasIniciales(fmt) });
  const inicial = () => ({ ver: 2, fmt: 'h', h: formatoInicial('h'), v: formatoInicial('v'), subidas: [] });

  // los ajustes de antes (fondo, personaje y título con barras) pasan a capas sin cambiar lo que se ve
  function migrarFormato(A, fmt) {
    const { W, H } = FMT[fmt], m = Math.min(W, H);
    const F = Object.assign(textos(), { cat: CATS[A.cat] ? A.cat : 'historia', l1: A.l1 ?? '', l2: A.l2 ?? '', ep: A.ep || '', fondoTit: A.fondoTit === 'nube' ? 'nube' : 'contorno', capas: [] });
    const fo = Object.assign({ zoom: 1, dx: 0, dy: 0 }, A.fondo);
    F.capas.push(capa('imagen', { src: 'mini-fondo-' + fmt, mitad: 'todo', x: .5 + fo.dx, y: .5 + fo.dy, esc: fo.zoom }));
    const p = A.pers;
    if (p && p.img && p.img !== 'ninguno') {
      const z = p.zoom || 1, h = H * 1.05 * z, cx = (p.lado === 'izq' ? W * .26 : p.lado === 'der' ? W * .74 : W * .5) + (p.dx || 0) * W, top = H - h + H * .04 + (p.dy || 0) * H;
      F.capas.push(capa('personaje', { img: p.img === 'propio' ? 'subida:mini-propio' : p.img, x: cx / W, y: (top + h / 2) / H, esc: z * H / m }));
    }
    F.capas.push(capa('titulo', { auto: A.pos || (fmt === 'v' ? 'centro' : 'izq'), viejo: A.tam || 1 }));
    if (fmt === 'v') F.capas.push(capa('isotipo', { auto: 'iso' }));
    return F;
  }
  function leerGuardado(g) {
    if (g && g.ver === 2 && g.h && g.v && Array.isArray(g.h.capas) && Array.isArray(g.v.capas)) return Object.assign(inicial(), g);
    if (g && g.h && g.v) return { ver: 2, fmt: g.fmt === 'v' ? 'v' : 'h', h: migrarFormato(g.h, 'h'), v: migrarFormato(g.v, 'v'), subidas: [] };
    return inicial();
  }
  let S = inicial();
  try { S = leerGuardado(JSON.parse(localStorage.getItem(CLAVE) || 'null')); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} };
  const Fm = () => S[S.fmt];
  const lineaDe = (F) => F.capas.find((c) => c.tipo === 'linea');

  // ---------- imágenes ----------
  const cargar = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const bd = () => new Promise((res) => { try { const r = indexedDB.open('kyo_2027', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagenes'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
  async function bdHacer(modo, fn) { const db = await bd(); if (!db) return null; return new Promise((res) => { try { const tx = db.transaction('imagenes', modo), q = fn(tx.objectStore('imagenes')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => res(null); } catch (e) { res(null); } }); }
  const bdLeer = (k) => bdHacer('readonly', (o) => o.get(k)).then((r) => r || null);
  const bdPoner = (k, v) => bdHacer('readwrite', (o) => o.put(v, k));
  const bdClaves = () => bdHacer('readonly', (o) => o.getAllKeys()).then((r) => r || []);
  const bdBorrar = (k) => bdHacer('readwrite', (o) => o.delete(k));
  const desdeBlob = (blob) => cargar(URL.createObjectURL(blob));

  const imgs = {}; // clave → Image, o null si no existe
  const cargando = {};
  function claveDe(c) {
    if (c.tipo === 'imagen') return c.src || null;
    if (c.tipo === 'isotipo') return 'logo';
    if (c.tipo === 'personaje') return c.img.startsWith('subida:') ? c.img.slice(7) : 'p-' + c.img;
    return null;
  }
  function cargarClave(k) {
    if (k in imgs) return Promise.resolve(imgs[k]);
    if (!cargando[k]) cargando[k] = (async () => {
      let im = null;
      try {
        if (k === 'logo') im = await cargar(ISOTIPO);
        else if (k.startsWith('p-')) { const p = PERSONAJES[k.slice(2)]; if (p) im = await cargar(p.src); }
        else { const b = await bdLeer(k); if (b) im = await desdeBlob(b); }
      } catch (e) {}
      imgs[k] = im; delete cargando[k]; return im;
    })();
    return cargando[k];
  }
  // la imagen de una capa: Image, null (no tiene) o undefined (está cargando: se repinta al llegar)
  function imagenDe(c) {
    const k = claveDe(c); if (!k) return null;
    if (k in imgs) return imgs[k];
    cargarClave(k).then(() => { repintar(); if (caja) pintarCapas(); });
    return undefined;
  }
  const cortada = (c) => c.tipo === 'personaje' && !c.img.startsWith('subida:') && PERSONAJES[c.img] && PERSONAJES[c.img].cortada;
  // las renders 3D terminan en recto por arriba: ese borde se funde para que no se vea el corte
  const fundidas = {};
  function fundida(k, im) {
    if (fundidas[k]) return fundidas[k];
    const o = document.createElement('canvas'); o.width = im.width; o.height = im.height;
    const c = o.getContext('2d'); c.drawImage(im, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    const g = c.createLinearGradient(0, 0, 0, im.height * .14); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, im.width, im.height * .14);
    return (fundidas[k] = o);
  }
  // mapa de transparencia (reducido) para que un clic en la parte vacía de un PNG llegue a la capa de debajo
  const alfas = {};
  function opaco(c, u, v) {
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    const k = claveDe(c), im = imgs[k]; if (!im) return true;
    let a = alfas[k];
    if (!a) {
      const w = Math.min(256, im.width), h = Math.max(1, Math.round(im.height * w / im.width));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
      try { a = { w, h, d: x.getImageData(0, 0, w, h).data }; } catch (e) { a = { w: 0 }; }
      alfas[k] = a;
    }
    if (!a.w) return true;
    const px = Math.min(a.w - 1, Math.floor(u * a.w)), py = Math.min(a.h - 1, Math.floor(v * a.h));
    return a.d[(py * a.w + px) * 4 + 3] > 24;
  }

  // ---------- geometría ----------
  const medidor = document.createElement('canvas').getContext('2d');
  const fuente = (t) => '400 ' + t + 'px "Cherry Bomb One", sans-serif';
  function medirTitulo(F, fmt, escala) {
    const { W } = FMT[fmt], v = fmt === 'v', cat = CATS[F.cat] || CATS.historia;
    const lineas = [[F.l1, cat.l1], [F.l2, cat.l2]].filter(([t]) => t && t.trim()).map(([t, c]) => [t.trim().toUpperCase(), c]);
    if (!lineas.length) return null;
    let tam = v ? 200 : 170; const maxW = v ? W - 150 : W * .72;
    medidor.font = fuente(tam); medidor.letterSpacing = '0px';
    const ancho = Math.max(...lineas.map(([t]) => medidor.measureText(t).width)) + tam * .7;
    if (ancho > maxW) tam *= maxW / ancho;
    tam *= escala; medidor.font = fuente(tam);
    const pad = tam * .36, alto = tam * 1.22, paso = tam * 1.02, bloque = alto + paso * (lineas.length - 1);
    const items = lineas.map(([t, col], i) => ({ t, col, w: medidor.measureText(t).width + pad * 2, y: -bloque / 2 + i * paso }));
    return { tam, pad, alto, bloque, items, ancho: Math.max(...items.map((q) => q.w)) };
  }
  // tamaño sin girar de una capa (px del lienzo); null si no ocupa nada; vacia = imagen sin subir
  function medida(c, F, fmt) {
    const { W, H } = FMT[fmt], m = Math.min(W, H);
    if (c.tipo === 'imagen') {
      const im = imagenDe(c); if (!im) return { w: W, h: H, vacia: true };
      const k = Math.max(W / im.width, H / im.height) * c.esc; return { w: im.width * k, h: im.height * k };
    }
    if (c.tipo === 'personaje') { const im = imagenDe(c), h = m * 1.05 * c.esc; return { w: im ? im.width * h / im.height : h * .6, h }; }
    if (c.tipo === 'isotipo') { const im = imagenDe(c), w = 250 * c.esc; return { w, h: im ? w * im.height / im.width : w * .72 }; }
    if (c.tipo === 'titulo') { const t = medirTitulo(F, fmt, c.esc); return t ? { w: t.ancho, h: t.bloque, t } : null; }
    return null;
  }
  // posiciones rápidas: las de antes del sistema de capas (título a un lado o centrado, isotipo abajo)
  function resolverAuto(c, F, fmt) {
    if (!c.auto) return;
    const { W, H } = FMT[fmt], f = grosorMarco(W, H), margen = f + 44, md = medida(c, F, fmt);
    if (c.tipo === 'isotipo') { if (!imagenDe(c)) return; c.x = .5; c.y = (H - f - 70 - md.h / 2) / H; }
    else if (c.tipo === 'titulo') {
      if (!md) return;
      if (c.viejo) {
        // título de la versión anterior: allí el tamaño se aplicaba antes de encogerlo para que cupiera
        // (y el ancho máximo dependía del lado); se busca la escala que da el mismo tamaño de letra
        const v = fmt === 'v', maxW = v ? W - 150 : c.auto === 'centro' ? W - 260 : W * .7, base = medirTitulo(F, fmt, 1);
        let tam = (v ? 200 : 170) * c.viejo; medidor.font = fuente(tam);
        const ancho = Math.max(...base.items.map((q) => medidor.measureText(q.t).width)) + tam * .7;
        if (ancho > maxW) tam *= maxW / ancho;
        c.esc = tam / base.tam; delete c.viejo;
        return resolverAuto(c, F, fmt);
      }
      if (fmt === 'v') { c.x = .5; c.y = (c.auto === 'arriba' ? margen + 150 + md.h / 2 : c.auto === 'abajo' ? H - 470 - md.h / 2 : H / 2) / H; }
      else { c.x = (c.auto === 'izq' ? margen + 20 + md.w / 2 : c.auto === 'der' ? W - margen - 20 - md.w / 2 : W / 2) / W; c.y = (H - margen - 26 - md.h / 2) / H; }
    }
    delete c.auto;
  }
  // caja de una capa: centro, tamaño y giro (radianes), en px del lienzo
  function cajaDe(c, F, fmt) {
    const { W, H } = FMT[fmt];
    resolverAuto(c, F, fmt);
    const md = medida(c, F, fmt); if (!md) return null;
    if (md.vacia) return { cx: W / 2, cy: H / 2, w: W, h: H, r: 0, vacia: true };
    return { cx: c.x * W, cy: c.y * H, w: md.w, h: md.h, r: rad(c.rot), md };
  }
  function esquinas(k) {
    const co = Math.cos(k.r), si = Math.sin(k.r), hw = k.w / 2, hh = k.h / 2;
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => [k.cx + x * co - y * si, k.cy + x * si + y * co]);
  }
  function aLocal(p, k) { const dx = p[0] - k.cx, dy = p[1] - k.cy, co = Math.cos(-k.r), si = Math.sin(-k.r); return [dx * co - dy * si, dx * si + dy * co]; }
  // la línea pasa por dos puntos y llega de borde a borde; n apunta al lado A (izquierda, o arriba si es casi horizontal)
  function rectaDe(L, W, H) {
    const p = [L.x1 * W, L.y1 * H], q = [L.x2 * W, L.y2 * H], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const d = [(q[0] - p[0]) / len, (q[1] - p[1]) / len]; let n = [-d[1], d[0]];
    if (Math.abs(n[0]) >= Math.abs(n[1]) ? n[0] > 0 : n[1] > 0) n = [-n[0], -n[1]];
    return { p, q, d, n };
  }
  const ladoDe = (pt, L, W, H) => { const { p, n } = rectaDe(L, W, H); return (pt[0] - p[0]) * n[0] + (pt[1] - p[1]) * n[1]; };
  const enMitad = (pt, L, mitad, W, H) => mitad === 'todo' || (mitad === 'a' ? ladoDe(pt, L, W, H) >= 0 : ladoDe(pt, L, W, H) <= 0);
  function mitadPath(L, mitad, W, H) {
    const { p, q, d, n } = rectaDe(L, W, H), B = (W + H) * 3, s = mitad === 'a' ? 1 : -1;
    const a = [p[0] - d[0] * B, p[1] - d[1] * B], b = [q[0] + d[0] * B, q[1] + d[1] * B];
    const r = new Path2D(); r.moveTo(a[0], a[1]); r.lineTo(b[0], b[1]); r.lineTo(b[0] + s * n[0] * B, b[1] + s * n[1] * B); r.lineTo(a[0] + s * n[0] * B, a[1] + s * n[1] * B); r.closePath();
    return r;
  }
  // el trozo del lienzo que queda a un lado de la línea (polígono) y su centro aproximado
  function poligonoMitad(L, mitad, W, H) {
    const s = mitad === 'a' ? 1 : -1, den = (pt) => s * ladoDe(pt, L, W, H), out = [], pol = [[0, 0], [W, 0], [W, H], [0, H]];
    pol.forEach((a, i) => {
      const b = pol[(i + 1) % 4], da = den(a), db = den(b);
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    return out;
  }
  function centroMitad(L, mitad, W, H) {
    const pol = poligonoMitad(L, mitad, W, H); if (!pol.length) return [.5, .5];
    return [pol.reduce((v, p) => v + p[0], 0) / pol.length / W, pol.reduce((v, p) => v + p[1], 0) / pol.length / H];
  }

  // ---------- dibujo ----------
  function mar(ctx, W, H) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16246a'); g.addColorStop(.6, '#0d1748'); g.addColorStop(1, C.abisal);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const m = Math.max(W, H), r = ctx.createRadialGradient(W * .8, H * .1, 0, W * .8, H * .1, m * .6);
    r.addColorStop(0, 'rgba(58,123,213,.35)'); r.addColorStop(1, 'rgba(58,123,213,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  }
  // el título en pegatina, centrado en (0, 0); las líneas siempre centradas entre sí
  function pintarTitulo(ctx, t, F) {
    const { tam, pad, alto, items } = t, contorno = F.fondoTit !== 'nube';
    ctx.font = fuente(tam); ctx.letterSpacing = '0px';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ty = (q) => q.y + alto / 2 + tam * .04;
    if (contorno) {
      // pegatina recortada: el blanco sigue la forma de las letras (y une las líneas), con contorno Abisal y sombra sólida
      const blanco = tam * .5, borde = tam * .16;
      const pasada = (ancho, color, dy) => items.forEach((q) => { ctx.lineWidth = ancho; ctx.strokeStyle = color; ctx.strokeText(q.t, 0, ty(q) + dy); ctx.fillStyle = color; ctx.fillText(q.t, 0, ty(q) + dy); });
      pasada(blanco + borde * 2, C.abisal, tam * .1);
      pasada(blanco + borde * 2, C.abisal, 0);
      pasada(blanco, '#fff', 0);
      // puente blanco entre líneas: tapa los huecos donde las letras de una y otra no llegan a tocarse
      ctx.fillStyle = '#fff';
      for (let i = 1; i < items.length; i++) {
        const a = items[i - 1], b = items[i], hw = Math.min(a.w, b.w) / 2 - pad - tam * .2;
        if (hw > 0) ctx.fillRect(-hw, ty(a), hw * 2, ty(b) - ty(a));
      }
    } else {
      // nube pegatina: sombra sólida, contorno Abisal y relleno blanco (las píldoras se funden en una)
      const camino = (dy) => { const p = new Path2D(); items.forEach((q) => p.roundRect(-q.w / 2, q.y + dy, q.w, alto, alto / 2)); return p; };
      ctx.fillStyle = C.abisal; ctx.strokeStyle = C.abisal; ctx.lineWidth = tam * .2;
      const sombra = camino(tam * .1); ctx.stroke(sombra); ctx.fill(sombra);
      const nube = camino(0); ctx.stroke(nube); ctx.fillStyle = '#fff'; ctx.fill(nube);
    }
    items.forEach((q) => {
      ctx.lineWidth = tam * .13; ctx.strokeStyle = C.abisal; ctx.strokeText(q.t, 0, ty(q));
      ctx.fillStyle = q.col; ctx.fillText(q.t, 0, ty(q));
    });
  }
  function pintarLinea(ctx, L, F, W, H, f) {
    const { p, q, d } = rectaDe(L, W, H), B = W + H, l = Math.max(4, Math.round(f * .3));
    ctx.save(); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(p[0] - d[0] * B, p[1] - d[1] * B); ctx.lineTo(q[0] + d[0] * B, q[1] + d[1] * B);
    ctx.strokeStyle = C.abisal; ctx.lineWidth = L.grosor + l * 2; ctx.stroke();
    ctx.strokeStyle = (CATS[F.cat] || CATS.historia).marco; ctx.lineWidth = L.grosor; ctx.stroke();
    ctx.restore();
  }
  function pintarCapa(ctx, c, F, fmt, L, f) {
    const { W, H } = FMT[fmt];
    if (c.tipo === 'linea') return pintarLinea(ctx, c, F, W, H, f);
    const k = cajaDe(c, F, fmt); if (!k || k.vacia) return;
    const im = c.tipo === 'titulo' ? null : imagenDe(c); if (c.tipo !== 'titulo' && !im) return;
    ctx.save();
    if (c.tipo === 'imagen' && L && c.mitad !== 'todo') ctx.clip(mitadPath(L, c.mitad, W, H));
    ctx.translate(k.cx, k.cy); ctx.rotate(k.r);
    if (c.tipo === 'titulo') pintarTitulo(ctx, k.md.t, F);
    else {
      if (c.voltear) ctx.scale(-1, 1);
      // el fundido solo hace falta si el borde recto de arriba queda dentro del lienzo
      ctx.drawImage(cortada(c) && k.cy - k.h / 2 > 0 ? fundida(claveDe(c), im) : im, -k.w / 2, -k.h / 2, k.w, k.h);
    }
    ctx.restore();
  }
  function marco(ctx, W, H, f, F) {
    const cat = CATS[F.cat] || CATS.historia, l = Math.max(4, Math.round(f * .3)), ep = (F.ep || '').trim().toUpperCase(), s = Math.min(W, H) * .3;
    // el marco es una sola pieza: con episodio, la esquina de arriba a la derecha se rellena en diagonal
    // y la línea Abisal interior sigue esa diagonal, sin cortes en las uniones
    const dentro = new Path2D(); dentro.moveTo(f, f);
    if (ep) { dentro.lineTo(W - s + f, f); dentro.lineTo(W - f, s - f); } else dentro.lineTo(W - f, f);
    dentro.lineTo(W - f, H - f); dentro.lineTo(f, H - f); dentro.closePath();
    const pieza = new Path2D(); pieza.rect(0, 0, W, H); pieza.addPath(dentro);
    ctx.fillStyle = cat.marco; ctx.fill(pieza, 'evenodd');
    ctx.lineJoin = 'miter'; ctx.lineWidth = l; ctx.strokeStyle = C.abisal; ctx.stroke(dentro);
    if (!ep) return;
    ctx.save(); ctx.translate(W - s * .34, s * .34); ctx.rotate(Math.PI / 4);
    let t = s * .26; ctx.font = fuente(t); ctx.letterSpacing = '0px';
    const mw = s * .78, w = ctx.measureText(ep).width; if (w > mw) { t *= mw / w; ctx.font = fuente(t); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = t * .42; ctx.strokeStyle = C.abisal; ctx.strokeText(ep, 0, 0);
    ctx.lineWidth = t * .22; ctx.strokeStyle = '#fff'; ctx.strokeText(ep, 0, 0);
    ctx.fillStyle = F.cat === 'historia' ? C.aleta : C.coral; ctx.fillText(ep, 0, 0);
    ctx.restore();
  }
  function dibujar(cv, fmt = S.fmt, F = S[fmt]) {
    const { W, H } = FMT[fmt];
    if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    const ctx = cv.getContext('2d'), f = grosorMarco(W, H), L = lineaDe(F);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    mar(ctx, W, H);
    F.capas.forEach((c) => { if (!c.oculta) pintarCapa(ctx, c, F, fmt, L, f); });
    marco(ctx, W, H, f, F);
  }
  // antes de exportar: todas las imágenes cargadas
  const cargarTodas = (F) => Promise.all(F.capas.map((c) => { const k = claveDe(c); return k ? cargarClave(k) : null; }));

  // ---------- selección e historial ----------
  const selId = { h: null, v: null };
  const selCapa = () => Fm().capas.find((c) => c.id === selId[S.fmt]) || null;
  const hist = { h: { atras: [], adelante: [] }, v: { atras: [], adelante: [] } };
  const foto = () => JSON.stringify(Fm());
  function marcar(antes = foto()) {
    const h = hist[S.fmt]; if (h.atras[h.atras.length - 1] === antes) return;
    h.atras.push(antes); if (h.atras.length > 80) h.atras.shift(); h.adelante.length = 0; estadoHist();
  }
  function moverHist(de, a) {
    const h = hist[S.fmt]; if (!h[de].length) return;
    h[a].push(foto()); S[S.fmt] = JSON.parse(h[de].pop());
    if (!selCapa()) selId[S.fmt] = null;
    guardar(); pintarUI();
  }
  const deshacer = () => moverHist('atras', 'adelante');
  const rehacer = () => moverHist('adelante', 'atras');
  function estadoHist() {
    if (!caja) return; const h = hist[S.fmt];
    const d = $('[data-hist="atras"]', caja), r = $('[data-hist="adelante"]', caja);
    if (d) d.disabled = !h.atras.length; if (r) r.disabled = !h.adelante.length;
  }

  // ---------- interfaz ----------
  let caja, cv, svg, pend = 0, vista = 1;
  const repintar = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => { if (!cv) return; try { dibujar(cv); } catch (e) { console.error(e); } capaGuia(); }); };
  const chipsHtml = (nombre, ops, sel, extra) => '<div class="mchips" role="radiogroup">' + ops.map(([v, l]) => '<label><input type="radio" name="' + nombre + '" value="' + v + '"' + (v === sel ? ' checked' : '') + '>' + (extra ? extra(v) : '') + esc(l) + '</label>').join('') + '</div>';
  const ICONOS = {
    imagen: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    personaje: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    titulo: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    linea: '<path d="M15 3L9 21"/>',
    isotipo: '<path d="M4 17c2 0 3-1 4-2 1 1 2 2 4 2s3-1 4-2c1 1 2 2 4 2M8 15c1-5 4-9 8-11-1 3-1 7 0 11"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ojoNo: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    abierto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
    arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    deshacer: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    rehacer: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>'
  };
  const ico = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONOS[n] + '</svg>';
  function nombreCapa(c, F) {
    if (c.tipo === 'imagen') return lineaDe(F) && c.mitad !== 'todo' ? 'Imagen · lado ' + c.mitad.toUpperCase() : 'Imagen de fondo';
    if (c.tipo === 'personaje') { if (c.img.startsWith('subida:')) { const s = S.subidas.find((x) => x.clave === c.img.slice(7)); return s ? s.nombre : 'Personaje subido'; } return 'Personaje · ' + ((PERSONAJES[c.img] || {}).n || c.img); }
    return { titulo: 'Título', linea: 'Línea diagonal', isotipo: 'Isotipo' }[c.tipo];
  }

  function pintarUI() {
    if (!caja) return;
    const F = Fm(), v = S.fmt === 'v', { W, H } = FMT[S.fmt];
    caja.innerHTML =
      '<div class="mini-ctrl ctrl">' +
      '<div class="ancho"><span class="mlbl">Formato</span>' + chipsHtml('m-fmt', Object.entries(FMT).map(([k, f]) => [k, f.n]), S.fmt) + '</div>' +
      '<div class="ancho mnota"><span class="nota">Cada versión se edita por separado.</span><button type="button" class="boton" data-copiar-textos>Traer los textos de la ' + (v ? 'horizontal' : 'vertical') + '</button></div>' +
      '<div class="ancho"><span class="mlbl">Categoría (color del marco y de la línea)</span>' + chipsHtml('m-cat', Object.entries(CATS).map(([k, c]) => [k, c.n]), F.cat, (k) => '<i class="mpunto" style="background:' + CATS[k].marco + '"></i>') + '</div>' +
      '<label class="ancho">Título · línea 1<input type="text" data-k="l1" maxlength="28" value="' + esc(F.l1) + '"></label>' +
      '<label class="ancho">Título · línea 2 (vacía para quitarla)<input type="text" data-k="l2" maxlength="28" value="' + esc(F.l2) + '"></label>' +
      '<label>Episodio (vacío para quitarlo)<input type="text" data-k="ep" maxlength="8" placeholder="EP 13" value="' + esc(F.ep) + '"></label>' +
      '<div><span class="mlbl">Fondo del título</span>' + chipsHtml('m-fondotit', [['contorno', 'Contorno'], ['nube', 'Nube']], F.fondoTit === 'nube' ? 'nube' : 'contorno') + '</div>' +
      '<div class="ancho msep mcapas-cab"><span class="mlbl">Capas</span><div class="mnuevas" data-nuevas></div></div>' +
      '<ol class="ancho mcapas" data-capas aria-label="Capas, de arriba abajo"></ol>' +
      '<div class="ancho mprops" data-props></div>' +
      '</div>' +
      '<div class="mini-prev">' +
      '<div class="mbarra">' +
      '<span class="mlbl">Plantilla</span>' + chipsHtml('m-plantilla', [['uno', 'Un tema'], ['dos', 'Dos temas']], lineaDe(F) ? 'dos' : 'uno') +
      '<span class="mhueco"></span>' +
      '<button type="button" class="micono" data-hist="atras" title="Deshacer (Ctrl+Z)" aria-label="Deshacer">' + ico('deshacer') + '</button>' +
      '<button type="button" class="micono" data-hist="adelante" title="Rehacer (Ctrl+Shift+Z)" aria-label="Rehacer">' + ico('rehacer') + '</button>' +
      '<label class="mvista">Vista<select data-vista>' + VISTAS.map(([k, l]) => '<option value="' + k + '"' + (Number(k) === vista ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
      '</div>' +
      '<div class="mescena' + (v ? ' vert' : '') + '" style="aspect-ratio:' + W + '/' + H + '">' +
      '<canvas></canvas>' +
      '<svg class="mguia" tabindex="0" role="application" aria-label="Vista previa: haz clic en una capa para seleccionarla y muévela con sus agarres o con las flechas"></svg>' +
      '</div>' +
      '<p class="nota mayuda">Clic en una capa para seleccionarla y arrastra para moverla. Las esquinas cambian el tamaño (<kbd>Alt</kbd>: desde el centro) y el círculo la gira (<kbd>Shift</kbd>: de 15 en 15°). <kbd>Ctrl</kbd> quita los imanes; las flechas afinan y <kbd>Supr</kbd> borra. También puedes soltar o pegar (<kbd>Ctrl</kbd>+<kbd>V</kbd>) una imagen.</p>' +
      '<div class="acciones"><button type="button" class="bajar" data-bajar="jpg">' + (v ? 'Descargar JPG' : 'Descargar JPG para YouTube') + '</button><button type="button" data-bajar="png">Descargar PNG</button><button type="button" data-reset>Restablecer</button></div>' +
      '<p class="nota">' + (v ? 'Portada 1080 × 1920 para Shorts y TikTok.' : 'Miniatura 1920 × 1080. El JPG pesa menos de 2 MB, el límite de YouTube.') + ' Los ajustes se guardan en este navegador.</p>' +
      '<input type="file" accept="image/*" data-subir hidden>' +
      '</div>';
    cv = $('canvas', caja); svg = $('svg.mguia', caja);
    colocarEscena(); pintarCapas(); pintarProps(); estadoHist(); repintar();
  }
  // el lienzo va dentro de una mesa de trabajo con margen: así se ven los agarres que quedan fuera
  function colocarEscena() {
    const { W, H } = FMT[S.fmt], m = (1 / vista - 1) / 2 + .06;
    const pct = (x) => (x * 100).toFixed(3) + '%';
    Object.assign(cv.style, { left: pct(m / (1 + 2 * m)), top: pct(m / (1 + 2 * m)), width: pct(1 / (1 + 2 * m)), height: pct(1 / (1 + 2 * m)) });
    svg.setAttribute('viewBox', [-m * W, -m * H, W * (1 + 2 * m), H * (1 + 2 * m)].map((n) => n.toFixed(2)).join(' '));
  }

  function pintarCapas() {
    const F = Fm(), lista = caja && $('[data-capas]', caja), nuevas = caja && $('[data-nuevas]', caja), sel = selId[S.fmt];
    if (!lista) return;
    const falta = (t) => !F.capas.some((c) => c.tipo === t);
    nuevas.innerHTML = '<button type="button" class="boton chico" data-nueva="imagen">+ Imagen</button><button type="button" class="boton chico" data-nueva="personaje">+ Personaje</button>' +
      (falta('titulo') ? '<button type="button" class="boton chico" data-nueva="titulo">+ Título</button>' : '') +
      (falta('isotipo') ? '<button type="button" class="boton chico" data-nueva="isotipo">+ Isotipo</button>' : '');
    lista.innerHTML = F.capas.map((c, i) => {
      const im = c.tipo === 'imagen' || c.tipo === 'personaje' ? imgs[claveDe(c)] : null;
      const nombre = nombreCapa(c, F);
      return '<li class="mcapa' + (c.id === sel ? ' sel' : '') + (c.oculta ? ' oculta' : '') + '" data-id="' + c.id + '">' +
        '<button type="button" class="mcnom" data-sel aria-pressed="' + (c.id === sel) + '">' + (im ? '<img src="' + esc(im.src) + '" alt="">' : ico(c.tipo)) + '<span>' + esc(nombre) + '</span></button>' +
        '<button type="button" class="micono" data-ojo aria-pressed="' + c.oculta + '" aria-label="' + (c.oculta ? 'Mostrar ' : 'Ocultar ') + esc(nombre) + '" title="' + (c.oculta ? 'Mostrar' : 'Ocultar') + '">' + ico(c.oculta ? 'ojoNo' : 'ojo') + '</button>' +
        '<button type="button" class="micono" data-bloq aria-pressed="' + c.bloq + '" aria-label="' + (c.bloq ? 'Desbloquear ' : 'Bloquear ') + esc(nombre) + '" title="' + (c.bloq ? 'Desbloquear' : 'Bloquear (no se mueve al hacer clic)') + '">' + ico(c.bloq ? 'candado' : 'abierto') + '</button>' +
        '<button type="button" class="micono" data-orden="1"' + (i === F.capas.length - 1 ? ' disabled' : '') + ' aria-label="Subir ' + esc(nombre) + '" title="Subir">' + ico('arriba') + '</button>' +
        '<button type="button" class="micono" data-orden="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Bajar ' + esc(nombre) + '" title="Bajar">' + ico('abajo') + '</button>' +
        '<button type="button" class="micono" data-borrar aria-label="Borrar ' + esc(nombre) + '" title="Borrar">' + ico('borrar') + '</button>' +
        '</li>';
    }).reverse().join('');
  }

  const num = (k, etq, val, paso, min, max, suf) => '<label>' + etq + '<span class="mnum"><input type="number" data-t="' + k + '" value="' + val + '" step="' + paso + '"' + (min != null ? ' min="' + min + '"' : '') + (max != null ? ' max="' + max + '"' : '') + '>' + (suf ? '<i>' + suf + '</i>' : '') + '</span></label>';
  const anguloLinea = (c, W, H) => { const { d } = rectaDe(c, W, H); let a = grados(Math.atan2(d[0], d[1])); if (a > 90) a -= 180; if (a < -90) a += 180; return Math.round(-a * 10) / 10; };
  function pintarProps() {
    const F = Fm(), c = selCapa(), el = caja && $('[data-props]', caja), { W, H } = FMT[S.fmt];
    if (!el) return;
    if (!c) { el.innerHTML = '<p class="nota">Selecciona una capa en la vista previa o en la lista para ver sus ajustes.</p>'; return; }
    const L = lineaDe(F);
    let h = '<div class="mprops-cab"><span class="mlbl">' + esc(nombreCapa(c, F)) + '</span>' + (c.bloq ? '<span class="nota">Bloqueada</span>' : '') + '</div>';
    if (c.tipo === 'linea') {
      h += '<div class="mgrid">' + num('grosor', 'Grosor', Math.round(c.grosor), 1, 4, 200, 'px') + num('angulo', 'Inclinación', anguloLinea(c, W, H), 1, -89, 89, '°') + '</div>' +
        '<div class="mfila"><button type="button" class="boton chico" data-accion="recta">Ponerla recta</button><button type="button" class="boton chico" data-accion="espejo">Inclinar al otro lado</button><button type="button" class="boton chico" data-accion="centrar-linea">Llevar al centro</button></div>' +
        '<p class="nota">Arrastra sus dos puntos para cambiar la inclinación, o la línea para moverla. Las imágenes de cada lado se recortan solas.</p>';
      el.innerHTML = h; return;
    }
    const k = cajaDe(c, F, S.fmt);
    if (c.tipo === 'imagen') {
      h += '<div class="mfila"><button type="button" class="boton chico" data-accion="subir">' + (k && !k.vacia ? 'Cambiar imagen' : 'Subir imagen') + '</button>' + (c.src ? '<button type="button" class="boton chico" data-accion="quitar">Quitar imagen</button>' : '') + '</div>';
      if (L) h += '<div><span class="mlbl">Se ve en</span>' + chipsHtml('m-mitad', [['a', 'Lado A'], ['b', 'Lado B'], ['todo', 'Todo']], c.mitad) + '</div>';
      if (!k || k.vacia) { el.innerHTML = h + '<p class="nota">Sin imagen: se ve el fondo de mar. También puedes soltar una imagen encima de la vista previa.</p>'; return; }
    }
    if (c.tipo === 'personaje') {
      h += '<div class="mfila"><select data-pers aria-label="Imagen del personaje">' + Object.entries(PERSONAJES).map(([kk, p]) => '<option value="' + kk + '"' + (c.img === kk ? ' selected' : '') + '>' + esc(p.n) + '</option>').join('') +
        S.subidas.map((s) => '<option value="subida:' + s.clave + '"' + (c.img === 'subida:' + s.clave ? ' selected' : '') + '>' + esc(s.nombre) + '</option>').join('') + '</select>' +
        '<button type="button" class="boton chico" data-accion="subir">Subir otra</button></div>';
    }
    if (c.tipo === 'titulo') h += '<p class="nota">Los textos se escriben arriba, en «Título». Doble clic en el título para ir a ellos.</p>';
    if (k) {
      h += '<div class="mgrid">' + num('x', 'X', Math.round(c.x * W), 1, null, null, 'px') + num('y', 'Y', Math.round(c.y * H), 1, null, null, 'px') +
        num('esc', 'Tamaño', Math.round(c.esc * 100), 1, 5, 2000, '%') + num('rot', 'Giro', normAng(c.rot), 1, -180, 180, '°') + '</div>';
      h += '<div class="mfila malinear" role="group" aria-label="Alinear en el lienzo">' +
        [['izq', 'Izquierda', '<path d="M4 3v18M8 7h12v4H8zM8 13h7v4H8z"/>'], ['ch', 'Centro horizontal', '<path d="M12 3v18M6 7h12v4H6zM8 13h8v4H8z"/>'], ['der', 'Derecha', '<path d="M20 3v18M4 7h12v4H4zM9 13h7v4H9z"/>'],
          ['arr', 'Arriba', '<path d="M3 4h18M7 8h4v12H7zM13 8h4v7h-4z"/>'], ['cv', 'Centro vertical', '<path d="M3 12h18M7 6h4v12H7zM13 8h4v8h-4z"/>'], ['aba', 'Abajo', '<path d="M3 20h18M7 4h4v12H7zM13 9h4v7h-4z"/>']]
          .map(([a, t, p]) => '<button type="button" class="micono" data-alinear="' + a + '" title="' + t + '" aria-label="Alinear: ' + t + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg></button>').join('') + '</div>';
      h += '<div class="mfila">' + (c.tipo !== 'titulo' ? '<button type="button" class="boton chico" data-accion="voltear" aria-pressed="' + !!c.voltear + '">Voltear</button>' : '') +
        '<button type="button" class="boton chico" data-accion="ajustar">' + (c.tipo === 'imagen' ? 'Ajustar al lienzo' : 'Tamaño y giro originales') + '</button>' +
        (c.tipo === 'imagen' || c.tipo === 'personaje' ? '<button type="button" class="boton chico" data-accion="duplicar">Duplicar</button>' : '') + '</div>';
    }
    el.innerHTML = h;
  }
  // solo los números (al arrastrar no se rehace el panel entero, para no perder el foco)
  function refrescarNumeros() {
    const c = selCapa(), el = caja && $('[data-props]', caja); if (!c || !el) return;
    const { W, H } = FMT[S.fmt], put = (k, v) => { const i = $('[data-t="' + k + '"]', el); if (i && document.activeElement !== i) i.value = v; };
    if (c.tipo === 'linea') { put('grosor', Math.round(c.grosor)); put('angulo', anguloLinea(c, W, H)); return; }
    put('x', Math.round(c.x * W)); put('y', Math.round(c.y * H)); put('esc', Math.round(c.esc * 100)); put('rot', normAng(c.rot));
  }
  function seleccionar(id) {
    if (selId[S.fmt] === id) return;
    selId[S.fmt] = id; pintarCapas(); pintarProps(); capaGuia();
  }

  // ---------- capa guía (selección, agarres, imanes) ----------
  let hover = null, op = null, guias = [], etiqueta = null, arrastrando = false;
  const escala = () => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return vb.width / (r.width || 1); };
  function aLienzo(e) { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [(e.clientX - r.left) / r.width * vb.width + vb.x, (e.clientY - r.top) / r.height * vb.height + vb.y]; }
  const pts = (arr) => arr.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  // el círculo de giro va encima de la capa; si ahí no se ve (capas más altas que la vista), debajo, o dentro
  function asaGiro(k, s) {
    const vb = svg.viewBox.baseVal, m = 14 * s, se = (d) => [k.cx + d * Math.sin(k.r), k.cy - d * Math.cos(k.r)];
    const visible = (p) => p[0] > vb.x + m && p[1] > vb.y + m && p[0] < vb.x + vb.width - m && p[1] < vb.y + vb.height - m;
    const d = k.h / 2 + 30 * s, arriba = se(d), abajo = se(-d);
    if (visible(arriba)) return arriba;
    if (visible(abajo)) return abajo;
    return se(Math.min(d, Math.max(0, k.cy - vb.y - m * 3)));
  }
  function capaGuia() {
    if (!svg) return;
    const F = Fm(), { W, H } = FMT[S.fmt], s = escala(), sel = selCapa(), L = lineaDe(F);
    const fuera = 'M-99999-99999H99999V99999H-99999Z M0 0V' + H + 'H' + W + 'V0Z';
    let h = '<defs><clipPath id="mfueraClip"><path clip-rule="evenodd" d="' + fuera + '"/></clipPath><clipPath id="mlienzoClip"><rect x="0" y="0" width="' + W + '" height="' + H + '"/></clipPath></defs>';
    // lo que asoma fuera del lienzo de la capa seleccionada (como en Canva): se ve tenue alrededor
    if (sel && (sel.tipo === 'imagen' || sel.tipo === 'personaje' || sel.tipo === 'isotipo') && !sel.oculta) {
      const k = cajaDe(sel, F, S.fmt), im = imagenDe(sel);
      if (k && !k.vacia && im) h += '<g clip-path="url(#mfueraClip)" opacity=".3"><image href="' + esc(im.src) + '" x="' + (-k.w / 2) + '" y="' + (-k.h / 2) + '" width="' + k.w + '" height="' + k.h + '" preserveAspectRatio="none" transform="translate(' + k.cx + ' ' + k.cy + ') rotate(' + sel.rot + ')' + (sel.voltear ? ' scale(-1 1)' : '') + '"/></g>';
    }
    h += '<rect class="mborde" x="0" y="0" width="' + W + '" height="' + H + '"/>';
    // huecos de imagen sin subir: aviso para soltar una
    F.capas.forEach((c) => {
      if (c.tipo !== 'imagen' || c.oculta || (c.src && imgs[c.src])) return;
      if (!arrastrando && !(sel && sel.id === c.id) && !(hover && hover.id === c.id)) return;
      const [x, y] = L && c.mitad !== 'todo' ? centroMitad(L, c.mitad, W, H).map((v, i) => v * (i ? H : W)) : [W / 2, H / 2];
      h += '<text class="mvacio" x="' + x + '" y="' + y + '" font-size="' + 15 * s + '">Suelta aquí una imagen</text>';
    });
    const contorno = (c, cls) => {
      if (c.tipo === 'linea') { const { p, q } = rectaDe(c, W, H); return '<line class="' + cls + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"/>'; }
      const k = cajaDe(c, F, S.fmt); if (!k) return '';
      if (c.tipo === 'imagen' && L && c.mitad !== 'todo') {
        // la imagen recortada: se marca el trozo que se ve (su lado de la línea), no la imagen entera
        const pol = poligonoMitad(L, c.mitad, W, H);
        if (k.vacia) return '<polygon class="' + cls + '" points="' + pts(pol) + '"/>';
        return '<polygon class="' + cls + ' tenue" points="' + pts(pol) + '"/><polygon class="' + cls + '" points="' + pts(esquinas(k)) + '"/>';
      }
      return '<polygon class="' + cls + '" points="' + pts(esquinas(k)) + '"/>';
    };
    if (hover && (!sel || hover.id !== sel.id) && !hover.oculta) h += contorno(hover, 'mhover');
    guias.forEach((g) => { h += g[0] === 'x' ? '<line class="miman" x1="' + g[1] + '" y1="' + -H + '" x2="' + g[1] + '" y2="' + 2 * H + '"/>' : '<line class="miman" x1="' + -W + '" y1="' + g[1] + '" x2="' + 2 * W + '" y2="' + g[1] + '"/>'; });
    if (sel && !sel.oculta) {
      h += contorno(sel, 'msel' + (sel.bloq ? ' bloq' : ''));
      const r = 6 * s;
      if (!sel.bloq && sel.tipo === 'linea') {
        const { p, q } = rectaDe(sel, W, H);
        [p, q].forEach((c) => { h += '<circle class="masa" cx="' + c[0] + '" cy="' + c[1] + '" r="' + r * 1.4 + '"/>'; });
      } else if (!sel.bloq) {
        const k = cajaDe(sel, F, S.fmt);
        if (k && !k.vacia) {
          const e = esquinas(k), g = asaGiro(k, s), arr = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2], aba = [(e[2][0] + e[3][0]) / 2, (e[2][1] + e[3][1]) / 2];
          const base = Math.hypot(g[0] - arr[0], g[1] - arr[1]) <= Math.hypot(g[0] - aba[0], g[1] - aba[1]) ? arr : aba;
          h += '<line class="mtallo" x1="' + base[0] + '" y1="' + base[1] + '" x2="' + g[0] + '" y2="' + g[1] + '"/>';
          e.forEach((c) => { h += '<rect class="masa" x="' + (c[0] - r) + '" y="' + (c[1] - r) + '" width="' + r * 2 + '" height="' + r * 2 + '" rx="' + r * .35 + '"/>'; });
          h += '<circle class="masa giro" cx="' + g[0] + '" cy="' + g[1] + '" r="' + r * 1.15 + '"/>';
        }
      }
    }
    if (etiqueta) h += '<g class="metiq" transform="translate(' + etiqueta.x + ' ' + etiqueta.y + ') scale(' + s + ')"><rect x="12" y="14" width="' + (etiqueta.t.length * 8 + 16) + '" height="24" rx="12"/><text x="20" y="30.5">' + esc(etiqueta.t) + '</text></g>';
    svg.innerHTML = h;
  }

  // qué capa hay en un punto: de arriba abajo; la seleccionada gana dentro de su caja a las que tiene debajo
  function toca(c, pt, F, tol) {
    const { W, H } = FMT[S.fmt];
    if (c.tipo === 'linea') { const { p, n } = rectaDe(c, W, H); return Math.abs((pt[0] - p[0]) * n[0] + (pt[1] - p[1]) * n[1]) <= c.grosor / 2 + tol; }
    const k = cajaDe(c, F, S.fmt); if (!k) return false;
    const L = lineaDe(F);
    if (c.tipo === 'imagen') {
      if (L && !enMitad(pt, L, c.mitad, W, H)) return false;
      if (k.vacia) return pt[0] >= 0 && pt[1] >= 0 && pt[0] <= W && pt[1] <= H;
    }
    const [lx, ly] = aLocal(pt, k);
    if (Math.abs(lx) > k.w / 2 || Math.abs(ly) > k.h / 2) return false;
    if (c.tipo === 'personaje' || c.tipo === 'isotipo') return opaco(c, (c.voltear ? -lx : lx) / k.w + .5, ly / k.h + .5);
    return true;
  }
  function enCaja(c, pt, F, tol) {
    if (c.tipo === 'linea' || c.tipo === 'imagen') return toca(c, pt, F, tol);
    const k = cajaDe(c, F, S.fmt); if (!k) return false;
    const [lx, ly] = aLocal(pt, k); return Math.abs(lx) <= k.w / 2 && Math.abs(ly) <= k.h / 2;
  }
  function capaEn(pt, tol, filtro) {
    const F = Fm(), sel = selCapa(), { W, H } = FMT[S.fmt];
    // fuera del lienzo solo se agarra la capa ya seleccionada (lo que asoma de ella); un clic ahí deselecciona
    if (pt[0] < 0 || pt[1] < 0 || pt[0] > W || pt[1] > H) return sel && !sel.bloq && !sel.oculta && (!filtro || filtro(sel)) && enCaja(sel, pt, F, tol) ? sel : null;
    for (let i = F.capas.length - 1; i >= 0; i--) {
      const c = F.capas[i]; if (c.oculta || (filtro && !filtro(c))) continue;
      if (sel && c.id === sel.id && !sel.bloq) { if (enCaja(c, pt, F, tol)) return c; continue; }
      if (!c.bloq && toca(c, pt, F, tol)) return c;
    }
    return null;
  }
  function asaEn(pt, s) {
    const F = Fm(), sel = selCapa(), { W, H } = FMT[S.fmt]; if (!sel || sel.bloq || sel.oculta) return null;
    const cerca = (p, r) => Math.hypot(pt[0] - p[0], pt[1] - p[1]) <= r;
    if (sel.tipo === 'linea') { const { p, q } = rectaDe(sel, W, H); if (cerca(p, 12 * s)) return { tipo: 'punto', i: 1 }; if (cerca(q, 12 * s)) return { tipo: 'punto', i: 2 }; return null; }
    const k = cajaDe(sel, F, S.fmt); if (!k || k.vacia) return null;
    if (cerca(asaGiro(k, s), 12 * s)) return { tipo: 'rotar' };
    const e = esquinas(k); for (let i = 0; i < 4; i++) if (cerca(e[i], 11 * s)) return { tipo: 'escalar', i };
    return null;
  }
  // el cursor de cada esquina sigue el giro de la capa
  const CURSORES = ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'];
  const cursorEsquina = (i, rot) => CURSORES[(Math.round(((i % 2 ? 135 : 45) + rot) / 45) % 4 + 4) % 4];

  function empezar(e) {
    if (e.button !== 0) return;
    const pt = aLienzo(e), s = escala(), F = Fm(), { W, H } = FMT[S.fmt];
    svg.focus({ preventScroll: true });
    let asa = asaEn(pt, s), c = selCapa();
    if (!asa) {
      c = capaEn(pt, 6 * s);
      seleccionar(c ? c.id : null);
      if (!c) { capaGuia(); return; }
      const k = c.tipo === 'linea' ? null : cajaDe(c, F, S.fmt);
      if (k && k.vacia) { capaGuia(); return; }
      asa = { tipo: 'mover' };
    }
    e.preventDefault(); svg.setPointerCapture(e.pointerId);
    op = Object.assign(asa, { c, antes: foto(), p0: pt, ini: JSON.parse(JSON.stringify(c)), k0: c.tipo === 'linea' ? null : cajaDe(c, F, S.fmt), W, H });
  }
  function arrastrar(e) {
    const pt = aLienzo(e), s = escala();
    if (!op) {
      if (e.buttons) return;
      const asa = asaEn(pt, s), c = asa ? null : capaEn(pt, 6 * s), sel = selCapa();
      svg.style.cursor = asa ? (asa.tipo === 'rotar' ? 'grab' : asa.tipo === 'punto' ? 'crosshair' : cursorEsquina(asa.i, sel ? sel.rot : 0)) : c ? (c.tipo === 'imagen' && cajaDe(c, Fm(), S.fmt).vacia ? 'pointer' : 'move') : 'default';
      if ((c && c.id) !== (hover && hover.id)) { hover = c; capaGuia(); }
      return;
    }
    const { c, ini, k0, W, H, p0 } = op;
    let dx = pt[0] - p0[0], dy = pt[1] - p0[1];
    guias = []; etiqueta = null;
    if (op.tipo === 'mover') {
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      if (c.tipo === 'linea') { c.x1 = ini.x1 + dx / W; c.x2 = ini.x2 + dx / W; c.y1 = ini.y1 + dy / H; c.y2 = ini.y2 + dy / H; }
      else {
        let cx = k0.cx + dx, cy = k0.cy + dy;
        if (!(e.ctrlKey || e.metaKey)) {
          // imanes: el centro al centro del lienzo y los bordes (de la caja girada) a los bordes del lienzo
          const e4 = esquinas(Object.assign({}, k0, { cx, cy })), ax = Math.max(...e4.map((p) => p[0])) - cx, ay = Math.max(...e4.map((p) => p[1])) - cy, lim = 8 * s;
          const iman = (v, half, Lm) => { let best = null; [[v, Lm / 2], [v - half, 0], [v + half, Lm]].forEach(([val, obj]) => { const d = obj - val; if (Math.abs(d) <= lim && (!best || Math.abs(d) < Math.abs(best[0]))) best = [d, obj]; }); return best; };
          const bx = !(e.shiftKey && dx === 0) && iman(cx, ax, W), by = !(e.shiftKey && dy === 0) && iman(cy, ay, H);
          if (bx) { cx += bx[0]; guias.push(['x', bx[1]]); }
          if (by) { cy += by[0]; guias.push(['y', by[1]]); }
        }
        c.x = cx / W; c.y = cy / H;
      }
    } else if (op.tipo === 'escalar') {
      const e4 = esquinas(k0), esq = e4[op.i], anc = e.altKey ? [k0.cx, k0.cy] : e4[(op.i + 2) % 4];
      const dg = [esq[0] - anc[0], esq[1] - anc[1]], r0 = dg[0] * dg[0] + dg[1] * dg[1] || 1;
      const r = Math.max(.02, ((pt[0] - anc[0]) * dg[0] + (pt[1] - anc[1]) * dg[1]) / r0);
      const nuevo = limitar(ini.esc * r, .05, 20), rr = nuevo / ini.esc;
      c.esc = nuevo; c.x = (anc[0] + (k0.cx - anc[0]) * rr) / W; c.y = (anc[1] + (k0.cy - anc[1]) * rr) / H;
      etiqueta = { x: pt[0], y: pt[1], t: Math.round(nuevo * 100) + ' %' };
    } else if (op.tipo === 'rotar') {
      const a0 = Math.atan2(p0[1] - k0.cy, p0[0] - k0.cx), a1 = Math.atan2(pt[1] - k0.cy, pt[0] - k0.cx);
      let g = ini.rot + grados(a1 - a0);
      if (e.shiftKey) g = Math.round(g / 15) * 15;
      else { const m90 = Math.round(g / 90) * 90; if (Math.abs(g - m90) < 3) g = m90; }
      c.rot = normAng(g);
      etiqueta = { x: pt[0], y: pt[1], t: Math.round(c.rot) + '°' };
      svg.style.cursor = 'grabbing';
    } else if (op.tipo === 'punto') {
      const ox = (op.i === 1 ? ini.x2 : ini.x1) * W, oy = (op.i === 1 ? ini.y2 : ini.y1) * H;
      let px = (op.i === 1 ? ini.x1 : ini.x2) * W + dx, py = (op.i === 1 ? ini.y1 : ini.y2) * H + dy;
      if (e.shiftKey) { const len = Math.hypot(px - ox, py - oy), a = Math.round(Math.atan2(py - oy, px - ox) / rad(15)) * rad(15); px = ox + Math.cos(a) * len; py = oy + Math.sin(a) * len; }
      else if (Math.abs(px - ox) <= 8 * s) { px = ox; guias.push(['x', ox]); } // imán: línea recta
      if (op.i === 1) { c.x1 = px / W; c.y1 = py / H; } else { c.x2 = px / W; c.y2 = py / H; }
      etiqueta = { x: pt[0], y: pt[1], t: anguloLinea(c, W, H) + '°' };
    }
    repintar(); refrescarNumeros();
  }
  function soltar() {
    if (!op) return;
    if (op.antes !== foto()) { marcar(op.antes); guardar(); }
    op = null; guias = []; etiqueta = null; capaGuia(); refrescarNumeros();
  }

  // ---------- acciones ----------
  function cambiar(fn, conPanel = true) { marcar(); fn(); guardar(); if (conPanel) { pintarCapas(); pintarProps(); } repintar(); }
  function plantilla(dos) {
    const F = Fm(), { W, H } = FMT[S.fmt];
    if (dos === !!lineaDe(F)) return;
    cambiar(() => {
      if (dos) {
        const L = capa('linea', S.fmt === 'v' ? { x1: .62, y1: .04, x2: .4, y2: .96, grosor: 30 } : { x1: .56, y1: .04, x2: .44, y2: .96, grosor: 26 });
        const imagenes = F.capas.filter((c) => c.tipo === 'imagen');
        const A = imagenes[0] || capa('imagen', { src: null });
        if (!imagenes.length) F.capas.unshift(A);
        let B = imagenes.find((c) => c !== A);
        if (!B) { B = capa('imagen', { src: null }); F.capas.splice(F.capas.indexOf(A) + 1, 0, B); }
        [[A, 'a'], [B, 'b']].forEach(([c, m]) => { c.mitad = m; [c.x, c.y] = centroMitad(L, m, W, H); c.rot = 0; });
        const ult = Math.max(...F.capas.map((c, i) => (c.tipo === 'imagen' ? i : -1)));
        F.capas.splice(ult + 1, 0, L);
      } else {
        F.capas = F.capas.filter((c) => c.tipo !== 'linea' && !(c.tipo === 'imagen' && c.mitad === 'b'));
        F.capas.forEach((c) => { if (c.tipo === 'imagen' && c.mitad !== 'todo') { c.mitad = 'todo'; c.x = .5; c.y = .5; } });
        if (!F.capas.some((c) => c.tipo === 'imagen')) F.capas.unshift(capa('imagen', { src: null, mitad: 'todo' }));
      }
      if (!selCapa()) selId[S.fmt] = null;
    });
    aviso(dos ? 'Dos temas: suelta una imagen en cada lado y mueve la línea con sus puntos.' : 'Un tema. Si te arrepientes: Ctrl + Z.');
  }
  async function ponerImagen(c, file) {
    const clave = 'mini-' + nid();
    let im; try { im = await desdeBlob(file); } catch (e) { aviso('No se pudo leer esa imagen.'); return; }
    await bdPoner(clave, file); imgs[clave] = im;
    const F = Fm(), { W, H } = FMT[S.fmt];
    cambiar(() => {
      if (c.tipo === 'personaje') {
        const n = (file.name || '').replace(/\.[a-z0-9]+$/i, '').slice(0, 28) || 'Personaje subido';
        S.subidas.push({ clave, nombre: n }); c.img = 'subida:' + clave;
      } else {
        c.src = clave; c.esc = 1; c.rot = 0; c.voltear = false;
        const L = lineaDe(F); [c.x, c.y] = L && c.mitad !== 'todo' ? centroMitad(L, c.mitad, W, H) : [.5, .5];
      }
    });
    aviso(c.tipo === 'personaje' ? 'Personaje añadido.' : 'Imagen puesta.');
  }
  function insertarSobre(F, c, filtro) { const i = Math.max(-1, ...F.capas.map((x, j) => (filtro(x) ? j : -1))); F.capas.splice(i + 1, 0, c); }
  function nuevaCapa(tipo) {
    const F = Fm();
    if (tipo === 'imagen') return pedirArchivo((f) => recibirArchivo(f, null, true));
    const c = tipo === 'personaje' ? capa('personaje', { img: 'banner', x: .5, y: .515 }) : tipo === 'titulo' ? capa('titulo', { auto: S.fmt === 'v' ? 'centro' : 'izq' }) : capa('isotipo', { auto: 'iso' });
    cambiar(() => {
      if (tipo === 'personaje') { const i = F.capas.findIndex((x) => x.tipo === 'titulo'); F.capas.splice(i < 0 ? F.capas.length : i, 0, c); }
      else F.capas.push(c);
      selId[S.fmt] = c.id;
    });
  }
  let archivoPend = null;
  function pedirArchivo(fn) { archivoPend = fn; const i = $('[data-subir]', caja); i.value = ''; i.click(); }
  function alinear(a) {
    const c = selCapa(); if (!c || c.tipo === 'linea' || c.bloq) return;
    const F = Fm(), { W, H } = FMT[S.fmt], k = cajaDe(c, F, S.fmt); if (!k || k.vacia) return;
    const e4 = esquinas(k), ax = Math.max(...e4.map((p) => p[0])) - k.cx, ay = Math.max(...e4.map((p) => p[1])) - k.cy, m = grosorMarco(W, H) + 44;
    cambiar(() => {
      if (a === 'izq') c.x = (m + ax) / W; else if (a === 'der') c.x = (W - m - ax) / W; else if (a === 'ch') c.x = .5;
      else if (a === 'arr') c.y = (m + ay) / H; else if (a === 'aba') c.y = (H - m - ay) / H; else if (a === 'cv') c.y = .5;
    }, false);
    refrescarNumeros();
  }
  function accion(a) {
    const F = Fm(), c = selCapa(), { W, H } = FMT[S.fmt]; if (!c) return;
    if (a === 'subir') return pedirArchivo((f) => ponerImagen(c, f));
    cambiar(() => {
      if (a === 'quitar') c.src = null;
      else if (a === 'voltear') c.voltear = !c.voltear;
      else if (a === 'ajustar') { c.esc = 1; c.rot = 0; if (c.tipo === 'imagen') { const L = lineaDe(F); [c.x, c.y] = L && c.mitad !== 'todo' ? centroMitad(L, c.mitad, W, H) : [.5, .5]; } }
      else if (a === 'duplicar') { const d = Object.assign(JSON.parse(JSON.stringify(c)), { id: nid(), x: c.x + 40 / W, y: c.y + 40 / H }); F.capas.splice(F.capas.indexOf(c) + 1, 0, d); selId[S.fmt] = d.id; }
      else if (a === 'recta') { const mx = (c.x1 + c.x2) / 2; c.x1 = c.x2 = mx; }
      else if (a === 'espejo') { const mx = (c.x1 + c.x2) / 2; c.x1 = 2 * mx - c.x1; c.x2 = 2 * mx - c.x2; }
      else if (a === 'centrar-linea') { const mx = (c.x1 + c.x2) / 2, my = (c.y1 + c.y2) / 2; c.x1 += .5 - mx; c.x2 += .5 - mx; c.y1 += .5 - my; c.y2 += .5 - my; }
    });
  }
  function borrarSel() {
    const F = Fm(), c = selCapa(); if (!c) return;
    cambiar(() => { F.capas = F.capas.filter((x) => x !== c); selId[S.fmt] = null; });
    aviso('Capa borrada. Ctrl + Z para recuperarla.');
  }
  function fijarTransform(k, val) {
    const c = selCapa(); if (!c || !isFinite(val)) return;
    const { W, H } = FMT[S.fmt];
    if (k === 'x') c.x = val / W; else if (k === 'y') c.y = val / H; else if (k === 'esc') c.esc = limitar(val / 100, .05, 20); else if (k === 'rot') c.rot = normAng(val);
    else if (k === 'grosor') c.grosor = limitar(val, 4, 200);
    else if (k === 'angulo') {
      // inclinación respecto a la vertical, girando sobre el centro de la línea
      const mx = (c.x1 + c.x2) / 2 * W, my = (c.y1 + c.y2) / 2 * H, len = Math.hypot((c.x2 - c.x1) * W, (c.y2 - c.y1) * H) / 2 || H / 2, a = rad(limitar(val, -89, 89));
      const dx = Math.sin(a) * len, dy = Math.cos(a) * len;
      c.x1 = (mx + dx) / W; c.y1 = (my - dy) / H; c.x2 = (mx - dx) / W; c.y2 = (my + dy) / H;
    }
    guardar(); repintar();
  }

  function enlazar() {
    let campo = null; // los textos y números se apuntan en el historial una vez por campo, no por letra
    caja.addEventListener('focusin', (e) => { if (e.target.matches('input')) campo = null; });
    caja.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.k) { if (campo !== el) { marcar(); campo = el; } Fm()[el.dataset.k] = el.value; guardar(); repintar(); return; }
      if (el.dataset.t) { if (campo !== el) { marcar(); campo = el; } fijarTransform(el.dataset.t, Number(el.value)); }
    });
    caja.addEventListener('change', (e) => {
      const el = e.target, F = Fm();
      if (el.name === 'm-fmt') { S.fmt = el.value; hover = null; guardar(); pintarUI(); return; }
      if (el.name === 'm-cat') return cambiar(() => { F.cat = el.value; }, false);
      if (el.name === 'm-fondotit') return cambiar(() => { F.fondoTit = el.value; }, false);
      if (el.name === 'm-plantilla') return plantilla(el.value === 'dos');
      if (el.name === 'm-mitad') { const c = selCapa(); return cambiar(() => { c.mitad = el.value; }); }
      if (el.matches('[data-pers]')) { const c = selCapa(); return cambiar(() => { c.img = el.value; }); }
      if (el.matches('[data-vista]')) { vista = Number(el.value); colocarEscena(); capaGuia(); return; }
      if (el.matches('[data-subir]')) { const f = el.files && el.files[0], fn = archivoPend; archivoPend = null; if (f && fn) fn(f); }
    });
    caja.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const li = b.closest('.mcapa'), F = Fm(), c = li && F.capas.find((x) => x.id === li.dataset.id);
      if (c) {
        if (b.matches('[data-sel]')) return seleccionar(c.id === selId[S.fmt] ? null : c.id);
        if (b.matches('[data-ojo]')) return cambiar(() => { c.oculta = !c.oculta; });
        if (b.matches('[data-bloq]')) return cambiar(() => { c.bloq = !c.bloq; });
        if (b.matches('[data-borrar]')) { selId[S.fmt] = c.id; return borrarSel(); }
        if (b.dataset.orden) { const i = F.capas.indexOf(c), j = i + Number(b.dataset.orden); if (j < 0 || j >= F.capas.length) return; return cambiar(() => { F.capas.splice(i, 1); F.capas.splice(j, 0, c); }); }
      }
      if (b.dataset.nueva) return nuevaCapa(b.dataset.nueva);
      if (b.dataset.accion) return accion(b.dataset.accion);
      if (b.dataset.alinear) return alinear(b.dataset.alinear);
      if (b.dataset.hist) return b.dataset.hist === 'atras' ? deshacer() : rehacer();
      if (b.dataset.copiarTextos != null) { const otra = S[S.fmt === 'h' ? 'v' : 'h']; marcar(); TEXTOS.forEach((k) => { F[k] = otra[k]; }); guardar(); pintarUI(); aviso('Textos traídos de la otra versión.'); return; }
      if (b.dataset.reset != null) { marcar(); S[S.fmt] = formatoInicial(S.fmt); selId[S.fmt] = null; guardar(); pintarUI(); aviso('Restablecida. Ctrl + Z para volver atrás.'); return; }
      if (b.dataset.bajar) return descargar(b);
    });
    caja.addEventListener('pointerdown', (e) => { if (svg && svg.contains(e.target)) empezar(e); });
    caja.addEventListener('pointermove', (e) => { if (svg && (op || svg.contains(e.target))) arrastrar(e); });
    caja.addEventListener('pointerup', soltar);
    caja.addEventListener('pointercancel', soltar);
    caja.addEventListener('lostpointercapture', soltar);
    caja.addEventListener('pointerleave', () => { if (!op && hover) { hover = null; capaGuia(); } });
    caja.addEventListener('dblclick', (e) => {
      if (!svg || !svg.contains(e.target)) return;
      const pt = aLienzo(e), s = escala(), asa = asaEn(pt, s), c = selCapa();
      if (asa && asa.tipo === 'rotar' && c) return cambiar(() => { c.rot = 0; });
      const t = capaEn(pt, 6 * s); if (!t) return;
      if (t.tipo === 'titulo') { const i = $('[data-k="l1"]', caja); i.focus(); i.select(); }
      else if (t.tipo === 'imagen' || t.tipo === 'personaje') { seleccionar(t.id); accion('subir'); }
    });
    // soltar una imagen encima de la vista previa: va a la imagen (o personaje) de ese punto, o a una capa nueva
    caja.addEventListener('dragover', (e) => {
      if (!e.target.closest('.mescena')) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'copy';
      // mientras se arrastra un archivo, se marca la capa que lo recibirá
      const c = capaEn(aLienzo(e), 0, (x) => x.tipo === 'imagen' || x.tipo === 'personaje');
      if (!arrastrando || (c && c.id) !== (hover && hover.id)) { arrastrando = true; hover = c; capaGuia(); }
    });
    caja.addEventListener('dragleave', (e) => { if (!e.relatedTarget || !caja.contains(e.relatedTarget)) { arrastrando = false; hover = null; capaGuia(); } });
    caja.addEventListener('drop', (e) => {
      arrastrando = false;
      if (!e.target.closest('.mescena')) return;
      const f = [...(e.dataTransfer.files || [])].find((x) => x.type.startsWith('image/')); if (!f) return;
      e.preventDefault(); recibirArchivo(f, aLienzo(e));
    });
    document.addEventListener('paste', (e) => {
      if (!visible() || (e.target.closest && e.target.closest('input,textarea,[contenteditable]'))) return;
      const f = [...((e.clipboardData && e.clipboardData.files) || [])].find((x) => x.type.startsWith('image/')); if (!f) return;
      e.preventDefault(); recibirArchivo(f, null);
    });
    document.addEventListener('keydown', teclas);
  }
  const visible = () => caja && caja.isConnected && caja.offsetParent !== null;
  // una imagen que llega (soltada, pegada o subida): a la capa de ese punto o la seleccionada; si no, una capa nueva
  function recibirArchivo(f, pt, nueva) {
    const F = Fm(), sel = selCapa(), vale = (c) => c.tipo === 'imagen' || c.tipo === 'personaje';
    let destino = nueva ? null : pt ? capaEn(pt, 0, vale) : sel && vale(sel) ? sel : null;
    if (!destino) {
      // antes que crear una capa, se rellena un hueco sin imagen (el fondo vacío, o un lado en «Dos temas»)
      const libre = !nueva && F.capas.find((c) => c.tipo === 'imagen' && !c.src && !c.oculta && (!lineaDe(F) || c.mitad !== 'todo'));
      if (libre) destino = libre;
      else { destino = capa('imagen', { src: null, mitad: 'todo' }); const d = destino; marcar(); insertarSobre(F, d, (x) => x.tipo === 'imagen'); }
    }
    selId[S.fmt] = destino.id;
    ponerImagen(destino, f);
  }
  function teclas(e) {
    if (!visible() || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
    if (!(caja.contains(document.activeElement) || document.activeElement === document.body)) return;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && k === 'z') { e.preventDefault(); return e.shiftKey ? rehacer() : deshacer(); }
    if (mod && k === 'y') { e.preventDefault(); return rehacer(); }
    const c = selCapa(); if (!c) return;
    if (mod && k === 'd' && (c.tipo === 'imagen' || c.tipo === 'personaje')) { e.preventDefault(); return accion('duplicar'); }
    if (k === 'escape') return seleccionar(null);
    if (k === 'delete' || k === 'backspace') { if (e.target.closest && e.target.closest('button') && !e.target.closest('.mcapas')) return; e.preventDefault(); return borrarSel(); }
    const flechas = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (flechas && !c.bloq) {
      e.preventDefault();
      const { W, H } = FMT[S.fmt], paso = e.shiftKey ? 20 : 2;
      if (!e.repeat) marcar();
      if (c.tipo === 'linea') { c.x1 += flechas[0] * paso / W; c.x2 += flechas[0] * paso / W; c.y1 += flechas[1] * paso / H; c.y2 += flechas[1] * paso / H; }
      else { c.x += flechas[0] * paso / W; c.y += flechas[1] * paso / H; }
      guardar(); repintar(); refrescarNumeros();
    }
  }

  async function descargar(b) {
    b.disabled = true;
    try {
      await cargarTodas(Fm());
      const out = document.createElement('canvas'); dibujar(out);
      let blob; const tipo = b.dataset.bajar;
      if (tipo === 'png') blob = await new Promise((r) => out.toBlob(r, 'image/png'));
      else for (let q = .92; q >= .5; q -= .06) { blob = await new Promise((r) => out.toBlob(r, 'image/jpeg', q)); if (blob && blob.size < 2e6) break; }
      if (!blob) throw new Error('sin imagen');
      const nombre = 'KyoSumi_miniatura_' + Fm().cat + '_' + (S.fmt === 'h' ? '1920x1080' : '1080x1920') + '.' + tipo;
      const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      aviso('Descargada: ' + nombre + ' (' + (blob.size / 1048576).toFixed(1) + ' MB)');
    } catch (err) { console.error(err); aviso('No se pudo crear la imagen.'); }
    b.disabled = false;
  }
  function aviso(t) { const el = $('#aviso'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { el.hidden = true; }, 3200); }

  // las imágenes subidas que ya no usa ninguna capa se borran (el historial no se guarda, así que no hacen falta);
  // y las capas que apuntan a imágenes que ya no existen quedan vacías
  async function ordenarImagenes() {
    for (const f of ['h', 'v']) for (const c of S[f].capas) {
      if (c.tipo === 'imagen' && c.src && !(await cargarClave(c.src))) c.src = null;
      if (c.tipo === 'personaje' && c.img.startsWith('subida:') && !(await cargarClave(c.img.slice(7)))) c.img = 'banner';
    }
    S.subidas = S.subidas.filter((s) => imgs[s.clave] !== null);
    const usadas = new Set(S.subidas.map((s) => s.clave));
    ['h', 'v'].forEach((f) => S[f].capas.forEach((c) => { const k = claveDe(c); if (k) usadas.add(k); }));
    for (const k of await bdClaves()) if (typeof k === 'string' && k.startsWith('mini-') && !usadas.has(k)) await bdBorrar(k);
  }

  let abierto = false;
  window.kyoMiniaturas = {
    async abrir(el) {
      if (abierto) return; abierto = true; caja = el;
      try { await document.fonts.load('400 100px "Cherry Bomb One"'); } catch (e) {}
      // el personaje subido con la versión anterior pasa a la lista de subidas
      if (!S.subidas.some((s) => s.clave === 'mini-propio') && await bdLeer('mini-propio')) S.subidas.push({ clave: 'mini-propio', nombre: 'Mi imagen subida' });
      await cargarClave('logo');
      await ordenarImagenes();
      await cargarTodas(Fm());
      guardar(); pintarUI(); enlazar();
      if (window.ResizeObserver) new ResizeObserver(() => capaGuia()).observe(caja);
    },
    // para pruebas: dibuja con unos ajustes dados (de esta versión o de la anterior) sin tocar los guardados
    async dibujarCon(lienzo, ajustes) {
      const T = leerGuardado(JSON.parse(JSON.stringify(ajustes))), fmt = T.fmt;
      try { await document.fonts.load('400 100px "Cherry Bomb One"'); } catch (e) {}
      await cargarClave('logo'); await cargarTodas(T[fmt]);
      dibujar(lienzo, fmt, T[fmt]);
    }
  };
})();
