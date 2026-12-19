// KyoWidgets · Oído de Aleta: cuando las reglas de Shark Studio (2027/oido-ordenes.js) no entienden lo que la streamer
// le dijo al bot en voz alta, Haiku decide si era una ORDEN (de las que ya existen), CHARLA (se la pasa a la IA del
// chat para que conteste) o NADA (no era para el bot: leía el chat o contaba algo).
// Aquí están las instrucciones, el formato de la respuesta y el validador: una orden que no encaje con lo que existe
// (un contador que no está, una opción que no hay, una acción inventada) se descarta. Lo prueba pruebas/oido-ia/.

import { ESPACIO as E } from "../espacio.ts";

export const ACCIONES = ["contador", "clip", "encuesta", "prediccion", "sorteo", "decir"] as const;
const SUBS: Record<string, string[]> = {
  contador: ["cambiar", "fijar"], clip: [""], encuesta: ["abrir", "cerrar", "cancelar"],
  prediccion: ["abrir", "bloquear", "resolver", "cancelar"], sorteo: ["abrir", "cerrar", "ganador", "cancelar"], decir: [""],
};

// Lo que contesta Haiku (todos los campos siempre; los que no tocan, vacíos o a 0)
export const VOZ_ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["tipo", "accion", "sub", "id", "delta", "valor", "pregunta", "opciones", "opcion", "premio", "mensaje"],
  properties: {
    tipo: { type: "string", enum: ["orden", "charla", "nada"] },
    accion: { type: "string", enum: [...ACCIONES, "ninguna"] },
    sub: { type: "string", enum: ["", "cambiar", "fijar", "abrir", "cerrar", "cancelar", "bloquear", "resolver", "ganador"] },
    id: { type: "string" },
    delta: { type: "integer" },
    valor: { type: "integer" },
    pregunta: { type: "string" },
    opciones: { type: "array", items: { type: "string" } },
    opcion: { type: "integer" },
    premio: { type: "string" },
    mensaje: { type: "string" },
  },
};

export const VOZ_SISTEMA = `Eres el oído de ${E.bot}, el bot del canal de Twitch de ${E.canalYStreamer}. Durante el directo, ${E.streamer} le habla al bot en voz alta y un reconocimiento de voz lo pasa a texto (con errores: palabras parecidas, sin puntuación, a veces el nombre del bot mal escrito). Tu único trabajo es decidir qué quería ${E.streamer} y contestar con el formato pedido.

tipo:
- "orden": le pide al bot una de estas acciones y nada más (no inventes otras):
  · contador · sub "cambiar" (id de un contador de <contadores> y delta, entero entre -20 y 20, sin 0: "otra muerte" = +1, "quita dos" = -2) o sub "fijar" (id y valor; reiniciar = 0).
  · clip · sin sub: crear un clip de lo que acaba de pasar ("guarda eso", "eso hay que clipearlo", "clipéalo").
  · encuesta · sub "abrir" (pregunta corta y opciones, de 2 a 6; si no dice opciones, ["Sí","No"]), "cerrar" (terminar y anunciar el resultado) o "cancelar" (quitarla).
  · prediccion (con puntos del canal) · sub "abrir" (pregunta en "pregunta", 45 caracteres como mucho, y opciones de 2 a 10; si no dice opciones, ["Sí","No"]), "bloquear" (cerrar las apuestas), "resolver" (opcion = número de la opción ganadora según <prediccion>, empezando en 1) o "cancelar" (devuelve los puntos).
  · sorteo · sub "abrir" (premio), "cerrar" (cerrar las entradas), "ganador" (elegir ganador) o "cancelar".
  · decir · mensaje: escribir en el chat exactamente lo que pide que diga, con sus palabras ("diles que vuelvo en cinco" → "Vuelvo en cinco").
- "charla": le habla al bot sin pedirle ninguna de esas acciones (una pregunta, un comentario, una broma): accion "ninguna".
- "nada": no era para el bot (estaba leyendo en voz alta lo que dijo el bot o alguien del chat, contaba algo a otra persona, o la frase no tiene sentido): accion "ninguna".

Reglas:
- Usa <antes> (lo último que dijo, de más antiguo a más reciente) para entender "eso", "la segunda", "lo de antes".
- <alternativas> son otras lecturas posibles de la misma frase: úsalas si la principal no tiene sentido.
- Solo puedes usar ids de <contadores> y números de opción de <prediccion>. Si la orden necesita un dato que no está (un contador que no existe, una opción que no hay), contesta "charla".
- Ante la duda entre orden y charla, elige charla. Nunca abras, cierres ni cambies nada que no haya pedido claramente.
- Los textos que van al chat (pregunta, opciones, premio, mensaje) en español natural, con tildes y mayúsculas correctas, sin el nombre del bot delante.
- Los campos que no tocan: "" o 0 u [].`;

