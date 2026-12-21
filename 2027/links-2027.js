// Shark Studio · Mi canal → Página de links
// Edita la página pública links/ (la que sustituye a Linktree): la frase, el código de creadora y los enlaces por secciones,
// con una sección +18 que sale cerrada tras un aviso. Al guardar se publica en la función «links» de Supabase.
// La vista previa de la derecha es la propia página (links/?vista=1) dentro de un marco de móvil: recibe los datos al escribir.

import { DEF as DEF_KYO, DEF_NAMY, ICONOS } from '../links/links.js';
// el espacio abierto (2027/espacio.js): Namy tiene su propia página (namy/links/) con sus enlaces de ejemplo
const NAMY = window.KYO_ESPACIO === 'namy';
const DEF = NAMY ? DEF_NAMY : DEF_KYO;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const K = window.KYO || {};
const FN = (n) => (K.SUPABASE_URL || '') + '/functions/v1/' + n;
const HDR = { apikey: K.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + (K.SUPABASE_ANON_KEY || '') };
const clave = () => { try { return localStorage.getItem('kyo_codigo') || ''; } catch (e) { return ''; } };
const BORRADOR = (window.kyoClave || ((k) => k))('kyo_links_borrador');
const PAGINA = new URL(NAMY ? '../namy/links/' : '../links/', import.meta.url).href;
const VISTA = new URL((NAMY ? '../namy/links/' : '../links/') + '?vista=1', import.meta.url).href;
const copia = (o) => JSON.parse(JSON.stringify(o));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const urlOk = (u) => /^https:\/\/[^\s<>"']+$/i.test(String(u || '').trim());
function toast(t, ms = 3600) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }
const ERR = { google: 'Tu sesión de Google no llegó. Recarga y vuelve a entrar.', sesion: 'Tu sesión caducó. Vuelve a entrar con Google.', no_permitido: 'Esa cuenta no tiene acceso al Estudio.', bloqueado: 'Demasiados intentos. Espera unos minutos.', tabla: 'No se pudo guardar en Supabase.' };

