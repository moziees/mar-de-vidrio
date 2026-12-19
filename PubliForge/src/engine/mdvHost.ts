/* Puente directo con Mar de Vidrio: las forjas se montan dentro de su página (sin ventanas, sin iframes,
   sin segundo servidor). Mar de Vidrio publica window.__MDV_FORJAS__ antes de montar. */
export interface MdvForjasHost {
  pedirIA: (system: string, prompt: string, signal?: AbortSignal) => Promise<string>;
  modeloActivo?: () => string;
  aplicarEnvoltorio?: (envelope: Record<string, unknown>) => void;
  urlMarDeVidrio?: string;
  /* Carpeta de los recursos compilados de las forjas, vista desde la página de Mar de Vidrio. */
  baseForjas?: string;
  /* Sesión de la terminal local que Mar de Vidrio ya recogió del lanzador. */
  tokenTerminal?: () => string;
  /* Abre «Motores y modelos» de Mar de Vidrio (el único sitio donde se elige la IA). */
  abrirMotores?: () => void;
  /* Voz de la casa (la que tengas elegida en Mar de Vidrio): devuelve un WAV en base64. */
  locutar?: (texto: string) => Promise<string>;
  /* Terminal de la casa: las órdenes de las IAs pasan por el Escudo de Mar de Vidrio (el único permiso). */
  terminal?: {
    estado: () => Promise<{ activa: boolean; raiz?: string; error?: string }>;
    ejecutar: (cmd: string, opts: { origen: "usuario" | "ia"; cwd?: string }) => Promise<{ output: string; exitCode: string }>;
    parar: () => Promise<void>;
    escudo: () => string;
  };
  /* Lo que el estudio abierto ofrece a las IAs de Mar de Vidrio (lo publica App al montarse). */
  estudio?: MdvEstudioPuente;
}

export interface MdvEstudioPuente {
  modo: () => string;
  irA: (modo: string) => void;
  secciones: () => string[];
  leer: (seccion?: string) => unknown;
  cambiar: (seccion: string, datos: Record<string, unknown>) => string;
  accion: (accion: string) => void;
  juego2d: (genero: string) => string;
  juego3d: (genero: string) => string;
  generos2d: () => { modo: string; nombre: string }[];
  generos3d: () => { modo: string; nombre: string }[];
}

export function mdvHost(): MdvForjasHost | null {
  const h = (globalThis as unknown as { __MDV_FORJAS__?: MdvForjasHost }).__MDV_FORJAS__;
  return h && typeof h.pedirIA === "function" ? h : null;
}

export function dentroDeMarDeVidrio(): boolean {
  return mdvHost() !== null;
}

/* Dirección del Mar de Vidrio real (nunca una copia). */
export function urlMarDeVidrio(): string {
  return mdvHost()?.urlMarDeVidrio || "/mar-de-vidrio/Mar_de_Vidrio.html";
}

/* Recursos propios de las forjas (router, config): desde Mar de Vidrio se piden a su carpeta compilada. */
export function recursoForjas(ruta: string): string {
  const base = mdvHost()?.baseForjas;
  return base ? base.replace(/\/?$/, "/") + ruta : "/" + ruta;
}
