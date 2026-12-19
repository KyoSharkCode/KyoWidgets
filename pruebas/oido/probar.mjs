// KyoWidgets · pruebas del Oído de Aleta
//   npm run oido        (o: node pruebas/oido/probar.mjs)
// Comprueba que 2027/oido-ordenes.js entiende las frases habituales (y que no se inventa órdenes),
// sin micrófono ni red: el texto es el que devolvería el reconocimiento de voz del navegador.

const { buscarLlamada, interpretar, llamadaAlInicio, esNarracion, primas, completar } = await import("../../2027/oido-ordenes.js");

let ok = 0, mal = 0;
const igual = (nombre, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log("  ❌ " + nombre + "\n     →  " + JSON.stringify(a) + "\n     esperaba " + JSON.stringify(b)); } };
const ctx = { contadores: [{ id: "muertes", nombre: "Muertes" }, { id: "rage", nombre: "Rage quits" }, { id: "abrazos", nombre: "Abrazos" }], prediccion: { opciones: [{ titulo: "Sí" }, { titulo: "No" }] } };
const orden = (t) => { const o = interpretar(t, ctx); if (!o) return null; const { resumen, ...resto } = o; return resto; };

console.log("1) La llamada");
igual("«Aleta, suma una muerte»", buscarLlamada("Aleta, suma una muerte"), "suma una muerte");
igual("conserva tildes y mayúsculas", buscarLlamada("Aleta, abre una encuesta ¿Qué jugamos?"), "abre una encuesta ¿Qué jugamos?");
igual("en medio de una frase", buscarLlamada("bueno chat Aleta haz un clip"), "haz un clip");
igual("AletaBot", buscarLlamada("AletaBot abre un sorteo de un peluche"), "abre un sorteo de un peluche");
igual("con tilde y mayúsculas", buscarLlamada("ALETA, ¡cierra las apuestas!"), "cierra las apuestas!");
igual("solo «Aleta»", buscarLlamada("Aleta"), "");
igual("sin llamada", buscarLlamada("suma una muerte"), null);
igual("«galleta» no es una llamada", buscarLlamada("quiero una galleta"), null);
igual("«aletas» no es una llamada", buscarLlamada("las aletas del tiburón"), null);
igual("otra llamada (VampiBot)", buscarLlamada("Vampi, haz un clip", ["vampibot", "vampi"]), "haz un clip");

console.log("2) Contadores");
igual("suma una muerte", orden("suma una muerte"), { accion: "contador", sub: "cambiar", id: "muertes", delta: 1 });
igual("suma dos muertes", orden("suma dos muertes"), { accion: "contador", sub: "cambiar", id: "muertes", delta: 2 });
igual("súmale 3 a las muertes", orden("súmale 3 a las muertes"), { accion: "contador", sub: "cambiar", id: "muertes", delta: 3 });
igual("otra muerte", orden("otra muerte"), { accion: "contador", sub: "cambiar", id: "muertes", delta: 1 });
igual("resta una muerte", orden("resta una muerte"), { accion: "contador", sub: "cambiar", id: "muertes", delta: -1 });
igual("suma un rage quit", orden("suma un rage quit"), { accion: "contador", sub: "cambiar", id: "rage", delta: 1 });
igual("reinicia las muertes (riesgo)", orden("reinicia las muertes"), { accion: "contador", sub: "fijar", id: "muertes", valor: 0, riesgo: true });
igual("pon a cero los abrazos", orden("pon a cero los abrazos"), { accion: "contador", sub: "fijar", id: "abrazos", valor: 0, riesgo: true });
igual("contador que no existe", orden("suma una victoria"), null);

console.log("3) Clip");
igual("haz un clip", orden("haz un clip"), { accion: "clip" });
igual("clipea eso", orden("clipea eso"), { accion: "clip" });
igual("hazme un clip de esto", orden("hazme un clip de esto"), { accion: "clip" });
igual("«hace un clip» (así lo escribe Chrome a veces)", orden("hace un clip"), { accion: "clip" });
igual("«has un clip»", orden("has un clip"), { accion: "clip" });
igual("«ase un clip»", orden("ase un clip"), { accion: "clip" });
igual("«me haces un clip»", orden("me haces un clip"), { accion: "clip" });
igual("«puedes hacer un clip»", orden("puedes hacer un clip"), { accion: "clip" });
igual("«quiero un clip de eso»", orden("quiero un clip de eso"), { accion: "clip" });
igual("«otro clip»", orden("otro clip"), { accion: "clip" });
igual("«clip»", orden("clip"), { accion: "clip" });
igual("«hace una encuesta…»", orden("hace una encuesta jugamos otra"), { accion: "encuesta", sub: "abrir", pregunta: "Jugamos otra", opciones: ["Sí", "No"] });
igual("«puedes abrir un sorteo de…»", orden("puedes abrir un sorteo de un peluche"), { accion: "sorteo", sub: "abrir", premio: "Peluche" });
igual("«hace una predicción…»", orden("hace una predicción gano esta partida"), { accion: "prediccion", sub: "abrir", titulo: "Gano esta partida", opciones: ["Sí", "No"] });
igual("«hace calor» no es una orden", orden("hace calor"), null);
igual("«los clips de ayer» no es una orden", orden("los clips de ayer eran buenos"), null);
igual("«el clip de ayer» no es una orden", orden("el clip de ayer estuvo bueno"), null);

