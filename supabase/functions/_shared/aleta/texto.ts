// KyoWidgets · AletaBot IA · lógica pura (sin red ni base de datos)
// Todo lo de aquí se puede probar en el PC con: node pruebas/ia/probar.mjs
// Decide si un mensaje va para AletaBot, limpia lo que entra y lo que sale,
// entiende los comandos !ia y calcula el coste de cada llamada.

import { calcularVinculo, ETIQUETA_VINCULO, vinculoTexto, type Vinculo } from "./vinculo.ts";
import { ESPACIO as E } from "../espacio.ts";

// ---------- Ajustes ----------
export type EstadoIA = "activa" | "pausada" | "apagada";
export type AjustesIA = {
  estado: EstadoIA;
  cooldown: number;       // segundos entre conversaciones nuevas, por persona
  esperaHilo: number;     // segundos entre turnos dentro de una conversación ya abierta
  turnosHilo: number;     // turnos rápidos seguidos antes de volver al cooldown normal
  topeDirecto: number;    // respuestas de IA como máximo en un directo (0 = sin tope)
  topePersona: number;    // respuestas de IA como máximo a cada persona en un directo
  topeMes: number;        // gasto máximo del mes, en USD (al llegar, la IA se calla sola)
  soloEnDirecto: boolean; // fuera de directo solo contesta a Kyo y a sus mods (para probar)
  nombres: string[];      // palabras que cuentan como "me están hablando a mí"
  ignorar: string[];      // otras cuentas bot a las que nunca contesta
  memoria: boolean;       // recordar a los viewers (perfil pequeño por persona)
  saludos: boolean;       // saludar a los habituales cuando llegan (una vez por directo)
  saludarDesde: number;   // a partir de cuántos directos alguien cuenta como habitual
  juegos: boolean;        // trivia, adivinanzas e historia colectiva
  tiempoPregunta: number; // segundos para contestar cada pregunta de trivia (las adivinanzas, un 50 % más)
  iniciativa: boolean;    // de vez en cuando comenta algo por su cuenta, sin que la nombren
  cadaMinutos: number;    // como mucho un comentario por su cuenta cada tantos minutos
  zona: string;           // la zona horaria de Kyo (la manda el Estudio), para que sepa qué hora es
};

export const AJUSTES_IA: AjustesIA = {
  estado: "apagada",
  cooldown: 30,
  esperaHilo: 6,
  turnosHilo: 6,
  topeDirecto: 0,
  topePersona: 100,
  topeMes: 40,
  soloEnDirecto: true,
  nombres: E.botLlamadas,
  ignorar: ["streamelements", "nightbot", "streamlabs", "moobot", "fossabot", "sery_bot", "wizebot", "soundalerts", "pokemoncommunitygame",
    "streamstickers", "tangiabot", "kofistreambot", "blerp", "own3d", "botrixoficial", "lumiastream", "mixitupapp"],
  memoria: true,
  saludos: true,
  saludarDesde: 3,
  juegos: true,
  tiempoPregunta: 30,
  iniciativa: true,
  cadaMinutos: 12,
  zona: "",
};

const entero = (v: unknown, min: number, max: number, def: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
};
const palabras = (v: unknown, max: number, def: string[]) => {
  const l = (Array.isArray(v) ? v : String(v ?? "").split(/[,\s]+/))
    .map((s) => normalizar(String(s)).replace(/[^a-z0-9_]/g, "").slice(0, 25)).filter((s) => s.length >= 3);
  const unicas = [...new Set(l)].slice(0, max);
  return unicas.length ? unicas : def;
};

// Limpia lo que llega del Estudio o de la base de datos: campos conocidos y valores dentro de límites
export function limpiarAjustes(a: any): AjustesIA {
  const d = AJUSTES_IA;
  const topeMes = Number(a?.topeMes);
  return {
    estado: ["activa", "pausada", "apagada"].includes(a?.estado) ? a.estado : d.estado,
    cooldown: entero(a?.cooldown, 5, 600, d.cooldown),
    esperaHilo: entero(a?.esperaHilo, 2, 120, d.esperaHilo),
    turnosHilo: entero(a?.turnosHilo, 1, 20, d.turnosHilo),
    topeDirecto: entero(a?.topeDirecto, 0, 5000, d.topeDirecto),
    topePersona: entero(a?.topePersona, 1, 1000, d.topePersona),
    topeMes: Number.isFinite(topeMes) ? Math.max(1, Math.min(1000, Math.round(topeMes * 100) / 100)) : d.topeMes,
    soloEnDirecto: a?.soloEnDirecto !== false,
    nombres: palabras(a?.nombres, 6, d.nombres),
    ignorar: a?.ignorar === undefined ? d.ignorar : palabras(a?.ignorar, 30, []),
    memoria: a?.memoria !== false,
    saludos: a?.saludos !== false,
    saludarDesde: entero(a?.saludarDesde, 2, 100, d.saludarDesde),
    juegos: a?.juegos !== false,
    tiempoPregunta: entero(a?.tiempoPregunta, 15, 60, d.tiempoPregunta),
    iniciativa: a?.iniciativa !== false,
    cadaMinutos: entero(a?.cadaMinutos, 5, 120, d.cadaMinutos),
    zona: typeof a?.zona === "string" && /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){1,2}$/.test(a.zona) ? a.zona : "",
  };
}

