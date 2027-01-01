// Shark Studio · Patreon (dibujo)
// Dos imágenes para los posts de Patreon, con la marca 2027 y tu arte del mes a la izquierda:
//   · Calendario de posts: el mes con los días que habrá post nuevo marcados por tipo, y la lista de esos posts.
//   · Agradecimientos: «¡Gracias!» y los nombres de quienes te apoyan, por nivel (el más alto, primero y en oro).
// (En los textos que se publican no se usa la palabra «mecenas»: a Kyo no le gusta.)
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
    { nombre: 'Shark Enjoyer', nombres: ['ReefRunner', 'Pecesito', 'Estrella de Mar', 'Nautilus', 'Aleta_07', 'Kelp'] }
  ]
};

const mesTxt = (iso) => { const [y, m] = String(iso || '').split('-').map(Number); return { y: y || 2027, m: (m || 1) - 1 }; };
const nombreMes = (iso) => { const { y, m } = mesTxt(iso); return MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + ' ' + y; };

// La etiqueta de arriba: para dónde es la imagen. Sin elegir (o lo guardado de antes), Patreon; «ninguna» deja solo el mes.
// n: cómo sale en el editor · txt: lo que se lee en la imagen · arch: con qué empieza el nombre del PNG
export const ETIQUETAS = {
  patreon: { n: 'Patreon', txt: 'PATREON · ', arch: 'patreon-' },
  fansly: { n: 'Fansly', txt: 'FANSLY · ', arch: 'fansly-' },
  ninguna: { n: 'Sin nombre', txt: '', arch: '' }
};
const etiquetaDe = (d) => ETIQUETAS[d.etiqueta] || ETIQUETAS.patreon;
const textoEtiqueta = (d) => etiquetaDe(d).txt + nombreMes(d.mes).toUpperCase();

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
// tu arte, apoyado abajo en el área (zoom y desplazamiento del editor). No se recorta: se desvanece.
// Hacia la tarjeta se va volviendo transparente (de «fx0» a «fx1», donde ya queda tapado por la tarjeta), y cualquier
// otro borde de la imagen que quede a la vista (arriba, a la izquierda o abajo) se funde suave con el arrecife.
function arte(ctx, img, area, aj = {}, fx0 = area.x + area.w * .7, fx1 = area.x + area.w + 200) {
  if (!img) return;
  const z = Math.max(.5, Math.min(2.5, Number(aj.zoom) || 1)), h = area.h * z, w = h * img.width / img.height;
  const x = area.x + area.w / 2 - w / 2 + (Number(aj.dx) || 0) * area.w * .5, y = area.y + area.h - h + (Number(aj.dy) || 0) * area.h * .5;
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d'); o.drawImage(img, x, y, w, h);
  o.globalCompositeOperation = 'destination-in';
  const mascara = (g) => { o.fillStyle = g; o.fillRect(0, 0, W, H); };
  // hacia la tarjeta: opaca, luego media, luego nada
  let g = o.createLinearGradient(fx0, 0, fx1, 0); g.addColorStop(0, '#000'); g.addColorStop(.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); mascara(g);
  const borde = Math.min(w, h) * .14;
  if (y > -2) { g = o.createLinearGradient(0, y, 0, y + borde); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); mascara(g); }
  if (x > -2) { g = o.createLinearGradient(x, 0, x + borde, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); mascara(g); }
  if (y + h < H + 2) { g = o.createLinearGradient(0, y + h - borde, 0, y + h); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); mascara(g); }
  ctx.drawImage(off, 0, 0);
  // una luz suave de bioluz detrás de la unión, para que el paso al arrecife no se note
  const r = ctx.createRadialGradient(fx0 + (fx1 - fx0) * .4, H * .45, 0, fx0 + (fx1 - fx0) * .4, H * .45, 520);
  r.addColorStop(0, 'rgba(58,123,213,.16)'); r.addColorStop(1, 'rgba(58,123,213,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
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
  arte(ctx, im.arte, { x: 0, y: 40, w: 860, h: 1040 }, d.aj, 560, 980);
  corales(ctx);
  logo(ctx, im, 48, 36, 230);
  const { y: ano, m } = mesTxt(d.mes), total = new Date(Date.UTC(ano, m + 1, 0)).getUTCDate();
  const posts = (d.posts || []).filter((p) => p && p.dia >= 1 && p.dia <= total).slice().sort((a, b) => a.dia - b.dia);
  const enDia = {}; posts.forEach((p) => { (enDia[p.dia] = enDia[p.dia] || []).push(p); });
  // tarjeta
  const x = 860, y = 70, w = 1000, h = 900;
  pegatina(ctx, x, y, w, h, 46); esquinasHud(ctx, x, y, w, h);
  chip(ctx, textoEtiqueta(d), x + 56, y + 50, C.bioluz, C.abisal, 1);
  // título: «Posts de» + el mes en coral
  const mesN = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1), fT = (n) => '400 ' + n + 'px "Cherry Bomb One"';
  const tam = ajustar(ctx, 'Posts de ' + mesN, fT, 84, w - 120);
  const a1 = ancho(ctx, 'Posts de ', fT(tam));
  texto(ctx, 'Posts de ', x + 56, y + 196, fT(tam), C.perla, { borde: 20, sombra: 8 });
  texto(ctx, mesN, x + 56 + a1, y + 196, fT(tam), C.coral, { borde: 20, sombra: 8 });
  // el mes en cuadrícula: los días con post, del color de su tipo
  const gx = x + 56, gy = y + 248, cw = 122, chh = 58, gap = 8;
  DIAS_C.forEach((l, i) => texto(ctx, l, gx + i * (cw + gap) + cw / 2, gy + 24, '700 22px "Chakra Petch"', C.bioluz, { al: 'center', esp: 3 }));
  const primero = (new Date(Date.UTC(ano, m, 1)).getUTCDay() + 6) % 7;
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
  arte(ctx, im.arte, { x: 0, y: 40, w: 1000, h: 1040 }, d.aj, 720, 1140);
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
  chip(ctx, textoEtiqueta(d), x + w / 2, y + 50, C.bioluz, C.abisal, 1, 'center');
  texto(ctx, d.frase || '', x + w / 2, y + 140, '600 30px Fredoka', C.espuma, { al: 'center', max: w - 100 });
  // solo los niveles con algún nombre (y los nombres vacíos fuera)
  const niveles = (d.niveles || []).map((n, i) => n && { nombre: n.nombre, nombres: (n.nombres || []).filter(Boolean), i }).filter((n) => n && n.nombres.length);
  // reparte el alto: cada nivel, su cabecera y sus nombres (en 1 o 2 columnas); si no cabe, la letra se encoge
  let fs = 40; const top = y + 186, bottom = y + h - 50;
  const medir = (f) => niveles.reduce((a, n) => { const cols = n.nombres.length > 6 ? 2 : 1; return a + 70 + Math.ceil(n.nombres.length / cols) * f * 1.3 + 26; }, 0);
  while (fs > 20 && medir(fs) > bottom - top) fs -= 2;
  let cy = top;
  niveles.forEach((n, ni) => {
    // el color va por su puesto en la lista (el nivel más alto, oro aunque este mes no salga nadie más arriba)
    const pos = n.i, col = pos === 0 ? C.oro : pos === 1 ? C.coralP : C.bioluz;
    const cwid = chip(ctx, String(n.nombre || 'Nivel').toUpperCase(), x + w / 2, cy, col, C.abisal, 1.15, 'center');
    if (pos === 0) { destello(ctx, x + w / 2 - cwid / 2 - 30, cy + 24, 16, C.oro); destello(ctx, x + w / 2 + cwid / 2 + 30, cy + 24, 16, C.oro); }
    cy += 70;
    const nombres = (n.nombres || []).filter(Boolean), cols = nombres.length > 6 ? 2 : 1, porCol = Math.ceil(nombres.length / cols), colW = (w - 120) / cols;
    nombres.forEach((nom, i) => {
      const c = Math.floor(i / porCol), r = i % porCol, nx = cols === 1 ? x + w / 2 : x + 60 + c * colW + colW / 2;
      texto(ctx, nom, nx, cy + r * fs * 1.3 + fs, '700 ' + fs + 'px Fredoka', pos === 0 ? C.perla : C.espuma, { al: 'center', max: colW - 20 });
    });
    cy += porCol * fs * 1.3 + 26;
  });
  texto(ctx, 'Con todo mi cariño · @KyoSumiVT 💙', x + w / 2, y + h - 34, '500 22px "M PLUS Rounded 1c"', C.espuma, { al: 'center' });
}