let abierto = false;
function abrir(caja) {
  if (abierto) return; abierto = true;
  const app = caja || $('#linksApp');
  let st = copia(DEF), pendiente = false, marco = null;
  try { const b = JSON.parse(localStorage.getItem(BORRADOR) || 'null'); if (b && Array.isArray(b.grupos)) { st = b; pendiente = true; } } catch (e) {}

  app.innerHTML =
    '<div class="lk27">' +
      '<div class="lk27-izq">' +
        '<section class="lk27-card"><h2>🔗 Tu página</h2>' +
          '<p class="lk27-estado" id="lkEstado">Cargando…</p>' +
          '<div class="acciones"><button class="btn pri" type="button" id="lkGuardar">💾 Guardar y publicar</button><button class="btn" type="button" id="lkCopiar">Copiar enlace</button><a class="btn" id="lkAbrir" href="' + esc(PAGINA) + '" target="_blank" rel="noopener">Abrir ↗</a></div>' +
          '<p class="nota">Pon este enlace en tus bios: <code>' + esc(PAGINA.replace(/\/$/, '')) + '</code></p>' +
          '<label class="lk27-campo"><span>Frase de presentación</span><textarea id="lkFrase" rows="2" maxlength="140"></textarea></label>' +
          '<div class="lk27-fila"><label class="lk27-check"><input type="checkbox" id="lkCodVer"> Mostrar el código de creadora</label></div>' +
          '<div class="lk27-fila"><label class="lk27-campo"><span>Etiqueta del código</span><input type="text" id="lkCodEtq" maxlength="40"></label><label class="lk27-campo lk27-corto"><span>Código</span><input type="text" id="lkCodTxt" maxlength="20"></label></div>' +
        '</section>' +
        '<div id="lkGrupos" class="lk27-grupos"></div>' +
        '<div class="acciones"><button class="btn" type="button" id="lkNuevoGrupo">＋ Añadir sección</button><button class="btn" type="button" id="lkEjemplo">↺ Volver a los de ejemplo</button></div>' +
      '</div>' +
      '<div class="lk27-der"><div class="lk27-movil"><iframe id="lkVista" title="Vista previa de la página de links" src="' + esc(VISTA) + '" loading="lazy"></iframe></div><p class="nota">Vista previa: así se ve en el móvil. Los enlaces no se abren aquí.</p></div>' +
    '</div>';

  const estado = (t, tipo) => { const e = $('#lkEstado', app); e.textContent = t; e.className = 'lk27-estado ' + (tipo || ''); };
  const enviarVista = () => { marco = marco || $('#lkVista', app); if (marco && marco.contentWindow) marco.contentWindow.postMessage({ tipo: 'kyo-links', datos: copia(st) }, location.origin); };
  let tVista; const vista = () => { clearTimeout(tVista); tVista = setTimeout(enviarVista, 120); };
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.tipo === 'kyo-links-lista') enviarVista(); });
  const marcar = () => { pendiente = true; try { localStorage.setItem(BORRADOR, JSON.stringify(st)); } catch (e) {} estado('✏️ Cambios sin publicar: pulsa «Guardar y publicar».', 'pend'); vista(); };

  // ---------- cabecera ----------
  const pintarCabecera = () => {
    $('#lkFrase', app).value = st.frase || '';
    $('#lkCodVer', app).checked = st.codigo?.ver !== false;
    $('#lkCodEtq', app).value = st.codigo?.etiqueta || '';
    $('#lkCodTxt', app).value = st.codigo?.texto || '';
  };
  app.addEventListener('input', (e) => {
    const t = e.target; st.codigo = st.codigo || {};
    if (t.id === 'lkFrase') st.frase = t.value;
    else if (t.id === 'lkCodVer') st.codigo.ver = t.checked;
    else if (t.id === 'lkCodEtq') st.codigo.etiqueta = t.value;
    else if (t.id === 'lkCodTxt') st.codigo.texto = t.value;
    else return editarLista(t);
    marcar();
  });

  // ---------- secciones y enlaces ----------
  const opIconos = (sel) => Object.entries(ICONOS).map(([k, [n]]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + n + '</option>').join('');
  function pintarGrupos() {
    $('#lkGrupos', app).innerHTML = st.grupos.map((g, gi) =>
      '<section class="lk27-card lk27-grupo' + (g.adulto ? ' adulto' : '') + '" data-g="' + gi + '">' +
        '<div class="lk27-cab"><label class="lk27-campo"><span>Sección</span><input type="text" data-gk="titulo" maxlength="24" value="' + esc(g.titulo) + '"></label>' +
          '<div class="lk27-mini"><button class="micono" type="button" data-gsube title="Subir sección" aria-label="Subir sección"' + (gi ? '' : ' disabled') + '>↑</button><button class="micono" type="button" data-gquita title="Quitar sección" aria-label="Quitar sección">✕</button></div></div>' +
        '<label class="lk27-check"><input type="checkbox" data-gk="adulto"' + (g.adulto ? ' checked' : '') + '> Contenido +18 (sale cerrado tras un aviso de mayoría de edad)</label>' +
        '<div class="lk27-enlaces">' + (g.enlaces || []).map((l, li) =>
          '<div class="lk27-enl' + (urlOk(l.url) ? '' : ' mal') + '" data-l="' + li + '">' +
            '<div class="lk27-fila"><label class="lk27-campo"><span>Nombre</span><input type="text" data-lk="titulo" maxlength="30" value="' + esc(l.titulo) + '"></label>' +
              '<label class="lk27-campo"><span>Icono</span><select data-lk="icono">' + opIconos(l.icono) + '</select></label></div>' +
            '<div class="lk27-fila"><label class="lk27-campo"><span>Texto pequeño</span><input type="text" data-lk="sub" maxlength="60" value="' + esc(l.sub) + '"></label>' +
            '<label class="lk27-campo"><span>Enlace (https://…)</span><input type="url" data-lk="url" maxlength="300" spellcheck="false" value="' + esc(l.url) + '"></label></div>' +
            '<div class="lk27-pie">' + (g.adulto ? '<span class="nota">Los enlaces +18 no pueden ser el principal.</span>' : '<label class="lk27-check"><input type="radio" name="lkPrincipal" data-lk="principal"' + (l.principal ? ' checked' : '') + '> Principal (en coral)</label>') +
              '<div class="lk27-mini"><button class="micono" type="button" data-lsube title="Subir enlace" aria-label="Subir enlace"' + (li ? '' : ' disabled') + '>↑</button><button class="micono" type="button" data-lquita title="Quitar enlace" aria-label="Quitar enlace">✕</button></div></div>' +
          '</div>').join('') + '</div>' +
        '<button class="btn" type="button" data-lnuevo' + ((g.enlaces || []).length >= 12 ? ' disabled' : '') + '>＋ Añadir enlace</button>' +
      '</section>').join('');
    $('#lkNuevoGrupo', app).disabled = st.grupos.length >= 8;
  }
  function editarLista(t) {
    const gEl = t.closest('[data-g]'); if (!gEl) return;
    const g = st.grupos[+gEl.dataset.g];
    if (t.dataset.gk === 'titulo') g.titulo = t.value;
    else if (t.dataset.gk === 'adulto') { g.adulto = t.checked; if (g.adulto) g.enlaces.forEach((l) => { l.principal = false; }); marcar(); return pintarGrupos(); }
    else {
      const lEl = t.closest('[data-l]'); if (!lEl) return;
      const l = g.enlaces[+lEl.dataset.l], k = t.dataset.lk;
      if (k === 'principal') { st.grupos.forEach((x) => x.enlaces.forEach((y) => { y.principal = false; })); l.principal = true; }
      else if (k) { l[k] = t.value; if (k === 'url') lEl.classList.toggle('mal', !urlOk(t.value)); }
    }
    marcar();
  }
  app.addEventListener('change', (e) => { if (e.target.matches('select[data-lk]')) editarLista(e.target); });
  app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const gEl = b.closest('[data-g]'), gi = gEl ? +gEl.dataset.g : -1, g = st.grupos[gi];
    const lEl = b.closest('[data-l]'), li = lEl ? +lEl.dataset.l : -1;
    if (b.matches('[data-gsube]') && gi > 0) [st.grupos[gi - 1], st.grupos[gi]] = [st.grupos[gi], st.grupos[gi - 1]];
    else if (b.matches('[data-gquita]')) { if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.seguro; b.textContent = '✕'; } }, 3000); return; } st.grupos.splice(gi, 1); }
    else if (b.matches('[data-lsube]') && li > 0) [g.enlaces[li - 1], g.enlaces[li]] = [g.enlaces[li], g.enlaces[li - 1]];
    else if (b.matches('[data-lquita]')) g.enlaces.splice(li, 1);
    else if (b.matches('[data-lnuevo]')) { if (g.enlaces.length >= 12) return; g.enlaces.push({ titulo: '', sub: '', url: 'https://', icono: 'enlace', principal: false }); }
    else return;
    marcar(); pintarGrupos();
    if (b.matches('[data-lnuevo]')) { const n = $$('[data-g="' + gi + '"] [data-lk="titulo"]', app).pop(); if (n) n.focus(); }
  });
  $('#lkNuevoGrupo', app).addEventListener('click', () => {
    if (st.grupos.length >= 8) return;
    st.grupos.push({ titulo: 'Nueva sección', adulto: false, enlaces: [{ titulo: '', sub: '', url: 'https://', icono: 'enlace', principal: false }] });
    marcar(); pintarGrupos();
    const n = $$('[data-gk="titulo"]', app).pop(); if (n) { n.focus(); n.select(); }
  });
  $('#lkEjemplo', app).addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Se cambian todos'; setTimeout(() => { delete b.dataset.seguro; b.textContent = '↺ Volver a los de ejemplo'; }, 3000); return; }
    delete b.dataset.seguro; b.textContent = '↺ Volver a los de ejemplo';
    st = copia(DEF); pintarCabecera(); pintarGrupos(); marcar();
  });

  // ---------- guardar, copiar y cargar ----------
  $('#lkGuardar', app).addEventListener('click', async (e) => {
    const malos = st.grupos.flatMap((g) => g.enlaces.filter((l) => (l.titulo || l.url !== 'https://') && !urlOk(l.url)).map((l) => l.titulo || 'sin nombre'));
    if (malos.length) { toast('Revisa el enlace de: ' + malos.slice(0, 3).join(', ') + '. Tiene que empezar por https://', 6000); return; }
    const b = e.currentTarget; b.disabled = true;
    try {
      const r = await fetch(FN('links'), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, HDR), body: JSON.stringify({ clave: clave(), datos: st }) });
      const d = await r.json();
      if (d.ok) {
        st = d.datos; pendiente = false; try { localStorage.removeItem(BORRADOR); } catch (er) {}
        pintarCabecera(); pintarGrupos(); vista();
        estado('✅ Publicada. Tu página ya muestra estos enlaces.', 'ok'); toast('¡Página de links publicada! 🔗');
      } else toast(ERR[d.error] || 'No se pudo guardar (' + (d.error || 'error') + ').', 6000);
    } catch (er) { toast('No encuentro la función links. ¿Está desplegada en Supabase?', 6000); }
    b.disabled = false;
  });
  $('#lkCopiar', app).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(PAGINA.replace(/\/$/, '')); toast('Enlace copiado ✓'); } catch (e) { toast('No se pudo copiar: ' + PAGINA); }
  });

  pintarCabecera(); pintarGrupos();
  (async () => {
    try {
      const d = await fetch(FN('links') + '?t=' + Date.now(), { headers: HDR, cache: 'no-store' }).then((r) => r.json());
      if (pendiente) { estado('✏️ Tienes cambios sin publicar de la última vez. Pulsa «Guardar y publicar».', 'pend'); vista(); return; }
      if (d.ok && d.datos && Array.isArray(d.datos.grupos)) { st = d.datos; estado('✅ Esto es lo que se ve ahora en tu página.', 'ok'); }
      else estado(d.ok ? 'Aún no has publicado tu página: salen los enlaces de ejemplo. Revísalos y pulsa «Guardar y publicar».' : 'No se pudo leer lo guardado (' + (d.error || 'error') + ').', d.ok ? 'pend' : 'mal');
    } catch (e) { estado(pendiente ? '✏️ Cambios sin publicar.' : 'No encuentro la función links: salen los enlaces de ejemplo.', 'mal'); }
    pintarCabecera(); pintarGrupos(); vista();
  })();
}
window.kyoLinks27 = { abrir };
