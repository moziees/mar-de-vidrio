import { useEffect, useRef, useState } from "react";
import { mdvHost } from "../engine/mdvHost";
import {
  Check,
  Copy,
  Cpu,
  Download,
  Play,
  RefreshCw,
  Send,
  ShieldAlert,
  Square,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { AI_PROVIDER_META, nombreMotorIA } from "../engine/aiRouter";
import { runAutomatedAiBashSession } from "../engine/bashAgent";
import {
  downloadPcBashBridgeKitZip,
  downloadSerTimeFractalCoreZip,
} from "../engine/exporters";
import {
  executeBashCommand,
  getMemoryMdvToken,
  getMemoryPcToken,
  getMemoryPcUrl,
  probeBashConsoles,
  setMemoryMdvToken,
  setMemoryPcToken,
  setMemoryPcUrl,
  stopBashCommand,
  type BashTargetMode,
  type TerminalProbeResult,
} from "../engine/terminalBridge";
import type { AiStudioSettings, PubliForgeProject, StudioMode } from "../types/studio";

interface ConsoleLogEntry {
  id: string;
  kind: "info" | "ai" | "cmd" | "stdout" | "forge" | "error";
  text: string;
  at: string;
}

interface TerminalConsoleModalProps {
  open: boolean;
  onClose: () => void;
  activeMode: StudioMode;
  project: PubliForgeProject;
  aiSettings: AiStudioSettings;
  onOpenAiModal: () => void;
  onUpdateProject: (
    updater: (prev: PubliForgeProject) => PubliForgeProject,
    recordHistory?: boolean
  ) => void;
  onBridgeStatusChange?: (status: { label: string; connected: boolean }) => void;
}

export function TerminalConsoleModal({
  open,
  onClose,
  activeMode,
  project,
  aiSettings,
  onOpenAiModal,
  onUpdateProject,
  onBridgeStatusChange,
}: TerminalConsoleModalProps) {
  const [preferredTarget, setPreferredTarget] = useState<BashTargetMode>("auto");
  const [probe, setProbe] = useState<TerminalProbeResult>({
    target: "sandbox",
    mdvReady: false,
    pcReady: false,
  });
  const [mdvTokenInput, setMdvTokenInput] = useState(() => getMemoryMdvToken());
  const [pcTokenInput, setPcTokenInput] = useState(() => getMemoryPcToken());
  const [pcUrlInput, setPcUrlInput] = useState(() => getMemoryPcUrl());
  const [showConnPanel, setShowConnPanel] = useState(false);

  const [requireWriteConfirm, setRequireWriteConfirm] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<{
    cmd: string;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const [aiGoal, setAiGoal] = useState("");
  const [manualCmd, setManualCmd] = useState("");
  const [running, setRunning] = useState(false);
  const [activeProcId, setActiveProcId] = useState<string | null>(null);
  const [copiedTerm, setCopiedTerm] = useState(false);

  const [logs, setLogs] = useState<ConsoleLogEntry[]>([
    {
      id: "init-1",
      kind: "info",
      text: "Consola Bash lista. Las IAs pueden ejecutar comandos simples y actualizar las Forjas automáticamente.",
      at: new Date().toLocaleTimeString("es-ES", { hour12: false }),
    },
  ]);
  const [terminalStream, setTerminalStream] = useState<string>(
    "FORJAS Terminal · escribe 'help' o 'forja status', o pide una tarea a la IA arriba.\n"
  );

  const abortRef = useRef<AbortController | null>(null);
  const termEndRef = useRef<HTMLDivElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const appendLog = (kind: ConsoleLogEntry["kind"], text: string) => {
    setLogs((prev) => [
      ...prev.slice(-80),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind,
        text,
        at: new Date().toLocaleTimeString("es-ES", { hour12: false }),
      },
    ]);
  };

  const refreshProbe = async (nextPref: BashTargetMode = preferredTarget) => {
    setMemoryMdvToken(mdvTokenInput);
    setMemoryPcToken(pcTokenInput);
    setMemoryPcUrl(pcUrlInput);
    const res = await probeBashConsoles({
      preferred: nextPref,
      mdvToken: mdvTokenInput,
      pcToken: pcTokenInput,
      pcUrl: pcUrlInput,
    });
    setProbe(res);
    const label =
      res.target === "mdv"
        ? "Mar de Vidrio Local"
        : res.target === "pc"
        ? `PC Local (${res.pcSystem || "SO"})`
        : "Sandbox Forjas";
    onBridgeStatusChange?.({
      label,
      connected: res.target === "mdv" || res.target === "pc",
    });
    if (res.reason) {
      appendLog("error", res.reason);
    }
    return res;
  };

  useEffect(() => {
    if (!open) return;
    setMdvTokenInput((prev) => prev || getMemoryMdvToken());
    refreshProbe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalStream]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (!open) return null;

  const targetTitle =
    probe.target === "mdv"
      ? `Mar de Vidrio Local · ${probe.mdvRoot || ""}`
      : probe.target === "pc"
      ? `PC Local (${probe.pcSystem || "SO"}) · ${probe.pcRoot || ""}`
      : "Sandbox FORJAS (Navegador) · Conecta PC (:8788) o Mar de Vidrio para bash del SO";

  const requestCommandPermission = (cmd: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setPendingApproval({ cmd, resolve });
    });
  };

  const handleRunManualBash = async (cmdOverride?: string) => {
    const cmd = (cmdOverride ?? manualCmd).trim();
    if (!cmd || running) return;
    if (!cmdOverride) setManualCmd("");

    if (cmd === "clear") {
      setTerminalStream("");
      return;
    }

    setRunning(true);
    setTerminalStream((prev) => `${prev}\n$ ${cmd}\n`);
    appendLog("cmd", `$ ${cmd}`);

    try {
      const res = await executeBashCommand({
        target: probe.target,
        cmd,
        origen: "usuario",
        mdvToken: mdvTokenInput,
        pcToken: pcTokenInput,
        pcUrl: pcUrlInput,
        project,
        activeMode,
        onUpdateProject,
        onChunk: (chunk) => setTerminalStream((prev) => prev + chunk),
        onProcId: (pid) => setActiveProcId(pid),
      });
      if (res.touchedForge) {
        appendLog("forge", `Forja actualizada desde consola: ${res.touchedForge}`);
      }
      if (res.exitCode !== "0") {
        appendLog("info", `Proceso finalizado con codigo ${res.exitCode}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error ejecutando bash.";
      setTerminalStream((prev) => `${prev}[Error] ${msg}\n`);
      appendLog("error", msg);
    } finally {
      setActiveProcId(null);
      setRunning(false);
    }
  };

  const handleRunAiGoal = async (goalOverride?: string) => {
    const goal = (goalOverride ?? aiGoal).trim();
    if (!goal || running) return;
    if (!goalOverride) setAiGoal("");

    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    appendLog("info", `Objetivo para IA (${nombreMotorIA(aiSettings)}): ${goal}`);

    try {
      await runAutomatedAiBashSession({
        goal,
        aiSettings,
        target: probe.target,
        activeMode,
        project,
        requireWriteConfirm,
        mdvToken: mdvTokenInput,
        pcToken: pcTokenInput,
        pcUrl: pcUrlInput,
        onUpdateProject,
        onLog: (entry) => appendLog(entry.kind, entry.text),
        onStreamChunk: (chunk) => setTerminalStream((prev) => prev + chunk),
        onProcId: (pid) => setActiveProcId(pid),
        requestCommandPermission,
        signal: controller.signal,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "La IA no pudo completar la sesion bash.";
      appendLog("error", msg);
    } finally {
      setPendingApproval(null);
      setActiveProcId(null);
      abortRef.current = null;
      setRunning(false);
    }
  };

  const handleStopProcess = async () => {
    abortRef.current?.abort();
    if (pendingApproval) {
      pendingApproval.resolve(false);
      setPendingApproval(null);
    }
    if (activeProcId) {
      await stopBashCommand({
        target: probe.target,
        procId: activeProcId,
        mdvToken: mdvTokenInput,
        pcToken: pcTokenInput,
        pcUrl: pcUrlInput,
      }).catch(() => {});
    }
    setRunning(false);
    setActiveProcId(null);
    appendLog("error", "Ejecucion detenida por el usuario.");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Consola Bash y Orquestador IA con Forjas"
    >
      <div className="w-full max-w-6xl h-[90vh] flex flex-col rounded-lg bg-[var(--ui-surface)] border border-[var(--ui-border)] text-[var(--ui-ink)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--ui-border)] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[var(--ui-surface)]">
          <div className="flex items-center gap-3 min-w-0">
            <Terminal className="w-5 h-5 text-[var(--ui-accent)] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold truncate">
                Consola Bash Unificada · Mar de Vidrio, PC y Forjas
              </h2>
              <p className="text-[11px] font-mono text-[var(--ui-muted)] truncate">
                {targetTitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAiModal}
              className="h-8 px-3 rounded bg-[var(--ui-surface-2)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Cpu className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>IA: {nombreMotorIA(aiSettings)}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadSerTimeFractalCoreZip()}
              className="h-8 px-3 rounded bg-[var(--ui-surface-2)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Descarga el modulo aislado ser-time-fractal-core (init/learn/infer/checkpoint/restore + benchmarks V17c)"
            >
              <Download className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>Núcleo V17c (.ZIP)</span>
            </button>

            {!mdvHost()?.terminal && (<>
            <button
              type="button"
              onClick={() => downloadPcBashBridgeKitZip()}
              className="h-8 px-3 rounded bg-[var(--ui-surface-2)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Descarga consola_pc_mdv.py e iniciadores .sh/.bat para tu PC"
            >
              <Download className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>Puente PC (.ZIP)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowConnPanel((v) => !v)}
              className={`h-8 px-3 rounded border text-[11px] cursor-pointer whitespace-nowrap ${
                showConnPanel || (!probe.mdvReady && !probe.pcReady)
                  ? "bg-[var(--ui-accent)] text-[var(--ui-accent-ink)] border-[var(--ui-accent)] font-semibold"
                  : "bg-[var(--ui-surface-2)] border-[var(--ui-border)] text-[var(--ui-ink)]"
              }`}
            >
              {probe.mdvReady || probe.pcReady ? "Ajustes Token" : "Conectar PC / Token"}
            </button>
            </>)}

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar consola"
              className="h-8 w-8 rounded border border-[var(--ui-border)] bg-[var(--ui-surface-2)] flex items-center justify-center text-[var(--ui-muted)] hover:text-[var(--ui-ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target Switcher & Permission Strip */}
        <div className="px-5 py-2 border-b border-[var(--ui-border)] bg-[var(--ui-bg)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[var(--ui-muted)]">Destino:</span>
            <div className="flex items-center gap-1 p-0.5 rounded bg-[var(--ui-surface)] border border-[var(--ui-border)]">
              {(
                [
                  { id: "auto", label: "Auto" },
                  { id: "mdv", label: probe.mdvReady ? "Mar de Vidrio (OK)" : "Mar de Vidrio" },
                  { id: "pc", label: probe.pcReady ? "PC Local (OK)" : "PC Local (:8788)" },
                  { id: "sandbox", label: "Sandbox Forjas" },
                ] as { id: BashTargetMode; label: string }[]
              ).filter((opt) => !(mdvHost()?.terminal && opt.id === "pc")).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPreferredTarget(opt.id);
                    refreshProbe(opt.id);
                  }}
                  className={`h-7 px-2.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    preferredTarget === opt.id
                      ? "bg-[var(--ui-accent)] text-[var(--ui-accent-ink)] font-semibold"
                      : "text-[var(--ui-muted)] hover:text-[var(--ui-ink)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => refreshProbe()}
              className="h-7 px-2.5 rounded bg-[var(--ui-surface)] border border-[var(--ui-border)] text-[11px] text-[var(--ui-ink)] flex items-center gap-1 cursor-pointer"
              title="Reprobar conexión"
            >
              <RefreshCw className="w-3 h-3" />
              Probar
            </button>
          </div>

          {mdvHost()?.terminal ? (
            <span className="text-[11px] text-[var(--ui-muted)]">
              Permisos de las IAs: los del Escudo de Mar de Vidrio («{probe.mdvMode || mdvHost()?.terminal?.escudo()}»). Borrar o sobrescribir lo que ya existe siempre te pregunta.
            </span>
          ) : (
          <label className="flex items-center gap-2 text-[11px] text-[var(--ui-ink)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={requireWriteConfirm}
              onChange={(e) => setRequireWriteConfirm(e.target.checked)}
            />
            Pedirme permiso antes de escribir/modificar (lectura va sola)
          </label>
          )}
        </div>

        {/* Optional Token Connection Strip */}
        {!mdvHost()?.terminal && (showConnPanel || (!probe.mdvReady && !probe.pcReady)) && (
          <div className="px-5 py-3 border-b border-[var(--ui-border)] bg-[var(--ui-surface-2)] grid grid-cols-1 lg:grid-cols-2 gap-3 shrink-0">
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--ui-ink)]">
                Conectar PC Real desde Web o Local (<code className="font-mono text-[var(--ui-accent)]">python3 consola_pc_mdv.py</code>)
              </div>
              <div className="flex flex-wrap gap-1.5">
                <input
                  type="url"
                  value={pcUrlInput}
                  onChange={(e) => setPcUrlInput(e.target.value)}
                  placeholder="http://127.0.0.1:8788"
                  className="w-44 h-8 px-2.5 rounded bg-[var(--ui-bg)] border border-[var(--ui-border)] text-[11px] font-mono text-[var(--ui-ink)]"
                />
                <input
                  type="password"
                  value={pcTokenInput}
                  onChange={(e) => setPcTokenInput(e.target.value)}
                  placeholder="Pega aqui el Token PC de consola_pc_mdv.py"
                  className="flex-1 min-w-[180px] h-8 px-2.5 rounded bg-[var(--ui-bg)] border border-[var(--ui-border)] text-[11px] font-mono text-[var(--ui-ink)]"
                />
                <button
                  type="button"
                  onClick={() => refreshProbe("pc")}
                  className="h-8 px-3 rounded bg-[var(--ui-accent)] text-[var(--ui-accent-ink)] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Conectar PC
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--ui-ink)]">
                Conectar Consola Mar de Vidrio (<code className="font-mono text-[var(--ui-accent)]">MDV_TERMINAL=1</code> en localhost)
              </div>
              <div className="flex flex-wrap gap-1.5">
                <input
                  type="password"
                  value={mdvTokenInput}
                  onChange={(e) => setMdvTokenInput(e.target.value)}
                  placeholder="Token MDV_TERMINAL_TOKEN (auto si abres con #terminal=...)"
                  className="flex-1 min-w-[200px] h-8 px-2.5 rounded bg-[var(--ui-bg)] border border-[var(--ui-border)] text-[11px] font-mono text-[var(--ui-ink)]"
                />
                <button
                  type="button"
                  onClick={() => refreshProbe("mdv")}
                  className="h-8 px-3 rounded bg-[var(--ui-surface)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[11px] text-[var(--ui-ink)] font-medium cursor-pointer whitespace-nowrap"
                >
                  Conectar MdV
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Inline Permission Prompt if write confirmation is enabled */}
        {pendingApproval && (
          <div className="px-5 py-2.5 border-b border-amber-500/40 bg-amber-950/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs text-amber-200 min-w-0">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">
                La IA pide permiso para ejecutar: <code className="font-mono text-white">$ {pendingApproval.cmd}</code>
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  pendingApproval.resolve(true);
                  setPendingApproval(null);
                }}
                className="h-7 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
              >
                Permitir
              </button>
              <button
                type="button"
                onClick={() => {
                  pendingApproval.resolve(false);
                  setPendingApproval(null);
                }}
                className="h-7 px-3 rounded bg-red-700 hover:bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                Denegar
              </button>
            </div>
          </div>
        )}

        {/* Main 2-column Console Workspace */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] divide-y lg:divide-y-0 lg:divide-x divide-[var(--ui-border)]">
          {/* Left: AI + Forges Automatic Orchestrator */}
          <div className="flex flex-col min-h-0 bg-[var(--ui-bg)]">
            <div className="px-4 py-2.5 border-b border-[var(--ui-border)] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[var(--ui-ink)]">
                IA Automática con Bash + Forjas · Estudio: <span className="text-[var(--ui-accent)]">{activeMode}</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={running}
                  onClick={() =>
                    handleRunAiGoal(
                      "Inspecciona con bash que herramientas hay disponibles (ls, pwd, ollama ps, godot --version, git status o forja status) y dame un resumen claro."
                    )
                  }
                  className="h-6 px-2 rounded bg-[var(--ui-surface)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[10px] text-[var(--ui-ink)] cursor-pointer disabled:opacity-40"
                >
                  Comprobar PC / Entorno
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() =>
                    handleRunAiGoal(
                      `Revisa el proyecto actual ("${project.brief.name}") y actualiza automaticamente las Forjas (brief y mundo o scene3d) con una mejora coherente.`
                    )
                  }
                  className="h-6 px-2 rounded bg-[var(--ui-surface)] border border-[var(--ui-border)] hover:border-[var(--ui-accent)] text-[10px] text-[var(--ui-ink)] cursor-pointer disabled:opacity-40"
                >
                  Mejorar Forja con IA
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5 text-xs">
              {logs.map((item) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded border text-[12px] leading-relaxed ${
                    item.kind === "ai"
                      ? "bg-[var(--ui-surface)] border-[var(--ui-border)] text-[var(--ui-ink)]"
                      : item.kind === "forge"
                      ? "bg-emerald-950/30 border-emerald-700/50 text-emerald-200"
                      : item.kind === "cmd"
                      ? "bg-[#0B0D12] border-[var(--ui-border)] font-mono text-emerald-400"
                      : item.kind === "error"
                      ? "bg-red-950/30 border-red-700/50 text-red-200"
                      : "bg-[var(--ui-surface-2)] border-[var(--ui-border)] text-[var(--ui-muted)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono opacity-70 mb-1">
                    <span>
                      {item.kind === "ai"
                        ? "IA"
                        : item.kind === "forge"
                        ? "FORJA SINCRONIZADA"
                        : item.kind === "cmd"
                        ? "BASH"
                        : item.kind === "error"
                        ? "AVISO"
                        : "SISTEMA"}
                    </span>
                    <span className="tabular-nums">{item.at}</span>
                  </div>
                  <div className="whitespace-pre-wrap break-words">{item.text}</div>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunAiGoal();
              }}
              className="p-3 border-t border-[var(--ui-border)] bg-[var(--ui-surface)] flex gap-2 shrink-0"
            >
              <input
                type="text"
                value={aiGoal}
                onChange={(e) => setAiGoal(e.target.value)}
                disabled={running}
                placeholder="Ordena a la IA usar bash y actualizar tus Forjas (ej: revisa archivos y prepara proyecto)..."
                className="flex-1 h-9 px-3 rounded bg-[var(--ui-bg)] border border-[var(--ui-border)] text-xs text-[var(--ui-ink)] focus:outline-none focus:border-[var(--ui-accent)]"
              />
              {running ? (
                <button
                  type="button"
                  onClick={handleStopProcess}
                  className="h-9 px-3.5 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Square className="w-3.5 h-3.5" />
                  Parar
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!aiGoal.trim()}
                  className="h-9 px-3.5 rounded bg-[var(--ui-accent)] hover:opacity-90 text-[var(--ui-accent-ink)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Ejecutar IA
                </button>
              )}
            </form>
          </div>

          {/* Right: Direct Live Bash Terminal */}
          <div className="flex flex-col min-h-0 bg-[#090B10] text-slate-100">
            <div className="px-4 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                <span>bash</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">
                  {probe.target === "mdv"
                    ? "Mar de Vidrio"
                    : probe.target === "pc"
                    ? "PC Local"
                    : "Sandbox"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleRunManualBash(
                      probe.target === "sandbox"
                        ? "v17c test"
                        : "python3 ser-time-fractal-core/test_aprendizaje_sin_destruir.py"
                    )
                  }
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-emerald-300 cursor-pointer"
                >
                  Test Sin Destruir
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleRunManualBash(
                      probe.target === "sandbox"
                        ? "v17c bench"
                        : "python3 ser-time-fractal-core/benchmark_3_tareas.py"
                    )
                  }
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-sky-300 cursor-pointer"
                >
                  Benchmark 3 Tareas
                </button>
                <button
                  type="button"
                  onClick={() => handleRunManualBash("forja status")}
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 cursor-pointer"
                >
                  forja status
                </button>
                <button
                  type="button"
                  onClick={() => handleRunManualBash("ls")}
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 cursor-pointer"
                >
                  ls
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(terminalStream);
                    setCopiedTerm(true);
                    setTimeout(() => setCopiedTerm(false), 1500);
                  }}
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  {copiedTerm ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  Copiar
                </button>
                <button
                  type="button"
                  onClick={() => setTerminalStream("")}
                  className="h-6 px-2 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Limpiar
                </button>
              </div>
            </div>

            <pre className="flex-1 min-h-0 overflow-y-auto p-4 font-mono text-[12px] leading-relaxed text-slate-100 whitespace-pre-wrap break-words tabular-nums">
              {terminalStream}
              <div ref={termEndRef} />
            </pre>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunManualBash();
              }}
              className="p-3 border-t border-slate-800 bg-[#0D1017] flex items-center gap-2 shrink-0"
            >
              <span className="font-mono text-emerald-400 text-xs select-none">$</span>
              <input
                type="text"
                value={manualCmd}
                onChange={(e) => setManualCmd(e.target.value)}
                disabled={running}
                placeholder="Comando bash directo (ls, pwd, ollama ps, godot --version, forja status)..."
                className="flex-1 h-8 px-2 bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={running || !manualCmd.trim()}
                className="h-8 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-40 shrink-0"
              >
                <Play className="w-3 h-3" />
                Ejecutar
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
