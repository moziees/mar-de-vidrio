/* Forjas dentro de Mar de Vidrio: se montan en la propia página (Shadow DOM para que los estilos
   de las forjas y los de Mar de Vidrio no se pisen). Sin iframes, sin ventanas nuevas, sin segundo servidor. */
import { createRoot, type Root } from "react-dom/client";
import App from "./App";
import cssForjas from "./index.css?inline";
import type { StudioMode } from "./types/studio";
import { precargarThreeCasa } from "./engine/threeCasa";

/* Las variables del tema viven en el anfitrión del Shadow DOM, no en <html> de Mar de Vidrio. */
function cssParaSombra(css: string): string {
  return css
    .replace(/\[data-ui-theme=("?)([\w-]+)\1\]/g, ":host([data-ui-theme=$2])")
    .replace(/:root/g, ":host")
    .replace(/#root\b/g, "#mdv-forjas-raiz");
}

/* Las reglas @property no funcionan dentro de un Shadow DOM: se registran una vez en el documento.
   Solo declaran valores iniciales de variables --tw-*; no cambian ningún estilo de Mar de Vidrio. */
function registrarPropiedades(css: string) {
  if (document.getElementById("mdv-forjas-propiedades")) return;
  const reglas = css.match(/@property\s+--[\w-]+\s*\{[^}]*\}/g) || [];
  const estilo = document.createElement("style");
  estilo.id = "mdv-forjas-propiedades";
  estilo.textContent = reglas.join("\n");
  document.head.appendChild(estilo);
}

let raiz: Root | null = null;
let contenedorActual: HTMLElement | null = null;

function montar(contenedor: HTMLElement, modo: StudioMode = "hub") {
  if (raiz && contenedorActual === contenedor) {
    cambiarForja(modo);
    return;
  }
  registrarPropiedades(cssForjas);
  void precargarThreeCasa().catch(() => {});
  const sombra = contenedor.shadowRoot ?? contenedor.attachShadow({ mode: "open" });
  sombra.innerHTML = "";
  const estilo = document.createElement("style");
  /* Colores de Mar de Vidrio (fondo de la skin activa, texto, borde y acento): regla sin capa, gana al tema propio. */
  const colores =
    ":host{--ui-bg:var(--bg-app);--ui-surface:var(--bg-app);--ui-surface-2:var(--bg-hover);--ui-border:var(--border);" +
    "--ui-ink:var(--text-main);--ui-muted:var(--text-muted);--ui-accent:var(--accent);--ui-accent-ink:var(--accent-ink,#fff);" +
    "display:block;height:100%;min-height:0;color:var(--ui-ink)}#mdv-forjas-raiz{height:100%}";
  estilo.textContent = cssParaSombra(cssForjas) + "\n" + colores;
  const nodo = document.createElement("div");
  nodo.id = "mdv-forjas-raiz";
  sombra.append(estilo, nodo);
  raiz = createRoot(nodo);
  contenedorActual = contenedor;
  raiz.render(<App modoInicial={modo} temaEn={contenedor} />);
}

function cambiarForja(modo: StudioMode) {
  window.dispatchEvent(new CustomEvent("mdv-forja-modo", { detail: modo }));
}

(globalThis as unknown as { MDVForjas: unknown }).MDVForjas = { montar, cambiarForja };