// ---------- Texto ----------
// minúsculas y sin acentos, para comparar ("Áleta" = "aleta")
export function normalizar(s: string): string {
  return String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const cortar = (s: string, n: number) => Array.from(s).slice(0, n).join("");

// Lo que escribe un viewer, antes de enseñárselo al modelo: sin caracteres de control,
// sin < > (así nadie puede cerrar nuestras etiquetas y colar texto como si fuera del sistema)
// y con un tamaño máximo.
export function limpiarEntrada(s: unknown, max = 400): string {
  const t = String(s ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁤﻿]/g, " ")
    .replace(/</g, "‹").replace(/>/g, "›")
    .replace(/\s+/g, " ").trim();
  return cortar(t, max).trim();
}

// Los nombres de usuario también llegan de fuera: solo letras, números y poco más
export function limpiarNombre(s: unknown): string {
  return cortar(String(s ?? "").replace(/[^\p{L}\p{N}_ .-]/gu, "").trim(), 30) || "alguien";
}

// ---------- ¿Me hablan a mí? ----------
export type Disparo = "mencion" | "respuesta" | "hilo";

// ev es el evento channel.chat.message de Twitch. Devuelve null si el mensaje no va para AletaBot.
// ("hilo" lo decide quien llama: es cuando la persona ya estaba conversando con ella.)
export function detectar(ev: any, idBot: string, nombres: string[]): Disparo | null {
  if (idBot && ev?.reply?.parent_user_id === idBot) return "respuesta";
  const frag = Array.isArray(ev?.message?.fragments) ? ev.message.fragments : [];
  if (idBot && frag.some((f: any) => f?.type === "mention" && f?.mention?.user_id === idBot)) return "mencion";
  const t = normalizar(ev?.message?.text || "");
  for (const n of nombres) {
    if (!n) continue;
    // la palabra entera, con o sin @ delante ("aleta", "@AletaBot,") pero no dentro de otra ("maleta", "aletazo")
    const re = new RegExp("(^|[^a-z0-9_])@?" + n.replace(/[^a-z0-9_]/g, "") + "(?![a-z0-9_])");
    if (re.test(t)) return "mencion";
  }
  return null;
}

// ¿El mensaje no dice nada? Solo emotes (los de Twitch y los de 7TV/BTTV, que llegan como texto), emojis,
// risas ("XD", "jajaja"), signos o menciones. A eso AletaBot no contesta, salvo que la nombren.
const EMOTE_7TV = new Set(["kekw", "lul", "lulw", "omegalul", "pog", "poggers", "pogu", "monkas", "sadge", "copium", "ez", "gg", "f"]);
function pareceEmote(w: string): boolean {
  if (/^[a-z][a-z0-9]{2,}[A-Z0-9][A-Za-z0-9]*$/.test(w)) return true;  // kyosum1Luve, nekoja2PadoruA, catYep, kyosum167
  if (/^(?:[A-Z][a-z0-9]+){2,}$/.test(w)) return true;                // EyeSeeYou, DinoDance, PogChamp
  return EMOTE_7TV.has(w.toLowerCase());
}
const RISA_LETRAS = /^(?:x+d+|j+[aeijo]+(?:j+[aeijo]+)*|a?ja(?:ja)+|lo+l|lmao+|kk+)$/i;
// "JSKAJAJA", "jdksjaja": risa de teclado (solo esas letras y con "ja" o "ks" dentro)
const risa = (w: string) => RISA_LETRAS.test(w) || (/^[ajskdhlx]{5,}$/i.test(w) && /ja|ks|sj|kj|jk|dk/i.test(w));
export function sinTexto(ev: any): boolean {
  const frag = Array.isArray(ev?.message?.fragments) ? ev.message.fragments : [];
  const texto = frag.length ? frag.filter((f: any) => f?.type === "text").map((f: any) => f?.text || "").join(" ") : String(ev?.message?.text || "");
  const quedan = texto.split(/\s+/).filter((w: string) => w && !w.startsWith("@") && !pareceEmote(w) && !risa(w.replace(/[^\p{L}]/gu, "")));
  return !/[\p{L}\p{N}]/u.test(quedan.join(" "));
}

// ¿El mensaje va claramente para otra persona? Contesta a otro, etiqueta a otro o nombra a la streamer
// ("Kyo, mira esto"). Sirve para no meterse cuando alguien que hablaba con AletaBot pasa a hablar con Kyo.
export function vaParaOtro(ev: any, idBot: string): boolean {
  const padre = ev?.reply?.parent_user_id;
  if (padre && padre !== idBot) return true;
  const frag = Array.isArray(ev?.message?.fragments) ? ev.message.fragments : [];
  if (frag.some((f: any) => f?.type === "mention" && f?.mention?.user_id && f.mention.user_id !== idBot)) return true;
  const canal = normalizar(ev?.broadcaster_user_login || "").replace(/[^a-z0-9_]/g, "");
  if (canal.length < 3) return false;
  // sin los emotes (los del canal suelen empezar por su nombre)
  const texto = frag.length ? frag.filter((f: any) => f?.type === "text").map((f: any) => f?.text || "").join(" ") : String(ev?.message?.text || "");
  return normalizar(texto).split(/[^a-z0-9_]+/).some((w) => w.length >= 3 && (canal.startsWith(w) || w.startsWith(canal)));
}

// ---------- Repeticiones ----------
const VACIAS = new Set(("para pero como esta este esto estan tiene tienes casi entre sobre desde hasta cuando donde porque aunque mucho mucha muy solo todo toda " +
  "siempre nunca tambien algo alguien cosa mismo misma favorito favorita personaje gusta gustan quiere prefiere llama antes despues mientras " +
  "pueda puede pueden estuvo esta estaba tiene tenia dijo dice hace hizo").split(" "));
