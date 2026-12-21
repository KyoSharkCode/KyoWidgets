// Temporada 2027 · Widgets de OBS (sección Widgets del panel 2027)
// Una tarjeta por widget: vista previa en vivo (con datos de ejemplo), sus opciones y el enlace para la
// fuente de navegador de OBS. Los widgets viven en overlays/2027/ (públicos, como los de 2026) y usan los
// mismos datos y controles de Shark Studio.
(function () {
  // rutas relativas a este archivo (2027/), no a la página: funciona igual en la raíz y en 2027/perfiles.html
  const AQUI = (document.currentScript && document.currentScript.src) || location.href;
  const R = (p) => new URL(p, AQUI).href;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // opciones: [clave, etiqueta, [[valor, texto], …]] — la primera es la de por defecto (no va en el enlace)
  const WIDGETS = [
    { id: 'spotify', n: 'Música · Entrada', archivo: 'spotify.html', tam: [660, 220], lista: true,
      d: 'La canción que suena en tu Spotify, en la entrada nueva. Octubre y Navidad son ediciones especiales y llevan la luna.',
      opciones: [['estilo', 'Estilo', [['normal', 'Normal'], ['octubre', 'Octubre'], ['navidad', 'Navidad']]],
                 ['modo', 'Cuándo se ve', [['siempre', 'Siempre que suena'], ['cambio', 'Solo al cambiar de canción']]]] },
    { id: 'anuncios', n: 'Anuncios', archivo: 'anuncios.html', lista: true,
      tam: (v) => v.diseno === 'cinta' ? [1834, 74] : [640, 190],
      nota: (v) => v.diseno === 'cinta' ? 'En OBS: fuente de navegador de 1834 × 74 abajo en Just Chatting, en x 43, y 984. En la vertical, 1018 × 74 en x 31, y 1820.' : 'En OBS: fuente de navegador de 640 × 190, sobre el juego.',
      d: 'Los anuncios que editas en Anuncios en vivo, todos los activos. La tarjeta los muestra de uno en uno sobre el juego; la cinta los recorre en bucle continuo abajo en Just Chatting.',
      opciones: [['diseno', 'Diseño', [['tarjeta', 'Tarjeta compacta'], ['cinta', 'Cinta de Just Chatting']]],
                 ['cada', 'Descanso entre vueltas', [['0', 'Siempre en pantalla'], ['5', '5 min'], ['10', '10 min'], ['15', '15 min']], (v) => v.diseno !== 'cinta']] },
    { id: 'prediccion', n: 'Predicción compacta', archivo: 'prediccion.html', lista: true, tam: [540, 330],
      d: 'La predicción de Twitch con tus puntos del canal: entra por su lado, se encoge a una píldora al cerrar las apuestas y la ganadora brilla en oro. Solo se ve mientras hay una predicción.',
      opciones: [['lado', 'Lado', [['izq', 'Izquierda'], ['der', 'Derecha']]]],
      acciones: [['Abrir', 'abrir'], ['Apuestas', 'apuestas'], ['Cerrar apuestas', 'bloquear'], ['Resultado', 'resolver'], ['Cancelar', 'cancelar'], ['Seis opciones', 'muchas']] },
    { id: 'sorteo', n: 'Sorteo y encuesta', archivo: 'sorteo.html', lista: true, tam: [540, 340],
      d: 'Los sorteos y encuestas que haces desde el Estudio, compactos. Sorteo: el premio, la gente como burbujas y el ganador en oro tras la ola. Encuesta: las opciones se llenan con los votos y la ganadora pasa a oro. Si hay los dos a la vez se turnan cada 10 s. Solo se ve mientras hay alguno.',
      acciones: [['Entra gente', 'participantes'], ['Elegir ganador', 'ganador'], ['Encuesta', 'encuesta'], ['Votos', 'votos'], ['Cerrar encuesta', 'cerrarEnc'], ['Los dos a la vez', 'ambos'], ['Reiniciar', 'reiniciar']] },
    { id: 'meta', n: 'Meta de donaciones', archivo: 'meta.html', lista: true, tam: [640, 200],
      d: 'Kawaii, solo texto y barra: el tubito se llena de agua con burbujas, tu aleta nada en la punta y las estrellitas se encienden al pasarlas. Usa el mismo total, título y meta que configuras en el Estudio actual.',
      opciones: [['ultimo', 'Píldora de la última donación', [['si', 'Mostrar'], ['no', 'Ocultar']]]],
      acciones: [['+5 €', 'donacion'], ['Donación grande', 'grande'], ['Completar', 'completa'], ['Reiniciar', 'reiniciar']] },
    { id: 'chat', n: 'Chat', archivo: '../chat.html', fijo: { tema: '2027' }, lista: true, tam: [520, 560],
      nota: () => 'En OBS: dentro del marco de Just Chatting, fuente de 520 × 770 en x 62, y 176 (en la vertical, 960 × 570 en x 60, y 1080).',
      d: 'Tu chat de Twitch con el tema 2027: burbujas pegatina con el color de cada rol (tú en coral, mods en menta, VIP en oro, subs en aleta) e insignias KYO, MOD, VIP y SUB. Es el mismo chat del Estudio (emotes de 7TV, BTTV y FFZ, comandos y usuarios ocultos), con su tema nuevo.',
      opciones: [['insignias', 'Insignias', [['kyo', 'Las de Kyo (KYO, MOD…)'], ['twitch', 'Las de Twitch'], ['ninguna', 'Sin insignias']]],
                 ['nombres', 'Color de los nombres', [['rol', 'Según el rol'], ['twitch', 'El de Twitch de cada persona']]],
                 ['fs', 'Tamaño del texto', [['26', 'Normal'], ['22', 'Pequeño'], ['30', 'Grande']]],
                 ['seg', 'Los mensajes se van', [['0', 'Nunca'], ['30', 'A los 30 s'], ['60', 'Al minuto']]]],
      acciones: [['Mensaje', 'mensaje'], ['Limpiar', 'limpiar']] },
    { id: 'contador', n: 'Contador', archivo: '../contador.html', fijo: { tema: '2027' }, lista: true, tam: [440, 140],
      nota: () => 'En OBS: fuente de navegador de 440 × 140. Sin más, muestra tu contador principal; para otro, añade &id= con el id que ves en Contadores.',
      d: 'Tus contadores del Estudio (muertes, rage quits…) en la píldora 2027: el número rebota al subir, tiembla al bajar y el icono gira al reiniciar. Los cambios llegan al momento.',
      opciones: [['etiqueta', 'Nombre del contador', [['si', 'Mostrar'], ['no', 'Ocultar']]]],
      acciones: [['+1', 'sumar'], ['−1', 'restar'], ['+5', 'cinco'], ['Reiniciar', 'reiniciar']] },
    { id: 'cuenta', n: 'Cuenta atrás', archivo: '../cuenta.html', fijo: { tema: '2027' }, lista: true, tam: [640, 230],
      d: 'El mismo contador HUD de las escenas: hasta una fecha y hora, o una duración que empieza al abrirse en OBS (con su barra de progreso). Los últimos 10 segundos van en coral y al llegar a cero muestra tu texto final.',
      opciones: [{ k: 'titulo', l: 'Título', tipo: 'texto', def: 'REVELACIÓN EN' },
                 ['modo', 'Hasta cuándo', [['hasta', 'Una fecha y hora'], ['duracion', 'Una duración']]],
                 { k: 'hasta', l: 'Fecha y hora', tipo: 'fecha', def: '', si: (v) => v.modo !== 'duracion' },
                 { k: 'h', l: 'Horas', tipo: 'numero', def: '0', min: 0, max: 99, siempre: true, si: (v) => v.modo === 'duracion' },
                 { k: 'm', l: 'Minutos', tipo: 'numero', def: '5', min: 0, max: 59, siempre: true, si: (v) => v.modo === 'duracion' },
                 { k: 's', l: 'Segundos', tipo: 'numero', def: '0', min: 0, max: 59, siempre: true, si: (v) => v.modo === 'duracion' },
                 { k: 'sesion', l: 'Sesión (cámbiala para reiniciar la duración)', tipo: 'numero', def: '0', min: 0, si: (v) => v.modo === 'duracion' },
                 { k: 'final', l: 'Texto final', tipo: 'texto', def: '¡YA!' },
                 ['alfinal', 'Al llegar a cero', [['final', 'Muestra el texto final'], ['ocultar', 'Se oculta'], ['cero', 'Se queda en cero']]],
                 ['etiquetas', 'Horas / Min / Seg debajo', [['si', 'Mostrar'], ['no', 'Ocultar']]]],
      acciones: [['Últimos segundos', 'urgente'], ['Ver el final', 'final'], ['Volver', 'reset']] }
  ];
  // el espacio de Namy: sus widgets de Vampiland (overlays/namy/), que leen SU proyecto
  const NAMY = window.KYO_ESPACIO === 'namy';
  const WIDGETS_NAMY = [
    { id: 'chat', n: 'Chat', archivo: '../chat.html', fijo: { tema: 'namy', canal: 'namy_38' }, lista: true, tam: [520, 560],
      nota: () => 'En OBS: fuente de navegador de 520 × 770 en x 62, y 176 (el hueco del chat de Just Chatting y Regresando).',
      d: 'Tu chat de Twitch con burbujas de Vampiland. Tú sales con la corona de reina. Emotes de 7TV, BTTV y FFZ.',
      opciones: [['fs', 'Tamaño del texto', [['26', 'Normal'], ['22', 'Pequeño'], ['30', 'Grande']]],
                 ['seg', 'Los mensajes se van', [['0', 'Nunca'], ['30', 'A los 30 s'], ['60', 'Al minuto']]]],
      acciones: [['Mensaje', 'mensaje'], ['Limpiar', 'limpiar']] },
    { id: 'sorteo', n: 'Sorteo y encuesta', archivo: 'sorteo.html', lista: true, tam: [540, 340],
      d: 'Los sorteos y encuestas de VampiBot: la corte entra en la cripta, baja el telón y la ganadora sale coronada. La encuesta se llena de vino y la ganadora brilla en menta.',
      acciones: [['Entran', 'participantes'], ['Ganadora', 'ganador'], ['Encuesta', 'encuesta'], ['Votos', 'votos'], ['Cerrar encuesta', 'cerrarEnc']] },
    { id: 'prediccion', n: 'Predicción', archivo: 'prediccion.html', lista: true, tam: [540, 330],
      d: 'La predicción de Twitch con barras de vino; la opción ganadora, en menta y con corona. Solo se ve mientras hay una predicción.',
      acciones: [['Nueva', 'abrir'], ['Seis opciones', 'muchas'], ['Apuestas', 'apuestas'], ['Cerrar', 'bloquear'], ['Resultado', 'resolver']] },
    { id: 'contador', n: 'Contador', archivo: 'contador.html', lista: true, tam: [440, 140],
      nota: () => 'En OBS: fuente de navegador de 440 × 140. Sin más, muestra tu contador principal; para otro, copia su enlace en Contadores.',
      d: 'Tus contadores (muertes, rage quits…) con marco gótico: el número salta con destellos y corazones al subir, tiembla al bajar y la gema brilla al reiniciar.',
      opciones: [['etiqueta', 'Nombre del contador', [['si', 'Mostrar'], ['no', 'Ocultar']]]],
      acciones: [['+1', 'sumar'], ['−1', 'restar'], ['+5', 'cinco'], ['Reiniciar', 'reiniciar']] },
    { id: 'spotify', n: 'Música', archivo: 'spotify.html', lista: true, tam: [660, 220],
      d: 'La canción que suena en tu Spotify, en un espejo gótico con su gema y un vitral de ecualizador. Se conecta en Conexiones.',
      acciones: [['Otra canción', 'cancion']] }
  ];
  if (NAMY) WIDGETS.splice(0, WIDGETS.length, ...WIDGETS_NAMY);
  const CLAVE = (window.kyoClave || ((k) => k))('kyo2027_widgets');
  let elegido = {}; try { elegido = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(elegido)); } catch (e) {} };
  const aviso = (t) => { const el = $('#aviso'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { el.hidden = true; }, 2600); };

  const tamDe = (w) => typeof w.tam === 'function' ? w.tam(elegido[w.id] || {}) : w.tam;
  // opciones: [clave, etiqueta, [[valor, texto], …], si] (botones; la primera no va en el enlace)
  //        o { k, l, tipo: 'texto' | 'fecha' | 'numero', def, si, siempre, min, max } (campos)
  const campo = (o) => !Array.isArray(o);
  function enlace(w) {
    const v = elegido[w.id] || {}, p = new URLSearchParams();
    Object.entries(w.fijo || {}).forEach(([k, val]) => p.set(k, val));
    (w.opciones || []).forEach((o) => {
      if (campo(o)) { if (o.si && !o.si(v)) return; const val = v[o.k] ?? o.def; if (val !== '' && val != null && (o.siempre || val !== o.def)) p.set(o.k, val); return; }
      const [k, , vals, si] = o; if (si && !si(v)) return; if (v[k] && v[k] !== vals[0][0]) p.set(k, v[k]);
    });
    const qs = p.toString();
    return new URL('../overlays/' + (NAMY ? 'namy/' : '2027/') + w.archivo + (qs ? '?' + qs : ''), AQUI).href;
  }

  function tarjeta(w) {
    const el = document.createElement('article');
    el.className = 'esc' + (w.lista ? ' lista' : ' pronto-esc');
    if (!w.lista) { el.innerHTML = '<div class="esc-cab"><h3>' + esc(w.n) + '</h3><span class="estado">Pendiente</span></div><p class="nota">' + esc(w.d) + '</p>'; return el; }
    const v = elegido[w.id] = Object.assign({}, elegido[w.id]);
    el.innerHTML =
      '<div class="wid-prev"><iframe title="Vista previa de ' + esc(w.n) + '" tabindex="-1"></iframe></div>' +
      '<div class="esc-lado"><div class="esc-cab"><h3>' + esc(w.n) + '</h3><span class="estado listo">Listo</span></div><p class="nota">' + esc(w.d) + '</p>' +
      (w.opciones || []).map((o) => campo(o)
        ? '<label class="wid-op wid-campo" data-op="' + o.k + '"><span class="mlbl">' + esc(o.l) + '</span><input type="' + ({ fecha: 'datetime-local', numero: 'number' }[o.tipo] || 'text') + '" name="' + w.id + '-' + o.k + '"' +
          (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') + ' value="' + esc(v[o.k] ?? o.def ?? '') + '"></label>'
        : '<div class="wid-op" data-op="' + o[0] + '"><span class="mlbl">' + esc(o[1]) + '</span><div class="mchips" role="radiogroup" aria-label="' + esc(o[1]) + '">' +
          o[2].map(([val, txt]) => '<label><input type="radio" name="' + w.id + '-' + o[0] + '" value="' + val + '"' + ((v[o[0]] || o[2][0][0]) === val ? ' checked' : '') + '>' + esc(txt) + '</label>').join('') + '</div></div>').join('') +
      (w.acciones ? '<div class="wid-op"><span class="mlbl">Probar en la vista previa</span><div class="esc-acc">' + w.acciones.map(([l, a]) => '<button type="button" class="boton" data-probar="' + a + '">' + esc(l) + '</button>').join('') + '</div></div>' : '') +
      '<label class="esc-url">Enlace para OBS (fuente de navegador)<input type="text" readonly></label>' +
      '<p class="nota"><span data-tam></span> Para hacerlo más grande o más pequeño, añade <b>&amp;escala=1.5</b> (de 0.5 a 2) y multiplica el tamaño.</p>' +
      '<div class="esc-acc"><button type="button" class="boton coral" data-copiar>Copiar enlace</button><a class="boton" target="_blank" rel="noopener" data-abrir>Abrir</a></div></div>';
    const caja = $('.wid-prev', el), fr = $('iframe', caja), inp = $('.esc-url input', el), abrir = $('[data-abrir]', el);
    const escala = () => { fr.style.transform = 'scale(' + (caja.clientWidth / tamDe(w)[0]) + ')'; };
    new ResizeObserver(escala).observe(caja);
    const poner = () => {
      const u = enlace(w), [tw, th] = tamDe(w);
      inp.value = u; abrir.href = u;
      caja.style.aspectRatio = tw + '/' + th; fr.style.width = tw + 'px'; fr.style.height = th + 'px';
      const src = u + (u.includes('?') ? '&' : '?') + 'demo=1'; if (fr.src !== src) fr.src = src;
      $('[data-tam]', el).textContent = w.nota ? w.nota(v) : 'En OBS: fuente de navegador de ' + tw + ' × ' + th + '.';
      (w.opciones || []).forEach((o) => { const k = campo(o) ? o.k : o[0], si = campo(o) ? o.si : o[3], op = $('[data-op="' + k + '"]', el); if (op) op.hidden = !!si && !si(v); });
      escala();
    };
    el.addEventListener('change', (e) => { const m = e.target.name && e.target.name.match(new RegExp('^' + w.id + '-(.+)$')); if (!m) return; v[m[1]] = e.target.value; guardar(); poner(); });
    // los campos de texto actualizan el enlace mientras escribes (la vista previa, al dejar de escribir)
    let tEscribe = null;
    el.addEventListener('input', (e) => { const m = e.target.matches('.wid-campo input') && e.target.name.match(new RegExp('^' + w.id + '-(.+)$')); if (!m) return; v[m[1]] = e.target.value; guardar(); clearTimeout(tEscribe); tEscribe = setTimeout(poner, 500); });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-probar]'); if (b && fr.contentWindow) fr.contentWindow.postMessage({ type: 'kyo-test', accion: b.dataset.probar }, '*'); });
    $('[data-copiar]', el).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(inp.value); aviso('Enlace de ' + w.n + ' copiado'); } catch (err) { inp.select(); aviso('Selecciona el enlace y cópialo'); }
    });
    poner();
    return el;
  }

  let abierto = false;
  window.kyoWidgets = { abrir(caja) { if (abierto || !caja) return; abierto = true; caja.innerHTML = ''; WIDGETS.forEach((w) => caja.appendChild(tarjeta(w))); } };
})();
