// Ayudante de probar.mjs: carga los textos del bot con los secretos de ENV_JSON y los devuelve como JSON.
import { register } from "node:module";
import { pathToFileURL } from "node:url";
const falso = pathToFileURL(new URL("../ia/claude-falso.ts", import.meta.url).pathname).href;
register("data:text/javascript," + encodeURIComponent(
  `export async function resolve(s, c, n) { return s.endsWith("/claude.ts") ? { url: ${JSON.stringify(falso)}, shortCircuit: true } : n(s, c); }`,
));
const ENV = JSON.parse(process.env.ENV_JSON || "{}");
globalThis.Deno = { env: { get: (k) => ENV[k] ?? "" } };

const base = "../../supabase/functions/_shared/";
const mods = ["espacio.ts", "aleta/texto.ts", "aleta/prompt.ts", "aleta/juegos-texto.ts", "aleta/vida-texto.ts", "aleta/bola8-texto.ts", "aleta/vinculo.ts", "comandos-publicos.ts"];
const ARGS = [[], ["@alguien"], ["alguien", "Alguien"], ["trivia", "x", 3]];
const textos = [];
function juntar(v, prof = 0) {
  if (typeof v === "string") return void textos.push(v);
  if (typeof v === "function") { for (const a of ARGS) { try { const r = v(...a); if (!(r && typeof r.then === "function")) juntar(r, prof + 1); } catch { /* argumentos que no le valen */ } } return; }
  if (v && typeof v === "object" && prof < 5) for (const x of Object.values(v)) juntar(x, prof + 1);
}
const salida = {};
for (const m of mods) { const M = await import(base + m); for (const k of Object.keys(M)) juntar(M[k]); if (m === "espacio.ts") salida.espacio = M.ESPACIO; }
const P = await import(base + "aleta/prompt.ts");
salida.reglas = P.instrucciones("");
salida.textos = textos;
process.stdout.write(JSON.stringify(salida));