console.log("4) Encuesta");
igual("con «opciones»", orden("abre una encuesta qué jugamos hoy opciones League of Legends, Fortnite o ZZZ"), { accion: "encuesta", sub: "abrir", pregunta: "Qué jugamos hoy", opciones: ["League of Legends", "Fortnite", "ZZZ"] });
igual("sin «opciones»", orden("abre una encuesta qué jugamos valorant o fortnite"), { accion: "encuesta", sub: "abrir", pregunta: "Qué jugamos", opciones: ["Valorant", "Fortnite"] });
igual("sin opciones → Sí / No", orden("abre una encuesta jugamos otra partida"), { accion: "encuesta", sub: "abrir", pregunta: "Jugamos otra partida", opciones: ["Sí", "No"] });
igual("«entre»", orden("haz una encuesta de qué comer entre pizza y sushi"), { accion: "encuesta", sub: "abrir", pregunta: "Qué comer", opciones: ["Pizza", "Sushi"] });
igual("cierra la encuesta", orden("cierra la encuesta"), { accion: "encuesta", sub: "cerrar" });
igual("quita la encuesta (riesgo)", orden("quita la encuesta"), { accion: "encuesta", sub: "cancelar", riesgo: true });

console.log("5) Predicción");
igual("abre una predicción", orden("abre una predicción ganará Kyo la partida"), { accion: "prediccion", sub: "abrir", titulo: "Ganará Kyo la partida", opciones: ["Sí", "No"] });
igual("con opciones", orden("abre una predicción quién gana opciones Kyo o el chat"), { accion: "prediccion", sub: "abrir", titulo: "Quién gana", opciones: ["Kyo", "El chat"] });
igual("cierra las apuestas", orden("cierra las apuestas"), { accion: "prediccion", sub: "bloquear" });
igual("gana la uno (riesgo)", orden("gana la uno"), { accion: "prediccion", sub: "resolver", opcion: 1, riesgo: true });
igual("ganó sí", orden("ganó sí"), { accion: "prediccion", sub: "resolver", opcion: 1, riesgo: true });
igual("gana la opción dos", orden("gana la opción dos"), { accion: "prediccion", sub: "resolver", opcion: 2, riesgo: true });
igual("gana la segunda", orden("gana la segunda"), { accion: "prediccion", sub: "resolver", opcion: 2, riesgo: true });
igual("cancela la predicción (riesgo)", orden("cancela la predicción"), { accion: "prediccion", sub: "cancelar", riesgo: true });

console.log("6) Sorteo");
igual("abre un sorteo de un peluche", orden("abre un sorteo de un peluche de Kyo"), { accion: "sorteo", sub: "abrir", premio: "Peluche de Kyo" });
igual("elige un ganador", orden("elige un ganador"), { accion: "sorteo", sub: "ganador" });
igual("saca otro ganador", orden("saca otro ganador"), { accion: "sorteo", sub: "ganador" });
igual("cierra el sorteo", orden("cierra el sorteo"), { accion: "sorteo", sub: "cerrar" });
igual("cancela el sorteo (riesgo)", orden("cancela el sorteo"), { accion: "sorteo", sub: "cancelar", riesgo: true });

console.log("6b) Recorrido completo (llamada + orden, con comas)");
igual("Aleta, abre una encuesta …, opciones a, b o c", orden(buscarLlamada("Aleta, abre una encuesta ¿qué jugamos hoy?, opciones League of Legends, Fortnite o ZZZ")), { accion: "encuesta", sub: "abrir", pregunta: "¿Qué jugamos hoy?", opciones: ["League of Legends", "Fortnite", "ZZZ"] });
igual("Aleta, suma una muerte", orden(buscarLlamada("Aleta, suma una muerte")), { accion: "contador", sub: "cambiar", id: "muertes", delta: 1 });

