// KyoWidgets · AletaBot IA · fase 1: menciones y conversación
// Lo usa twitch-bot-events (para contestar en el chat) y aleta-ia (el panel 🧠 IA del Estudio).
//
// Camino de un mensaje, de lo más barato a lo más caro:
//   1. Código: ¿la IA está activa? ¿la nombran, le responden o ya estaban conversando?
//   2. Código: espera por persona, tope del directo y tope de gasto del mes (función SQL kyo_ia_permiso).
//   3. Haiku: filtro previo (¿hay que contestar?, ¿es problemático?).
//   4. Sonnet: la respuesta, con la personalidad en caché + los últimos mensajes + el hilo con esa persona.
//   5. Código: se limpia la respuesta y se apuntan los tokens gastados.
//
// Vida (vida.ts): AletaBot recuerda lo que cuenta de sí misma, lleva un diario de cada directo, tiene un ánimo
// distinto cada día, sabe a qué se juega y qué hora es, y de vez en cuando comenta algo por su cuenta.
// Fase 3 (juegos.ts): si hay una trivia o una adivinanza en marcha, antes de nada se mira si el mensaje acierta.
// Fase 2 (memoria.ts): si se conoce a quien habla, sus notas van como contexto (<perfil>) y el filtro
// puede proponer un dato nuevo que recordar.
//
// Tablas y funciones SQL: sql/09_ia.sql y sql/10_viewers.sql. Lo compartido (ajustes, directo, gasto) está en estado.ts.

import {
  aplicarOrden, chistesQueDescansan, detectar, esperaPara, HILO_SIGUE, hiloNuevo, hiloSigue, hiloVivo, leerOrden, limpiarEntrada, limpiarSalida,
  ajustarEmotes, leerPerdon, perdonar, perfilTexto, prefiltro, quitarNoIA, rolDe, silenciado, sinTexto, sumarMolestia, TEMAS_FICHA, tocaPreguntarTrato, trozosSecretos, TXT_LIMITE, TXT_PREFILTRO, vaParaOtro, yaDicho,
  type Disparo, type Emote, type Hilo, type Marca, type Perfil,
} from "./texto.ts";
import { instrucciones, mensajeFiltro, mensajesChat, type Linea, type Quien, type Veredicto } from "./prompt.ts";
import { conversar, filtrar, hayClave } from "./claude.ts";
import {
  apuntar, cicatriz, directoActual, eventoDirecto as avisoDirecto, gastoMes, guardarAjustes, guardarMolestos, guardarNoIA, leerEstado, leerMolestos, marcarHilo, type Contexto,
} from "./estado.ts";
import { apuntarAvisoForma, contextoVivo, escribirDiarioDe, quizaIniciativa, recordarDeSi } from "./vida.ts";
import { bloqueDirecto, memoriaPropia } from "./vida-texto.ts";
import { guardarRecuerdo, leerPerfil, type Presencia } from "./memoria.ts";
import { atenderJuego } from "./juegos.ts";
import { juegoActivo } from "./juegos-texto.ts";
import { ESPACIO as E } from "../espacio.ts";

export { guardarAjustes, guardarPersonalidad, type Contexto } from "./estado.ts";
export { cambiarVida, leerVida } from "./vida.ts";
export { borrarViewer, comandoMemoria, listarViewers, presenciaIA, probarSaludo, type Presencia } from "./memoria.ts";
export { comandoBola } from "./bola8.ts";
export { aprobarBanco, borrarBanco, comandoJuego, generarBanco, guardarPregunta, reiniciarPuntos, resumenJuegos } from "./juegos.ts";

// ---------- Contexto del chat ----------
// Los últimos mensajes guardados en kyo_chat (sin el que se está contestando, que puede haberse guardado ya)
async function chatReciente(db: any, login: string, texto: string, cuantos = 20, fuera: string[] = []): Promise<Linea[]> {
  const { data } = await db.from("kyo_chat").select("usuario, texto").order("id", { ascending: false }).limit(cuantos + 3);
  // quien pidió !noia no aparece en lo que ve: AletaBot no le presta atención
  const l: Linea[] = (data || []).reverse().filter((x: any) => !fuera.includes(String(x.usuario || "").toLowerCase()));
  const i = l.map((x) => x.usuario === login && x.texto === texto.slice(0, 500)).lastIndexOf(true);
  if (i >= l.length - 3 && i >= 0) l.splice(i, 1);
  return l.slice(-cuantos).map((x) => ({ usuario: x.usuario, texto: limpiarEntrada(x.texto, 200) })).filter((x) => x.texto);
}

