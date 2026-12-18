// Escenas de OBS de Namy · comportamiento común
// escenaNamy(stage, o):
//   o.cielo      true: estrellas, retícula de rombos, montañas y colina del frente (dentro de .fondo)
//   o.castillo   { x, w }: castillo con ventanas encendidas (x = borde izquierdo, w = ancho)
//   o.murcis     cuántos murciélagos cruzan volando
//   o.mariposas  [[x, y, tamaño], …]
//   o.cruces     [[x, largo], …]: cruces que cuelgan de arriba con un hilo de perlas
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

  function montes(r, base, alto, var_, paso) {
    var d = 'M0 520 L0 ' + (520 - base), x = 0;
    while (x < 1920) {
      var p = paso * (.7 + r() * .6);
      d += ' L' + Math.round(x + p / 2) + ' ' + Math.round(520 - base - alto - r() * var_) + ' L' + Math.round(x + p) + ' ' + Math.round(520 - base + r() * 20);
      x += p;
    }
    return d + ' L1920 520 Z';
  }
  function paisaje(stage, o) {
    var r = semilla(5);
    var atras = '<svg class="paisaje" viewBox="0 0 1920 520" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + montes(r, 170, 150, 140, 230) + '" fill="#3a0c28" stroke="rgba(255,45,122,.4)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="' + montes(r, 110, 70, 70, 170) + '" fill="#26081a" stroke="rgba(255,45,122,.22)" stroke-width="2" stroke-linejoin="round"/></svg>';
    var frente = '<svg class="paisaje" viewBox="0 0 1920 520" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 520 L0 400 C 260 360, 520 420, 820 392 S 1380 350, 1620 380 S 1860 372, 1920 366 L1920 520 Z" fill="#16040f"/>' +
      '<path d="M0 400 C 260 360, 520 420, 820 392 S 1380 350, 1620 380 S 1860 372, 1920 366" fill="none" stroke="rgba(255,45,122,.35)" stroke-width="2.5"/></svg>';
    return atras + (o.castillo ? castillo(o.castillo) : '') + frente;
  }
  function castillo(k) {
    var v = function (x, y, w, h, col) { return '<path class="ven" d="M' + x + ' ' + (y + h) + 'V' + (y + w / 2) + 'a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0V' + (y + h) + 'z" fill="' + col + '"/>'; };
    var techo = function (x1, y, x2, pico) { return '<path d="M' + (x1 - 8) + ' ' + y + 'L' + ((x1 + x2) / 2) + ' ' + pico + 'L' + (x2 + 8) + ' ' + y + 'z" fill="url(#techo)"/><path d="M' + ((x1 + x2) / 2) + ' ' + pico + 'v-22" stroke="#ff2d7a" stroke-width="3"/><circle cx="' + ((x1 + x2) / 2) + '" cy="' + (pico - 26) + '" r="5" fill="#3ff0c8"/>'; };
    return '<svg class="castillo" viewBox="0 -40 600 560" style="left:' + k.x + 'px;width:' + k.w + 'px" aria-hidden="true">' +
      '<defs><linearGradient id="techo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2d7a"/><stop offset="1" stop-color="#8f0b3f"/></linearGradient></defs>' +
      '<g fill="#16040f" stroke="rgba(255,45,122,.55)" stroke-width="2">' +
      '<rect x="40" y="290" width="62" height="230"/><rect x="498" y="300" width="62" height="220"/>' +
      '<rect x="110" y="160" width="84" height="360"/><rect x="406" y="130" width="94" height="390"/>' +
      '<rect x="194" y="220" width="212" height="300"/></g>' +
      // almenas del cuerpo central
      '<path d="M194 220v-18h24v18h22v-18h24v18h22v-18h24v18h22v-18h24v18h22v-18h28v18" fill="#16040f" stroke="rgba(255,45,122,.55)" stroke-width="2"/>' +
      techo(40, 290, 102, 200) + techo(498, 300, 560, 214) + techo(110, 160, 194, 40) + techo(406, 130, 500, -10) + techo(246, 202, 354, 90) +
      v(132, 210, 18, 34, '#ffd3e4') + v(158, 260, 18, 34, '#3ff0c8') + v(132, 330, 18, 34, '#ff2d7a') + v(438, 180, 20, 36, '#3ff0c8') + v(468, 250, 20, 36, '#ffd3e4') +
      v(438, 330, 20, 36, '#ff2d7a') + v(226, 262, 22, 40, '#ffd3e4') + v(352, 262, 22, 40, '#3ff0c8') + v(289, 250, 22, 40, '#ff2d7a') + v(62, 340, 16, 28, '#ffd3e4') + v(520, 350, 16, 28, '#3ff0c8') +
      '<path class="puerta" d="M262 520V440a38 38 0 0 1 76 0V520z" fill="#ff2d7a"/><path d="M300 404V520" stroke="#16040f" stroke-width="4"/>' +
      '</svg>';
  }
  function estrellas(stage, n) {
    var r = semilla(3), h = '';
    for (var i = 0; i < n; i++) {
      var p = r() < .55, s = p ? 3 + Math.round(r() * 3) : 10 + Math.round(r() * 14);
      h += '<i class="estrella' + (p ? ' p' : '') + '" style="--s:' + s + 'px;--d:' + (2.5 + r() * 4).toFixed(1) + 's;--del:-' + (r() * 5).toFixed(1) + 's;left:' + Math.round(r() * 1900) + 'px;top:' + Math.round(r() * 560) + 'px"></i>';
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
    // fondo: lo que haya en .fondo (la luna) queda entre las estrellas y las montañas
    if (o.cielo && fondo) {
      fondo.insertAdjacentHTML('afterbegin', '<div class="rombos"></div>' + estrellas(stage, 70));
      fondo.insertAdjacentHTML('beforeend', paisaje(stage, o));
    }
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
