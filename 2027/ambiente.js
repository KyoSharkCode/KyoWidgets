// Shark Studio 2027 · capas de fondo del panel (decorativas, no hacen nada más):
// rejilla HUD, rayos de luz, dos corrientes, burbujas que suben y los corales de píxel
// creciendo desde el borde de abajo. Se pausan cuando la pestaña no se ve.
(function () {
  const caja = document.getElementById('ambiente');
  // el fondo de arrecife es de Kyo: en otro espacio (Namy) no se dibuja
  if (!caja || (window.KYO_ESPACIO && window.KYO_ESPACIO !== 'kyo')) return;
  function semilla(s) { return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  let burbujas = '';
  const r = semilla(11);
  for (let i = 0; i < 14; i++) {
    const t = 8 + Math.round(r() * 16);
    burbujas += '<i class="burbuja" style="left:' + (4 + r() * 92).toFixed(1) + '%;width:' + t + 'px;height:' + t + 'px;animation-duration:' + (14 + r() * 14).toFixed(1) + 's;animation-delay:-' + (r() * 24).toFixed(1) + 's"></i>';
  }
  caja.innerHTML = '<div class="rejilla"></div><div class="rayos"></div>' +
    '<svg class="corriente" viewBox="0 0 1600 900" preserveAspectRatio="none"><g fill="none" stroke-linecap="round">' +
    '<path class="flujo" d="M-40 190 C 300 140, 600 250, 900 180 S 1400 130, 1660 200" stroke="rgba(111,227,240,.22)" stroke-width="5"/>' +
    '<path class="flujo al-reves" d="M-40 540 C 330 500, 620 600, 960 530 S 1420 480, 1660 560" stroke="rgba(111,227,240,.16)" stroke-width="5"/>' +
    '<path class="flujo" style="animation-duration:6s" d="M-40 570 C 330 530, 620 630, 960 560 S 1420 510, 1660 590" stroke="rgba(255,111,97,.18)" stroke-width="3"/>' +
    '</g></svg>' + burbujas + '<canvas class="arrecife"></canvas>';

  // corales de píxel: crecen desde el borde de abajo (índigo, abisal y aleta, alguno coral pastel, puntas bioluz)
  const cv = caja.querySelector('canvas.arrecife');
  function corales() {
    const W = window.innerWidth, H = 160, P = 10, rr = semilla(7);
    cv.width = W; cv.height = H; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const c = cv.getContext('2d'), cols = ['#2B2F7A', '#3A7BD5', '#1b2466', '#FFB4A8'];
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#0A1030';
    for (let x = 0; x < W; x += P) { const h = P * (1 + Math.floor(rr() * 2)); c.fillRect(x, H - h, P, h); }
    for (let x = 30; x < W; x += 70 + Math.floor(rr() * 90)) {
      const col = cols[Math.floor(rr() * cols.length)], largo = 3 + Math.floor(rr() * 6), x0 = x - x % P;
      let punta = [x0, H - P];
      c.fillStyle = col;
      for (let i = 0; i < largo; i++) {
        const y = H - P - i * P; c.fillRect(x0, y, P, P); punta = [x0, y - P];
        if (i > 0 && rr() < .45) { const d = rr() < .5 ? -1 : 1, l = 1 + Math.floor(rr() * 3); for (let j = 1; j <= l; j++) c.fillRect(x0 + d * j * P, y - j * P, P, P); }
      }
      c.fillStyle = col === '#FFB4A8' ? '#F5F3FB' : '#6FE3F0'; c.fillRect(punta[0], punta[1], P, P);
    }
  }
  corales();
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(corales, 200); });
  document.addEventListener('visibilitychange', () => caja.style.display = document.hidden ? 'none' : '');
})();