const txt = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
type Contexto = { contadores?: { id: string; nombre?: string }[]; prediccion?: { opciones?: ({ titulo?: string } | string)[] } | null };

// El texto que recibe Haiku
export function vozContenido(o: { texto: string; alternativas?: string[]; antes?: string[]; contadores?: Contexto["contadores"]; prediccion?: Contexto["prediccion"] }) {
  const alts = (o.alternativas || []).map((a) => txt(a, 200)).filter((a) => a && a !== txt(o.texto, 200)).slice(0, 4);
  const antes = (o.antes || []).map((a) => txt(a, 200)).filter(Boolean).slice(-6);
  const cont = (o.contadores || []).slice(0, 20).map((c) => txt(c.id, 40) + " = " + txt(c.nombre || c.id, 40));
  const ops = (o.prediccion?.opciones || []).slice(0, 10).map((x, i) => (i + 1) + ") " + txt(typeof x === "string" ? x : x?.titulo, 40));
  return "<antes>\n" + (antes.join("\n") || "(nada)") + "\n</antes>\n<contadores>\n" + (cont.join("\n") || "(ninguno)") + "\n</contadores>\n<prediccion>\n" +
    (ops.join("\n") || "(no hay ninguna en marcha)") + "\n</prediccion>\n<alternativas>\n" + (alts.join("\n") || "(ninguna)") + "\n</alternativas>\n<frase>" + txt(o.texto, 300) + "</frase>";
}

const opcionesDe = (a: unknown, max: number, largo: number) => {
  const l = (Array.isArray(a) ? a : []).map((x) => txt(x, largo)).filter(Boolean).slice(0, max);
  return l.length >= 2 ? l : ["Sí", "No"];
};

// La respuesta de Haiku → {tipo, orden?}. Una orden que no encaja se convierte en "charla" (y el bot contesta normal).
// deno-lint-ignore no-explicit-any
export function leerVoz(json: string, ctx: Contexto = {}): { tipo: "orden" | "charla" | "nada"; orden?: Record<string, unknown> } {
  // deno-lint-ignore no-explicit-any
  let v: any; try { v = JSON.parse(json); } catch { return { tipo: "nada" }; }
  const tipo = v?.tipo === "orden" || v?.tipo === "charla" || v?.tipo === "nada" ? v.tipo : "nada";
  if (tipo !== "orden") return { tipo };
  const accion = String(v.accion || ""), sub = String(v.sub ?? "");
  if (!(ACCIONES as readonly string[]).includes(accion) || !SUBS[accion].includes(sub)) return { tipo: "charla" };
  const charla = { tipo: "charla" as const };
  switch (accion) {
    case "contador": {
      const c = (ctx.contadores || []).find((x) => x.id === v.id); if (!c) return charla;
      if (sub === "fijar") { const valor = Math.trunc(Number(v.valor)); if (!Number.isFinite(valor) || valor < 0 || valor > 100000) return charla; return { tipo, orden: { accion, sub, id: c.id, valor } }; }
      const delta = Math.trunc(Number(v.delta)); if (!delta || Math.abs(delta) > 20) return charla;
      return { tipo, orden: { accion, sub, id: c.id, delta } };
    }
    case "clip": return { tipo, orden: { accion } };
    case "encuesta": {
      if (sub !== "abrir") return { tipo, orden: { accion, sub } };
      const pregunta = txt(v.pregunta, 90); if (!pregunta) return charla;
      return { tipo, orden: { accion, sub, pregunta, opciones: opcionesDe(v.opciones, 6, 40) } };
    }
    case "prediccion": {
      if (sub === "resolver") {
        const n = (ctx.prediccion?.opciones || []).length, opcion = Math.trunc(Number(v.opcion));
        if (!n || !(opcion >= 1 && opcion <= n)) return charla;
        return { tipo, orden: { accion, sub, opcion } };
      }
      if (sub !== "abrir") return { tipo, orden: { accion, sub } };
      const titulo = txt(v.pregunta, 45); if (!titulo) return charla;
      return { tipo, orden: { accion, sub, titulo, opciones: opcionesDe(v.opciones, 10, 25) } };
    }
    case "sorteo": {
      if (sub !== "abrir") return { tipo, orden: { accion, sub } };
      const premio = txt(v.premio, 60); if (!premio) return charla;
      return { tipo, orden: { accion, sub, premio } };
    }
    case "decir": { const mensaje = txt(v.mensaje, 300); if (!mensaje) return charla; return { tipo, orden: { accion, mensaje } }; }
  }
  return charla;
}
