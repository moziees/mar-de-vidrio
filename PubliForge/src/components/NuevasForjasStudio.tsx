import { useState } from "react";
import { Sparkles, Copy, Settings2 } from "lucide-react";
import { runForgeAi, nombreMotorIA } from "../engine/aiRouter";
import type { AiStudioSettings } from "../types/studio";

type NuevaForja = "odisea" | "iliada" | "nexo";

const INFO: Record<NuevaForja, { titulo: string; lema: string; ejemplo: string }> = {
  odisea: {
    titulo: "Odisea",
    lema: "Trabajo en conjunto: reparte tareas entre personas e IAs.",
    ejemplo: "Montar entre 4 personas una exposición de cómics en el pueblo",
  },
  iliada: {
    titulo: "Ilíada",
    lema: "Autoempleo y política fuera del mapa, con recursos en marcha.",
    ejemplo: "Arrancar un servicio de paseo y adiestramiento de perros como autónomo",
  },
  nexo: {
    titulo: "Nexo",
    lema: "Conecta apps, IAs, archivos y personas con los mínimos pasos.",
    ejemplo: "Unir Mar de Vidrio con PubliForge para que compartan proyectos",
  },
};

interface Resultado {
  title?: string;
  summary?: string;
  steps?: { title?: string; detail?: string }[];
  notes?: string;
}

export function NuevasForjasStudio(props: {
  mode: NuevaForja;
  aiSettings: AiStudioSettings;
  onOpenAiModal: () => void;
}) {
  const { mode, aiSettings, onOpenAiModal } = props;
  const info = INFO[mode];
  const [texto, setTexto] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState<Resultado | null>(null);

  const generar = async () => {
    if (!texto.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      // UNA sola llamada al motor activo; sin cadena de respaldo para no gastar de más.
      const data = await runForgeAi<Resultado>({
        targetMode: mode,
        brief: { peticion: texto.trim() },
        count: 4,
        aiSettings: { ...aiSettings, googleFirstFallback: false },
      });
      setRes(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar.");
    } finally {
      setBusy(false);
    }
  };

  const copiar = () => {
    if (!res) return;
    const t =
      `${res.title ?? info.titulo}\n\n${res.summary ?? ""}\n\n` +
      (res.steps ?? []).map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`).join("\n") +
      (res.notes ? `\n\n${res.notes}` : "");
    void navigator.clipboard?.writeText(t);
  };

  return (
    <div className="flex-1 overflow-auto p-6 bg-[#0b0b0e] text-zinc-100">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-amber-300">{info.titulo}</h2>
            <p className="text-sm text-zinc-400">{info.lema}</p>
          </div>
          <button
            onClick={onOpenAiModal}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-zinc-700 text-zinc-300 hover:border-amber-400"
          >
            <Settings2 className="w-3.5 h-3.5" />
            {nombreMotorIA(aiSettings)}
          </button>
        </div>

        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={4}
          placeholder={`Ej.: ${info.ejemplo}`}
          className="w-full rounded-lg bg-zinc-900 border border-zinc-700 p-3 text-sm focus:outline-none focus:border-amber-400"
        />
        <button
          onClick={generar}
          disabled={busy || !texto.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded bg-amber-400 text-black text-sm font-semibold disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {busy ? "Generando…" : "Generar"}
        </button>

        {error && <p className="text-sm text-red-400">{error}</p>}

        {res && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold">{res.title || info.titulo}</h3>
              <button onClick={copiar} className="text-zinc-400 hover:text-amber-300" title="Copiar">
                <Copy className="w-4 h-4" />
              </button>
            </div>
            {res.summary && <p className="text-sm text-zinc-300">{res.summary}</p>}
            <ol className="space-y-2 list-decimal pl-5">
              {(res.steps ?? []).map((s, i) => (
                <li key={i} className="text-sm">
                  <span className="font-medium text-amber-200">{s.title}</span>
                  <span className="text-zinc-300"> — {s.detail}</span>
                </li>
              ))}
            </ol>
            {res.notes && <p className="text-xs text-zinc-500">{res.notes}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
