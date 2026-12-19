// Voz del TTS y diapositivas: deben durar exactamente lo mismo (sin desfase acumulado).
// Se ejecuta desde la carpeta PubliForge:  npx tsx ../PRUEBAS_FORJAS/probar_audio.ts
import { concatenateWavClips } from "../PubliForge/src/engine/exporters";

function wavB64(seg: number): string {
  const n = Math.round(seg * 24000), pcm = new Uint8Array(n * 2);
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt ");
  h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, 24000, true); h.setUint32(28, 48000, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true);
  w(36, "data"); h.setUint32(40, pcm.length, true);
  const all = new Uint8Array(44 + pcm.length); all.set(new Uint8Array(h.buffer), 0); all.set(pcm, 44);
  return Buffer.from(all).toString("base64");
}

let fallos = 0;
const chk = (nombre: string, ok: boolean, det = "") => { console.log((ok ? "  ✔ " : "  ✘ ") + nombre + (ok ? "" : " — " + det)); if (!ok) fallos++; };

// 1) Varias escenas, cortas y largas
const durs = [0.5, 1.3, 0.2, 2.04, 0.7, 0.4, 3.1, 0.6, 0.1, 5.5, 0.3, 0.9];
const r = concatenateWavClips(durs.map((d, i) => ({ index: i, audioBase64: wavB64(d) })));
let audioStart = 0, slideStart = 0, maxDrift = 0;
durs.forEach((d, i) => {
  maxDrift = Math.max(maxDrift, Math.abs(slideStart - audioStart));
  audioStart += Math.max(0.8, d) + 0.25;
  slideStart += r.durationsByIndex.get(i)!;
});
chk(`Desfase máximo con ${durs.length} escenas ≤ 0,01 s`, maxDrift <= 0.01, maxDrift.toFixed(3) + " s");
chk("Duración del audio = suma de diapositivas", Math.abs((r.wavBlob.size - 44) / 48000 - slideStart) <= 0.01);

// 2) Escena sin texto (clip ausente) en medio: no debe correr el audio de las demás
const c2 = [0, 2, 3].map((i, k) => ({ index: i, audioBase64: wavB64([0.5, 1.3, 0.2][k]) }));
const r2 = concatenateWavClips(c2, { totalScenes: 4, fallbackDurations: [2, 3, 2, 2] });
const esperado = r2.durationsByIndex.get(0)! + 3 + r2.durationsByIndex.get(2)! + r2.durationsByIndex.get(3)!;
chk("Escena sin texto rellena con silencio y mantiene la alineación", Math.abs((r2.wavBlob.size - 44) / 48000 - esperado) <= 0.01);

// 3) Clips desordenados
const r3 = concatenateWavClips([2, 0, 1].map((i) => ({ index: i, audioBase64: wavB64([1, 2, 3][i]) })));
chk("Clips desordenados se colocan por su índice", Math.abs(r3.durationsByIndex.get(2)! - 3.25) < 0.01);

// 4) Sin clips válidos: error claro
let msg = ""; try { concatenateWavClips([]); } catch (e) { msg = String(e); }
chk("Sin clips válidos da error claro", msg.includes("No se recibieron clips"));

process.exit(fallos ? 1 : 0);
