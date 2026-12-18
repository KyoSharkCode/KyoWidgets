// Shark Studio · de quién es este proyecto de Supabase (el «espacio»)
// Las mismas funciones sirven para varios canales: cada proyecto de Supabase dice con sus secretos
// a quién pertenece. Sin secretos, todo vale lo de Kyo (KyoWidgets), así que su proyecto no cambia.
//
// Secretos (Edge Functions → Secrets) de un espacio que no sea el de Kyo:
//   TWITCH_BROADCASTER  el login del canal, en minúsculas            (kyosumivt)
//   TWITCH_CLIENT_ID    el Client ID de la app de Twitch del bot      (la de AletaBot)
//   CANAL_NOMBRE        el nombre del canal tal como se escribe       (KyoSumiVT)
//   STREAMER            cómo se llama a la streamer en los textos     (Kyo)
//   BOT_NOMBRE          el nombre del bot                             (AletaBot)
//   BOT_LLAMADAS        palabras con las que el chat llama al bot     (aletabot,aleta)
//   BOT_QUE_ES          qué es el bot, para la IA                     (la tiburona mako bot)
//   BOT_CARACTER        su carácter en pocas palabras, para la IA     (orgullosa y medio tsundere por fuera, cariñosa por dentro)
//   BOT_EMOJI           el emoji del bot en la página de comandos     (🦈)
//   APOYO_EMOJI         el emoji de «Apoya a…» en la página           (💙)
//   BOT_ACENTO          una frase sobre el toque local al hablar      (Kyo es colombiana, así que…; ver prompt.ts)

const e = (k: string, porDefecto: string) => {
  const v = (Deno.env.get(k) ?? "").trim();
  return v || porDefecto;
};

const bot = e("BOT_NOMBRE", "AletaBot");
const canalNombre = e("CANAL_NOMBRE", "KyoSumiVT");
const streamer = e("STREAMER", "Kyo");

export const ESPACIO = {
  canal: e("TWITCH_BROADCASTER", "kyosumivt"),
  clientId: e("TWITCH_CLIENT_ID", "4hlqrvmfb4j2jhz2odxzd92xb7ny1l"),
  canalNombre,
  streamer,
  // «KyoSumiVT (Kyo)»; si el canal y la streamer se llaman igual, solo el nombre
  canalYStreamer: canalNombre.toLowerCase() === streamer.toLowerCase() ? canalNombre : canalNombre + " (" + streamer + ")",
  bot,
  botLlamadas: e("BOT_LLAMADAS", "aletabot,aleta").toLowerCase().split(/[,;]+/).map((x) => x.trim()).filter(Boolean),
  botQueEs: e("BOT_QUE_ES", "la tiburona mako bot"),
  botCaracter: e("BOT_CARACTER", "orgullosa y medio tsundere por fuera, cariñosa por dentro"),
  botEmoji: e("BOT_EMOJI", "🦈"),
  apoyoEmoji: e("APOYO_EMOJI", "💙"),
  acento: e("BOT_ACENTO", ""), // vacío: el de Kyo (prompt.ts)
  // AletaBot tiene su personalidad de serie escrita en prompt.ts; otro bot empieza con una neutra
  // hasta que su streamer escriba la suya en el Estudio (IA → Personalidad)
  esAletaBot: bot === "AletaBot",
};
