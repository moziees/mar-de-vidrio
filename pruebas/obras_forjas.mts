/* Lo lanza regresiones_obras_forjas.cjs con tsx: genera el juego de cada género (2D y 3D) y la Plaza de
   Forjas Party 3D tal y como los exporta la forja, y comprueba que cada .html es una obra completa y autónoma. */
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const pf = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "PubliForge");
const desde = (r: string) => import(pathToFileURL(path.join(pf, r)).href);
const { createRequire } = await import("module");
const { transformSync } = createRequire(path.join(pf, "package.json"))("esbuild");
(globalThis as any).__MDV_THREE_FUENTE__ = "export const REVISION='casa';";
const { GAME2D_GENRE_CATALOG, GAME3D_GENRE_CATALOG } = await desde("src/data/catalogs.ts");
const { defaultPixel2D, defaultGame3D, defaultForjasParty } = await desde("src/data/presets.ts");
const { buildStandalone2DHtml } = await desde("src/engine/pixel2dExport.ts");
const { buildStandaloneGame3DHtml } = await desde("src/engine/game3dEngine.ts");
const { buildStandaloneForjasPartyHtml } = await desde("src/engine/forjasParty3d.ts");
const fallos: string[] = [];
function revisar(nombre: string, html: string, es3d: boolean) {
  if (!/<\/html>\s*$/i.test(html)) fallos.push(nombre + ": el .html no termina en </html>");
  const fuera = html.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+|from\s+["']https?:\/\/[^"']+|["']https?:\/\/(?:unpkg|cdn|esm\.sh|ga\.jspm)[^"']*/gi);
  if (fuera) fallos.push(nombre + ": sale a Internet: " + fuera.slice(0, 2).join(" · "));
  if (es3d && !/<script type="importmap">\s*\{"imports":\{"three":"data:text\/javascript;base64,/.test(html)) fallos.push(nombre + ": no lleva dentro el motor 3D de la casa");
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    if (/type\s*=\s*["'](importmap|application\/json|text\/plain)/i.test(attrs)) continue;
    try { transformSync(m[2], { loader: "js", format: /module/.test(attrs) ? "esm" : undefined, logLevel: "silent" }); }
    catch (e: any) { fallos.push(nombre + ": código roto · " + String(e.errors?.[0]?.text || e.message).slice(0, 120)); }
  }
}
for (const kit of GAME2D_GENRE_CATALOG) revisar("2D " + kit.mode, buildStandalone2DHtml(kit.build(defaultPixel2D())), false);
for (const kit of GAME3D_GENRE_CATALOG) revisar("3D " + kit.spec.mode, buildStandaloneGame3DHtml({ ...defaultGame3D(), ...kit.spec }), true);
revisar("Forjas Party 3D", buildStandaloneForjasPartyHtml(defaultForjasParty()), true);
console.log(JSON.stringify({ juegos2d: GAME2D_GENRE_CATALOG.length, juegos3d: GAME3D_GENRE_CATALOG.length, fallos }));
