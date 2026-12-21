// Kyo Estudio · pestaña 🦈 AletaBot
// Comandos del chat (!discord, !amor, !so…). Se guardan en Supabase (función "bot-comandos")
// y quien responde en el chat, 24/7, es la función twitch-bot-events.
// Misma sintaxis que Nightbot: se pueden copiar los comandos tal cual.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const K = window.KYO || {};
const FN = n => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
const aviso = (t, ms = 3200) => { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('on'), ms); };
const BORRADOR = (window.kyoClave || ((k) => k))('kyo_comandos_borrador');
const clave = () => { try { return localStorage.getItem('kyo_codigo') || ''; } catch (e) { return ''; } };
const pedirA = (fn, cuerpo) => fetch(FN(fn), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, HDR), body: JSON.stringify(Object.assign({ clave: clave() }, cuerpo)) }).then(r => r.json());
const pedir = cuerpo => fetch(FN('bot-comandos'), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, HDR), body: JSON.stringify(Object.assign({ clave: clave() }, cuerpo)) }).then(r => r.json());
const errTexto = d => d.error === 'bloqueado' ? 'Demasiados intentos fallidos con el código. Espera ' + Math.ceil((d.espera || 60) / 60) + ' min.'
  : d.error === 'clave' ? 'El código de acceso no es válido. Vuelve a entrar al Estudio.'
  : d.error === 'falta_intentos' ? 'Falta ejecutar 03_intentos.sql en Supabase.'
  : d.error === 'tabla' ? 'Falta la tabla kyo_ajustes (ejecuta 02_anuncios.sql en Supabase).'
  : 'Error: ' + (d.error || 'sin respuesta');

const NIVELES = [['todos', 'Todos'], ['subs', 'Subs o más'], ['vips', 'VIP o más'], ['mods', 'Mods y tú'], ['streamer', 'Solo tú']];
// Secciones de la página pública de comandos (las mismas que supabase/functions/_shared/comandos-publicos.ts)
const GRUPOS_PAG = [['links', '🔗 Redes y links'], ['apoyo', '💙 Apoya a Kyo'], ['juegos', '🎮 Juegos'], ['diversion', '🎲 Diversión']];
// Se calcula desde donde vive este archivo (la raíz del repo), así sale igual en el Estudio 2026 y en el panel 2027
const URL_COMANDOS = (() => { try { return new URL('comandos.html', import.meta.url).href.split('#')[0].split('?')[0]; } catch (e) { return 'comandos.html'; } })();
const VARIABLES = [
  ['$(user)', 'quien escribe el comando'],
  ['$(touser)', 'la persona que menciona (@alguien); si no menciona a nadie, quien lo escribe'],
  ['$(count)', 'contador que sube 1 en cada uso'],
  ['$(random 0-100)', 'un número al azar entre esos dos'],
  ['$(query)', 'todo lo que escriben después del comando'],
  ['$(1) $(2)…', 'la primera, segunda… palabra después del comando'],
  ['$(channel)', 'tu canal'],
  ['$(urlfetch URL)', 'el texto que devuelve esa web (igual que en Nightbot)'],
  ['$(twitch usuario "…")', 'datos de otro canal: {{url}}, {{name}}, {{game}}, {{title}}']
];

// Lee una lista copiada de Nightbot ("!cmd: respuesta"), también cuando la respuesta va en la línea siguiente
function desdeNightbot(txt) {
  const out = []; let pendiente = null;
  for (const bruto of String(txt).split(/\r?\n/)) {
    const l = bruto.trim(); if (!l) continue;
    if (pendiente) { out.push({ nombre: pendiente, respuesta: l }); pendiente = null; continue; }
    const m = /^(!?[^\s:]+)\s*:\s*(.+)$/.exec(l);
    if (m && !/^https?$/i.test(m[1])) { out.push({ nombre: m[1].toLowerCase(), respuesta: m[2].trim() }); continue; }
    if (/^!\S+$/.test(l)) pendiente = l.toLowerCase();
  }
  // El número al azar de 2g.be pasa a $(random), que no depende de ninguna web externa
  return out.map(c => Object.assign(c, { respuesta: c.respuesta.replace(/\$\(customapi\s+https?:\/\/2g\.be\/twitch\/randomnumber\.php\?=?defstart=(-?\d+)&defend=(-?\d+)\)/gi, '$(random $1-$2)') }));
}

const nuevoCmd = (o = {}) => Object.assign({ nombre: '', respuesta: '', activo: true, nivel: 'todos', espera: 5 }, o);
const conCount = c => /\$\(count\)/i.test(c.respuesta || '');

