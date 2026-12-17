// KyoWidgets · AletaBot · !bola8 (las reglas y los textos están en bola8-texto.ts)
// Lo llama twitch-bot-events con cada mensaje, antes que los comandos del Estudio.
//
// Coste: una llamada corta a Haiku por pregunta (≈ 0,0003 USD), con espera de 30 s por persona.
// Base de datos: lee la lista de respuestas y lo que ya contestó en este directo, y guarda la pregunta nueva.

import {
  ajustarComentario, BOLA_COMENTARIO, BOLA_ESPECIAL, BOLA_ESPERA, aBolaHoy, clavePregunta, elegirBola, instruccionesBola, leerBola, limpiarBola, mensajeBola,
  recordarBola, TXT_BOLA, type RespuestaBola,
} from "./bola8-texto.ts";
import { limpiarSalida, rolDe, silenciado, sumarMolestia, trozosSecretos, TXT_LIMITE } from "./texto.ts";
import { comentarBola, hayClave } from "./claude.ts";
import { apuntar, cicatriz, directoActual, gastoMes, guardarMolestos, leerEstado, leerMolestos, type Contexto } from "./estado.ts";

export async function leerListaBola(db: any): Promise<RespuestaBola[]> {
  const { data } = await db.from("kyo_ajustes").select("datos").eq("id", "bola8").maybeSingle();
  return limpiarBola(data?.datos?.respuestas);
}

// Devuelve true si el mensaje era !bola8 (y ya está atendido).
export async function comandoBola(db: any, ev: any, texto: string, ctx: Contexto, azar = Math.random): Promise<boolean> {
  const pregunta = leerBola(texto);
  if (pregunta === null) return false;
  const userId = String(ev?.chatter_user_id || ""), login = String(ev?.chatter_user_login || "").toLowerCase();
  if (!userId) return true;
  const badges: string[] = (ev.badges || []).map((b: any) => b.set_id);
  const rol = rolDe(badges);
  const protegido = rol === "streamer" || rol === "mod";

  const est = await leerEstado(db);
  if (est.ajustes.ignorar.includes(login)) return true;
  // una pregunta cada 30 s por persona (Kyo, sin espera)
  if (rol !== "streamer") {
    const { data: turno, error } = await db.rpc("kyo_juego_turno", { p_clave: "bola8:" + userId, p_seg: BOLA_ESPERA });
    if (!error && turno === false) return true;
  }
  const responder = (m: string) => ctx.decir(m, ev.message_id);
  if (!pregunta) { await responder(TXT_BOLA.ayuda()); return true; }

  const directo = await directoActual(db, est.directo, ctx);
  // a quien AletaBot dejó en silencio por el resto del directo, tampoco le contesta la bola
  if (!protegido && silenciado(est.molestos, directo.id, userId)) return true;

  // La misma pregunta en el mismo directo: la bola ya habló
  const clave = clavePregunta(pregunta);
  const { data: fila } = await db.from("kyo_ajustes").select("datos").eq("id", "bola8_hoy").maybeSingle();
  const hoy = aBolaHoy(fila?.datos);
  const ya = hoy.directo === directo.id ? hoy.preguntas[clave] : undefined;
  if (ya) { await responder(TXT_BOLA.yaHablo(ya.t)); return true; }

  // Una sorpresa muy de vez en cuando (no cuenta como respuesta: si vuelve a preguntar, la bola contesta)
  if (azar() < BOLA_ESPECIAL) { await responder(TXT_BOLA.sorpresa(azar())); return true; }

  const r = elegirBola(await leerListaBola(db), azar(), azar());
  let comentario = "";
  const aj = est.ajustes;
  if (aj.estado === "activa" && hayClave() && await gastoMes(db) < aj.topeMes) {
    const sistema = instruccionesBola(est.personalidad);
    const c = await comentarBola(sistema, mensajeBola(pregunta, r.t));
    await apuntar(db, directo.id, "bola8", c);
    if (c.ok && c.valor.tipo === "delicada") { await responder(TXT_BOLA.delicada()); return true; }
    if (c.ok && c.valor.tipo === "fuera") {
      // fuera de lugar: no se contesta y cuenta como marca, igual que en el chat
      let paso: "nada" | "ultimatum" | "corte" = "nada", motivo: "fuera" | "hostil" = "fuera";
      if (!protegido) {
        const m = sumarMolestia(await leerMolestos(db), directo.id, userId, login, "fuera");
        await guardarMolestos(db, m.m);
        paso = m.paso; motivo = m.motivo;
        if (paso !== "nada") await cicatriz(db, userId, directo.id);
      }
      const avisoMotivo = paso === "corte" ? "silenciado" : paso === "ultimatum" ? (motivo === "fuera" ? "aviso" : "ultimatum") : "toxico";
      await db.from("kyo_ia_aviso").insert({ usuario: login, texto: String(texto).slice(0, 500), motivo: avisoMotivo, grave: false });
      await responder(paso === "corte" ? TXT_LIMITE.corte() : paso === "ultimatum" ? (motivo === "fuera" ? TXT_LIMITE.avisoModera() : TXT_LIMITE.ultimatum()) : TXT_BOLA.fuera());
      return true;
    }
    if (c.ok) comentario = limpiarSalida(ajustarComentario(c.valor.comentario, r.t, pregunta), trozosSecretos(sistema), BOLA_COMENTARIO);
  }

  if (!await responder(TXT_BOLA.respuesta(r.t, comentario))) return true;
  await db.from("kyo_ajustes").upsert({ id: "bola8_hoy", datos: recordarBola(hoy, directo.id, clave, r), updated_at: new Date(Date.now()).toISOString() });
  return true;
}
