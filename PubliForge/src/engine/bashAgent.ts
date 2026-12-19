import { extractJsonObject } from "./aiPrompts";
import { mdvHost } from "./mdvHost";
import { isLocalAiProvider, sanitizeLocalEndpoint } from "./aiRouter";
import {
  applyExtendedForgePatch,
  executeBashCommand,
  isReadOnlyBashCommand,
  type ResolvedBashTarget,
} from "./terminalBridge";
import type { AiStudioSettings, PubliForgeProject, StudioMode } from "../types/studio";

export interface BashAgentTurnOutput {
  reply: string;
  commands: string[];
  forjaPatch?: Record<string, unknown>;
  done: boolean;
}

interface ChatMsg {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callActiveAiConversation(
  aiSettings: AiStudioSettings,
  messages: ChatMsg[]
): Promise<{ text: string; providerLabel: string }> {
  if (!isLocalAiProvider(aiSettings.provider)) {
    const res = await fetch("/api/mdv/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        prefer: aiSettings.provider,
        model: aiSettings.model,
        jsonMode: true,
      }),
    });
    const raw = await res.text();
    let payload: { text?: string; provider?: string; model?: string; error?: string } = {};
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch {
      throw new Error(`El servidor IA respondió HTTP ${res.status}.`);
    }
    if (!res.ok) {
      throw new Error(payload.error || `Error de IA (${res.status}).`);
    }
    return {
      text: String(payload.text || "{}"),
      providerLabel: `${payload.provider || aiSettings.provider} (${payload.model || aiSettings.model})`,
    };
  }

  const base = sanitizeLocalEndpoint(aiSettings.localEndpoint);

  if (aiSettings.provider === "mdv-router") {
    let routerRes: Response | null = null;
    try {
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 5000);
      try {
        routerRes = await fetch(`${base}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages,
            prefer: aiSettings.mdvPreferProvider || undefined,
            local_only: Boolean(aiSettings.mdvLocalOnly),
            model: aiSettings.model || undefined,
          }),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(t);
      }
    } catch {
      routerRes = null;
    }

    if (routerRes && routerRes.ok) {
      const data = (await routerRes.json()) as { text?: string; provider?: string };
      return {
        text: String(data.text || ""),
        providerLabel: data.provider || "mdv-router",
      };
    }

    const fallback = await fetch("/api/mdv/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        prefer: aiSettings.mdvPreferProvider || undefined,
        local_only: Boolean(aiSettings.mdvLocalOnly),
        model: aiSettings.model || undefined,
        jsonMode: true,
      }),
    });
    const fbJson = (await fallback.json().catch(() => ({}))) as {
      text?: string;
      provider?: string;
      error?: string;
    };
    if (!fallback.ok) {
      throw new Error(fbJson.error || `Router :8787 apagado y /api/mdv/chat HTTP ${fallback.status}`);
    }
    return {
      text: String(fbJson.text || ""),
      providerLabel: fbJson.provider || "mdv-integrated",
    };
  }

  if (aiSettings.provider === "ollama") {
    const res = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: aiSettings.model || "llama3.2",
        stream: false,
        messages,
      }),
    });
    if (!res.ok) {
      throw new Error(`Ollama respondió HTTP ${res.status}.`);
    }
    const data = (await res.json()) as { message?: { content?: string }; response?: string };
    return {
      text: String(data.message?.content ?? data.response ?? ""),
      providerLabel: `ollama (${aiSettings.model})`,
    };
  }

  const res = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: aiSettings.model || "local-model",
      messages,
      temperature: 0.4,
    }),
  });
  if (!res.ok) {
    throw new Error(`Servidor local respondió HTTP ${res.status}.`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return {
    text: String(data.choices?.[0]?.message?.content ?? ""),
    providerLabel: aiSettings.model || "local",
  };
}

export function parseBashAgentResponse(rawText: string): BashAgentTurnOutput {
  const commands: string[] = [];
  let reply = "";
  let forjaPatch: Record<string, unknown> | undefined;
  let done = true;

  // 1. Parse Mar de Vidrio native ```forja:{...}``` blocks
  const forjaRegex = /```forja\s*:?\s*([\s\S]*?)```/gi;
  let fm: RegExpExecArray | null;
  while ((fm = forjaRegex.exec(rawText)) !== null) {
    try {
      const obj = JSON.parse(fm[1].trim()) as {
        id?: string;
        input?: { cmd?: string };
      };
      if (obj.id === "terminal.ejecutar" && obj.input?.cmd) {
        commands.push(String(obj.input.cmd).trim());
        done = false;
      }
    } catch {
      // Ignore malformed block
    }
  }

  // 2. Parse fenced ```bash / ```sh blocks if any
  const bashRegex = /```(?:bash|sh|shell)\s*\n([\s\S]*?)```/gi;
  let bm: RegExpExecArray | null;
  while ((bm = bashRegex.exec(rawText)) !== null) {
    const cmd = bm[1].trim();
    if (cmd && !commands.includes(cmd)) {
      commands.push(cmd);
      done = false;
    }
  }

  // 3. Parse structured JSON envelope if returned
  try {
    const parsed = extractJsonObject<Record<string, unknown>>(rawText);
    if (parsed && typeof parsed === "object") {
      if (typeof parsed.reply === "string") reply = parsed.reply.trim();
      if (typeof parsed.cmd === "string" && parsed.cmd.trim() && !commands.includes(parsed.cmd.trim())) {
        commands.push(parsed.cmd.trim());
      }
      if (Array.isArray(parsed.commands)) {
        for (const c of parsed.commands) {
          if (typeof c === "string" && c.trim() && !commands.includes(c.trim())) {
            commands.push(c.trim());
          }
        }
      }
      if (parsed.forjaPatch && typeof parsed.forjaPatch === "object") {
        forjaPatch = parsed.forjaPatch as Record<string, unknown>;
      } else if (
        "brief" in parsed ||
        "motor" in parsed ||
        "oficio" in parsed ||
        "tiempo" in parsed ||
        "mundo" in parsed ||
        "scene3d" in parsed
      ) {
        forjaPatch = parsed;
      }
      if (typeof parsed.done === "boolean") {
        done = parsed.done;
      } else if (commands.length > 0) {
        done = false;
      }
    }
  } catch {
    // Non-JSON prose response
  }

  if (!reply) {
    reply = rawText
      .replace(/```forja[\s\S]*?```/gi, "")
      .replace(/```(?:bash|sh|shell)[\s\S]*?```/gi, "")
      .trim();
  }

  return {
    reply: reply || (commands.length ? "Ejecutando comandos en bash..." : "Listo."),
    commands,
    forjaPatch,
    done,
  };
}

export async function runAutomatedAiBashSession(opts: {
  goal: string;
  aiSettings: AiStudioSettings;
  target: ResolvedBashTarget;
  activeMode: StudioMode;
  project: PubliForgeProject;
  requireWriteConfirm: boolean;
  mdvToken?: string;
  pcToken?: string;
  pcUrl?: string;
  onUpdateProject: (
    updater: (prev: PubliForgeProject) => PubliForgeProject,
    recordHistory?: boolean
  ) => void;
  onLog: (entry: { kind: "info" | "ai" | "cmd" | "stdout" | "forge" | "error"; text: string }) => void;
  onStreamChunk: (chunk: string) => void;
  onProcId: (procId: string) => void;
  requestCommandPermission: (cmd: string) => Promise<boolean>;
  signal?: AbortSignal;
}) {
  const { goal, aiSettings, target, activeMode, project } = opts;

  const targetDesc =
    target === "mdv"
      ? "Consola Real Mar de Vidrio (/bin/bash en la raiz local)"
      : target === "pc"
      ? "Consola Bash PC Real del usuario (127.0.0.1:8788)"
      : "Sandbox FORJAS en navegador (comandos: pwd, ls, cat brief.json|scene3d.json|mundo.json|motor.json|oficio.json|tiempo.json, forja status, forja set name/brand/game=..., forja add-mundo ...)";

  const systemPrompt = [
    "Eres el Orquestador Bash + Forjas de Mar de Vidrio y FORJAS.",
    `Entorno conectado ahora mismo: ${targetDesc}`,
    `Estudio/Forja activa: ${activeMode} | Proyecto: "${project.brief.name}" (${project.brief.brand}) | Juego 3D: "${project.scene3d?.gameSpec?.title ?? ""}" (${project.scene3d?.gameSpec?.mode ?? ""})`,
    aiSettings.customSystemTone ? `Tono: ${aiSettings.customSystemTone}` : "",
    "",
    "REGLAS IMPORTANTES:",
    "1. Trabaja con bash simple y directo. Cuando necesites inspeccionar, crear archivos, ejecutar godot/python/git/ollama o modificar Forjas, incluye el array \"commands\".",
    "2. Si quieres actualizar las Forjas vivas de la app (brief, motor, oficio, tiempo, mundo, scene3d, narraforge, pixel2d), incluye \"forjaPatch\".",
    "3. Devuelve SIEMPRE un JSON valido con este esquema:",
    '{ "reply": "Explicacion breve en espanol", "commands": ["ls -la"], "forjaPatch": null, "done": false }',
    "4. Cuando ya tengas la respuesta final tras ver la salida real de bash, pon \"commands\": [] y \"done\": true.",
  ]
    .filter(Boolean)
    .join("\n");

  const messages: ChatMsg[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: goal },
  ];

  let latestProject = project;
  const maxSteps = 4;

  for (let step = 0; step < maxSteps; step++) {
    if (opts.signal?.aborted) break;

    const { text, providerLabel } = await callActiveAiConversation(aiSettings, messages);
    const parsed = parseBashAgentResponse(text);

    opts.onLog({
      kind: "ai",
      text: `[${providerLabel}] ${parsed.reply}`,
    });

    if (parsed.forjaPatch) {
      const applied = applyExtendedForgePatch(parsed.forjaPatch, latestProject);
      if (applied.touched.length > 0) {
        latestProject = applied.project;
        opts.onUpdateProject(() => applied.project, true);
        opts.onLog({
          kind: "forge",
          text: `Forjas actualizadas automaticamente: ${applied.touched.join(", ")}`,
        });
      }
    }

    if (parsed.commands.length === 0) {
      break;
    }

    const commandResults: string[] = [];
    for (const cmd of parsed.commands) {
      if (opts.signal?.aborted) break;

      // Dentro de Mar de Vidrio el permiso lo pone su Escudo (en la propia orden); aquí no se pregunta dos veces.
      if (opts.requireWriteConfirm && !mdvHost()?.terminal && !isReadOnlyBashCommand(cmd)) {
        const approved = await opts.requestCommandPermission(cmd);
        if (!approved) {
          opts.onLog({ kind: "error", text: `[Denegado por usuario] $ ${cmd}` });
          commandResults.push(`$ ${cmd}\n[Resultado real de Forja] Denegado por el usuario.`);
          continue;
        }
      }

      opts.onLog({ kind: "cmd", text: `[IA] $ ${cmd}` });
      opts.onStreamChunk(`\n[IA] $ ${cmd}\n`);

      try {
        const execRes = await executeBashCommand({
          target,
          cmd,
          origen: "ia",
          mdvToken: opts.mdvToken,
          pcToken: opts.pcToken,
          pcUrl: opts.pcUrl,
          project: latestProject,
          activeMode,
          onUpdateProject: (updater, rec) => {
            latestProject = updater(latestProject);
            opts.onUpdateProject(updater, rec);
          },
          onChunk: opts.onStreamChunk,
          onProcId: opts.onProcId,
        });
        if (execRes.touchedForge) {
          opts.onLog({
            kind: "forge",
            text: `Forja sincronizada tras bash: ${execRes.touchedForge}`,
          });
        }
        commandResults.push(
          `$ ${cmd}\n[Codigo salida: ${execRes.exitCode}]\n${execRes.output.slice(0, 3500) || "(sin salida)"}`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Error ejecutando comando.";
        opts.onLog({ kind: "error", text: `Error en "$ ${cmd}": ${msg}` });
        commandResults.push(`$ ${cmd}\n[Error]: ${msg}`);
      }
    }

    if (parsed.done) break;

    messages.push({ role: "assistant", content: text });
    messages.push({
      role: "user",
      content: `[Resultado real de Forja / Salida bash]:\n${commandResults.join("\n\n")}\n\nContinua o responde con done: true.`,
    });
  }
}
