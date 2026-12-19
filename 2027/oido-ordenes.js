// Shark Studio · Oído de Aleta: de la frase que dice la streamer a una orden.
// Sin IA y sin red: reglas sencillas sobre el texto que devuelve el reconocimiento de voz del navegador.
// Lo usa 2027/oido-2027.js y lo prueban pruebas/oido/probar.mjs.
//
//   buscarLlamada(texto, llamadas)        → el texto que va después de «Aleta» (o null si no la llamó)
//   interpretar(texto, {contadores, prediccion}) → { accion, …datos, riesgo?, resumen } o null si no la entiende
//
// Acciones: contador (cambiar o reiniciar), clip, encuesta (abrir, cerrar, cancelar), prediccion (abrir, bloquear,
// resolver, cancelar), sorteo (abrir, cerrar, ganador, cancelar), decir (escribir en el chat), confirmar y descartar.
// Las de riesgo (reiniciar, resolver o cancelar) piden «Aleta, confirmo» antes de hacerse.

export const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[¿?¡!.,;:"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
// igual, pero conserva las comas (separan las opciones de una encuesta o predicción)
const normComas = (t) => norm(String(t || '').replace(/,/g, ' ‚ ')).replace(/ ?‚ ?/g, ', ').replace(/^, |, $/g, '').trim();

// «haz» lo escribe a veces el reconocimiento como «has», «hace», «as»… (suenan igual): todas cuentan
const HAZ = '(?:haz|has|hace|haces|hacer|hazme|hasme|haceme|hazle|as|ase|az|haga|hagas|haganme)';
const ABRIR = new RegExp('^(?:(?:me|nos) )?(?:abre|abreme|abrir|abri|' + HAZ.slice(3, -1) + '|crea|creame|crear|empieza|empezar|lanza|lanzar|inicia|iniciar|pon|ponme|poner|puedes (?:abrir|hacer|crear|poner)|podrias (?:abrir|hacer|crear|poner)|quiero)\\b');
const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const numero = (p) => (/^\d+$/.test(p) ? Number(p) : NUM[p] || 0);
const ORD = { primera: 1, primero: 1, segunda: 2, segundo: 2, tercera: 3, tercero: 3, cuarta: 4, cuarto: 4, quinta: 5, quinto: 5 };
// misma palabra en singular o plural: muerte = muertes, error = errores, quit = quits
const igualPal = (a, b) => a === b || a + 's' === b || b + 's' === a || a + 'es' === b || b + 'es' === a;

// El texto después de la llamada («Aleta, suma una muerte» → «suma una muerte»). Si solo dijo «Aleta», devuelve ''.
export function buscarLlamada(texto, llamadas = ['aleta', 'aletabot', 'aleta bot']) {
  // se busca en una versión del texto con la misma longitud (minúsculas, sin tildes ni signos) y se corta el original
  const orig = String(texto || ''), plano = orig.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:"“”()]/g, ' ');
  if (plano.length !== orig.length) { const t = normComas(texto); for (const l of [...llamadas].map(norm).filter(Boolean).sort((a, b) => b.length - a.length)) { const m = new RegExp('(?:^|[ ,])' + l.replace(/ /g, '\\s+') + '(?=[ ,]|$)').exec(t); if (m) return t.slice(m.index + m[0].length).replace(/^[ ,]+/, '').trim(); } return null; }
  for (const l of [...llamadas].map(norm).filter(Boolean).sort((a, b) => b.length - a.length)) {
    const m = new RegExp('(?:^|\\s)' + l.replace(/ /g, '\\s+') + '(?=\\s|$)').exec(plano);
    if (m) return orig.slice(m.index + m[0].length).replace(/^[\s,.;:!¡]+/, '').trim();
  }
  return null;
}

// «Primas» de una llamada: cómo la escribe a veces el reconocimiento de voz cuando se come o cambia la primera letra
// («Aleta» → «maleta», «paleta», «la leta»…; «Vampi» → «bampi», «bambi», «vampy»…). Solo cuentan al principio de la frase.
export function primas(llamada) {
  const base = norm(llamada), out = new Set([base]);
  const cambios = (n) => {
    const r = [];
    if (/^[aeiou]/.test(n)) { for (const c of 'mpvbglht') r.push(c + n); r.push('la ' + n.slice(1), 'a ' + n.slice(1), 'la ' + n); }
    if (/^v/.test(n)) r.push('b' + n.slice(1)); if (/^b/.test(n)) r.push('v' + n.slice(1));
    if (/i$/.test(n)) r.push(n.slice(0, -1) + 'y'); if (/y$/.test(n)) r.push(n.slice(0, -1) + 'i');
    if (/mp/.test(n)) r.push(n.replace('mp', 'mb'));
    return r;
  };
  for (let vuelta = 0; vuelta < 2; vuelta++) [...out].forEach((n) => cambios(n).forEach((x) => out.add(x)));
  out.delete(base);
  return [...out];
}

// Para conversar hace falta que la llamada vaya AL PRINCIPIO de la frase («Aleta, …», «Oye Aleta, …», «AletaBot, …»):
// si se la nombra en medio («le dije a Aleta que…») no es para ella. Al principio también valen sus primas
// («Maleta, haz un clip»). Devuelve lo que va después o null.
export function llamadaAlInicio(texto, llamadas = ['aleta', 'aletabot', 'aleta bot'], conPrimas = true) {
  const t = norm(texto).replace(/^(?:oye|oie|ey|hey|eh|oiga|mira|a ver)\s+/, '');
  const todas = [...new Set([...llamadas].map(norm).filter(Boolean).flatMap((l) => (conPrimas ? [l, ...primas(l)] : [l])))].sort((a, b) => b.length - a.length);
  for (const l of todas) if (t === l || t.startsWith(l + ' ')) return buscarLlamada(texto, [l]);
  return null;
}
// ¿Está leyendo o contando lo que dijo el bot o alguien del chat? («Aleta dice que…», «AletaBot dijo…»): no es para ella
export const esNarracion = (resto) => /^(?:dice|dijo|dice que|dijo que|escribio|escribe|puso|pone|comenta|comento|responde|respondio|contesta|contesto|ha dicho|esta diciendo|me dijo|me dice|me escribio|me puso|le dijo|le dice|segun)\b/.test(norm(resto));

// Recupera de la frase original (con tildes y mayúsculas) el trozo que corresponde a un trozo ya normalizado
function recuperar(original) {
  const pal = String(original || '').replace(/[¿¡!.;:"“”()]/g, ' ').replace(/,/g, ' ').split(/\s+/).filter(Boolean).map((w) => w.replace(/\?/g, ''));
  const normal = pal.map(norm);
  return (trozo) => {
    const tw = norm(trozo).split(' ').filter(Boolean); if (!tw.length) return trozo;
    for (let i = 0; i + tw.length <= normal.length; i++) if (tw.every((w, k) => normal[i + k] === w)) return pal.slice(i, i + tw.length).join(' ');
    return trozo;
  };
}

// Separa «pregunta, opciones a, b o c» (o «… entre a y b»). Sin opciones, Sí / No.
function preguntaYOpciones(resto, max, orig = (x) => x) {
  resto = resto.replace(/^, ?/, '');
  let pregunta = resto, ops = [];
  const m = /^(.*?)\s+(?:opciones|opcion|entre)\s+(.+)$/.exec(resto);
  if (m) { pregunta = m[1].replace(/,$/, ''); ops = m[2].split(/\s*(?:,| o | y |\bu\b)\s*/); }
  else {
    // sin la palabra «opciones»: si hay «x o y», las opciones son la última palabra antes de cada « o » y lo que va después
    const partes = resto.split(/,? o |, /);
    if (partes.length >= 2) { const pal = partes[0].split(' '); ops = [pal.pop(), ...partes.slice(1)]; pregunta = pal.join(' '); }
  }
  ops = ops.map((o) => o.trim()).filter(Boolean).slice(0, max);
  if (ops.length < 2) ops = ['Sí', 'No'];
  pregunta = pregunta.replace(/^(?:de|sobre|para|que diga|con la pregunta)\s+/, '').trim();
  const sinCambios = (o) => (o === 'Sí' || o === 'No' ? o : mayus(orig(o)));
  return { pregunta: mayus(orig(pregunta)), opciones: ops.map(sinCambios) };
}
const mayus = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

export function interpretar(texto, ctx = {}) {
  const t = norm(texto); if (!t) return null;
  const tc = normComas(texto); // con comas, para las opciones
  const orig = recuperar(texto); // y las palabras tal como se dijeron (tildes y mayúsculas) para lo que se publica
  const signos = (q) => (/\?/.test(String(texto)) && q ? '¿' + q + '?' : q); // si se oyó como pregunta, con sus signos

  // confirmar o descartar la orden de riesgo que está esperando
  if (/^(si )?(confirmo|confirmar|confirmado|hazlo|adelante)$/.test(t)) return { accion: 'confirmar', resumen: 'Confirmar' };
  if (/^(no|nada|olvidalo|cancela eso|dejalo|no lo hagas)$/.test(t)) return { accion: 'descartar', resumen: 'Descartar' };

  // que deje de contestar por voz un rato (las órdenes siguen) o que vuelva
  if (/^(?:silencio|callate|calla|shh+|no me contestes|deja de contestar|para de hablar|no hables)$/.test(t)) return { accion: 'silencio', resumen: 'Silencio: no contesta por voz durante 10 minutos' };
  if (/^(?:ya puedes hablar|puedes hablar|vuelve|habla|ya puedes contestar|despierta)$/.test(t)) return { accion: 'hablar', resumen: 'Vuelve a contestar por voz' };

  // escribir en el chat: «di en el chat …», «dile al chat …», «escribe …»
  let m = /^(?:di|dile|escribe|manda)(?: en el chat| al chat| en chat)?(?: que)? (.+)$/.exec(t);
  if (m && !/^(?:una|un|la|el) (?:encuesta|prediccion|sorteo)/.test(m[1])) {
    const original = String(texto).replace(/^.*?\b(?:di|dile|escribe|manda)\b(?:\s+(?:en el chat|al chat|en chat))?(?:\s+que)?\s*/i, '').trim();
    return { accion: 'decir', mensaje: original || m[1], resumen: 'Escribir en el chat' };
  }

  // clip
  // «haz un clip», «hace un clip», «me haces un clip», «puedes hacer un clip», «quiero un clip», «clip»… (no «el clip de ayer»)
  if (/\bclips?\b/.test(t) && (new RegExp('^(?:(?:me|nos) )?(?:' + HAZ.slice(3, -1) + '|crea|creame|crear|saca|sacame|sacar|graba|grabame|grabar|guarda|guardame|pilla|clipea|clip|un clip|otro clip|quiero|dame|puedes|podrias|necesito)\\b').test(t))) return { accion: 'clip', resumen: 'Crear un clip' };
  // «clip», «clipea», «clipéame», «clipéalo», «clipear eso», «puedes clipear eso»… (no «clips», que es hablar de clips)
  if (/^(?:(?:me|nos) )?clipp?(?:e\w*)?(?: |$)/.test(t) || /^(?:puedes|podrias|quiero que|me lo|ve a|vas a) clipp?e\w*/.test(t)) return { accion: 'clip', resumen: 'Crear un clip' };

  // encuesta
  if (/\bencuesta\b/.test(t)) {
    if (ABRIR.test(t)) {
      const resto = tc.replace(/^.*?\bencuesta\b\s*/, '');
      const { pregunta, opciones } = preguntaYOpciones(resto, 6, orig);
      if (!pregunta) return { accion: 'falta', resumen: 'Falta la pregunta de la encuesta' };
      const q = signos(pregunta);
      return { accion: 'encuesta', sub: 'abrir', pregunta: q, opciones, resumen: 'Abrir encuesta: ' + q + ' (' + opciones.join(' / ') + ')' };
    }
    if (/^(?:cierra|termina|acaba|finaliza)\b/.test(t)) return { accion: 'encuesta', sub: 'cerrar', resumen: 'Cerrar la encuesta y anunciar el resultado' };
    if (/^(?:cancela|quita|borra|elimina)\b/.test(t)) return { accion: 'encuesta', sub: 'cancelar', riesgo: true, resumen: 'Quitar la encuesta' };
  }

  // predicción
  if (/\bprediccion\b|\bapuestas?\b/.test(t)) {
    if (ABRIR.test(t) && /\bprediccion\b/.test(t)) {
      const resto = tc.replace(/^.*?\bprediccion\b\s*/, '');
      const { pregunta, opciones } = preguntaYOpciones(resto, 10, orig);
      if (!pregunta) return { accion: 'falta', resumen: 'Falta la pregunta de la predicción' };
      const q = signos(pregunta).slice(0, 45);
      return { accion: 'prediccion', sub: 'abrir', titulo: q, opciones: opciones.map((o) => o.slice(0, 25)), resumen: 'Abrir predicción: ' + q + ' (' + opciones.join(' / ') + ')' };
    }
    if (/^(?:cierra|bloquea|para|deten|cerrar)\b/.test(t)) return { accion: 'prediccion', sub: 'bloquear', resumen: 'Cerrar las apuestas' };
    if (/^(?:cancela|quita|anula)\b/.test(t)) return { accion: 'prediccion', sub: 'cancelar', riesgo: true, resumen: 'Cancelar la predicción (devuelve los puntos)' };
  }
  // «gana la uno», «ganó sí», «gana la opción dos», «ganó Kyo»
  m = /^(?:gana|gano|ganador es|ha ganado|la ganadora es|el ganador es)(?: la| el)?(?: opcion)? (.+)$/.exec(t);
  if (m) {
    const ops = (ctx.prediccion && ctx.prediccion.opciones) || [];
    const q = m[1].trim(); let n = numero(q.split(' ')[0]) || ORD[q.split(' ')[0]] || 0;
    if (!n && ops.length) { const i = ops.findIndex((o) => norm(o.titulo || o) === q || norm(o.titulo || o).startsWith(q)); if (i >= 0) n = i + 1; }
    if (!n && /^si\b/.test(q)) n = 1; if (!n && /^no\b/.test(q)) n = 2;
    if (!n) return { accion: 'falta', resumen: 'No entendí qué opción ganó' };
    const nombre = ops[n - 1] ? (ops[n - 1].titulo || ops[n - 1]) : 'la opción ' + n;
    return { accion: 'prediccion', sub: 'resolver', opcion: n, riesgo: true, resumen: 'Gana ' + nombre + ' (reparte los puntos)' };
  }

  // sorteo
  if (/\bsorteo\b|\bganador\b|\bentradas\b/.test(t)) {
    if (ABRIR.test(t) && /\bsorteo\b/.test(t)) {
      const premio = mayus(orig(t.replace(/^.*?\bsorteo\b\s*/, '').replace(/^(?:de|del|para|con)\s+(?:un |una |el |la )?/, '').trim()));
      if (!premio) return { accion: 'falta', resumen: 'Falta el premio del sorteo' };
      return { accion: 'sorteo', sub: 'abrir', premio: premio.slice(0, 60), resumen: 'Abrir sorteo: ' + premio };
    }
    if (/^(?:elige|saca|escoge|dame|busca|sortea)\b/.test(t) && /\bganador/.test(t)) return { accion: 'sorteo', sub: 'ganador', resumen: 'Elegir ganador del sorteo' };
    if (/^(?:otro ganador|vuelve a sortear)/.test(t)) return { accion: 'sorteo', sub: 'ganador', resumen: 'Elegir otro ganador' };
    if (/^(?:cierra|termina)\b/.test(t)) return { accion: 'sorteo', sub: 'cerrar', resumen: 'Cerrar las entradas del sorteo' };
    if (/^(?:cancela|quita|borra)\b/.test(t) && /\bsorteo\b/.test(t)) return { accion: 'sorteo', sub: 'cancelar', riesgo: true, resumen: 'Quitar el sorteo' };
  }

  // contadores: «suma una muerte», «suma 2 muertes», «resta una muerte», «reinicia las muertes»
  const cont = ctx.contadores || [];
  const tiene = (ps, x) => ps.some((p) => igualPal(p, x));
  const buscar = (ps) => cont.find((c) => { const n = norm(c.nombre).split(' '); return n.length && n.every((x) => tiene(ps, x)); })
    || cont.find((c) => tiene(ps, norm(c.id)));
  m = /^(suma|sumale|agrega|anade|mas|otra|otro|resta|restale|quita|quitale|menos|reinicia|resetea|reinicias|pon a cero|borra)\b(.*)$/.exec(t);
  if (m && cont.length) {
    const verbo = m[1], resto = m[2].trim().split(' ').filter(Boolean);
    let n = 1; if (resto.length && numero(resto[0])) n = numero(resto.shift());
    const c = buscar(resto.filter((x) => !['a', 'al', 'el', 'la', 'las', 'los', 'contador', 'de', 'del'].includes(x)));
    if (c) {
      if (/^(reinicia|resetea|reinicias|pon a cero|borra)$/.test(verbo)) return { accion: 'contador', sub: 'fijar', id: c.id, valor: 0, riesgo: true, resumen: 'Reiniciar ' + c.nombre };
      const delta = /^(resta|restale|quita|quitale|menos)$/.test(verbo) ? -n : n;
      return { accion: 'contador', sub: 'cambiar', id: c.id, delta, resumen: (delta > 0 ? 'Sumar ' : 'Restar ') + Math.abs(delta) + ' a ' + c.nombre };
    }
  }
  return null;
}

// Las órdenes que decide la IA (twitch-bot-events?voz=1) llegan sin resumen ni riesgo: se completan igual que las de las reglas
export function completar(o, ctx = {}) {
  if (!o || !o.accion) return null;
  const c = (ctx.contadores || []).find((x) => x.id === o.id), nombre = c ? c.nombre : o.id;
  const ops = (ctx.prediccion && ctx.prediccion.opciones) || [];
  const r = Object.assign({}, o);
  if (o.accion === 'contador') { r.resumen = o.sub === 'fijar' ? (o.valor ? 'Poner ' + nombre + ' en ' + o.valor : 'Reiniciar ' + nombre) : (o.delta > 0 ? 'Sumar ' : 'Restar ') + Math.abs(o.delta) + ' a ' + nombre; r.riesgo = o.sub === 'fijar'; }
  else if (o.accion === 'clip') r.resumen = 'Crear un clip';
  else if (o.accion === 'encuesta') { r.resumen = o.sub === 'abrir' ? 'Abrir encuesta: ' + o.pregunta + ' (' + (o.opciones || []).join(' / ') + ')' : o.sub === 'cerrar' ? 'Cerrar la encuesta y anunciar el resultado' : 'Quitar la encuesta'; r.riesgo = o.sub === 'cancelar'; }
  else if (o.accion === 'prediccion') {
    const op = ops[(o.opcion || 0) - 1];
    r.resumen = o.sub === 'abrir' ? 'Abrir predicción: ' + o.titulo + ' (' + (o.opciones || []).join(' / ') + ')' : o.sub === 'bloquear' ? 'Cerrar las apuestas'
      : o.sub === 'resolver' ? 'Gana ' + (op ? (op.titulo || op) : 'la opción ' + o.opcion) + ' (reparte los puntos)' : 'Cancelar la predicción (devuelve los puntos)';
    r.riesgo = o.sub === 'resolver' || o.sub === 'cancelar';
  }
  else if (o.accion === 'sorteo') { r.resumen = o.sub === 'abrir' ? 'Abrir sorteo: ' + o.premio : o.sub === 'ganador' ? 'Elegir ganador del sorteo' : o.sub === 'cerrar' ? 'Cerrar las entradas del sorteo' : 'Quitar el sorteo'; r.riesgo = o.sub === 'cancelar'; }
  else if (o.accion === 'decir') r.resumen = 'Escribir en el chat: ' + o.mensaje;
  else return null;
  return r;
}
