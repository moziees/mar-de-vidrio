/* Los juegos 3D exportados llevan su motor (three.js de la casa) dentro del propio .html: nada de CDN. */
import { recursoForjas } from "./mdvHost";

type ConFuente = { __MDV_THREE_FUENTE__?: string };
let carga: Promise<void> | null = null;
let mapa = "";

/* Se pide al montar las forjas: cuando el usuario pulse «Exportar», ya está. */
export function precargarThreeCasa(): Promise<void> {
  if ((globalThis as ConFuente).__MDV_THREE_FUENTE__) return Promise.resolve();
  if (carga) return carga;
  carga = new Promise<void>((ok, mal) => {
    const s = document.createElement("script");
    s.src = recursoForjas("assets/three-casa.js");
    s.onload = () => ok();
    s.onerror = () => { carga = null; mal(new Error("Falta assets/three-casa.js en las forjas compiladas")); };
    document.head.appendChild(s);
  });
  return carga;
}

function base64Utf8(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  return btoa(bin);
}

/* <script type="importmap"> con three.js dentro: el juego hace `import * as THREE from 'three'`. */
export function importMapThreeCasa(): string {
  if (mapa) return mapa;
  const fuente = (globalThis as ConFuente).__MDV_THREE_FUENTE__;
  if (!fuente) {
    void precargarThreeCasa();
    throw new Error("El motor 3D de la casa aún se está cargando. Vuelve a pulsar Exportar en un momento.");
  }
  const url = "data:text/javascript;base64," + base64Utf8(fuente);
  mapa = '<script type="importmap">\n' + JSON.stringify({ imports: { three: url } }) + "\n</script>";
  return mapa;
}
