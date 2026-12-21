// Shark Studio · horario semanal (dibujo)
// Dibuja la imagen del horario de la semana con el estilo 2027 en tres formatos:
//   horizontal 1920×1080 (X, Discord, YouTube), historia 1080×1920 (deja libres las zonas que tapa la app)
//   y panel de Twitch 640 de ancho (mismo estilo que los paneles).
// La hora se escribe en hora de Colombia y se calcula sola la de España y México para ese día
// (en el espacio de Namy, que vive en España: hora de España, y debajo Venezuela y México)
// (con el cambio de hora de España incluido), con «+1» si allí ya es el día siguiente.
import { hacerZip } from './zip.js';

export const FORMATOS = {
  horizontal: { w: 1920, h: 1080, n: '🖥️ Horizontal 16:9' },
  historia: { w: 1080, h: 1920, n: '📱 Historia 9:16' },
  panel: { w: 640, h: 900, n: '🟪 Panel de Twitch' }
};
// El espacio abierto en Shark Studio (2027/espacio.js). En el de Namy, el horario va con Vampiland: sus colores
// (los nombres de las claves son los de Kyo para no tocar el dibujo), su letra gótica, marcos góticos, su logo y su canal.
const NAMY = typeof window !== 'undefined' && window.KYO_ESPACIO === 'namy';
const C = NAMY
  ? { abisal: '#16040f', abisal2: '#2a0a1d', indigo: '#3a0c28', aleta: '#d8125f', bioluz: '#ff2d7a', espuma: '#ffd3e4', perla: '#fff2f7', coral: '#ff2d7a', coralP: '#ffd3e4', menta: '#3ff0c8', oro: '#3ff0c8', sobre: '#2a0618',
    }
  : { abisal: '#0A1030', abisal2: '#111a47', indigo: '#2B2F7A', aleta: '#3A7BD5', bioluz: '#6FE3F0', espuma: '#C9E6F2', perla: '#F5F3FB', coral: '#FF6F61', coralP: '#FFB4A8', menta: '#5EF2B8', oro: '#F4C542', sobre: '#0A1030',
    };
const CANAL = NAMY ? 'twitch.tv/namy_38' : 'twitch.tv/kyosumivt';
// los tonos transparentes de Kyo, con los de Namy (con la misma transparencia)
const TONOS = { '17,26,71': '42,10,29', '201,230,242': '255,211,228', '245,243,251': '255,242,247', '111,227,240': '255,45,122' };
const tono = (c) => !NAMY ? c : c.replace(/rgba\((\d+,\d+,\d+),/, (m, t) => 'rgba(' + (TONOS[t] || t) + ',');
const DESCANSO = NAMY ? 'Descanso 🌙' : 'Descanso 🫧';
// Las letras de Kyo pasan a las de Namy: Cherry Bomb → Grenze Gotisch; Fredoka, Chakra Petch y M PLUS → Nunito
const fnt = (f) => !NAMY ? f : f.replace(/^400 (\d+px) "Cherry Bomb One"/, '700 $1 "Grenze Gotisch"')
  .replace(/^(\d+) (\d+px) "Chakra Petch"/, '800 $2 Nunito').replace(/^(\d+) (\d+px) "M PLUS Rounded 1c"/, '700 $2 Nunito')
  .replace(/^(\d+) (\d+px) Fredoka/, (m, w, t) => (Number(w) >= 700 ? '800 ' : '700 ') + t + ' Nunito');
// Categorías: los mismos colores que las miniaturas 2027
export const CATS = NAMY ? {
  lol: { n: 'LoL', col: '#d8125f', txt: '#fff2f7' },
  gacha: { n: 'Gacha', col: '#3ff0c8', txt: '#2a0618' },
  historia: { n: 'Historia', col: '#ff2d7a', txt: '#2a0618' },
  multi: { n: 'Multijugador', col: '#ffd3e4', txt: '#2a0618' },
  varios: { n: 'Varios', col: '#fff2f7', txt: '#2a0618' }
} : {
  lol: { n: 'LoL', col: C.aleta, txt: C.perla },
  gacha: { n: 'Gacha', col: C.oro, txt: C.abisal },
  historia: { n: 'Historia', col: C.coral, txt: C.abisal },
  multi: { n: 'Multijugador', col: C.bioluz, txt: C.abisal },
  varios: { n: 'Varios', col: C.perla, txt: C.abisal }
};
// Ilustraciones de serie (también se puede subir una propia desde el editor). cortada: la render 3D termina en recto
// por arriba; si ese borde queda a la vista, se funde con el fondo.
export const PERSONAJES = NAMY ? {} : {
  piruleta: { n: 'Dibujo · piruleta', src: 'marca/personaje/kyo-piruleta.webp' },
  chibi: { n: 'Chibi palomitas', src: 'marca/personaje/kyo-chibi-palomitas.webp' },
  banner: { n: '3D · para banner', src: 'marca/personaje/kyo-3d-banner.webp', cortada: true },
  guino: { n: '3D · guiño', src: 'marca/personaje/kyo-3d-guino.webp', cortada: true },
  sonrisa: { n: '3D · sonrisa', src: 'marca/personaje/kyo-3d-sonrisa.webp', cortada: true }
};
export const ZONAS = NAMY ? [['Europe/Madrid', 'ESP'], ['America/Caracas', 'VEN'], ['America/Mexico_City', 'MÉX']]
  : [['America/Bogota', 'COL'], ['Europe/Madrid', 'ESP'], ['America/Mexico_City', 'MÉX']];
const ZP = ZONAS[0][1]; // la zona principal (COL o ESP)
// las frases que nombran las zonas
const Z_TXT = NAMY ? { cab: 'Hora de España · debajo, Venezuela y México', pie: 'Hora de España · VEN = Venezuela · MÉX = México', nota: 'La hora es la de España: la de Venezuela y México se calculan solas para ese día (con el cambio de hora de España incluido).' }
  : { cab: 'Hora de Colombia · debajo, España y México', pie: 'Hora de Colombia · ESP = España · MÉX = México', nota: 'La hora es la de Colombia: la de España y México se calculan solas para ese día.' };
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const DIAS_C = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const EJEMPLO = {
  inicio: '2027-01-11',
  dias: [
    { on: true, hora: '20:00', cat: 'lol', titulo: 'League of Legends', nota: '' },
    { on: false },
    { on: true, hora: '20:00', cat: 'gacha', titulo: 'Zenless Zone Zero', nota: 'Tiradas nuevas' },
    { on: true, hora: '20:00', cat: 'multi', titulo: 'Fortnite', nota: NAMY ? 'con Kyo' : 'con Namy' },
    { on: true, hora: '21:00', cat: 'historia', titulo: 'GTA 6', nota: '' },
    { on: true, hora: '18:00', cat: 'varios', titulo: 'Charla y juegos', nota: 'Especial' },
    { on: false }
  ]
};

// ---------- fechas y horas ----------
const fechaDe = (inicio, i) => { const [y, m, d] = String(inicio).split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + i)); };
export function rangoSemana(inicio) {
  const a = fechaDe(inicio, 0), b = fechaDe(inicio, 6);
  return a.getUTCMonth() === b.getUTCMonth() ? 'Del ' + a.getUTCDate() + ' al ' + b.getUTCDate() + ' de ' + MESES[b.getUTCMonth()]
    : 'Del ' + a.getUTCDate() + ' de ' + MESES[a.getUTCMonth()] + ' al ' + b.getUTCDate() + ' de ' + MESES[b.getUTCMonth()];
}
// Diferencia con UTC (en ms) de una zona en un instante: sirve para las que cambian de hora (España)
function desfase(tz, t) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(t / 60000) * 60000;
}
// La hora escrita (en la zona principal) → el instante real.
// Colombia es UTC−5 todo el año; España (espacio de Namy) cambia de hora, así que se mira su desfase de ese día.
function instante(inicio, i, hora) {
  const f = fechaDe(inicio, i), [h, mi] = String(hora || '0:0').split(':').map(Number);
  if (!NAMY) return new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate(), (h || 0) + 5, mi || 0));
  const local = Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate(), h || 0, mi || 0);
  let t = local - desfase(ZONAS[0][0], local);
  t = local - desfase(ZONAS[0][0], t); // segunda vuelta por si el cambio de hora cae justo entre medias
  return new Date(t);
}
const fmt12 = (h, m) => ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
// [{zona:'COL', hora:'8:00 PM', dia:0}, …]  (dia: +1 si allí ya es el día siguiente)
export function horas(inicio, i, hora) {
  const t = instante(inicio, i, hora), base = fechaDe(inicio, i).getUTCDate();
  return ZONAS.map(([tz, n]) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', day: 'numeric', hourCycle: 'h23' }).formatToParts(t).map((x) => [x.type, x.value]));
    const h = Number(p.hour), m = Number(p.minute), d = Number(p.day);
    return { zona: n, hora: n === 'ESP' && !NAMY ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : fmt12(h, m), dia: d === base ? 0 : (d > base || d === 1) ? 1 : -1 };
  });
}

