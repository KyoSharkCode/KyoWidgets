// KyoWidgets · pruebas de la IA del Oído de Aleta (lo que Haiku decide cuando las reglas no entienden la frase)
//   npm run oido-ia        (o: node pruebas/oido-ia/probar.mjs)
// No llama a Claude: le da al validador respuestas de mentira (buenas y malas) y comprueba que solo pasan órdenes que
// existen, con datos que existen. También mira que las instrucciones hablen del bot de cada espacio.
import { execFileSync } from "node:child_process";
const cargar = (env) => JSON.parse(execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", new URL("./cargar.mjs", import.meta.url).pathname],
  { env: { ...process.env, ENV_JSON: JSON.stringify(env) } }).toString());
globalThis.Deno = { env: { get: () => undefined } };
const { leerVoz, vozContenido, VOZ_ESQUEMA } = await import("../../supabase/functions/_shared/aleta/voz.ts");

let ok = 0, mal = 0;
const igual = (nombre, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log("  ❌ " + nombre + "\n     →  " + JSON.stringify(a) + "\n     esperaba " + JSON.stringify(b)); } };
const base = { tipo: "orden", accion: "ninguna", sub: "", id: "", delta: 0, valor: 0, pregunta: "", opciones: [], opcion: 0, premio: "", mensaje: "" };
const r = (cambios, ctx) => leerVoz(JSON.stringify({ ...base, ...cambios }), ctx);
const ctx = { contadores: [{ id: "muertes", nombre: "Muertes" }], prediccion: { opciones: [{ titulo: "Sí" }, { titulo: "No" }] } };

console.log("1) Órdenes que existen, con datos que existen");
igual("clip", r({ accion: "clip" }), { tipo: "orden", orden: { accion: "clip" } });
igual("sumar a un contador", r({ accion: "contador", sub: "cambiar", id: "muertes", delta: 2 }, ctx), { tipo: "orden", orden: { accion: "contador", sub: "cambiar", id: "muertes", delta: 2 } });
igual("reiniciar un contador", r({ accion: "contador", sub: "fijar", id: "muertes", valor: 0 }, ctx), { tipo: "orden", orden: { accion: "contador", sub: "fijar", id: "muertes", valor: 0 } });
igual("abrir encuesta", r({ accion: "encuesta", sub: "abrir", pregunta: "¿Jugamos otra?", opciones: [] }), { tipo: "orden", orden: { accion: "encuesta", sub: "abrir", pregunta: "¿Jugamos otra?", opciones: ["Sí", "No"] } });
igual("cerrar encuesta", r({ accion: "encuesta", sub: "cerrar" }), { tipo: "orden", orden: { accion: "encuesta", sub: "cerrar" } });
igual("resolver predicción", r({ accion: "prediccion", sub: "resolver", opcion: 2 }, ctx), { tipo: "orden", orden: { accion: "prediccion", sub: "resolver", opcion: 2 } });
igual("abrir predicción (título ≤ 45)", r({ accion: "prediccion", sub: "abrir", pregunta: "x".repeat(80), opciones: ["Kyo", "El chat"] }).orden.titulo.length, 45);
igual("abrir sorteo", r({ accion: "sorteo", sub: "abrir", premio: "Peluche de Kyo" }), { tipo: "orden", orden: { accion: "sorteo", sub: "abrir", premio: "Peluche de Kyo" } });
igual("decir en el chat", r({ accion: "decir", mensaje: "Vuelvo en cinco" }), { tipo: "orden", orden: { accion: "decir", mensaje: "Vuelvo en cinco" } });

console.log("2) Lo que no encaja se descarta (pasa a charla)");
igual("acción inventada", r({ accion: "banear" }), { tipo: "charla" });
igual("sub que no es de esa acción", r({ accion: "clip", sub: "cancelar" }), { tipo: "charla" });
igual("contador que no existe", r({ accion: "contador", sub: "cambiar", id: "victorias", delta: 1 }, ctx), { tipo: "charla" });
igual("delta 0", r({ accion: "contador", sub: "cambiar", id: "muertes", delta: 0 }, ctx), { tipo: "charla" });
igual("delta enorme", r({ accion: "contador", sub: "cambiar", id: "muertes", delta: 500 }, ctx), { tipo: "charla" });
igual("opción ganadora que no existe", r({ accion: "prediccion", sub: "resolver", opcion: 3 }, ctx), { tipo: "charla" });
igual("resolver sin predicción en marcha", r({ accion: "prediccion", sub: "resolver", opcion: 1 }, {}), { tipo: "charla" });
igual("encuesta sin pregunta", r({ accion: "encuesta", sub: "abrir", pregunta: "" }), { tipo: "charla" });
igual("sorteo sin premio", r({ accion: "sorteo", sub: "abrir" }), { tipo: "charla" });
igual("decir vacío", r({ accion: "decir", mensaje: "  " }), { tipo: "charla" });
igual("máximo 6 opciones en la encuesta", r({ accion: "encuesta", sub: "abrir", pregunta: "¿Qué?", opciones: ["a", "b", "c", "d", "e", "f", "g", "h"] }).orden.opciones.length, 6);
igual("JSON roto → nada", leerVoz("{no es json"), { tipo: "nada" });
igual("tipo raro → nada", leerVoz(JSON.stringify({ ...base, tipo: "hackear" })), { tipo: "nada" });

console.log("3) Charla y nada pasan tal cual");
igual("charla", r({ tipo: "charla" }), { tipo: "charla" });
igual("nada", r({ tipo: "nada" }), { tipo: "nada" });

console.log("4) Lo que recibe Haiku");
const c = vozContenido({ texto: "ganó la segunda", alternativas: ["gano la segunda", "ganó la segunda"], antes: ["Aleta, abre una predicción"], ...ctx });
igual("trae lo anterior", c.includes("<antes>\nAleta, abre una predicción\n</antes>"), true);
igual("trae los contadores", c.includes("muertes = Muertes"), true);
igual("trae las opciones numeradas", c.includes("1) Sí\n2) No"), true);
igual("no repite la frase como alternativa", c.match(/ganó la segunda/g).length, 1);
igual("el esquema pide todos los campos", VOZ_ESQUEMA.required.length, Object.keys(VOZ_ESQUEMA.properties).length);

console.log("5) Las instrucciones hablan del bot de cada espacio");
const kyo = cargar({}), namy = cargar({ BOT_NOMBRE: "VampiBot", CANAL_NOMBRE: "Namy", STREAMER: "Namy", TWITCH_BROADCASTER: "namy_38" });
igual("Kyo: AletaBot", kyo.sistema.startsWith("Eres el oído de AletaBot, el bot del canal de Twitch de KyoSumiVT (Kyo)."), true);
igual("Namy: VampiBot", namy.sistema.startsWith("Eres el oído de VampiBot, el bot del canal de Twitch de Namy."), true);
igual("Namy: sin rastro de Kyo ni AletaBot", /AletaBot|KyoSumi|\bKyo\b/.test(namy.sistema), false);

console.log(mal ? "\n❌ " + mal + " pruebas fallan (" + ok + " pasan)" : "\n✅ Las " + ok + " pruebas pasan");
process.exit(mal ? 1 : 0);