// ---------- calendario v2: solo los días con post, cada uno con su imagen ----------
// Una tarjeta pegatina por post (en una fila; con más de 5, en dos): su imagen de adelanto arriba, el día en grande,
// el día de la semana, el tipo y el texto. Sin imagen, la tarjeta muestra el icono del tipo sobre su color.
// im.posts: las imágenes de cada post, en el mismo orden que d.posts (ya ordenados por día). foco: arriba | centro | abajo
const DIAS_L = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
function cubrir(ctx, img, x, y, w, h, foco) {
  const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k;
  const fy = foco === 'abajo' ? 1 : foco === 'centro' ? .5 : .15;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * fy, iw, ih);
}
export function postsDelMes(d) {
  const { y, m } = mesTxt(d.mes), total = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return (d.posts || []).map((p, i) => Object.assign({ i }, p)).filter((p) => p && p.dia >= 1 && p.dia <= total).sort((a, b) => a.dia - b.dia);
}
export function dibujarCalendarioV2(ctx, d, im = {}) {
  ctx.clearRect(0, 0, W, H); fondo(ctx); corales(ctx);
  logo(ctx, im, 48, 30, 190);
  const { y: ano, m } = mesTxt(d.mes), posts = postsDelMes(d).slice(0, 10);
  const mesN = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1), fT = (n) => '400 ' + n + 'px "Cherry Bomb One"';
  // cabecera centrada: chip y «Posts de Enero» (el mes en coral)
  chip(ctx, textoEtiqueta(d), W / 2, 46, C.bioluz, C.abisal, 1, 'center');
  const a1 = ancho(ctx, 'Posts de ', fT(96)), a2 = ancho(ctx, mesN, fT(96)), x0 = W / 2 - (a1 + a2) / 2;
  texto(ctx, 'Posts de ', x0, 192, fT(96), C.perla, { borde: 22, sombra: 9 });
  texto(ctx, mesN, x0 + a1, 192, fT(96), C.coral, { borde: 22, sombra: 9 });
  destello(ctx, x0 - 44, 140, 22, C.oro); destello(ctx, x0 + a1 + a2 + 44, 150, 16, C.perla);
  if (!posts.length) { texto(ctx, 'Añade los posts del mes', W / 2, 560, '700 40px Fredoka', C.espuma, { al: 'center' }); return; }
  // reparto: una fila hasta 5 tarjetas; si hay más, dos filas
  const filas = posts.length > 5 ? 2 : 1, porFila = Math.ceil(posts.length / filas), gap = 34, mx = 80;
  const cw = Math.min(380, (W - mx * 2 - gap * (porFila - 1)) / porFila), top = 262, altoT = (1000 - top - (filas - 1) * 30) / filas, ch = Math.min(filas === 1 ? 680 : 345, altoT);
  posts.forEach((p, k) => {
    const fila = Math.floor(k / porFila), enFila = Math.min(porFila, posts.length - fila * porFila), col = k - fila * porFila;
    const xs = W / 2 - (enFila * cw + (enFila - 1) * gap) / 2, x = xs + col * (cw + gap), y = top + fila * (ch + 30);
    const t = TIPOS[p.tipo] || TIPOS.otro, img = (im.posts || [])[p.i], f = new Date(Date.UTC(ano, m, p.dia)), kk = ch / 680;
    ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.rotate(((k % 2 ? 1 : -1) * 1.4) * Math.PI / 180); ctx.translate(-(x + cw / 2), -(y + ch / 2));
    pegatina(ctx, x, y, cw, ch, 36, Math.max(.7, kk));
    // la imagen (o el icono del tipo), dentro de la tarjeta y con las esquinas redondeadas
    const pad = 16, ih = ch * (filas === 1 ? .66 : .56), ix = x + pad, iy = y + pad, iw = cw - pad * 2;
    ctx.save(); forma(ctx, ix, iy, iw, ih, 24); ctx.clip();
    if (img) {
      cubrir(ctx, img, ix, iy, iw, ih, p.foco);
      const g = ctx.createLinearGradient(0, iy + ih * .55, 0, iy + ih); g.addColorStop(0, 'rgba(17,26,71,0)'); g.addColorStop(1, 'rgba(17,26,71,.9)'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
    } else {
      const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, C.indigo); g.addColorStop(1, C.abisal2); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
      icono(ctx, t.ico, ix + iw / 2, iy + ih / 2, Math.min(iw, ih) * .38, t.col);
    }
    ctx.restore();
    ctx.save(); forma(ctx, ix, iy, iw, ih, 24); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(111,227,240,.35)'; ctx.stroke(); ctx.restore();
    // el día: pegatina redonda del color del tipo, montada sobre el borde de la imagen
    const r = Math.max(36, 54 * kk), cx = ix + r + 14, cy = iy + ih;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy + 6 * kk, r, 0, Math.PI * 2); ctx.fillStyle = C.abisal; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.lineWidth = 12 * Math.max(.7, kk); ctx.strokeStyle = C.abisal; ctx.stroke(); ctx.lineWidth = 6 * Math.max(.7, kk); ctx.strokeStyle = C.perla; ctx.stroke(); ctx.fillStyle = t.col; ctx.fill(); ctx.restore();
    texto(ctx, String(p.dia).padStart(2, '0'), cx, cy + 2, '700 ' + Math.round(r * 1.02) + 'px Fredoka', t.txt, { al: 'center', base: 'middle' });
    texto(ctx, DIAS_L[f.getUTCDay()].toUpperCase(), cx + r + 14, cy + 8 * kk, '700 ' + Math.round(Math.max(15, 20 * kk)) + 'px "Chakra Petch"', C.bioluz, { base: 'middle', esp: 3, max: iw - r * 2 - 30 });
    // el tipo y el texto del post, abajo
    const tx = x + pad + 6, ty = cy + r + 22 * kk;
    const tt = p.titulo || t.n, fs = ajustar(ctx, tt, (n) => '700 ' + n + 'px Fredoka', Math.round(Math.max(24, 38 * kk)), cw - pad * 2 - 12, 18);
    const lineas = partir(ctx, tt, '700 ' + fs + 'px Fredoka', cw - pad * 2 - 12, 2);
    lineas.forEach((l, j) => texto(ctx, l, tx, ty + fs * .85 + j * fs * 1.12, '700 ' + fs + 'px Fredoka', C.perla));
    texto(ctx, t.n.toUpperCase(), tx, y + ch - 24 * Math.max(.7, kk), '700 ' + Math.round(Math.max(14, 18 * kk)) + 'px "Chakra Petch"', t.col === C.perla ? C.espuma : t.col, { esp: 3, max: cw - pad * 2 });
    ctx.restore();
  });
}
// parte un texto en líneas que quepan (como mucho «n»; la última se acorta con …)
function partir(ctx, t, fuente, max, n) {
  const pal = String(t).split(/\s+/).filter(Boolean), out = []; let l = '';
  for (const w of pal) { const pr = l ? l + ' ' + w : w; if (ancho(ctx, pr, fuente) <= max || !l) l = pr; else { out.push(l); l = w; } }
  if (l) out.push(l);
  if (out.length > n) { out.length = n; let u = out[n - 1] + '…'; while (u.length > 2 && ancho(ctx, u, fuente) > max) u = u.slice(0, -2) + '…'; out[n - 1] = u; }
  return out;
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

// =====================================================================
// Editor (Shark Studio → Crear → Patreon)
// Dos piezas: el calendario de posts del mes y los agradecimientos. Cada una con su arte (de serie o tuyo, con
// tamaño y posición), sus datos y la descarga en PNG. Se guarda en este navegador; tu imagen, en IndexedDB
// (entra en la copia de seguridad).
// =====================================================================
const CLAVE = 'kyo_patreon_2027';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };
const bajar = (blob, nombre) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
function toast(t, ms = 3200) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }
const bd = () => new Promise((res) => { try { const r = indexedDB.open('kyo_estudio', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagenes'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const bdLeer = async (k) => { const db = await bd(); if (!db) return null; return new Promise((res) => { try { const q = db.transaction('imagenes').objectStore('imagenes').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); };
const bdPoner = async (k, v) => { const db = await bd(); if (!db) return; await new Promise((res) => { try { const tx = db.transaction('imagenes', 'readwrite'); tx.objectStore('imagenes').put(v, k); tx.oncomplete = res; tx.onerror = res; } catch (e) { res(); } }); };
const blobAImagen = (b) => new Promise((res) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
const cargarImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

// arte de serie (2027) y la clave de la imagen propia de cada pieza
const SERIE = { sonrisa: ['3D · sonrisa', 'marca/personaje/kyo-3d-sonrisa.webp'], guino: ['3D · guiño', 'marca/personaje/kyo-3d-guino.webp'], banner: ['3D · banner', 'marca/personaje/kyo-3d-banner.webp'], piruleta: ['Dibujo · piruleta', 'marca/personaje/kyo-piruleta.webp'] };
const PROPIA = { cal: 'patreon-calendario', gracias: 'patreon-gracias' };
const AJ0 = { zoom: 1, dx: 0, dy: 0 };
// el mes que viene (lo normal es preparar el calendario antes de que empiece)
const mesQueViene = () => { const h = new Date(), d = new Date(h.getFullYear(), h.getMonth() + 1, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const diasDelMes = (iso) => { const { y, m } = mesTxt(iso); return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); };
// los posts de siempre: 1 calendario, 5 fotos, 10 y 20 videos, y el último día los agradecimientos
const nuevoId = () => Math.random().toString(36).slice(2, 10);
const plantillaPosts = (iso) => [
  { dia: 1, tipo: 'calendario', titulo: 'Calendario del mes' }, { dia: 5, tipo: 'fotos', titulo: 'Set de fotos del mes' },
  { dia: 10, tipo: 'video', titulo: 'Video 1' }, { dia: 20, tipo: 'video', titulo: 'Video 2' }, { dia: diasDelMes(iso), tipo: 'gracias', titulo: 'Agradecimientos' }]
  .map((p) => Object.assign({ id: nuevoId(), foco: 'arriba' }, p));
// la imagen de cada post (calendario «Solo los posts») va en IndexedDB con esta clave
const clavePost = (id) => 'patreon-post-' + id;
const FOCOS = [['arriba', 'Arriba'], ['centro', 'Centro'], ['abajo', 'Abajo']];

let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#patreonApp');
  const mes0 = mesQueViene();
  const st = Object.assign({
    pieza: 'cal',
    cal: { mes: mes0, diseno: 'posts', posts: plantillaPosts(mes0), arte: 'sonrisa', aj: {} },
    gracias: { mes: mes0, titulo: '¡Gracias!', frase: 'por hacer posible el arrecife', niveles: [{ nombre: 'Apex Shark', nombres: [] }, { nombre: 'Shark Enjoyer', nombres: [] }], arte: 'guino', aj: {} }
  }, leer() || {});
  // lo guardado antes de la v2: sin diseño (pasa a «Solo los posts») y posts sin id
  st.cal.diseno = st.cal.diseno || 'posts';
  st.cal.posts = (st.cal.posts || []).map((p) => Object.assign({ id: nuevoId(), foco: 'arriba' }, p));
  let recursos = null; const imgs = {}, propias = {}, deposts = {};
  const v2 = () => st.pieza === 'cal' && st.cal.diseno !== 'mes';
  const P = () => st[st.pieza];
  const opArte = (sel) => Object.entries(SERIE).map(([k, [n]]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + n + '</option>').join('') + '<option value="propia"' + (sel === 'propia' ? ' selected' : '') + '>Mi imagen (subida)</option>';
  const opTipos = (sel) => Object.entries(TIPOS).map(([k, t]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + t.n + '</option>').join('');

  app.innerHTML =
    '<div class="chips" id="paPiezas" role="radiogroup" aria-label="Pieza"><label><input type="radio" name="paPieza" value="cal">📅 Calendario de posts</label><label><input type="radio" name="paPieza" value="gracias">💙 Agradecimientos</label></div>' +
    '<div class="hz27">' +
      '<div class="hz27-izq">' +
        '<section class="hz27-card"><h2>🗓️ El mes</h2><div class="hz27-fila"><label class="hz27-campo"><span>Mes</span><input type="month" id="paMes"></label></div>' +
          '<p class="nota" id="paEtiquetaNota">La etiqueta de arriba: para descargar las dos versiones, cámbiala y vuelve a descargar.</p>' +
          '<div class="chips" id="paEtiqueta" role="radiogroup" aria-label="Etiqueta de la imagen" aria-describedby="paEtiquetaNota">' + Object.entries(ETIQUETAS).map(([k, e]) => '<label><input type="radio" name="paEtiqueta" value="' + k + '">' + e.n + '</label>').join('') + '</div></section>' +
        '<section class="hz27-card" id="paCalCard"><h2>📌 Los posts</h2>' +
          '<div class="chips" id="paDiseno" role="radiogroup" aria-label="Diseño del calendario"><label><input type="radio" name="paDiseno" value="posts">🃏 Solo los posts (con imagen)</label><label><input type="radio" name="paDiseno" value="mes">🗓️ Mes completo</label></div>' +
          '<p class="nota" id="paPostsNota"></p>' +
          '<input type="file" id="paPostArchivo" accept="image/png,image/webp,image/jpeg" hidden>' +
          '<div id="paPosts" class="hz27-dias"></div>' +
          '<div class="acciones"><button class="btn" type="button" id="paMas">＋ Añadir post</button><button class="btn" type="button" id="paPlantilla">↺ Los de siempre</button></div></section>' +
        '<section class="hz27-card" id="paGraCard" hidden><h2>💙 Los agradecimientos</h2>' +
          '<div class="hz27-fila"><label class="hz27-campo"><span>Título</span><input type="text" id="paTitulo" maxlength="20"></label><label class="hz27-campo"><span>Frase de debajo</span><input type="text" id="paFrase" maxlength="60"></label></div>' +
          '<p class="nota">Un nombre por línea. El primer nivel sale arriba y en oro.</p>' +
          '<div id="paNiveles" class="hz27-dias"></div>' +
          '<div class="acciones"><button class="btn" type="button" id="paNivel">＋ Añadir nivel</button></div></section>' +
        '<section class="hz27-card" id="paArteCard"><h2>🦈 Tu arte</h2>' +
          '<div class="hz27-fila"><label class="hz27-campo"><span>Imagen</span><select id="paArte"></select></label>' +
          '<div class="acciones"><button class="btn" type="button" id="paSubir">📁 Subir la mía</button><input type="file" id="paArchivo" accept="image/png,image/webp,image/jpeg" hidden></div></div>' +
          '<p class="nota">Cada pieza recuerda la suya. Se queda guardada en este navegador (y entra en la copia de seguridad).</p>' +
          '<div class="hz27-ajustes">' +
            '<label class="hz27-campo"><span>Tamaño</span><input type="range" min="50" max="250" step="1" data-aj="zoom"></label>' +
            '<label class="hz27-campo"><span>Izquierda · derecha</span><input type="range" min="-100" max="100" step="1" data-aj="dx"></label>' +
            '<label class="hz27-campo"><span>Arriba · abajo</span><input type="range" min="-100" max="100" step="1" data-aj="dy"></label>' +
            '<button class="btn" type="button" id="paAjReset">↺ Posición de serie</button></div></section>' +
      '</div>' +
      '<div class="hz27-der"><div class="hz27-lienzo"><canvas id="paCanvas" width="' + W + '" height="' + H + '" role="img" aria-label="Vista previa de la imagen de Patreon"></canvas></div>' +
        '<div class="acciones"><button class="btn pri" type="button" id="paPng">⬇ Descargar PNG (1920 × 1080)</button></div></div>' +
    '</div>';

  const pintarPosts = () => {
    $('#paPosts', app).innerHTML = st.cal.posts.map((p, i) => '<div class="hz27-dia on" data-i="' + i + '"><div class="hz27-fila">' +
      '<label class="hz27-campo hz27-hora"><span>Día</span><input type="number" min="1" max="31" data-k="dia" value="' + esc(p.dia) + '"></label>' +
      '<label class="hz27-campo"><span>Tipo</span><select data-k="tipo">' + opTipos(p.tipo) + '</select></label>' +
      '<label class="hz27-campo"><span>Texto</span><input type="text" maxlength="28" data-k="titulo" value="' + esc(p.titulo) + '"></label>' +
      '<button class="btn" type="button" data-quita aria-label="Quitar este post">✕</button></div>' +
      (st.cal.diseno !== 'mes' ? '<div class="hz27-fila"><button class="btn" type="button" data-img>' + (p.img ? '🖼️ Cambiar imagen' : '📁 Subir imagen') + '</button>' +
        (p.img ? '<label class="hz27-campo hz27-hora"><span>Encuadre</span><select data-k="foco">' + FOCOS.map(([v, n]) => '<option value="' + v + '"' + ((p.foco || 'arriba') === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><button class="btn" type="button" data-sinimg>Quitar imagen</button>' : '') + '</div>' : '') +
      '</div>').join('') || '<p class="nota">Sin posts: añade uno.</p>';
    $('#paPostsNota', app).textContent = st.cal.diseno !== 'mes'
      ? 'Una tarjeta por post, con su imagen de adelanto (sin imagen, sale el icono del tipo). Se ordenan solos por día; con más de 5, en dos filas.'
      : 'El mes entero, con los días de post marcados por el color de su tipo, y la lista debajo.';
    app.querySelectorAll('input[name=paDiseno]').forEach((r) => { r.checked = r.value === (st.cal.diseno === 'mes' ? 'mes' : 'posts'); });
  };
  const pintarNiveles = () => {
    $('#paNiveles', app).innerHTML = st.gracias.niveles.map((n, i) => '<div class="hz27-dia on" data-n="' + i + '"><div class="hz27-fila">' +
      '<label class="hz27-campo"><span>Nivel</span><input type="text" maxlength="24" data-nk="nombre" value="' + esc(n.nombre) + '"></label>' +
      '<button class="btn" type="button" data-sube aria-label="Subir este nivel">↑</button><button class="btn" type="button" data-quitan aria-label="Quitar este nivel">✕</button></div>' +
      '<label class="hz27-campo"><span>Nombres (' + n.nombres.filter(Boolean).length + ')</span><textarea rows="4" data-nk="nombres">' + esc(n.nombres.join('\n')) + '</textarea></label></div>').join('');
  };
  const pintarAjustes = () => {
    const a = Object.assign({}, AJ0, P().aj || {});
    app.querySelectorAll('[data-aj]').forEach((r) => { r.value = Math.round(a[r.dataset.aj] * 100); });
    $('#paArte', app).innerHTML = opArte(P().arte);
  };
  const pintarTodo = () => {
    app.querySelectorAll('input[name=paPieza]').forEach((r) => { r.checked = r.value === st.pieza; });
    app.querySelectorAll('input[name=paEtiqueta]').forEach((r) => { r.checked = ETIQUETAS[r.value] === etiquetaDe(P()); });
    $('#paCalCard', app).hidden = st.pieza !== 'cal'; $('#paGraCard', app).hidden = st.pieza !== 'gracias';
    $('#paArteCard', app).hidden = v2(); // en «Solo los posts» cada post lleva su imagen
    $('#paMes', app).value = P().mes; $('#paTitulo', app).value = st.gracias.titulo || ''; $('#paFrase', app).value = st.gracias.frase || '';
    pintarPosts(); pintarNiveles(); pintarAjustes(); cargarArte();
  };
  async function imagenDe(pieza) {
    const p = st[pieza];
    if (p.arte === 'propia') {
      if (!propias[pieza]) { const b = await bdLeer(PROPIA[pieza]); if (b instanceof Blob) propias[pieza] = await blobAImagen(b); }
      return propias[pieza] || null;
    }
    const s = SERIE[p.arte]; if (!s) return null;
    if (!imgs[p.arte]) imgs[p.arte] = await cargarImg(new URL(s[1], import.meta.url).href);
    return imgs[p.arte];
  }
  async function imagenPost(p) {
    if (!p.img) return null;
    if (!(p.id in deposts)) { const b = await bdLeer(clavePost(p.id)); deposts[p.id] = b instanceof Blob ? await blobAImagen(b) : null; }
    return deposts[p.id];
  }
  const dibujar = async (cv, pieza) => {
    const ctx = cv.getContext('2d'), d = Object.assign({}, st[pieza], { aj: Object.assign({}, AJ0, st[pieza].aj || {}) });
    if (pieza === 'cal' && st.cal.diseno !== 'mes') {
      const posts = await Promise.all(st.cal.posts.map(imagenPost));
      return dibujarCalendarioV2(ctx, d, Object.assign({}, recursos || {}, { posts }));
    }
    const im = Object.assign({}, recursos || {}, { arte: await imagenDe(pieza) });
    if (pieza === 'cal') dibujarCalendario(ctx, d, im); else dibujarGracias(ctx, d, im);
  };
  let tD; const redibujar = () => { guardar(st); clearTimeout(tD); tD = setTimeout(() => dibujar($('#paCanvas', app), st.pieza), 60); };
  async function cargarArte() { await imagenDe(st.pieza); redibujar(); }

  // ---------- eventos ----------
  $('#paPiezas', app).addEventListener('change', (e) => { st.pieza = e.target.value; pintarTodo(); });
  $('#paMes', app).addEventListener('change', (e) => { if (!e.target.value) return; P().mes = e.target.value; redibujar(); });
  $('#paEtiqueta', app).addEventListener('change', (e) => { P().etiqueta = e.target.value; redibujar(); });
  $('#paPosts', app).addEventListener('input', (e) => {
    const f = e.target.closest('[data-i]'), k = e.target.dataset.k; if (!f || !k) return;
    const p = st.cal.posts[+f.dataset.i];
    if (k === 'dia') p.dia = Math.max(1, Math.min(31, Number(e.target.value) || 1));
    else if (k === 'tipo') { const viejo = TIPOS[p.tipo]; p.tipo = e.target.value; if (!p.titulo || (viejo && p.titulo === viejo.n)) { p.titulo = TIPOS[p.tipo].n; f.querySelector('[data-k=titulo]').value = p.titulo; } }
    else p[k] = e.target.value;
    redibujar();
  });
  $('#paDiseno', app).addEventListener('change', (e) => { st.cal.diseno = e.target.value; pintarTodo(); });
  let postSubiendo = null;
  $('#paPosts', app).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.closest('[data-i]').dataset.i, p = st.cal.posts[i];
    if (b.matches('[data-quita]')) { st.cal.posts.splice(i, 1); pintarPosts(); redibujar(); }
    else if (b.matches('[data-img]')) { postSubiendo = p; $('#paPostArchivo', app).click(); }
    else if (b.matches('[data-sinimg]')) { p.img = false; delete deposts[p.id]; pintarPosts(); redibujar(); }
  });
  $('#paPostArchivo', app).addEventListener('change', async (e) => {
    const f = e.target.files[0], p = postSubiendo; e.target.value = ''; postSubiendo = null; if (!f || !p) return;
    if (f.size > 15 * 1048576) { toast('La imagen pesa demasiado (más de 15 MB).'); return; }
    const i = await blobAImagen(f); if (!i) { toast('No pude abrir esa imagen.'); return; }
    await bdPoner(clavePost(p.id), f); deposts[p.id] = i; p.img = true; p.foco = p.foco || 'arriba';
    pintarPosts(); redibujar(); toast('¡Imagen del día ' + p.dia + ' lista! Si se corta la cara, cambia el encuadre 🦈');
  });
  $('#paMas', app).addEventListener('click', () => {
    if (st.cal.posts.length >= 12) return toast('Como mucho 12 posts al mes.');
    const ult = st.cal.posts.reduce((a, p) => Math.max(a, p.dia), 0);
    st.cal.posts.push({ id: nuevoId(), foco: 'arriba', dia: Math.min(diasDelMes(st.cal.mes), ult + 1 || 1), tipo: 'otro', titulo: 'Post' }); pintarPosts(); redibujar();
  });
  $('#paPlantilla', app).addEventListener('click', () => {
    const antes = st.cal.posts; st.cal.posts = plantillaPosts(st.cal.mes).map((p) => { const v = antes.find((a) => a.dia === p.dia && a.img); return v ? Object.assign(p, { id: v.id, img: true, foco: v.foco }) : p; }); pintarPosts(); redibujar(); toast('Los posts de siempre, con el último día del mes para los agradecimientos.'); });
  $('#paTitulo', app).addEventListener('input', (e) => { st.gracias.titulo = e.target.value; redibujar(); });
  $('#paFrase', app).addEventListener('input', (e) => { st.gracias.frase = e.target.value; redibujar(); });
  $('#paNiveles', app).addEventListener('input', (e) => {
    const f = e.target.closest('[data-n]'), k = e.target.dataset.nk; if (!f || !k) return;
    const n = st.gracias.niveles[+f.dataset.n];
    if (k === 'nombres') { n.nombres = e.target.value.split('\n').map((x) => x.trim()).slice(0, 60); const sp = f.querySelector('.hz27-campo:last-child span'); if (sp) sp.textContent = 'Nombres (' + n.nombres.filter(Boolean).length + ')'; }
    else n.nombre = e.target.value;
    redibujar();
  });
  $('#paNiveles', app).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.closest('[data-n]').dataset.n, L = st.gracias.niveles;
    if (b.matches('[data-quitan]')) L.splice(i, 1); else if (b.matches('[data-sube]') && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
    pintarNiveles(); redibujar();
  });
  $('#paNivel', app).addEventListener('click', () => { if (st.gracias.niveles.length >= 5) return toast('Como mucho 5 niveles.'); st.gracias.niveles.push({ nombre: 'Nuevo nivel', nombres: [] }); pintarNiveles(); redibujar(); });
  $('#paArte', app).addEventListener('change', (e) => { P().arte = e.target.value; if (P().arte === 'propia' && !propias[st.pieza]) $('#paArchivo', app).click(); cargarArte(); });
  $('#paSubir', app).addEventListener('click', () => $('#paArchivo', app).click());
  $('#paArchivo', app).addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > 15 * 1048576) { toast('La imagen pesa demasiado (más de 15 MB).'); return; }
    const i = await blobAImagen(f); if (!i) { toast('No pude abrir esa imagen.'); return; }
    propias[st.pieza] = i; await bdPoner(PROPIA[st.pieza], f);
    P().arte = 'propia'; P().aj = {}; pintarAjustes(); cargarArte(); toast('¡Imagen lista! Ajusta el tamaño y la posición si hace falta 🦈');
  });
  app.querySelector('.hz27-ajustes').addEventListener('input', (e) => { const k = e.target.dataset.aj; if (!k) return; P().aj = Object.assign({}, AJ0, P().aj || {}, { [k]: Number(e.target.value) / 100 }); redibujar(); });
  $('#paAjReset', app).addEventListener('click', () => { P().aj = {}; pintarAjustes(); redibujar(); });
  $('#paPng', app).addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; await dibujar(cv, st.pieza);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    bajar(blob, etiquetaDe(P()).arch + (st.pieza === 'cal' ? 'calendario' : 'agradecimientos') + '-' + P().mes + '.png'); b.disabled = false; toast('¡Imagen descargada! 💙');
  });

  pintarTodo();
  cargarRecursos().then((r) => { recursos = r; redibujar(); });
}
window.kyoPatreon27 = { abrir, dibujarCalendario, dibujarGracias };
