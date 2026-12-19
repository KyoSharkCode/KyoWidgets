// Shark Studio · En directo → Oído de Aleta
// Órdenes por voz durante el directo: «Aleta, suma una muerte», «Aleta, haz un clip», «Aleta, abre una encuesta…».
// Usa el reconocimiento de voz del navegador (Chrome y Edge lo tienen; el audio lo transcribe el servicio de voz del
// navegador) y solo escucha mientras el botón está activo. Lo que se dice se convierte en orden con reglas sencillas
// (2027/oido-ordenes.js, sin IA) y se hace con las mismas funciones que el panel: contador, encuesta, prediccion
// (también el clip), sorteo y twitch-bot-decir. Las órdenes de riesgo esperan a «Aleta, confirmo».
// Lo que se le dice que no es una orden, con la llamada al principio («Aleta, ¿qué opinas…?»), le llega a su IA como si se lo
// hubieras escrito en el chat (twitch-bot-events?voz=1) y contesta en el chat. «Aleta, silencio» la calla 10 minutos.
// Sirve para cualquier espacio: las palabras con las que se llama al bot llegan de twitch-bot-auth (espacio.llamadas).

import { buscarLlamada, interpretar, llamadaAlInicio, esNarracion, norm } from './oido-ordenes.js';

const $ = (s, r = document) => r.querySelector(s);
const K = window.KYO || {};
const FN = (n) => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
const clave = () => { try { return localStorage.getItem('kyo_codigo') || ''; } catch (e) { return ''; } };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'kyo_oido_2027';
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null') || {}; } catch (e) { return {}; } };
const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {} };
const post = (fn, cuerpo) => fetch(FN(fn), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, HDR), body: JSON.stringify(Object.assign({ clave: clave() }, cuerpo)) }).then((r) => r.json());
const hora = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

const ERR = {
  sin_canal: 'Tu canal no está conectado (Ajustes → Conexiones → Conectar mi canal).', sin_permiso: 'Falta el permiso de clips: vuelve a conectar tu canal en Ajustes.',
  espera: 'Twitch pide esperar unos segundos antes del siguiente clip.', offline: 'No estás en directo: no hay nada que clipear (AletaBot lo avisó en el chat).', twitch: 'Twitch no lo aceptó ahora (¿estás en directo?).', ocupada: 'Ya hay una predicción en marcha.',
  sin_bot: 'El bot no está conectado.', sesion: 'Tu sesión caducó: recarga y vuelve a entrar.', google: 'Tu sesión de Google no llegó: recarga la página.', bloqueado: 'Demasiados intentos: espera unos minutos.'
};
const LLAMADAS_DEF = ['aleta', 'aletabot', 'aleta bot'];

const CHULETA = [
  ['🧮 Contadores', ['Aleta, suma una muerte', 'Aleta, suma dos muertes', 'Aleta, resta una muerte', 'Aleta, reinicia las muertes ⚠️']],
  ['🎬 Clip', ['Aleta, haz un clip', 'Aleta, clipea eso']],
  ['📊 Encuesta', ['Aleta, abre una encuesta ¿qué jugamos?, opciones LoL, Fortnite o ZZZ', 'Aleta, cierra la encuesta', 'Aleta, quita la encuesta ⚠️']],
  ['🔮 Predicción', ['Aleta, abre una predicción ¿gano esta partida? (Sí / No)', 'Aleta, cierra las apuestas', 'Aleta, gana la uno ⚠️', 'Aleta, cancela la predicción ⚠️']],
  ['🎁 Sorteo', ['Aleta, abre un sorteo de un peluche', 'Aleta, cierra el sorteo', 'Aleta, elige un ganador', 'Aleta, cancela el sorteo ⚠️']],
  ['💬 Chat', ['Aleta, di en el chat ya volvemos', 'Aleta, dile al chat que voy por agua']],
  ['💬 Conversar', ['Aleta, ¿qué opinas de mi partida?', 'Oye Aleta, cuéntame algo', 'Aleta, silencio (10 min sin contestar)', 'Aleta, ya puedes hablar']],
  ['✅ Confirmar', ['Aleta, confirmo', 'Aleta, no (descarta)']]
];

