// Shark Studio · En directo → Oído de Aleta
// Órdenes por voz durante el directo: «Aleta, suma una muerte», «Aleta, haz un clip», «Aleta, abre una encuesta…».
// Usa el reconocimiento de voz del navegador (Chrome y Edge lo tienen; el audio lo transcribe el servicio de voz del
// navegador) y solo escucha mientras el botón está activo. Lo que se dice se convierte en orden con reglas sencillas
// (2027/oido-ordenes.js, sin IA) y se hace con las mismas funciones que el panel: contador, encuesta, prediccion
// (también el clip), sorteo y twitch-bot-decir. Las órdenes de riesgo esperan a «Aleta, confirmo».
// Si las reglas no entienden la frase y la llamada va al principio, Haiku decide (twitch-bot-events?voz=1) si era una orden de
// las que ya existen (se hace aquí, marcada con 🧠), charla (contesta en el chat) o nada; con lo último que dijo como contexto.
// La llamada también vale con sus «primas» al principio («Maleta, …») y se buscan en las 5 versiones del reconocimiento.
// «Aleta, silencio» la calla 10 minutos.
// Sirve para cualquier espacio: las palabras con las que se llama al bot llegan de twitch-bot-auth (espacio.llamadas).

import { buscarLlamada, interpretar, llamadaAlInicio, esNarracion, completar, norm } from './oido-ordenes.js';

