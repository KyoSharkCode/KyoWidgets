// Shark Studio · Patreon (dibujo)
// Dos imágenes para los posts de Patreon, con la marca 2027 y tu arte del mes a la izquierda:
//   · Calendario de posts: el mes con los días que habrá post nuevo marcados por tipo, y la lista de esos posts.
//   · Agradecimientos: «¡Gracias!» y los nombres de tus mecenas por nivel (los niveles altos, primero y en oro).
// 1920×1080 (16:9, lo que mejor se ve en Patreon). El arte es una imagen tuya (PNG sin fondo queda mejor).

export const W = 1920, H = 1080;
const C = { abisal: '#0A1030', abisal2: '#111a47', indigo: '#2B2F7A', aleta: '#3A7BD5', bioluz: '#6FE3F0', espuma: '#C9E6F2', perla: '#F5F3FB', coral: '#FF6F61', coralP: '#FFB4A8', oro: '#F4C542' };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS_C = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

// Tipos de post: color del día en el calendario e icono (propios, sin logos de nadie)
export const TIPOS = {
  calendario: { n: 'Calendario', col: C.bioluz, txt: C.abisal, ico: 'cal' },
  fotos: { n: 'Set de fotos', col: C.coralP, txt: C.abisal, ico: 'foto' },
  video: { n: 'Video', col: C.aleta, txt: C.perla, ico: 'play' },
  gracias: { n: 'Agradecimientos', col: C.oro, txt: C.abisal, ico: 'corazon' },
  otro: { n: 'Post', col: C.perla, txt: C.abisal, ico: 'estrella' }
};

export const EJEMPLO_CAL = {
  mes: '2027-01',
  posts: [
    { dia: 1, tipo: 'calendario', titulo: 'Calendario del mes' },
    { dia: 5, tipo: 'fotos', titulo: 'Set de fotos del mes' },
    { dia: 10, tipo: 'video', titulo: 'Video 1' },
    { dia: 20, tipo: 'video', titulo: 'Video 2' },
    { dia: 31, tipo: 'gracias', titulo: 'Agradecimientos' }
  ]
};
export const EJEMPLO_GRACIAS = {
  mes: '2027-01',
  frase: 'por hacer posible el arrecife',
  niveles: [
    { nombre: 'Apex Shark', nombres: ['Tiburoncito', 'Coralina', 'Burbuja_22', 'MareaAzul'] },
    { nombre: 'Reef Friend', nombres: ['ReefRunner', 'Pecesito', 'Estrella de Mar', 'Nautilus', 'Aleta_07', 'Kelp'] }
  ]
};

const mesTxt = (iso) => { const [y, m] = String(iso || '').split('-').map(Number); return { y: y || 2027, m: (m || 1) - 1 }; };
const nombreMes = (iso) => { const { y, m } = mesTxt(iso); return MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + ' ' + y; };

