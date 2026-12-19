/* De una idea a la obra entregada: un solo .zip con todo lo que crean las forjas a partir del mismo brief.
   Cada pieza funciona sola (sin servidor ni Internet) y el LEEME dice con franqueza qué escribió la IA y qué
   viene de plantilla porque esa parte falló. */
import JSZip from "jszip";
import { renderGraphicSlide } from "./canvasRenderer";
import {
  buildMotorWebappHtml,
  buildNarraForgeInteractiveBookHtml,
  vozDeLaCasaParaLibro,
  buildOficioDocumentHtml,
  buildSrt,
  buildTiempoCalendarIcs,
  buildWebtoonReaderHtml,
  canvasToPngBlob,
  downloadBlob,
  slugifyName,
} from "./exporters";
import { synthesizeSequencerPatternWav } from "./musicSynth";
import { buildBibliaMundoHtml, buildBibliaMundoMd } from "./entregasCasa";
import { buildStandalone2DHtml } from "./pixel2dExport";
import { buildStandaloneCalcoHtml } from "../components/CalcoForgeStudio";
import { defaultCalcoEpisode, defaultForgeSuite, defaultPixel2D } from "../data/presets";
import type { MediaAsset, PubliForgeProject } from "../types/studio";

export interface PasoObra {
  id: string;
  forja: string;
  estado: "espera" | "haciendo" | "ok" | "fallo" | "omitido";
  detalle?: string;
}

export interface InformeObra {
  idea: string;
  modelo: string;
  pasos: PasoObra[];
  /* El brief era el de una plantilla de ejemplo: su marca y su público no son del usuario y no se ponen. */
  briefDePlantilla?: boolean;
}

const ESTADO: Record<PasoObra["estado"], string> = {
  espera: "sin hacer",
  haciendo: "a medias",
  ok: "escrito por la IA",
  fallo: "PLANTILLA (la IA falló)",
  omitido: "plantilla (no pedido a la IA)",
};

export async function construirObraCompletaZip(
  project: PubliForgeProject,
  mediaMap: Map<string, MediaAsset>,
  informe: InformeObra,
  avance?: (msg: string) => void
): Promise<{ blob: Blob; nombre: string; archivos: string[] }> {
  const forges = project.forges ?? defaultForgeSuite();
  /* Si el usuario escribió una idea, la obra se llama como su idea (lo que va antes de «:» o del primer punto). */
  const deIdea = informe.idea.split(/[:.\n]/)[0].trim().slice(0, 60);
  const titulo = deIdea || project.brief.name || forges.narraforge.title || "Obra";
  const base = slugifyName(titulo, "obra");
  const marca = informe.briefDePlantilla ? "" : project.brief.brand;
  const publico = informe.briefDePlantilla ? "" : project.brief.audience;
  const zip = new JSZip();
  const archivos: string[] = [];
  const poner = (ruta: string, dato: string | Blob) => { zip.file(ruta, dato); archivos.push(ruta); };

  avance?.("Carrusel: dibujando cada lámina…");
  const slides = project.graphic.slides || [];
  for (let i = 0; i < slides.length; i++) {
    const lienzo = document.createElement("canvas");
    renderGraphicSlide(lienzo, project, slides[i], mediaMap);
    poner(`01-carrusel/lamina-${String(i + 1).padStart(2, "0")}.png`, await canvasToPngBlob(lienzo));
  }

  avance?.("Libro interactivo…");
  poner("02-libro.html", buildNarraForgeInteractiveBookHtml(forges.narraforge, marca || titulo, await vozDeLaCasaParaLibro(forges.narraforge, avance)));

  avance?.("Cómic webtoon…");
  poner("03-comic-webtoon.html", await buildWebtoonReaderHtml(project, mediaMap));

  avance?.("Animación CalcoForge…");
  poner("04-animacion-calco.html", buildStandaloneCalcoHtml(forges.calcoforge ?? defaultCalcoEpisode(), project.pixel2d?.sprites ?? []));

  avance?.("Banda sonora…");
  poner("05-banda-sonora.wav", synthesizeSequencerPatternWav(forges.music).wavBlob);

  avance?.("Juego 2D jugable…");
  poner("06-juego-2d.html", buildStandalone2DHtml(project.pixel2d ?? defaultPixel2D()));

  avance?.("Web y documentos de trabajo…");
  poner("07-web.html", buildMotorWebappHtml(forges.motor));
  poner("08-presupuesto.html", buildOficioDocumentHtml(forges.oficio));
  poner("09-calendario.ics", buildTiempoCalendarIcs(forges.tiempo.events));
  const copys = project.networkCopies
    .map((c) => `=== ${c.network} ===\nGANCHO: ${c.hook}\nCUERPO: ${c.body}\nCTA: ${c.cta}\nHASHTAGS: ${c.hashtags}\n`)
    .join("\n");
  poner("10-copys-redes.txt", copys || (informe.briefDePlantilla ? `${titulo}\n${informe.idea}\n` : `${titulo}\n${project.brief.valueProp}\n${project.brief.cta}\n`));
  poner("11-subtitulos.srt", buildSrt(slides));
  poner("12-biblia-del-mundo.md", buildBibliaMundoMd(forges.mundo, titulo));
  poner("13-biblia-del-mundo.html", buildBibliaMundoHtml(forges.mundo, titulo));

  const filas = informe.pasos.map((p) => `  ${p.estado === "ok" ? "✔" : p.estado === "fallo" ? "✘" : "·"} ${p.forja.padEnd(16)} ${ESTADO[p.estado]}${p.detalle ? " — " + p.detalle : ""}`);
  const leeme = [
    `OBRA COMPLETA · ${titulo}`,
    `Creada con las forjas de Mar de Vidrio el ${new Date().toLocaleString("es-ES")}`,
    "",
    "IDEA DE PARTIDA",
    "  " + (informe.idea || project.brief.product || "(sin idea escrita: se usó el brief)"),
    `  Marca/autor: ${marca || titulo} · Público: ${publico || "el que describe la idea"}`,
    "",
    `QUIÉN HIZO CADA PARTE (modelo: ${informe.modelo || "el activo en Mar de Vidrio"})`,
    ...filas,
    "",
    "ARCHIVOS (todos funcionan solos, sin Internet: ábrelos con doble clic)",
    ...archivos.map((a) => "  " + a),
    "",
    "PUBLICAR",
    "  - Los .html se suben tal cual a itch.io, GitHub Pages o Netlify Drop, o se entregan en USB.",
    "  - 08-presupuesto.html: ábrelo y usa Imprimir → Guardar como PDF. Revisa tus datos fiscales reales antes de enviarlo.",
    "  - 09-calendario.ics: impórtalo en tu calendario.",
    "  - Revisa siempre lo que escribió la IA antes de publicarlo: la responsabilidad de lo publicado es tuya.",
  ].join("\n");
  zip.file("00-LEEME.txt", leeme);
  archivos.unshift("00-LEEME.txt");

  avance?.("Comprimiendo la obra…");
  const blob = await zip.generateAsync({ type: "blob" });
  const nombre = `${base}-obra-completa.zip`;
  downloadBlob(blob, nombre);
  return { blob, nombre, archivos };
}
