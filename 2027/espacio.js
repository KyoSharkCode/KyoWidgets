// Shark Studio · el espacio que se abre (Kyo o Namy). Va justo después de config.js y ANTES que acceso.js y el resto:
// si el espacio es el de otra streamer, a partir de aquí todo el Studio usa SU proyecto de Supabase (window.KYO),
// mientras la sesión de Google sigue siendo la del proyecto de Kyo (AUTH_URL / AUTH_ANON).
// Se elige con ?espacio=namy (o kyo) y se recuerda en este navegador. Elegir un espacio no da acceso a nada:
// cada proyecto comprueba con su secreto KYO_ADMIN_EMAILS quién puede usar sus funciones.
(function () {
  const ESPACIOS = window.KYO_ESPACIOS || {}, BASE = window.KYO || {};
  let id = 'kyo';
  try {
    const pedido = new URLSearchParams(location.search).get('espacio');
    if (pedido) { localStorage.setItem('kyo_espacio', pedido); history.replaceState(null, '', location.pathname + location.hash); }
    id = localStorage.getItem('kyo_espacio') || 'kyo';
  } catch (e) {}
  // lo que ve cada espacio (Kyo lo ve todo) y los nombres que cambian en las herramientas compartidas
  const VISTAS = { namy: ['inicio', 'aletabot', 'ia', 'contadores', 'oido', 'escenas', 'widgets', 'anuncios', 'horario', 'paneles', 'links', 'prensa', 'ajustes'] };
  const NOMBRES = {
    namy: [[/AletaBot/g, 'VampiBot'], [/Aleta/g, 'Vampi'], [/aleta/g, 'vampi'], [/KyoSumiVT/g, 'Namy'], [/\bKyo\b/g, 'Namy'], [/🦈/g, '🦇'], [/💙/g, '💖']]
  };
  const esp = ESPACIOS[id];
  if (!esp) id = 'kyo';
  else window.KYO = Object.assign({}, esp, { AUTH_URL: BASE.SUPABASE_URL, AUTH_ANON: BASE.SUPABASE_ANON_KEY });
  window.KYO_BASE = BASE;
  window.KYO_ESPACIO = id;
  document.documentElement.classList.add('esp-' + id);
  if (id !== 'kyo') {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('espacios/' + id + '/tema.css', document.currentScript.src).href;
    document.head.appendChild(l);
    // su icono en la pestaña
    const ico = document.querySelector('link[rel="icon"]');
    if (ico) { ico.type = 'image/webp'; ico.href = new URL('espacios/' + id + '/' + id + '-isotipo.webp', document.currentScript.src).href; }
  }
  // cambiar de espacio: se recuerda y se recarga la página (todo el Studio pasa a usar el otro proyecto)
  window.kyoEspacio = {
    id, nombre: id === 'kyo' ? 'Kyo' : esp.nombre, otros: () => ['kyo'].concat(Object.keys(ESPACIOS)).filter((x) => x !== id),
    ir(otro, hash) { try { localStorage.setItem('kyo_espacio', otro); } catch (e) {} if (hash !== undefined) history.replaceState(null, '', location.pathname + hash); location.reload(); },
    config: (otro) => (otro === 'kyo' ? BASE : ESPACIOS[otro]),
    vistas: VISTAS[id] || null,
    nombres: NOMBRES[id] || [],
  };
  // lo que el Studio guarda en este navegador, separado por espacio (el borrador de comandos de Kyo no es el de Namy)
  window.kyoClave = (k) => (id === 'kyo' ? k : k + '@' + id);
  window.kyoClaveMia = (k) => (id === 'kyo' ? k.indexOf('@') < 0 : k.endsWith('@' + id));
})();