console.log("7) Chat, confirmar y lo que no es una orden");
igual("di en el chat …", orden("di en el chat hola a todos"), { accion: "decir", mensaje: "hola a todos" });
igual("dile al chat que …", orden("dile al chat que ya volvemos"), { accion: "decir", mensaje: "ya volvemos" });
igual("confirmo", orden("confirmo"), { accion: "confirmar" });
igual("sí, confirmo", orden("sí, confirmo"), { accion: "confirmar" });
igual("no", orden("no"), { accion: "descartar" });
igual("charla normal", orden("qué bonito está el día"), null);
igual("«pon a cero» no escribe en el chat", orden("pon a cero las muertes").accion, "contador");
igual("vacío", orden(""), null);

console.log("8) Conversación: la llamada al principio y no cuando lee el chat");
igual("«Aleta, ¿qué opinas?» va para ella", llamadaAlInicio("Aleta, ¿qué opinas de mi partida?"), "¿qué opinas de mi partida?");
igual("«Oye Aleta, …»", llamadaAlInicio("Oye Aleta, ¿me quieres?"), "¿me quieres?");
igual("«AletaBot, …»", llamadaAlInicio("AletaBot, cuéntame algo"), "cuéntame algo");
igual("«hey aleta …»", llamadaAlInicio("hey aleta cómo estás"), "cómo estás");
igual("nombrada en medio: no", llamadaAlInicio("le dije a Aleta que se portara bien"), null);
igual("«galleta» al principio: no", llamadaAlInicio("galletas para todos"), null);
igual("«Aleta dice que…» es leer", esNarracion("dice que soy la mejor"), true);
igual("«AletaBot dijo…» es leer", esNarracion("dijo hmph a veces"), true);
igual("«Aleta me dijo…» es contar", esNarracion("me dijo que no"), true);
igual("una pregunta no es leer", esNarracion("¿qué opinas de mi partida?"), false);
igual("silencio", orden("silencio"), { accion: "silencio" });
igual("cállate", orden("cállate"), { accion: "silencio" });
igual("ya puedes hablar", orden("ya puedes hablar"), { accion: "hablar" });
igual("una pregunta no es orden", orden("qué opinas de mi partida"), null);

console.log("9) Primas de la llamada (solo al principio) y más formas de pedir el clip");
igual("«Maleta, haz un clip»", llamadaAlInicio("Maleta, haz un clip"), "haz un clip");
igual("«Paleta, suma una muerte»", llamadaAlInicio("Paleta suma una muerte"), "suma una muerte");
igual("«la leta, clip»", llamadaAlInicio("la leta clip"), "clip");
igual("«Oye maleta, …»", llamadaAlInicio("oye maleta cómo estás"), "cómo estás");
igual("«maleta» en medio no cuenta", llamadaAlInicio("guarda la maleta del viaje"), null);
igual("sin primas no cuenta «Maleta»", llamadaAlInicio("Maleta, haz un clip", undefined, false), null);
igual("primas de Vampi", ["bampi", "vambi", "bambi", "vampy"].every((p) => primas("vampi").includes(p)), true);
igual("«Bambi, haz un clip» (VampiBot)", llamadaAlInicio("Bambi, haz un clip", ["vampibot", "vampi"]), "haz un clip");
igual("«clip»", orden("clip"), { accion: "clip" });
igual("«clipea»", orden("clipea"), { accion: "clip" });
igual("«clipéame»", orden("clipéame"), { accion: "clip" });
igual("«clipéalo»", orden("clipéalo"), { accion: "clip" });
igual("«clipea eso»", orden("clipea eso"), { accion: "clip" });
igual("«puedes clipear eso»", orden("puedes clipear eso"), { accion: "clip" });
igual("«clips» no es una orden", orden("clips de ayer"), null);

console.log("10) Órdenes de la IA: resumen y riesgo como las de las reglas");
igual("reiniciar = riesgo", completar({ accion: "contador", sub: "fijar", id: "muertes", valor: 0 }, ctx).riesgo, true);
igual("resumen con el nombre del contador", completar({ accion: "contador", sub: "cambiar", id: "muertes", delta: 2 }, ctx).resumen, "Sumar 2 a Muertes");
igual("resolver = riesgo y nombra la opción", [completar({ accion: "prediccion", sub: "resolver", opcion: 2 }, ctx).riesgo, completar({ accion: "prediccion", sub: "resolver", opcion: 2 }, ctx).resumen], [true, "Gana No (reparte los puntos)"]);
igual("clip sin riesgo", !!completar({ accion: "clip" }).riesgo, false);
igual("acción desconocida → null", completar({ accion: "banear" }), null);

console.log(mal ? "\n❌ " + mal + " pruebas fallan (" + ok + " pasan)" : "\n✅ Las " + ok + " pruebas pasan");
process.exit(mal ? 1 : 0);
