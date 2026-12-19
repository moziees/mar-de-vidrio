/* Seguridad del servidor de juego (salas de Forjas Party 3D, /ws/party).
   Un servidor de juego compartido no puede caerse porque un jugador mande mucho o mande mal:
   - tamaño máximo de mensaje, ritmo máximo por jugador y cierre del que abusa;
   - topes de conexiones, salas y jugadores por sala;
   - avatar, nombre, coordenadas y emotes saneados antes de reenviarlos a nadie;
   - identidad que da el servidor (nadie puede hacerse pasar por otro jugador);
   - solo páginas de la propia casa pueden abrir la conexión (Origin), y las conexiones muertas se cierran.
   Funciones puras: las pruebas las ejercitan sin arrancar el servidor. */
import { randomBytes } from "node:crypto";

export const PARTY_LIMITES = {
  bytesMensaje: 8 * 1024,          // un movimiento ocupa ~150 bytes; un avatar ~600
  conexiones: 400,                 // en todo el servidor
  /* Varias pestañas o una familia tras el mismo router. Para una fiesta en red local con muchos equipos
     detrás de un solo router: MDV_PARTY_POR_EQUIPO=40 al arrancar. */
  conexionesPorIp: Math.max(1, Math.min(400, Number(process.env.MDV_PARTY_POR_EQUIPO) || 12)),
  salas: 200,
  jugadoresPorSala: 32,
  mensajesPorSegundo: 30,          // ráfaga permitida; el ritmo sostenido es este mismo
  chatPorDiezSegundos: 6,
  avisosAntesDeCerrar: 3,          // veces que se pasa del ritmo antes de echarlo
  latidoMs: 25_000,                // ping; quien no responde al siguiente, fuera
  historialChat: 30,
} as const;

/* Cubo de fichas: rellena `porSegundo` fichas por segundo hasta `capacidad`. */
export class Cubo {
  private fichas: number;
  private ultimo: number;
  constructor(private capacidad: number, private porSegundo: number, ahora = Date.now()) {
    this.fichas = capacidad;
    this.ultimo = ahora;
  }
  tomar(ahora = Date.now()): boolean {
    this.fichas = Math.min(this.capacidad, this.fichas + ((ahora - this.ultimo) / 1000) * this.porSegundo);
    this.ultimo = ahora;
    if (this.fichas < 1) return false;
    this.fichas -= 1;
    return true;
  }
}

const COLOR = /^#[0-9a-fA-F]{3,8}$/;
const PALABRA = /^[A-Za-z0-9_-]{1,32}$/;
const AVATAR_ENUMS: Record<string, readonly string[]> = {
  finish: ["matte", "metallic", "chrome"],
  crestStyle: ["standard", "commander", "antenna", "crown"],
  backpackStyle: ["thruster", "reactor", "cape-pack", "none"],
};
const AVATAR_COLORES = ["armorColor", "accentColor", "visorColor", "skinColor", "hairColor"];
const AVATAR_PALABRAS = ["avatarStyle", "headStyle", "facePreset", "facialHair", "hairStyle", "accessory", "petKind"];

/* Solo los campos conocidos, con valores de forma conocida. Lo demás se descarta. */
export function sanearAvatar(raw: unknown): Record<string, string> {
  const a = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out: Record<string, string> = {
    armorColor: "#8fa3b8", accentColor: "#f5b942", visorColor: "#3cc8ff",
    finish: "metallic", crestStyle: "standard", backpackStyle: "thruster",
  };
  for (const k of AVATAR_COLORES) if (typeof a[k] === "string" && COLOR.test(a[k] as string)) out[k] = a[k] as string;
  for (const [k, vals] of Object.entries(AVATAR_ENUMS)) if (typeof a[k] === "string" && vals.includes(a[k] as string)) out[k] = a[k] as string;
  for (const k of AVATAR_PALABRAS) if (typeof a[k] === "string" && PALABRA.test(a[k] as string)) out[k] = a[k] as string;
  return out;
}

/* Texto visible para otros: sin caracteres de control ni marcas de dirección, recortado. */
export function sanearTexto(raw: unknown, max: number, porDefecto = ""): string {
  const t = String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
  return t || porDefecto;
}

export function numeroEn(raw: unknown, min: number, max: number, porDefecto = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : porDefecto;
}

export function sanearCodigoSala(raw: unknown): string {
  return String(raw || "FORJA1").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 12) || "FORJA1";
}

/* El servidor da la identidad. Se respeta la que trae el cliente solo si tiene la forma de las que da la
   propia forja y nadie de la sala la usa ya. */
export function idJugador(propuesto: unknown, enUso: Set<string>): string {
  const p = String(propuesto || "");
  if (/^p_[a-z0-9]{4,16}$/.test(p) && !enUso.has(p)) return p;
  let id = "";
  do id = "p_" + randomBytes(6).toString("hex"); while (enUso.has(id));
  return id;
}

/* Solo las páginas de la propia casa abren el socket: sin Origin (programas locales) o el mismo host local. */
export function origenPermitido(origin: string | undefined, host: string | undefined): boolean {
  if (!origin) return true;
  try {
    const o = new URL(origin);
    return (o.hostname === "127.0.0.1" || o.hostname === "localhost" || o.hostname === "[::1]") && o.host === host;
  } catch {
    return false;
  }
}