// ---------- piezas de dibujo ----------
function forma(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pegatina(ctx, x, y, w, h, r, k, relleno) {
  if (NAMY) return marcoGotico(ctx, x, y, w, h, r, k, relleno);
  ctx.save(); forma(ctx, x, y + 10 * k, w, h, r); ctx.fillStyle = C.abisal; ctx.fill();
  forma(ctx, x, y, w, h, r); ctx.lineWidth = 18 * k; ctx.strokeStyle = C.abisal; ctx.stroke();
  ctx.lineWidth = 9 * k; ctx.strokeStyle = C.perla; ctx.stroke(); ctx.fillStyle = relleno || C.abisal2; ctx.fill(); ctx.restore();
}
// Vampiland: arco arriba (esquinas de arriba muy redondas), borde magenta oscuro y brillo suave
function marcoGotico(ctx, x, y, w, h, r, k, relleno) {
  const ra = Math.min(r * 2.2, w / 2, h / 2), rb = r * .55;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, [ra, ra, rb, rb]);
  ctx.shadowColor = 'rgba(255,45,122,.28)'; ctx.shadowBlur = 26 * k; ctx.fillStyle = 'rgba(22,4,15,.9)'; ctx.lineWidth = 14 * k; ctx.strokeStyle = 'rgba(22,4,15,.92)'; ctx.stroke();
  ctx.shadowBlur = 0;
  if (relleno === C.abisal2) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(74,15,49,.96)'); g.addColorStop(1, 'rgba(42,10,29,.97)'); ctx.fillStyle = g; } else ctx.fillStyle = relleno || C.abisal2;
  ctx.fill(); ctx.lineWidth = Math.max(2, 4 * k); ctx.strokeStyle = '#d8125f'; ctx.stroke(); ctx.restore();
}
// la estrellita ✦ sobre el arco
function estrella(ctx, cx, cy, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#ff2d7a'; ctx.shadowColor = '#ff2d7a'; ctx.shadowBlur = t * .8;
  ctx.beginPath(); ctx.moveTo(0, -t); ctx.quadraticCurveTo(t * .12, -t * .12, t, 0); ctx.quadraticCurveTo(t * .12, t * .12, 0, t); ctx.quadraticCurveTo(-t * .12, t * .12, -t, 0); ctx.quadraticCurveTo(-t * .12, -t * .12, 0, -t); ctx.fill(); ctx.restore();
}
function esquinasHud(ctx, x, y, w, h, k) {
  if (NAMY) return estrella(ctx, x + w / 2, y, 15 * k);
  ctx.save(); ctx.strokeStyle = C.bioluz; ctx.lineWidth = 4 * k; ctx.lineCap = 'round'; const l = 26 * k, m = 14 * k;
  ctx.beginPath(); ctx.moveTo(x + m, y + m + l); ctx.lineTo(x + m, y + m); ctx.lineTo(x + m + l, y + m); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - m, y + h - m - l); ctx.lineTo(x + w - m, y + h - m); ctx.lineTo(x + w - m - l, y + h - m); ctx.stroke(); ctx.restore();
}
function texto(ctx, t, x, y, fuente, col, o = {}) {
  fuente = fnt(fuente);
  ctx.save(); ctx.font = fuente; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.esp) ctx.letterSpacing = o.esp + 'px';
  let s = String(t); if (o.max) { while (s.length > 1 && ctx.measureText(s).width > o.max) s = s.slice(0, -1); if (s !== String(t)) s = s.slice(0, -1) + '…'; }
  if (NAMY && o.borde) {
    // en Vampiland, sin contorno grueso: sombra vino abajo y brillo magenta (la gótica, más fuerte)
    ctx.fillStyle = C.sobre; ctx.fillText(s, x, y + Math.max(2, o.borde * .3));
    ctx.shadowColor = 'rgba(255,45,122,' + (/Grenze/.test(fuente) ? .75 : .45) + ')'; ctx.shadowBlur = o.borde * 1.6;
  } else if (o.borde) { ctx.lineJoin = 'round'; ctx.lineWidth = o.borde; ctx.strokeStyle = C.abisal; ctx.strokeText(s, x, y + (o.sombra || 0)); ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
  return s;
}
function ajustar(ctx, t, fuenteFn, tam, max) { let n = tam; ctx.save(); while (n > 10) { ctx.font = fnt(fuenteFn(n)); if (ctx.measureText(t).width <= max) break; n -= 2; } ctx.restore(); return n; }
function chip(ctx, t, x, y, col, txt, k, al = 'left') {
  ctx.save(); ctx.font = fnt('700 ' + Math.round(20 * k) + 'px "Chakra Petch"'); ctx.letterSpacing = (3 * k) + 'px';
  const w = ctx.measureText(t).width + 30 * k, h = 36 * k, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  forma(ctx, x0, y, w, h, h / 2); ctx.lineWidth = 6 * k; ctx.strokeStyle = C.abisal; ctx.stroke();
  if (NAMY) { ctx.shadowColor = 'rgba(255,45,122,.45)'; ctx.shadowBlur = 12 * k; }
  ctx.fillStyle = col; ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = txt; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(t, x0 + w / 2 + 1.5 * k, y + h / 2 + 1 * k); ctx.restore();
  return w;
}
function fondo(ctx, W, H) {
  if (NAMY) return fondoNamy(ctx, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16246a'); g.addColorStop(.55, '#0d1748'); g.addColorStop(1, C.abisal);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let r = ctx.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, Math.max(W, H) * .55); r.addColorStop(0, 'rgba(58,123,213,.32)'); r.addColorStop(1, 'rgba(58,123,213,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  r = ctx.createRadialGradient(W * .95, H, 0, W * .95, H, Math.max(W, H) * .4); r.addColorStop(0, 'rgba(255,111,97,.14)'); r.addColorStop(1, 'rgba(255,111,97,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  // rejilla que se desvanece hacia abajo
  const k = Math.min(W, H) / 1080, paso = 48 * k, gg = ctx.createLinearGradient(0, 0, 0, H * .7); gg.addColorStop(0, 'rgba(111,227,240,.06)'); gg.addColorStop(1, 'rgba(111,227,240,0)');
  ctx.save(); ctx.strokeStyle = gg; ctx.lineWidth = Math.max(1, k); ctx.beginPath();
  for (let x = 0; x <= W; x += paso) { ctx.moveTo(x, 0); ctx.lineTo(x, H * .7); } for (let y = 0; y <= H * .7; y += paso) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); ctx.restore();
  // corriente
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([40 * k, 30 * k]); ctx.lineWidth = 5 * k; ctx.strokeStyle = 'rgba(111,227,240,.22)';
  ctx.beginPath(); ctx.moveTo(-20, H * .22); ctx.bezierCurveTo(W * .3, H * .17, W * .6, H * .28, W + 20, H * .2); ctx.stroke(); ctx.restore();
}
// Vampiland: noche con luz magenta y la retícula de rombos de su banner
function fondoNamy(ctx, W, H) {
  ctx.fillStyle = '#16040f'; ctx.fillRect(0, 0, W, H);
  let r = ctx.createRadialGradient(W * .92, -H * .06, 0, W * .92, -H * .06, Math.max(W, H) * .5); r.addColorStop(0, 'rgba(255,45,122,.3)'); r.addColorStop(1, 'rgba(255,45,122,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  r = ctx.createRadialGradient(W * .18, H * .6, 0, W * .18, H * .6, Math.max(W, H) * .5); r.addColorStop(0, 'rgba(140,10,70,.38)'); r.addColorStop(1, 'rgba(140,10,70,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  const k = Math.min(W, H) / 1080, paso = 36 * k;
  ctx.save(); ctx.strokeStyle = 'rgba(255,45,122,.05)'; ctx.lineWidth = Math.max(1, k); ctx.beginPath();
  for (let i = -H; i < W + H; i += paso) { ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.moveTo(i + H, 0); ctx.lineTo(i, H); }
  ctx.stroke(); ctx.restore();
}
// Vampiland: el encaje de abajo (arcos magenta con perlas), como en sus escenas
function encaje(ctx, W, H, k) {
  const a = 80 * k, alto = 36 * k, y = H - 34 * k;
  ctx.save(); ctx.fillStyle = 'rgba(22,4,15,.92)'; ctx.fillRect(0, y, W, H - y);
  ctx.strokeStyle = '#ff2d7a'; ctx.lineWidth = 4 * k; ctx.shadowColor = '#ff2d7a'; ctx.shadowBlur = 10 * k; ctx.beginPath();
  for (let x = 0; x < W + a; x += a) { ctx.moveTo(x, y); ctx.arc(x + a / 2, y, a / 2, Math.PI, 0); }
  ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff2f7';
  for (let x = 0; x < W + a; x += a) { ctx.beginPath(); ctx.arc(x, y + 6 * k, 5 * k, 0, Math.PI * 2); ctx.fill(); }
  void alto; ctx.restore();
}
function corales(ctx, W, H, k) {
  if (NAMY) return encaje(ctx, W, H, k);
  const P = Math.max(6, Math.round(12 * k)); let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cols = [C.indigo, C.aleta, C.coralP, C.indigo, C.bioluz];
  ctx.fillStyle = C.abisal; for (let x = 0; x < W; x += P) { const h = P * (2 + Math.floor(r() * 3)); ctx.fillRect(x, H - h, P, h); }
  for (let x = P * 2; x < W; x += P * (5 + Math.floor(r() * 6))) {
    const col = cols[Math.floor(r() * cols.length)], len = 3 + Math.floor(r() * 6), x0 = x - x % P; ctx.fillStyle = col;
    for (let i = 0; i < len; i++) { ctx.fillRect(x0, H - P - i * P, P, P); if (r() < .3) { const d = r() < .5 ? -1 : 1; for (let j = 1; j <= 2; j++) ctx.fillRect(x0 + d * j * P, H - P - i * P - j * P, P, P); } }
  }
}
// La ilustración, apoyada en el borde de abajo de «area» (x, y, w, h). aj: {zoom, dx, dy} del editor (dx y dy de −1 a 1).
function personaje(ctx, pj, area, aj = {}) {
  if (!pj || !pj.img) return;
  const im = pj.img, z = Math.max(.5, Math.min(2, Number(aj.zoom) || 1));
  const h = area.h * z, w = h * im.width / im.height;
  const x = area.x + area.w / 2 - w / 2 + (Number(aj.dx) || 0) * area.w * .5, y = area.y + area.h - h + (Number(aj.dy) || 0) * area.h * .5;
  if (pj.cortada && y > -2) {
    // el borde recto de arriba se funde (como en las escenas): se dibuja aparte y se le aplica un degradado
    const off = document.createElement('canvas'); off.width = Math.ceil(w); off.height = Math.ceil(h);
    const o = off.getContext('2d'); o.drawImage(im, 0, 0, w, h);
    const g = o.createLinearGradient(0, 0, 0, h * .14); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    o.globalCompositeOperation = 'destination-in'; o.fillStyle = g; o.fillRect(0, 0, w, h);
    ctx.drawImage(off, x, y);
  } else ctx.drawImage(im, x, y, w, h);
}
// Una fila de día con directo (la historia con ilustración usa la versión compacta, c).  El tamaño de las letras crece con el alto de la fila.
function fila(ctx, d, i, x, y, w, rh, c) {
  const dia = d.dias[i], cat = CATS[dia.cat] || CATS.varios, f = fechaDe(d.inicio, i), k = Math.max(.85, Math.min(1.35, rh / (c ? 118 : 100)));
  pegatina(ctx, x, y, w, rh, c ? 26 : 30, c ? .75 : .82, C.abisal2);
  esquinasHud(ctx, x, y, w, rh, .7);
  const px = (n) => Math.round(n * k);
  texto(ctx, DIAS_C[i], x + 32, y + rh * .42, '700 ' + px(c ? 26 : 28) + 'px "Chakra Petch"', C.bioluz, { esp: 4 });
  texto(ctx, String(f.getUTCDate()), x + 32, y + rh * .42 + px(c ? 42 : 46), '400 ' + px(c ? 38 : 42) + 'px "Cherry Bomb One"', C.perla, { borde: 10 });
  const xh = x + (c ? 122 : 150) * Math.min(k, 1.15), hs = horas(d.inicio, i, dia.hora), fH = '700 ' + px(c ? 36 : 46) + 'px Fredoka', xd = x + w - 30;
  const kc = (c ? .7 : .82) * Math.min(k, 1.2);
  if (c) {
    // historia (fila estrecha): categoría arriba a la derecha; tres líneas: hora, otras zonas y juego (con la nota a la derecha)
    chip(ctx, cat.n.toUpperCase(), xd, y + rh * .1, cat.col, cat.txt, kc, 'right');
    const th = texto(ctx, hs[0].hora, xh, y + rh * .38, fH, C.perla, { borde: 9 });
    ctx.save(); ctx.font = fH; const anchoH = ctx.measureText(th).width; ctx.restore();
    texto(ctx, ZP, xh + anchoH + 10, y + rh * .38, '700 ' + px(15) + 'px "Chakra Petch"', C.bioluz, { esp: 2 });
    texto(ctx, hs.slice(1).map((z) => z.zona + ' ' + z.hora + masUno(z)).join(' · '), xh, y + rh * .58, '600 ' + px(17) + 'px Fredoka', C.espuma, { max: xd - xh });
    let anchoN = 0;
    if (dia.nota) { const fN = '500 ' + px(17) + 'px "M PLUS Rounded 1c"', n = texto(ctx, dia.nota, xd, y + rh * .86, fN, C.coralP, { al: 'right', max: 200 }); ctx.save(); ctx.font = fN; anchoN = ctx.measureText(n).width + 16; ctx.restore(); }
    texto(ctx, dia.titulo || '', xh, y + rh * .86, '700 ' + px(28) + 'px Fredoka', C.perla, { max: xd - xh - anchoN });
    return;
  }
  const th = texto(ctx, hs[0].hora, xh, y + rh * .5, fH, C.perla, { borde: 9 });
  ctx.save(); ctx.font = fH; const anchoH = ctx.measureText(th).width; ctx.restore();
  texto(ctx, ZP, xh + anchoH + 10, y + rh * .5, '700 ' + px(17) + 'px "Chakra Petch"', C.bioluz, { esp: 2 });
  texto(ctx, hs.slice(1).map((z) => z.zona + ' ' + z.hora + masUno(z)).join(' · '), xh, y + rh * .5 + px(34), '600 ' + px(20) + 'px Fredoka', C.espuma, { max: 340 * k });
  const maxT = Math.max(160, w - (xh - x) - 380 * Math.min(k, 1.1));
  // a la derecha, de arriba abajo: categoría, juego y nota (si hay nota, todo sube un poco para que quepa)
  const conNota = !!dia.nota;
  chip(ctx, cat.n.toUpperCase(), xd, y + rh * (conNota ? .1 : .16), cat.col, cat.txt, kc, 'right');
  texto(ctx, dia.titulo || '', xd, y + rh * (conNota ? .62 : .72), '700 ' + px(36) + 'px Fredoka', C.perla, { al: 'right', max: maxT });
  if (conNota) texto(ctx, dia.nota, xd, y + rh * .87, '500 ' + px(20) + 'px "M PLUS Rounded 1c"', C.coralP, { al: 'right', max: maxT });
}
// Tarjeta grande de un día con directo (cuadrícula): día y categoría arriba, la hora en grande, las otras zonas, el juego y la nota.
function tarjetaDia(ctx, d, i, x, y, w, h, k0) {
  const dia = d.dias[i], cat = CATS[dia.cat] || CATS.varios, f = fechaDe(d.inicio, i), hs = horas(d.inicio, i, dia.hora);
  const k = Math.max(.7, Math.min(k0, h / 250)), px = (n) => Math.round(n * k), pad = px(28);
  pegatina(ctx, x, y, w, h, px(30), .82, C.abisal2); esquinasHud(ctx, x, y, w, h, .75);
  const alto = px(44) + px(60) + px(34) + px(46) + (dia.nota ? px(30) : 0);
  let yb = y + Math.max(pad, (h - alto) / 2) + px(30);
  texto(ctx, DIAS_C[i] + ' ' + f.getUTCDate(), x + pad, yb, '700 ' + px(26) + 'px "Chakra Petch"', C.bioluz, { esp: 4 });
  chip(ctx, cat.n.toUpperCase(), x + w - pad, yb - px(28), cat.col, cat.txt, .8 * k, 'right');
  yb += px(60);
  const fH = '700 ' + px(54) + 'px Fredoka', th = texto(ctx, hs[0].hora, x + pad, yb, fH, C.perla, { borde: 10 });
  ctx.save(); ctx.font = fH; const aH = ctx.measureText(th).width; ctx.restore();
  texto(ctx, ZP, x + pad + aH + 12, yb, '700 ' + px(19) + 'px "Chakra Petch"', C.bioluz, { esp: 2 });
  yb += px(34);
  texto(ctx, hs.slice(1).map((z) => z.zona + ' ' + z.hora + masUno(z)).join(' · '), x + pad, yb, '600 ' + px(20) + 'px Fredoka', C.espuma, { max: w - pad * 2 });
  yb += px(46);
  texto(ctx, dia.titulo || '', x + pad, yb, '700 ' + px(34) + 'px Fredoka', C.perla, { max: w - pad * 2 });
  if (dia.nota) texto(ctx, dia.nota, x + pad, yb + px(30), '500 ' + px(20) + 'px "M PLUS Rounded 1c"', C.coralP, { max: w - pad * 2 });
}
// Pastillita de descanso
function pastillaDescanso(ctx, d, i, x, y, w, h) {
  const f = fechaDe(d.inicio, i);
  pegatina(ctx, x, y, w, h, h / 2, .6, tono('rgba(17,26,71,.62)'));
  texto(ctx, DIAS_C[i] + ' ' + f.getUTCDate(), x + 26, y + h / 2, '700 21px "Chakra Petch"', tono('rgba(201,230,242,.62)'), { esp: 3, base: 'middle' });
  texto(ctx, DESCANSO, x + w - 24, y + h / 2, '700 23px Fredoka', tono('rgba(201,230,242,.62)'), { al: 'right', base: 'middle' });
}
// Cuadrícula: los días con directo en tarjetas grandes (de dos en dos, o de tres si hay muchos; la fila incompleta va centrada)
// y los descansos juntos abajo, en pastillitas. Devuelve dónde termina.
function cuadricula(ctx, d, x, y0, w, alto, c) {
  // en la historia solo salen los días con directo (los descansos no se dibujan)
  const dias = d.dias.map((v, i) => [i, !!(v && v.on)]), con = dias.filter((v) => v[1]).map((v) => v[0]), sin = c ? [] : dias.filter((v) => !v[1]).map((v) => v[0]);
  const gap = c ? 16 : 20, ph = 54, porFila = Math.max(1, Math.floor((w + gap) / ((c ? 290 : 300) + gap)));
  const filasP = sin.length ? Math.ceil(sin.length / porFila) : 0, altoP = filasP ? filasP * ph + (filasP - 1) * 14 + gap + 6 : 0;
  // en la historia (estrecha) va una tarjeta por fila, en tres líneas; en horizontal, de dos en dos (o de tres si hay muchos)
  const cols = c || con.length <= 1 ? 1 : con.length >= 5 ? 3 : 2, filasT = Math.ceil(con.length / cols);
  const cw = (w - (cols - 1) * gap) / cols, ch = filasT ? Math.min(c ? 200 : 280, (alto - altoP - (filasT - 1) * gap - 10) / filasT) : 0;
  const k0 = Math.max(.75, Math.min(1.2, cw / (c ? 330 : 400)));
  let y = y0;
  for (let f = 0; f < filasT; f++) {
    const grupo = con.slice(f * cols, f * cols + cols), xi = x + (w - (grupo.length * cw + (grupo.length - 1) * gap)) / 2;
    grupo.forEach((i, j) => (c ? fila(ctx, d, i, xi + j * (cw + gap), y, cw, ch, true) : tarjetaDia(ctx, d, i, xi + j * (cw + gap), y, cw, ch, k0)));
    y += ch + gap;
  }
  if (sin.length) {
    y += 6;
    const pw = Math.min(c ? 330 : 380, (w - (porFila - 1) * gap) / porFila);
    for (let f = 0; f < filasP; f++) {
      const grupo = sin.slice(f * porFila, f * porFila + porFila), xi = x + (w - (grupo.length * pw + (grupo.length - 1) * gap)) / 2;
      grupo.forEach((i, j) => pastillaDescanso(ctx, d, i, xi + j * (pw + gap), y, pw, ph));
      y += ph + 14;
    }
    y -= 14;
  } else y -= gap;
  return y;
}
const masUno = (z) => z.dia > 0 ? ' (+1)' : z.dia < 0 ? ' (−1)' : '';

// ---------- formatos ----------
function horizontalPj(ctx, d, im) {
  const W = 1920, H = 1080;
  fondo(ctx, W, H); corales(ctx, W, H, 1);
  personaje(ctx, im.pj, { x: 1220, y: 40, w: 700, h: 1040 }, d.pj);
  if (im.logo) ctx.drawImage(im.logo, 60, 34, 200, 200 * im.logo.height / im.logo.width);
  texto(ctx, 'Horario semanal', 290, 136, '400 88px "Cherry Bomb One"', C.perla, { borde: 22, sombra: 10 });
  const cw = chip(ctx, rangoSemana(d.inicio).toUpperCase(), 296, 166, C.bioluz, C.abisal, 1.05);
  texto(ctx, CANAL, 296 + cw + 24, 196, '700 28px Fredoka', C.perla);
  cuadricula(ctx, d, 60, 266, 1160, 780, false);
}
function historiaPj(ctx, d, im) {
  const W = 1080, H = 1920;
  fondo(ctx, W, H); corales(ctx, W, H, 1);
  // la ilustración a la derecha, desde abajo (el ~20 % de abajo lo tapa la app: ahí solo ella y el fondo)
  personaje(ctx, im.pj, { x: 700, y: 700, w: 500, h: 1220 }, d.pj);
  if (im.logo) ctx.drawImage(im.logo, W / 2 - 110, 160, 220, 220 * im.logo.height / im.logo.width);
  texto(ctx, 'Horario semanal', W / 2, 440, '400 88px "Cherry Bomb One"', C.perla, { al: 'center', borde: 22, sombra: 10 });
  chip(ctx, rangoSemana(d.inicio).toUpperCase(), W / 2, 470, C.bioluz, C.abisal, 1.05, 'center');
  const fin = cuadricula(ctx, d, 46, 560, 690, 900, true);
  texto(ctx, CANAL, 56, fin + 52, '700 32px Fredoka', C.perla, { borde: 8 });
}
function horizontal(ctx, d, im) {
  const W = 1920, H = 1080, k = 1;
  fondo(ctx, W, H);
  if (im.logo) ctx.drawImage(im.logo, 70, 40, 230, 230 * im.logo.height / im.logo.width);
  texto(ctx, 'Horario semanal', 340, 150, '400 96px "Cherry Bomb One"', C.perla, { borde: 22, sombra: 10 });
  chip(ctx, rangoSemana(d.inicio).toUpperCase(), 346, 182, C.bioluz, C.abisal, 1.1);
  texto(ctx, Z_TXT.cab, W - 80, 120, '500 24px "M PLUS Rounded 1c"', C.espuma, { al: 'right' });
  texto(ctx, CANAL, W - 80, 160, '700 30px Fredoka', C.perla, { al: 'right' });
  const x0 = 70, gap = 20, y = 300, ch = 610, on = d.dias.map((x) => !!(x && x.on)), n = on.filter(Boolean).length, rw = 128;
  const cw = n ? Math.min(420, (W - x0 * 2 - gap * 6 - (7 - n) * rw) / n) : 0;
  let x = x0 + Math.max(0, (W - x0 * 2 - gap * 6 - (7 - n) * rw - n * cw) / 2);
  d.dias.forEach((dia, i) => {
    const f = fechaDe(d.inicio, i);
    if (!on[i]) {
      // día de descanso: columna estrecha
      pegatina(ctx, x, y + 40, rw, ch - 80, 28, .8, tono('rgba(17,26,71,.55)'));
      texto(ctx, DIAS_C[i], x + rw / 2, y + 108, '700 26px "Chakra Petch"', tono('rgba(201,230,242,.5)'), { al: 'center', esp: 4 });
      texto(ctx, String(f.getUTCDate()), x + rw / 2, y + 168, '400 50px "Cherry Bomb One"', tono('rgba(245,243,251,.45)'), { al: 'center' });
      ctx.save(); ctx.translate(x + rw / 2 + 9, y + ch / 2 + 40); ctx.rotate(-Math.PI / 2);
      texto(ctx, DESCANSO, 0, 0, '700 30px Fredoka', tono('rgba(201,230,242,.6)'), { al: 'center' }); ctx.restore();
      x += rw + gap; return;
    }
    const cat = CATS[dia.cat] || CATS.varios, k = Math.min(1.25, cw / 240);
    pegatina(ctx, x, y, cw, ch, 30, .9, C.abisal2); esquinasHud(ctx, x, y, cw, ch, .9);
    texto(ctx, DIAS_C[i], x + cw / 2, y + 62, '700 30px "Chakra Petch"', C.bioluz, { al: 'center', esp: 5 });
    texto(ctx, String(f.getUTCDate()), x + cw / 2, y + 140, '400 66px "Cherry Bomb One"', C.perla, { al: 'center', borde: 14 });
    const hs = horas(d.inicio, i, dia.hora);
    const tam = ajustar(ctx, hs[0].hora, (q) => '700 ' + q + 'px Fredoka', Math.round(54 * k), cw - 30);
    texto(ctx, hs[0].hora, x + cw / 2, y + 226, '700 ' + tam + 'px Fredoka', C.perla, { al: 'center', borde: 10 });
    chip(ctx, cat.n.toUpperCase(), x + cw / 2, y + 256, cat.col, cat.txt, .95, 'center');
    const ft = Math.round(32 * Math.min(k, 1.15)), lineas = partir(ctx, dia.titulo || '', '700 ' + ft + 'px Fredoka', cw - 36, 2);
    lineas.forEach((l, j) => texto(ctx, l, x + cw / 2, y + 346 + j * (ft + 6), '700 ' + ft + 'px Fredoka', C.perla, { al: 'center' }));
    if (dia.nota) texto(ctx, dia.nota, x + cw / 2, y + 430, '500 23px "M PLUS Rounded 1c"', C.coralP, { al: 'center', max: cw - 30 });
    ctx.save(); ctx.strokeStyle = tono('rgba(111,227,240,.25)'); ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(x + 24, y + 470); ctx.lineTo(x + cw - 24, y + 470); ctx.stroke(); ctx.restore();
    hs.slice(1).forEach((z, j) => {
      texto(ctx, z.zona, x + 26, y + 514 + j * 42, '700 19px "Chakra Petch"', C.bioluz, { esp: 3 });
      texto(ctx, z.hora + masUno(z), x + cw - 24, y + 514 + j * 42, '600 24px Fredoka', C.espuma, { al: 'right' });
    });
    x += cw + gap;
  });
  corales(ctx, W, H, 1);
}
function historia(ctx, d, im) {
  const W = 1080, H = 1920, k = 1;
  fondo(ctx, W, H);
  // el ~8 % de arriba y el ~20 % de abajo los tapa la app: ahí solo fondo
  if (im.logo) ctx.drawImage(im.logo, W / 2 - 120, 170, 240, 240 * im.logo.height / im.logo.width);
  texto(ctx, 'Horario semanal', W / 2, 470, '400 92px "Cherry Bomb One"', C.perla, { al: 'center', borde: 22, sombra: 10 });
  chip(ctx, rangoSemana(d.inicio).toUpperCase(), W / 2, 500, C.bioluz, C.abisal, 1.05, 'center');
  const x = 70, w = W - 140, y0 = 590, rh = 118, gap = 12;
  d.dias.forEach((dia, i) => {
    const y = y0 + i * (rh + gap), on = dia && dia.on, cat = CATS[dia && dia.cat] || CATS.varios, f = fechaDe(d.inicio, i);
    pegatina(ctx, x, y, w, rh, 26, .75, on ? C.abisal2 : tono('rgba(17,26,71,.55)'));
    texto(ctx, DIAS_C[i], x + 34, y + 52, '700 28px "Chakra Petch"', on ? C.bioluz : tono('rgba(201,230,242,.5)'), { esp: 4 });
    texto(ctx, String(f.getUTCDate()), x + 34, y + 96, '400 40px "Cherry Bomb One"', on ? C.perla : tono('rgba(245,243,251,.45)'), { borde: on ? 10 : 0 });
    if (!on) { texto(ctx, DESCANSO, x + 170, y + 72, '700 32px Fredoka', tono('rgba(201,230,242,.6)')); return; }
    const hs = horas(d.inicio, i, dia.hora);
    texto(ctx, hs[0].hora, x + 170, y + 58, '700 40px Fredoka', C.perla, { borde: 9 });
    texto(ctx, hs.slice(1).map((z) => z.zona + ' ' + z.hora + masUno(z)).join(' · '), x + 170, y + 96, '600 20px Fredoka', C.espuma, { max: 380 });
    chip(ctx, cat.n.toUpperCase(), x + w - 30, y + 18, cat.col, cat.txt, .75, 'right');
    texto(ctx, dia.titulo || '', x + w - 30, y + 84, '700 32px Fredoka', C.perla, { al: 'right', max: 400 });
    if (dia.nota) texto(ctx, dia.nota, x + w - 30, y + 108, '500 19px "M PLUS Rounded 1c"', C.coralP, { al: 'right', max: 400 });
  });
  texto(ctx, CANAL, W / 2, y0 + 7 * (rh + gap) + 40, '700 34px Fredoka', C.perla, { al: 'center' });
  corales(ctx, W, H, 1);
}
function panel(ctx, d) {
  const W = 640, H = 900, k = .62;
  // pegatina como los paneles 2027
  ctx.save(); if (NAMY) { ctx.beginPath(); ctx.roundRect(16, 30, W - 32, H - 46, [120, 120, 30, 30]); } else forma(ctx, 16, 30, W - 32, H - 46, 40); ctx.fillStyle = C.abisal; ctx.fill(); ctx.restore();
  ctx.save(); if (NAMY) { ctx.beginPath(); ctx.roundRect(16, 16, W - 32, H - 46, [120, 120, 30, 30]); } else forma(ctx, 16, 16, W - 32, H - 46, 40);
  ctx.lineWidth = 24; ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.lineWidth = NAMY ? 5 : 13; ctx.strokeStyle = NAMY ? '#d8125f' : C.perla; ctx.stroke();
  const g = ctx.createLinearGradient(0, 16, 0, H - 30); g.addColorStop(0, NAMY ? '#4a0f31' : '#16246a'); g.addColorStop(1, NAMY ? '#2a0a1d' : C.abisal); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  texto(ctx, 'DIRECTOS', W / 2, 74, '700 18px "Chakra Petch"', C.bioluz, { al: 'center', esp: 4 });
  texto(ctx, 'Horario', W / 2, 140, '400 60px "Cherry Bomb One"', C.perla, { al: 'center', borde: 14, sombra: 6 });
  texto(ctx, rangoSemana(d.inicio), W / 2, 180, '600 20px Fredoka', C.espuma, { al: 'center' });
  const y0 = 210, rh = 80;
  d.dias.forEach((dia, i) => {
    const y = y0 + i * rh, on = dia && dia.on, cat = CATS[dia && dia.cat] || CATS.varios;
    if (i) { ctx.save(); ctx.strokeStyle = tono('rgba(111,227,240,.2)'); ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(W - 50, y); ctx.stroke(); ctx.restore(); }
    texto(ctx, DIAS_C[i], 50, y + 48, '700 20px "Chakra Petch"', on ? C.bioluz : tono('rgba(201,230,242,.45)'), { esp: 3 });
    if (!on) { texto(ctx, 'Descanso', 130, y + 48, '700 24px Fredoka', tono('rgba(201,230,242,.55)')); return; }
    const hs = horas(d.inicio, i, dia.hora);
    texto(ctx, hs[0].hora, 130, y + 38, '700 26px Fredoka', C.perla);
    texto(ctx, hs.slice(1).map((z) => z.zona + ' ' + z.hora + masUno(z)).join(' · '), 130, y + 64, '600 15px Fredoka', C.espuma, { max: 220 });
    ctx.save(); ctx.fillStyle = cat.col; ctx.beginPath(); ctx.arc(372, y + 40, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    texto(ctx, dia.titulo || '', 390, y + 48, '700 22px Fredoka', C.perla, { max: W - 50 - 390 });
  });
  texto(ctx, Z_TXT.pie, W / 2, H - 70, '500 15px "M PLUS Rounded 1c"', C.espuma, { al: 'center' });
  ctx.restore();
  void k;
}
// parte un texto en líneas que quepan en «max» (como mucho «n» líneas; la última se acorta con …)
function partir(ctx, t, fuente, max, n) {
  ctx.save(); ctx.font = fuente; const pal = String(t).split(/\s+/).filter(Boolean), out = []; let l = '';
  for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (ctx.measureText(prueba).width <= max || !l) l = prueba; else { out.push(l); l = p; } }
  if (l) out.push(l);
  if (out.length > n) { out.length = n; let u = out[n - 1] + '…'; while (u.length > 2 && ctx.measureText(u).width > max) u = u.slice(0, -2) + '…'; out[n - 1] = u; }
  ctx.restore(); return out;
}

export function dibujarHorario(ctx, fmt, d, im = {}) {
  const F = FORMATOS[fmt]; ctx.clearRect(0, 0, F.w, F.h);
  // con ilustración (im.pj): días en filas y ella al lado; sin ilustración, el diseño de 7 tarjetas
  if (fmt === 'panel') panel(ctx, d, im);
  else if (fmt === 'historia') (im.pj ? historiaPj : historia)(ctx, d, im);
  else (im.pj ? horizontalPj : horizontal)(ctx, d, im);
}

// Fuentes y logo (desde el repo, sin depender de Google)
const FUENTES = NAMY ? [['Grenze Gotisch', '../espacios/namy/fuentes/grenze-gotisch-latin-700-normal', '700'], ['Nunito', '../espacios/namy/fuentes/nunito-latin-700-normal', '700'], ['Nunito', '../espacios/namy/fuentes/nunito-latin-800-normal', '800']]
  : [['Cherry Bomb One', 'cherry-bomb-one-latin-400-normal', '400'], ['Fredoka', 'fredoka-latin-600-normal', '600'], ['Fredoka', 'fredoka-latin-700-normal', '700'],
  ['Chakra Petch', 'chakra-petch-latin-700-normal', '700'], ['M PLUS Rounded 1c', 'm-plus-rounded-1c-latin-500-normal', '500']];
let listos = null;
const cargadas = {};
export function cargarPersonaje(id) {
  const p = PERSONAJES[id]; if (!p) return Promise.resolve(null);
  if (!cargadas[id]) cargadas[id] = new Promise((res) => { const im = new Image(); im.onload = () => res({ img: im, cortada: !!p.cortada }); im.onerror = () => res(null); im.src = new URL(p.src, import.meta.url).href; });
  return cargadas[id];
}
export function cargarRecursos() {
  if (listos) return listos;
  const fuentes = Promise.all(FUENTES.map(([n, f, w]) => new FontFace(n, 'url(' + new URL((f.startsWith('../') ? f.slice(3) : '../fonts/' + f) + '.woff2', import.meta.url).href + ')', { weight: w }).load().then((x) => document.fonts.add(x)).catch(() => {})));
  const logo = new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = new URL(NAMY ? 'espacios/namy/namy-logo.webp' : 'marca/logo/kyosumi-isologo-decorado.svg', import.meta.url).href; });
  listos = Promise.all([fuentes, logo]).then(([, l]) => ({ logo: l }));
  return listos;
}

