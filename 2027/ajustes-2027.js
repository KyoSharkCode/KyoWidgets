// Shark Studio · Ajustes: conexiones (Spotify, el bot del espacio y el canal), copia de seguridad y acceso.
// Usa las funciones de Supabase de siempre
// (spotify-auth, twitch-bot-auth, twitch-bot-decir, twitch-bot-subscribe): lo conectado en el Estudio 2026 sigue conectado.
// Sirve para cualquier espacio: el nombre del bot y del canal llegan de twitch-bot-auth (?estado=1 → espacio),
// y si una versión antigua de la función no los manda, se usan los de Kyo.
// Las copias tienen el mismo formato que las del Estudio 2026 (app "kyo-estudio"): las antiguas se restauran aquí.

const $ = (s, r = document) => r.querySelector(s);
const K = window.KYO || {};
const FN = (n) => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fecha = (d) => new Date(d).toLocaleString('es', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function toast(t, ms = 3600) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }

// nombres del espacio (se actualizan con la respuesta de twitch-bot-auth)
const ESP = { bot: 'AletaBot', canal: 'KyoSumiVT', emoji: '🦈' };

const errCodigo = (d) => d.error === 'bloqueado' ? 'Demasiados intentos fallidos. Espera ' + Math.ceil((d.espera || 60) / 60) + ' min y vuelve a probar.'
  : d.error === 'google' ? 'Tu sesión de Google no llegó. Recarga la página y vuelve a entrar.'
  : d.error === 'no_permitido' ? 'Esa cuenta de Google no tiene acceso al Estudio.'
  : d.error === 'sesion' ? 'Tu sesión caducó. Vuelve a entrar con Google.'
  : d.error === 'clave' ? 'No se pudo comprobar el acceso.'
  : 'No se pudo comprobar el acceso (' + (d.error || 'sin respuesta') + ').';
const ERR_ACCESO = ['clave', 'bloqueado', 'falta_intentos', 'falta_KYO_SETUP_KEY', 'google', 'no_permitido', 'sesion'];
const post = (fn, cuerpo) => fetch(FN(fn), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, HDR), body: JSON.stringify(Object.assign({ clave: leer('kyo_codigo') || '' }, cuerpo || {})) }).then((r) => r.json());
const volver = () => location.href.split('#')[0];

// Vuelta de Spotify o Twitch (#spotify=ok, #bot=error-…, #canal=ok): panel.js la guarda en window.kyoVuelta
function textoVuelta(v) {
  const e = v.estado;
  const comun = { 'error-cancelado': 'Cancelaste el permiso.', 'error-tabla': 'No se pudo guardar: ejecuta 01_setup.sql en Supabase.', 'error-usuario': 'Twitch no devolvió la cuenta. Inténtalo otra vez.' };
  if (v.que === 'spotify') return { ok: '¡Spotify conectado! 🎵', 'error-spotify': 'Spotify no aceptó la conexión: revisa que la Redirect URI de tu app sea exacta.' }[e] || comun[e] || e;
  if (v.que === 'bot') return { ok: '¡' + ESP.bot + ' conectada! ' + ESP.emoji, 'error-twitch': 'Twitch no aceptó la conexión: revisa que la Redirect URL de tu app sea exacta.' }[e] || comun[e] || e;
  return { ok: '¡Tu canal está conectado! Ya puedes hacer predicciones y clips 🔮', 'error-cuenta': 'Esa no es la cuenta de ' + ESP.canal + ': cambia de cuenta en Twitch y vuelve a intentarlo.', 'error-twitch': 'Twitch no aceptó la conexión: revisa que la Redirect URL de tu app sea exacta.' }[e] || comun[e] || e;
}

