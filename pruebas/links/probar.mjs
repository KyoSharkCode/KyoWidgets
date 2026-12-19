// KyoWidgets · pruebas de la página de links
//   npm run links        (o: node pruebas/links/probar.mjs)
// Comprueba que supabase/functions/_shared/links.ts solo guarda lo que debe: enlaces https://, un solo enlace
// principal (nunca en la sección +18), límites de tamaño y nada de campos desconocidos. Necesita Node 22.18 o más nuevo.

const { limpiarLinks, ICONOS, MAX_GRUPOS, MAX_ENLACES } = await import("../../supabase/functions/_shared/links.ts");

let ok = 0, mal = 0;
const igual = (nombre, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log("  ❌ " + nombre + "  →  " + JSON.stringify(a) + "  (esperaba " + JSON.stringify(b) + ")"); } };
const enl = (url, extra = {}) => ({ titulo: "X", sub: "", url, icono: "arroba", principal: false, ...extra });
const urlDe = (url) => (limpiarLinks({ grupos: [{ titulo: "G", enlaces: [enl(url)] }] }).grupos[0].enlaces[0] || {}).url;

console.log("1) Solo enlaces https://");
igual("https normal", urlDe("https://twitch.tv/kyosumivt"), "https://twitch.tv/kyosumivt");
igual("http se quita", urlDe("http://twitch.tv/kyosumivt"), "");
igual("javascript: se quita", urlDe("javascript:alert(1)"), "");
igual("data: se quita", urlDe("data:text/html,hola"), "");
igual("con espacios dentro se quita", urlDe("https://a.com/x y"), "");
igual("con comillas se quita", urlDe('https://a.com/"onmouseover'), "");
igual("espacios alrededor se recortan", urlDe("  https://kyomerch.shop  "), "https://kyomerch.shop");
igual("demasiado largo se quita", urlDe("https://a.com/" + "x".repeat(300)), "");

console.log("2) Un solo principal, nunca +18");
const d = limpiarLinks({ grupos: [
  { titulo: "A", enlaces: [enl("https://a.com", { principal: true }), enl("https://b.com", { principal: true })] },
  { titulo: "B", adulto: true, enlaces: [enl("https://c.com", { principal: true })] },
] });
igual("primero marcado es el principal", d.grupos[0].enlaces.map((e) => e.principal), [true, false]);
igual("en +18 nunca hay principal", d.grupos[1].enlaces[0].principal, false);
const d2 = limpiarLinks({ grupos: [{ titulo: "+18", adulto: true, enlaces: [enl("https://c.com", { principal: true })] }, { titulo: "A", enlaces: [enl("https://a.com", { principal: true })] }] });
igual("+18 marcado no gasta el principal", d2.grupos[1].enlaces[0].principal, true);
igual("adulto solo si es true", limpiarLinks({ grupos: [{ titulo: "A", adulto: "si", enlaces: [enl("https://a.com")] }] }).grupos[0].adulto, false);

console.log("3) Límites y limpieza");
const muchos = limpiarLinks({ grupos: Array.from({ length: 20 }, () => ({ titulo: "G", enlaces: Array.from({ length: 30 }, () => enl("https://a.com")) })) });
igual("máximo de secciones", muchos.grupos.length, MAX_GRUPOS);
igual("máximo de enlaces por sección", muchos.grupos[0].enlaces.length, MAX_ENLACES);
const t = limpiarLinks({ frase: "a".repeat(500), codigo: { texto: "KYOSUMI".repeat(10), etiqueta: "x".repeat(99) }, grupos: [{ titulo: "t".repeat(99), enlaces: [enl("https://a.com", { titulo: "n".repeat(99), sub: "s".repeat(99), icono: "<svg>" })] }] });
igual("frase recortada", t.frase.length, 140);
igual("código recortado", t.codigo.texto.length, 20);
igual("etiqueta recortada", t.codigo.etiqueta.length, 40);
igual("título de sección recortado", t.grupos[0].titulo.length, 24);
igual("nombre recortado", t.grupos[0].enlaces[0].titulo.length, 30);
igual("texto pequeño recortado", t.grupos[0].enlaces[0].sub.length, 60);
igual("icono desconocido → enlace", t.grupos[0].enlaces[0].icono, "enlace");
igual("iconos conocidos se respetan", ICONOS.every((i) => limpiarLinks({ grupos: [{ enlaces: [enl("https://a.com", { icono: i })] }] }).grupos[0].enlaces[0].icono === i), true);
igual("caracteres de control fuera", limpiarLinks({ frase: "hola\u0000\u001b[31m mundo" }).frase, "hola  [31m mundo");
igual("enlaces vacíos se descartan", limpiarLinks({ grupos: [{ titulo: "G", enlaces: [{ titulo: "", url: "" }, enl("https://a.com")] }] }).grupos[0].enlaces.length, 1);
igual("código visible por defecto", limpiarLinks({}).codigo.ver, true);
igual("código oculto si ver=false", limpiarLinks({ codigo: { ver: false } }).codigo.ver, false);
igual("campos desconocidos fuera", Object.keys(limpiarLinks({ hack: 1, grupos: [{ titulo: "G", x: 1, enlaces: [enl("https://a.com", { y: 2 })] }] })).sort(), ["actualizado", "codigo", "frase", "grupos", "v"]);
igual("sin grupos no rompe", limpiarLinks(null).grupos, []);

console.log(mal ? "\n❌ " + mal + " pruebas fallan (" + ok + " pasan)" : "\n✅ Las " + ok + " pruebas pasan");
process.exit(mal ? 1 : 0);
