// Escenas de OBS de Namy · comportamiento común
// escenaNamy(stage, o):
//   o.ambiente   true: fondo de ambiente en .fondo (degradado vino con luz magenta, rombos, niebla, destellos que suben,
//                encaje de perlas abajo y guirnaldas de perlas arriba)
//   o.roseton    { x, y, d }: rosetón gótico de vitral (centro y diámetro), el halo detrás del personaje o del chat
//   o.rosetones  [{ x, y, d }, …]: rosetones sueltos (para la Pantalla, que no lleva fondo)
//   o.semilla    cambia el reparto de las guirnaldas;  o.guirnalda  su profundidad (1 = normal, 0.4 = poco colgantes)
//   o.murcis     cuántos murciélagos cruzan volando
//   o.mariposas  [[x, y, tamaño], …]
//   o.cruces     [[x, largo], …]: cruces que cuelgan de arriba con un hilo de perlas
//   El arte de Namy (si está en arte/) se muestra con <img class="pj" data-arte>; si falta, se quita solo.
//   o.min, o.ya, o.lineas: cuenta atrás (en .hud) y frases que rotan bajo el título (en .subt .linea)
// Mientras OBS no muestra la escena (pausa-obs.js), la cuenta y las frases se detienen.
(function () {
  function semilla(s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  var oculta = function () { return document.documentElement.classList.contains('obs-oculta'); };
  var NS = 'http://www.w3.org/2000/svg';

  var MURCI = '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M20 8c-2-5-8-7-12-6 2 2 3 4 2 6-3-1-6 0-8 2 3 1 5 3 5 6 4-3 9-4 13-2 4-2 9-1 13 2 0-3 2-5 5-6-2-2-5-3-8-2-1-2 0-4 2-6-4-1-10 1-12 6z" fill="#16040f" stroke="#ff2d7a" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 3.5l1.2 3M23 3.5l-1.2 3" stroke="#ff2d7a" stroke-width="1.4" stroke-linecap="round"/><circle cx="18" cy="10" r="1.5" fill="#fff2f7"/><circle cx="22" cy="10" r="1.5" fill="#fff2f7"/></svg>';
  var MARIPOSA = '<ellipse cx="7.5" cy="8.5" rx="5.5" ry="6" transform="rotate(-25 7.5 8.5)"/><ellipse cx="16.5" cy="8.5" rx="5.5" ry="6" transform="rotate(25 16.5 8.5)"/><ellipse cx="8.6" cy="16.6" rx="3.4" ry="4.2" transform="rotate(25 8.6 16.6)"/><ellipse cx="15.4" cy="16.6" rx="3.4" ry="4.2" transform="rotate(-25 15.4 16.6)"/><rect x="11.2" y="5.5" width="1.6" height="14" rx=".8" fill="#2a0618"/>';
  window.NAMY_GEMA = '<svg class="gema" viewBox="0 0 20 32" aria-hidden="true"><path d="M10 0 20 16 10 32 0 16z" fill="#3ff0c8"/><path d="M10 0 20 16H10z" fill="#9ffbe4"/><path d="M10 32 0 16h10z" fill="#1f9e84"/></svg>';
  // murciélago grande con una gema en el pecho: cresta de los marcos
  window.NAMY_CRESTA = '<svg class="cresta" viewBox="0 0 170 80" aria-hidden="true"><path d="M85 22c-8-16-32-24-50-20 8 7 12 14 9 22-12-4-26-1-40 8 14 3 24 10 26 22 16-12 36-15 55-7 19-8 39-5 55 7 2-12 12-19 26-22-14-9-28-12-40-8-3-8 1-15 9-22-18-4-42 4-50 20z" fill="#2a0a1d" stroke="#ff2d7a" stroke-width="3" stroke-linejoin="round"/><path d="M76 8l4 12M94 8l-4 12" stroke="#ff2d7a" stroke-width="3" stroke-linecap="round"/><path d="M85 24 97 42 85 62 73 42z" fill="#3ff0c8" stroke="#16040f" stroke-width="2.5"/><path d="M85 24 97 42H85z" fill="#9ffbe4"/><circle cx="35" cy="30" r="2.5" fill="#ff2d7a"/><circle cx="135" cy="30" r="2.5" fill="#ff2d7a"/></svg>';

  // rosetón gótico de vitral: el halo de la escena (detrás del personaje, del chat o de la ventana)
  function roseton(k) {
    var p = '', i, a;
    for (i = 0; i < 16; i++) {
      a = i * 22.5;
      p += '<g transform="rotate(' + a + ')"><path d="M-44 430V270Q-44 182 0 158Q44 182 44 270V430Z" fill="url(#vidrio' + (i % 2) + ')" stroke="rgba(255,45,122,.8)" stroke-width="3"/>' +
           '<circle cy="300" r="15" fill="none" stroke="rgba(255,211,228,.45)" stroke-width="2.5"/></g>';
      if (i % 2 === 0) p += '<g transform="rotate(' + (a + 11.25) + ') translate(0 448)"><path d="M0-16 10 0 0 16-10 0z" fill="#3ff0c8"/><path d="M0-16 10 0H0z" fill="#9ffbe4"/></g>';
    }
    var inner = '';
    for (i = 0; i < 8; i++) inner += '<circle transform="rotate(' + (i * 45) + ') translate(0 88)" r="46" fill="rgba(255,45,122,.08)" stroke="rgba(255,211,228,.5)" stroke-width="3"/>';
    return '<div class="roseton" style="left:' + (k.x - k.d / 2) + 'px;top:' + (k.y - k.d / 2) + 'px;width:' + k.d + 'px;height:' + k.d + 'px"><svg viewBox="-500 -500 1000 1000" aria-hidden="true">' +
      '<defs><radialGradient id="vidrio0" r="1"><stop offset=".3" stop-color="rgba(255,45,122,.2)"/><stop offset="1" stop-color="rgba(58,12,40,.05)"/></radialGradient>' +
      '<radialGradient id="vidrio1" r="1"><stop offset=".3" stop-color="rgba(216,18,95,.12)"/><stop offset="1" stop-color="rgba(42,10,29,.03)"/></radialGradient>' +
      '<radialGradient id="nucleo"><stop offset="0" stop-color="rgba(255,211,228,.55)"/><stop offset="1" stop-color="rgba(255,45,122,.1)"/></radialGradient></defs>' +
      '<circle r="486" fill="none" stroke="#d8125f" stroke-width="5"/>' +
      '<circle r="468" fill="none" stroke="#fff2f7" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 22" opacity=".8"/>' +
      '<g class="gira">' + p + '</g>' +
      '<circle r="150" fill="url(#nucleo)" stroke="#ff2d7a" stroke-width="6"/>' +
      '<g class="gira-al-reves">' + inner + '</g>' +
      '<path d="M0-62 14-14 62 0 14 14 0 62-14 14-62 0-14-14z" fill="#fff2f7"/>' +
      '</svg></div>';
  }
  // guirnaldas de perlas en curva colgando de arriba, con una cruz o una gema en cada unión
  function guirnalda(r, prof) {
    var h = '', x = -60, n = 0, w;
    while (x < 1960) {
      w = 300 + Math.round(r() * 140);
      var c = Math.round((70 + r() * 50) * (prof || 1));
      h += '<path d="M' + x + ' 0 Q' + (x + w / 2) + ' ' + (c * 2) + ' ' + (x + w) + ' 0" fill="none" stroke="#fff2f7" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 17" opacity=".85"/>';
      h += '<path d="M' + (x + 30) + ' 0 Q' + (x + w / 2) + ' ' + (c * 1.3) + ' ' + (x + w - 30) + ' 0" fill="none" stroke="#ff2d7a" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 14" opacity=".7"/>';
      x += w; n++;
      h += n % 2 ? '<g transform="translate(' + x + ' 14)"><path d="M-3 0h6v14h12v6H3v26h-6V20h-12v-6h12z" fill="#fff2f7"/><circle cy="17" r="3.5" fill="#ff2d7a"/></g>'
                 : '<g transform="translate(' + x + ' 26)"><path d="M0-14 10 2 0 18-10 2z" fill="#3ff0c8"/><path d="M0-14 10 2H0z" fill="#9ffbe4"/></g>';
    }
    return '<svg class="guirnalda" viewBox="0 0 1920 220" aria-hidden="true">' + h + '</svg>';
  }
  // encaje de abajo: dos filas de ondas con perlas, como el borde de un vestido gótico
  function encaje() {
    var a = '', b = '', p = '', x;
    for (x = 0; x < 1920; x += 80) a += 'a40 40 0 0 1 80 0';
    for (x = -40; x < 1960; x += 120) b += '<path d="M' + x + ' 92a60 60 0 0 1 120 0" fill="none" stroke="rgba(255,211,228,.4)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>';
    for (x = 0; x <= 1920; x += 80) p += '<circle cx="' + x + '" cy="56" r="6" fill="#fff2f7"/>';
    return '<svg class="encaje" viewBox="0 0 1920 150" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="tela" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0c28"/><stop offset="1" stop-color="#16040f"/></linearGradient></defs>' + b +
      '<path d="M0 150V56' + a + 'V150Z" fill="url(#tela)"/><path d="M0 56' + a + '" fill="none" stroke="#ff2d7a" stroke-width="4"/>' +
      '<path d="M0 92H1920" stroke="#d8125f" stroke-width="2" stroke-dasharray="1 10" stroke-linecap="round"/>' + p + '</svg>';
  }
  // destellos y corazoncitos que suben despacio (como las burbujas de las escenas de Kyo)
  function destellos(r, n) {
    var h = '';
    for (var i = 0; i < n; i++) {
      var s = 10 + Math.round(r() * 18), cor = r() < .3;
      h += '<i class="sube' + (cor ? ' cor' : '') + '" style="--s:' + s + 'px;left:' + Math.round(r() * 1880) + 'px;top:' + (820 + Math.round(r() * 200)) + 'px;--d:' + (9 + r() * 9).toFixed(1) + 's;--del:-' + (r() * 14).toFixed(1) + 's"></i>';
    }
    return h;
  }
  function ambiente(o) {
    var r = semilla(5);
    return '<div class="luz"></div><div class="rayos"></div><div class="rombos"></div>' + estrellas(null, 34) +
      (o.roseton ? roseton(o.roseton) : '') +
      '<div class="niebla n1"></div><div class="niebla n2"></div><div class="niebla n3"></div>' +
      destellos(r, 22) + encaje() + guirnalda(semilla(o.semilla || 2), o.guirnalda);
  }
  function estrellas(stage, n) {
    var r = semilla(3), h = '';
    for (var i = 0; i < n; i++) {
      var p = r() < .55, s = p ? 3 + Math.round(r() * 3) : 10 + Math.round(r() * 14);
      h += '<i class="estrella' + (p ? ' p' : '') + '" style="--s:' + s + 'px;--d:' + (2.5 + r() * 4).toFixed(1) + 's;--del:-' + (r() * 5).toFixed(1) + 's;left:' + Math.round(r() * 1900) + 'px;top:' + Math.round(140 + r() * 520) + 'px"></i>';
    }
    return h;
  }
  function murcis(n) {
    var r = semilla(9), h = '';
    for (var i = 0; i < n; i++) {
      var y = 40 + Math.round(r() * 240), a = 30 + Math.round(r() * 50), izq = r() < .5;
      var p = izq ? 'M-120 ' + y + ' C 500 ' + (y - a) + ', 900 ' + (y + a) + ', 1400 ' + (y - a / 2) + ' S 1900 ' + (y + a) + ', 2060 ' + (y - 20)
                  : 'M2060 ' + y + ' C 1400 ' + (y + a) + ', 1000 ' + (y - a) + ', 600 ' + (y + a / 2) + ' S 60 ' + (y - a) + ', -120 ' + (y + 20);
      h += '<div class="murci" style="--w:' + (46 + Math.round(r() * 36)) + 'px;--d:' + (16 + r() * 12).toFixed(1) + 's;--del:-' + (r() * 20).toFixed(1) + 's;offset-path:path(\'' + p + '\')">' + MURCI + '</div>';
    }
    return h;
  }
  function cruces(lista) {
    return lista.map(function (c, i) {
      var x = c[0], L = c[1];
      return '<svg class="cruz" viewBox="0 0 40 ' + (L + 50) + '" style="left:' + (x - 20) + 'px;width:40px;height:' + (L + 50) + 'px;--del:-' + (i * 1.7).toFixed(1) + 's" aria-hidden="true">' +
        '<path d="M20 0V' + L + '" stroke="#fff2f7" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 13"/>' +
        '<path d="M17 ' + L + 'h6v10h10v6H23v22h-6V' + (L + 16) + 'H7v-6h10z" fill="#fff2f7"/><circle cx="20" cy="' + (L + 13) + '" r="3.2" fill="#ff2d7a"/></svg>';
    }).join('');
  }

  window.escenaNamy = function (stage, o) {
    o = o || {};
    var bichos = '', fondo = stage.querySelector('.fondo');
    // fondo de ambiente: luz, rombos, rosetón, niebla, destellos, encaje abajo y guirnaldas arriba
    if (o.ambiente && fondo) fondo.insertAdjacentHTML('beforeend', ambiente(o));
    // sin fondo (la Pantalla, encima del juego): solo rosetones en las esquinas y la guirnalda de arriba
    if (!o.ambiente && fondo) fondo.insertAdjacentHTML('beforeend', (o.rosetones || []).map(roseton).join('') + (o.guirnalda ? guirnalda(semilla(o.semilla || 2), o.guirnalda) : ''));
    if (o.murcis) bichos += murcis(o.murcis);
    if (o.mariposas) bichos += o.mariposas.map(function (m, i) { return '<svg class="mariposa" viewBox="0 0 24 24" style="left:' + m[0] + 'px;top:' + m[1] + 'px;--s:' + (m[2] || 34) + 'px;--d:' + (6 + i % 3) + 's;--del:-' + (i * 1.9).toFixed(1) + 's" aria-hidden="true">' + MARIPOSA + '</svg>'; }).join('');
    if (o.cruces) bichos += cruces(o.cruces);
    // los bichos van detrás del contenido (chat, textos), justo encima del fondo
    if (bichos) { var b = document.createElement('div'); b.className = 'capa bichos'; b.innerHTML = bichos; stage.insertBefore(b, fondo ? fondo.nextSibling : stage.firstChild); }
    // <i data-gema class="…">: se cambia por el dibujo, conservando sus clases y su estilo
    var pon = function (sel, html) {
      stage.querySelectorAll(sel).forEach(function (e) {
        var t = document.createElement('template'); t.innerHTML = html; var n = t.content.firstChild;
        if (e.className) n.setAttribute('class', ((n.getAttribute('class') || '') + ' ' + e.className).trim());
        if (e.getAttribute('style')) n.setAttribute('style', e.getAttribute('style'));
        e.replaceWith(n);
      });
    };
    stage.querySelectorAll('img[data-arte]').forEach(function (im) {
      var sin = function () { im.remove(); stage.classList.add('sin-arte'); };
      if (im.complete && !im.naturalWidth) sin(); else im.addEventListener('error', sin);
    });
    pon('[data-gema]', window.NAMY_GEMA); pon('[data-murci]', MURCI); pon('[data-cresta]', window.NAMY_CRESTA);

    var n = stage.querySelector('.hud .n'), barra = stage.querySelector('.hud .b i');
    if (n && o.min) {
      var total = Math.round(o.min * 60), queda = total;
      var pinta = function () { var m = Math.floor(queda / 60), s = queda % 60; n.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; barra.style.width = ((total - queda) / total * 100) + '%'; };
      (function tic() {
        if (oculta()) return setTimeout(tic, 500);
        if (queda <= 0) {
          n.textContent = o.ya || '¡Ya empezamos!'; n.classList.add('ya'); barra.style.width = '100%';
          return setTimeout(function () { queda = total; n.classList.remove('ya'); tic(); }, 5000);
        }
        pinta(); queda--; setTimeout(tic, 1000);
      })();
    }
    var linea = stage.querySelector('.subt .linea');
    if (linea && o.lineas && o.lineas.length > 1) {
      var k = 0;
      setInterval(function () {
        if (oculta()) return;
        linea.classList.add('fuera');
        setTimeout(function () { k = (k + 1) % o.lineas.length; linea.textContent = o.lineas[k]; linea.classList.remove('fuera'); }, 420);
      }, 4200);
    }
    if (/[?&]guias=1/.test(location.search)) stage.classList.add('guias');
  };
  // ?demo=1 (vista previa): el chat de ejemplo dentro de su hueco, como quedará en OBS
  window.chatDemoNamy = function () {
    if (!/[?&]demo=1/.test(location.search)) return;
    var h = document.querySelector('.hueco.chat'); if (!h) return;
    var fr = document.createElement('iframe');
    fr.src = '../../chat.html?demo=1&tema=namy'; fr.title = 'Chat de ejemplo';
    fr.style.cssText = 'position:absolute;border:0;background:transparent;left:' + h.style.left + ';top:' + h.style.top + ';width:' + h.style.width + ';height:' + h.style.height;
    h.after(fr);
  };
})();
