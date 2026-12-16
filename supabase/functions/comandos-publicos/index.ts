// KyoWidgets · comandos-publicos
// Lo que lee la página pública comandos.html: los comandos que Kyo marcó como visibles en el Estudio
// (nombre, descripción y quién puede usarlo) más los comandos fijos de AletaBot.
//
//   GET → {grupos: [{id, titulo, nota?, items: [{n, arg, desc, nivel}]}]}
//
// Seguridad: es pública y de solo lectura. No acepta parámetros ni escribe nada, no devuelve nunca
// la respuesta de un comando, ni los comandos de mods, ni los que Kyo dejó ocultos.
// Se despliega con verify_jwt = false (la página no tiene sesión).

import { createClient } from "jsr:@supabase/supabase-js@2";
import { paginaPublica } from "../_shared/comandos-publicos.ts";

const cabeceras = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Content-Type": "application/json; charset=utf-8",
  // el navegador de cada visitante la recuerda un par de minutos (menos invocaciones)
  "Cache-Control": "public, max-age=120",
  "X-Content-Type-Options": "nosniff",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cabeceras });
  if (req.method !== "GET") return new Response(JSON.stringify({ ok: false, error: "metodo" }), { status: 405, headers: cabeceras });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data } = await db.from("kyo_ajustes").select("datos").eq("id", "comandos").maybeSingle();
    return new Response(JSON.stringify(paginaPublica(data?.datos?.comandos)), { headers: cabeceras });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "lectura" }), { status: 500, headers: { ...cabeceras, "Cache-Control": "no-store" } });
  }
});
