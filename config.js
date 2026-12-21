// KyoWidgets · configuración
// Rellena estos dos valores UNA sola vez (Supabase > Project Settings > API).
// La "anon public key" es pública por diseño: se puede poner aquí sin problema.
// NUNCA pongas aquí la "service_role" ni claves de Spotify o Fortnite.
window.KYO = {
  SUPABASE_URL: "https://bxiishbktpkqohjebsvj.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ4aWlzaGJrdHBrcW9oamVic3ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAyNjE3NzksImV4cCI6MjEwNTgzNzc3OX0.Zk3q_gvu44AaW--1sFY0cmuDslhYjAoMfexn2ZwRxOU"
};

// Los espacios de Shark Studio: cada streamer con su propio proyecto de Supabase (sus datos, su bot, su IA).
// La sesión de Google es la de este proyecto (el de Kyo) para todos; quién entra a cada espacio lo decide cada
// proyecto con su secreto KYO_ADMIN_EMAILS. Estas claves son públicas por diseño (las mismas que usan los widgets).
window.KYO_ESPACIOS = {
  namy: { nombre: "Namy", bot: "VampiBot", SUPABASE_URL: "https://muzjnswesgfxpvrqtjro.supabase.co", SUPABASE_ANON_KEY: "sb_publishable_w3RgOykmED62g4xUTvppzQ_p-EaF-f8" }
};
