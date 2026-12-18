// KyoWidgets · la página pública de comandos (comandos.html)
// Reglas puras: qué datos de cada comando se pueden enseñar en público y cómo se agrupan.
// La página NUNCA recibe la respuesta del comando (puede llevar enlaces internos o servicios externos):
// solo el nombre, lo que va detrás, la descripción que escribe Kyo y quién puede usarlo.

import { ESPACIO as E } from "./espacio.ts";

export type Grupo = "links" | "apoyo" | "juegos" | "diversion";
export const GRUPOS: { id: Grupo; titulo: string }[] = [
  { id: "links", titulo: "🔗 Redes y links" },
  { id: "apoyo", titulo: E.apoyoEmoji + " Apoya a " + E.streamer },
  { id: "juegos", titulo: "🎮 Juegos" },
  { id: "diversion", titulo: "🎲 Diversión" },
];
// Lo que guarda el Estudio en cada comando, en el campo "pagina"
export type Pagina = { ver: boolean; grupo: Grupo; arg: string; desc: string };
export const DESC_MAX = 140, ARG_MAX = 30;

// Texto plano de una línea, sin caracteres de control (al pintarlo, la página lo trata siempre como texto)
const plano = (s: unknown, max: number) => Array.from(String(s ?? "").replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮﻿]/g, " ")
  .replace(/\s+/g, " ").trim()).slice(0, max).join("").trim();

export function limpiarPagina(p: any): Pagina | undefined {
  if (!p || typeof p !== "object") return undefined;
  const grupo = GRUPOS.some((g) => g.id === p.grupo) ? p.grupo as Grupo : "diversion";
  return { ver: p.ver === true, grupo, arg: plano(p.arg, ARG_MAX), desc: plano(p.desc, DESC_MAX) };
}

// Los comandos fijos de AletaBot (van siempre primero)
export const ALETABOT = {
  id: E.esAletaBot ? "aletabot" : "bot", titulo: E.botEmoji + " " + E.bot,
  nota: E.esAletaBot ? "La tiburona bot del canal. Nómbrala o etiquétala (@AletaBot) para hablar con ella."
    : "El bot del canal. Nómbralo o etiquétalo (@" + E.bot + ") para hablar.",
  items: [
    { n: "!bola8", arg: "¿pregunta?", desc: "La bola 8 mágica contesta tu pregunta de sí o no (y " + E.bot + " opina)." },
    { n: "!clip", arg: "", desc: "Crea un clip del momento y " + E.bot + " lo comparte en el chat con tu nombre." },
    { n: "!misdatos", arg: "", desc: E.bot + " te cuenta lo que recuerda de ti." },
    { n: "!llamame", arg: "apodo", desc: "Dile a " + E.bot + " cómo quieres que te llame." },
    { n: "!tratame", arg: "ella · él · neutro", desc: "Cómo prefieres que " + E.bot + " te hable." },
    { n: "!olvidame", arg: "", desc: E.bot + " borra todo lo que recuerda de ti." },
    { n: "!recuerdame", arg: "", desc: "Vuelve a recordarte después de un !olvidame." },
    { n: "!noia", arg: "", desc: E.bot + " deja de hablarte. Para volver, pídeselo a " + E.streamer + " o a un mod." },
    { n: "!puntos", arg: "", desc: "Tus puntos de los juegos del chat y tu puesto." },
    { n: "!top", arg: "", desc: "Los 5 con más puntos." },
    { n: "!historia", arg: "tu frase", desc: "Añade una frase a la historia del chat (cuando hay una en marcha)." },
  ],
};

export type Item = { n: string; arg: string; desc: string; nivel: "" | "subs" | "vips" };
export type PaginaPublica = { grupos: { id: string; titulo: string; nota?: string; items: Item[] }[] };

// De la lista completa de comandos, solo lo que se puede enseñar: activos, marcados como visibles,
// con descripción y que pueda usar el chat (nunca los de mods ni los de la streamer).
export function paginaPublica(comandos: unknown): PaginaPublica {
  const lista = Array.isArray(comandos) ? comandos : [];
  const por: Record<string, Item[]> = {};
  for (const c of lista) {
    const p = limpiarPagina(c?.pagina);
    const nivel = String(c?.nivel || "todos");
    if (!p || !p.ver || !p.desc || c?.activo === false || !["todos", "subs", "vips"].includes(nivel)) continue;
    const n = plano(c?.nombre, 30);
    if (!n) continue;
    (por[p.grupo] ||= []).push({ n, arg: p.arg, desc: p.desc, nivel: nivel === "todos" ? "" : nivel as "subs" | "vips" });
  }
  return {
    grupos: [
      { ...ALETABOT, items: ALETABOT.items.map((i) => ({ ...i, nivel: "" as const })) },
      ...GRUPOS.filter((g) => por[g.id]?.length).map((g) => ({ id: g.id, titulo: g.titulo, items: por[g.id] })),
    ],
  };
}
