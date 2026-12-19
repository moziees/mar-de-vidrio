/**
 * audioLectura.ts — Lectura de audio SIN reproducir.
 *
 * Objetivo: cargar un archivo de audio (wav/mp3/ogg/m4a...), decodificarlo con
 * AudioContext.decodeAudioData() y devolver la información necesaria para
 * sincronizar subtítulos y montar escenas 2D, SIN emitir sonido.
 *
 * No crea ningún AudioBufferSourceNode ni llama a .start(). El AudioContext se
 * usa solo para decodificar y se cierra al terminar, de modo que navegador no
 * reproduce nada.
 */

/** Pista de audio ya decodificada en memoria, lista para usar en una escena. */
export interface AudioLeido {
  nombre: string;
  mime: string;
  /** Duración exacta en segundos. */
  duracion: number;
  sampleRate: number;
  numeroCanales: number;
  /** Picos por ventana (0..1), útil para forma de onda o detección de silencio. */
  picos: Float32Array;
  /** Amplitud media (RMS 0..1) por ventana. */
  rms: Float32Array;
  /** Segundos que cubre cada ventana de picos/rms. */
  segundosPorVentana: number;
  /** Número de ventanas. */
  ventanas: number;
  /** Límites aproximados de voz/actividad detectados por energía. */
  segmentos: Array<{ inicio: number; fin: number }>;
}

export interface AudioLeidoConBuffer extends AudioLeido {
  /** Buffer decodificado completo (no se reproduce; solo datos). */
  buffer: AudioBuffer;
}

/** Contexto temporal minimizado: se usa solo para decodificar. */
function crearContexto(): AudioContext {
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new AC();
}

/** Convierte un File a un AudioBuffer decodificado (sin reproducir). */
export async function leerArchivoAudio(file: File): Promise<AudioLeidoConBuffer> {
  const arrayBuffer = await file.arrayBuffer();
  const ctx = crearContexto();
  try {
    const buffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const analisis = analizarBuffer(buffer);
    return {
      ...analisis,
      nombre: file.name,
      mime: file.type || "application/octet-stream",
      buffer,
    };
  } finally {
    // Cerrar el contexto asegura que no hay reproducción ni recursos colgando.
    void ctx.close().catch(() => {});
  }
}

/** Decodifica un ArrayBuffer ya cargado (sin File), sin reproducir. */
export async function leerBufferAudio(
  arrayBuffer: ArrayBuffer,
  nombre = "audio",
  mime = "application/octet-stream",
): Promise<AudioLeidoConBuffer> {
  const ctx = crearContexto();
  try {
    const buffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const analisis = analizarBuffer(buffer);
    return { ...analisis, nombre, mime, buffer };
  } finally {
    void ctx.close().catch(() => {});
  }
}

/**
 * Analiza un AudioBuffer sin reproducirlo: calcula picos, RMS y segmentos de
 * energía (voz/silencio). El tamaño de ventana se ajusta para obtener ~por
 * defecto 100 ventanas por segundo (resolución suficiente para subtítulos).
 */
export function analizarBuffer(buffer: AudioBuffer, ventanasPorSegundo = 50): AudioLeido {
  const longitud = buffer.length;
  const numeroCanales = buffer.numberOfChannels;
  const segundosPorVentana = 1 / Math.max(1, ventanasPorSegundo);
  const ventanas = Math.max(1, Math.ceil(buffer.duration / segundosPorVentana));
  const framesPorVentana = Math.max(1, Math.floor(longitud / ventanas));

  // Mezcla a mono para el análisis (sin reproducir).
  const mezcla = new Float32Array(longitud);
  for (let c = 0; c < numeroCanales; c++) {
    const canal = buffer.getChannelData(c);
    for (let i = 0; i < longitud; i++) mezcla[i] += canal[i];
  }
  const divisor = 1 / Math.max(1, numeroCanales);

  const picos = new Float32Array(ventanas);
  const rms = new Float32Array(ventanas);

  for (let v = 0; v < ventanas; v++) {
    const desde = v * framesPorVentana;
    const hasta = Math.min(longitud, desde + framesPorVentana);
    let pico = 0;
    let suma = 0;
    for (let i = desde; i < hasta; i++) {
      const m = Math.abs(mezcla[i] * divisor);
      if (m > pico) pico = m;
      suma += m * m;
    }
    const n = Math.max(1, hasta - desde);
    picos[v] = Math.min(1, pico);
    rms[v] = Math.min(1, Math.sqrt(suma / n));
  }

  return {
    nombre: "",
    mime: "",
    duracion: buffer.duration,
    sampleRate: buffer.sampleRate,
    numeroCanales,
    picos,
    rms,
    segundosPorVentana,
    ventanas,
    segmentos: detectarSegmentos(rms, segundosPorVentana),
  };
}

/**
 * Detecta tramos con energía (voz/música) frente a silencio, usando el RMS.
 * Umbral adaptativo: la mitad de la media y un mínimo absoluto.
 */
export function detectarSegmentos(
  rms: Float32Array,
  segundosPorVentana: number,
  umbral = -1,
): Array<{ inicio: number; fin: number }> {
  if (rms.length === 0) return [];
  let media = 0;
  for (let i = 0; i < rms.length; i++) media += rms[i];
  media /= rms.length;
  const corte = umbral >= 0 ? umbral : Math.max(0.01, media * 0.5);

  const segmentos: Array<{ inicio: number; fin: number }> = [];
  let enMarcha = false;
  let inicio = 0;
  for (let i = 0; i < rms.length; i++) {
    const activo = rms[i] >= corte;
    if (activo && !enMarcha) {
      enMarcha = true;
      inicio = i;
    } else if (!activo && enMarcha) {
      enMarcha = false;
      // Ignorar microtramos menores a 3 ventanas.
      if (i - inicio >= 3) {
        segmentos.push({
          inicio: inicio * segundosPorVentana,
          fin: i * segundosPorVentana,
        });
      }
    }
  }
  if (enMarcha) {
    segmentos.push({
      inicio: inicio * segundosPorVentana,
      fin: rms.length * segundosPorVentana,
    });
  }
  return segmentos;
}

/**
 * Convierte los segmentos detectados en subtítulos por duración, repartiendo
 * el texto linealmente si se proporciona. No reproduce audio.
 */
export function segmentosASubtitulos(
  segmentos: Array<{ inicio: number; fin: number }>,
  texto?: string,
): Array<{ inicio: number; fin: number; texto: string }> {
  if (!texto) {
    return segmentos.map((s, i) => ({
      inicio: s.inicio,
      fin: s.fin,
      texto: `Subtítulo ${i + 1}`,
    }));
  }
  const palabras = texto.trim().split(/\s+/);
  const total = Math.max(1, segmentos.length);
  const porSegmento = Math.ceil(palabras.length / total);
  return segmentos.map((s, i) => ({
    inicio: s.inicio,
    fin: s.fin,
    texto: palabras.slice(i * porSegmento, (i + 1) * porSegmento).join(" "),
  }));
}