// Los últimos mensajes de la propia AletaBot (para no sacar sus chistes de siempre en cada respuesta)
async function propiosRecientes(db: any, nombres: string[], cuantos = 10): Promise<string[]> {
  const { data } = await db.from("kyo_chat").select("texto").in("usuario", nombres).order("id", { ascending: false }).limit(cuantos);
  return (data || []).map((x: any) => String(x.texto || ""));
}

async function leerHilo(db: any, userId: string): Promise<Hilo> {
  const { data } = await db.from("kyo_ia_hilo").select("turnos, seguidos, actualizado").eq("user_id", userId).maybeSingle();
  if (!data) return null;
  return { turnos: Array.isArray(data.turnos) ? data.turnos : [], seguidos: Number(data.seguidos) || 0, actualizado: data.actualizado };
}

// ---------- Filtro + respuesta ----------
type Paso = "nada" | "ultimatum" | "corte";
type Marcado = { paso: Paso; motivo: Marca };
type Pensado = { veredicto: Veredicto | null; respuesta: string; sobreMi: string; coste: number; error?: string; paso?: Paso };
async function pensar(db: any, o: {
  directo: string; chat: Linea[]; hilo: Hilo; q: Quien; texto: string; disparo: Disparo; personalidad: string; emotes?: Emote[];
  perfil?: string; memoria?: string; directoTxt?: string; tarea?: string; repetido?: string[];
  // el filtro marcó el mensaje (hostil con ella o fuera de lugar): ¿toca avisar o dejar de contestarle?
  alFastidiar?: (marca: Marca) => Promise<Marcado>;
}): Promise<Pensado> {
  const turnos = hiloVivo(o.hilo) ? o.hilo!.turnos : [];
  const f = await filtrar(mensajeFiltro(o.chat, o.q, o.texto, o.disparo, o.perfil, turnos.findLast((t) => t.r === "a")?.t || ""));
  await apuntar(db, o.directo, "filtro", f);
  if (!f.ok) return { veredicto: null, respuesta: "", sobreMi: "", coste: 0, error: f.error };
  const marca: Marca | null = f.valor?.motivo === "toxico" ? "fuera" : f.valor?.hostil ? "hostil" : null;
  const { paso, motivo }: Marcado = marca && o.alFastidiar ? await o.alFastidiar(marca) : { paso: "nada", motivo: "hostil" };
  if (paso === "corte") return { veredicto: f.valor, respuesta: TXT_LIMITE.corte(), sobreMi: "", coste: f.coste, paso };
  // un mensaje tóxico no se le enseña al modelo: si tocaba avisar, sale con una frase fija
  const fija = motivo === "fuera" ? TXT_LIMITE.avisoModera() : TXT_LIMITE.ultimatum();
  if (!f.valor?.responder) return { veredicto: f.valor, respuesta: paso === "ultimatum" ? fija : "", sobreMi: "", coste: f.coste, paso };

  const sistema = instrucciones(o.personalidad, o.emotes);
  const r = await conversar(sistema, o.memoria || "", mensajesChat(o.chat, turnos, o.q, o.texto, o.perfil, o.directoTxt, o.repetido, paso === "ultimatum" ? motivo : ""));
  await apuntar(db, o.directo, o.tarea || "chat", r);
  await apuntarAvisoForma(db);
  if (!r.ok) return { veredicto: f.valor, respuesta: "", sobreMi: "", coste: f.coste, error: r.error, paso };
  const respuesta = ajustarEmotes(limpiarSalida(r.valor.mensaje, trozosSecretos(sistema), 380), o.emotes || []);
  return { veredicto: f.valor, respuesta, sobreMi: respuesta ? r.valor.sobreMi : "", coste: f.coste + r.coste, paso };
}

