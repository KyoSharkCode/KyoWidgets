// Temporada 2027 · puerta de acceso
// Las páginas de 2027 se ven solo después de entrar con Google, igual que el Estudio.
// Usa la misma sesión (acceso.js) y la misma comprobación (función spotify-auth, acción "verificar"):
// si ya entraste en el Estudio desde este navegador, aquí se abre directamente.
// Cada página necesita: config.js, acceso.js, este archivo, un #puerta y el contenido en #contenido (hidden).
(function () {
  const K = window.KYO || {};
  const A = window.kyoAcceso;
  const FN = (n) => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
  const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
  const $ = (s) => document.querySelector(s);

  const ERR = {
    bloqueado: 'Demasiados intentos fallidos. Espera unos minutos y vuelve a probar.',
    google: 'Entra con tu cuenta de Google.',
    no_permitido: 'Esa cuenta de Google no tiene un espacio en Shark Studio.',
    sesion: 'Tu sesión caducó. Vuelve a entrar con Google.'
  };
  const ERR_VUELTA = {
    google: 'Google no completó el inicio de sesión. Inténtalo otra vez.',
    navegador: 'Empieza de nuevo: pulsa "Entrar con Google" en esta misma pestaña.',
    red: 'No se pudo conectar con Supabase. Inténtalo otra vez.'
  };

  async function verificar(clave) {
    try {
      const r = await fetch(FN('spotify-auth'), {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, HDR),
        body: JSON.stringify({ accion: 'verificar', clave: clave || '' })
      });
      const d = await r.json();
      return { ok: !!d.ok, d };
    } catch (e) { return { ok: false, d: { error: 'red' } }; }
  }

  // ¿Esta sesión de Google tiene acceso al espacio «id» (otro proyecto de Supabase)? Se le pregunta a ese proyecto.
  async function verificarEn(id) {
    const c = window.kyoEspacio && window.kyoEspacio.config(id);
    if (!c || !c.SUPABASE_URL) return false;
    try {
      const t = await A.token(); if (!t) return false;
      const r = await fetch(c.SUPABASE_URL + '/functions/v1/spotify-auth', {
        method: 'POST', headers: { apikey: c.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion: 'verificar', clave: '' })
      });
      return !!(await r.json()).ok;
    } catch (e) { return false; }
  }
  const otros = () => (window.kyoEspacio ? window.kyoEspacio.otros() : []);
  // ya dentro: los otros estudios a los que también puede entrar esta cuenta (Kyo, si está en la lista de Namy).
  // Se pregunta una sola vez; la lista queda en window.kyoOtrosEspacios para Ajustes → Otros estudios.
  const nombreDe = (id) => (id === 'kyo' ? 'Kyo' : ((window.KYO_ESPACIOS || {})[id] || {}).nombre || id);
  async function buscarOtros() {
    const lista = [];
    for (const id of otros()) if (await verificarEn(id)) lista.push({ id, nombre: nombreDe(id) });
    return lista;
  }
  async function avisarOtros() {
    window.kyoOtrosEspacios = window.kyoOtrosEspacios || buscarOtros();
    const lista = await window.kyoOtrosEspacios, b = $('#cambioEspacio');
    if (!b || !lista.length) return;
    b.textContent = '⇄ Ir al estudio de ' + lista[0].nombre; b.hidden = false;
    b.onclick = () => window.kyoEspacio.ir(lista[0].id, '#inicio');
  }

  function mostrarPuerta(info, msg) {
    const google = !!(info && info.googleListo);
    $('#btnGoogle').hidden = !google;
    $('#puertaTexto').textContent = google ? 'Entra con tu cuenta de Google.' : 'Falta configurar el acceso con Google en Supabase (mira LEEME-acceso.txt).';
    $('#errPuerta').textContent = msg || '';
    $('#puerta').hidden = false;
  }

  // d: la respuesta de la comprobación (por dónde se entró…); Ajustes → Acceso la muestra
  function entrar(d) {
    window.kyoDentro = d || {};
    $('#puerta').hidden = true;
    $('#contenido').hidden = false;
    document.dispatchEvent(new CustomEvent('kyo:dentro', { detail: window.kyoDentro }));
  }

  async function iniciar() {
    if (!A || !K.SUPABASE_URL) return mostrarPuerta({}, 'Falta config.js o acceso.js.');
    $('#btnGoogle').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true;
      try { await A.entrarConGoogle(); } catch (err) { b.disabled = false; $('#errPuerta').textContent = 'No se pudo abrir Google en este navegador.'; }
    });

    const vuelta = await A.alVolver();
    const msg = vuelta.error ? ERR_VUELTA[vuelta.error] || 'No se pudo entrar con Google.' : '';

    // 1) Con sesión de Google (se renueva sola si hace falta)
    if (A.haySesion() && await A.token()) {
      const r = await verificar('');
      if (r.ok) { entrar(r.d); avisarOtros(); return; }
      // esta cuenta no es de este espacio: ¿es de otro? (la puerta es la misma para todas: cada una acaba en el suyo)
      if (r.d.error === 'no_permitido') for (const id of otros()) if (await verificarEn(id)) return window.kyoEspacio.ir(id, '#inicio');
      if (r.d.error === 'no_permitido' || r.d.error === 'sesion') await A.salir();
      return mostrarPuerta(r.d, ERR[r.d.error] || 'No se pudo comprobar el acceso.');
    }
    // 2) Con el código de acceso recordado por el Estudio, mientras siga valiendo
    let guardado = null;
    try { guardado = localStorage.getItem('kyo_codigo'); } catch (e) {}
    if (guardado) {
      const r = await verificar(guardado);
      if (r.ok) return entrar(r.d);
    }
    // 3) Sin sesión: se pregunta qué puertas hay (lectura pública, no cuenta como intento)
    let info = {};
    try { info = await fetch(FN('spotify-auth') + '?acceso=1').then((r) => r.json()); } catch (e) {}
    mostrarPuerta(info, msg);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  else iniciar();
})();
