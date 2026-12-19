// KyoWidgets · datos de la página de links (links/), compartidos por la función «links» y sus pruebas (pruebas/links/).
// Solo se guardan campos conocidos, con tamaño limitado, y enlaces https:// (nada de javascript:, data:…).

export const ICONOS = ["directo", "video", "movil", "chat", "arroba", "consola", "tienda", "corazon", "regalo", "estrella", "imagen", "enlace"];
export const MAX_GRUPOS = 8, MAX_ENLACES = 12;

const txt = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const enlace = (v: unknown) => {
  const s = String(v ?? "").trim();
  if (!/^https:\/\/[^\s<>"']+$/i.test(s) || s.length > 300) return "";
  try { return new URL(s).protocol === "https:" ? s : ""; } catch { return ""; }
};

// deno-lint-ignore no-explicit-any
export function limpiarLinks(d: any) {
  let principal = false; // como mucho un enlace principal (el coral): el primero marcado
  const grupos = (Array.isArray(d?.grupos) ? d.grupos : []).slice(0, MAX_GRUPOS).map((g: any) => ({
    titulo: txt(g?.titulo, 24),
    adulto: g?.adulto === true,
    enlaces: (Array.isArray(g?.enlaces) ? g.enlaces : []).slice(0, MAX_ENLACES).map((e: any) => {
      const p = e?.principal === true && !principal && g?.adulto !== true; if (p) principal = true;
      return { titulo: txt(e?.titulo, 30), sub: txt(e?.sub, 60), url: enlace(e?.url), icono: ICONOS.includes(e?.icono) ? e.icono : "enlace", principal: p };
    }).filter((e: any) => e.titulo || e.url),
  }));
  return {
    v: 1,
    frase: txt(d?.frase, 140),
    codigo: { ver: d?.codigo?.ver !== false, etiqueta: txt(d?.codigo?.etiqueta, 40), texto: txt(d?.codigo?.texto, 20) },
    grupos,
    actualizado: new Date().toISOString(),
  };
}