// ---------- Mensajes del chat ----------
// Lo llama twitch-bot-events con cada mensaje que no era un comando. "presencia" es lo que
// presenciaIA averiguó de quien escribe al contar su visita (si la contó con este mismo mensaje).
export async function atenderIA(db: any, ev: any, ctx: Contexto, presencia?: Promise<Presencia>): Promise<void> {
  const t0 = Date.now();
  const bruto = String(ev?.message?.text || "").trim();
  if (!bruto || bruto.startsWith("!")) return;
  // chat compartido con otro canal: solo se contesta a los mensajes escritos en el canal de Kyo
  if (ev.source_broadcaster_user_id && ev.source_broadcaster_user_id !== ev.broadcaster_user_id) return;
  const userId = String(ev.chatter_user_id || ""), login = String(ev.chatter_user_login || "").toLowerCase();
  if (!userId) return;

  const est = await leerEstado(db);
  const aj = est.ajustes;
  if (aj.estado !== "activa" || !hayClave() || aj.ignorar.includes(login)) return;

  // Juegos: ¿este mensaje acierta la pregunta en marcha? (y, de paso, hace de despertador si un tiempo se pasó)
  if (aj.juegos && juegoActivo(est.juego) && await atenderJuego(db, ev, ctx, est, t0)) return;

  // Un mensaje normal (ni la nombra ni estaba hablando con ella) termina aquí, sin consultar nada más
  let disparo = detectar(ev, ctx.idBot, aj.nombres);
  const reciente = est.hilos[userId];
  if (!disparo && !(reciente && Date.now() - reciente < HILO_SIGUE * 1000)) {
    // …salvo que toque un comentario por iniciativa propia (como mucho, uno cada varios minutos)
    await quizaIniciativa(db, ctx, est).catch(() => {});
    return;
  }
  // Sin nombrarla, solo puede ser continuación de lo que hablaban; y si el mensaje va para Kyo o para otra persona, no se mete
  if (!disparo && vaParaOtro(ev, ctx.idBot)) return;
  // Pidió !noia: no le contesta, ni aunque la etiquete (Kyo o un mod lo deshacen con !ia perdonar @nombre)
  if (est.noia[userId]) return;
  // Puros emotes, risas o emojis (aunque contesten a un mensaje suyo): no hay nada que responder
  if (disparo !== "mencion" && sinTexto(ev)) return;
  const hilo = await leerHilo(db, userId);
  if (!disparo) { if (!hiloSigue(hilo)) return; disparo = "hilo"; }

  const badges: string[] = (ev.badges || []).map((b: any) => b.set_id);
  const rol = rolDe(badges);
  const directo = await directoActual(db, est.directo, ctx);
  const protegido = rol === "streamer" || rol === "mod";
  if (aj.soloEnDirecto && !directo.enVivo && !protegido) return;
  // a quien ya le dio el ultimátum y siguió fastidiando no le contesta más en este directo
  if (!protegido && silenciado(est.molestos, directo.id, userId)) return;
  if (await gastoMes(db) >= aj.topeMes) return;
  // Filtro rápido (sin IA): enlaces, flood y lo que le acaba de repetir no se contestan
  const pre = prefiltro(bruto, hiloVivo(hilo) ? hilo!.turnos.filter((t) => t.r === "u").at(-1)?.t || "" : "");
  if (pre && pre !== "ordenes") return;

  const { data: permiso, error } = await db.rpc("kyo_ia_permiso", {
    p_user: userId, p_directo: directo.id, p_espera: esperaPara(aj, hilo, rol === "streamer"),
    p_tope: aj.topeDirecto, p_tope_persona: aj.topePersona,
  });
  if (error) { await apuntar(db, directo.id, "permiso", { ok: false, error: "api", detalle: "Falta ejecutar 09_ia.sql: " + error.message }); return; }
  if (permiso === "tope") { await ctx.decir("💤 Hmph… por hoy ya hablé bastante. Mañana más (si se me antoja) " + E.botEmoji); return; }
  if (permiso === "tope_persona") { await ctx.decir("💤 Contigo ya hablé de sobra por hoy. Deja algo para los demás, ¿sí? Mañana seguimos " + E.botEmoji, ev.message_id); return; }
  if (permiso !== "ok") return;
  // Quiso darle órdenes o sacarle sus instrucciones: frase fija, sin llamar a Claude (queda a la vista de Kyo)
  if (pre === "ordenes") {
    await ctx.decir(TXT_PREFILTRO.ordenes(), ev.message_id);
    await db.from("kyo_ia_aviso").insert({ usuario: login, texto: bruto.slice(0, 500), motivo: "ordenes", grave: false });
    return;
  }

  // Memoria: las notas sobre quien habla (solo las suyas) van como contexto
  let perfil: Perfil | null = null, nuevo = false;
  if (aj.memoria) {
    const pres = presencia ? await presencia.catch(() => null) : null;
    if (pres) { perfil = pres.perfil; nuevo = pres.nuevo; }
    else perfil = await leerPerfil(db, userId).catch(() => null);
  }

  // Su vida: lo que recuerda de sí misma, el ánimo de hoy y dónde está ahora (juego, título, hora)
  const vivo = await contextoVivo(db, est, ctx, directo);

  const q: Quien = { nombre: ev.chatter_user_name || login, rol };
  const texto = limpiarEntrada(bruto);
  const [chat, suyos] = await Promise.all([chatReciente(db, login, bruto, 20, Object.values(est.noia).map((l) => String(l).toLowerCase())), propiosRecientes(db, aj.nombres).catch(() => [] as string[])]);
  // ¿Se está repitiendo? Lo que recuerda (de esta persona y de sí misma) y ya nombró varias veces en sus últimos mensajes
  const esSuyo = (l: Linea) => aj.nombres.includes(l.usuario.toLowerCase());
  const propios = [...chat.filter(esSuyo).map((l) => l.texto), ...(hiloVivo(hilo) ? hilo!.turnos.filter((t) => t.r === "a").map((t) => t.t) : [])];
  // y sus chistes de siempre (los calamares): si ya salieron hace poco y nadie más los ha sacado, que descansen
  const otros = [texto, ...chat.filter((l) => !esSuyo(l)).slice(-6).map((l) => l.texto)];
  const repetido = [...new Set([...yaDicho([...(perfil?.datos || []), ...est.vida.canon, TEMAS_FICHA], propios), ...chistesQueDescansan([...suyos, ...propios], otros)])];
  const p = await pensar(db, {
    directo: directo.id, chat, hilo, q, texto, disparo, repetido,
    personalidad: est.personalidad, emotes: est.emotes, perfil: perfilTexto(perfil, nuevo), memoria: vivo.memoria, directoTxt: vivo.directo,
    alFastidiar: protegido ? undefined : async (marca) => {
      const r = sumarMolestia(await leerMolestos(db), directo.id, userId, login, marca);
      await guardarMolestos(db, r.m);
      if (r.paso !== "nada") await cicatriz(db, userId, directo.id);
      // queda a la vista de Kyo en el Estudio
      const motivo = r.paso === "corte" ? "silenciado" : r.motivo === "fuera" ? "aviso" : "ultimatum";
      if (r.paso !== "nada") await db.from("kyo_ia_aviso").insert({ usuario: login, texto: bruto.slice(0, 500), motivo, grave: false });
      return { paso: r.paso, motivo: r.motivo };
    },
  });
  if (aj.memoria && p.veredicto?.responder) await guardarRecuerdo(db, ev, p.veredicto).catch(() => {});

  if (p.veredicto && (p.veredicto.motivo === "toxico" || p.veredicto.avisar_mods) && (p.paso || "nada") === "nada") {
    await db.from("kyo_ia_aviso").insert({ usuario: login, texto: bruto.slice(0, 500), motivo: p.veredicto.motivo, grave: p.veredicto.avisar_mods });
  }
  if (!p.respuesta) return;
  if (!await ctx.decir(p.respuesta, ev.message_id)) return;

  await Promise.allSettled([
    db.rpc("kyo_ia_contar", { p_directo: directo.id, p_user: userId }),
    db.from("kyo_ia_hilo").upsert({ user_id: userId, nombre: q.nombre.slice(0, 40), ...hiloNuevo(hilo, texto, p.respuesta) }),
    marcarHilo(db, userId),
    recordarDeSi(db, p.sobreMi), // si contó algo nuevo de sí misma, lo recordará en los próximos directos
    // a la gente nueva se le pregunta una sola vez cómo prefiere que le hable ("" = ya se le preguntó)
    aj.memoria && tocaPreguntarTrato(perfil) && !p.veredicto?.trato ? db.from("kyo_viewer").update({ trato: "" }).eq("user_id", userId).is("trato", null) : null,
  ]);
}

