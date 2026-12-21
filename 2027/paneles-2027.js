// Shark Studio · Paneles de Twitch 2027 («Superficie»)
// Cada panel: pegatina con la rejilla del arrecife, una etiqueta HUD arriba, el título grande y la
// superficie del agua abajo con la aleta nadando (la base siempre bajo la ola; en cada panel en otro
// sitio, para que de uno a otro parezca que nada). PNG transparente de 640 × 228 (en Twitch se ve a 320).
// Se descargan uno a uno o todos en un .zip. Lo que escribes se guarda en este navegador.
import { hacerZip } from './zip.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// el espacio abierto (2027/espacio.js): en el de Namy, los paneles de Vampiland
const NAMY = window.KYO_ESPACIO === 'namy';
const CLAVE = (window.kyoClave || ((k) => k))('kyo_paneles_2027');
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };

const C = { abisal: '#0A1030', perla: '#F5F3FB', aleta: '#3A7BD5', indigo: '#2B2F7A', bioluz: '#6FE3F0', coral: '#FF6F61' };
export const W = 640, H = 228;
const DEF = NAMY ? [
  { titulo: 'Sobre mí', etiqueta: 'LA REINA' }, { titulo: 'Horario', etiqueta: 'DIRECTOS' }, { titulo: 'Reglas', etiqueta: 'LA CORTE' },
  { titulo: 'Redes', etiqueta: 'SÍGUEME' }, { titulo: 'Apoyo', etiqueta: 'GRACIAS', clave: true },
] : [
  { titulo: 'Sobre mí', etiqueta: 'SOBRE MÍ' }, { titulo: 'Horario', etiqueta: 'DIRECTOS' }, { titulo: 'Reglas', etiqueta: 'EL CHAT' },
  { titulo: 'Merch', etiqueta: 'TIENDA' }, { titulo: 'Código KYOSUMI', etiqueta: 'FORTNITE', clave: true }, { titulo: 'Redes', etiqueta: 'SÍGUEME' },
];

// Las fuentes de la marca, cargadas una vez (si fallan, se dibuja igual con las del sistema)
const FUENTES = NAMY ? [['Grenze Gotisch', './espacios/namy/fuentes/grenze-gotisch-latin-700-normal.woff2', '700'], ['Nunito', './espacios/namy/fuentes/nunito-latin-800-normal.woff2', '800']] : [['Cherry Bomb One', '../fonts/cherry-bomb-one-latin-400-normal.woff2', '400'], ['Chakra Petch', '../fonts/chakra-petch-latin-700-normal.woff2', '700']];
let fuentes = null;
const fuentesListas = () => (fuentes = fuentes || Promise.all(FUENTES.map(([n, u, w]) =>
  new FontFace(n, 'url(' + new URL(u, import.meta.url).href + ')', { weight: w }).load().then((f) => document.fonts.add(f)).catch(() => {}))));

// ---------- dibujo ----------
function forma(ctx, x, y, w, h, rArriba, rAbajo) {
  ctx.beginPath();
  ctx.moveTo(x + rArriba, y); ctx.lineTo(x + w - rArriba, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rArriba);
  ctx.lineTo(x + w, y + h - rAbajo); ctx.quadraticCurveTo(x + w, y + h, x + w - rAbajo, y + h);
  ctx.lineTo(x + rAbajo, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rAbajo);
  ctx.lineTo(x, y + rArriba); ctx.quadraticCurveTo(x, y, x + rArriba, y); ctx.closePath();
}
// La aleta del isotipo, mirando a la izquierda (nada hacia la izquierda): ancho 52
function aleta(ctx, x, yBase) {
  const s = 52 / 40;
  const p = () => { ctx.beginPath(); ctx.moveTo(x + 2 * s, yBase); ctx.bezierCurveTo(x + 6 * s, yBase - 17 * s, x + 16 * s, yBase - 29 * s, x + 36 * s, yBase - 32 * s);
    ctx.bezierCurveTo(x + 30 * s, yBase - 23 * s, x + 29 * s, yBase - 12 * s, x + 33 * s, yBase); ctx.closePath(); };
  ctx.lineJoin = 'round';
  p(); ctx.fillStyle = C.indigo; ctx.fill(); ctx.lineWidth = 6.5; ctx.strokeStyle = C.abisal; ctx.stroke();
  p(); ctx.fillStyle = C.aleta; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.perla; ctx.stroke();
}
const ola = (x0, xb, yb) => yb + Math.sin(((xb - x0) / 80) * Math.PI * 2) * 6;

