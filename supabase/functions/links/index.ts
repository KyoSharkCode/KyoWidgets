// KyoWidgets · links
// Los datos de la página de links (links/): la frase, el código de creadora y los enlaces por secciones.
//
//   GET                  → {ok, datos}  (público: la página es para todo el mundo)
//   POST {clave, datos}  → los guarda (solo con tu sesión de Google o el código de acceso del Estudio)
//
// "Verify JWT" puede quedarse ACTIVADO (la página y el Estudio envían la anon key).
// Tabla: kyo_ajustes (fila "links"), no hace falta SQL nuevo. Secretos: los del acceso (_shared/acceso.ts).

import { createClient } from "jsr:@supabase/supabase-js@2";
import { comprobarClave, estadoAcceso } from "../_shared/acceso.ts";
import { limpiarLinks } from "../_shared/links.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "86400", // el navegador recuerda el permiso CORS y no repite el OPTIONS (cada uno cuenta como invocación)
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (req.method === "GET") {
    const { data, error } = await db.from("kyo_ajustes").select("datos").eq("id", "links").maybeSingle();
    if (error) return json({ ok: false, error: "tabla" }, 500);
    return json({ ok: true, datos: data?.datos ?? null });
  }
  if (req.method !== "POST") return json({ ok: false, error: "metodo" }, 405);

  // deno-lint-ignore no-explicit-any
  let body: any = null;
  try { body = await req.json(); } catch { return json({ ok: false, error: "json" }, 400); }
  const c = await comprobarClave(db, req, body?.clave);
  if (!c.ok) return json(c, estadoAcceso(c.error!));

  const datos = limpiarLinks(body.datos);
  const { error } = await db.from("kyo_ajustes").upsert({ id: "links", datos, updated_at: datos.actualizado });
  if (error) return json({ ok: false, error: "tabla" }, 500);
  return json({ ok: true, datos });
});
