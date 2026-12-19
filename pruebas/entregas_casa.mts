/* Lo lanza regresiones_mundo_ojos.cjs con tsx: genera la biblia de MundoForge y el informe de Ojos tal y como los
   entregan las forjas y devuelve los textos para que la prueba los revise. */
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const pf = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "PubliForge");
const { buildBibliaMundoMd, buildBibliaMundoHtml, buildInformeOjosHtml } = await import(pathToFileURL(path.join(pf, "src/engine/entregasCasa.ts")).href);
const e = (name: string, kind: string, owner: string, lore: string) => ({ id: name, name, kind, owner, value: "rasgo de " + name, lore, status: "pendiente" });
const mundo = {
  worldName: "Mar <Roto>",
  era: "Año 3",
  entries: [
    e("Lola Brisa", "personaje", "Gremio de Sal", "Capitana del Faro Norte."),
    e("Faro Norte", "lugar", "Lola Brisa", "Lo custodia el Gremio de Sal."),
    e("Gremio de Sal", "faccion", "", "Rivales de <script>alert(1)</script> la Corona."),
    e("Faro", "artefacto", "", "Una lámpara cualquiera."),
  ],
};
const vacio = { worldName: "", era: "", entries: [] };
console.log(JSON.stringify({
  md: buildBibliaMundoMd(mundo, "X"),
  html: buildBibliaMundoHtml(mundo, "X"),
  htmlVacio: buildBibliaMundoHtml(vacio, "Sin nombre"),
  informe: buildInformeOjosHtml({ titulo: "Prueba", metricas: { diffPct: 7.5, mae: 3.1 }, contraste: { texto: "#777777", fondo: "#ffffff", ratio: 4.48 } }),
}));
