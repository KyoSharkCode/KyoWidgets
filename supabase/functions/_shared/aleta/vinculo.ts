// KyoWidgets · AletaBot · el vínculo con cada persona del chat
// Lo calcula el código con reglas fijas, sin IA: no cuesta nada, siempre da lo mismo con los mismos datos
// y nadie puede "convencer" a AletaBot de quererle más escribiéndoselo.
//
//   puntos = directos + 2 × charlas − 5 × cicatrices recientes
//     directos   en cuántos directos ha escrito
//     charlas    en cuántos directos ha conversado con AletaBot
//     cicatrices veces que llegó a un ultimátum o a quedar en silencio (cuentan 60 días, 3 como mucho)
//
//   desconocido < 3 ≤ conocido < 10 ≤ habitual < 25 ≤ compañero (y además 6 charlas o más)
//   Si volvió después de más de 60 días sin venir, este directo se le trata un nivel más frío
//   (no se olvida nada: en cuanto vuelve a venir, recupera su nivel).

import { ESPACIO as E } from "../espacio.ts";
export type Nivel = "desconocido" | "conocido" | "habitual" | "companero";
export const NIVELES_VINCULO: Nivel[] = ["desconocido", "conocido", "habitual", "companero"];
export type Vinculo = { nivel: Nivel; puntos: number; cicatriz: boolean; ausencia: 0 | 1 | 2 };

export const CICATRIZ_DIAS = 60, CICATRICES_MAX = 3;
export const AUSENCIA_SEMANAS = 21, AUSENCIA_MUCHO = 60;
const DIA = 86_400_000;

export type Cicatriz = { d: string; t: string };
export function aCicatrices(l: unknown): Cicatriz[] {
  return (Array.isArray(l) ? l : []).filter((c: any) => c && typeof c.t === "string" && !isNaN(Date.parse(c.t)))
    .map((c: any) => ({ d: String(c.d || ""), t: c.t })).slice(-5);
}

export function calcularVinculo(f: any, ahora = Date.now()): Vinculo {
  const directos = Math.max(0, Number(f?.directos) || 0);
  const charlas = Math.max(0, Number(f?.charlas) || 0);
  const recientes = aCicatrices(f?.cicatrices).filter((c) => ahora - Date.parse(c.t) < CICATRIZ_DIAS * DIA).length;
  const puntos = directos + 2 * charlas - 5 * Math.min(recientes, CICATRICES_MAX);
  let i = puntos >= 25 && charlas >= 6 ? 3 : puntos >= 10 ? 2 : puntos >= 3 ? 1 : 0;
  // ¿cuánto llevaba sin venir antes de este directo?
  const antes = Date.parse(String(f?.visita_anterior || "")), ultima = Date.parse(String(f?.ultima || ""));
  const dias = !isNaN(antes) && !isNaN(ultima) ? (ultima - antes) / DIA : 0;
  const ausencia: 0 | 1 | 2 = dias > AUSENCIA_MUCHO ? 2 : dias > AUSENCIA_SEMANAS ? 1 : 0;
  if (ausencia === 2) i = Math.max(0, i - 1);
  return { nivel: NIVELES_VINCULO[i], puntos, cicatriz: recientes > 0, ausencia };
}

// Lo que ve el modelo dentro de <perfil> (y en los saludos)
const TEXTO_NIVEL: Record<Nivel, string> = {
  desconocido: "aún no se conocen (casi no han hablado)",
  conocido: "ya se conocen un poco",
  habitual: "habitual del arrecife: ya hay confianza entre ustedes",
  companero: "de tu gente más cercana: le tienes un cariño especial, aunque te cueste admitirlo",
};
export function vinculoTexto(v: Vinculo): string[] {
  const l = ["Vínculo: " + TEXTO_NIVEL[v.nivel]];
  if (v.cicatriz) l.push("Hace poco te fastidió y tuviste que pararle los pies: sé algo más reservada, sin rencor ni sermones");
  if (v.ausencia === 2) l.push("Hacía mucho que no venía: alégrate a tu manera de que volvió");
  else if (v.ausencia === 1) l.push("Hacía unas semanas que no venía");
  return l;
}

// Cómo se le enseña a la persona (en !misdatos) y a Kyo (en el Estudio). Nunca se enseñan las cicatrices en el chat.
export const ETIQUETA_VINCULO: Record<Nivel, string> = {
  desconocido: "🌱 recién nos conocemos",
  conocido: "🐟 ya nos conocemos",
  habitual: "🐠 habitual del arrecife",
  companero: E.botEmoji + " de mi círculo cercano",
};