function tarjetas() {
  // dos columnas que se rellenan por separado (sin huecos entre tarjetas de distinta altura);
  // en el móvil quedan una debajo de otra en este mismo orden
  return '<div class="aj27-col">' +
    '<section class="aj27" aria-labelledby="ajSpotT"><h2 id="ajSpotT">🎵 Spotify</h2>' +
    '<p class="aj27-estado" id="ajSpotE"><i></i><span>Comprobando…</span></p><p class="nota" id="ajSpotN"></p>' +
    '<div class="acciones"><button class="btn pri" type="button" id="ajSpotB">Conectar Spotify</button><button class="btn" type="button" id="ajSpotR">Comprobar de nuevo</button></div>' +
    '<p class="nota">Para el widget de la canción que suena. Se conecta una sola vez; el permiso se guarda en una tabla privada de tu Supabase.</p></section>' +

    '<section class="aj27" aria-labelledby="ajBotT"><h2 id="ajBotT"><span data-esp="emoji">🦈</span> <span data-esp="bot">AletaBot</span></h2>' +
    '<p class="aj27-estado" id="ajBotE"><i></i><span>Comprobando…</span></p><p class="nota" id="ajBotN"></p>' +
    '<div class="acciones"><button class="btn pri" type="button" id="ajBotB">Conectar</button><button class="btn" type="button" id="ajBotR">Comprobar de nuevo</button></div>' +
    '<div class="aj27-extra" id="ajBotX" hidden>' +
    '<label class="aj27-campo"><span>Mensaje de prueba</span><input type="text" id="ajBotMsg" maxlength="480" placeholder="Escribe algo para el chat…"></label>' +
    '<div class="acciones"><button class="btn" type="button" id="ajBotDecir">Enviar al chat</button><button class="btn pri" type="button" id="ajBotOir">🎧 Activar escucha 24/7</button></div></div>' +
    '<p class="nota">Se conecta una sola vez, entrando en Twitch con la cuenta de <b data-esp="bot">AletaBot</b> (no con la tuya). Antes tiene que ser moderadora de tu canal: escribe <code>/mod <span data-esp="bot">AletaBot</span></code> en tu chat.</p></section>' +
    '</div><div class="aj27-col">' +

    '<section class="aj27" aria-labelledby="ajCanT"><h2 id="ajCanT">🔮 Tu canal</h2>' +
    '<p class="aj27-estado" id="ajCanE"><i></i><span>Comprobando…</span></p><p class="nota" id="ajCanN"></p>' +
    '<div class="acciones"><button class="btn pri" type="button" id="ajCanB">Conectar mi canal</button></div>' +
    '<p class="nota">Para abrir predicciones con los puntos del canal y para que <code>!clip</code> cree los clips a tu nombre. Esta vez entra en Twitch con <b data-esp="canal">KyoSumiVT</b>. Solo pide permiso para predicciones y clips.</p></section>' +

    '<section class="aj27" aria-labelledby="ajCopT"><h2 id="ajCopT">💾 Copia de seguridad</h2>' +
    '<p class="nota">Guarda en un archivo todo lo que el Estudio recuerda en este navegador: ajustes de los widgets, animaciones y anuncios, paneles, fondos, músicas e imágenes propias. Si cambias de navegador o se borran los datos, lo recuperas con «Restaurar». Las copias del Estudio 2026 también se restauran aquí. Tu acceso no se guarda en la copia.</p>' +
    '<label class="aj27-check"><input type="checkbox" id="ajCopImg" checked> Incluir mis imágenes (fotos de merch, avatar…)</label>' +
    '<div class="acciones"><button class="btn pri" type="button" id="ajCopB">⬇ Descargar copia</button><button class="btn" type="button" id="ajResB">⬆ Restaurar copia…</button><input type="file" id="ajResF" accept=".json,application/json" hidden></div>' +
    '<div class="aj27-confirma" id="ajResC" hidden><p class="nota" id="ajResTxt"></p><div class="acciones"><button class="btn pri" type="button" id="ajResSi">Restaurar ahora</button><button class="btn" type="button" id="ajResNo">Cancelar</button></div></div>' +
    '<p class="nota" id="ajCopU"></p></section>' +

    '<section class="aj27" aria-labelledby="ajAccT"><h2 id="ajAccT">🔐 Acceso</h2>' +
    '<p class="nota" id="ajAccE">Comprobando…</p><p class="nota" id="ajAccN"></p>' +
    '<div class="acciones"><button class="btn" type="button" id="ajSalir">Cerrar sesión en este navegador</button></div></section>' +

    // solo sale si esta cuenta también puede entrar en otro estudio (Kyo en el de Namy)
    '<section class="aj27" aria-labelledby="ajOtrT" id="ajOtr" hidden><h2 id="ajOtrT">🏰 Otros estudios</h2>' +
    '<p class="nota">Tu cuenta también tiene acceso a estos estudios de Shark Studio. Al cambiar, todo pasa a usar los datos, el bot y los widgets de ese estudio.</p>' +
    '<div class="acciones" id="ajOtrL" data-sin-nombres></div></section></div>';
}

