/* Kyo Estudio · anuncios rotativos para las escenas "Ya regreso" y "Terminando"
 * Se carga desde cada escena:  <script src="../anuncios.js" data-escena="ya-regreso" data-tema="marea"></script>
 * (las escenas 2027 usan data-tema="2027"; su .stage lleva también la clase .scene y su personaje, .art;
 *  las de Namy usan data-tema="namy": su .stage, su arte .pj o el ataúd dormilón, y SU proyecto en ../../namy/config.js)
 * Mientras haya anuncios activos, ocupan el sitio de la imagen de Kyo (que vuelve sola si no hay ninguno).
 * Lee los anuncios de Supabase (función "anuncios") cada 30 s: lo que guardes en el Estudio aparece solo en OBS.
 * Con ?preview=1 no lee Supabase: espera los anuncios por postMessage (vista previa del Estudio).
 * Modo widget (overlays/anuncios.html, data-escena="widget"): sale sobre el juego, con todos los anuncios activos;
 * ?diseno=cinta la hace pequeña y alargada (900x240) en vez de la tarjeta (960x700), ?cada=N deja N minutos
 * de descanso entre cada vuelta y ?demo=1 enseña anuncios de ejemplo.
 */
(function () {
  var yo = document.currentScript, ESC = yo.dataset.escena || 'ya-regreso', TEMA = yo.dataset.tema || 'marea';
  var NAMY = TEMA === 'namy';
  var sc = document.querySelector('.scene') || (NAMY && document.querySelector('.stage')); if (!sc) return;
  // lo que se aparta mientras sale un anuncio: el personaje (en Namy, su arte o el ataúd con sus zzz)
  var VERT = sc.classList.contains('v'), ARTS = [].slice.call(sc.querySelectorAll(NAMY ? '.pj,.ataud,.luna,.zzz' : '.art'));
  var q = new URLSearchParams(location.search), PREVIEW = q.get('preview') === '1';
  var WIDGET = ESC === 'widget', CINTA = WIDGET && q.get('diseno') === 'cinta', DEMO = WIDGET && q.get('demo') === '1';
  var PAUSA = WIDGET ? Math.max(0, Math.min(120, Number(q.get('cada')) || 0)) * (DEMO ? 1000 : 60000) : 0;
  if (WIDGET && q.get('tema')) TEMA = q.get('tema');
  var T = {
    // 2027: los colores de Marea, con menta en lugar de la lima (que sale de la paleta 2027)
    '2027': { acc: '#6FE3F0', glow: 'rgba(111,227,240,.6)', ring: 'rgba(111,227,240,.6)', halo: 'rgba(111,227,240,.28)', ins: 'rgba(58,123,213,.28)', bg: 'rgba(10,16,48,.82)', bar: 'linear-gradient(90deg,#3A7BD5,#6FE3F0 70%,#5EF2B8)' },
    marea: { acc: '#6FE3F0', glow: 'rgba(111,227,240,.6)', ring: 'rgba(111,227,240,.6)', halo: 'rgba(111,227,240,.28)', ins: 'rgba(58,123,213,.28)', bg: 'rgba(10,16,48,.78)', bar: 'linear-gradient(90deg,#3A7BD5,#6FE3F0 70%,#ADF63C)' },
    octubre: { acc: '#FF8A2B', glow: 'rgba(255,138,43,.6)', ring: 'rgba(155,107,255,.75)', halo: 'rgba(155,107,255,.32)', ins: 'rgba(155,107,255,.2)', bg: 'rgba(14,10,36,.82)', bar: 'linear-gradient(90deg,#9B6BFF,#FF8A2B)' },
    // Vampiland (Namy): magenta sobre vino, menta de sus gemas en la barra
    namy: { acc: '#ff2d7a', glow: 'rgba(255,45,122,.6)', ring: '#d8125f', halo: 'rgba(255,45,122,.3)', ins: 'rgba(216,18,95,.18)', bg: 'linear-gradient(180deg,rgba(74,15,49,.94),rgba(42,10,29,.96))', bar: 'linear-gradient(90deg,#d8125f,#ff2d7a 65%,#3ff0c8)' },
    navidad: { acc: '#F4C542', glow: 'rgba(244,197,66,.6)', ring: 'rgba(244,197,66,.75)', halo: 'rgba(244,197,66,.24)', ins: 'rgba(226,58,82,.2)', bg: 'rgba(10,16,48,.78)', bar: 'linear-gradient(90deg,#E23A52,#F4C542 55%,#5BD99A)' }
  }[TEMA] || {};
  var ICON = {
    bolsa: '<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.6 2" fill="none" stroke="#0a1030" stroke-width="2.2" stroke-linecap="round"/><path d="M9 2.5h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    aleta: '<path d="M3 20c5-1 8-7 9-17 2 7 5 13 9 17z"/>',
    estrella: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    corazon: '<path d="M12 20.5S3 15 3 8.8A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 9 2.2C21 15 12 20.5 12 20.5z"/>',
    chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    regalo: '<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><rect x="2.5" y="6.5" width="19" height="4" rx="1"/><path d="M12 6.5v14" stroke="#0a1030" stroke-width="2"/><path d="M12 6.5C10 2.5 6 3.5 8 6.5M12 6.5c2-4 6-3 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    play: '<path d="M8 4.5v15l12-7.5z"/>',
    camiseta: '<path d="M8 3l-5 3 2 5 2.5-1V21h9V10l2.5 1 2-5-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z"/>',
    mando: '<path d="M7 7h10a5 5 0 0 1 4.9 6l-.8 4a2.5 2.5 0 0 1-4.4 1.1L15 16H9l-1.7 2.1a2.5 2.5 0 0 1-4.4-1.1l-.8-4A5 5 0 0 1 7 7z"/>',
    campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><circle cx="12" cy="20.5" r="2"/>',
    // los de Vampiland
    murcielago: '<path d="M12 7.8c.4 0 .8.1 1.1.3l1-1.7.3 2.4c.6.7.9 1.7.9 2.8 0 2.4-1.5 4.2-3.3 4.2s-3.3-1.8-3.3-4.2c0-1.1.3-2.1.9-2.8l.3-2.4 1 1.7c.3-.2.7-.3 1.1-.3ZM8.8 10.2C6.9 8.4 4.2 7.9 1 8.6c1.2.9 1.7 2.2 1.5 3.6 1.3-.7 2.7-.5 3.6.6.6-1 1.6-1.3 2.7-.9ZM15.2 10.2C17.1 8.4 19.8 7.9 23 8.6c-1.2.9-1.7 2.2-1.5 3.6-1.3-.7-2.7-.5-3.6.6-.6-1-1.6-1.3-2.7-.9Z"/>',
    corona: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><rect x="5" y="19.5" width="14" height="2" rx="1"/>',
    copa: '<path d="M6 3h12c0 5-2.2 8.5-6 8.5S6 8 6 3z"/><path d="M11 11.5h2V18h-2z"/><rect x="7.5" y="18.5" width="9" height="2.2" rx="1.1"/>',
    gema: '<path d="M7 4h10l4 5-9 11L3 9z"/>'
  };
  // Zona que ocupa la imagen de Kyo (centro y ancho máximo de la tarjeta)
  var Z = CINTA ? { cx: 450, cy: 124, w: 840 } : WIDGET ? { cx: 480, cy: 350, w: 880 } : NAMY ? { cx: 1420, cy: 520, w: 760 } : VERT ? { cx: 540, cy: 1330, w: 880 } : { cx: 1475, cy: 530, w: 760 };
  var css = '' +
    '.art,.pj,.ataud,.luna,.zzz{transition:opacity .7s ease,filter .7s ease}.kad-fuera{opacity:0!important;filter:blur(6px)}' +
    '.kad{position:absolute;z-index:6;left:' + Z.cx + 'px;top:' + Z.cy + 'px;width:' + Z.w + 'px;transform:translate(-50%,-50%);font-family:"Fredoka","M PLUS Rounded 1c",system-ui,sans-serif;pointer-events:none;display:flex;justify-content:center}' +
    '.kad[hidden]{display:none}' +
    '.kad-flota{animation:kadFlota 4.2s ease-in-out infinite;max-width:100%}' +
    '@keyframes kadFlota{50%{transform:translateY(-12px)}}' +
    '.kad-in{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:18px;padding:46px 54px 40px;border-radius:48px;background:' + T.bg + ';box-shadow:0 0 0 4px ' + T.ring + ',0 0 44px ' + T.halo + ',inset 0 0 44px ' + T.ins + ';max-width:100%;min-width:520px}' +
    '.kad-in.sale{animation:kadSale .42s ease-in forwards}.kad-in.entra{animation:kadEntra .7s cubic-bezier(.34,1.56,.64,1) both}' +
    '@keyframes kadSale{to{opacity:0;transform:scale(.8) translateY(30px) rotate(3deg)}}@keyframes kadEntra{from{opacity:0;transform:scale(.6) translateY(50px) rotate(-4deg)}}' +
    '.kad-ic{width:170px;height:170px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.06);box-shadow:0 0 0 4px ' + T.ring + ',0 0 34px ' + T.halo + ';color:' + T.acc + ';animation:kadGira 3.4s ease-in-out infinite}' +
    '.kad-ic svg{width:96px;height:96px;fill:currentColor;filter:drop-shadow(0 0 16px ' + T.glow + ')}' +
    '@keyframes kadGira{50%{transform:rotate(-6deg) scale(1.04)}}' +
    '.kad-img{display:none;max-width:420px;max-height:340px;border-radius:30px;background:#fff;padding:10px;box-shadow:0 0 0 4px #0A1030,0 10px 0 4px #0A1030,0 0 34px ' + T.halo + ';transform:rotate(-2.5deg)}' +
    '.kad-img img{display:block;max-width:400px;max-height:320px;border-radius:22px;object-fit:contain}' +
    '.con-img .kad-img{display:block}.con-img .kad-ic{display:none}' +
    '.kad-lbl{font-family:"Chakra Petch",ui-monospace,monospace;font-weight:600;font-size:32px;letter-spacing:.24em;text-transform:uppercase;color:#C9E6F2;margin-top:6px}' +
    '.kad-main{font-family:"Cherry Bomb One","Fredoka",sans-serif;font-size:104px;line-height:1;color:#F5F3FB;-webkit-text-stroke:16px #0A1030;paint-order:stroke fill;filter:drop-shadow(0 9px 0 rgba(10,16,48,.7)) drop-shadow(0 0 26px ' + T.halo + ');white-space:nowrap}' +
    '.kad-main.num{font-family:"Chakra Petch",ui-monospace,monospace;font-weight:600;font-size:118px;-webkit-text-stroke:0;color:' + T.acc + ';font-variant-numeric:tabular-nums;text-shadow:0 0 30px ' + T.glow + ';filter:none;letter-spacing:.02em}' +
    '.kad-main.fecha{font-family:"Fredoka",sans-serif;font-weight:700;font-size:80px;-webkit-text-stroke:0;color:' + T.acc + ';text-shadow:0 0 24px ' + T.glow + ';filter:none}' +
    '.kad-sub{font-family:"Chakra Petch",ui-monospace,monospace;font-weight:600;font-size:38px;letter-spacing:.05em;color:#fff;background:rgba(255,255,255,.08);border:3px solid ' + T.ring + ';padding:6px 28px;border-radius:999px;white-space:nowrap;margin-top:6px}' +
    '.kad-bar{position:absolute;left:60px;right:60px;bottom:18px;height:7px;border-radius:999px;background:rgba(201,230,242,.12);overflow:hidden}.kad-bar span{display:block;height:100%;width:100%;transform:translateX(-100%);border-radius:999px;background:' + T.bar + '}';
  // Cinta: icono a la izquierda y los textos en columna, todo en una franja baja
  if (CINTA) css += '' +
    '.kad-in{flex-direction:row;text-align:left;gap:26px;padding:22px 40px 26px 24px;border-radius:999px 40px 40px 999px;min-width:0;width:100%;box-sizing:border-box}' +
    '.kad-txt{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0}' +
    '.kad-ic{flex:none;width:128px;height:128px}.kad-ic svg{width:70px;height:70px}' +
    '.kad-img{flex:none;max-width:150px;max-height:150px;padding:6px;border-radius:22px}.kad-img img{max-width:138px;max-height:138px;border-radius:16px}' +
    '.kad-lbl{font-size:22px;margin:0}.kad-main{font-size:62px;-webkit-text-stroke:11px #0A1030}.kad-main.num{font-size:64px}.kad-main.fecha{font-size:46px}' +
    '.kad-sub{font-size:24px;padding:3px 18px;border-width:2px;margin-top:2px}.kad-bar{left:170px;right:50px;bottom:9px;height:5px}';
  // Vampiland: marco gótico (arco arriba, borde magenta oscuro y estrellita), su letra gótica y Nunito
  if (NAMY) css += '' +
    '.kad{font-family:"Nunito",system-ui,sans-serif}' +
    '.kad-in{border-radius:150px 150px 30px 30px;padding:58px 54px 44px;box-shadow:0 0 0 3px ' + T.ring + ',0 0 0 8px rgba(22,4,15,.9),0 0 44px ' + T.halo + ',inset 0 0 0 1px rgba(255,211,228,.1)}' +
    '.kad-in::before{content:"✦";position:absolute;top:-34px;left:50%;transform:translateX(-50%);font-size:46px;line-height:1;color:#ff2d7a;text-shadow:0 0 16px #ff2d7a,0 0 3px #16040f}' +
    '.kad-ic{background:radial-gradient(circle at 50% 40%,#4a0f31,#2a0a1d 75%);box-shadow:0 0 0 3px ' + T.ring + ',0 0 34px ' + T.halo + '}' +
    '.kad-img{background:#fff2f7;box-shadow:0 0 0 3px #d8125f,0 0 0 8px #16040f,0 0 34px ' + T.halo + '}' +
    '.kad-lbl{font-family:"Nunito",system-ui,sans-serif;font-weight:800;font-size:30px;letter-spacing:.22em;color:#ffd3e4}' +
    '.kad-main{font-family:"Grenze Gotisch",Georgia,serif;font-weight:700;font-size:112px;color:#fff2f7;-webkit-text-stroke:0;filter:none;text-shadow:0 0 26px rgba(255,45,122,.6),0 5px 0 #2a0618}' +
    '.kad-main.num{font-family:"Grenze Gotisch",Georgia,serif;font-weight:700;font-size:120px;color:#ff2d7a;letter-spacing:.01em;text-shadow:0 0 30px ' + T.glow + ',0 5px 0 #2a0618}' +
    '.kad-main.fecha{font-family:"Grenze Gotisch",Georgia,serif;font-size:84px;color:#ff2d7a;text-shadow:0 0 24px ' + T.glow + ',0 4px 0 #2a0618}' +
    '.kad-sub{font-family:"Nunito",system-ui,sans-serif;font-weight:800;font-size:34px;letter-spacing:.03em;color:#2a0618;background:#ff2d7a;border:0;box-shadow:0 0 18px rgba(255,45,122,.5)}' +
    '.kad-ic [stroke="#0a1030"]{stroke:#2a0618}' +
    '.kad-bar{background:rgba(255,211,228,.12)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div'); box.className = 'kad'; box.hidden = true;
  var txt = '<div class="kad-lbl"></div><div class="kad-main"></div><div class="kad-sub"></div>';
  box.innerHTML = '<div class="kad-flota"' + (CINTA ? ' style="width:100%"' : '') + '><div class="kad-in"><div class="kad-ic"><svg viewBox="0 0 24 24"></svg></div><div class="kad-img"><img alt=""></div>' + (CINTA ? '<div class="kad-txt">' + txt + '</div>' : txt) + '<div class="kad-bar"><span></span></div></div></div>';
  sc.appendChild(box);
  var inn = box.querySelector('.kad-in'), ic = box.querySelector('svg'), img = box.querySelector('.kad-img img'), lbl = box.querySelector('.kad-lbl'), main = box.querySelector('.kad-main'), sub = box.querySelector('.kad-sub'), bar = box.querySelector('.kad-bar'), barS = bar.querySelector('span');

  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  function textoCuenta(a) {
    var fin = Date.parse(a.objetivo || ''); if (isNaN(fin)) return { t: a.textoFin || '¡Ya disponible!', cls: '' };
    if (a.modo === 'fecha') {
      var d = new Date(fin), dia = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
      return { t: dia.charAt(0).toUpperCase() + dia.slice(1) + ' · ' + dos(d.getHours()) + ':' + dos(d.getMinutes()) + ' h', cls: 'fecha' };
    }
    var s = Math.floor((fin - Date.now()) / 1000);
    if (s <= 0) return { t: a.textoFin || '¡Ya disponible!', cls: '' };
    var dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    return { t: (dd ? dd + 'd ' : '') + dos(hh) + ':' + dos(mm) + ':' + dos(ss), cls: 'num' };
  }
  function pintar(a) {
    ic.innerHTML = ICON[a.icono] || ICON.estrella;
    var u = /^https:\/\//.test(a.imagen || '') ? a.imagen : '';
    inn.classList.toggle('con-img', !!u); if (u && img.getAttribute('src') !== u) img.src = u;
    lbl.textContent = a.etiqueta || ''; lbl.style.display = a.etiqueta ? '' : 'none';
    sub.textContent = a.enlace || ''; sub.style.display = a.enlace ? '' : 'none';
    refrescar(a);
  }
  // El texto grande se encoge si no cabe en la tarjeta
  function refrescar(a) {
    var r = a.tipo === 'cuenta' ? textoCuenta(a) : { t: a.texto || '', cls: '' };
    if (main.textContent !== r.t) main.textContent = r.t;
    main.className = 'kad-main' + (r.cls ? ' ' + r.cls : '');
    main.style.fontSize = '';
    var maxW = Z.w - (CINTA ? 240 : 110), w = main.scrollWidth;
    if (w > maxW) main.style.fontSize = Math.max(CINTA ? 30 : 44, parseFloat(getComputedStyle(main).fontSize) * maxW / w) + 'px';
  }

  // Rotación
  var lista = [], idx = -1, tRot = null, tFuera = null, firma = '';
  // Descanso del modo widget: la tarjeta se va y vuelve a los PAUSA ms con el primer anuncio
  function descansar() {
    inn.classList.remove('entra'); inn.classList.add('sale');
    tFuera = setTimeout(function () { box.hidden = true; }, 420);
    tRot = setTimeout(function () { mostrar(0); }, PAUSA);
  }
  function mostrar(i) {
    clearTimeout(tRot); clearTimeout(tFuera);
    if (!lista.length) { box.hidden = true; ARTS.forEach(function (a) { a.classList.remove('kad-fuera'); }); return; }
    ARTS.forEach(function (a) { a.classList.add('kad-fuera'); });
    var a = lista[i % lista.length], dur = Math.max(4, Math.min(120, +a.seg || 10)) * 1000;
    var cambiar = function () {
      pintar(a); inn.classList.remove('sale'); void inn.offsetWidth; inn.classList.add('entra');
      bar.style.display = lista.length > 1 ? '' : 'none';
      barS.style.transition = 'none'; barS.style.transform = 'translateX(-100%)'; void barS.offsetWidth; barS.style.transition = 'transform ' + dur + 'ms linear'; barS.style.transform = 'none';
    };
    if (box.hidden) { box.hidden = false; cambiar(); }
    else if (lista.length === 1 && idx === i) cambiar();
    else { inn.classList.remove('entra'); inn.classList.add('sale'); setTimeout(cambiar, 420); }
    idx = i;
    tRot = setTimeout(function () { var sig = (idx + 1) % lista.length; if (PAUSA && sig === 0) descansar(); else mostrar(sig); }, dur);
  }
  function usar(datos) {
    var todos = (datos && Array.isArray(datos.anuncios)) ? datos.anuncios : [];
    var nuevos = todos.filter(function (a) { return a && a.activo !== false && (WIDGET || !a.donde || a.donde === 'ambos' || a.donde === ESC); });
    var f = JSON.stringify(nuevos); if (f === firma) return; firma = f;
    lista = nuevos; idx = -1; mostrar(0);
  }
  setInterval(function () { if (!box.hidden && lista[idx] && lista[idx].tipo === 'cuenta') refrescar(lista[idx]); }, 1000);

  // Datos: Supabase (OBS) o postMessage (vista previa del Estudio)
  var CACHE = 'kyo_anuncios_cache' + (NAMY ? '@namy' : '');
  if (DEMO) {
    usar({ anuncios: [
      { tipo: 'merch', icono: 'bolsa', etiqueta: '¡Nueva merch!', texto: 'Ya disponible', enlace: 'kyomerch.shop', seg: 6 },
      { tipo: 'codigo', icono: 'aleta', etiqueta: 'Código de creador', texto: 'KYOSUMI', enlace: 'Tienda de Fortnite', seg: 6 }
    ] });
  } else if (PREVIEW) {
    window.addEventListener('message', function (e) { if (e.data && e.data.tipo === 'kyo-anuncios') usar(e.data.datos); });
  } else {
    try { var c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c) usar(c); } catch (e) {}
    // Los anuncios solo cambian cuando los editas en el Estudio: cada 2 min basta (y al volver a verse en OBS).
    // Todas las escenas comparten la respuesta, así que tener varias en OBS no multiplica las consultas.
    var empezar = function () {
      window.KyoSondeo.bucle(function () {
        return window.KyoSondeo.pedir('anuncios', null, 90000).then(function (d) {
          if (d && d.ok && d.datos) { usar(d.datos); try { localStorage.setItem(CACHE, JSON.stringify(d.datos)); } catch (e) {} }
        });
      }, function () { return 120000; });
    };
    if (window.KyoSondeo) empezar();
    else { var ss = document.createElement('script'); ss.src = new URL('../sondeo.js', yo.src).href; ss.onload = empezar; document.head.appendChild(ss); }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (lista[idx]) refrescar(lista[idx]); });
})();
