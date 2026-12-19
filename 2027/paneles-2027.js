// Shark Studio · Paneles de Twitch 2027 («Superficie»)
// Cada panel: pegatina con la rejilla del arrecife, una etiqueta HUD arriba, el título grande y la
// superficie del agua abajo con la aleta nadando (la base siempre bajo la ola; en cada panel en otro
// sitio, para que de uno a otro parezca que nada). PNG transparente de 640 × 228 (en Twitch se ve a 320).
// Se descargan uno a uno o todos en un .zip. Lo que escribes se guarda en este navegador.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'kyo_paneles_2027';
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };

const C = { abisal: '#0A1030', perla: '#F5F3FB', aleta: '#3A7BD5', indigo: '#2B2F7A', bioluz: '#6FE3F0', coral: '#FF6F61' };
export const W = 640, H = 228;
const DEF = [
  { titulo: 'Sobre mí', etiqueta: 'SOBRE MÍ' }, { titulo: 'Horario', etiqueta: 'DIRECTOS' }, { titulo: 'Reglas', etiqueta: 'EL CHAT' },
  { titulo: 'Merch', etiqueta: 'TIENDA' }, { titulo: 'Código KYOSUMI', etiqueta: 'FORTNITE', clave: true }, { titulo: 'Redes', etiqueta: 'SÍGUEME' },
];

// Las fuentes de la marca, cargadas una vez (si fallan, se dibuja igual con las del sistema)
const FUENTES = [['Cherry Bomb One', '../fonts/cherry-bomb-one-latin-400-normal.woff2', '400'], ['Chakra Petch', '../fonts/chakra-petch-latin-700-normal.woff2', '700']];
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

export function dibujarPanel(ctx, p, n = 0) {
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
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (d) => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function hacerZip(archivos) {
  const hoy = new Date(), fecha = ((hoy.getFullYear() - 1980) << 9) | ((hoy.getMonth() + 1) << 5) | hoy.getDate();
  const enc = new TextEncoder(), partes = [], central = []; let off = 0;
  for (const { nombre, datos } of archivos) {
    const nb = enc.encode(nombre), c = crc32(datos), lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(12, fecha, true);
    lh.setUint32(14, c, true); lh.setUint32(18, datos.length, true); lh.setUint32(22, datos.length, true); lh.setUint16(26, nb.length, true);
    partes.push(new Uint8Array(lh.buffer), nb, datos);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(14, fecha, true);
    ch.setUint32(16, c, true); ch.setUint32(20, datos.length, true); ch.setUint32(24, datos.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), nb);
    off += 30 + nb.length + datos.length;
  }
  const tamC = central.reduce((a, b) => a + b.length, 0), fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tamC, true); fin.setUint32(16, off, true);
  return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], { type: 'application/zip' });
}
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
        '<label class="pan27-clave"><input type="checkbox" data-k="clave"' + (p.clave ? ' checked' : '') + '> Destacado (título en coral)</label>' +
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
      bajar(hacerZip(arch), 'paneles-kyosumi-2027.zip'); b.disabled = false;
    }
  });
  fuentesListas().then(pintar);
}
window.kyoPaneles27 = { abrir, dibujarPanel };