function pintarEstado(id, ok, txt) { const el = $(id); el.classList.toggle('ok', ok === true); el.classList.toggle('bad', ok === false); $('span', el).textContent = txt; }
function pintarNombres(app) { app.querySelectorAll('[data-esp]').forEach((el) => { el.textContent = ESP[el.dataset.esp]; }); }

async function comprobarSpotify() {
  try {
    const d = await fetch(FN('spotify-auth') + '?estado=1').then((r) => r.json());
    const ok = !!d.conectado;
    pintarEstado('#ajSpotE', ok, ok ? 'Conectado' : 'Sin conectar');
    $('#ajSpotN').textContent = !d.secretos ? 'Faltan secretos en Supabase (SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET o KYO_SETUP_KEY).'
      : !d.tabla ? 'Falta ejecutar el archivo 01_setup.sql en el SQL Editor.'
      : ok ? 'Conectado desde el ' + fecha(d.desde) + '.' : 'Pulsa «Conectar Spotify» y acepta en la ventana de Spotify.';
    $('#ajSpotB').textContent = ok ? 'Volver a conectar' : 'Conectar Spotify';
  } catch (e) {
    pintarEstado('#ajSpotE', false, 'No responde');
    $('#ajSpotN').textContent = 'No encuentro la función spotify-auth. ¿Está creada con ese nombre y con «Verify JWT» desactivado?';
  }
}

async function comprobarBot(app) {
  try {
    const d = await fetch(FN('twitch-bot-auth') + '?estado=1').then((r) => r.json());
    if (d.espacio) { ESP.bot = d.espacio.bot || ESP.bot; ESP.canal = d.espacio.canal || ESP.canal; ESP.emoji = d.espacio.emoji || ESP.emoji; pintarNombres(app); }
    const ok = !!d.conectado;
    pintarEstado('#ajBotE', ok, ok ? 'Conectada' : 'Sin conectar');
    $('#ajBotN').textContent = !d.secretos ? 'Faltan secretos en Supabase (TWITCH_CLIENT_SECRET o KYO_SETUP_KEY).'
      : ok ? 'Conectada como ' + (d.cuenta || ESP.bot) + ' desde el ' + fecha(d.desde) + '.'
      : 'Entra en Twitch con la cuenta de ' + ESP.bot + ' y pulsa «Conectar ' + ESP.bot + '».';
    $('#ajBotB').textContent = ok ? 'Volver a conectar' : 'Conectar ' + ESP.bot;
    $('#ajBotX').hidden = !ok;
    const c = d.canal || {};
    pintarEstado('#ajCanE', !!c.conectado, c.conectado ? 'Conectado' : 'Sin conectar');
    $('#ajCanN').textContent = c.conectado ? 'Conectado como ' + (c.cuenta || ESP.canal) + ' desde el ' + fecha(c.desde) + '.'
      : 'Entra en Twitch con la cuenta de ' + ESP.canal + ' y pulsa «Conectar mi canal».';
    $('#ajCanB').textContent = c.conectado ? 'Volver a conectar' : 'Conectar mi canal';
  } catch (e) {
    pintarEstado('#ajBotE', false, 'No responde'); pintarEstado('#ajCanE', false, 'No responde');
    $('#ajBotN').textContent = 'No encuentro la función twitch-bot-auth. ¿Está creada con ese nombre y con «Verify JWT» desactivado?';
    $('#ajCanN').textContent = '';
  }
}

// Conectar: la función devuelve el enlace de Spotify o Twitch y, al terminar, vuelve a esta página
async function conectar(fn, extra, quien) {
  try {
    const d = await post(fn, Object.assign({ accion: 'conectar', volver: volver() }, extra));
    if (d.ok && d.url) { location.href = d.url; return; }
    toast(d.error === 'faltan_secretos' ? 'Faltan secretos en Supabase para conectar ' + quien + '.'
      : d.error === 'volver' ? 'Shark Studio tiene que abrirse con https:// para conectar ' + quien + '.' : errCodigo(d), 5000);
  } catch (e) { toast('No encuentro la función ' + fn + '.', 5000); }
}