let abierto = false;
function abrir() {
  if (abierto) return; abierto = true;
  const app = $('#botApp');
  const st = { comandos: [], contadores: {}, pendiente: false, filtro: '' };
  let borrador = null; try { borrador = JSON.parse(localStorage.getItem(BORRADOR) || 'null'); } catch (e) {}

  // Arriba, dos columnas: los comandos (por páginas, del alto de la columna de al lado) y Sorteo, Encuesta y Predicción.
  // Debajo, el resto de tarjetas repartidas en columnas (.botabajo).
  app.innerHTML =
    '<div class="ovedit botarriba" id="botArriba">' +
      '<div class="ovcol botizq">' +
        '<div class="card" id="botCmdCard"><h2>🦈 Comandos del chat</h2>' +
          '<p class="nota">AletaBot los contesta en tu chat las 24 horas, aunque no tengas OBS abierto. Usan la misma forma de escribir que Nightbot, así que puedes pegar los tuyos tal cual. El comando se reconoce por la <b>primera palabra</b> del mensaje: <code>!discord</code>, <code>hola</code>, <code>f</code>…</p>' +
          '<div class="ovestado" id="botEstado">Cargando tus comandos…</div>' +
          '<div class="acciones botbarra"><input type="text" id="botBuscar" aria-label="Buscar comando" placeholder="🔎 Buscar comando…"><button class="btn" type="button" id="botNuevo">+ Nuevo</button><button class="btn" type="button" id="botImportarAbrir">📥 Importar de Nightbot</button><button class="btn pri" type="button" id="botGuardar">💾 Guardar (en vivo)</button></div>' +
          '<div class="botimport" id="botImport" hidden>' +
            '<p class="nota">Pega tu lista de Nightbot, un comando por línea con el formato <code>!comando: respuesta</code>. Si alguno ya existe, se reemplaza. El número al azar de 2g.be se cambia solo a <code>$(random 0-100)</code>.</p>' +
            '<textarea id="botImportTxt" rows="8" placeholder="!discord: Bienvenid@ al Arrecife de Coral✨ https://discord.gg/…&#10;!beso: /me $(user) le dió un beso a $(touser)"></textarea>' +
            '<div class="acciones"><button class="btn pri" type="button" id="botImportar">Importar</button><button class="btn" type="button" id="botImportCerrar">Cancelar</button><span class="nota" id="botImportInfo"></span></div>' +
          '</div>' +
        '</div>' +
        '<div class="botlista" id="botLista"></div>' +
        '<nav class="botpags" id="botPags" aria-label="Páginas de comandos" hidden></nav>' +
      '</div>' +
      '<div class="ovprev ovcol botder" id="botDer">' +
        '<div class="card" id="sorteoCard"><h2>🎁 Sorteo</h2>' +
          '<div class="ovestado" id="soEstado">Cargando…</div>' +
          '<div class="acciones botbarra"><input type="text" id="soPremio" maxlength="60" aria-label="Premio del sorteo" placeholder="Premio: Peluche de Kyo"><button class="btn pri" type="button" data-so="abrir">Abrir sorteo</button></div>' +
          '<div class="acciones"><button class="btn" type="button" data-so="cerrar">🔒 Cerrar entradas</button><button class="btn pri" type="button" data-so="ganador">🎉 Elegir ganador</button><button class="btn" type="button" data-so="cancelar">✖ Quitar</button></div>' +
          '<div class="sopart" id="soPart"></div>' +
          '<details class="soopts"><summary>⚙️ Opciones</summary>' +
            '<div class="bopts">' +
              '<label><span>Palabra para entrar</span><input type="text" id="soPalabra" maxlength="30" placeholder="!participar"></label>' +
              '<label><span>Minutos abierto (0 = sin límite)</span><input type="number" id="soMin" min="0" max="120"></label>' +
            '</div>' +
            '<label class="copiaimg"><input type="checkbox" id="soSubs"> Solo pueden participar subs</label>' +
            '<label class="copiaimg"><input type="checkbox" id="soSuerte"> Suerte doble para subs</label>' +
            '<label class="copiaimg"><input type="checkbox" id="soRepetir"> Que no gane nadie de los últimos 5 ganadores</label>' +
            '<div class="acciones"><button class="btn" type="button" id="soGuardar">Guardar opciones</button></div>' +
            '<p class="nota">Se aplican al abrir el siguiente sorteo.</p>' +
          '</details>' +
          '<p class="nota">En el chat, tú y tus mods: <code>!sorteo premio</code> · <code>!sorteo cerrar</code> · <code>!ganador</code> · <code>!sorteo cancelar</code>. El overlay está en Widgets → 🎁 Sorteo.</p>' +
        '</div>' +
        '<div class="card" id="encCard"><h2>📊 Encuesta</h2>' +
          '<div class="ovestado" id="enEstado">Cargando…</div>' +
          '<label class="f"><span>Pregunta</span><input type="text" id="enPregunta" maxlength="90" placeholder="¿Qué jugamos hoy?"></label>' +
          '<div class="enops" id="enOps">' + [1, 2, 3, 4, 5, 6].map(i => '<input type="text" data-op maxlength="40" aria-label="Opción ' + i + ' de la encuesta" placeholder="Opción ' + i + (i > 2 ? ' (opcional)' : '') + '"' + (i > 3 ? ' hidden' : '') + '>').join('') + '</div>' +
          '<div class="acciones"><button class="btn" type="button" id="enMas">+ Otra opción</button><button class="btn pri" type="button" data-en="abrir">Abrir encuesta</button></div>' +
          '<div class="acciones"><button class="btn pri" type="button" data-en="cerrar">🏁 Cerrar y anunciar</button><button class="btn" type="button" data-en="cancelar">✖ Quitar</button></div>' +
          '<div class="enres" id="enRes"></div>' +
          '<details class="soopts"><summary>⚙️ Opciones</summary>' +
            '<div class="bopts"><label><span>Minutos abierta (0 = hasta que la cierres)</span><input type="number" id="enMin" min="0" max="120"></label></div>' +
            '<div class="acciones"><button class="btn" type="button" id="enGuardar">Guardar opciones</button></div>' +
            '<p class="nota">Con tiempo límite se cierra sola y AletaBot anuncia el resultado.</p>' +
          '</details>' +
          '<p class="nota">En el chat, tú y tus mods: <code>!encuesta ¿Pregunta? | opción 1 | opción 2</code> · <code>!encuesta cerrar</code> · <code>!encuesta cancelar</code>. Se vota escribiendo solo el número.</p>' +
        '</div>' +
        '<div class="card" id="predCard"><h2>🔮 Predicción (puntos del canal)</h2>' +
          '<div class="ovestado" id="prEstado">Cargando…</div>' +
          '<label class="f"><span>Pregunta (máx. 45)</span><input type="text" id="prTitulo" maxlength="45" placeholder="¿Ganará Kyo el game?"></label>' +
          '<div class="enops" id="prOps">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => '<input type="text" data-op maxlength="25" aria-label="Opción ' + i + ' de la predicción" placeholder="Opción ' + i + (i > 2 ? ' (opcional)' : '') + '"' + (i > 2 ? ' hidden' : '') + '>').join('') + '</div>' +
          '<div class="acciones"><button class="btn" type="button" id="prMas">+ Otra opción</button>' +
            '<select id="prTiempo" aria-label="Tiempo para apostar"><option value="">Tiempo por defecto</option><option value="60">1 min</option><option value="120">2 min</option><option value="300">5 min</option><option value="600">10 min</option><option value="900">15 min</option><option value="1800">30 min</option></select>' +
            '<button class="btn pri" type="button" data-pr="abrir">Abrir predicción</button></div>' +
          '<div class="acciones"><button class="btn" type="button" data-pr="bloquear">🔒 Cerrar apuestas</button><button class="btn" type="button" data-pr="cancelar">↩ Cancelar (devuelve puntos)</button></div>' +
          '<div class="enres" id="prRes"></div>' +
          '<details class="soopts"><summary>⚙️ Opciones</summary>' +
            '<div class="bopts"><label><span>Tiempo para apostar por defecto (segundos, 30–1800)</span><input type="number" id="prSeg" min="30" max="1800" step="30"></label></div>' +
            '<div class="acciones"><button class="btn" type="button" id="prGuardar">Guardar opciones</button></div>' +
          '</details>' +
          '<p class="nota">Pulsa la opción que ganó para repartir los puntos. En el chat, tú y tus mods: <code>!prediccion ¿Pregunta? | Sí | No</code> · <code>!prediccion bloquear</code> · <code>!prediccion gana 1</code> · <code>!prediccion cancelar</code>. El overlay está en Widgets → 🔮 Predicción.</p>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="botabajo">' +
        '<div class="card" id="pagCard"><h2>📜 Página de comandos</h2>' +
          '<p class="nota">Una página pública con los comandos que el chat puede usar. Salen los de AletaBot y los tuyos que marques en <b>📄 En la página pública</b> (dentro de cada comando). Nunca sale la respuesta de un comando, ni los de mods, ni los ocultos, y la página no enlaza a este Estudio.</p>' +
          '<div class="acciones botbarra"><input type="text" id="pagUrl" readonly aria-label="Enlace de la página de comandos" value="' + esc(URL_COMANDOS) + '"><button class="btn" type="button" id="pagCopiar">Copiar</button><a class="btn" style="text-decoration:none" href="' + esc(URL_COMANDOS) + '" target="_blank" rel="noopener">Abrir ↗</a></div>' +
          '<div class="acciones"><button class="btn pri" type="button" id="pagComando">+ Crear el comando !comandos</button></div>' +
          '<p class="nota">El comando se añade a tu lista; luego pulsa <b>💾 Guardar (en vivo)</b>.</p>' +
        '</div>' +
        '<div class="card" id="b8Card"><h2>🎱 Bola 8</h2>' +
          '<p class="nota">AletaBot contesta <code>!bola8 ¿pregunta?</code> con una de estas respuestas y le añade un comentario suyo. Los tres grupos salen igual de seguido; la misma pregunta en el mismo directo recibe la misma respuesta, y muy de vez en cuando sale una sorpresa.</p>' +
          '<div class="ovestado" id="b8Estado">Cargando…</div>' +
          '<div id="b8Lista"></div>' +
          '<div class="acciones"><button class="btn" type="button" id="b8Mas">+ Respuesta</button><button class="btn" type="button" id="b8Inicial">↺ Restaurar lista inicial</button><button class="btn pri" type="button" id="b8Guardar">💾 Guardar</button></div>' +
          '<p class="nota">Comandos fijos de AletaBot (van antes que los de tu lista): <code>!bola8</code> (también <code>!bola</code> y <code>!8ball</code>) y <code>!clip</code>, que crea el clip a tu nombre y dice en el chat quién lo hizo. Para <code>!clip</code>, conecta tu canal en 🔌 Conexiones.</p>' +
        '</div>' +
        '<div class="card" id="emCard"><h2>😺 Emotes de AletaBot</h2>' +
          '<p class="nota">AletaBot tiene sub en tu canal, así que puede usar tus emotes. Marca los que quieres que use y, si quieres, escribe cuándo (por ejemplo: "cariño", "cuando algo le da risa"). Como mucho uno por mensaje, y no en todos.</p>' +
          '<div class="ovestado" id="emEstado">Cargando…</div>' +
          '<div id="emLista" class="emlista"></div>' +
          '<div class="acciones"><button class="btn pri" type="button" id="emGuardar">💾 Guardar</button></div>' +
          '<p class="nota">Los emotes de sub de nivel 2 o 3 solo funcionan si la sub de AletaBot es de ese nivel; los de bits, solo si los ha desbloqueado.</p>' +
        '</div>' +
        '<div class="card"><h2>🧪 Probar</h2>' +
          '<p class="nota">Escribe como si fueras alguien del chat. Te muestra lo que contestaría AletaBot <b>sin escribir nada en tu chat</b> ni sumar contadores. Usa también los cambios que aún no has guardado.</p>' +
          '<div class="acciones botbarra"><input type="text" id="botProbarTxt" aria-label="Mensaje de prueba del comando" placeholder="!beso @alguien"><button class="btn pri" type="button" id="botProbar">Probar</button></div>' +
          '<div class="botres" id="botRes" hidden></div>' +
        '</div>' +
        '<div class="card"><h2>🧩 Variables</h2><ul class="botvars">' +
          VARIABLES.map(([v, d]) => '<li><code>' + esc(v) + '</code><span>' + esc(d) + '</span></li>').join('') +
        '</ul><p class="nota">Si una respuesta empieza por <code>/me</code>, se envía como mensaje normal (Twitch no deja usar /me desde un bot).</p>' +
        '<p class="nota">Cuando todo funcione, quita a Nightbot de tu canal para que no contesten los dos a la vez.</p></div>' +
    '</div>';

  const lista = $('#botLista', app), estado = $('#botEstado', app);
  const pags = $('#botPags', app), arriba = $('#botArriba', app), der = $('#botDer', app), cmdCard = $('#botCmdCard', app);
  st.pag = 0;
  // Páginas de comandos: con dos columnas, cada página llena el alto de la columna de al lado (Sorteo, Encuesta y Predicción);
  // en una sola columna (móvil), 8 por página. Los comandos se pintan todos y solo se ocultan: editar no pierde el cursor.
  function paginar() {
    const items = [...lista.querySelectorAll(':scope > .bcmd')];
    if (!items.length) { pags.hidden = true; return; }
    items.forEach(el => { el.style.display = ''; });
    const paginas = [];
    const dos = getComputedStyle(arriba).gridTemplateColumns.trim().split(/\s+/).length > 1;
    if (dos && der.offsetHeight > 0) {
      pags.hidden = false;
      const cuenta = lista.querySelector('.botcuenta');
      const alto = Math.max(380, der.offsetHeight - cmdCard.offsetHeight - pags.offsetHeight - 24 - 20 - (cuenta ? cuenta.offsetHeight + 10 : 0));
      let pag = [], suma = 0;
      items.forEach(el => { const h = el.offsetHeight + 10; if (pag.length && suma + h > alto) { paginas.push(pag); pag = []; suma = 0; } pag.push(el); suma += h; });
      if (pag.length) paginas.push(pag);
    } else for (let i = 0; i < items.length; i += 8) paginas.push(items.slice(i, i + 8));
    st.pag = Math.max(0, Math.min(st.pag, paginas.length - 1));
    paginas.forEach((p, k) => p.forEach(el => { el.style.display = k === st.pag ? '' : 'none'; }));
    pags.hidden = paginas.length < 2;
    if (paginas.length < 2) { pags.innerHTML = ''; return; }
    // botones: ‹ 1 2 3 › (con muchas páginas, la primera, la última y las de alrededor)
    const n = paginas.length, ver = new Set([0, n - 1, st.pag - 1, st.pag, st.pag + 1]);
    let html = '<button class="btn" type="button" data-pag="' + (st.pag - 1) + '"' + (st.pag ? '' : ' disabled') + ' aria-label="Página anterior">‹</button>', hueco = false;
    for (let k = 0; k < n; k++) {
      if (!ver.has(k)) { if (!hueco) html += '<span class="botpagsx">…</span>'; hueco = true; continue; }
      hueco = false;
      html += '<button class="btn' + (k === st.pag ? ' pri' : '') + '" type="button" data-pag="' + k + '"' + (k === st.pag ? ' aria-current="page"' : '') + '>' + (k + 1) + '</button>';
    }
    pags.innerHTML = html + '<button class="btn" type="button" data-pag="' + (st.pag + 1) + '"' + (st.pag < n - 1 ? '' : ' disabled') + ' aria-label="Página siguiente">›</button>';
  }
  pags.addEventListener('click', e => {
    const b = e.target.closest('[data-pag]'); if (!b || b.disabled) return;
    st.pag = +b.dataset.pag; paginar();
    if (lista.getBoundingClientRect().top < 0) lista.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // la columna de al lado cambia de alto (resultados del sorteo, opciones abiertas, ancho de la ventana…) → se rehacen las páginas
  if (window.ResizeObserver) { let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(paginar, 120); }).observe(der); }
  const pintarEstado = (tipo, txt) => { estado.className = 'ovestado ' + tipo; estado.textContent = txt; };
  const marcar = () => {
    st.pendiente = true;
    try { localStorage.setItem(BORRADOR, JSON.stringify({ comandos: st.comandos, pendiente: true })); } catch (e) {}
    pintarEstado('pend', '✏️ Cambios sin guardar · pulsa "💾 Guardar (en vivo)" para que AletaBot los use.');
  };

  function pintarLista() {
    const f = st.filtro.trim().toLowerCase();
    const visibles = st.comandos.map((c, i) => [c, i]).filter(([c]) => !f || c.nombre.includes(f) || c.respuesta.toLowerCase().includes(f));
    if (!st.comandos.length || !visibles.length) pags.hidden = true;
    if (!st.comandos.length) { lista.innerHTML = '<div class="card"><p class="nota">Aún no hay comandos. Pulsa <b>📥 Importar de Nightbot</b> y pega tu lista, o crea uno con <b>+ Nuevo</b>.</p></div>'; return; }
    if (!visibles.length) { lista.innerHTML = '<div class="card"><p class="nota">Ningún comando coincide con la búsqueda.</p></div>'; return; }
    lista.innerHTML = '<p class="nota botcuenta">' + st.comandos.length + (st.comandos.length === 1 ? ' comando' : ' comandos') + ' · ' + st.comandos.filter(c => c.activo !== false).length + ' activos</p>' +
      visibles.map(([c, i]) => '<div class="ovad bcmd' + (c.activo === false ? ' apagado' : '') + '" data-i="' + i + '">' +
        '<div class="ovadcab"><label class="ovsw" title="Activar o desactivar"><input type="checkbox" data-k="activo"' + (c.activo !== false ? ' checked' : '') + '><span></span></label>' +
          '<input type="text" class="bnombre" data-k="nombre" value="' + esc(c.nombre) + '" placeholder="!comando" maxlength="30" spellcheck="false">' +
          '<button class="btn bborrar" type="button" data-borrar title="Borrar comando">✕</button></div>' +
        '<textarea data-k="respuesta" rows="2" maxlength="500" placeholder="Lo que contesta AletaBot…">' + esc(c.respuesta) + '</textarea>' +
        '<div class="bopts">' +
          '<label><span>Quién puede usarlo</span><select data-k="nivel">' + NIVELES.map(([v, l]) => '<option value="' + v + '"' + (v === (c.nivel || 'todos') ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
          '<label><span>Espera entre usos (s)</span><input type="number" data-k="espera" min="0" max="3600" value="' + (c.espera ?? 5) + '"></label>' +
          '<label><span>Se activa</span><select data-k="exacto"><option value=""' + (c.exacto ? '' : ' selected') + '>Si el mensaje empieza así</option><option value="1"' + (c.exacto ? ' selected' : '') + '>Solo con el mensaje exacto</option></select></label>' +
          (conCount(c) ? '<label><span>Contador $(count)</span><input type="number" data-contador min="0" value="' + (st.contadores[c.nombre] ?? 0) + '"></label>' : '') +
        '</div>' + bloquePagina(c) + '</div>').join('');
    paginar();
  }
  // "En la página pública": si sale, en qué sección, lo que va detrás del comando y su descripción
  function bloquePagina(c) {
    const p = c.pagina || {}, privado = c.nivel === 'mods' || c.nivel === 'streamer';
    const estado = privado ? 'no sale (es de mods)' : p.ver && (p.desc || '').trim() ? 'visible ✓' : p.ver ? 'falta la descripción' : 'oculto';
    return '<details class="soopts bpag"><summary>📄 En la página pública · <span data-pagest>' + estado + '</span></summary>' +
      (privado ? '<p class="nota">Los comandos de mods o solo tuyos nunca salen en la página.</p>' :
      '<div class="bopts">' +
        '<label class="bpagver"><span>Mostrar en la página</span><span class="ovsw"><input type="checkbox" data-p="ver"' + (p.ver ? ' checked' : '') + '><span></span></span></label>' +
        '<label><span>Sección</span><select data-p="grupo">' + GRUPOS_PAG.map(([v, l]) => '<option value="' + v + '"' + (v === (p.grupo || 'diversion') ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
        '<label><span>Lo que va detrás (opcional)</span><input type="text" data-p="arg" maxlength="30" placeholder="@alguien" value="' + esc(p.arg || '') + '"></label>' +
      '</div>' +
      '<label class="f"><span>Descripción en la página</span><input type="text" data-p="desc" maxlength="140" placeholder="Para qué sirve, en una frase" value="' + esc(p.desc || '') + '"></label>' +
      '<p class="nota">En la página nunca sale la respuesta del comando: solo su nombre, la sección y esta descripción.</p>') +
    '</details>';
  }

  // Edición sin volver a pintar (para no perder el cursor)
  lista.addEventListener('input', e => {
    const el = e.target, card = el.closest('[data-i]'); if (!card || el.hasAttribute('data-contador')) return;
    const pk = el.dataset.p;
    if (pk && st.comandos[+card.dataset.i]) {
      const c = st.comandos[+card.dataset.i];
      c.pagina = Object.assign({ ver: false, grupo: 'diversion', arg: '', desc: '' }, c.pagina);
      c.pagina[pk] = pk === 'ver' ? el.checked : el.value;
      const est = card.querySelector('[data-pagest]');
      if (est) est.textContent = c.pagina.ver && c.pagina.desc.trim() ? 'visible ✓' : c.pagina.ver ? 'falta la descripción' : 'oculto';
      marcar(); return;
    }
    const c = st.comandos[+card.dataset.i], k = el.dataset.k; if (!c || !k) return;
    if (k === 'activo') { c.activo = el.checked; card.classList.toggle('apagado', !el.checked); }
    else if (k === 'espera') c.espera = Math.max(0, Math.min(3600, Number(el.value) || 0));
    else if (k === 'exacto') { if (el.value === '1') c.exacto = true; else delete c.exacto; }
    else if (k === 'nombre') c.nombre = el.value.trim().toLowerCase().split(/\s+/)[0] || '';
    else c[k] = el.value;
    marcar();
  });
  lista.addEventListener('change', async e => {
    const el = e.target, card = el.closest('[data-i]'); if (!card) return;
    const c = st.comandos[+card.dataset.i];
    if (el.dataset.k === 'respuesta' && conCount(c) !== !!card.querySelector('[data-contador]')) pintarLista();
    if (!el.hasAttribute('data-contador') || !c) return;
    const valor = Math.max(0, Math.round(Number(el.value) || 0));
    try {
      const d = await pedir({ accion: 'contador', nombre: c.nombre, valor });
      if (d.ok) { st.contadores[c.nombre] = valor; aviso('Contador de ' + c.nombre + ' en ' + valor + ' ✓'); }
      else aviso(d.error === 'sql' ? 'Falta ejecutar 04_comandos.sql en Supabase.' : errTexto(d), 5000);
    } catch (er) { aviso('No encuentro la función bot-comandos.', 5000); }
  });
  lista.addEventListener('click', e => {
    const b = e.target.closest('[data-borrar]'); if (!b) return;
    const i = +b.closest('[data-i]').dataset.i, c = st.comandos[i];
    if (!confirmarBorrado(b, c)) return;
    st.comandos.splice(i, 1); marcar(); pintarLista();
  });
  // Borrar pide un segundo clic (sin ventanas emergentes)
  function confirmarBorrado(b, c) {
    if (b.dataset.seguro) return true;
    b.dataset.seguro = '1'; b.textContent = '¿Borrar ' + (c.nombre || 'este') + '?'; b.classList.add('pri');
    setTimeout(() => { if (b.isConnected) { delete b.dataset.seguro; b.textContent = '✕'; b.classList.remove('pri'); } }, 3000);
    return false;
  }

  $('#botBuscar', app).addEventListener('input', e => { st.filtro = e.target.value; st.pag = 0; pintarLista(); });
  $('#botNuevo', app).addEventListener('click', () => {
    st.filtro = ''; $('#botBuscar', app).value = '';
    st.comandos.unshift(nuevoCmd({ nombre: '!' })); st.pag = 0; marcar(); pintarLista();
    const n = $('.bnombre', lista); if (n) { n.focus(); n.setSelectionRange(1, 1); }
  });
  $('#botImportarAbrir', app).addEventListener('click', () => { $('#botImport', app).hidden = false; $('#botImportTxt', app).focus(); });
  $('#botImportCerrar', app).addEventListener('click', () => { $('#botImport', app).hidden = true; });
  $('#botImportar', app).addEventListener('click', () => {
    const nuevos = desdeNightbot($('#botImportTxt', app).value);
    if (!nuevos.length) { $('#botImportInfo', app).textContent = 'No encontré comandos. Usa el formato !comando: respuesta'; return; }
    let reemplazados = 0;
    nuevos.forEach(n => {
      const i = st.comandos.findIndex(c => c.nombre === n.nombre);
      if (i >= 0) { st.comandos[i] = Object.assign(st.comandos[i], { respuesta: n.respuesta, activo: true }); reemplazados++; }
      else st.comandos.push(nuevoCmd(n));
    });
    st.comandos.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    $('#botImportTxt', app).value = ''; $('#botImport', app).hidden = true;
    marcar(); pintarLista();
    aviso(nuevos.length + ' comandos importados' + (reemplazados ? ' (' + reemplazados + ' reemplazados)' : '') + '. Revisa y pulsa Guardar.', 5000);
  });

  $('#botGuardar', app).addEventListener('click', async e => {
    const b = e.currentTarget;
    const vacios = st.comandos.filter(c => !c.nombre || !c.respuesta.trim() || c.nombre === '!');
    if (vacios.length) { aviso('Hay ' + vacios.length + (vacios.length === 1 ? ' comando sin nombre o sin respuesta' : ' comandos sin nombre o sin respuesta') + ': complétalos o bórralos.', 5000); return; }
    const nombres = st.comandos.map(c => c.nombre), rep = nombres.find((n, i) => nombres.indexOf(n) !== i);
    if (rep) { aviso('El comando ' + rep + ' está repetido.', 5000); return; }
    b.disabled = true; pintarEstado('pend', 'Guardando…');
    try {
      const d = await pedir({ accion: 'guardar', comandos: st.comandos });
      if (d.ok) {
        st.pendiente = false; try { localStorage.removeItem(BORRADOR); } catch (er) {}
        pintarEstado('ok', '✅ Guardado: ' + d.total + (d.total === 1 ? ' comando' : ' comandos') + '. AletaBot los usa en unos segundos.');
        aviso('¡Comandos guardados! 🦈');
      } else pintarEstado('mal', errTexto(d));
    } catch (er) { pintarEstado('mal', 'No encuentro la función bot-comandos. ¿Está creada en Supabase?'); }
    b.disabled = false;
  });

  const probar = async () => {
    const t = $('#botProbarTxt', app).value.trim(), res = $('#botRes', app);
    if (!t) return;
    res.hidden = false; res.className = 'botres'; res.textContent = 'Probando…';
    try {
      const d = await pedir({ accion: 'probar', texto: t, comandos: st.comandos });
      if (!d.ok) { res.className = 'botres mal'; res.textContent = errTexto(d); return; }
      if (!d.comando) { res.className = 'botres mal'; res.textContent = 'Ningún comando activo empieza así.'; return; }
      if (d.fijo) { res.innerHTML = '<b>AletaBot</b><span>' + esc(d.respuesta || '') + '</span>'; return; }
      res.innerHTML = '<b>AletaBot</b><span>' + esc(d.respuesta || '(respuesta vacía)') + '</span>';
    } catch (er) { res.className = 'botres mal'; res.textContent = 'No encuentro la función bot-comandos.'; }
  };
  $('#botProbar', app).addEventListener('click', probar);
  $('#botProbarTxt', app).addEventListener('keydown', e => { if (e.key === 'Enter') probar(); });

  // ---------- Página de comandos ----------
  $('#pagCopiar', app).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(URL_COMANDOS); aviso('Enlace copiado 📜'); }
    catch (e) { $('#pagUrl', app).select(); aviso('Cópialo con Ctrl+C', 3000); }
  });
  $('#pagComando', app).addEventListener('click', () => {
    const respuesta = '📜 Todos los comandos del chat, aquí: ' + URL_COMANDOS;
    const ya = st.comandos.find(c => c.nombre === '!comandos');
    if (ya) ya.respuesta = respuesta; else st.comandos.unshift(nuevoCmd({ nombre: '!comandos', respuesta, espera: 10 }));
    marcar(); pintarLista();
    aviso((ya ? 'Actualicé' : 'Añadí') + ' !comandos. Pulsa 💾 Guardar (en vivo) 🦈', 5000);
  });

  // ---------- Bola 8 ----------
  const B8_TIPOS = [['si', '✅ Sí'], ['duda', '🤔 Dudosa'], ['no', '❌ No']];
  const b8 = { lista: [], inicial: [] };
  const b8Lista = $('#b8Lista', app), b8Est = $('#b8Estado', app);
  const b8Estado = (tipo, txt) => { b8Est.className = 'ovestado ' + tipo; b8Est.textContent = txt; };
  const b8Cuenta = () => B8_TIPOS.map(([v, l]) => l + ': ' + b8.lista.filter(r => r.tipo === v && r.t.trim()).length).join(' · ');
  function b8Pintar() {
    b8Lista.innerHTML = b8.lista.map((r, i) => '<div class="ovadcab b8fila" data-i="' + i + '">' +
      '<select data-k="tipo" aria-label="Tipo de respuesta">' + B8_TIPOS.map(([v, l]) => '<option value="' + v + '"' + (v === r.tipo ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
      '<input type="text" data-k="t" maxlength="80" aria-label="Respuesta de la bola" placeholder="Respuesta de la bola…" value="' + esc(r.t) + '">' +
      '<button class="btn bborrar" type="button" data-borrar title="Borrar respuesta">✕</button></div>').join('');
  }
  const b8Marcar = () => b8Estado('pend', '✏️ Cambios sin guardar · ' + b8Cuenta());
  b8Lista.addEventListener('input', e => {
    const f = e.target.closest('[data-i]'), k = e.target.dataset.k; if (!f || k !== 't') return;
    b8.lista[+f.dataset.i].t = e.target.value; b8Marcar();
  });
  b8Lista.addEventListener('change', e => {
    const f = e.target.closest('[data-i]'); if (!f || e.target.dataset.k !== 'tipo') return;
    b8.lista[+f.dataset.i].tipo = e.target.value; b8Marcar();
  });
  b8Lista.addEventListener('click', e => {
    const f = e.target.closest('[data-i]'); if (!f || !e.target.closest('[data-borrar]')) return;
    b8.lista.splice(+f.dataset.i, 1); b8Pintar(); b8Marcar();
  });
  $('#b8Mas', app).addEventListener('click', () => {
    if (b8.lista.length >= 60) { aviso('Como mucho 60 respuestas.', 4000); return; }
    b8.lista.push({ tipo: 'si', t: '' }); b8Pintar(); b8Marcar();
    const ins = b8Lista.querySelectorAll('input[data-k="t"]'); if (ins.length) ins[ins.length - 1].focus();
  });
  $('#b8Inicial', app).addEventListener('click', () => {
    if (!b8.inicial.length || !confirm('¿Cambiar tu lista por la lista inicial? Las respuestas que añadiste se pierden al guardar.')) return;
    b8.lista = b8.inicial.map(r => Object.assign({}, r)); b8Pintar(); b8Marcar();
  });
  $('#b8Guardar', app).addEventListener('click', async e => {
    const b = e.currentTarget, limpias = b8.lista.filter(r => r.t.trim());
    if (!limpias.length && !confirm('La lista está vacía: AletaBot volverá a usar la lista inicial. ¿Guardar así?')) return;
    b.disabled = true;
    try {
      const d = await pedir({ accion: 'bola8_guardar', respuestas: limpias });
      if (d.ok) { b8.lista = d.respuestas; b8Pintar(); b8Estado('ok', '✅ Guardado · ' + b8Cuenta()); aviso('¡Respuestas de la bola 8 guardadas! 🎱'); }
      else b8Estado('mal', errTexto(d));
    } catch (er) { b8Estado('mal', 'No encuentro la función bot-comandos.'); }
    b.disabled = false;
  });
  (async () => {
    try {
      const d = await pedir({ accion: 'bola8' });
      if (!d.ok) { b8Estado('mal', errTexto(d)); return; }
      b8.lista = d.respuestas || []; b8.inicial = d.inicial || []; b8Pintar(); b8Estado('ok', b8Cuenta());
    } catch (er) { b8Estado('mal', 'No encuentro la función bot-comandos.'); }
  })();

  // ---------- Emotes de AletaBot ----------
  const em = { twitch: [], elegidos: {}, max: 30 };
  const emLista = $('#emLista', app), emEst = $('#emEstado', app);
  const emEstado = (tipo, txt) => { emEst.className = 'ovestado ' + tipo; emEst.textContent = txt; };
  const NIVEL_EM = e => e.tipo === 'follower' ? 'seguidores' : e.tipo === 'bitstier' ? 'bits' : e.tier === '2000' ? 'sub nivel 2' : e.tier === '3000' ? 'sub nivel 3' : 'sub';
  const emCuenta = () => Object.keys(em.elegidos).length + ' elegidos (máx. ' + em.max + ')';
  function emPintar() {
    const todos = em.twitch.length ? em.twitch : Object.keys(em.elegidos).map(n => ({ n, tier: '', tipo: '', img: '' }));
    if (!todos.length) { emLista.innerHTML = '<p class="nota">No pude leer tus emotes de Twitch. Vuelve a abrir esta pestaña en un momento.</p>'; return; }
    emLista.innerHTML = todos.map(e => {
      const sel = Object.prototype.hasOwnProperty.call(em.elegidos, e.n);
      return '<div class="ovadcab emfila" data-n="' + esc(e.n) + '">' +
        '<label class="ovsw" title="AletaBot puede usarlo"><input type="checkbox" data-k="usar"' + (sel ? ' checked' : '') + '><span></span></label>' +
        (e.img ? '<img src="' + esc(e.img) + '" alt="" width="28" height="28" loading="lazy">' : '') +
        '<div class="emnom"><code>' + esc(e.n) + '</code>' + (e.tipo ? '<small>' + NIVEL_EM(e) + '</small>' : '') + '</div>' +
        '<input type="text" data-k="cuando" maxlength="60" aria-label="Cuándo usar ' + esc(e.n) + '" placeholder="cuándo (opcional)" value="' + esc(sel ? em.elegidos[e.n] : '') + '"' + (sel ? '' : ' disabled') + '>' +
        '</div>';
    }).join('');
  }
  emLista.addEventListener('change', e => {
    const f = e.target.closest('[data-n]'); if (!f || e.target.dataset.k !== 'usar') return;
    const n = f.dataset.n, cuando = f.querySelector('[data-k="cuando"]');
    if (e.target.checked) {
      if (Object.keys(em.elegidos).length >= em.max) { e.target.checked = false; aviso('Como mucho ' + em.max + ' emotes.', 4000); return; }
      em.elegidos[n] = cuando.value; cuando.disabled = false;
    } else { delete em.elegidos[n]; cuando.disabled = true; }
    emEstado('pend', '✏️ Cambios sin guardar · ' + emCuenta());
  });
  emLista.addEventListener('input', e => {
    const f = e.target.closest('[data-n]'); if (!f || e.target.dataset.k !== 'cuando') return;
    if (Object.prototype.hasOwnProperty.call(em.elegidos, f.dataset.n)) { em.elegidos[f.dataset.n] = e.target.value; emEstado('pend', '✏️ Cambios sin guardar · ' + emCuenta()); }
  });
  $('#emGuardar', app).addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const d = await pedir({ accion: 'emotes_guardar', lista: Object.entries(em.elegidos).map(([n, cuando]) => ({ n, cuando })) });
      if (d.ok) { em.elegidos = Object.fromEntries(d.elegidos.map(x => [x.n, x.cuando])); emPintar(); emEstado('ok', '✅ Guardado · ' + emCuenta()); aviso('¡Emotes guardados! AletaBot los usa en unos segundos 😺'); }
      else emEstado('mal', errTexto(d));
    } catch (er) { emEstado('mal', 'No encuentro la función bot-comandos.'); }
    b.disabled = false;
  });
  (async () => {
    try {
      const d = await pedir({ accion: 'emotes' });
      if (!d.ok) { emEstado('mal', errTexto(d)); return; }
      em.twitch = d.twitch || []; em.max = d.max || 30;
      em.elegidos = Object.fromEntries((d.elegidos || []).map(x => [x.n, x.cuando]));
      emPintar(); emEstado(em.twitch.length ? 'ok' : 'mal', em.twitch.length ? em.twitch.length + ' emotes en tu canal · ' + emCuenta() : 'No pude leer tus emotes de Twitch · ' + emCuenta());
    } catch (er) { emEstado('mal', 'No encuentro la función bot-comandos.'); }
  })();

  // ---------- Sorteo ----------
  const soEst = $('#soEstado', app);
  let soVivo = false, enVivo = false, prVivo = false;
  const leerGET = fn => window.KyoSondeo ? window.KyoSondeo.pedir(fn)
    : fetch(FN(fn), { headers: HDR, cache: 'no-store' }).then(r => r.ok ? r.json() : null);
  // la sección que contiene AletaBot: data-panel en el Estudio 2026, data-vista en el panel 2027
  const seccion = app.closest('[data-panel],[data-vista]');
  const panelVisible = () => document.visibilityState === 'visible' && !!seccion && !seccion.hidden;
  function refrescarSolo(leer, enMarcha) {
    let ultima = Date.now();
    const ya = () => { if (panelVisible()) { ultima = Date.now(); leer(); } };
    setInterval(() => { if (panelVisible() && Date.now() - ultima >= (enMarcha() ? 4000 : 20000)) ya(); }, 1000);
    if (seccion) new MutationObserver(ya).observe(seccion, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('visibilitychange', ya);
  }
  const TXT_EST = { inactivo: 'No hay ningún sorteo activo.', abierto: '🫧 Abierto: la gente puede entrar.', cerrado: '🔒 Entradas cerradas: elige ganador.', ganador: '🎉 Ganó:' };
  const ERR_SO = { vacio: 'Nadie ha participado todavía.', sin_mas: 'Ya no quedan participantes sin premio.', sin_sorteo: 'No hay ningún sorteo abierto.', ocupado: 'Ya hay un sorteo en marcha: elige ganador o quítalo antes de abrir otro.' };
  function pintarSorteo(d) {
    if (!d || !d.ok) { soEst.className = 'ovestado mal'; soEst.textContent = d && d.error === 'tabla' ? 'Falta ejecutar 05_sorteos.sql en Supabase.' : 'No encuentro la función sorteo. ¿Está creada en Supabase?'; return; }
    soEst.className = 'ovestado ' + (d.estado === 'inactivo' ? '' : 'ok');
    soEst.textContent = (d.premio && d.estado !== 'inactivo' ? '🎁 ' + d.premio + ' · ' : '') + TXT_EST[d.estado] + (d.ganador && d.estado === 'ganador' ? ' ' + d.ganador.nombre + ' 💙' : '');
    const n = d.total || 0;
    $('#soPart', app).innerHTML = d.estado === 'inactivo' ? '' : '<b>' + n + (n === 1 ? ' participante' : ' participantes') + '</b>' +
      (d.nombres && d.nombres.length ? '<span>' + d.nombres.slice(-12).reverse().map(esc).join(' · ') + (n > 12 ? ' …' : '') + '</span>' : '');
  }
  async function leerSorteo() {
    try { const d = await leerGET('sorteo'); soVivo = !!(d && (d.estado === 'abierto' || d.estado === 'cerrado')); pintarSorteo(d); }
    catch (er) { pintarSorteo(null); }
  }
  $('#sorteoCard', app).addEventListener('click', async e => {
    const b = e.target.closest('[data-so]'); if (!b) return;
    const accion = b.dataset.so, cuerpo = { accion };
    if (accion === 'abrir') { cuerpo.premio = $('#soPremio', app).value.trim(); if (!cuerpo.premio) { aviso('Escribe el premio primero'); $('#soPremio', app).focus(); return; } }
    b.disabled = true;
    try {
      const d = await pedirA('sorteo', cuerpo);
      if (d.ok) { pintarSorteo(d); aviso({ abrir: '¡Sorteo abierto! AletaBot lo anuncia en el chat 🎁', cerrar: 'Entradas cerradas 🔒', ganador: '¡Ganador elegido! Míralo en el overlay 🎉', cancelar: 'Sorteo quitado de la pantalla' }[accion]); if (accion === 'abrir') $('#soPremio', app).value = ''; }
      else aviso(ERR_SO[d.error] || errTexto(d), 5000);
    } catch (er) { aviso('No encuentro la función sorteo.', 5000); }
    b.disabled = false;
  });
  $('#soGuardar', app).addEventListener('click', async () => {
    const ajustes = { palabra: $('#soPalabra', app).value, minutos: $('#soMin', app).value, soloSubs: $('#soSubs', app).checked, suerteSubs: $('#soSuerte', app).checked, sinRepetir: $('#soRepetir', app).checked };
    try { const d = await pedirA('sorteo', { accion: 'ajustes', ajustes }); if (d.ok) { ponerOpciones(d.ajustes); aviso('Opciones del sorteo guardadas ✓'); } else aviso(errTexto(d), 5000); }
    catch (er) { aviso('No encuentro la función sorteo.', 5000); }
  });
  function ponerOpciones(a) {
    if (!a) return;
    $('#soPalabra', app).value = a.palabra || '!participar'; $('#soMin', app).value = a.minutos || 0;
    $('#soSubs', app).checked = !!a.soloSubs; $('#soSuerte', app).checked = !!a.suerteSubs; $('#soRepetir', app).checked = !!a.sinRepetir;
  }
  pedirA('sorteo', { accion: 'ajustes' }).then(d => { if (d.ok) ponerOpciones(d.ajustes); }).catch(() => {});
  leerSorteo();
  // Mientras la pestaña está a la vista se refresca solo: cada 4 s si hay algo en marcha, cada 20 s si no.
  // (Cada consulta es una invocación de Supabase: el plan gratis trae 500.000 al mes.)
  refrescarSolo(leerSorteo, () => soVivo);

  // ---------- Encuesta ----------
  const enEst = $('#enEstado', app);
  const ERR_EN = { faltan_opciones: 'Escribe la pregunta y al menos 2 opciones.', ocupada: 'Ya hay una encuesta abierta: ciérrala o quítala antes de abrir otra.' };
  function pintarEncuesta(e) {
    if (!e) { enEst.className = 'ovestado mal'; enEst.textContent = 'No encuentro la función encuesta. ¿Está creada en Supabase? (y ejecutado 06_encuestas.sql)'; $('#enRes', app).innerHTML = ''; return; }
    const abierta = e.estado === 'abierta' && (!e.cierra || Date.parse(e.cierra) > Date.parse(e.ahora || new Date().toISOString()));
    enEst.className = 'ovestado ' + (e.estado === 'inactivo' ? '' : 'ok');
    enEst.textContent = e.estado === 'inactivo' ? 'No hay ninguna encuesta activa.' : (abierta ? '🗳 Abierta: ' : '🏁 Cerrada: ') + e.pregunta;
    const t = e.total || 0;
    $('#enRes', app).innerHTML = e.estado === 'inactivo' ? '' : (e.opciones || []).map((o, i) => {
      const v = (e.votos || [])[i] || 0, p = t ? Math.round(v / t * 100) : 0, g = (e.ganadoras || []).includes(i);
      return '<div class="enfila' + (g ? ' gano' : '') + '"><span>' + (i + 1) + '. ' + esc(o) + (g ? ' 🏆' : '') + '</span><b>' + p + '% · ' + v + '</b><i style="width:' + p + '%"></i></div>';
    }).join('') + '<p class="nota">' + t + (t === 1 ? ' voto' : ' votos') + '</p>';
  }
  async function leerEncuesta() {
    try { const d = await leerGET('encuesta'); enVivo = !!(d && d.ok && d.encuesta && d.encuesta.estado === 'abierta'); pintarEncuesta(d && d.ok ? d.encuesta : null); }
    catch (er) { pintarEncuesta(null); }
  }
  $('#enMas', app).addEventListener('click', () => { const h = $('#enOps [data-op][hidden]', app); if (h) { h.hidden = false; h.focus(); } if (!$('#enOps [data-op][hidden]', app)) $('#enMas', app).hidden = true; });
  $('#encCard', app).addEventListener('click', async e => {
    const b = e.target.closest('[data-en]'); if (!b) return;
    const accion = b.dataset.en, cuerpo = { accion };
    if (accion === 'abrir') {
      cuerpo.pregunta = $('#enPregunta', app).value.trim();
      cuerpo.opciones = $$('#enOps [data-op]', app).map(i => i.value.trim()).filter(Boolean);
      if (!cuerpo.pregunta || cuerpo.opciones.length < 2) { aviso(ERR_EN.faltan_opciones); return; }
    }
    b.disabled = true;
    try {
      const d = await pedirA('encuesta', cuerpo);
      if (d.ok) {
        pintarEncuesta(d.encuesta);
        aviso({ abrir: '¡Encuesta abierta! AletaBot la anuncia en el chat 📊', cerrar: 'Encuesta cerrada: AletaBot anuncia el resultado 🏁', cancelar: 'Encuesta quitada de la pantalla' }[accion]);
        if (accion === 'abrir') { $('#enPregunta', app).value = ''; $$('#enOps [data-op]', app).forEach((i, k) => { i.value = ''; i.hidden = k > 2; }); $('#enMas', app).hidden = false; }
      } else aviso(ERR_EN[d.error] || errTexto(d), 5000);
    } catch (er) { aviso('No encuentro la función encuesta.', 5000); }
    b.disabled = false;
  });
  $('#enGuardar', app).addEventListener('click', async () => {
    try { const d = await pedirA('encuesta', { accion: 'ajustes', ajustes: { minutos: $('#enMin', app).value } }); if (d.ok) { $('#enMin', app).value = d.ajustes.minutos; aviso('Opciones de la encuesta guardadas ✓'); } else aviso(errTexto(d), 5000); }
    catch (er) { aviso('No encuentro la función encuesta.', 5000); }
  });
  pedirA('encuesta', { accion: 'ajustes' }).then(d => { if (d.ok) $('#enMin', app).value = d.ajustes.minutos; }).catch(() => {});
  leerEncuesta();
  refrescarSolo(leerEncuesta, () => enVivo);

  // ---------- Predicción (de Twitch, con puntos del canal) ----------
  const prEst = $('#prEstado', app);
  const ERR_PR = {
    sin_canal: 'Primero conecta tu canal: 🔌 Conexiones → "Conectar mi canal" (con tu cuenta KyoSumiVT).',
    permiso: 'Twitch no dio permiso: vuelve a conectar tu canal en 🔌 Conexiones.',
    ocupada: 'Ya hay una predicción en marcha: resuélvela o cancélala antes de abrir otra.',
    sin_prediccion: 'No hay ninguna predicción en marcha.',
    ya_bloqueada: 'Las apuestas ya estaban cerradas: ahora elige la opción ganadora.',
    opcion_mala: 'Esa opción no existe.',
    faltan_opciones: 'Escribe la pregunta y al menos 2 opciones.',
    twitch: 'Twitch no dejó hacerlo ahora mismo. ¿Eres afiliada o partner?'
  };
  const pts = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : String(n || 0);
  let prActual = null;
  function pintarPrediccion(d) {
    if (!d) { prEst.className = 'ovestado mal'; prEst.textContent = 'No encuentro la función prediccion. ¿Está creada en Supabase?'; $('#prRes', app).innerHTML = ''; return; }
    if (!d.ok) { prEst.className = 'ovestado mal'; prEst.textContent = ERR_PR[d.error] || errTexto(d); $('#prRes', app).innerHTML = ''; prActual = null; return; }
    const p = d.prediccion || {}; prActual = p;
    const vivo = p.estado === 'active' || p.estado === 'locked';
    prEst.className = 'ovestado ' + (vivo ? 'ok' : '');
    prEst.textContent = p.estado === 'active' ? '🔮 Abierta: ' + p.titulo : p.estado === 'locked' ? '🔒 Apuestas cerradas: ' + p.titulo + ' · elige la ganadora'
      : p.estado === 'resolved' ? '🏆 Última: ' + p.titulo : p.estado === 'canceled' ? '↩ Última (cancelada): ' + p.titulo : 'No hay ninguna predicción en marcha.';
    const t = p.total || 0;
    $('#prRes', app).innerHTML = (p.opciones || []).map((o, i) => {
      const pc = t ? Math.round(o.puntos / t * 100) : 0, g = p.ganadora === i && p.estado === 'resolved';
      return '<div class="enfila' + (g ? ' gano' : '') + '"><span>' + (i + 1) + '. ' + esc(o.titulo) + (g ? ' 🏆' : '') + '</span><b>' + pc + '% · ' + pts(o.puntos) + ' · ' + o.gente + ' 👤</b><i style="width:' + pc + '%"></i></div>' +
        (vivo ? '<button class="btn prgana" type="button" data-pr="resolver" data-op="' + (i + 1) + '">🏆 Ganó «' + esc(o.titulo) + '»</button>' : '');
    }).join('') + (p.opciones ? '<p class="nota">' + pts(t) + ' puntos · ' + (p.gente || 0) + ' personas</p>' : '');
  }
  async function leerPrediccion() {
    try { const d = await leerGET('prediccion'); const p = d && d.prediccion; prVivo = !!(p && (p.estado === 'active' || p.estado === 'locked')); pintarPrediccion(d); }
    catch (er) { pintarPrediccion(null); }
  }
  $('#prMas', app).addEventListener('click', () => { const h = $('#prOps [data-op][hidden]', app); if (h) { h.hidden = false; h.focus(); } if (!$('#prOps [data-op][hidden]', app)) $('#prMas', app).hidden = true; });
  $('#predCard', app).addEventListener('click', async e => {
    const b = e.target.closest('[data-pr]'); if (!b) return;
    const accion = b.dataset.pr, cuerpo = { accion };
    if (accion === 'abrir') {
      cuerpo.titulo = $('#prTitulo', app).value.trim();
      cuerpo.opciones = $$('#prOps [data-op]', app).map(i => i.value.trim()).filter(Boolean);
      if ($('#prTiempo', app).value) cuerpo.segundos = Number($('#prTiempo', app).value);
      if (!cuerpo.titulo || cuerpo.opciones.length < 2) { aviso(ERR_PR.faltan_opciones); return; }
    }
    if (accion === 'resolver') cuerpo.opcion = Number(b.dataset.op);
    if (accion === 'cancelar' && !b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { delete b.dataset.seguro; b.textContent = '↩ Cancelar (devuelve puntos)'; }, 3000); return; }
    b.disabled = true;
    try {
      const d = await pedirA('prediccion', cuerpo);
      if (d.ok) {
        pintarPrediccion(d);
        aviso({ abrir: '¡Predicción abierta en Twitch! AletaBot la anuncia 🔮', bloquear: 'Apuestas cerradas 🔒', resolver: '¡Puntos repartidos! 🏆', cancelar: 'Predicción cancelada: puntos devueltos ↩' }[accion]);
        if (accion === 'abrir') { $('#prTitulo', app).value = ''; $$('#prOps [data-op]', app).forEach((i, k) => { i.value = ''; i.hidden = k > 1; }); $('#prMas', app).hidden = false; }
      } else aviso(ERR_PR[d.error] || errTexto(d), 6000);
    } catch (er) { aviso('No encuentro la función prediccion.', 5000); }
    b.disabled = false;
    if (accion === 'cancelar') { delete b.dataset.seguro; b.textContent = '↩ Cancelar (devuelve puntos)'; }
  });
  $('#prGuardar', app).addEventListener('click', async () => {
    try { const d = await pedirA('prediccion', { accion: 'ajustes', ajustes: { segundos: $('#prSeg', app).value } }); if (d.ok) { $('#prSeg', app).value = d.ajustes.segundos; aviso('Opciones de la predicción guardadas ✓'); } else aviso(errTexto(d), 5000); }
    catch (er) { aviso('No encuentro la función prediccion.', 5000); }
  });
  pedirA('prediccion', { accion: 'ajustes' }).then(d => { if (d.ok) $('#prSeg', app).value = d.ajustes.segundos; }).catch(() => {});
  leerPrediccion();
  refrescarSolo(leerPrediccion, () => prVivo);

  // Carga: lo guardado en Supabase, salvo que haya un borrador sin guardar en este navegador
  (async () => {
    try {
      const d = await pedir({ accion: 'leer' });
      if (!d.ok) { pintarEstado('mal', errTexto(d)); if (borrador && borrador.comandos) { st.comandos = borrador.comandos; pintarLista(); } return; }
      st.contadores = d.contadores || {};
      if (borrador && borrador.pendiente && Array.isArray(borrador.comandos)) {
        st.comandos = borrador.comandos; st.pendiente = true;
        pintarEstado('pend', '✏️ Tienes cambios sin guardar de la última vez. Pulsa "💾 Guardar (en vivo)" para que AletaBot los use.');
      } else {
        st.comandos = d.comandos || [];
        pintarEstado(d.sql === false ? 'mal' : 'ok', d.sql === false ? 'Falta ejecutar 04_comandos.sql en Supabase (contadores y espera entre usos).' : (st.comandos.length ? '✅ ' + st.comandos.length + ' comandos activos en AletaBot.' : 'Aún no hay comandos guardados.'));
      }
      pintarLista();
    } catch (er) {
      pintarEstado('mal', 'No encuentro la función bot-comandos. ¿Está creada en Supabase?');
      if (borrador && borrador.comandos) { st.comandos = borrador.comandos; pintarLista(); }
    }
  })();
}
window.kyoBot = { abrir };
