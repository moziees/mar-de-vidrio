import { applyMarDeVidrioEnvelope } from "./aiRouter";
import { mdvHost } from "./mdvHost";
import { sanitizeLocalEndpoint } from "./aiRouter";
import { defaultForgeSuite, defaultGame3D, defaultScene3D, normalizeProject, uid } from "../data/presets";
import type { Game3DSpec, PubliForgeProject, StudioMode } from "../types/studio";

export type BashTargetMode = "auto" | "mdv" | "pc" | "sandbox";
export type ResolvedBashTarget = "mdv" | "pc" | "sandbox";

export interface TerminalProbeResult {
  target: ResolvedBashTarget;
  mdvReady: boolean;
  mdvRoot?: string;
  mdvMode?: string;
  pcReady: boolean;
  pcRoot?: string;
  pcSystem?: string;
  pcMode?: string;
  reason?: string;
}

// Keep tokens exclusively in JS memory (never localStorage/sessionStorage)
let memoryMdvToken = "";
let memoryPcToken = "";
let memoryPcUrl = "http://127.0.0.1:8788";

export function captureTerminalTokenFromUrlHash(): string {
  if (typeof window === "undefined") return "";
  const hash = window.location.hash || "";
  const m = hash.match(/terminal=([^&]+)/i);
  if (m && m[1]) {
    try {
      memoryMdvToken = decodeURIComponent(m[1]).trim();
    } catch {
      memoryMdvToken = m[1].trim();
    }
    const cleanedHash = hash
      .replace(/(^#|&)terminal=[^&]*/gi, "")
      .replace(/^&/, "#");
    const nextUrl =
      window.location.pathname +
      window.location.search +
      (cleanedHash === "#" ? "" : cleanedHash);
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // Ignore history restrictions inside sandboxed frames
    }
  }
  return memoryMdvToken;
}

export function getMemoryMdvToken(): string {
  return memoryMdvToken;
}

export function setMemoryMdvToken(token: string): void {
  memoryMdvToken = token.trim();
}

export function getMemoryPcToken(): string {
  return memoryPcToken;
}

export function setMemoryPcToken(token: string): void {
  memoryPcToken = token.trim();
}

export function getMemoryPcUrl(): string {
  return memoryPcUrl;
}

export function setMemoryPcUrl(url: string): void {
  memoryPcUrl = url.trim() || "http://127.0.0.1:8788";
}

export function isReadOnlyBashCommand(cmd: string): boolean {
  const trimmed = cmd.trim();
  if (!trimmed) return true;
  if (/[><]|&&|\|\||;|\|\s*(tee|rm|mv|cp|dd|sh|bash|python|node)/i.test(trimmed)) {
    return false;
  }
  const firstToken = trimmed.split(/\s+/)[0]?.toLowerCase() || "";
  if (firstToken === "git") {
    const sub = trimmed.split(/\s+/)[1]?.toLowerCase() || "";
    return ["status", "log", "diff", "branch", "show", "--version"].includes(sub);
  }
  if (firstToken === "ollama") {
    const sub = trimmed.split(/\s+/)[1]?.toLowerCase() || "";
    return ["ps", "list", "show", "--version"].includes(sub);
  }
  if (firstToken === "forja") {
    const sub = trimmed.split(/\s+/)[1]?.toLowerCase() || "status";
    return ["status", "info", "ls", "list", "help"].includes(sub);
  }
  const readOnlyBins = new Set([
    "ls",
    "dir",
    "pwd",
    "cat",
    "head",
    "tail",
    "grep",
    "rg",
    "find",
    "which",
    "where",
    "echo",
    "printf",
    "free",
    "df",
    "du",
    "uname",
    "whoami",
    "id",
    "date",
    "env",
    "printenv",
    "wc",
    "stat",
    "file",
    "tree",
    "ps",
    "help",
  ]);
  if (readOnlyBins.has(firstToken)) return true;
  if (/^(godot|godot4|python3|python|node|npm|npx)\s+(--version|-v|-V|version)\b/i.test(trimmed)) {
    return true;
  }
  return false;
}

export async function probeBashConsoles(opts?: {
  preferred?: BashTargetMode;
  mdvToken?: string;
  pcToken?: string;
  pcUrl?: string;
}): Promise<TerminalProbeResult> {
  const mdvToken = (opts?.mdvToken ?? memoryMdvToken).trim();
  const pcToken = (opts?.pcToken ?? memoryPcToken).trim();
  const pcUrl = (opts?.pcUrl ?? memoryPcUrl).trim() || "http://127.0.0.1:8788";

  let mdvReady = false;
  let mdvRoot: string | undefined;
  let mdvMode: string | undefined;
  let pcReady = false;
  let pcRoot: string | undefined;
  let pcSystem: string | undefined;
  let pcMode: string | undefined;
  let reason = "";
  const casa = mdvHost()?.terminal;

  if (casa) {
    // Dentro de Mar de Vidrio solo existe la terminal de la casa (sin tokens ni segundo servidor).
    const st = await casa.estado().catch(() => ({ activa: false, error: "La terminal de la casa no responde." } as { activa: boolean; raiz?: string; error?: string }));
    return { target: st.activa ? "mdv" : "sandbox", mdvReady: st.activa, mdvRoot: st.raiz, mdvMode: casa.escudo(), pcReady: false, reason: st.activa ? "" : (st.error || "") };
  }

  if (mdvToken) {
    try {
      const res = await fetch("/api/terminal/estado", {
        headers: { "X-MDV-Token": mdvToken },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          activa?: boolean;
          raiz?: string;
          modo?: string;
        };
        if (data.activa) {
          mdvReady = true;
          mdvRoot = data.raiz;
          mdvMode = data.modo;
        }
      } else if (res.status === 401) {
        reason = "Token de Consola Mar de Vidrio rechazado (HTTP 401).";
      }
    } catch {
      // Ignore network errors during probe
    }
  }

  if (pcToken) {
    try {
      const cleanBase = sanitizeLocalEndpoint(pcUrl);
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 1600);
      try {
        const res = await fetch(`${cleanBase}/estado`, {
          headers: { "X-MDV-Token": pcToken },
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            activa?: boolean;
            raiz?: string;
            sistema?: string;
            modo?: string;
          };
          if (data.activa) {
            pcReady = true;
            pcRoot = data.raiz;
            pcSystem = data.sistema;
            pcMode = data.modo;
          }
        } else if (res.status === 401) {
          reason = "Token PC rechazado por consola_pc_mdv.py (HTTP 401).";
        }
      } finally {
        window.clearTimeout(t);
      }
    } catch {
      // PC daemon offline
    }
  }

  const pref = opts?.preferred || "auto";
  let target: ResolvedBashTarget = "sandbox";
  if (pref === "mdv") target = mdvReady ? "mdv" : "sandbox";
  else if (pref === "pc") target = pcReady ? "pc" : "sandbox";
  else if (pref === "sandbox") target = "sandbox";
  else {
    target = mdvReady ? "mdv" : pcReady ? "pc" : "sandbox";
  }

  return {
    target,
    mdvReady,
    mdvRoot,
    mdvMode,
    pcReady,
    pcRoot,
    pcSystem,
    pcMode,
    reason,
  };
}

