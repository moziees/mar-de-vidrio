/* Entregables de MundoForge (biblia del mundo) y Ojos (informe de calidad).
   Un solo sitio que los escribe: la forja, el kit de exportación y la obra completa de Campaña usan lo mismo.
   Todo sale autónomo: se abre con doble clic, sin servidor ni Internet. */
import type { MundoEntry } from "../types/studio";

export interface MundoBiblia {
  worldName: string;
  era: string;
  entries: MundoEntry[];
}

const TIPOS: { kind: MundoEntry["kind"]; titulo: string; uno: string }[] = [
  { kind: "personaje", titulo: "Personajes", uno: "personaje" },
  { kind: "lugar", titulo: "Lugares", uno: "lugar" },
  { kind: "faccion", titulo: "Facciones", uno: "facción" },
  { kind: "artefacto", titulo: "Artefactos", uno: "artefacto" },
  { kind: "regla", titulo: "Reglas del mundo", uno: "regla" },
];

const esc = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ancla = (e: MundoEntry, i: number) =>
  "f-" + (String(e.name || "ficha").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ficha") + "-" + i;

function grupos(mundo: MundoBiblia) {
  return TIPOS.map((t) => ({ ...t, fichas: mundo.entries.map((e, i) => ({ e, i })).filter(({ e }) => e.kind === t.kind) })).filter(
    (g) => g.fichas.length > 0
  );
}

/* Biblia en Markdown: índice por tipo y cada ficha completa. */
export function buildBibliaMundoMd(mundo: MundoBiblia, tituloPorDefecto = "Mundo"): string {
  const titulo = mundo.worldName || tituloPorDefecto;
  const gs = grupos(mundo);
  const lineas: string[] = [`# ${titulo}`, ""];
  if (mundo.era) lineas.push(`*${mundo.era}*`, "");
  const cuenta = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
  lineas.push(`${cuenta(mundo.entries.length, "ficha", "fichas")} · ${gs.map((g) => cuenta(g.fichas.length, g.uno, g.titulo.toLowerCase())).join(" · ")}`, "", "## Índice", "");
  for (const g of gs) {
    lineas.push(`- **${g.titulo}:** ${g.fichas.map(({ e }) => e.name).join(", ")}`);
  }
  for (const g of gs) {
    lineas.push("", `## ${g.titulo}`, "");
    for (const { e } of g.fichas) {
      lineas.push(`### ${e.name}`, "");
      if (e.owner) lineas.push(`- **Pertenece a:** ${e.owner}`);
      if (e.value) lineas.push(`- **Rasgo:** ${e.value}`);
      lineas.push(`- **Estado:** ${e.status === "integrado" ? "integrado en la obra" : "pendiente"}`, "");
      if (e.lore) lineas.push(e.lore, "");
    }
  }
  return lineas.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
}

/* Biblia web: índice lateral, buscador, nombres de otras fichas enlazados y lista para imprimir. */
export function buildBibliaMundoHtml(mundo: MundoBiblia, tituloPorDefecto = "Mundo"): string {
  const titulo = mundo.worldName || tituloPorDefecto;
  const gs = grupos(mundo);
  /* Enlaza en el texto los nombres de las demás fichas (los más largos primero, para no partir nombres). */
  const nombres = mundo.entries
    .map((e, i) => ({ nombre: String(e.name || "").trim(), id: ancla(e, i) }))
    .filter((n) => n.nombre.length >= 3)
    .sort((a, b) => b.nombre.length - a.nombre.length);
  const enlazar = (texto: string, propio: string) => {
    let html = esc(texto);
    const marcas: string[] = [];
    for (const n of nombres) {
      const patron = new RegExp(`(^|[^\\p{L}\\p{N}])(${esc(n.nombre).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?![\\p{L}\\p{N}])`, "gu");
      html = html.replace(patron, (_m, antes: string, nombre: string) => {
        /* El nombre de la propia ficha no se enlaza, pero se protege: así «Faro» no enlaza dentro de «Faro Norte». */
        marcas.push(n.id === propio ? nombre : `<a href="#${n.id}">${nombre}</a>`);
        return `${antes}\u0000${marcas.length - 1}\u0000`;
      });
    }
    return html.replace(/\u0000(\d+)\u0000/g, (_m, k: string) => marcas[Number(k)]).replace(/\n/g, "<br>");
  };
  const indice = gs
    .map((g) => `<h3>${esc(g.titulo)} <small>${g.fichas.length}</small></h3><ul>${g.fichas.map(({ e, i }) => `<li><a href="#${ancla(e, i)}">${esc(e.name)}</a></li>`).join("")}</ul>`)
    .join("");
  const fichas = gs
    .map(
      (g) =>
        `<section><h2>${esc(g.titulo)}</h2>${g.fichas
          .map(({ e, i }) => {
            const id = ancla(e, i);
            const datos = [e.owner ? `<dt>Pertenece a</dt><dd>${enlazar(e.owner, id)}</dd>` : "", e.value ? `<dt>Rasgo</dt><dd>${enlazar(e.value, id)}</dd>` : ""].join("");
            return `<article id="${id}" data-busca="${esc((e.name + " " + e.owner + " " + e.value + " " + e.lore).toLowerCase())}"><h3>${esc(e.name)} <span class="tipo">${esc(g.uno)}</span>${e.status === "integrado" ? ' <span class="ok">integrado</span>' : ""}</h3>${datos ? `<dl>${datos}</dl>` : ""}${e.lore ? `<p>${enlazar(e.lore, id)}</p>` : ""}</article>`;
          })
          .join("")}</section>`
    )
    .join("");
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)} · Biblia del mundo</title>
<style>
:root{--f:#101217;--s:#181b22;--b:#2a2f3a;--t:#eceef2;--m:#9aa3b2;--a:#c8a464}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,sans-serif;background:var(--f);color:var(--t);display:grid;grid-template-columns:270px 1fr;min-height:100vh}
nav{position:sticky;top:0;height:100vh;overflow:auto;padding:20px;background:var(--s);border-right:1px solid var(--b)}
nav h1{font-size:20px;margin:0 0 4px}nav .era{color:var(--m);font-style:italic;margin:0 0 14px}
nav input{width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--b);background:var(--f);color:var(--t);font:inherit}
nav h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--a);margin:18px 0 4px}nav h3 small{color:var(--m)}
nav ul{list-style:none;margin:0;padding:0}nav li a{display:block;padding:2px 0;color:var(--t);text-decoration:none}nav li a:hover{color:var(--a)}
main{padding:32px 40px;max-width:860px}h2{color:var(--a);border-bottom:1px solid var(--b);padding-bottom:6px;margin-top:36px}
article{background:var(--s);border:1px solid var(--b);border-radius:8px;padding:16px 20px;margin:14px 0}article:target{border-color:var(--a)}
article h3{margin:0 0 8px}.tipo,.ok{font-size:12px;font-weight:500;padding:2px 8px;border-radius:99px;border:1px solid var(--b);color:var(--m);vertical-align:middle}.ok{color:#7ed99c;border-color:#2f5d3c}
dl{display:grid;grid-template-columns:auto 1fr;gap:2px 14px;margin:0 0 8px}dt{color:var(--m)}dd{margin:0}p{margin:0}a{color:var(--a)}
.oculto{display:none}.vacio{color:var(--m)}
@media (max-width:760px){body{display:block}nav{position:static;height:auto}main{padding:20px}}
@media print{body{display:block;background:#fff;color:#000}nav{display:none}article{break-inside:avoid;background:#fff;border-color:#bbb}h2,a{color:#000}}
</style></head><body>
<nav><h1>${esc(titulo)}</h1>${mundo.era ? `<p class="era">${esc(mundo.era)}</p>` : ""}
<input type="search" id="busca" placeholder="Buscar en la biblia…" aria-label="Buscar en la biblia">
${indice || '<p class="vacio">Sin fichas todavía.</p>'}</nav>
<main>${fichas || '<p class="vacio">Esta biblia aún no tiene fichas.</p>'}<p id="nada" class="vacio oculto">Ninguna ficha coincide con la búsqueda.</p></main>
<script>
var b=document.getElementById('busca');b.addEventListener('input',function(){var q=b.value.trim().toLowerCase(),n=0;
document.querySelectorAll('article').forEach(function(a){var si=!q||a.getAttribute('data-busca').indexOf(q)>=0;a.classList.toggle('oculto',!si);if(si)n++;});
document.querySelectorAll('main section').forEach(function(s){s.classList.toggle('oculto',!s.querySelector('article:not(.oculto)'));});
document.getElementById('nada').classList.toggle('oculto',n>0);});
</script></body></html>`;
}

export interface InformeOjos {
  titulo: string;
  imagenA?: string; // data URL
  imagenB?: string; // data URL
  mapaDiferencias?: string; // data URL
  metricas?: { diffPct: number; mae: number } | null;
  contraste: { texto: string; fondo: string; ratio: number };
}

/* Informe de calidad de Ojos: comparación A/B con mapa de diferencias y veredicto de contraste WCAG. */
export function buildInformeOjosHtml(inf: InformeOjos): string {
  const r = inf.contraste.ratio;
  const veredicto = (min: number) => (r >= min ? '<b class="si">CUMPLE</b>' : '<b class="no">NO CUMPLE</b>');
  const m = inf.metricas;
  const lecturaDiff = !m
    ? "Sin comparación: carga dos imágenes en Ojos para medir las diferencias."
    : m.diffPct === 0
      ? "Las dos imágenes son iguales a efectos visuales."
      : m.diffPct < 1
        ? "Cambios mínimos: casi idénticas."
        : m.diffPct < 10
          ? "Cambios localizados: revisa las zonas marcadas en rojo."
          : "Cambios grandes: son versiones claramente distintas.";
  const img = (src: string | undefined, alt: string) => (src ? `<figure><img src="${src}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></figure>` : "");
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Informe de calidad · ${esc(inf.titulo)}</title>
<style>
body{margin:0;font:15px/1.6 system-ui,sans-serif;background:#f6f7f9;color:#15171c}main{max-width:960px;margin:0 auto;padding:32px 24px}
h1{margin:0 0 4px}.sub{color:#5b6372;margin:0 0 24px}section{background:#fff;border:1px solid #dde1e8;border-radius:10px;padding:20px 24px;margin:0 0 18px}
h2{margin:0 0 12px;font-size:18px}.fila{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
figure{margin:0}figure img{width:100%;border:1px solid #dde1e8;border-radius:6px;background:#fff}figcaption{font-size:13px;color:#5b6372}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #eceff3}.si{color:#17803d}.no{color:#c0262d}
.muestra{padding:18px;border-radius:8px;font-size:20px;margin:0 0 12px}@media print{body{background:#fff}section{break-inside:avoid}}
</style></head><body><main>
<h1>Informe de calidad</h1><p class="sub">${esc(inf.titulo)} · Ojos de Mar de Vidrio · ${esc(new Date().toLocaleString("es-ES"))}</p>
<section><h2>Comparación visual A / B</h2>
${m ? `<table><tr><th>Píxeles que cambian</th><td>${m.diffPct}%</td></tr><tr><th>Diferencia media (MAE)</th><td>${m.mae}%</td></tr></table><p>${esc(lecturaDiff)}</p>` : `<p>${esc(lecturaDiff)}</p>`}
<div class="fila">${img(inf.imagenA, "Imagen A")}${img(inf.imagenB, "Imagen B")}${img(inf.mapaDiferencias, "Mapa de diferencias (rojo = cambia)")}</div></section>
<section><h2>Contraste de color (WCAG 2.1)</h2>
<div class="muestra" style="color:${esc(inf.contraste.texto)};background:${esc(inf.contraste.fondo)}">Texto de ejemplo · Aa Bb 123</div>
<table><tr><th>Texto / fondo</th><td>${esc(inf.contraste.texto)} sobre ${esc(inf.contraste.fondo)}</td></tr>
<tr><th>Relación de contraste</th><td>${r.toFixed(2)} : 1</td></tr>
<tr><th>AA texto normal (4,5:1)</th><td>${veredicto(4.5)}</td></tr><tr><th>AA texto grande (3:1)</th><td>${veredicto(3)}</td></tr>
<tr><th>AAA texto normal (7:1)</th><td>${veredicto(7)}</td></tr></table></section>
</main></body></html>`;
}