let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#oidoApp');
  const st = Object.assign({ lang: 'es-CO', sonido: false, conversa: true }, leer());
  let silencioHasta = 0;
  let rec = null, escuchando = false, atento = 0, pendiente = null, tPend = null, llamadas = LLAMADAS_DEF.slice(), bot = 'AletaBot', contadores = [], prediccion = null;

  app.innerHTML =
    '<div class="oi27">' +
      '<div class="oi27-izq">' +
        '<section class="oi27-card"><h2>🎙️ Escucha</h2>' +
          '<p class="oi27-soporte" id="oiSoporte"></p>' +
          '<div class="acciones"><button class="btn pri oi27-boton" type="button" id="oiBoton">🎙️ Empezar a escuchar</button></div>' +
          '<p class="oi27-estado" id="oiEstado"><i></i><span>Apagado</span></p>' +
          '<div class="oi27-oigo" aria-live="polite"><span>Lo que oigo</span><p id="oiOigo">—</p></div>' +
          '<div class="oi27-pend" id="oiPend" hidden><b id="oiPendTxt"></b><span id="oiPendNota">Di «Aleta, confirmo» o pulsa el botón (12 s).</span><div class="acciones"><button class="btn pri" type="button" id="oiSi">Confirmar</button><button class="btn" type="button" id="oiNo">Descartar</button></div></div>' +
        '</section>' +
        '<section class="oi27-card"><h2>⚙️ Opciones</h2>' +
          '<div class="oi27-fila"><label class="oi27-campo"><span>Idioma del reconocimiento</span><select id="oiLang"><option value="es-CO">Español (Colombia)</option><option value="es-MX">Español (México)</option><option value="es-ES">Español (España)</option><option value="es-US">Español (EE. UU.)</option></select></label></div>' +
          '<label class="oi27-check"><input type="checkbox" id="oiConversa"> Conversar por voz <small>Lo que le digas empezando por su nombre y que no sea una orden le llega a su IA y te contesta en el chat (gasta como cuando la nombran en el chat). Si la nombras en medio de una frase o lees lo que dice («Aleta dice que…»), no contesta.</small></label>' +
          '<label class="oi27-check"><input type="checkbox" id="oiSonido"> Sonido al entender una orden <small>(si OBS captura el audio del escritorio, también se oirá en el directo)</small></label>' +
          '<p class="nota">Las órdenes con ⚠️ (reiniciar, cancelar o decir quién gana) esperan a que digas «Aleta, confirmo». Mantén esta página abierta en una ventana de Chrome durante el directo: puede estar detrás de OBS.</p>' +
          '<p class="nota">El micrófono solo se usa mientras el botón está en «Escuchando». La voz la transcribe el servicio de voz del navegador (en Chrome, el de Google); aquí no se guarda audio.</p>' +
        '</section>' +
      '</div>' +
      '<div class="oi27-der">' +
        '<section class="oi27-card"><h2>📜 Lo que ha hecho</h2><ol class="oi27-log" id="oiLog"><li class="nota">Aún nada. Empieza a escuchar y di «<span data-bot>Aleta</span>, …».</li></ol></section>' +
        '<section class="oi27-card"><h2>🗣️ Lo que entiende</h2><div class="oi27-chuleta">' + CHULETA.map(([t, fs]) => '<div><b>' + t + '</b><ul>' + fs.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ul></div>').join('') + '</div>' +
          '<p class="nota">Para las encuestas y predicciones, di «opciones» antes de las opciones (separadas por pausas o con «o»). Sin opciones, salen Sí y No.</p></section>' +
      '</div>' +
    '</div>';

  // cómo se le llama en voz alta: la llamada más corta («Aleta», «Vampi»…)
  const llamada = () => { const l = llamadas.slice().sort((a, b) => a.length - b.length)[0] || 'aleta'; return l.charAt(0).toUpperCase() + l.slice(1); };
  const estado = (txt, tipo) => { const e = $('#oiEstado', app); e.className = 'oi27-estado ' + (tipo || ''); $('span', e).textContent = txt; };
  const oigo = (txt, final) => { const p = $('#oiOigo', app); p.textContent = txt || '—'; p.classList.toggle('final', !!final); };
  const apuntar = (frase, txt, ok) => {
    const ol = $('#oiLog', app); if (ol.querySelector('.nota')) ol.innerHTML = '';
    const li = document.createElement('li'); li.className = ok === true ? 'ok' : ok === false ? 'mal' : '';
    li.innerHTML = '<time>' + hora() + '</time><b>' + esc(txt) + '</b>' + (frase ? '<span>«' + esc(frase) + '»</span>' : '');
    ol.prepend(li); while (ol.children.length > 40) ol.lastChild.remove();
  };
  const blup = () => {
    if (!st.sonido) return;
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, ac.currentTime); o.frequency.exponentialRampToValueAtTime(880, ac.currentTime + .12);
      g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.18, ac.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .25); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .3); } catch (e) {}
  };

  // ---------- lo que necesita saber: contadores, predicción en marcha y cómo se llama el bot ----------
  async function contexto() {
    try { const d = await post('contador', { accion: 'leer' }); if (d.ok && Array.isArray(d.lista)) contadores = d.lista.map((c) => ({ id: c.id, nombre: c.nombre || c.id })); } catch (e) {}
    try { const d = await fetch(FN('twitch-bot-auth') + '?estado=1').then((r) => r.json()); if (d.espacio) { bot = d.espacio.bot || bot; if (Array.isArray(d.espacio.llamadas) && d.espacio.llamadas.length) llamadas = d.espacio.llamadas.concat(llamadas.includes(norm(bot)) ? [] : [norm(bot)]); } } catch (e) {}
    app.querySelectorAll('[data-bot]').forEach((el) => { el.textContent = llamada(); });
  }
  async function leerPrediccion() { try { const d = await fetch(FN('prediccion'), { headers: HDR }).then((r) => r.json()); prediccion = d && (d.prediccion || d.p || d); } catch (e) { prediccion = null; } }

  // ---------- hacer la orden ----------
  async function hacer(o, frase) {
    try {
      let d;
      if (o.accion === 'contador') d = await post('contador', o.sub === 'fijar' ? { accion: 'fijar', id: o.id, valor: o.valor } : { accion: 'cambiar', id: o.id, delta: o.delta });
      else if (o.accion === 'clip') d = await post('prediccion', { accion: 'clip' });
      else if (o.accion === 'encuesta') d = await post('encuesta', o.sub === 'abrir' ? { accion: 'abrir', pregunta: o.pregunta, opciones: o.opciones } : { accion: o.sub });
      else if (o.accion === 'prediccion') d = await post('prediccion', o.sub === 'abrir' ? { accion: 'abrir', titulo: o.titulo, opciones: o.opciones } : o.sub === 'resolver' ? { accion: 'resolver', opcion: o.opcion } : { accion: o.sub });
      else if (o.accion === 'sorteo') d = await post('sorteo', o.sub === 'abrir' ? { accion: 'abrir', premio: o.premio } : { accion: o.sub });
      else if (o.accion === 'decir') d = await post('twitch-bot-decir', { mensaje: o.mensaje });
      const bien = d && d.ok !== false && !d.error;
      apuntar(frase, (bien ? '✅ ' : '❌ ') + o.resumen + (bien ? '' : ' · ' + (ERR[d && d.error] || (d && d.error) || 'error')), bien);
      if (bien) blup();
      if (o.accion === 'prediccion') leerPrediccion();
    } catch (e) { apuntar(frase, '❌ ' + o.resumen + ' · no se pudo conectar', false); }
  }
  // lo que le dijiste por voz le llega a su IA (como si se lo hubieras escrito nombrándola) y contesta en el chat
  async function conversar(dicho, frase) {
    try {
      const d = await post('twitch-bot-events?voz=1', { texto: dicho });
      if (d && d.ok && d.respuesta) { apuntar(frase, '💬 ' + bot + ': ' + d.respuesta, true); blup(); }
      else if (d && d.ok) apuntar(frase, '💬 ' + bot + ' no contestó (su IA está apagada, en pausa o aún esperando entre respuestas)', null);
      else apuntar(frase, '❌ No pude pasárselo a ' + bot + ' · ' + (ERR[d && d.error] || (d && d.error) || 'error'), false);
    } catch (e) { apuntar(frase, '❌ No pude pasárselo a ' + bot + ' · no se pudo conectar', false); }
  }
  const quitarPendiente = () => { pendiente = null; clearTimeout(tPend); $('#oiPend', app).hidden = true; };
  function esperarConfirmacion(o, frase) {
    pendiente = { o, frase }; clearTimeout(tPend);
    $('#oiPendTxt', app).textContent = '⚠️ ' + o.resumen + '?'; $('#oiPend', app).hidden = false;
    tPend = setTimeout(() => { if (pendiente) apuntar(frase, '⏱ Sin confirmar: ' + o.resumen, null); quitarPendiente(); }, 12000);
  }
  $('#oiSi', app).addEventListener('click', () => { if (pendiente) { const p = pendiente; quitarPendiente(); hacer(p.o, p.frase); } });
  $('#oiNo', app).addEventListener('click', () => { if (pendiente) apuntar(pendiente.frase, '🗑 Descartado: ' + pendiente.o.resumen, null); quitarPendiente(); });

  async function procesar(frases) {
    // la primera alternativa del reconocimiento en la que se oye la llamada (o, si acaba de decir solo «Aleta», la frase entera)
    let orden = null, frase = frases[0];
    for (const f of frases) { const c = buscarLlamada(f, llamadas); if (c !== null) { orden = c; frase = f; break; } }
    if (orden === null && Date.now() < atento) orden = frases[0];
    if (orden === null) return;
    if (!orden.trim()) { atento = Date.now() + 7000; if (escuchando) estado('Te escucho…', 'atento'); return; }
    atento = 0; if (escuchando) estado('Escuchando · di «' + llamada() + ', …»', 'on');
    if (/^(gana|gano|ganador es|ha ganado|la ganadora es|el ganador es)\b/.test(norm(orden))) await leerPrediccion();
    const o = interpretar(orden, { contadores, prediccion });
    if (!o) {
      // no es una orden: ¿le está hablando a ella? (su nombre al principio, no leyendo el chat)
      const dicho = llamadaAlInicio(frase, llamadas);
      if (dicho !== null && dicho.trim().split(/\s+/).length >= 2) {
        if (esNarracion(dicho)) { apuntar(frase, '🙈 Parecía que leías o contabas algo: no contesto', null); return; }
        if (!st.conversa) { apuntar(frase, '💬 La conversación por voz está apagada', null); return; }
        if (Date.now() < silencioHasta) { apuntar(frase, '🤫 En silencio hasta las ' + new Date(silencioHasta).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }), null); return; }
        return conversar(dicho, frase);
      }
      // si la nombró en medio de una frase («le dije a Aleta que…») no era para ella: ni orden ni conversación
      if (dicho === null && buscarLlamada(frase, llamadas) !== null && Date.now() >= atento) return;
      apuntar(frase, '🤔 No entendí la orden', null); return;
    }
    if (o.accion === 'silencio') { silencioHasta = Date.now() + 10 * 60000; apuntar(frase, '🤫 ' + o.resumen, true); blup(); return; }
    if (o.accion === 'hablar') { silencioHasta = 0; apuntar(frase, '💬 ' + o.resumen, true); blup(); return; }
    if (o.accion === 'falta') { apuntar(frase, '🤔 ' + o.resumen, null); return; }
    if (o.accion === 'confirmar') { if (pendiente) { const p = pendiente; quitarPendiente(); hacer(p.o, p.frase); } else apuntar(frase, 'No había nada que confirmar', null); return; }
    if (o.accion === 'descartar') { if (pendiente) { apuntar(frase, '🗑 Descartado: ' + pendiente.o.resumen, null); quitarPendiente(); } return; }
    if (o.riesgo) { esperarConfirmacion(o, frase); return; }
    hacer(o, frase);
  }

  // ---------- micrófono ----------
  function empezar() {
    if (!SR) return;
    rec = new SR(); rec.lang = st.lang; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) { const alts = [...r].map((a) => a.transcript); oigo(alts[0], true); procesar(alts); }
        else oigo(r[0].transcript, false);
      }
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { parar(); estado('Sin permiso para el micrófono: permítelo en el candado de la barra de direcciones.', 'mal'); return; }
      if (e.error === 'audio-capture') { parar(); estado('No encuentro ningún micrófono.', 'mal'); return; }
      if (e.error === 'network') estado('Sin conexión con el servicio de voz: reintento…', 'mal');
    };
    // Chrome corta la escucha cada cierto tiempo: se reanuda sola mientras el botón siga activo
    rec.onend = () => { if (escuchando) setTimeout(() => { if (escuchando) try { rec.start(); } catch (er) {} }, 250); };
    try { rec.start(); } catch (e) {}
    escuchando = true; $('#oiBoton', app).textContent = '⏹ Parar de escuchar'; $('#oiBoton', app).classList.remove('pri');
    estado('Escuchando · di «' + llamada() + ', …»', 'on');
  }
  function parar() {
    escuchando = false; atento = 0; try { rec && rec.stop(); } catch (e) {}
    $('#oiBoton', app).textContent = '🎙️ Empezar a escuchar'; $('#oiBoton', app).classList.add('pri'); estado('Apagado', ''); oigo('');
  }
  $('#oiBoton', app).addEventListener('click', async () => { if (escuchando) return parar(); await contexto(); empezar(); });

  // ---------- opciones ----------
  $('#oiLang', app).value = st.lang; $('#oiSonido', app).checked = !!st.sonido; $('#oiConversa', app).checked = st.conversa !== false;
  $('#oiConversa', app).addEventListener('change', (e) => { st.conversa = e.target.checked; guardar(st); });
  $('#oiLang', app).addEventListener('change', (e) => { st.lang = e.target.value; guardar(st); if (escuchando) { parar(); empezar(); } });
  $('#oiSonido', app).addEventListener('change', (e) => { st.sonido = e.target.checked; guardar(st); if (st.sonido) blup(); });

  const sop = $('#oiSoporte', app);
  if (SR) { sop.className = 'oi27-soporte ok'; sop.textContent = '✅ Este navegador entiende la voz.'; }
  else { sop.className = 'oi27-soporte mal'; sop.textContent = '❌ Este navegador no tiene reconocimiento de voz. Abre Shark Studio en Chrome o Edge para usar el Oído.'; $('#oiBoton', app).disabled = true; }
  contexto();
  // para las pruebas: procesar una frase como si se hubiera oído
  window.kyoOido27 = Object.assign(window.kyoOido27 || {}, { _oir: (t) => procesar([t]) });
}
window.kyoOido27 = { abrir };