// =====================================================================
// Editor (Shark Studio → Crear → Horario semanal)
// La semana, cada día (hay directo, hora de Colombia, categoría, juego y nota) y la ilustración (de serie o propia,
// con tamaño y posición por formato). Se guarda en este navegador; la imagen propia, en IndexedDB (entra en la copia).
// =====================================================================

const CLAVE = (window.kyoClave || ((k) => k))('kyo_horario_2027');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };
const bajar = (blob, nombre) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
function toast(t, ms = 3200) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }
// imagen propia guardada en el navegador (la misma base que usa la copia de seguridad)
const bd = () => new Promise((res) => { try { const r = indexedDB.open('kyo_estudio', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagenes'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const bdLeer = async (k) => { const db = await bd(); if (!db) return null; return new Promise((res) => { try { const q = db.transaction('imagenes').objectStore('imagenes').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); };
const bdPoner = async (k, v) => { const db = await bd(); if (!db) return; await new Promise((res) => { try { const tx = db.transaction('imagenes', 'readwrite'); tx.objectStore('imagenes').put(v, k); tx.oncomplete = res; tx.onerror = res; } catch (e) { res(); } }); };
const IMG_PROPIA = 'horario-ilustracion' + (NAMY ? '@namy' : '');
const blobAImagen = (b) => new Promise((res) => { const u = URL.createObjectURL(b), im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u; });

// el lunes de la semana que viene (o de esta, si hoy es lunes)
function lunes(desde = new Date()) {
  const d = new Date(Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate())), dia = (d.getUTCDay() + 6) % 7;
  if (dia) d.setUTCDate(d.getUTCDate() + 7 - dia);
  return d.toISOString().slice(0, 10);
}
const aLunes = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); const f = new Date(Date.UTC(y, m - 1, d)); f.setUTCDate(f.getUTCDate() - ((f.getUTCDay() + 6) % 7)); return f.toISOString().slice(0, 10); };
const AJ0 = { zoom: 1, dx: 0, dy: 0 };

let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#horarioApp');
  const st = Object.assign({ inicio: lunes(), dias: JSON.parse(JSON.stringify(EJEMPLO.dias)), pj: NAMY ? '' : 'piruleta', fmt: 'horizontal', aj: {} }, leer() || {});
  st.dias = Array.from({ length: 7 }, (_, i) => Object.assign({ on: false, hora: '20:00', cat: 'lol', titulo: '', nota: '' }, st.dias[i] || {}));
  if (!FORMATOS[st.fmt]) st.fmt = 'horizontal';
  let recursos = null, pjCargado = null, propia = null;

  const opCats = (sel) => Object.entries(CATS).map(([k, c]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + c.n + '</option>').join('');
  const opPj = () => '<option value="">Sin imagen</option>' + Object.entries(PERSONAJES).map(([k, p]) => '<option value="' + k + '"' + (k === st.pj ? ' selected' : '') + '>' + p.n + '</option>').join('') + '<option value="propia"' + (st.pj === 'propia' ? ' selected' : '') + '>Mi imagen (subida)</option>';
  app.innerHTML =
    '<div class="hz27">' +
      '<div class="hz27-izq">' +
        '<section class="hz27-card"><h2>📅 La semana</h2>' +
          '<div class="hz27-fila"><label class="hz27-campo"><span>Empieza el lunes</span><input type="date" id="hzInicio"></label>' +
          '<div class="acciones"><button class="btn" type="button" data-sem="0">Esta semana</button><button class="btn" type="button" data-sem="7">La próxima</button></div></div>' +
          '<p class="nota" id="hzRango"></p>' +
        '</section>' +
        '<section class="hz27-card"><h2>🎮 Los días</h2><p class="nota">' + Z_TXT.nota + '</p><div id="hzDias" class="hz27-dias"></div></section>' +
        '<section class="hz27-card" id="hzImgCard"><h2>' + (NAMY ? '🦇' : '🦈') + ' Tu imagen</h2>' +
          '<div class="hz27-fila"><label class="hz27-campo"><span>Ilustración</span><select id="hzPj">' + opPj() + '</select></label>' +
          '<div class="acciones"><button class="btn" type="button" id="hzSubir">📁 Subir la mía</button><input type="file" id="hzArchivo" accept="image/png,image/webp,image/jpeg" hidden></div></div>' +
          '<p class="nota">Mejor en PNG con fondo transparente. Se queda guardada en este navegador (y entra en la copia de seguridad).</p>' +
          '<div class="hz27-ajustes" id="hzAjustes">' +
            '<label class="hz27-campo"><span>Tamaño</span><input type="range" min="50" max="200" step="1" data-aj="zoom"></label>' +
            '<label class="hz27-campo"><span>Izquierda · derecha</span><input type="range" min="-100" max="100" step="1" data-aj="dx"></label>' +
            '<label class="hz27-campo"><span>Arriba · abajo</span><input type="range" min="-100" max="100" step="1" data-aj="dy"></label>' +
            '<button class="btn" type="button" id="hzAjReset">↺ Posición de serie</button>' +
            '<p class="nota" id="hzAjNota"></p>' +
          '</div>' +
        '</section>' +
      '</div>' +
      '<div class="hz27-der">' +
        '<div class="chips" id="hzFmts">' + Object.entries(FORMATOS).map(([k, f]) => '<label><input type="radio" name="hzFmt" value="' + k + '"' + (k === st.fmt ? ' checked' : '') + '>' + f.n + '</label>').join('') + '</div>' +
        '<div class="hz27-lienzo"><canvas id="hzCanvas" role="img" aria-label="Vista previa del horario"></canvas></div>' +
        '<div class="acciones"><button class="btn pri" type="button" id="hzPng">⬇ Descargar este formato</button><button class="btn" type="button" id="hzZip">⬇ Los tres (.zip)</button></div>' +
      '</div>' +
    '</div>';

  const pintarDias = () => {
    $('#hzDias', app).innerHTML = st.dias.map((d, i) => {
      const f = new Date(Date.UTC(...st.inicio.split('-').map((n, j) => Number(n) - (j === 1 ? 1 : 0))) + i * 864e5);
      return '<div class="hz27-dia' + (d.on ? ' on' : '') + '" data-i="' + i + '">' +
        '<label class="hz27-check"><input type="checkbox" data-k="on"' + (d.on ? ' checked' : '') + '><b>' + ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][i] + ' ' + f.getUTCDate() + '</b><span>' + (d.on ? 'Hay directo' : 'Descanso') + '</span></label>' +
        (d.on ? '<div class="hz27-fila">' +
          '<label class="hz27-campo hz27-hora"><span>Hora (' + ZP + ')</span><input type="time" data-k="hora" value="' + esc(d.hora) + '"></label>' +
          '<label class="hz27-campo"><span>Categoría</span><select data-k="cat">' + opCats(d.cat) + '</select></label></div>' +
          '<div class="hz27-fila"><label class="hz27-campo"><span>Juego o actividad</span><input type="text" data-k="titulo" maxlength="40" value="' + esc(d.titulo) + '"></label>' +
          '<label class="hz27-campo"><span>Nota (opcional)</span><input type="text" data-k="nota" maxlength="30" placeholder="' + (NAMY ? 'con Kyo' : 'con Namy') + ', Especial…" value="' + esc(d.nota) + '"></label></div>' : '') +
      '</div>';
    }).join('');
  };
  const aj = () => Object.assign({}, AJ0, st.aj[st.fmt] || {});
  const pintarAjustes = () => {
    const panel = st.fmt === 'panel', sin = !st.pj;
    $('#hzAjustes', app).hidden = panel || sin;
    const a = aj(); $('[data-aj="zoom"]', app).value = Math.round(a.zoom * 100); $('[data-aj="dx"]', app).value = Math.round(a.dx * 100); $('[data-aj="dy"]', app).value = Math.round(a.dy * 100);
    $('#hzAjNota', app).textContent = 'Estos ajustes son para el formato ' + FORMATOS[st.fmt].n.replace(/^\S+\s/, '').toLowerCase() + '.';
    $('#hzImgCard .nota', app).textContent = panel ? 'El panel de Twitch va sin imagen: a ese tamaño no luciría.' : 'Mejor en PNG con fondo transparente. Se queda guardada en este navegador (y entra en la copia de seguridad).';
  };
  const datos = (fmt) => ({ inicio: st.inicio, dias: st.dias, pj: Object.assign({}, AJ0, st.aj[fmt] || {}) });
  const im = () => Object.assign({}, recursos || {}, st.pj && pjCargado ? { pj: pjCargado } : {});
  const dibujar = () => {
    const F = FORMATOS[st.fmt], cv = $('#hzCanvas', app); cv.width = F.w; cv.height = F.h;
    cv.parentElement.dataset.fmt = st.fmt;
    dibujarHorario(cv.getContext('2d'), st.fmt, datos(st.fmt), im());
    $('#hzRango', app).textContent = rangoSemana(st.inicio) + '.';
    guardar(st);
  };
  let tD; const redibujar = () => { clearTimeout(tD); tD = setTimeout(dibujar, 60); };
  async function cargarPj() {
    pjCargado = null;
    if (st.pj === 'propia') { if (!propia) { const b = await bdLeer(IMG_PROPIA); if (b instanceof Blob) { const i = await blobAImagen(b); if (i) propia = { img: i, cortada: false }; } } pjCargado = propia; if (!propia) { st.pj = NAMY ? '' : 'piruleta'; $('#hzPj', app).value = st.pj; } }
    if (st.pj && st.pj !== 'propia') pjCargado = await cargarPersonaje(st.pj);
    pintarAjustes(); dibujar();
  }

  // ---------- eventos ----------
  $('#hzInicio', app).value = st.inicio;
  $('#hzInicio', app).addEventListener('change', (e) => { if (!e.target.value) return; st.inicio = aLunes(e.target.value); e.target.value = st.inicio; pintarDias(); dibujar(); });
  $$('[data-sem]', app).forEach((b) => b.addEventListener('click', () => {
    const hoy = new Date(), l = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())); l.setUTCDate(l.getUTCDate() - ((l.getUTCDay() + 6) % 7) + Number(b.dataset.sem));
    st.inicio = l.toISOString().slice(0, 10); $('#hzInicio', app).value = st.inicio; pintarDias(); dibujar();
  }));
  $('#hzDias', app).addEventListener('input', (e) => {
    const t = e.target, fila = t.closest('[data-i]'); if (!fila || !t.dataset.k) return;
    const d = st.dias[+fila.dataset.i];
    if (t.dataset.k === 'on') { d.on = t.checked; if (d.on && !d.titulo) d.titulo = ''; pintarDias(); const f = $('[data-i="' + fila.dataset.i + '"] [data-k="titulo"]', app); if (f && d.on) f.focus(); }
    else d[t.dataset.k] = t.value;
    redibujar();
  });
  $('#hzFmts', app).addEventListener('change', (e) => { st.fmt = e.target.value; pintarAjustes(); dibujar(); });
  $('#hzPj', app).addEventListener('change', (e) => { st.pj = e.target.value; if (st.pj === 'propia' && !propia) { $('#hzArchivo', app).click(); } cargarPj(); });
  $('#hzSubir', app).addEventListener('click', () => $('#hzArchivo', app).click());
  $('#hzArchivo', app).addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > 12 * 1048576) { toast('La imagen pesa demasiado (más de 12 MB).'); return; }
    const i = await blobAImagen(f); if (!i) { toast('No pude abrir esa imagen.'); return; }
    propia = { img: i, cortada: false }; await bdPoner(IMG_PROPIA, f);
    st.pj = 'propia'; $('#hzPj', app).value = 'propia'; st.aj = {}; cargarPj(); toast('¡Imagen lista! Ajusta el tamaño y la posición si hace falta ' + (NAMY ? '🦇' : '🦈'));
  });
  $('#hzAjustes', app).addEventListener('input', (e) => {
    const k = e.target.dataset.aj; if (!k) return;
    st.aj[st.fmt] = Object.assign({}, AJ0, st.aj[st.fmt] || {}, { [k]: Number(e.target.value) / 100 }); redibujar();
  });
  $('#hzAjReset', app).addEventListener('click', () => { delete st.aj[st.fmt]; pintarAjustes(); dibujar(); });

  const png = (fmt) => new Promise((res) => { const F = FORMATOS[fmt], cv = document.createElement('canvas'); cv.width = F.w; cv.height = F.h; dibujarHorario(cv.getContext('2d'), fmt, datos(fmt), im()); cv.toBlob(res, 'image/png'); });
  const nombre = (fmt) => (NAMY ? 'horario-namy-' : 'horario-kyosumi-') + st.inicio + '-' + fmt + '.png';
  $('#hzPng', app).addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; bajar(await png(st.fmt), nombre(st.fmt)); b.disabled = false; toast('¡Horario descargado! 📅'); });
  $('#hzZip', app).addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    const arch = []; for (const f of Object.keys(FORMATOS)) arch.push({ nombre: nombre(f), datos: new Uint8Array(await (await png(f)).arrayBuffer()) });
    bajar(hacerZip(arch), (NAMY ? 'horario-namy-' : 'horario-kyosumi-') + st.inicio + '.zip'); b.disabled = false; toast('¡Los tres formatos descargados! 📅');
  });

  pintarDias(); pintarAjustes();
  $('#hzCanvas', app).width = FORMATOS[st.fmt].w; $('#hzCanvas', app).height = FORMATOS[st.fmt].h;
  cargarRecursos().then((r) => { recursos = r; return cargarPj(); });
}
window.kyoHorario27 = { abrir, dibujarHorario };
