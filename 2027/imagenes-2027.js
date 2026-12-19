// Shark Studio · Imágenes 2027
// Fondos de la temporada 2027 para diseñar (miniaturas, publicaciones, banners), sin textos ni personaje:
//   - Arrecife: el fondo de las escenas de OBS 2027 (agua profunda, rejilla, rayos, corales de píxel y burbujas).
//   - Mar de la intro: el agua de la intro y la outro 2027 (rayos de luz y corrientes discontinuas).
//   - Superficie: la línea del agua con borde pegatina, la aleta y los corales de píxel en el fondo.
// Se dibujan a cualquier tamaño y se descargan en JPG o PNG.
import { azar } from '../animaciones/base/utilidades.js';
import { FIN, pintar } from '../animaciones/generales/coral-2027.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CLAVE = 'kyo_imagenes_2027';
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };
const bajar = (blob, nombre) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };

const C = { abisal: '#0A1030', indigo: '#2B2F7A', aleta: '#3A7BD5', bioluz: '#6FE3F0', espuma: '#C9E6F2', perla: '#F5F3FB', coral: '#FF6F61', coralP: '#FFB4A8', menta: '#5EF2B8' };
export const FORMATOS = {
  horizontal: { w: 1920, h: 1080, n: '🖥️ 1920×1080' }, vertical: { w: 1080, h: 1920, n: '📱 1080×1920' },
  retrato: { w: 1080, h: 1350, n: '📷 Feed 4:5' }, cuadrado: { w: 1080, h: 1080, n: '⬛ 1080×1080' },
  twitch: { w: 1200, h: 480, n: '🟪 Banner Twitch 1200×480' }, youtube: { w: 2560, h: 1440, n: '▶️ Portada YouTube 2560×1440' }
};