// ---------- piezas de dibujo ----------
function forma(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// pegatina 2027: sombra sólida abajo, contorno abisal, borde perla y relleno
function pegatina(ctx, x, y, w, h, r, k = 1, relleno = C.abisal2) {
  ctx.save(); forma(ctx, x, y + 11 * k, w, h, r); ctx.fillStyle = C.abisal; ctx.fill();
  forma(ctx, x, y, w, h, r); ctx.lineWidth = 22 * k; ctx.strokeStyle = C.abisal; ctx.stroke();
  ctx.lineWidth = 12 * k; ctx.strokeStyle = C.perla; ctx.stroke(); ctx.fillStyle = relleno; ctx.fill(); ctx.restore();
}
function esquinasHud(ctx, x, y, w, h, k = 1) {
  ctx.save(); ctx.strokeStyle = C.bioluz; ctx.lineWidth = 5 * k; ctx.lineCap = 'round'; const l = 34 * k, m = 20 * k;
  ctx.beginPath(); ctx.moveTo(x + m, y + m + l); ctx.lineTo(x + m, y + m); ctx.lineTo(x + m + l, y + m); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - m, y + h - m - l); ctx.lineTo(x + w - m, y + h - m); ctx.lineTo(x + w - m - l, y + h - m); ctx.stroke(); ctx.restore();
}
function texto(ctx, t, x, y, fuente, col, o = {}) {
  ctx.save(); ctx.font = fuente; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.esp) ctx.letterSpacing = o.esp + 'px';
  let s = String(t); if (o.max) { while (s.length > 1 && ctx.measureText(s).width > o.max) s = s.slice(0, -1); if (s !== String(t)) s = s.slice(0, -1) + '…'; }
  if (o.borde) { ctx.lineJoin = 'round'; ctx.lineWidth = o.borde; ctx.strokeStyle = C.abisal; if (o.sombra) ctx.strokeText(s, x, y + o.sombra); ctx.strokeText(s, x, y); if (o.sombra) { ctx.fillStyle = C.abisal; ctx.fillText(s, x, y + o.sombra); } }
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); return s;
}
const ancho = (ctx, t, fuente, esp) => { ctx.save(); ctx.font = fuente; if (esp) ctx.letterSpacing = esp + 'px'; const w = ctx.measureText(t).width; ctx.restore(); return w; };
// el tamaño más grande (de «tam» hacia abajo) con el que el texto cabe en «max»
function ajustar(ctx, t, fuenteFn, tam, max, min = 12) { let n = tam; while (n > min && ancho(ctx, t, fuenteFn(n)) > max) n -= 2; return n; }
// chip HUD: Chakra Petch en mayúsculas sobre una píldora
function chip(ctx, t, x, y, col, txt, k = 1, al = 'left') {
  const f = '700 ' + Math.round(22 * k) + 'px "Chakra Petch"', w = ancho(ctx, t, f, 3.5 * k) + 34 * k, h = 42 * k, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  ctx.save(); forma(ctx, x0, y, w, h, h / 2); ctx.lineWidth = 7 * k; ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  texto(ctx, t, x0 + w / 2 + 1.5 * k, y + h / 2 + 1.5 * k, f, txt, { al: 'center', base: 'middle', esp: 3.5 * k });
  return w;
}
// fondo del arrecife: degradado, luz, rejilla que se desvanece y una corriente
function fondo(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16246a'); g.addColorStop(.55, '#0d1748'); g.addColorStop(1, C.abisal);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let r = ctx.createRadialGradient(W * .3, H * .35, 0, W * .3, H * .35, 900); r.addColorStop(0, 'rgba(58,123,213,.34)'); r.addColorStop(1, 'rgba(58,123,213,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  r = ctx.createRadialGradient(W * .95, H, 0, W * .95, H, 700); r.addColorStop(0, 'rgba(255,111,97,.14)'); r.addColorStop(1, 'rgba(255,111,97,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  const gg = ctx.createLinearGradient(0, 0, 0, H * .7); gg.addColorStop(0, 'rgba(111,227,240,.06)'); gg.addColorStop(1, 'rgba(111,227,240,0)');
  ctx.save(); ctx.strokeStyle = gg; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 0; x <= W; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, H * .7); } for (let y = 0; y <= H * .7; y += 48) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([40, 30]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(111,227,240,.22)';
  ctx.beginPath(); ctx.moveTo(-20, H * .2); ctx.bezierCurveTo(W * .3, H * .15, W * .6, H * .27, W + 20, H * .18); ctx.stroke(); ctx.restore();
}
// corales de píxel que crecen desde el borde de abajo
function corales(ctx) {
  const P = 12; let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cols = [C.indigo, C.aleta, C.coralP, C.indigo, C.bioluz];
  ctx.fillStyle = C.abisal; for (let x = 0; x < W; x += P) { const h = P * (2 + Math.floor(r() * 3)); ctx.fillRect(x, H - h, P, h); }
  for (let x = P * 2; x < W; x += P * (5 + Math.floor(r() * 6))) {
    const col = cols[Math.floor(r() * cols.length)], len = 3 + Math.floor(r() * 6), x0 = x - x % P; ctx.fillStyle = col;
    for (let i = 0; i < len; i++) { ctx.fillRect(x0, H - P - i * P, P, P); if (r() < .3) { const d = r() < .5 ? -1 : 1; for (let j = 1; j <= 2; j++) ctx.fillRect(x0 + d * j * P, H - P - i * P - j * P, P, P); } }
  }
}
// destello de 4 puntas
function destello(ctx, x, y, t, col) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(0, -t); ctx.quadraticCurveTo(t * .12, -t * .12, t, 0); ctx.quadraticCurveTo(t * .12, t * .12, 0, t); ctx.quadraticCurveTo(-t * .12, t * .12, -t, 0); ctx.quadraticCurveTo(-t * .12, -t * .12, 0, -t); ctx.fill(); ctx.restore();
}
// tu arte, apoyado abajo en el área (zoom y desplazamiento del editor); si su borde de arriba queda a la vista, se funde
function arte(ctx, img, area, aj = {}) {
  if (!img) return;
  const z = Math.max(.5, Math.min(2.5, Number(aj.zoom) || 1)), h = area.h * z, w = h * img.width / img.height;
  const x = area.x + area.w / 2 - w / 2 + (Number(aj.dx) || 0) * area.w * .5, y = area.y + area.h - h + (Number(aj.dy) || 0) * area.h * .5;
  ctx.save(); ctx.beginPath(); ctx.rect(area.x, 0, area.w, H); ctx.clip();
  if (y > -2) {
    const off = document.createElement('canvas'); off.width = Math.ceil(w); off.height = Math.ceil(h);
    const o = off.getContext('2d'); o.drawImage(img, 0, 0, w, h);
    const g = o.createLinearGradient(0, 0, 0, h * .12); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    o.globalCompositeOperation = 'destination-in'; o.fillStyle = g; o.fillRect(0, 0, w, h); ctx.drawImage(off, x, y);
  } else ctx.drawImage(img, x, y, w, h);
  // se funde con el fondo hacia el lado de la tarjeta
  const f = ctx.createLinearGradient(area.x + area.w - 160, 0, area.x + area.w, 0); f.addColorStop(0, 'rgba(13,23,72,0)'); f.addColorStop(1, 'rgba(13,23,72,.85)');
  ctx.fillStyle = f; ctx.fillRect(area.x + area.w - 160, 0, 160, H); ctx.restore();
}
// iconos de los tipos de post, dibujados (viewBox 24)
function icono(ctx, n, x, y, t, col) {
  ctx.save(); ctx.translate(x - t / 2, y - t / 2); ctx.scale(t / 24, t / 24); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (n === 'cal') { ctx.beginPath(); ctx.roundRect(3, 5, 18, 16, 3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(3, 10); ctx.lineTo(21, 10); ctx.moveTo(8, 3); ctx.lineTo(8, 7); ctx.moveTo(16, 3); ctx.lineTo(16, 7); ctx.stroke(); ctx.fillRect(7, 13, 3, 3); }
  else if (n === 'foto') { ctx.beginPath(); ctx.roundRect(2.5, 6.5, 19, 14, 3); ctx.stroke(); ctx.beginPath(); ctx.arc(12, 13.5, 3.6, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(8, 3.5, 8, 3); }
  else if (n === 'play') { ctx.beginPath(); ctx.roundRect(2.5, 5, 19, 14, 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, 9); ctx.lineTo(15.5, 12); ctx.lineTo(10, 15); ctx.closePath(); ctx.fill(); }
  else if (n === 'corazon') { ctx.beginPath(); ctx.moveTo(12, 20.5); ctx.bezierCurveTo(3, 15, 2, 9, 5.5, 6.2); ctx.bezierCurveTo(8.3, 4, 11, 5.5, 12, 7.6); ctx.bezierCurveTo(13, 5.5, 15.7, 4, 18.5, 6.2); ctx.bezierCurveTo(22, 9, 21, 15, 12, 20.5); ctx.fill(); }
  else { ctx.restore(); destello(ctx, x, y, t * .5, col); return; }
  ctx.restore();
}
function logo(ctx, im, x, y, w) { if (im && im.logo) ctx.drawImage(im.logo, x, y, w, w * im.logo.height / im.logo.width); }

// ---------- calendario de posts ----------
export function dibujarCalendario(ctx, d, im = {}) {
  ctx.clearRect(0, 0, W, H); fondo(ctx);
  arte(ctx, im.arte, { x: 0, y: 40, w: 860, h: 1040 }, d.aj);
  corales(ctx);
  logo(ctx, im, 48, 36, 230);
  const { y: ano, m } = mesTxt(d.mes), posts = (d.posts || []).filter((p) => p && p.dia >= 1 && p.dia <= 31).slice().sort((a, b) => a.dia - b.dia);
  const enDia = {}; posts.forEach((p) => { (enDia[p.dia] = enDia[p.dia] || []).push(p); });
  // tarjeta
  const x = 860, y = 70, w = 1000, h = 900;
  pegatina(ctx, x, y, w, h, 46); esquinasHud(ctx, x, y, w, h);
  chip(ctx, 'PATREON · ' + MESES[m].toUpperCase() + ' ' + ano, x + 56, y + 50, C.bioluz, C.abisal, 1);
  // título: «Posts de» + el mes en coral
  const mesN = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1), fT = (n) => '400 ' + n + 'px "Cherry Bomb One"';
  const tam = ajustar(ctx, 'Posts de ' + mesN, fT, 84, w - 120);
  const a1 = ancho(ctx, 'Posts de ', fT(tam));
  texto(ctx, 'Posts de ', x + 56, y + 196, fT(tam), C.perla, { borde: 20, sombra: 8 });
  texto(ctx, mesN, x + 56 + a1, y + 196, fT(tam), C.coral, { borde: 20, sombra: 8 });
  // el mes en cuadrícula: los días con post, del color de su tipo
  const gx = x + 56, gy = y + 248, cw = 122, chh = 58, gap = 8;
  DIAS_C.forEach((l, i) => texto(ctx, l, gx + i * (cw + gap) + cw / 2, gy + 24, '700 22px "Chakra Petch"', C.bioluz, { al: 'center', esp: 3 }));
  const primero = (new Date(Date.UTC(ano, m, 1)).getUTCDay() + 6) % 7, total = new Date(Date.UTC(ano, m + 1, 0)).getUTCDate();
  for (let dia = 1; dia <= total; dia++) {
    const k = primero + dia - 1, col = k % 7, fila = Math.floor(k / 7), cx = gx + col * (cw + gap), cy = gy + 44 + fila * (chh + gap), p = enDia[dia];
    forma(ctx, cx, cy, cw, chh, 16);
    if (p) {
      const t = TIPOS[p[0].tipo] || TIPOS.otro;
      ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.fillStyle = t.col; ctx.fill(); ctx.restore();
      icono(ctx, t.ico, cx + 26, cy + chh / 2, 26, t.txt);
      texto(ctx, String(dia), cx + cw - 16, cy + chh / 2 + 2, '700 34px Fredoka', t.txt, { al: 'right', base: 'middle' });
    } else {
      ctx.save(); ctx.fillStyle = 'rgba(43,47,122,.55)'; ctx.fill(); ctx.restore();
      texto(ctx, String(dia), cx + cw - 16, cy + chh / 2 + 2, '600 28px Fredoka', 'rgba(201,230,242,.55)', { al: 'right', base: 'middle' });
    }
  }
  // la lista de posts, en dos columnas
  const filas = Math.ceil((primero + total) / 7), ly = gy + 44 + filas * (chh + gap) + 22;
  ctx.save(); ctx.strokeStyle = 'rgba(111,227,240,.28)'; ctx.setLineDash([10, 10]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 56, ly - 4); ctx.lineTo(x + w - 56, ly - 4); ctx.stroke(); ctx.restore();
  const porCol = Math.ceil(posts.length / 2) || 1, colW = (w - 112 - 30) / 2, alto = Math.min(78, (y + h - 40 - ly) / porCol);
  posts.forEach((p, i) => {
    const t = TIPOS[p.tipo] || TIPOS.otro, cx = x + 56 + Math.floor(i / porCol) * (colW + 30), cy = ly + 16 + (i % porCol) * alto, r = Math.min(30, alto * .42);
    ctx.save(); ctx.beginPath(); ctx.arc(cx + r, cy + r, r, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.fillStyle = t.col; ctx.fill(); ctx.restore();
    texto(ctx, String(p.dia).padStart(2, '0'), cx + r, cy + r + 1, '700 ' + Math.round(r * 1.05) + 'px Fredoka', t.txt, { al: 'center', base: 'middle' });
    texto(ctx, p.titulo || t.n, cx + r * 2 + 16, cy + r + 1, '700 30px Fredoka', C.perla, { base: 'middle', max: colW - r * 2 - 20 });
  });
}

// ---------- agradecimientos ----------
export function dibujarGracias(ctx, d, im = {}) {
  ctx.clearRect(0, 0, W, H); fondo(ctx);
  arte(ctx, im.arte, { x: 0, y: 40, w: 1000, h: 1040 }, d.aj);
  corales(ctx);
  logo(ctx, im, 48, 36, 230);
  const { y: ano, m } = mesTxt(d.mes);
  // «¡Gracias!» en grande, pegatina inclinada abajo a la izquierda
  ctx.save(); ctx.translate(90, 930); ctx.rotate(-5 * Math.PI / 180);
  texto(ctx, d.titulo || '¡Gracias!', 0, 0, '400 168px "Cherry Bomb One"', C.perla, { borde: 34, sombra: 14 });
  ctx.restore();
  destello(ctx, 760, 700, 34, C.oro); destello(ctx, 820, 770, 18, C.perla); destello(ctx, 120, 690, 20, C.bioluz);
  // tarjeta con los niveles
  const x = 1060, y = 70, w = 800, h = 900;
  pegatina(ctx, x, y, w, h, 46); esquinasHud(ctx, x, y, w, h);
  chip(ctx, 'MECENAS DE ' + MESES[m].toUpperCase() + ' ' + ano, x + w / 2, y + 50, C.bioluz, C.abisal, 1, 'center');
  texto(ctx, d.frase || '', x + w / 2, y + 140, '600 30px Fredoka', C.espuma, { al: 'center', max: w - 100 });
  const niveles = (d.niveles || []).filter((n) => n && (n.nombre || (n.nombres || []).length));
  // reparte el alto: cada nivel, su cabecera y sus nombres (en 1 o 2 columnas); si no cabe, la letra se encoge
  let fs = 40; const top = y + 186, bottom = y + h - 50;
  const medir = (f) => niveles.reduce((a, n) => { const cols = n.nombres.length > 6 ? 2 : 1; return a + 70 + Math.ceil(n.nombres.length / cols) * f * 1.3 + 26; }, 0);
  while (fs > 20 && medir(fs) > bottom - top) fs -= 2;
  let cy = top;
  niveles.forEach((n, ni) => {
    const col = ni === 0 ? C.oro : ni === 1 ? C.coralP : C.bioluz;
    const cwid = chip(ctx, String(n.nombre || 'Mecenas').toUpperCase(), x + w / 2, cy, col, C.abisal, 1.15, 'center');
    if (ni === 0) { destello(ctx, x + w / 2 - cwid / 2 - 30, cy + 24, 16, C.oro); destello(ctx, x + w / 2 + cwid / 2 + 30, cy + 24, 16, C.oro); }
    cy += 70;
    const nombres = (n.nombres || []).filter(Boolean), cols = nombres.length > 6 ? 2 : 1, porCol = Math.ceil(nombres.length / cols), colW = (w - 120) / cols;
    nombres.forEach((nom, i) => {
      const c = Math.floor(i / porCol), r = i % porCol, nx = cols === 1 ? x + w / 2 : x + 60 + c * colW + colW / 2;
      texto(ctx, nom, nx, cy + r * fs * 1.3 + fs, '700 ' + fs + 'px Fredoka', ni === 0 ? C.perla : C.espuma, { al: 'center', max: colW - 20 });
    });
    cy += porCol * fs * 1.3 + 26;
  });
  texto(ctx, 'Con todo mi cariño · @KyoSumiVT 💙', x + w / 2, y + h - 34, '500 22px "M PLUS Rounded 1c"', C.espuma, { al: 'center' });
}

// Fuentes y logo (desde el repo, sin depender de Google)
const FUENTES = [['Cherry Bomb One', 'cherry-bomb-one-latin-400-normal', '400'], ['Fredoka', 'fredoka-latin-600-normal', '600'], ['Fredoka', 'fredoka-latin-700-normal', '700'],
  ['Chakra Petch', 'chakra-petch-latin-700-normal', '700'], ['M PLUS Rounded 1c', 'm-plus-rounded-1c-latin-500-normal', '500']];
let listos = null;
export function cargarRecursos() {
  if (listos) return listos;
  const fuentes = Promise.all(FUENTES.map(([n, f, w]) => new FontFace(n, 'url(' + new URL('../fonts/' + f + '.woff2', import.meta.url).href + ')', { weight: w }).load().then((x) => document.fonts.add(x)).catch(() => {})));
  const logoP = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = new URL('marca/logo/kyosumi-isologo-decorado.svg', import.meta.url).href; });
  listos = Promise.all([fuentes, logoP]).then(([, l]) => ({ logo: l }));
  return listos;
}
export { nombreMes };
