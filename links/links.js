// KyoWidgets · página de links (links/): lo que comparten la página pública y su editor en Shark Studio
// (2027/links-2027.js): los enlaces de ejemplo, los iconos y cómo se pinta la página.
// Los datos guardados vienen de la función «links» (supabase/functions/links), que solo acepta enlaces https://.

const COMANDOS = 'https://kyosharkcode.github.io/KyoWidgets/comandos.html'; // la página pública de comandos del chat

// Lo que sale si aún no se ha guardado nada (son los enlaces de los comandos del chat)
export const DEF = {
  v: 1,
  frase: 'Chica tiburón VTuber 🦈 Directos de LoL, ZZZ y gachas. ¡Te espero en el arrecife!',
  codigo: { ver: true, etiqueta: 'Código de creadora · Fortnite', texto: 'KYOSUMI' },
  grupos: [
    { titulo: 'Directos', adulto: false, enlaces: [
      { titulo: 'Twitch', sub: 'twitch.tv/kyosumivt', url: 'https://twitch.tv/kyosumivt', icono: 'directo', principal: true },
      { titulo: 'Kick', sub: 'kick.com/kyosumivt', url: 'https://kick.com/kyosumivt', icono: 'directo', principal: false }] },
    { titulo: 'Videos', adulto: false, enlaces: [
      { titulo: 'YouTube', sub: 'Videos y guías · @KyoSumiVT', url: 'https://www.youtube.com/@KyoSumiVT', icono: 'video', principal: false },
      { titulo: 'TikTok', sub: 'Clips y momentazos · @kyo.sumi', url: 'https://www.tiktok.com/@kyo.sumi', icono: 'movil', principal: false }] },
    { titulo: 'Comunidad', adulto: false, enlaces: [
      { titulo: 'Discord', sub: 'El Arrecife de Coral', url: 'https://discord.gg/gaPX3BAG5U', icono: 'chat', principal: false },
      { titulo: 'X', sub: '@KyoSharkVT', url: 'https://x.com/KyoSharkVT', icono: 'arroba', principal: false },
      { titulo: 'Comandos del chat', sub: 'Todo lo que puedes usar en el directo', url: COMANDOS, icono: 'consola', principal: false }] },
    { titulo: 'Apoya a Kyo', adulto: false, enlaces: [
      { titulo: 'Merch', sub: 'kyomerch.shop · envíos a todo el mundo', url: 'https://kyomerch.shop', icono: 'tienda', principal: false },
      { titulo: 'Donar', sub: 'Un tip para el directo', url: 'https://streamelements.com/kyosumivt/tip', icono: 'corazon', principal: false },
      { titulo: 'Regalitos', sub: 'Mi lista en Throne', url: 'https://throne.com/kyosumivt', icono: 'regalo', principal: false }] },
    { titulo: 'Extras', adulto: false, enlaces: [
      { titulo: 'Fondo animado', sub: 'Mi fondo de pantalla en Steam', url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3707221350', icono: 'imagen', principal: false }] },
    { titulo: 'Contenido +18', adulto: true, enlaces: [
      { titulo: 'X', sub: '@KyoSumiVT · cuenta +18', url: 'https://x.com/KyoSumiVT', icono: 'arroba', principal: false },
      { titulo: 'Patreon', sub: 'Contenido exclusivo', url: 'https://www.patreon.com/cw/KyoSumiVT', icono: 'estrella', principal: false },
      { titulo: 'Fansly', sub: 'Contenido exclusivo', url: 'https://fansly.com/KyoSumiVT/posts', icono: 'estrella', principal: false }] }
  ]
};

// Los de ejemplo del espacio de Namy (namy/links/): solo lo que se sabe seguro; el resto lo añade ella en su Studio
export const DEF_NAMY = {
  v: 1,
  frase: 'Reina Vampira · VTuber por diversión 🦇 ¡Bienvenida a Vampiland!',
  codigo: { ver: false, etiqueta: 'Código de creadora', texto: '' },
  grupos: [
    { titulo: 'Directos', adulto: false, enlaces: [
      { titulo: 'Twitch', sub: 'twitch.tv/namy_38', url: 'https://twitch.tv/namy_38', icono: 'directo', principal: true }] }
  ]
};

// Iconos propios (sin logos de otras marcas). El nombre es lo que se guarda; la etiqueta, lo que se ve en el editor.
export const ICONOS = {
  directo: ['Directo', '<rect x="3" y="5" width="18" height="12" rx="3"/><path d="M10 9l4 2-4 2z"/><path d="M8 21h8"/>'],
  video: ['Video', '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.5 9.5v5l4-2.5z"/>'],
  movil: ['Móvil', '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/>'],
  chat: ['Chat', '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-4 3v-3a2 2 0 0 1-2-2z"/><circle cx="9.5" cy="10.5" r=".6"/><circle cx="14.5" cy="10.5" r=".6"/>'],
  arroba: ['Arroba', '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.5 7"/>'],
  consola: ['Comandos', '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M12 15h5"/>'],
  tienda: ['Tienda', '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],
  corazon: ['Corazón', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'],
  regalo: ['Regalo', '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>'],
  estrella: ['Estrella', '<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6L12 16.2 6.6 19.2l1.3-6-4.5-4 6-.6z"/>'],
  imagen: ['Imagen', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M6 13l4-4 3 3 2-2 3 3"/>'],
  enlace: ['Enlace', '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>']
};

const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const icono = (n) => { const s = el('span', 'ico'), svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.innerHTML = (ICONOS[n] || ICONOS.enlace)[1]; s.appendChild(svg); return s; };
const flecha = () => { const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'flecha'); svg.setAttribute('viewBox', '0 0 24 24'); svg.innerHTML = '<path d="M9 6l6 6-6 6"/>'; return svg; };
const seguro = (u) => { try { return new URL(u).protocol === 'https:' ? u : ''; } catch (e) { return ''; } };

// Pinta la frase, el código y las secciones dentro de la página (los textos van como texto, nunca como HTML)
// o.mayor: si ya confirmó que tiene 18 años o más (las secciones +18 salen abiertas)
// o.alConfirmar: se llama al pulsar «Tengo 18 años o más»
// o.def: lo de ejemplo si aún no hay nada guardado (por defecto, el de Kyo)
export function pintar(d, o = {}) {
  d = d && Array.isArray(d.grupos) ? d : (o.def || DEF);
  const frase = document.getElementById('frase');
  frase.textContent = d.frase || ''; frase.hidden = !d.frase;
  const c = d.codigo || {}, cod = document.getElementById('codigo');
  cod.hidden = !(c.ver !== false && c.texto);
  document.getElementById('codigoEtiqueta').textContent = c.etiqueta || '';
  document.getElementById('codigoTexto').textContent = c.texto || '';
  cod.dataset.codigo = c.texto || '';
  cod.setAttribute('aria-label', 'Copiar el código ' + (c.texto || ''));

  const caja = document.getElementById('grupos'); caja.replaceChildren();
  d.grupos.forEach((g, gi) => {
    const enlaces = (g.enlaces || []).filter((e) => seguro(e.url));
    if (!enlaces.length) return;
    const sec = el('section', 'grupo' + (g.adulto ? ' adulto' : '')), h = el('h2', '', g.titulo || '');
    h.id = 'g' + gi; sec.setAttribute('aria-labelledby', h.id); sec.appendChild(h);
    const lista = g.adulto ? el('div', 'grupo') : sec;
    enlaces.forEach((e) => {
      const a = el('a', 'enl' + (e.principal && !g.adulto ? ' top' : '')); a.href = seguro(e.url); a.rel = 'noopener';
      const t = el('span', 'txt'); t.append(el('b', '', e.titulo || ''), el('span', '', e.sub || ''));
      a.append(icono(e.icono), t, e.principal && !g.adulto ? el('span', 'tag', 'Principal') : flecha());
      lista.appendChild(a);
    });
    if (g.adulto) {
      const av = el('div', 'aviso18'), t = el('div', 'txt'), b = el('button', '', 'Tengo 18 años o más');
      t.append(el('b', '', 'Solo para mayores de edad'), el('span', '', 'Contenido exclusivo para adultos.'));
      b.type = 'button'; av.append(icono('candado'), t, b);
      av.querySelector('svg').innerHTML = '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>';
      lista.hidden = !o.mayor; av.hidden = !!o.mayor;
      b.addEventListener('click', () => { av.hidden = true; lista.hidden = false; const p = lista.querySelector('a'); if (p) p.focus(); if (o.alConfirmar) o.alConfirmar(); });
      sec.append(av, lista);
    }
    caja.appendChild(sec);
  });
}
