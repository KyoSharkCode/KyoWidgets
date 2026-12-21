// Temporada 2027 · Escenas de OBS (sección Escenas del panel 2027)
// Una tarjeta por escena: vista previa en vivo, horizontal o vertical, y el enlace para la fuente de navegador de OBS.
// En la vista previa, las escenas con chat lo muestran de ejemplo (?demo=1); el enlace para OBS va limpio.
// Las escenas viven en overlays/escenas/2027/ (públicas, sin entrar con Google, como las de 2026).
(function () {
  // rutas relativas a este archivo (2027/), no a la página: funciona igual en la raíz y en 2027/perfiles.html
  const AQUI = (document.currentScript && document.currentScript.src) || location.href;
  const R = (p) => new URL(p, AQUI).href;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ESCENAS = [
    { id: 'comenzando', n: 'Comenzando', d: 'Antes de empezar: tu mensaje con las frases que van cambiando, la cuenta atrás de 5 minutos y tu personaje.', lista: true },
    { id: 'just-chatting', n: 'Just Chatting', d: 'Para charlar: el fondo del arrecife, el logo y el marco del chat a la izquierda. El chat, la meta, la música y la cinta de anuncios van encima como fuentes aparte.', lista: true, demo: true,
      extra: (v) => 'El chat va en otra fuente de navegador (el chat del Estudio) de ' + (v ? '960 × 570 en x 60, y 1080' : '520 × 770 en x 62, y 176') + '.' },
    { id: 'gameplay', n: 'Gameplay', d: 'El fondo del arrecife para poner debajo de la captura del juego, con el logo pequeño en la esquina. En la vista previa, la guía marca dónde suele ir el juego.', lista: true, guias: true },
    { id: 'ya-regreso', n: 'Ya regreso', d: 'La pausa: tu mensaje con frases que van cambiando, la cuenta atrás de 5 minutos para volver y la chibi con palomitas.', lista: true,
      extra: () => 'Los anuncios rotativos que actives en Anuncios en vivo salen en el sitio de la chibi.' },
    { id: 'terminando', n: 'Terminando', d: 'El cierre: el agradecimiento con tus redes, frases que van cambiando y tu personaje guiñando el ojo.', lista: true,
      extra: () => 'Los anuncios rotativos que actives en Anuncios en vivo salen en el sitio de Kyo.' },
    { id: 'transicion', n: 'Transición', d: 'El stinger de OBS: la ola sube, aparece tu aleta y al bajar ya estás en la otra escena. Es un vídeo con transparencia: descárgalo aquí en .webm o en .mov.', lista: true, anim: 'transicion-2027' }
  ];
  // el espacio de Namy: sus escenas de Vampiland (overlays/escenas/namy/), solo en horizontal
  const NAMY = window.KYO_ESPACIO === 'namy';
  const CHAT_NAMY = () => 'El chat va en otra fuente de navegador (Widgets → Chat) de 520 × 770 en x 62, y 176.';
  const ANUN_NAMY = () => 'Los anuncios que actives en Anuncios en vivo salen en ese sitio.';
  const ESCENAS_NAMY = [
    { id: 'comenzando', n: 'Comenzando', d: 'Antes de empezar: «la reina está despertando…», frases que van cambiando, la cuenta atrás de 5 minutos y tu arte delante del rosetón.', lista: true },
    { id: 'just-chatting', n: 'Just Chatting', d: 'Para charlar: el chat a la izquierda y tu sitio a la derecha, con el rosetón detrás.', lista: true, demo: true, extra: CHAT_NAMY },
    { id: 'pantalla', n: 'Pantalla', d: 'Va ENCIMA de la captura del juego: el centro es transparente, con un marco fino, rosetones en las esquinas y la guirnalda.', lista: true, guias: true },
    { id: 'ya-regreso', n: 'Ya regreso', d: 'Para cuando te vas un momento: la cuenta atrás de 5 minutos y tu arte (o el ataúd dormilón).', lista: true, extra: ANUN_NAMY },
    { id: 'regresando', n: 'Regresando', d: '«Su reina regresa en un momento»: el chat, una ventana de 880 × 495 (x 900, y 200) para un video o clips y la cuenta atrás.', lista: true, demo: true, extra: CHAT_NAMY },
    { id: 'terminando', n: 'Terminando', d: 'El cierre: «¡Gracias!», tus redes, frases de despedida y tu arte (o la luna con el murciélago dormido).', lista: true, extra: ANUN_NAMY }
  ];
  if (NAMY) ESCENAS.splice(0, ESCENAS.length, ...ESCENAS_NAMY);
  const CLAVE = (window.kyoClave || ((k) => k))('kyo2027_escenas_fmt');
  let fmts = {}; try { fmts = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) {}
  const url = (id, v) => new URL('../overlays/escenas/' + (NAMY ? 'namy' : '2027') + '/' + id + (v ? '-vertical' : '') + '.html', AQUI).href;
  const aviso = (t) => { const el = $('#aviso'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { el.hidden = true; }, 2600); };

  function tarjeta(e) {
    const el = document.createElement('article');
    el.className = 'esc' + (e.lista ? ' lista' : ' pronto-esc');
    if (!e.lista) {
      el.innerHTML = '<div class="esc-cab"><h3>' + e.n + '</h3><span class="estado">Pendiente</span></div><p class="nota">' + e.d + '</p>';
      return el;
    }
    if (e.anim) {
      // transición: la tarjeta del motor de animaciones (descarga .mov y .webm con transparencia) y los pasos para OBS
      el.classList.add('anim');
      el.innerHTML = '<div class="esc-cab"><h3>' + e.n + '</h3><span class="estado listo">Lista</span></div><p class="nota">' + e.d + '</p>' +
        '<ol class="pasos"><li>Descarga el <b>.webm</b> (o el <b>.mov</b>) en horizontal y, para los directos en vertical, también el vertical.</li>' +
        '<li>En OBS: <b>Transiciones de escena → + → Stinger</b> y elige el archivo.</li>' +
        '<li>Pon el <b>punto de transición en 600 ms</b>: en ese momento la ola tapa toda la pantalla y OBS cambia de escena por debajo.</li></ol>' +
        '<div class="herr"><p class="nota">Cargando la transición…</p></div>';
      const caja = $('.herr', el);
      import('../animaciones.js').then(() => window.kyoAnim.montar(caja, [e.anim]))
        .catch((err) => { console.error(err); caja.innerHTML = '<p class="nota">No se pudo cargar la transición. Recarga la página.</p>'; });
      return el;
    }
    el.innerHTML =
      '<div class="esc-prev"><iframe title="Vista previa de ' + e.n + '" loading="lazy" tabindex="-1"></iframe></div>' +
      '<div class="esc-lado"><div class="esc-cab"><h3>' + e.n + '</h3><span class="estado listo">Lista</span></div><p class="nota">' + e.d + '</p>' +
      '<div class="mchips" role="radiogroup" aria-label="Formato"' + (NAMY ? ' hidden' : '') + '><label><input type="radio" name="fmt-' + e.id + '" value="h">Horizontal 1920 × 1080</label><label><input type="radio" name="fmt-' + e.id + '" value="v">Vertical 1080 × 1920</label></div>' +
      '<label class="esc-url">Enlace para OBS (fuente de navegador)<input type="text" readonly></label>' +
      '<p class="nota esc-tam"></p>' +
      '<div class="esc-acc"><button type="button" class="boton coral" data-copiar>Copiar enlace</button><a class="boton" target="_blank" rel="noopener" data-abrir>Abrir</a></div></div>';
    const caja = $('.esc-prev', el), fr = $('iframe', caja), inp = $('.esc-url input', el), tam = $('.esc-tam', el), abrir = $('[data-abrir]', el);
    const escala = () => { const v = caja.classList.contains('v'), w = v ? 1080 : 1920; fr.style.transform = 'scale(' + (caja.clientWidth / w) + ')'; };
    new ResizeObserver(escala).observe(caja);
    const poner = (fmt) => {
      const v = fmt === 'v', u = url(e.id, v);
      caja.classList.toggle('v', v); fr.src = u + (e.demo ? '?demo=1' : e.guias ? '?guias=1' : ''); inp.value = u; abrir.href = u;
      tam.textContent = 'En OBS: fuente de navegador de ' + (v ? '1080 × 1920' : '1920 × 1080') + '.' + (e.extra ? ' ' + e.extra(v) : '');
      $$('input[type=radio]', el).forEach((r) => { r.checked = r.value === fmt; });
      fmts[e.id] = fmt; try { localStorage.setItem(CLAVE, JSON.stringify(fmts)); } catch (err) {}
      escala();
    };
    el.addEventListener('change', (ev) => { if (ev.target.name === 'fmt-' + e.id) poner(ev.target.value); });
    $('[data-copiar]', el).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(inp.value); aviso('Enlace de ' + e.n + ' copiado'); }
      catch (err) { inp.select(); aviso('Selecciona el enlace y cópialo'); }
    });
    poner(fmts[e.id] || 'h');
    return el;
  }

  let abierto = false;
  window.kyoEscenas = {
    abrir(caja) {
      if (abierto || !caja) return; abierto = true;
      caja.innerHTML = '';
      ESCENAS.forEach((e) => caja.appendChild(tarjeta(e)));
    }
  };
})();