// ---------- Vampiland (espacio de Namy) ----------
// Marco gótico (arco arriba, borde magenta oscuro con brillo), retícula de rombos, guirnalda de perlas,
// la estrellita sobre el arco, un murciélago que en cada panel vuela en otro sitio y el encaje abajo.
function murcielago(ctx, cx, cy, t, ala) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(t, t);
  const alas = () => { ctx.beginPath(); ctx.moveTo(-6, -2); ctx.bezierCurveTo(-14, -14 * ala, -30, -12 * ala, -38, -4); ctx.quadraticCurveTo(-33, -1, -32, 5); ctx.quadraticCurveTo(-26, 1, -21, 5); ctx.quadraticCurveTo(-15, 1, -8, 6);
    ctx.lineTo(8, 6); ctx.quadraticCurveTo(15, 1, 21, 5); ctx.quadraticCurveTo(26, 1, 32, 5); ctx.quadraticCurveTo(33, -1, 38, -4); ctx.bezierCurveTo(30, -12 * ala, 14, -14 * ala, 6, -2); ctx.closePath(); };
  ctx.lineJoin = 'round'; alas(); ctx.fillStyle = '#3a0c28'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ff2d7a'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 2, 9, 10, 0, 0, Math.PI * 2); ctx.fillStyle = '#2a0a1d'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(-6, -13); ctx.lineTo(-2, -7); ctx.moveTo(7, -5); ctx.lineTo(6, -13); ctx.lineTo(2, -7); ctx.fillStyle = '#2a0a1d'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff2f7'; ctx.beginPath(); ctx.arc(-3.4, 0, 2.2, 0, Math.PI * 2); ctx.arc(3.4, 0, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,45,122,.6)'; ctx.beginPath(); ctx.ellipse(-6, 5, 2.4, 1.4, 0, 0, Math.PI * 2); ctx.ellipse(6, 5, 2.4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function dibujarPanelNamy(ctx, p, n) {
  const x = 16, y = 16, w = W - 32, h = 190, rA = 86, rB = 24;
  ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.lineJoin = 'round';
  // sombra oscura alrededor y brillo magenta
  forma(ctx, x, y, w, h, rA, rB); ctx.shadowColor = 'rgba(255,45,122,.35)'; ctx.shadowBlur = 18; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(22,4,15,.95)'; ctx.stroke(); ctx.shadowBlur = 0;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4a0f31'); g.addColorStop(1, '#2a0a1d'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); forma(ctx, x, y, w, h, rA, rB); ctx.clip();
  // luz magenta y retícula de rombos
  const luz = ctx.createRadialGradient(x + w * .85, y, 0, x + w * .85, y, w * .6); luz.addColorStop(0, 'rgba(255,45,122,.22)'); luz.addColorStop(1, 'rgba(255,45,122,0)'); ctx.fillStyle = luz; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,45,122,.07)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = -h; i < w + h; i += 26) { ctx.moveTo(x + i, y); ctx.lineTo(x + i + h, y + h); ctx.moveTo(x + i + h, y); ctx.lineTo(x + i, y + h); } ctx.stroke();
  // guirnalda de perlas colgando de lado a lado
  ctx.fillStyle = 'rgba(255,242,247,.85)';
  for (let i = 0; i <= 34; i++) { const t = i / 34, px = x + 40 + t * (w - 80), py = y + 16 + Math.sin(t * Math.PI) * 22; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill(); }
  // el encaje de abajo
  const ye = y + h - 14; ctx.strokeStyle = '#ff2d7a'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let xx = x - 10; xx < x + w + 30; xx += 30) { ctx.moveTo(xx, ye); ctx.arc(xx + 15, ye, 15, Math.PI, 0); } ctx.stroke();
  ctx.fillStyle = '#fff2f7'; for (let xx = x - 10; xx < x + w + 30; xx += 30) { ctx.beginPath(); ctx.arc(xx, ye + 3, 2.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // borde magenta oscuro
  forma(ctx, x, y, w, h, rA, rB); ctx.lineWidth = 3; ctx.strokeStyle = '#d8125f'; ctx.stroke();
  // la estrellita sobre el arco
  ctx.save(); ctx.translate(W / 2, y); ctx.fillStyle = '#ff2d7a'; ctx.shadowColor = '#ff2d7a'; ctx.shadowBlur = 10; const t = 13;
  ctx.beginPath(); ctx.moveTo(0, -t); ctx.quadraticCurveTo(t * .14, -t * .14, t, 0); ctx.quadraticCurveTo(t * .14, t * .14, 0, t); ctx.quadraticCurveTo(-t * .14, t * .14, -t, 0); ctx.quadraticCurveTo(-t * .14, -t * .14, 0, -t); ctx.fill(); ctx.restore();
  // el murciélago: en cada panel vuela en otro sitio (a un lado u otro del título)
  const lado = n % 2 ? 1 : -1, mx = W / 2 + lado * (w / 2 - 70 - (n * 23) % 40), my = y + 62 + (n * 17) % 26;
  murcielago(ctx, mx, my, 1.2, n % 3 === 1 ? .6 : 1);
  // etiqueta
  const et = String(p.etiqueta || '').toUpperCase().trim();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (et) {
    ctx.font = '800 17px Nunito, sans-serif'; if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.fillStyle = '#ffd3e4'; ctx.fillText(et, W / 2 + 2, y + 52);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }
  // título en su gótica, con sombra vino y brillo magenta; se encoge si no cabe
  const tt = String(p.titulo || '').trim();
  if (tt) {
    let fs = 66; ctx.font = '700 ' + fs + 'px "Grenze Gotisch", serif';
    const max = w - 190, tw = ctx.measureText(tt).width; if (tw > max) { fs = Math.max(28, fs * max / tw); ctx.font = '700 ' + fs + 'px "Grenze Gotisch", serif'; }
    const ty = y + (et ? 110 : 96);
    ctx.fillStyle = '#2a0618'; ctx.fillText(tt, W / 2, ty + 4);
    ctx.shadowColor = 'rgba(255,45,122,.75)'; ctx.shadowBlur = 18; ctx.fillStyle = p.clave ? '#ff2d7a' : '#fff2f7'; ctx.fillText(tt, W / 2, ty);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

export function dibujarPanel(ctx, p, n = 0) {
  if (NAMY) return dibujarPanelNamy(ctx, p, n);
  const x = 14, y = 14, w = W - 28, h = 186, rA = 48, rB = 36;
  ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.lineJoin = 'round';
  // pegatina: sombra sólida, contorno abisal, borde perla y relleno
  ctx.save(); ctx.translate(0, 14); forma(ctx, x, y, w, h, rA, rB); ctx.fillStyle = C.abisal; ctx.fill(); ctx.lineWidth = 28; ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.restore();
  forma(ctx, x, y, w, h, rA, rB); ctx.lineWidth = 28; ctx.strokeStyle = C.abisal; ctx.stroke();
  ctx.lineWidth = 16; ctx.strokeStyle = C.perla; ctx.stroke();
  const fondo = ctx.createLinearGradient(0, y, 0, y + h); fondo.addColorStop(0, '#16246a'); fondo.addColorStop(.6, '#0d1748'); fondo.addColorStop(1, C.abisal);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.save(); forma(ctx, x, y, w, h, rA, rB); ctx.clip();
  // rejilla del arrecife
  ctx.strokeStyle = 'rgba(111,227,240,.08)'; ctx.lineWidth = 2;
  for (let gx = x; gx < x + w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let gy = y; gy < y + h; gy += 32) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  // la aleta va antes que el agua: su base queda escondida bajo la ola
  const yb = y + h - 50, fx = x + 60 + ((n * 92) % (w - 160));
  aleta(ctx, fx, ola(x, fx + 24, yb) + 14);
  // superficie del agua
  const agua = () => { ctx.beginPath(); ctx.moveTo(x - 4, ola(x, x - 4, yb)); for (let xx = x; xx <= x + w + 4; xx += 4) ctx.lineTo(xx, ola(x, xx, yb)); };
  agua(); ctx.lineTo(x + w + 4, y + h + 4); ctx.lineTo(x - 4, y + h + 4); ctx.closePath();
  const azul = ctx.createLinearGradient(0, yb - 8, 0, y + h); azul.addColorStop(0, C.bioluz); azul.addColorStop(1, C.aleta);
  ctx.fillStyle = azul; ctx.fill();
  agua(); ctx.lineWidth = 10; ctx.strokeStyle = C.abisal; ctx.stroke();
  agua(); ctx.lineWidth = 5; ctx.strokeStyle = C.perla; ctx.stroke();
  ctx.restore();
  // etiqueta HUD
  const et = String(p.etiqueta || '').toUpperCase().trim();
  if (et) {
    ctx.font = '700 17px "Chakra Petch", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3.4px';
    ctx.fillStyle = C.bioluz; ctx.fillText(et, W / 2, y + 26);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }
  // título: Cherry Bomb con contorno abisal y sombra sólida; se encoge si no cabe
  const t = String(p.titulo || '').trim();
  if (t) {
    let fs = 60; ctx.font = '400 ' + fs + 'px "Cherry Bomb One", sans-serif';
    const max = w - 70, tw = ctx.measureText(t).width; if (tw > max) { fs = Math.max(26, fs * max / tw); ctx.font = '400 ' + fs + 'px "Cherry Bomb One", sans-serif'; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ty = y + (et ? 80 : 70), grosor = 12 * fs / 60;
    ctx.lineWidth = grosor; ctx.strokeStyle = C.abisal; ctx.fillStyle = C.abisal;
    ctx.strokeText(t, W / 2, ty + 8 * fs / 60); ctx.fillText(t, W / 2, ty + 8 * fs / 60);
    ctx.strokeText(t, W / 2, ty);
    ctx.fillStyle = p.clave ? C.coral : C.perla; ctx.fillText(t, W / 2, ty);
  }
  ctx.restore();
}

// ---------- ZIP sin compresión ----------
const bajar = (blob, nombre) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'panel';
const png = (p, n) => new Promise((res) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; dibujarPanel(cv.getContext('2d'), p, n); cv.toBlob(res, 'image/png'); });

// ---------- interfaz ----------
let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#panelesApp');
  let lista = (leer() || DEF).map((p) => Object.assign({ titulo: '', etiqueta: '', clave: false }, p));
  const pintar = () => {
    app.innerHTML =
      '<p class="nota">En Twitch: Acerca de → «Editar paneles» → «+» → «Añadir un panel de texto o imagen» y sube la imagen. Se ven a 320 px de ancho; estos PNG van al doble para que se vean nítidos.</p>' +
      '<div class="pan27-lista">' + lista.map((p, i) =>
        '<div class="pan27" data-i="' + i + '"><canvas width="' + W + '" height="' + H + '" role="img" aria-label="Panel: ' + esc(p.titulo) + '"></canvas>' +
        '<div class="pan27-ctl">' +
        '<label class="f"><span>Título</span><input type="text" data-k="titulo" maxlength="24" value="' + esc(p.titulo) + '"></label>' +
        '<label class="f"><span>Etiqueta de arriba</span><input type="text" data-k="etiqueta" maxlength="18" value="' + esc(p.etiqueta) + '" placeholder="Opcional"></label>' +
        '<label class="pan27-clave"><input type="checkbox" data-k="clave"' + (p.clave ? ' checked' : '') + '> Destacado (título en ' + (NAMY ? 'magenta' : 'coral') + ')</label>' +
        '<div class="acciones"><button class="btn" type="button" data-png>⬇ PNG</button><button class="btn" type="button" data-sube title="Subir" aria-label="Subir panel">↑</button><button class="btn" type="button" data-quita title="Quitar" aria-label="Quitar panel">✕</button></div>' +
        '</div></div>').join('') + '</div>' +
      '<div class="acciones"><button class="btn" type="button" data-nuevo>＋ Añadir panel</button><button class="btn pri" type="button" data-zip>⬇ Descargar todos (.zip)</button><button class="btn" type="button" data-def>↺ Volver a los de ejemplo</button></div>';
    dibujarTodos();
  };
  const dibujarTodos = () => { $$('.pan27', app).forEach((f) => { const i = +f.dataset.i; dibujarPanel($('canvas', f).getContext('2d'), lista[i], i); }); guardar(lista); };
  app.addEventListener('input', (e) => {
    const el = e.target, f = el.closest('.pan27'); if (!f || !el.dataset.k) return;
    const i = +f.dataset.i; lista[i][el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    dibujarPanel($('canvas', f).getContext('2d'), lista[i], i); guardar(lista);
  });
  app.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const f = b.closest('.pan27'), i = f ? +f.dataset.i : -1;
    if (b.matches('[data-png]')) bajar(await png(lista[i], i), 'panel-' + slug(lista[i].titulo) + '.png');
    else if (b.matches('[data-quita]')) { lista.splice(i, 1); pintar(); }
    else if (b.matches('[data-sube]') && i > 0) { [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; pintar(); }
    else if (b.matches('[data-nuevo]')) { if (lista.length >= 20) return; lista.push({ titulo: 'Nuevo panel', etiqueta: '', clave: false }); pintar(); }
    else if (b.matches('[data-def]')) { lista = DEF.map((p) => Object.assign({ clave: false }, p)); pintar(); }
    else if (b.matches('[data-zip]')) {
      b.disabled = true;
      const arch = [];
      for (let k = 0; k < lista.length; k++) arch.push({ nombre: String(k + 1).padStart(2, '0') + '-' + slug(lista[k].titulo) + '.png', datos: new Uint8Array(await (await png(lista[k], k)).arrayBuffer()) });
      bajar(hacerZip(arch), NAMY ? 'paneles-namy.zip' : 'paneles-kyosumi-2027.zip'); b.disabled = false;
    }
  });
  fuentesListas().then(pintar);
}
window.kyoPaneles27 = { abrir, dibujarPanel };