// ---------- Avisos de Twitch: empieza o termina el directo ----------
// Además de apuntar el estado del directo, al terminar uno AletaBot escribe su diario (también al empezar
// el siguiente, por si el aviso de fin no llegó).
// Si el directo se cortó y vuelve antes de una hora, sigue siendo el mismo: no hay diario nuevo hasta que acabe de verdad.
export async function eventoDirecto(db: any, tipo: string, ev: any) {
  const antes = await leerEstado(db, true);
  const ahora = await avisoDirecto(db, tipo, ev);
  const anterior = antes.directo;
  if (anterior?.id && (tipo === "stream.offline" || (tipo === "stream.online" && ahora?.id !== anterior.id))) {
    await escribirDiarioDe(db, anterior.id, antes.ajustes, anterior.reanudado || "").catch(() => {});
  }
}

// ---------- Comandos !ia (Kyo y sus mods) ----------
const usd = (n: number) => n.toFixed(2).replace(".", ",");
const NOMBRE_ESTADO = { activa: "activa ✅", pausada: "en pausa ⏸️", apagada: "apagada 🔌" };

// Devuelve true si el mensaje era un comando !ia y ya está atendido.
export async function comandoIA(db: any, texto: string, badges: string[], ctx: Contexto): Promise<boolean> {
  const orden = leerOrden(texto);
  const rol = rolDe(badges);
  if (!orden || (rol !== "streamer" && rol !== "mod")) return false;

  // !ia perdonar nombre: AletaBot vuelve a contestarle a quien había dejado en silencio
  const perdon = leerPerdon(texto);
  if (perdon !== null) {
    if (!perdon) { await ctx.decir(TXT_LIMITE.perdonAyuda()); return true; }
    const r = perdonar(await leerMolestos(db), perdon);
    if (r.habia) await guardarMolestos(db, r.m);
    // también vale para quien había pedido !noia
    const n = quitarNoIA((await leerEstado(db, true)).noia, perdon);
    if (n.habia) await guardarNoIA(db, n.n);
    await ctx.decir(r.habia || n.habia ? TXT_LIMITE.perdonado(perdon) : TXT_LIMITE.perdonNadie(perdon));
    return true;
  }

  const est = await leerEstado(db, true);
  if (orden === "estado") {
    const directo = await directoActual(db, est.directo, ctx);
    const [{ data: d }, gasto] = await Promise.all([
      db.from("kyo_directo").select("respuestas").eq("id", directo.id).maybeSingle(),
      gastoMes(db, true),
    ]);
    await ctx.decir(
      "🧠 IA " + NOMBRE_ESTADO[est.ajustes.estado] + (hayClave() ? "" : " (falta la clave de Claude en Supabase)") +
      " · " + (Number(d?.respuestas) || 0) + (est.ajustes.topeDirecto ? "/" + est.ajustes.topeDirecto : "") + " respuestas " + (directo.enVivo ? "en este directo" : "hoy fuera de directo") +
      " (máx. " + est.ajustes.topePersona + " por persona)" +
      " · gasto del mes ≈ " + usd(gasto) + " de " + usd(est.ajustes.topeMes) + " USD",
    );
    return true;
  }
  const r = aplicarOrden(orden, est.ajustes.estado, rol === "streamer");
  if (r.estado !== est.ajustes.estado) await guardarAjustes(db, { ...est.ajustes, estado: r.estado });
  if (r.aviso) await ctx.decir(r.aviso);
  return true;
}