// ---------- piezas ----------
function degradado(ctx, W, H, paradas) { const g = ctx.createLinearGradient(0, 0, 0, H); paradas.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function brillo(ctx, W, H, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// rejilla que se desvanece hacia abajo (hasta = fracción de la altura)
function rejilla(ctx, W, H, u, hasta = .75) {
  const paso = 48 * u, fin = H * hasta, g = ctx.createLinearGradient(0, 0, 0, fin);
  g.addColorStop(0, 'rgba(111,227,240,.06)'); g.addColorStop(1, 'rgba(111,227,240,0)');
  ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, u); ctx.beginPath();
  for (let x = 0; x <= W; x += paso) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, fin); }
  for (let y = 0; y <= fin; y += paso) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
  ctx.stroke(); ctx.restore();
}
// abanico de rayos de luz desde arriba (escenas)
function abanico(ctx, W, H, u) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(' + Math.round(6 * u) + 'px)';
  const cx = W / 2, cy = -H * .1, largo = H * 1.05;
  [[-.62, -.5, .07], [-.34, -.22, .05], [-.08, .04, .06], [.2, .3, .05], [.46, .58, .07]].forEach(([a, b, al]) => {
    const g = ctx.createLinearGradient(0, cy, 0, cy + largo); g.addColorStop(0, 'rgba(201,230,242,' + al + ')'); g.addColorStop(1, 'rgba(201,230,242,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * largo * 1.4, cy + largo); ctx.lineTo(cx + Math.sin(b) * largo * 1.4, cy + largo); ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}
// rayos inclinados de la intro
function rayos(ctx, W, H) {
  ctx.save(); ctx.globalAlpha = .07; ctx.fillStyle = C.espuma;
  for (const [a, b] of [[.18, .25], [.36, .42], [.56, .6], [.72, .78]]) { ctx.beginPath(); ctx.moveTo(W * a, 0); ctx.lineTo(W * b, 0); ctx.lineTo(W * (b + .1), H); ctx.lineTo(W * (a + .04), H); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// corrientes discontinuas (bioluz y coral)
function corrientes(ctx, W, H, u) {
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([40 * u, 30 * u]); ctx.lineWidth = 5 * u;
  [[.3, 'rgba(111,227,240,.28)'], [.66, 'rgba(111,227,240,.3)'], [.74, 'rgba(255,111,97,.26)']].forEach(([y, col]) => {
    const yy = H * y; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-20, yy);
    ctx.bezierCurveTo(W * .3, yy - H * .05, W * .6, yy + H * .06, W + 20, yy - H * .01); ctx.stroke();
  });
  ctx.restore();
}
// corales de píxel que nacen del borde inferior
function corales(ctx, W, H, u, semilla) {
  const P = Math.max(6, Math.round(14 * u)), r = azar(7 + semilla * 13), cols = [C.coral, C.coralP, C.indigo, C.aleta, C.menta];
  ctx.fillStyle = C.abisal; for (let x = 0; x < W; x += P) { const h = P * (3 + Math.floor(r() * 3)); ctx.fillRect(x, H - h, P, h); }
  for (let x = P * 2; x < W; x += P * (5 + Math.floor(r() * 6))) {
    const col = cols[Math.floor(r() * cols.length)], len = 4 + Math.floor(r() * 8), x0 = x - x % P; ctx.fillStyle = col;
    for (let k = 0; k < len; k++) {
      ctx.fillRect(x0, H - P - k * P, P, P);
      if (r() < .28) { const d = r() < .5 ? -1 : 1, l = 2 + Math.floor(r() * 2); for (let j = 1; j <= l; j++) ctx.fillRect(x0 + d * j * P, H - P - k * P - j * P, P, P); }
    }
  }
}
function burbujas(ctx, W, H, u, semilla, n, yMin = 0) {
  const r = azar(3 + semilla * 17); ctx.save();
  for (let i = 0; i < n; i++) {
    const rad = (8 + r() * 20) * u, x = r() * W, y = yMin + rad + r() * (H - yMin - rad * 2);
    ctx.strokeStyle = 'rgba(201,230,242,.75)'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x - rad * .35, y - rad * .35, rad * .22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
const cuantas = (W, H, base) => Math.round(base * Math.sqrt(W * H / 2073600));

// ---------- los fondos ----------
const SI_NO = (k, label, emoji, def = 'si') => ({ k, label, opciones: [['si', emoji + ' Sí'], ['no', 'No']], def });
export const FONDOS27 = [
  { id: 'arrecife', nombre: 'Arrecife', desc: 'El fondo de tus escenas de OBS 2027: agua profunda, rejilla, rayos de luz y corales de píxel.',
    opciones: [SI_NO('corales', 'Corales', '🪸'), SI_NO('burbujas', 'Burbujas', '🫧')],
    dibujar(ctx, o, W, H, s) {
      const u = Math.min(W, H) / 1080;
      degradado(ctx, W, H, [[0, '#152264'], [.55, '#0d1748'], [1, C.abisal]]);
      brillo(ctx, W, H, W * .42, H * .3, 900 * u, '58,123,213', .35);
      brillo(ctx, W, H, W * .9, H, 700 * u, '255,111,97', .12);
      rejilla(ctx, W, H, u); abanico(ctx, W, H, u);
      if (o.burbujas !== 'no') burbujas(ctx, W, H, u, s, cuantas(W, H, 16), H * .45);
      if (o.corales !== 'no') corales(ctx, W, H, u, s);
    } },
  { id: 'mar', nombre: 'Mar de la intro', desc: 'El agua de la intro y la outro 2027: rayos de luz inclinados y corrientes. Ideal para poner texto encima.',
    opciones: [SI_NO('corrientes', 'Corrientes', '〰️'), SI_NO('burbujas', 'Burbujas', '🫧'), SI_NO('corales', 'Corales', '🪸', 'no')],
    dibujar(ctx, o, W, H, s) {
      const u = Math.min(W, H) / 1080;
      degradado(ctx, W, H, [[0, '#16246a'], [.55, '#0d1748'], [1, C.abisal]]);
      brillo(ctx, W, H, W * .88, -H * .1, Math.max(W, H) * .6, '255,111,97', .2);
      brillo(ctx, W, H, W * .5, H * .42, Math.max(W, H) * .5, '58,123,213', .35);
      rayos(ctx, W, H);
      if (o.corrientes !== 'no') corrientes(ctx, W, H, u);
      if (o.burbujas !== 'no') burbujas(ctx, W, H, u, s, cuantas(W, H, 18));
      if (o.corales === 'si') corales(ctx, W, H, u, s);
    } },
  { id: 'superficie', nombre: 'Superficie', desc: 'La línea del agua con borde pegatina, como en tus paneles: arriba el azul profundo y abajo el mar con corales de píxel.',
    opciones: [{ k: 'nivel', label: 'Altura del agua', opciones: [['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']], def: 'media' },
      SI_NO('aleta', 'Aleta', '🦈'), SI_NO('corales', 'Corales', '🪸')],
    dibujar(ctx, o, W, H, s) {
      const u = Math.min(W, H) / 1080, y0 = H * ({ alta: .32, media: .55, baja: .76 }[o.nivel] || .55), A = 12 * u, L = 260 * u;
      const ola = (x) => y0 + Math.sin(((x / L) + s * .37) * Math.PI * 2) * A;
      degradado(ctx, W, H, [[0, '#16246a'], [.6, '#0d1748'], [1, C.abisal]]);
      brillo(ctx, W, H, W * .5, y0 * .6, Math.max(W, H) * .5, '58,123,213', .3);
      rejilla(ctx, W, H, u, y0 / H);
      // la aleta va antes que el agua para que su base quede tapada por la ola
      if (o.aleta !== 'no') {
        // la base de la aleta (y = 331,6 en el dibujo del logo) se coloca por debajo del punto más hondo de la ola
        // en todo su ancho, y el agua se pinta encima: nunca se ve la base ni un corte recto
        const k = .55 * u, fx = W * (.62 + ((s * .17) % .25)), medio = 150 * k;
        let hondo = -Infinity; for (let x = fx - medio; x <= fx + medio; x += 2 * u) hondo = Math.max(hondo, ola(x));
        ctx.save(); ctx.translate(fx, hondo + 10 * u - 131.6 * k); ctx.rotate(.03); ctx.scale(k, k); ctx.translate(-492, -200);
        FIN.forEach((c) => pintar(ctx, c)); ctx.restore();
      }
      const p = new Path2D(); p.moveTo(-60 * u, H + 60 * u); p.lineTo(-60 * u, ola(-60 * u));
      for (let x = -60 * u; x <= W + 60 * u; x += 12 * u) p.lineTo(x, ola(x));
      p.lineTo(W + 60 * u, H + 60 * u); p.closePath();
      const g = ctx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, C.bioluz); g.addColorStop(1, C.aleta);
      ctx.fillStyle = g; ctx.fill(p);
      // reflejos suaves dentro del agua
      ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineCap = 'round'; ctx.lineWidth = 6 * u;
      const r = azar(5 + s * 11); for (let i = 0; i < cuantas(W, H, 9); i++) { const x = r() * W, y = y0 + 40 * u + r() * (H - y0) * .55, l = (40 + r() * 90) * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); }
      ctx.restore();
      if (o.corales !== 'no') corales(ctx, W, H, u, s);
      ctx.lineJoin = 'round'; ctx.lineWidth = 26 * u; ctx.strokeStyle = C.abisal; ctx.stroke(p); ctx.lineWidth = 12 * u; ctx.strokeStyle = C.perla; ctx.stroke(p);
    } }
];

// ---------- la sección ----------
const chips = (nombre, opciones, valor) => '<div class="chips">' + opciones.map(([v, l]) => '<label><input type="radio" name="' + nombre + '" value="' + v + '"' + (v === valor ? ' checked' : '') + '>' + l + '</label>').join('') + '</div>';
const blob = (cv, tipo) => new Promise((r) => cv.toBlob(r, tipo === 'png' ? 'image/png' : 'image/jpeg', .95));

let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#imagenesApp');
  const st = Object.assign({ fmt: 'horizontal', semilla: {}, op: {} }, leer() || {});
  if (!FORMATOS[st.fmt]) st.fmt = 'horizontal';
  FONDOS27.forEach((f) => { st.op[f.id] = Object.assign(Object.fromEntries(f.opciones.map((x) => [x.k, x.def])), st.op[f.id] || {}); if (!Number.isInteger(st.semilla[f.id])) st.semilla[f.id] = 0; });

  app.innerHTML =
    '<form class="img27-tam" onsubmit="return false"><span>Tamaño</span>' + chips('fmt', Object.entries(FORMATOS).map(([k, f]) => [k, f.n]), st.fmt) + '</form>' +
    '<div class="img27-lista">' + FONDOS27.map((f) =>
      '<form class="img27" data-gen="' + f.id + '" onsubmit="return false">' +
      '<div class="img27-mini"><canvas role="img" aria-label="Vista previa: ' + f.nombre + '"></canvas></div>' +
      '<div class="img27-txt"><b>' + f.nombre + '</b><span>' + f.desc + '</span></div>' +
      f.opciones.map((x) => '<div class="img27-op"><span>' + x.label + '</span>' + chips(x.k, x.opciones, st.op[f.id][x.k]) + '</div>').join('') +
      '<div class="acciones"><button class="btn" type="button" data-dado title="Otra versión" aria-label="Otra versión">🎲</button><button class="btn pri" type="button" data-jpg>⬇ JPG</button><button class="btn" type="button" data-png>⬇ PNG</button></div></form>').join('') +
    '</div>';

  const dibujar = (f, cv, Wr, Hr) => {
    const F = FORMATOS[st.fmt]; cv.width = Wr; cv.height = Hr;
    const ctx = cv.getContext('2d'); ctx.save(); ctx.scale(Wr / F.w, Hr / F.h); f.dibujar(ctx, st.op[f.id], F.w, F.h, st.semilla[f.id]); ctx.restore();
  };
  const previas = () => {
    const F = FORMATOS[st.fmt], k = Math.min(560 / F.w, 380 / F.h);
    FONDOS27.forEach((f) => { const c = $('[data-gen="' + f.id + '"]', app); c.classList.toggle('alto', F.h > F.w); dibujar(f, $('canvas', c), Math.round(F.w * k), Math.round(F.h * k)); });
    guardar(st);
  };
  previas();

  app.addEventListener('input', (e) => {
    const el = e.target; if (!el.name) return;
    const g = el.closest('[data-gen]');
    if (g) st.op[g.dataset.gen][el.name] = el.value; else st[el.name] = el.value;
    previas();
  });
  app.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const g = b.closest('[data-gen]'); if (!g) return;
    const f = FONDOS27.find((x) => x.id === g.dataset.gen);
    if (b.matches('[data-dado]')) { st.semilla[f.id] = (st.semilla[f.id] + 1) % 1000; return previas(); }
    const tipo = b.matches('[data-png]') ? 'png' : b.matches('[data-jpg]') ? 'jpg' : null; if (!tipo) return;
    b.disabled = true;
    try { const F = FORMATOS[st.fmt], cv = document.createElement('canvas'); dibujar(f, cv, F.w, F.h); bajar(await blob(cv, tipo), 'fondo-2027-' + f.id + '-' + st.fmt + '.' + tipo); }
    catch (er) { console.error(er); }
    b.disabled = false;
  });
}
window.kyoImagenes27 = { abrir, FONDOS27, FORMATOS };
