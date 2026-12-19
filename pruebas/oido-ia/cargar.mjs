// Carga voz.ts con los secretos que se le pasen (ENV_JSON) y devuelve lo que necesitan las pruebas
const env = JSON.parse(process.env.ENV_JSON || "{}");
globalThis.Deno = { env: { get: (k) => env[k] } };
const V = await import("../../supabase/functions/_shared/aleta/voz.ts");
process.stdout.write(JSON.stringify({ sistema: V.VOZ_SISTEMA }));