const BOT_ERR = () => ({ sin_bot: ESP.bot + ' aún no está conectada.', sin_canal: 'No encuentro tu canal en Twitch.', twitch: 'Twitch no lo aceptó: ¿' + ESP.bot + ' es moderadora de tu canal?', sin_token_app: 'Revisa el secreto TWITCH_CLIENT_SECRET.' });
const errBot = (d, que) => BOT_ERR()[d.error] || (ERR_ACCESO.includes(d.error) ? errCodigo(d) : 'No se pudo ' + que + ': ' + (d.error || 'error'));

// ---------- copia de seguridad (localStorage kyo_* + imágenes de IndexedDB) ----------
const NO = ['kyo_codigo', 'kyo_sesion', 'kyo_ultima_copia', 'kyo_espacio'];
// cada espacio (Kyo, Namy…) guarda y restaura solo lo suyo
const mia = (k) => k.startsWith('kyo_') && !NO.includes(k) && (window.kyoClaveMia ? window.kyoClaveMia(k) : true);
const abrirBD = () => new Promise((res) => { try { const r = indexedDB.open('kyo_estudio', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagenes'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const bdTodo = async () => { const db = await abrirBD(); if (!db) return {}; return new Promise((res) => { const out = {}; try { const rq = db.transaction('imagenes').objectStore('imagenes').openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); }; rq.onerror = () => res(out); } catch (e) { res(out); } }); };
const bdPoner = async (k, v) => { const db = await abrirBD(); if (!db) return; await new Promise((res) => { try { const tx = db.transaction('imagenes', 'readwrite'); tx.objectStore('imagenes').put(v, k); tx.oncomplete = res; tx.onerror = res; } catch (e) { res(); } }); };
const aTexto = (b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(null); f.readAsDataURL(b); });
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const hoy = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
function ultimaCopia() {
  const u = leer('kyo_ultima_copia'), el = $('#ajCopU');
  if (!u) { el.textContent = 'Todavía no has hecho ninguna copia.'; return; }
  const dias = Math.floor((Date.now() - new Date(u).getTime()) / 864e5);
  el.textContent = 'Última copia: ' + (dias <= 0 ? 'hoy' : dias === 1 ? 'ayer' : 'hace ' + dias + ' días') + (dias > 30 ? '. Toca hacer una nueva.' : '.');
}

// ---------- acceso ----------
function pintarAcceso(d) {
  d = d || {};
  const google = d.via === 'google';
  $('#ajAccE').textContent = google ? 'Has entrado con Google' + (d.correo ? ' como ' + d.correo : '') + '.' : d.via ? 'Has entrado con el código de acceso.' : 'Has entrado en Shark Studio.';
  $('#ajAccN').textContent = google
    ? (d.soloGoogle ? 'El código de acceso ya no sirve para entrar: solo tu cuenta de Google.' : 'El código de acceso todavía funciona. Para cerrarlo, añade en Supabase (Edge Functions → Secrets) el secreto KYO_SOLO_GOOGLE con el valor: si')
    : d.via ? 'Para entrar con tu cuenta de Google, que es más seguro, sigue los pasos de LEEME-acceso.txt.' : '';
}

let abierto = false;
// Ajustes → Otros estudios: la lista la busca la puerta al entrar (window.kyoOtrosEspacios); sin ella, no sale nada
async function pintarOtros() {
  const caja = document.getElementById('ajOtr');
  if (!caja || !window.kyoEspacio || !window.kyoOtrosEspacios) return;
  const lista = await window.kyoOtrosEspacios;
  caja.hidden = !lista.length;
  document.getElementById('ajOtrL').innerHTML = lista.map((o) => '<button class="btn pri" type="button" data-estudio="' + o.id + '">⇄ Ir al estudio de ' + String(o.nombre).replace(/[<>&"]/g, '') + '</button>').join('');
  caja.querySelectorAll('[data-estudio]').forEach((b) => b.addEventListener('click', () => window.kyoEspacio.ir(b.dataset.estudio, '#inicio')));
}

function abrir(caja) {
  const app = caja || $('#ajustesApp');
  if (abierto) { comprobarSpotify(); comprobarBot(app); return; }
  abierto = true;
  app.innerHTML = tarjetas();
  pintarNombres(app);
  pintarAcceso(window.kyoDentro);
  pintarOtros();
  ultimaCopia();

  $('#ajSpotB').addEventListener('click', () => conectar('spotify-auth', {}, 'Spotify'));
  $('#ajSpotR').addEventListener('click', comprobarSpotify);
  $('#ajBotB').addEventListener('click', () => conectar('twitch-bot-auth', {}, ESP.bot));
  $('#ajBotR').addEventListener('click', () => comprobarBot(app));
  $('#ajCanB').addEventListener('click', () => conectar('twitch-bot-auth', { cuenta: 'canal' }, 'tu canal'));
  $('#ajBotDecir').addEventListener('click', async (e) => {
    const msg = $('#ajBotMsg').value.trim(); if (!msg) { toast('Escribe un mensaje primero.'); return; }
    const b = e.currentTarget; b.disabled = true;
    try { const d = await post('twitch-bot-decir', { mensaje: msg }); if (d.ok) { toast('¡' + ESP.bot + ' lo escribió en tu chat! ' + ESP.emoji); $('#ajBotMsg').value = ''; } else toast(errBot(d, 'enviar'), 5000); }
    catch (er) { toast('No encuentro la función twitch-bot-decir.'); }
    b.disabled = false;
  });
  $('#ajBotOir').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    try { const d = await post('twitch-bot-subscribe'); if (d.ok) toast(d.ya_activa ? 'La escucha 24/7 ya estaba activa 🎧' : '¡Escucha 24/7 activada! ' + ESP.bot + ' ya oye tu chat 🎧', 5000); else toast(errBot(d, 'activar'), 5000); }
    catch (er) { toast('No encuentro la función twitch-bot-subscribe.'); }
    b.disabled = false;
  });

  $('#ajCopB').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const ajustes = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && mia(k)) ajustes[k] = localStorage.getItem(k); }
      const imagenes = {};
      if ($('#ajCopImg').checked) { const todo = await bdTodo(); for (const [k, v] of Object.entries(todo)) if (v instanceof Blob) { const t = await aTexto(v); if (t) imagenes[k] = t; } }
      const blob = new Blob([JSON.stringify({ app: 'kyo-estudio', version: 1, fecha: new Date().toISOString(), ajustes, imagenes })], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kyo-estudio-copia-' + hoy() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      guardar('kyo_ultima_copia', new Date().toISOString()); ultimaCopia();
      toast('Copia descargada: ' + pl(Object.keys(ajustes).length, 'ajuste', 'ajustes') + ' y ' + pl(Object.keys(imagenes).length, 'imagen', 'imágenes') + ' (' + (blob.size / 1048576).toFixed(1) + ' MB). Guárdala en tu nube 💾', 5000);
    } catch (er) { toast('No se pudo crear la copia.'); }
    b.disabled = false;
  });
  let pendiente = null;
  $('#ajResB').addEventListener('click', () => $('#ajResF').click());
  $('#ajResF').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (d.app !== 'kyo-estudio' || typeof d.ajustes !== 'object' || !d.ajustes) throw 0; pendiente = d; }
    catch (er) { pendiente = null; toast('Ese archivo no es una copia del Estudio.'); return; }
    const fe = new Date(pendiente.fecha);
    $('#ajResTxt').textContent = 'Copia del ' + (isNaN(fe) ? '—' : fe.toLocaleDateString('es')) + ': ' + pl(Object.keys(pendiente.ajustes).length, 'ajuste', 'ajustes') + ' y ' + pl(Object.keys(pendiente.imagenes || {}).length, 'imagen', 'imágenes') + '. Se reemplazará lo que coincida.';
    $('#ajResC').hidden = false;
  });
  $('#ajResNo').addEventListener('click', () => { pendiente = null; $('#ajResC').hidden = true; });
  $('#ajResSi').addEventListener('click', async () => {
    if (!pendiente) return;
    for (const [k, v] of Object.entries(pendiente.ajustes)) if (mia(k) && typeof v === 'string') guardar(k, v);
    for (const [k, v] of Object.entries(pendiente.imagenes || {})) if (typeof v === 'string' && v.startsWith('data:image/')) await bdPoner(k, await (await fetch(v)).blob());
    toast('Copia restaurada. Recargando…', 2500); setTimeout(() => location.reload(), 1200);
  });

  $('#ajSalir').addEventListener('click', async () => {
    try { localStorage.removeItem('kyo_codigo'); } catch (e) {}
    if (window.kyoAcceso) await window.kyoAcceso.salir();
    location.reload();
  });

  comprobarSpotify();
  comprobarBot(app).then(() => { if (window.kyoVuelta) { toast(textoVuelta(window.kyoVuelta), 6000); window.kyoVuelta = null; } });
}
window.kyoAjustes27 = { abrir };