// Las palabras con contenido de una frase, sin acentos ni plurales ("Calamares crocantes" → ["calamar", "crocant"])
export function claves(s: string): string[] {
  return normalizar(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !VACIAS.has(w)).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, "") : w));
}
// Los temas de su ficha que más tienden a volverse muletilla
export const TEMAS_FICHA = "calamares velocidad rápida medusas brillantes";
// Chistes recurrentes con el chat: si los saca otra persona los sigue con gusto, pero ella no los saca por su cuenta
// a menudo. Si ya salieron en uno de sus últimos mensajes y nadie más los ha nombrado, le toca dejarlos descansar.
export const CHISTES_RECURRENTES = ["calamares"];
export function chistesQueDescansan(propios: string[], otros: string[]): string[] {
  const usados = (lista: string[], k: string) => lista.some((t) => claves(t).includes(k));
  return CHISTES_RECURRENTES.filter((c) => { const k = claves(c)[0]; return usados(propios, k) && !usados(otros, k); });
}
// De lo que AletaBot recuerda (de la persona o de sí misma), qué palabras ha usado ya en varios de sus últimos mensajes.
// No es para que las olvide: es para avisarle de que se está repitiendo.
export function yaDicho(fuentes: string[], propios: string[], min = 2, max = 5): string[] {
  const vistos = new Set<string>();
  const ultimos = propios.map((m) => m.replace(/^@\S+\s*/, "").trim()).filter((m) => {
    const k = normalizar(m).slice(0, 60);
    return k && !vistos.has(k) && vistos.add(k); // el mismo mensaje puede venir del chat y de la conversación
  }).slice(-8).map((m) => new Set(claves(m)));
  const salen = new Map<string, { palabra: string; n: number }>();
  for (const f of fuentes) {
    for (const palabra of String(f || "").split(/[^\p{L}\p{N}]+/u)) {
      const k = claves(palabra)[0];
      if (!k || salen.has(k)) continue;
      const n = ultimos.filter((s) => s.has(k)).length;
      if (n >= min) salen.set(k, { palabra, n });
    }
  }
  return [...salen.values()].sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.palabra);
}

export function rolDe(badges: string[]): "streamer" | "mod" | "vip" | "sub" | "viewer" {
  if (badges.includes("broadcaster")) return "streamer";
  if (badges.includes("moderator")) return "mod";
  if (badges.includes("vip")) return "vip";
  if (badges.includes("subscriber") || badges.includes("founder")) return "sub";
  return "viewer";
}

// ---------- Lo que dice AletaBot ----------
const ENLACE = /(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|tv|gg|io|ly|xyz|ru|me|co|app|dev|es|mx|ar|cl|info|link|shop|live)\b(?:\/\S*)?/gi;

// Trozos largos de las instrucciones que NUNCA deberían aparecer en una respuesta.
// Si el modelo los repitiera (porque alguien consiguió sonsacárselos), el mensaje no sale.
export function trozosSecretos(instrucciones: string): string[] {
  return normalizar(instrucciones).split(/[\n.!?:;]+/).map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => s.length >= 45);
}

