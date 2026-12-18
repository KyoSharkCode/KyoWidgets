// KyoWidgets · pruebas de los espacios de Shark Studio (las mismas funciones para varios canales)
//   npm run espacio        (o: node pruebas/espacio/probar.mjs)
// Carga los textos del bot dos veces: sin secretos (debe ser AletaBot en el canal de Kyo, como siempre)
// y con los secretos de otro espacio (no debe quedar nada de Kyo ni de AletaBot). No llama a nada.
import { execFileSync } from "node:child_process";

const cargar = (env) => JSON.parse(execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", new URL("./textos.mjs", import.meta.url).pathname],
  { env: { ...process.env, ENV_JSON: JSON.stringify(env) }, maxBuffer: 64 << 20 }).toString());

let ok = 0, mal = 0;
const prueba = (nombre, cond, extra) => { if (cond) ok++; else { mal++; console.log("  ❌ " + nombre + (extra !== undefined ? "  →  " + JSON.stringify(extra).slice(0, 300) : "")); } };

console.log("1) Sin secretos: el espacio de Kyo, como siempre");
const kyo = cargar({});
prueba("canal kyosumivt", kyo.espacio.canal === "kyosumivt", kyo.espacio.canal);
prueba("la app de Twitch de AletaBot", kyo.espacio.clientId === "4hlqrvmfb4j2jhz2odxzd92xb7ny1l");
prueba("el bot es AletaBot", kyo.espacio.bot === "AletaBot" && kyo.espacio.esAletaBot === true);
prueba("las reglas empiezan como siempre", kyo.reglas.startsWith("Eres AletaBot, la tiburona mako bot del canal de Twitch de KyoSumiVT (Kyo), una VTuber."), kyo.reglas.slice(0, 120));
prueba("con su personalidad de tiburona mako", kyo.reglas.includes("Eres una tiburona mako joven, la más rápida del arrecife."));
prueba("y su toque colombiano", kyo.reglas.includes("Kyo es colombiana"));

console.log("2) Con los secretos de otro espacio");
const NAMY = { TWITCH_BROADCASTER: "namy_38", TWITCH_CLIENT_ID: "app-de-prueba", CANAL_NOMBRE: "Namy", STREAMER: "Namy", BOT_NOMBRE: "VampiBot",
  BOT_LLAMADAS: "vampibot,vampi", BOT_QUE_ES: "la murciélaga vampira bot", BOT_CARACTER: "dramática por fuera, tierna por dentro", BOT_EMOJI: "🦇",
  APOYO_EMOJI: "💖", BOT_ACENTO: "Namy es venezolana." };
const namy = cargar(NAMY);
prueba("canal y app del espacio", namy.espacio.canal === "namy_38" && namy.espacio.clientId === "app-de-prueba");
prueba("el chat lo llama por sus nombres", JSON.stringify(namy.espacio.botLlamadas) === '["vampibot","vampi"]');
prueba("las reglas hablan de VampiBot y de Namy (sin repetir el nombre)", namy.reglas.startsWith("Eres VampiBot, la murciélaga vampira bot del canal de Twitch de Namy, una VTuber."), namy.reglas.slice(0, 120));
prueba("personalidad neutra, no la de AletaBot", !namy.reglas.includes("tiburona mako") && namy.reglas.includes("Tu carácter: dramática por fuera, tierna por dentro"));
prueba("su propio toque local", namy.reglas.includes("Namy es venezolana.") && !namy.reglas.includes("colombiana"));
const todo = namy.textos.join("\n") + "\n" + namy.reglas;
for (const [que, re] of [["AletaBot", /aletabot/i], ["Kyo", /\bkyo\b/i], ["KyoSumiVT", /kyosumi/i], ["tiburona", /tiburona/i], ["🦈", /🦈/]]) {
  const m = todo.match(new RegExp(".{0,60}" + re.source + ".{0,40}", re.flags));
  prueba("no se cuela «" + que + "»", !m, m && m[0]);
}
prueba("sus emojis", todo.includes("🦇") && todo.includes("💖 Apoya a Namy"));

console.log(mal ? `\n❌ ${mal} pruebas fallaron (${ok} bien)` : `\n✅ Las ${ok} pruebas pasan`);
process.exit(mal ? 1 : 0);