// ---------- Para el Estudio (función aleta-ia) ----------
// Prueba un mensaje como si lo escribiera alguien del chat, SIN escribir nada en Twitch. Gasta tokens de verdad.
export async function probarIA(db: any, o: { texto: unknown; nombre?: unknown; personalidad?: unknown }) {
  if (!hayClave()) return { ok: false, error: "sin_clave" };
  const est = await leerEstado(db, true);
  if (await gastoMes(db, true) >= est.ajustes.topeMes) return { ok: false, error: "tope_mes" };
  const texto = limpiarEntrada(o.texto);
  if (!texto) return { ok: false, error: "vacio" };
  const personalidad = typeof o.personalidad === "string" ? o.personalidad.slice(0, 4000) : est.personalidad;
  // con su memoria de verdad (sin cambiarla: lo que diga de sí misma en una prueba no se guarda)
  const p = await pensar(db, {
    directo: "pruebas", chat: [], hilo: null, q: { nombre: String(o.nombre || "viewer_de_prueba"), rol: "viewer" },
    texto, disparo: "mencion", personalidad, emotes: est.emotes, tarea: "prueba",
    memoria: memoriaPropia(est.vida, est.ajustes.zona),
    directoTxt: bloqueDirecto({ enVivo: !!est.directo?.enVivo, inicio: est.directo?.inicio, canal: est.directo?.enVivo ? est.vida.canal : null, zona: est.ajustes.zona }),
  });
  if (p.error) return { ok: false, error: p.error };
  return { ok: true, filtro: p.veredicto, respuesta: p.respuesta, coste: p.coste };
}

export async function resumenIA(db: any) {
  const [est, res, avisos, err] = await Promise.all([
    leerEstado(db, true),
    db.rpc("kyo_ia_resumen"),
    db.from("kyo_ia_aviso").select("ts, usuario, texto, motivo, grave").order("id", { ascending: false }).limit(20),
    db.from("kyo_ajustes").select("datos").eq("id", "ia_error").maybeSingle(),
  ]);
  return {
    ajustes: est.ajustes, personalidad: est.personalidad, directo: est.directo,
    clave: hayClave(), sql: !res.error,
    resumen: res.data || { mes: 0, directos: [] },
    avisos: avisos.data || [],
    error: err.data?.datos || null,
  };
}