const $ = (s, r = document) => r.querySelector(s);
const K = window.KYO || {};
const FN = (n) => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
const clave = () => { try { return localStorage.getItem('kyo_codigo') || ''; } catch (e) { return ''; } };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = (window.kyoClave || ((k) => k))('kyo_oido_2027');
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
          '<div class="oi27-mic">' +
            '<p class="oi27-permiso" id="oiPermiso"></p>' +
            '<div class="acciones"><button class="btn" type="button" id="oiPedir" hidden>🎤 Dar permiso al micrófono</button></div>' +
            '<div class="oi27-fila"><label class="oi27-campo"><span>Micrófono</span><select id="oiMic"><option value="">Predeterminado de Chrome</option></select></label>' +
            '<div class="acciones"><button class="btn" type="button" id="oiProbar">🔊 Probar</button></div></div>' +
            '<div class="oi27-nivel" aria-hidden="true"><i id="oiNivel"></i></div>' +
            '<p class="nota" id="oiMicNota"></p>' +
          '</div>' +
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
  const quitarPendiente = () => { pendiente = null; clearTimeout(tPend); $('#oiPend', app).hidden = true; };
  function esperarConfirmacion(o, frase) {
    pendiente = { o, frase }; clearTimeout(tPend);
    $('#oiPendTxt', app).textContent = '⚠️ ' + o.resumen + '?'; $('#oiPend', app).hidden = false;
    tPend = setTimeout(() => { if (pendiente) apuntar(frase, '⏱ Sin confirmar: ' + o.resumen, null); quitarPendiente(); }, 12000);
  }
  $('#oiSi', app).addEventListener('click', () => { if (pendiente) { const p = pendiente; quitarPendiente(); hacer(p.o, p.frase); } });
  $('#oiNo', app).addEventListener('click', () => { if (pendiente) apuntar(pendiente.frase, '🗑 Descartado: ' + pendiente.o.resumen, null); quitarPendiente(); });

  // lo último que dijo (≈ 90 s), para que la IA entienda «eso», «la segunda»…
  const antes = [];
  const recordar = (f) => { const ahora = Date.now(); antes.push({ t: ahora, f }); while (antes.length && (antes.length > 8 || ahora - antes[0].t > 90000)) antes.shift(); };
  const recientes = () => antes.slice(0, -1).map((x) => x.f).slice(-6);
  const silenciada = () => Date.now() < silencioHasta;

  async function procesar(frases) {
    recordar(frases[0]);
    // 1) ¿la llamó? En cualquiera de las versiones que propone el reconocimiento: la llamada exacta en cualquier sitio
    //    o, al principio de la frase, también sus «primas» («Maleta, …»). Si acaba de decir solo «Aleta», la frase entera vale.
    const cands = [];
    for (const f of frases) {
      const ini = llamadaAlInicio(f, llamadas), c = buscarLlamada(f, llamadas);
      if (ini !== null || c !== null) cands.push({ frase: f, orden: ini !== null ? ini : c, alInicio: ini !== null });
    }
    if (!cands.length && Date.now() < atento) cands.push({ frase: frases[0], orden: frases[0], alInicio: true });
    if (!cands.length) return;
    if (!cands[0].orden.trim()) { atento = Date.now() + 7000; if (escuchando) estado('Te escucho…', 'atento'); return; }
    atento = 0; if (escuchando) estado('Escuchando · di «' + llamada() + ', …»', 'on');

    // 2) las reglas (gratis e instantáneas), probando todas las versiones
    if (cands.some((c) => /^(gana|gano|ganador es|ha ganado|la ganadora es|el ganador es)\b/.test(norm(c.orden)))) await leerPrediccion();
    for (const c of cands) {
      const o = interpretar(c.orden, { contadores, prediccion });
      if (o) return ejecutar(o, c.frase, false);
    }

    // 3) no encaja en ninguna regla: solo si su nombre va al principio (si la nombró en medio, no era para ella)
    const c0 = cands.find((c) => c.alInicio); if (!c0) return;
    if (esNarracion(c0.orden)) { apuntar(c0.frase, '🙈 Parecía que leías o contabas algo: no hago nada', null); return; }
    if (c0.orden.trim().split(/\s+/).length < 2 && !/clip/.test(norm(c0.orden))) { apuntar(c0.frase, '🤔 No entendí la orden', null); return; }

    // 4) la IA (Haiku) decide: una orden de las que ya existen, charla (contesta en el chat) o nada
    if (!prediccion) await leerPrediccion();
    const charla = st.conversa && !silenciada();
    try {
      const d = await post('twitch-bot-events?voz=1', {
        texto: c0.orden, alternativas: cands.filter((c) => c !== c0).map((c) => c.orden), antes: recientes(), charla,
        contadores, prediccion: prediccion && Array.isArray(prediccion.opciones) ? { opciones: prediccion.opciones.map((o) => ({ titulo: o.titulo || o })) } : null,
      });
      if (!d || d.ok === false) { apuntar(c0.frase, '❌ No pude preguntarle a ' + bot + ' · ' + (ERR[d && d.error] || (d && d.error) || 'error'), false); return; }
      if (d.tipo === 'orden') { const o = completar(d.orden, { contadores, prediccion }); if (o) return ejecutar(o, c0.frase, true); }
      if (d.tipo === 'charla' && d.respuesta) { apuntar(c0.frase, '💬 ' + bot + ': ' + d.respuesta, true); blup(); return; }
      if (d.tipo === 'charla') {
        apuntar(c0.frase, !st.conversa ? '💬 Era charla, pero la conversación por voz está apagada' : silenciada() ? '🤫 Era charla: en silencio hasta las ' + new Date(silencioHasta).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
          : '💬 ' + bot + ' no contestó (su IA está en pausa o aún esperando entre respuestas)', null); return;
      }
      apuntar(c0.frase, d.motivo === 'ia_apagada' ? '🧠 Su IA está apagada: solo entiende las órdenes de siempre' : d.motivo === 'tope' ? '🧠 Llegó al tope de gasto del mes' : '🧠 No era para ' + bot + ': no hago nada', null);
    } catch (e) { apuntar(c0.frase, '❌ No pude preguntarle a ' + bot + ' · no se pudo conectar', false); }
  }

  // hace una orden (de las reglas o de la IA, marcada con 🧠); las de riesgo esperan la confirmación
  function ejecutar(o, frase, deIA) {
    if (deIA) o = Object.assign({}, o, { resumen: '🧠 ' + o.resumen });
    if (o.accion === 'silencio') { silencioHasta = Date.now() + 10 * 60000; apuntar(frase, '🤫 ' + o.resumen, true); blup(); return; }
    if (o.accion === 'hablar') { silencioHasta = 0; apuntar(frase, '💬 ' + o.resumen, true); blup(); return; }
    if (o.accion === 'falta') { apuntar(frase, '🤔 ' + o.resumen, null); return; }
    if (o.accion === 'confirmar') { if (pendiente) { const p = pendiente; quitarPendiente(); hacer(p.o, p.frase); } else apuntar(frase, 'No había nada que confirmar', null); return; }
    if (o.accion === 'descartar') { if (pendiente) { apuntar(frase, '🗑 Descartado: ' + pendiente.o.resumen, null); quitarPendiente(); } return; }
    if (o.riesgo) { esperarConfirmacion(o, frase); return; }
    hacer(o, frase);
  }

  // ---------- micrófono: permiso, cuál usar y medidor de volumen ----------
  const md = navigator.mediaDevices;
  let flujo = null, medidor = null, tMed = null, pistaVale = true;
  async function permiso() {
    let p = 'prompt';
    try { p = (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) {}
    const el = $('#oiPermiso', app), b = $('#oiPedir', app);
    if (p === 'granted') { el.className = 'oi27-permiso ok'; el.textContent = '✅ La web tiene permiso para usar el micrófono.'; b.hidden = true; }
    else if (p === 'denied') { el.className = 'oi27-permiso mal'; el.textContent = '❌ El micrófono está bloqueado para esta web. Pulsa el candado (o el icono de ajustes) a la izquierda de la dirección → Micrófono → Permitir, y recarga la página.'; b.hidden = true; }
    else { el.className = 'oi27-permiso'; el.textContent = 'La web aún no tiene permiso para usar el micrófono.'; b.hidden = false; }
    return p;
  }
  async function microfonos() {
    if (!md || !md.enumerateDevices) return;
    const sel = $('#oiMic', app), lista = (await md.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId !== 'default' && d.deviceId !== 'communications');
    sel.innerHTML = '<option value="">Predeterminado de Chrome</option>' + lista.map((d, i) => '<option value="' + esc(d.deviceId) + '">' + esc(d.label || 'Micrófono ' + (i + 1)) + '</option>').join('');
    // el id puede cambiar entre sesiones: si no está, se busca por el nombre
    const porId = lista.find((d) => d.deviceId === st.mic), porNombre = !porId && st.micNombre ? lista.find((d) => d.label === st.micNombre) : null;
    sel.value = porId ? st.mic : porNombre ? porNombre.deviceId : '';
    if (porNombre) { st.mic = porNombre.deviceId; guardar(st); }
  }
  const restricciones = () => ({ audio: st.mic ? { deviceId: { exact: st.mic } } : true });
  async function abrirFlujo() {
    cerrarFlujo();
    flujo = await md.getUserMedia(restricciones());
    return flujo;
  }
  function cerrarFlujo() { if (flujo) flujo.getTracks().forEach((t) => t.stop()); flujo = null; pararMedidor(); }
  // barra que se mueve con la voz, para ver que el micrófono elegido es el bueno
  function medir(stream) {
    pararMedidor();
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      const datos = new Uint8Array(an.fftSize), barra = $('#oiNivel', app);
      const paso = () => { an.getByteTimeDomainData(datos); let m = 0; for (const v of datos) m = Math.max(m, Math.abs(v - 128)); barra.style.transform = 'scaleX(' + Math.min(1, m / 70).toFixed(3) + ')'; medidor.raf = requestAnimationFrame(paso); };
      medidor = { ac, raf: requestAnimationFrame(paso) };
    } catch (e) {}
  }
  function pararMedidor() { if (medidor) { cancelAnimationFrame(medidor.raf); try { medidor.ac.close(); } catch (e) {} medidor = null; } const b = $('#oiNivel', app); if (b) b.style.transform = 'scaleX(0)'; clearTimeout(tMed); }
  $('#oiPedir', app).addEventListener('click', async () => {
    try { const s2 = await md.getUserMedia({ audio: true }); s2.getTracks().forEach((t) => t.stop()); } catch (e) {}
    await permiso(); await microfonos();
  });
  $('#oiMic', app).addEventListener('change', async (e) => {
    st.mic = e.target.value; st.micNombre = st.mic ? e.target.selectedOptions[0].textContent : ''; guardar(st);
    if (escuchando) { parar(); await empezar(); } else probar();
  });
  async function probar() {
    if (escuchando) return;
    try { medir(await abrirFlujo()); $('#oiMicNota', app).textContent = 'Habla: la barra se mueve con tu voz (8 s).'; tMed = setTimeout(() => { cerrarFlujo(); $('#oiMicNota', app).textContent = notaMic(); }, 8000); }
    catch (e) { $('#oiMicNota', app).textContent = 'No pude abrir ese micrófono (' + (e.name || 'error') + '). ¿Está conectado y con permiso?'; }
    permiso(); microfonos();
  }
  $('#oiProbar', app).addEventListener('click', probar);
  const notaMic = () => !st.mic ? 'Usa el micrófono predeterminado de Chrome.'
    : pistaVale ? 'Escucha con el micrófono elegido. Si la barra se mueve pero ' + bot + ' no te entiende, tu Chrome usa su micrófono predeterminado: escribe chrome://settings/content/microphone en la barra de direcciones y elige allí este mismo micrófono.'
    : 'Este Chrome no deja elegir el micrófono para el reconocimiento de voz: usa el predeterminado de Chrome. Para cambiarlo, escribe chrome://settings/content/microphone en la barra de direcciones y elige allí este micrófono.';
  if (md && md.addEventListener) md.addEventListener('devicechange', () => microfonos());

  // ---------- reconocimiento ----------
  async function empezar() {
    if (!SR) return;
    rec = new SR(); rec.lang = st.lang; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 5;
    // si este Chrome deja «avisar» de palabras esperadas, se le dan las llamadas del bot (si no, no pasa nada)
    try { if (window.SpeechRecognitionPhrase && 'phrases' in rec) rec.phrases = [...new Set(llamadas.concat(llamadas.map((l) => l.charAt(0).toUpperCase() + l.slice(1))))].map((l) => new window.SpeechRecognitionPhrase(l, 5)); } catch (e) {}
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
    // con un micrófono elegido, se le pasa su pista al reconocimiento (Chrome reciente); si no lo admite, el predeterminado
    let pista = null;
    if (st.mic && md) { try { const f = await abrirFlujo(); pista = f.getAudioTracks()[0] || null; medir(f); } catch (e) { pista = null; } }
    else if (md) { try { medir(await abrirFlujo()); } catch (e) {} }
    const arrancar = () => {
      if (pista && pista.readyState === 'live') { try { rec.start(pista); pistaVale = true; return; } catch (e) { pistaVale = false; } }
      try { rec.start(); } catch (e) {}
    };
    rec.onend = () => { if (escuchando) setTimeout(() => { if (escuchando) arrancar(); }, 250); };
    arrancar();
    $('#oiMicNota', app).textContent = notaMic();
    escuchando = true; $('#oiBoton', app).textContent = '⏹ Parar de escuchar'; $('#oiBoton', app).classList.remove('pri');
    estado('Escuchando · di «' + llamada() + ', …»', 'on');
  }
  function parar() {
    escuchando = false; atento = 0; try { rec && rec.stop(); } catch (e) {}
    cerrarFlujo();
    $('#oiBoton', app).textContent = '🎙️ Empezar a escuchar'; $('#oiBoton', app).classList.add('pri'); estado('Apagado', ''); oigo('');
  }
  $('#oiBoton', app).addEventListener('click', async () => { if (escuchando) return parar(); clearTimeout(tMed); await contexto(); await empezar(); permiso(); microfonos(); });

  // ---------- opciones ----------
  $('#oiLang', app).value = st.lang; $('#oiSonido', app).checked = !!st.sonido; $('#oiConversa', app).checked = st.conversa !== false;
  $('#oiConversa', app).addEventListener('change', (e) => { st.conversa = e.target.checked; guardar(st); });
  $('#oiLang', app).addEventListener('change', async (e) => { st.lang = e.target.value; guardar(st); if (escuchando) { parar(); await empezar(); } });
  $('#oiSonido', app).addEventListener('change', (e) => { st.sonido = e.target.checked; guardar(st); if (st.sonido) blup(); });

  const sop = $('#oiSoporte', app);
  if (SR) { sop.className = 'oi27-soporte ok'; sop.textContent = '✅ Este navegador entiende la voz.'; }
  else { sop.className = 'oi27-soporte mal'; sop.textContent = '❌ Este navegador no tiene reconocimiento de voz. Abre Shark Studio en Chrome o Edge para usar el Oído.'; $('#oiBoton', app).disabled = true; }
  contexto(); permiso().then(() => microfonos()); $('#oiMicNota', app).textContent = notaMic();
  if (!md || !md.getUserMedia) { $('#oiPedir', app).hidden = true; $('#oiProbar', app).disabled = true; }
  // para las pruebas: procesar una frase como si se hubiera oído
  window.kyoOido27 = Object.assign(window.kyoOido27 || {}, { _oir: (t) => procesar(Array.isArray(t) ? t : [t]) });
}
window.kyoOido27 = { abrir };