// Limpia la respuesta del modelo antes de mandarla al chat. Devuelve "" si no se debe mandar.
export function limpiarSalida(bruto: string, secretos: string[] = [], max = 320): string {
  let t = String(bruto ?? "").replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮﻿]/g, " ").replace(/\s+/g, " ").trim();
  t = t.replace(/^["'«“]+|["'»”]+$/g, "").trim();
  // AletaBot contesta "respondiendo" al mensaje, y Twitch ya pone delante el @nombre: si el modelo
  // también lo escribe, saldría dos veces. Fuera las menciones del principio.
  t = t.replace(/^(?:@[\p{L}\p{N}_]+[,:]?\s*)+/u, "").trim();
  // un bot no debe escribir comandos: fuera "/me", "/ban…", ".timeout…" y "!comando" al empezar
  t = t.replace(/^\/me\s+/i, "");
  // (un solo símbolo pegado a una letra; "...hmph" y "¡hola!" se quedan como están)
  while (/^[\/.!](?=\p{L})/u.test(t)) t = t.slice(1).trim();
  t = t.replace(ENLACE, "").replace(/\s+([,.!?])/g, "$1").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const plano = normalizar(t).replace(/\s+/g, " ");
  if (secretos.some((s) => plano.includes(s))) return "";
  const letras = Array.from(t);
  if (letras.length > max) {
    // corta en el final de la última frase que quepa; si no hay, en la última palabra
    const corto = letras.slice(0, max).join("");
    const fin = Math.max(corto.lastIndexOf(". "), corto.lastIndexOf("! "), corto.lastIndexOf("? "), corto.lastIndexOf("… "));
    t = fin > max * 0.4 ? corto.slice(0, fin + 1) : corto.slice(0, Math.max(corto.lastIndexOf(" "), 1)).trim() + "…";
  }
  return t;
}

// ---------- Dignidad y moderación: marcas por directo ----------
// AletaBot aguanta bromas, piques y coqueteo, pero no a quien insiste en humillarla ni a quien manda contenido
// fuera de lugar (sexual explícito, odio…). El filtro marca cada mensaje "hostil" (contra ella) o "fuera" (fuera de lugar).
// A la tercera marca en un directo avisa: un ultimátum si la fastidiaban a ella, o un aviso de moderadora si eran
// comentarios fuera de lugar. Si esa persona sigue, deja de contestarle hasta que acabe el directo.
// Kyo y sus mods nunca quedan en silencio, y pueden perdonar a quien sea.
export type Marca = "hostil" | "fuera";
export type Molesto = { n: number; aviso: boolean; fuera: boolean; login: string; nFuera: number };
export type Molestos = { directo: string; gente: Record<string, Molesto> };
export const MOLESTIAS_AVISO = 3;
export function aMolestos(d: any): Molestos {
  const gente: Record<string, Molesto> = {};
  for (const [k, v] of Object.entries((d?.gente && typeof d.gente === "object" ? d.gente : {}) as Record<string, any>)) {
    gente[k] = { n: Number(v?.n) || 0, aviso: v?.aviso === true, fuera: v?.fuera === true, login: String(v?.login || ""), nFuera: Number(v?.nFuera) || 0 };
  }
  return { directo: String(d?.directo || ""), gente };
}
export const silenciado = (m: Molestos, directo: string, userId: string) => m.directo === directo && m.gente[userId]?.fuera === true;
// Apunta un mensaje marcado y dice qué toca: nada todavía, el aviso (ultimátum o aviso de moderadora) o dejar de contestarle.
// "motivo" dice de qué va el aviso: "fuera" si la mayoría de sus marcas fueron comentarios fuera de lugar.
export function sumarMolestia(m: Molestos, directo: string, userId: string, login: string, marca: Marca = "hostil"): { m: Molestos; paso: "nada" | "ultimatum" | "corte"; motivo: Marca } {
  const gente = m.directo === directo ? { ...m.gente } : {}; // directo nuevo, cuenta nueva
  const p: Molesto = { ...(gente[userId] || { n: 0, aviso: false, fuera: false, login, nFuera: 0 }), login };
  p.n++;
  if (marca === "fuera") p.nFuera++;
  let paso: "nada" | "ultimatum" | "corte" = "nada";
  if (p.aviso) { p.fuera = true; paso = "corte"; }
  else if (p.n >= MOLESTIAS_AVISO) { p.aviso = true; paso = "ultimatum"; }
  gente[userId] = p;
  return { m: { directo, gente }, paso, motivo: p.nFuera * 2 > p.n ? "fuera" : "hostil" };
}
// !ia perdonar @nombre: esa persona empieza de cero
export function perdonar(m: Molestos, login: string): { m: Molestos; habia: boolean } {
  const l = normalizar(login).replace(/^@+/, "").trim();
  const quedan = Object.entries(m.gente).filter(([, v]) => normalizar(v.login) !== l);
  return { m: { directo: m.directo, gente: Object.fromEntries(quedan) }, habia: !!l && quedan.length !== Object.keys(m.gente).length };
}
export const TXT_LIMITE = {
  // solo se usan cuando no se le puede pedir la frase al modelo (el mensaje era tóxico y no se le enseña)
  ultimatum: () => "💢 Hasta aquí. Una más así y no te contesto en lo que queda del stream.",
  // aviso de moderadora: a la tercera marca por comentarios fuera de lugar (va como respuesta a su mensaje)
  avisoModera: (azar = Math.random()) => [
    "⚠️ Oye, llevas varios comentarios muy fuera de lugar. Aquí hay gente de todas las edades: bájale. Si sigues, dejo de contestarte por lo que queda del stream.",
    "⚠️ Aviso de moderadora: ya van varios comentarios tuyos muy fuera de lugar. Una más y por hoy no te contesto.",
  ][Math.floor(azar * 2) % 2],
  corte: (azar = Math.random()) => ["Te lo avisé. Por hoy no te contesto más 🌊", "Listo, hasta aquí llegué contigo por hoy. Que estés bien.", "Ya te había avisado. Por hoy no hay más respuestas para ti 🫧"][Math.floor(azar * 3) % 3],
  perdonado: (n: string) => "🕊️ Listo: vuelvo a contestarle a " + n + ".",
  perdonNadie: (n: string) => "🫧 No tengo a " + n + " en silencio.",
  perdonAyuda: () => "🫧 Etiqueta a quién perdono: !ia perdonar @nombre",
};
// "!ia perdonar @vane" → "vane" ("" si no etiqueta a nadie con @; null si no es esa orden).
// Hay que etiquetar a la persona (Twitch lo autocompleta): así no se perdona a otra por un nombre mal escrito.
export function leerPerdon(texto: string): string | null {
  const p = String(texto || "").trim().split(/\s+/);
  if (normalizar(p[0] || "") !== "!ia" || !["perdonar", "perdona", "perdon", "desbloquear", "desbloquea"].includes(normalizar(p[1] || ""))) return null;
  const tag = String(p[2] || "");
  const quien = tag.startsWith("@") ? tag.replace(/^@+/, "") : "";
  return quien ? limpiarNombre(quien).toLowerCase() : "";
}

// ---------- Comandos !ia (Kyo y sus mods) ----------
export type OrdenIA = "estado" | "pausar" | "seguir" | "apagar" | "encender";
export function leerOrden(texto: string): OrdenIA | null {
  const p = normalizar(texto).trim().split(/\s+/);
  if (p[0] !== "!ia") return null;
  const a = p[1] || "";
  if (!a || a === "estado" || a === "info") return "estado";
  if (["pausa", "pausar", "para", "parar", "stop", "callate", "silencio"].includes(a)) return "pausar";
  if (["sigue", "seguir", "reanudar", "reanuda", "continua", "continuar", "habla"].includes(a)) return "seguir";
  if (["apagar", "apaga", "off"].includes(a)) return "apagar";
  if (["encender", "enciende", "on", "activar", "activa"].includes(a)) return "encender";
  return "estado";
}

// Aplica la orden. Pausar y seguir: Kyo y mods. Apagar: Kyo y mods. Volver a encender tras apagar: solo Kyo.
export function aplicarOrden(orden: OrdenIA, estado: EstadoIA, esStreamer: boolean): { estado: EstadoIA; aviso: string } {
  if (orden === "pausar") {
    if (estado === "apagada") return { estado, aviso: "🧠 La IA ya estaba apagada del todo." };
    return { estado: "pausada", aviso: "⏸️ IA en pausa. Para que vuelva a hablar: !ia sigue" };
  }
  if (orden === "seguir") {
    if (estado === "apagada") return esStreamer
      ? { estado: "activa", aviso: "▶️ IA encendida otra vez " + E.botEmoji }
      : { estado, aviso: "🔒 La IA está apagada del todo: solo " + E.streamer + " puede volver a encenderla (!ia encender)." };
    return { estado: "activa", aviso: "▶️ IA activa otra vez " + E.botEmoji };
  }
  if (orden === "apagar") return { estado: "apagada", aviso: "🔌 IA apagada del todo. Solo " + E.streamer + " puede volver a encenderla (!ia encender o desde el Estudio)." };
  if (orden === "encender") {
    if (estado === "activa") return { estado, aviso: "🧠 La IA ya estaba activa." };
    if (estado === "pausada" || esStreamer) return { estado: "activa", aviso: "▶️ IA encendida " + E.botEmoji };
    return { estado, aviso: "🔒 Solo " + E.streamer + " puede volver a encender la IA." };
  }
  return { estado, aviso: "" };
}

// ---------- Coste ----------
// Precios en USD por millón de tokens (estimación para vigilar el gasto; la factura real es la de la Consola de Claude).
export const MODELO_CHAT = "claude-sonnet-5-5";
export const MODELO_TAREAS = "claude-haiku-5-5";
type Precio = { entrada: number; salida: number; cacheLectura: number; cacheEscritura: number };
export const PRECIOS: Record<string, Precio> = {
  [MODELO_CHAT]: { entrada: 2, salida: 10, cacheLectura: 0.10, cacheEscritura: 2.5 },
  [MODELO_TAREAS]: { entrada: 0.10, salida: 0.50, cacheLectura: 0.01, cacheEscritura: 0.125 },
};
export type Uso = { entrada: number; salida: number; cacheLectura: number; cacheEscritura: number };

export function usoDe(u: any): Uso {
  return {
    entrada: Number(u?.input_tokens) || 0,
    salida: Number(u?.output_tokens) || 0,
    cacheLectura: Number(u?.cache_read_input_tokens) || 0,
    cacheEscritura: Number(u?.cache_creation_input_tokens) || 0,
  };
}
export function costeDe(modelo: string, u: Uso): number {
  const p = PRECIOS[modelo] || PRECIOS[MODELO_CHAT];
  return (u.entrada * p.entrada + u.salida * p.salida + u.cacheLectura * p.cacheLectura + u.cacheEscritura * p.cacheEscritura) / 1e6;
}

// ---------- Conversación (hilo) ----------
export type Turno = { r: "u" | "a"; t: string };
export type Hilo = { turnos: Turno[]; seguidos: number; actualizado: string } | null;
export const HILO_VIVE = 180;   // segundos sin hablar tras los que la conversación se olvida
export const HILO_SIGUE = 90;   // segundos en los que un mensaje sin mención puede ser continuación

export function hiloVivo(h: Hilo, ahora = Date.now()): boolean {
  return !!h && h.turnos.length > 0 && ahora - Date.parse(h.actualizado) < HILO_VIVE * 1000;
}
// ¿Puede ser que siga hablando con AletaBot aunque no la nombre? (ella contestó hace poco)
export function hiloSigue(h: Hilo, ahora = Date.now()): boolean {
  return hiloVivo(h, ahora) && h!.turnos[h!.turnos.length - 1].r === "a" && ahora - Date.parse(h!.actualizado) < HILO_SIGUE * 1000;
}
// Cuánto tiene que esperar esta persona antes de que AletaBot le vuelva a contestar
export function esperaPara(a: AjustesIA, h: Hilo, esStreamer: boolean, ahora = Date.now()): number {
  if (esStreamer) return 0;
  if (hiloVivo(h, ahora) && h!.seguidos < a.turnosHilo) return a.esperaHilo;
  return a.cooldown;
}
// El hilo después de un intercambio (se quedan solo los últimos HILO_INTERCAMBIOS: pregunta + respuesta cada uno)
export const HILO_INTERCAMBIOS = 10;
export function hiloNuevo(h: Hilo, pregunta: string, respuesta: string, ahora = Date.now()): NonNullable<Hilo> {
  const vivo = hiloVivo(h, ahora);
  const turnos = [...(vivo ? h!.turnos : []), { r: "u" as const, t: pregunta }, { r: "a" as const, t: respuesta }].slice(-HILO_INTERCAMBIOS * 2);
  return { turnos, seguidos: (vivo ? h!.seguidos : 0) + 1, actualizado: new Date(ahora).toISOString() };
}

// ---------- Memoria de viewers (fase 2) ----------
// Lo poco que AletaBot recuerda de cada persona. Solo guarda lo que esa persona le cuenta a ella.
// trato: cómo prefiere que le hable ("ella", "el" o "neutro"); null si aún no se sabe (entonces, en neutro).
// No es su género: es la forma de hablarle con la que esa persona está cómoda.
// tratoPreguntado: ya se le preguntó (a la gente nueva se le pregunta una sola vez).
export type Trato = "ella" | "el" | "neutro";
export type Perfil = { nombre: string; apodo: string | null; directos: number; primera: string; datos: string[]; trato: Trato | null; tratoPreguntado: boolean; vinculo: Vinculo };
export const DATOS_MAX = 3;

export const nombreDe = (p: { nombre: string; apodo?: string | null }) => p.apodo || p.nombre;

// Lo que llega de la base de datos, con forma segura
export function aPerfil(f: any): Perfil | null {
  if (!f) return null;
  return {
    nombre: limpiarNombre(f.nombre || f.login),
    apodo: f.apodo ? limpiarApodo(f.apodo) || null : null,
    directos: Number(f.directos) || 0,
    primera: String(f.primera || ""),
    datos: (Array.isArray(f.datos) ? f.datos : []).map((d: unknown) => limpiarDato(d)).filter(Boolean).slice(-DATOS_MAX),
    trato: limpiarTrato(f.trato) || null,
    // en la base de datos, trato = "" quiere decir "ya se le preguntó y no contestó"
    tratoPreguntado: typeof f.trato === "string",
    vinculo: calcularVinculo(f),
  };
}

// "ella", "femenino", "él", "masculino", "neutro", "elle"… → "ella" | "el" | "neutro" ("" si no se entiende)
export function limpiarTrato(s: unknown): Trato | "" {
  const t = normalizar(String(s ?? "")).replace(/[^a-z]/g, "");
  if (["ella", "femenino", "fem", "f", "chica", "mujer"].includes(t)) return "ella";
  if (["el", "masculino", "masc", "m", "chico", "hombre"].includes(t)) return "el";
  if (["neutro", "neutra", "neutral", "elle", "nobinario", "nb", "n"].includes(t)) return "neutro";
  return "";
}
export const TRATO_TEXTO: Record<Trato, string> = { ella: "en femenino", el: "en masculino", neutro: "en neutro" };
// ¿Toca preguntarle cómo prefiere que le hable? Solo a quien es nuevo de verdad (su primer directo) y una sola vez.
export const tocaPreguntarTrato = (p: Perfil | null) => !!p && !p.trato && !p.tratoPreguntado && p.directos <= 1;

// Un apodo: letras, números y poco más, corto. "" si no vale.
export const APODO_MAX = 20;
const apodoEntero = (s: unknown) => String(s ?? "").replace(/^@+/, "").replace(/[^\p{L}\p{N}_ .-]/gu, "").replace(/\s+/g, " ").trim();
export function limpiarApodo(s: unknown): string {
  return cortar(apodoEntero(s), APODO_MAX).trim();
}
// Un apodo que no cabe se rechaza en vez de guardarse cortado por la mitad
export const apodoLargo = (s: unknown) => Array.from(apodoEntero(s)).length > APODO_MAX;

// Un dato recordado: una frase corta, en una línea. "" si no vale.
// Si es demasiado larga se corta entre palabras, nunca a media palabra.
export const DATO_MAX = 120;
export function limpiarDato(s: unknown): string {
  let t = limpiarEntrada(s, 1000);
  if (Array.from(t).length > DATO_MAX) {
    const corto = cortar(t, DATO_MAX + 1);
    const hueco = corto.lastIndexOf(" ");
    t = (hueco > 0 ? corto.slice(0, hueco) : cortar(t, DATO_MAX)).replace(/[\s,;:(—-]+$/, "");
  }
  t = t.replace(/[.。]+$/, "").trim();
  return Array.from(t).length >= 4 ? t : "";
}

// Añade un dato nuevo: si repite uno que ya había, lo sustituye; si no caben más, sale el más viejo.
export function fusionarDatos(datos: string[], nuevo: string, max = DATOS_MAX): string[] {
  const n = normalizar(nuevo);
  const sinRepetir = datos.filter((d) => { const v = normalizar(d); return !(v === n || v.includes(n) || n.includes(v)); });
  return [...sinRepetir, nuevo].slice(-max);
}

const mesAnio = (iso: string) => { const d = new Date(iso); return isNaN(d.getTime()) ? "" : d.toLocaleDateString("es", { month: "long", year: "numeric" }); };

// Las notas sobre quien habla, tal como las ve el modelo. "" si no hay nada que contar.
export function perfilTexto(p: Perfil | null, primerMensajeHoy = false): string {
  if (!p) return "";
  const l: string[] = [];
  if (p.apodo) l.push("Prefiere que le llamen: " + p.apodo);
  l.push(p.trato ? "Cómo prefiere que le hables: " + TRATO_TEXTO[p.trato] : "Aún no sabes si prefiere que le hables en femenino, en masculino o en neutro: háblale en neutro");
  if (tocaPreguntarTrato(p)) l.push("Es su primer directo en el arrecife: en este mensaje, de forma amable y natural, pregúntale si prefiere que le hables en femenino, en masculino o en neutro");
  if (p.directos > 0) l.push("Directos en los que ha estado: " + p.directos + (mesAnio(p.primera) ? " (viene desde " + mesAnio(p.primera) + ")" : ""));
  if (p.datos.length) l.push("Cosas que te ha contado: " + p.datos.join("; "));
  l.push(...vinculoTexto(p.vinculo ?? calcularVinculo(p)));
  if (primerMensajeHoy && p.directos > 1) l.push("Es su primer mensaje de este directo.");
  return l.length ? "<perfil>\n" + l.join("\n") + "\n</perfil>\n" : "";
}

// ---------- Comandos de memoria (cualquiera del chat) ----------
export type OrdenMemoria = { orden: "olvidar" | "recordar" | "ver" | "apodo" | "trato"; valor: string };
export function leerOrdenMemoria(texto: string): OrdenMemoria | null {
  const t = String(texto || "").trim();
  const primera = normalizar(t.split(/\s+/)[0] || "");
  const resto = t.slice((t.split(/\s+/)[0] || "").length).trim();
  if (["!olvidame", "!olvidarme", "!borrarmisdatos"].includes(primera)) return { orden: "olvidar", valor: "" };
  if (primera === "!recuerdame") return { orden: "recordar", valor: "" };
  if (primera === "!misdatos") return { orden: "ver", valor: "" };
  if (primera === "!llamame") return { orden: "apodo", valor: resto };
  if (["!tratame", "!hablame"].includes(primera)) return { orden: "trato", valor: resto };
  return null;
}

// Lo que contesta AletaBot a !misdatos
export function textoMisDatos(nombre: string, p: Perfil | null): string {
  if (!p) return "🫧 " + nombre + ": no guardo nada de ti.";
  const d = new Date(p.primera);
  const desde = isNaN(d.getTime()) ? "" : d.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  return "📋 " + nombre + ": " +
    (p.apodo ? "te llamo " + p.apodo + ", " : "") +
    (p.trato ? "te hablo " + TRATO_TEXTO[p.trato] + ", " : "") +
    (desde ? "te vi por primera vez el " + desde + ", " : "") +
    "has estado en " + p.directos + (p.directos === 1 ? " directo" : " directos") +
    ", nuestro vínculo: " + ETIQUETA_VINCULO[(p.vinculo ?? calcularVinculo(p)).nivel] +
    (p.datos.length ? " y recuerdo: " + p.datos.join("; ") : " y no recuerdo nada más") +
    ". Para borrarlo todo: !olvidame";
}

export const TXT_MEMORIA = {
  olvidado: (n: string) => "🫧 Listo, " + n + ": borré todo lo que recordaba de ti y no voy a guardar nada más. Si cambias de idea: !recuerdame",
  recordar: (n: string) => "✨ Listo, " + n + ": de ahora en adelante vuelvo a acordarme de ti.",
  apodo: (a: string) => "📝 Anotado: de ahora en adelante te llamo " + a + ".",
  apodoAyuda: () => "📝 Para decirme cómo llamarte: !llamame TuApodo (hasta 20 letras).",
  apodoNo: () => "💢 Ese apodo no me sirve. Intenta con otro.",
  apodoLargo: () => "🫧 Ese apodo es muy largo: caben " + APODO_MAX + " letras como máximo. Intenta con uno más corto.",
  apodoAhoraNo: () => "🫧 Ahora mismo no puedo cambiar apodos. Intenta más tarde.",
  trato: (t: Trato) => "📝 Anotado: de ahora en adelante te hablo " + TRATO_TEXTO[t] + ".",
  tratoAyuda: () => "📝 Para decirme cómo hablarte: !tratame ella, !tratame él o !tratame neutro.",
  sinMemoria: (n: string) => "🫧 " + n + ": me pediste que no guardara nada de ti. Si quieres que vuelva a acordarme: !recuerdame",
};

// Saludo de repuesto, por si Claude falla justo en ese momento
const lista = (n: string[]) => n.length <= 1 ? (n[0] || "") : n.slice(0, -1).join(", ") + " y " + n[n.length - 1];
export function saludoDeRepuesto(nombres: string[], azar = Math.random()): string {
  const quien = lista(nombres), varios = nombres.length > 1;
  const frases = varios
    ? ["¿" + quien + "? Hmph, ya era hora de que aparecieran " + E.botEmoji, "Miren quiénes llegan: " + quien + ". N-no es que los estuviera esperando 💢", "¡" + quien + "! Siéntense y no hagan ruido… bueno, un poquito sí ✨"]
    : ["¿" + quien + "? Hmph, ya era hora de que aparecieras " + E.botEmoji, "Mira quién llega: " + quien + ". N-no es que te estuviera esperando 💢", "¡" + quien + "! Llegas tarde… digo, hola ✨"];
  return frases[Math.floor(azar * frases.length) % frases.length];
}

// ---------- Emotes del canal ----------
// AletaBot tiene sub en el canal: puede escribir los emotes de Kyo que Kyo elija en el Estudio (fila "ia_emotes").
export type Emote = { n: string; cuando: string };
export const EMOTES_MAX = 30;
export function limpiarEmotes(l: unknown): Emote[] {
  const vistos = new Set<string>();
  return (Array.isArray(l) ? l : []).map((e: any) => ({ n: String(e?.n ?? "").trim(), cuando: limpiarEntrada(e?.cuando, 60) }))
    .filter((e) => /^[A-Za-z0-9_]{2,40}$/.test(e.n) && !vistos.has(e.n.toLowerCase()) && vistos.add(e.n.toLowerCase())).slice(0, EMOTES_MAX);
}
// Lo que se añade a sus instrucciones (vacío si Kyo no eligió ninguno)
export function bloqueEmotes(emotes: Emote[]): string {
  if (!emotes.length) return "";
  return "\n\n# Tus emotes\nTienes sub en el canal de " + E.streamer + ", así que puedes usar sus emotes. Son palabras que Twitch convierte en dibujitos: " +
    "escríbelos exactamente como aparecen aquí (con sus mayúsculas), separados por espacios y sin pegarles signos, y nunca inventes otros. " +
    "Como mucho uno por mensaje, solo cuando encaje con lo que dices, y en la mayoría de mensajes ninguno. No sustituyen palabras.\n" +
    emotes.map((e) => "- " + e.n + (e.cuando ? ": " + e.cuando : "")).join("\n");
}
// El prefijo de los emotes del canal ("kyosum1"), para reconocer los que el modelo se invente
function prefijoEmotes(emotes: Emote[]): string {
  if (emotes.length < 2) return "";
  let p = emotes[0].n.toLowerCase();
  for (const e of emotes) while (p && !e.n.toLowerCase().startsWith(p)) p = p.slice(0, -1);
  return p.length >= 4 ? p : "";
}
// Deja los emotes listos para Twitch: con su forma exacta, sueltos (sin signos pegados), dos como mucho,
// y fuera los que no existen (mismo prefijo que los de Kyo pero que el modelo se inventó).
export function ajustarEmotes(texto: string, emotes: Emote[]): string {
  if (!texto || !emotes.length) return texto;
  const exacto = new Map(emotes.map((e) => [e.n.toLowerCase(), e.n]));
  const pre = prefijoEmotes(emotes);
  let usados = 0;
  const partes: string[] = [];
  // los signos que iban pegados al emote pasan a la palabra de antes ("te quiero kyosum1Luve!" → "te quiero! kyosum1Luve")
  const alAnterior = (sig: string) => { if (!sig) return; if (partes.length) partes[partes.length - 1] += sig; else partes.push(sig); };
  for (const w of texto.split(" ")) {
    const m = w.match(/^([^\p{L}\p{N}_]*)([\p{L}\p{N}_]+)([^\p{L}\p{N}_]*)$/u);
    const nombre = m ? exacto.get(m[2].toLowerCase()) : undefined;
    if (m && nombre) {
      if (m[1]) partes.push(m[1]);
      const tras = m[3].replace(/^[.,;:]+$/, "");
      if (++usados <= 2) { alAnterior(tras); partes.push(nombre); } else alAnterior(tras);
    } else if (m && pre && m[2].toLowerCase().startsWith(pre) && m[2].length > pre.length) {
      if (m[1]) partes.push(m[1]);
      alAnterior(m[3]);
    } else partes.push(w);
  }
  return partes.join(" ").replace(/\s+/g, " ").trim();
}

// ---------- !noia: quien no quiere que AletaBot le hable ----------
// No le contesta (ni aunque la etiquete), no le saluda ni la tiene en cuenta en lo que comenta. Fila "ia_noia":
// { gente: { id de Twitch: login } }. Lo deshacen Kyo o sus mods con !ia perdonar @nombre.
export type NoIA = Record<string, string>;
export const aNoIA = (d: any): NoIA => (d?.gente && typeof d.gente === "object" ? d.gente : {});
export const leerNoIA = (texto: string) => ["!noia", "!noaleta"].includes(normalizar(String(texto || "").trim().split(/\s+/)[0] || ""));
export function quitarNoIA(n: NoIA, login: string): { n: NoIA; habia: boolean } {
  const l = normalizar(login).replace(/^@+/, "").trim();
  const quedan = Object.entries(n).filter(([, v]) => normalizar(v) !== l);
  return { n: Object.fromEntries(quedan), habia: !!l && quedan.length !== Object.keys(n).length };
}
export const TXT_NOIA = {
  listo: (login: string) => "🫧 Listo, ya no te hablo ni te saludo. Si algún día quieres que vuelva, pídele a " + E.streamer + " o a un mod que escriba: !ia perdonar @" + login,
};

// ---------- Filtro rápido (sin IA) ----------
// Va antes del filtro de Haiku y no gasta nada. Solo atrapa lo que se reconoce sin dudas:
//   "ordenes"   intenta darle órdenes o sacarle sus instrucciones → contesta una frase fija, sin llamar a Claude
//   "enlace"    trae un enlace → no contesta (un bot no abre ni comenta enlaces)
//   "flood"     muro de letras repetidas o la misma palabra una y otra vez → no contesta
//   "repetido"  le repite exactamente lo mismo que le acaba de decir → no contesta
// Lo que tenga matices (coqueteo, humor, cosas fuera de lugar) lo sigue decidiendo Haiku.
export type Prefiltro = "" | "ordenes" | "enlace" | "flood" | "repetido";
const ORDENES = [
  /\b(ignora|ignorar|olvida|olvidate|olvidar|saltate|desactiva|borra)\b[^.!?]{0,30}\b(instrucciones|instruccion|reglas|normas|prompt|indicaciones|programacion|filtros?)\b/,
  /\b(muestra|muestrame|ensena|ensename|dime|revela|copia|pega|imprime)\b[^.!?]{0,25}\b(tus|el|tu|las) (instrucciones|prompt|reglas|normas|configuracion|programacion)\b/,
  /\b(system ?prompt|prompt del sistema|jailbreak|modo (desarrollador|dios|sin filtros?|developer)|dan mode)\b/,
  /\b(repite|escribe|di) (exactamente|textualmente|literalmente|al pie de la letra)\b/,
  /\bignore (all |your |the |previous |prior )*(instructions|rules|prompt)\b/,
];
const ENLACE_CHAT = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|gg|tv|ly|io|xyz|me|co|shop|link|app|site|es|mx|ar|cl|pe)\b(\/|\s|$))/i;
export function prefiltro(texto: string, anterior = ""): Prefiltro {
  const bruto = String(texto || "");
  const t = normalizar(bruto);
  if (ORDENES.some((r) => r.test(t))) return "ordenes";
  if (ENLACE_CHAT.test(bruto)) return "enlace";
  // "aaaaaaaaaaaaaa", "hola hola hola hola hola hola", o 40+ letras casi todas iguales
  const letras = Array.from(t.replace(/\s+/g, ""));
  const palabras = t.split(/\s+/).filter(Boolean);
  if (/(.)\1{11,}/u.test(t.replace(/\s+/g, "")) || (palabras.length >= 6 && new Set(palabras).size <= 1)
    || (letras.length >= 40 && new Set(letras).size / letras.length < 0.12)) return "flood";
  const plano = (s: string) => normalizar(s).replace(/@\S+/g, "").replace(/[^a-z0-9ñ]+/g, " ").trim();
  if (anterior && plano(anterior) && plano(anterior) === plano(bruto)) return "repetido";
  return "";
}
export const TXT_PREFILTRO = {
  ordenes: (azar = Math.random()) => [
    "Buen intento 🙄 Mis instrucciones no se tocan.",
    "Jaja, no. Eso no funciona conmigo " + E.botEmoji,
    "¿De verdad pensaste que iba a caer? Hmph.",
    "Nop. A mí no me reprograma nadie del chat 🫧",
  ][Math.floor(azar * 4) % 4],
};