function runWorkspaceSandboxCommand(opts: {
  cmd: string;
  project: PubliForgeProject;
  activeMode: StudioMode;
  onUpdateProject: (
    updater: (prev: PubliForgeProject) => PubliForgeProject,
    recordHistory?: boolean
  ) => void;
}): { output: string; exitCode: string; touchedForge?: string } {
  const raw = opts.cmd.trim();
  const { project, activeMode } = opts;
  const forges = project.forges ?? defaultForgeSuite();

  if (!raw) return { output: "", exitCode: "0" };

  if (raw === "help" || raw === "forja help") {
    return {
      output: [
        "=== BASH SANDBOX FORJAS (modo navegador sin demonio PC) ===",
        "Comandos integrados sobre tu proyecto y Forjas activas:",
        "  pwd                    -> Carpeta virtual del estudio activo",
        "  ls                     -> Lista archivos virtuales de las Forjas",
        "  cat brief.json         -> Ver brief y campaña actual",
        "  cat scene3d.json       -> Ver escena 3D / juego 3D activo",
        "  cat mundo.json         -> Ver entradas de MundoForge",
        "  cat motor.json         -> Ver Micro-Web MotorForge",
        "  cat oficio.json        -> Ver presupuesto/contrato OficioForge",
        "  cat tiempo.json        -> Ver hitos de TiempoForge",
        "  cat narra.json         -> Ver novela NarraForge",
        "  forja status           -> Resumen de todas las Forjas",
        "  forja set name=Nuevo   -> Cambia brief.name en vivo",
        "  forja set brand=Marca  -> Cambia brief.brand en vivo",
        "  forja set game=Titulo  -> Cambia titulo del juego 3D activo",
        "  forja add-mundo Nombre -> Añade entidad a MundoForge",
        "  v17c test              -> Prueba Aprender A -> B -> A sin destruir + diff",
        "  v17c bench             -> Benchmark 3 tareas (codigo, narrativa, A* vs BFS)",
        "  echo <texto>           -> Imprime texto",
        "Para bash real del SO (ls ~/..., godot, git, python3, ollama ps),",
        "conecta la Consola PC (:8788) o arranca FORJAS con iniciar_forjas_local.sh.",
      ].join("\n"),
      exitCode: "0",
    };
  }

  if (raw === "pwd") {
    return { output: `/forjas/estudios/${activeMode}`, exitCode: "0" };
  }

  if (/^ls(\s|$)/i.test(raw)) {
    return {
      output: [
        "brief.json",
        "scene3d.json",
        "pixel2d.json",
        "mundo.json",
        "motor.json",
        "oficio.json",
        "tiempo.json",
        "narra.json",
        "musica.json",
        "webtoon.json",
      ].join("  "),
      exitCode: "0",
    };
  }

  if (raw === "forja status" || raw === "forja info" || raw === "forja") {
    return {
      output: [
        `Estudio activo : ${activeMode}`,
        `Proyecto       : ${project.brief.name} (${project.brief.brand})`,
        `Juego 3D       : ${project.scene3d?.gameSpec?.title ?? "N/A"} [${project.scene3d?.gameSpec?.mode ?? "adventure"}]`,
        `Objetos 3D     : ${project.scene3d?.customObjects?.length ?? 0} piezas`,
        `Niveles Pixel  : ${project.pixel2d?.levels?.length ?? 1}`,
        `NarraForge     : ${forges.narraforge.scenes.length} capítulos`,
        `MundoForge     : ${forges.mundo.entries.length} entradas (${forges.mundo.worldName})`,
        `MotorForge     : ${forges.motor.topic}`,
        `OficioForge    : ${forges.oficio.title} (${forges.oficio.items.length} conceptos)`,
        `TiempoForge    : ${forges.tiempo.events.length} hitos`,
      ].join("\n"),
      exitCode: "0",
    };
  }

  if (raw.startsWith("cat ")) {
    const file = raw.slice(4).trim().replace(/^.\//, "");
    const files: Record<string, unknown> = {
      "brief.json": project.brief,
      "scene3d.json": project.scene3d ?? defaultScene3D(),
      "pixel2d.json": project.pixel2d,
      "mundo.json": forges.mundo,
      "motor.json": forges.motor,
      "oficio.json": forges.oficio,
      "tiempo.json": forges.tiempo,
      "narra.json": forges.narraforge,
      "musica.json": forges.music,
      "webtoon.json": project.webtoon,
    };
    if (file in files) {
      return { output: JSON.stringify(files[file], null, 2), exitCode: "0" };
    }
    return { output: `cat: ${file}: No existe en este workspace virtual`, exitCode: "1" };
  }

  if (raw.startsWith("echo ")) {
    return { output: raw.slice(5).replace(/^['"]|['"]$/g, ""), exitCode: "0" };
  }

  const setMatch = raw.match(/^forja\s+set\s+(name|brand|product|game)\s*=\s*(.+)$/i);
  if (setMatch) {
    const key = setMatch[1].toLowerCase();
    const val = setMatch[2].trim().replace(/^['"]|['"]$/g, "");
    opts.onUpdateProject((prev) => {
      if (key === "game") {
        const sc = prev.scene3d ?? defaultScene3D();
        return normalizeProject({
          ...prev,
          scene3d: {
            ...sc,
            gameSpec: { ...(sc.gameSpec ?? defaultGame3D()), title: val },
          },
        });
      }
      return normalizeProject({
        ...prev,
        brief: { ...prev.brief, [key]: val },
      });
    }, true);
    return {
      output: `[FORJA] ${key} actualizado a "${val}".`,
      exitCode: "0",
      touchedForge: key === "game" ? "Mundos & Pruebas 3D" : "Brief / Campaña",
    };
  }

  const addMundoMatch = raw.match(/^forja\s+add-mundo\s+(.+)$/i);
  if (addMundoMatch) {
    const title = addMundoMatch[1].trim().replace(/^['"]|['"]$/g, "");
    opts.onUpdateProject((prev) => {
      const f = prev.forges ?? defaultForgeSuite();
      return normalizeProject({
        ...prev,
        forges: {
          ...f,
          mundo: {
            ...f.mundo,
            entries: [
              ...f.mundo.entries,
              {
                id: uid("m"),
                name: title,
                kind: "lugar",
                owner: "IA Bash",
                value: "Creado desde consola",
                lore: "Generado en sesión interactiva de consola.",
                status: "integrado",
              },
            ],
          },
        },
      });
    }, true);
    return {
      output: `[FORJA] Entrada "${title}" añadida a MundoForge.`,
      exitCode: "0",
      touchedForge: "MundoForge",
    };
  }

  if (/^v17c\s+test$/i.test(raw)) {
    const patterns = new Map<string, { domain: string; trigger: string; response: string }>();
    patterns.set("a1", { domain: "patron_a", trigger: "saludo alfa", response: "SALUDO_ALFA_OK" });
    patterns.set("a2", { domain: "patron_a", trigger: "puerto router", response: "8787" });
    patterns.set("a3", { domain: "patron_a", trigger: "area rectangulo", response: "base * altura" });
    const ckptA = new Map(patterns);

    patterns.set("b1", { domain: "patron_b", trigger: "godot 4 export", response: "project.godot + main.tscn" });
    patterns.set("b2", { domain: "patron_b", trigger: "puerto consola pc", response: "8788" });
    patterns.set("b3", { domain: "patron_b", trigger: "hash manifiesto", response: "sha256" });

    const aAfter = ["a1", "a2", "a3"].filter((id) => patterns.has(id)).length;
    const added = Array.from(patterns.keys()).filter((k) => !ckptA.has(k));
    const report = {
      mode: "browser-sandbox-reference",
      a_before_b: "3/3",
      b_learned: "3/3",
      a_after_b_no_retrain: `${aAfter}/3`,
      retention_pct: (aAfter / 3) * 100,
      diff_added: added,
      diff_modified: [],
      zero_destructive_drift: aAfter === 3,
      tip: "Descarga 'Nucleo V17c (.ZIP)' o conecta PC Local para correr test_aprendizaje_sin_destruir.py en Python.",
    };
    return { output: JSON.stringify(report, null, 2), exitCode: "0" };
  }

  if (/^v17c\s+bench$/i.test(raw)) {
    const size = 25;
    const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
    for (let i = 2; i < size - 2; i++) {
      if (i !== Math.floor(size / 2)) grid[i][Math.floor(size / 3)] = 1;
      if (i !== Math.floor(size / 3)) grid[i][Math.floor((2 * size) / 3)] = 1;
    }
    const start: [number, number] = [12, 2];
    const goal: [number, number] = [12, 22];

    const tA = performance.now();
    let astarExp = 0;
    for (let run = 0; run < 20; run++) {
      const open: [number, number, number, number, number][] = [[20, 20, 0, start[0], start[1]]];
      const cost = new Map<string, number>([[`${start[0]},${start[1]}`, 0]]);
      while (open.length) {
        open.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        const [, , g, r, c] = open.shift()!;
        astarExp++;
        if (r === goal[0] && c === goal[1]) break;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] === 0) {
            const k = `${nr},${nc}`;
            const ng = g + 1;
            if (!cost.has(k) || ng < cost.get(k)!) {
              cost.set(k, ng);
              const h = Math.abs(goal[0] - nr) + Math.abs(goal[1] - nc);
              open.push([ng + h, h, ng, nr, nc]);
            }
          }
        }
      }
    }
    const astarMs = performance.now() - tA;

    const tB = performance.now();
    let bfsExp = 0;
    for (let run = 0; run < 20; run++) {
      const q: [number, number][] = [start];
      const seen = new Set<string>([`${start[0]},${start[1]}`]);
      while (q.length) {
        const [r, c] = q.shift()!;
        bfsExp++;
        if (r === goal[0] && c === goal[1]) break;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          const k = `${nr},${nc}`;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] === 0 && !seen.has(k)) {
            seen.add(k);
            q.push([nr, nc]);
          }
        }
      }
    }
    const bfsMs = performance.now() - tB;

    const bench = {
      mode: "browser-sandbox-reference",
      task_pathfinding_25x25_20_runs: {
        astar_nodes_expanded: astarExp,
        astar_ms: Number(astarMs.toFixed(3)),
        baseline_bfs_nodes_expanded: bfsExp,
        baseline_bfs_ms: Number(bfsMs.toFixed(3)),
        node_reduction_pct: Number(((1 - astarExp / Math.max(1, bfsExp)) * 100).toFixed(2)),
      },
      tip: "Conecta PC Local o Mar de Vidrio para medir RSS RAM y Python AST con benchmark_3_tareas.py.",
    };
    return { output: JSON.stringify(bench, null, 2), exitCode: "0" };
  }

  return {
    output: `Sandbox del navegador: comando "${raw}" requiere PC Local (:8788) o Mar de Vidrio Local para ejecutarse en el sistema operativo. Usa "help" para ver comandos sandbox.`,
    exitCode: "127",
  };
}

export async function executeBashCommand(opts: {
  target: ResolvedBashTarget;
  cmd: string;
  cwd?: string;
  origen?: "usuario" | "ia";
  mdvToken?: string;
  pcToken?: string;
  pcUrl?: string;
  project: PubliForgeProject;
  activeMode: StudioMode;
  onUpdateProject: (
    updater: (prev: PubliForgeProject) => PubliForgeProject,
    recordHistory?: boolean
  ) => void;
  onChunk?: (chunk: string) => void;
  onProcId?: (procId: string) => void;
}): Promise<{ output: string; exitCode: string; touchedForge?: string }> {
  const { target, cmd, cwd, origen = "usuario" } = opts;
  const casa = mdvHost()?.terminal;
  if (casa && target !== "sandbox") {
    // La casa decide (Escudo): si el usuario dice que no, llega aquí como error y no se ejecuta nada.
    const r = await casa.ejecutar(cmd, { origen, cwd });
    if (r.output) opts.onChunk?.(r.output + "\n");
    return { output: r.output, exitCode: String(r.exitCode) };
  }

  if (target === "sandbox") {
    const res = runWorkspaceSandboxCommand({
      cmd,
      project: opts.project,
      activeMode: opts.activeMode,
      onUpdateProject: opts.onUpdateProject,
    });
    if (res.output) opts.onChunk?.(res.output + "\n");
    return res;
  }

  const isMdv = target === "mdv";
  const token = isMdv
    ? (opts.mdvToken ?? memoryMdvToken).trim()
    : (opts.pcToken ?? memoryPcToken).trim();
  if (!token) {
    throw new Error(
      isMdv
        ? "Falta el token de Consola Mar de Vidrio."
        : "Falta el Token PC de consola_pc_mdv.py."
    );
  }

  const url = isMdv
    ? "/api/terminal/ejecutar"
    : `${sanitizeLocalEndpoint(opts.pcUrl ?? memoryPcUrl)}/ejecutar`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-MDV-Token": token,
    },
    body: JSON.stringify({
      cmd,
      cwd: cwd || undefined,
      origen,
      timeoutSec: 120,
    }),
  });

  const procId = res.headers.get("X-MDV-Proc");
  if (procId) opts.onProcId?.(procId);

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    let msg = `Error HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(errText) as { error?: string };
      if (parsed.error) msg = parsed.error;
    } catch {
      if (errText) msg = errText;
    }
    throw new Error(msg);
  }

  let fullText = "";
  if (res.body && typeof res.body.getReader === "function") {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      opts.onChunk?.(chunk);
    }
    const tail = decoder.decode();
    if (tail) {
      fullText += tail;
      opts.onChunk?.(tail);
    }
  } else {
    fullText = await res.text();
    opts.onChunk?.(fullText);
  }

  let exitCode = "0";
  const finMatch = fullText.match(/\[\[fin:([^\]]+)\]\]\s*$/);
  if (finMatch) {
    exitCode = finMatch[1];
  }
  const cleanOutput = fullText.replace(/\n?\[\[fin:[^\]]+\]\]\s*$/, "").trim();
  return { output: cleanOutput, exitCode };
}

export async function stopBashCommand(opts: {
  target: ResolvedBashTarget;
  procId: string;
  mdvToken?: string;
  pcToken?: string;
  pcUrl?: string;
}): Promise<void> {
  if (opts.target === "sandbox" || !opts.procId) return;
  const casa = mdvHost()?.terminal;
  if (casa) { await casa.parar(); return; }
  const isMdv = opts.target === "mdv";
  const token = isMdv
    ? (opts.mdvToken ?? memoryMdvToken).trim()
    : (opts.pcToken ?? memoryPcToken).trim();
  if (!token) return;

  const url = isMdv
    ? "/api/terminal/parar"
    : `${sanitizeLocalEndpoint(opts.pcUrl ?? memoryPcUrl)}/parar`;

  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-MDV-Token": token,
    },
    body: JSON.stringify({ id: opts.procId }),
  });
}

export function applyExtendedForgePatch(
  rawPatch: Record<string, unknown>,
  currentProject: PubliForgeProject
): { project: PubliForgeProject; touched: string[] } {
  let working = normalizeProject(JSON.parse(JSON.stringify(currentProject)));
  const touched: string[] = [];

  // Reuse Mar de Vidrio standard envelope/partial mapper for brief, copies, motor, oficio, tiempo, mundo
  const standardKeys = ["project", "brief", "copies", "motor", "oficio", "tiempo", "mundo"];
  if (standardKeys.some((k) => k in rawPatch)) {
    try {
      const res = applyMarDeVidrioEnvelope(JSON.stringify(rawPatch), working);
      working = res.project;
      touched.push(res.summary);
    } catch {
      // Continue checking extended keys
    }
  }

  if (rawPatch.scene3d && typeof rawPatch.scene3d === "object") {
    const patch3d = rawPatch.scene3d as Record<string, unknown>;
    const cur3d = working.scene3d ?? defaultScene3D();
    const nextGameSpec: Game3DSpec | undefined =
      patch3d.gameSpec && typeof patch3d.gameSpec === "object"
        ? { ...(cur3d.gameSpec ?? defaultGame3D()), ...(patch3d.gameSpec as Partial<Game3DSpec>) }
        : cur3d.gameSpec;
    working = {
      ...working,
      scene3d: {
        ...cur3d,
        gameSpec: nextGameSpec,
      },
    };
    touched.push("Estudio 3D / Mundos 3D");
  }

  if (rawPatch.narraforge && typeof rawPatch.narraforge === "object" && working.forges) {
    const nfPatch = rawPatch.narraforge as Record<string, unknown>;
    working = {
      ...working,
      forges: {
        ...working.forges,
        narraforge: {
          ...working.forges.narraforge,
          ...(typeof nfPatch.title === "string" ? { title: nfPatch.title } : {}),
          ...(typeof nfPatch.premise === "string" ? { premise: nfPatch.premise } : {}),
          ...(typeof nfPatch.synopsis === "string" ? { synopsis: nfPatch.synopsis } : {}),
        },
      },
    };
    touched.push("NarraForge");
  }

  if (rawPatch.pixel2d && typeof rawPatch.pixel2d === "object" && working.pixel2d) {
    const p2 = rawPatch.pixel2d as Record<string, unknown>;
    working = {
      ...working,
      pixel2d: {
        ...working.pixel2d,
        ...(typeof p2.heroName === "string" ? { heroName: p2.heroName } : {}),
        ...(typeof p2.goalText === "string" ? { goalText: p2.goalText } : {}),
      },
    };
    touched.push("Pixel 2D");
  }

  return {
    project: normalizeProject(working),
    touched,
  };
}
