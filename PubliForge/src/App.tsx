/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { HubStudio } from "./components/HubStudio";
import { GraphicStudio } from "./components/GraphicStudio";
import { VideoStudio } from "./components/VideoStudio";
import { Studio3D } from "./components/Studio3D";
import { PixelForgeStudio } from "./components/PixelForgeStudio";
import { WebtoonStudio } from "./components/WebtoonStudio";
import { CampaignStudio } from "./components/CampaignStudio";
import { NarraForgeStudio } from "./components/NarraForgeStudio";
import { CalcoForgeStudio } from "./components/CalcoForgeStudio";
import { ForgeSuiteStudio } from "./components/ForgeSuiteStudio";
import { NuevasForjasStudio } from "./components/NuevasForjasStudio";
import { ForjasParty3DStudio } from "./components/ForjasParty3DStudio";
import { LibraryStudio } from "./components/LibraryStudio";
import { ExportModal } from "./components/ExportModal";
import { MultiAiModal } from "./components/MultiAiModal";
import { TerminalConsoleModal } from "./components/TerminalConsoleModal";
import { GAME2D_GENRE_CATALOG, GAME3D_GENRE_CATALOG } from "./data/catalogs";
import { PRESET_PROJECTS, defaultGame3D, defaultPixel2D, defaultScene3D, normalizeProject, uid } from "./data/presets";
import { applyMarDeVidrioEnvelope, loadAiSettings, saveAiSettings } from "./engine/aiRouter";
import { captureTerminalTokenFromUrlHash, setMemoryMdvToken } from "./engine/terminalBridge";
import { mdvHost, type MdvEstudioPuente } from "./engine/mdvHost";
import {
  clearWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
} from "./engine/persistence";
import type {
  AiStudioSettings,
  Game3DMode,
  MediaAsset,
  Pixel2DGameMode,
  PubliForgeProject,
  StudioMode,
  UiThemeId,
} from "./types/studio";

function getInitialUrlParams(): { mode?: StudioMode; roomCode?: string } {
  if (typeof window === "undefined") return {};
  const sp = new URLSearchParams(window.location.search);
  const roomCode = sp.get("room")?.trim().toUpperCase();
  const modeParam = sp.get("mode") as StudioMode | null;
  if (roomCode) return { mode: "forjasparty", roomCode };
  if (modeParam) return { mode: modeParam };
  return {};
}

export interface AppProps {
  /* Montaje dentro de Mar de Vidrio: forja inicial y elemento que recibe el tema. */
  modoInicial?: StudioMode;
  temaEn?: HTMLElement;
}

export default function App({ modoInicial, temaEn }: AppProps = {}) {
  const initialParams = modoInicial ? { mode: modoInicial } as ReturnType<typeof getInitialUrlParams> : getInitialUrlParams();
  const [activeMode, setActiveMode] = useState<StudioMode>(
    initialParams.mode ?? "hub"
  );
  const [initialRoomCode] = useState<string | undefined>(initialParams.roomCode);
  const [project, setProject] = useState<PubliForgeProject>(() =>
    normalizeProject(JSON.parse(JSON.stringify(PRESET_PROJECTS[0].project)))
  );
  const [mediaMap, setMediaMap] = useState<Map<string, MediaAsset>>(
    () => new Map()
  );
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalStatus, setTerminalStatus] = useState<{ label: string; connected: boolean }>({
    label: "Bash",
    connected: false,
  });
  const [aiSettings, setAiSettings] = useState<AiStudioSettings>(() => loadAiSettings());
  /* Dentro de Mar de Vidrio: sin barra propia, la IA se elige en «Motores y modelos» de la casa. */
  const incrustado = Boolean(temaEn);
  const abrirIA = useCallback(() => {
    const host = mdvHost();
    if (incrustado && host?.abrirMotores) host.abrirMotores();
    else setAiModalOpen(true);
  }, [incrustado]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const host = mdvHost();
    if (host) {
      // Mar de Vidrio ya leyó la sesión de terminal del lanzador: no se toca su URL.
      const token = host.tokenTerminal?.() || "";
      if (token) setMemoryMdvToken(token);
      return;
    }
    captureTerminalTokenFromUrlHash();
  }, []);

  // Mar de Vidrio cambia de forja sin volver a montar (botones de su barra de forjas).
  useEffect(() => {
    const onModo = (e: Event) => {
      const modo = (e as CustomEvent<StudioMode>).detail;
      if (modo) setActiveMode(modo);
    };
    window.addEventListener("mdv-forja-modo", onModo);
    return () => window.removeEventListener("mdv-forja-modo", onModo);
  }, []);

  const handleChangeAiSettings = useCallback((next: AiStudioSettings) => {
    setAiSettings(next);
    saveAiSettings(next);
  }, []);

  const [history, setHistory] = useState<PubliForgeProject[]>([]);
  const [future, setFuture] = useState<PubliForgeProject[]>([]);

  // Restore saved IndexedDB workspace on startup
  useEffect(() => {
    let active = true;
    loadWorkspaceState()
      .then((saved) => {
        if (!active || !saved) return;
        setProject(saved.project);
        setMediaMap(() => {
          const map = new Map<string, MediaAsset>();
          for (const a of saved.assets) map.set(a.id, a);
          return map;
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync data-ui-theme attribute on document root for smooth global styling
  const activeUiTheme: UiThemeId = project.uiTheme || "forja-pro";
  useEffect(() => {
    (temaEn ?? document.documentElement).setAttribute("data-ui-theme", activeUiTheme);
  }, [activeUiTheme, temaEn]);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      saveWorkspaceState(project, mediaMap).catch(() => {});
    }, 550);
    return () => clearTimeout(t);
  }, [project, mediaMap, hydrated]);

  const updateProject = useCallback(
    (
      updater: (prev: PubliForgeProject) => PubliForgeProject,
      recordHistory = false
    ) => {
      setProject((prev) => {
        const next = updater(prev);
        if (recordHistory) {
          setHistory((h) => [...h.slice(-24), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFuture((f) => [project, ...f]);
      setProject(previous);
      return h.slice(0, -1);
    });
  }, [project]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h, project]);
      setProject(next);
      return f.slice(1);
    });
  }, [project]);

  // Acciones que Mar de Vidrio pone en la cabecera de la ventana de la forja.
  useEffect(() => {
    const onAccion = (e: Event) => {
      const accion = (e as CustomEvent<string>).detail;
      if (accion === "exportar") setExportOpen(true);
      else if (accion === "deshacer") handleUndo();
      else if (accion === "rehacer") handleRedo();
      else if (accion === "inicio") setActiveMode("hub");
      else if (accion === "bibliotecas") setActiveMode("library");
      else if (accion === "terminal") setTerminalOpen(true);
    };
    window.addEventListener("mdv-forja-accion", onAccion);
    return () => window.removeEventListener("mdv-forja-accion", onAccion);
  }, [handleUndo, handleRedo]);


  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");
      if (isInput) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const registerMedia = useCallback(
    async (file: File, kind: "image" | "audio" | "video" | "model3d"): Promise<MediaAsset> => {
      const id = uid("media");
      const url = URL.createObjectURL(file);
      const bitmap = kind === "image" ? await createImageBitmap(file) : undefined;
      const asset: MediaAsset = {
        id,
        name: file.name,
        kind,
        mimeType: file.type,
        file,
        url,
        bitmap,
      };
      setMediaMap((prev) => {
        const next = new Map(prev);
        next.set(id, asset);
        return next;
      });
      return asset;
    },
    []
  );

  const replaceProject = useCallback(
    (nextProject: PubliForgeProject, restoredAssets?: MediaAsset[]) => {
      setHistory([]);
      setFuture([]);
      setSelectedSlideIndex(0);
      if (restoredAssets) {
        setMediaMap((prev) => {
          for (const item of prev.values()) {
            URL.revokeObjectURL(item.url);
            item.bitmap?.close?.();
          }
          const next = new Map<string, MediaAsset>();
          for (const a of restoredAssets) next.set(a.id, a);
          return next;
        });
      }
      setProject(normalizeProject(nextProject));
    },
    []
  );

  // Allow direct same-origin postMessage sync with the Mar de Vidrio workspace shell
  useEffect(() => {
    const onWindowMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!event.data || typeof event.data !== "object") return;
      const msg = event.data as Record<string, unknown>;
      if (msg.protocol === "mar-de-vidrio/1.0" || msg.type === "mar-de-vidrio:apply") {
        try {
          const payload = msg.payload && typeof msg.payload === "object" ? msg.payload : msg;
          const { project: synced } = applyMarDeVidrioEnvelope(
            JSON.stringify(payload),
            project
          );
          replaceProject(synced);
        } catch {
          // Ignore invalid payloads safely
        }
      }
    };
    window.addEventListener("message", onWindowMessage);
    return () => window.removeEventListener("message", onWindowMessage);
  }, [project, replaceProject]);

  const handleApplyPreset = useCallback(
    (presetId: string) => {
      const found = PRESET_PROJECTS.find((p) => p.id === presetId);
      if (!found) return;
      replaceProject(JSON.parse(JSON.stringify(found.project)));
      if (presetId === "seul-romance") setActiveMode("webtoon");
      else if (presetId === "lumiere") setActiveMode("graphic");
    },
    [replaceProject]
  );

  const handleResetWorkspace = useCallback(async () => {
    await clearWorkspaceState().catch(() => {});
    replaceProject(
      JSON.parse(JSON.stringify(PRESET_PROJECTS[0].project)),
      []
    );
  }, [replaceProject]);

  const handleSend3DToGraphic = useCallback(
    (asset: MediaAsset) => {
      updateProject(
        (prev) => ({
          ...prev,
          graphic: {
            ...prev.graphic,
            slides: prev.graphic.slides.map((s, idx) =>
              idx === Math.min(selectedSlideIndex, prev.graphic.slides.length - 1)
                ? { ...s, mediaId: asset.id }
                : s
            ),
          },
        }),
        true
      );
      setActiveMode("graphic");
    },
    [selectedSlideIndex, updateProject]
  );

  const handleSend3DToWebtoon = useCallback(
    (asset: MediaAsset) => {
      updateProject(
        (prev) => ({
          ...prev,
          webtoon: {
            ...prev.webtoon,
            panels: prev.webtoon.panels.map((p, idx) =>
              idx === 0 ? { ...p, mediaId: asset.id } : p
            ),
          },
        }),
        true
      );
      setActiveMode("webtoon");
    },
    [updateProject]
  );

  const handleSend3DClipToVideo = useCallback(
    (asset: MediaAsset) => {
      updateProject(
        (prev) => ({
          ...prev,
          video: {
            ...prev.video,
            bgVideoMediaId: asset.id,
            bgVideoName: asset.name,
            bgVideoMuted: true,
          },
        }),
        true
      );
      setActiveMode("video");
    },
    [updateProject]
  );

  const handleLaunch3DMode = useCallback(
    (mode: Game3DMode) => {
      const kit = GAME3D_GENRE_CATALOG.find((k) => k.spec.mode === mode);
      updateProject(
        (prev) => {
          const baseScene = prev.scene3d || defaultScene3D();
          const baseSpec = baseScene.gameSpec || defaultGame3D();
          return {
            ...prev,
            scene3d: {
              ...baseScene,
              workspaceTab: "game3d",
              gameSpec: {
                ...baseSpec,
                ...(kit?.spec || {}),
                mode,
              },
            },
          };
        },
        true
      );
      setActiveMode("ultraforge");
    },
    [updateProject]
  );

  const handleLaunch2DMode = useCallback(
    (mode: Pixel2DGameMode) => {
      const kit = GAME2D_GENRE_CATALOG.find((k) => k.mode === mode);
      updateProject(
        (prev) => {
          const base2d = prev.pixel2d || defaultPixel2D();
          const next2d = kit
            ? kit.build(base2d)
            : { ...base2d, mode };
          return {
            ...prev,
            pixel2d: {
              ...next2d,
              mode,
            },
          };
        },
        true
      );
      setActiveMode("pixel2d");
    },
    [updateProject]
  );

  /* Puente para las IAs de Mar de Vidrio (capacidades forja.* del catálogo de la casa): leen el proyecto,
     lo cambian (cada cambio se puede deshacer) y lanzan las mismas acciones que los botones. */
  const proyectoRef = useRef(project);
  proyectoRef.current = project;
  const modoRef = useRef(activeMode);
  modoRef.current = activeMode;
  useEffect(() => {
    const host = mdvHost();
    if (!host) return;
    const secciones = () => Object.keys(proyectoRef.current).filter((k) => !["app", "version", "updatedAt"].includes(k));
    const puente: MdvEstudioPuente = {
      modo: () => modoRef.current,
      irA: (modo) => setActiveMode(modo as StudioMode),
      secciones,
      leer: (seccion) => {
        const p = proyectoRef.current as unknown as Record<string, unknown>;
        if (!seccion) return { modo: modoRef.current, secciones: secciones() };
        if (!(seccion in p)) throw new Error("No existe la sección «" + seccion + "». Hay: " + secciones().join(", "));
        return JSON.parse(JSON.stringify(p[seccion] ?? null));
      },
      cambiar: (seccion, datos) => {
        if (!secciones().includes(seccion)) throw new Error("No existe la sección «" + seccion + "». Hay: " + secciones().join(", "));
        if (!datos || typeof datos !== "object" || Array.isArray(datos)) throw new Error("datos debe ser un objeto con los campos a cambiar");
        updateProject((prev) => {
          const actual = (prev as unknown as Record<string, unknown>)[seccion];
          const nuevo = actual && typeof actual === "object" && !Array.isArray(actual) ? { ...(actual as object), ...datos } : datos;
          return normalizeProject({ ...prev, [seccion]: nuevo } as PubliForgeProject);
        }, true);
        return "Cambiado «" + seccion + "» (" + Object.keys(datos).join(", ") + "). Se puede deshacer con «Deshacer».";
      },
      accion: (accion) => window.dispatchEvent(new CustomEvent("mdv-forja-accion", { detail: accion })),
      juego2d: (genero) => {
        if (!GAME2D_GENRE_CATALOG.some((k) => k.mode === genero)) throw new Error("Género 2D desconocido: " + genero);
        handleLaunch2DMode(genero as Pixel2DGameMode);
        return "Juego 2D «" + genero + "» preparado en Videojuegos.";
      },
      juego3d: (genero) => {
        if (!GAME3D_GENRE_CATALOG.some((k) => k.spec.mode === genero)) throw new Error("Género 3D desconocido: " + genero);
        handleLaunch3DMode(genero as Game3DMode);
        return "Juego 3D «" + genero + "» preparado en UltraForge.";
      },
      generos2d: () => GAME2D_GENRE_CATALOG.map((k) => ({ modo: String(k.mode), nombre: k.name })),
      generos3d: () => GAME3D_GENRE_CATALOG.map((k) => ({ modo: String(k.spec.mode), nombre: k.name })),
    };
    host.estudio = puente;
    return () => {
      if (host.estudio === puente) delete host.estudio;
    };
  }, [updateProject, handleLaunch2DMode, handleLaunch3DMode]);

  return (
    <div
      data-ui-theme={activeUiTheme}
      className={`${temaEn ? "h-full w-full" : "h-screen w-screen"} flex flex-col overflow-hidden bg-[var(--ui-bg)] text-[var(--ui-ink)]`}
    >
      {!incrustado && <TopBar
        activeMode={activeMode}
        uiTheme={activeUiTheme}
        aiSettings={aiSettings}
        presets={PRESET_PROJECTS.map((p) => ({ id: p.id, label: p.label }))}
        onSelectMode={setActiveMode}
        onSelectTheme={(uiTheme) => updateProject((prev) => ({ ...prev, uiTheme }), true)}
        onApplyPreset={handleApplyPreset}
        onOpenAiModal={() => abrirIA()}
        onOpenTerminal={() => setTerminalOpen(true)}
        terminalStatus={terminalStatus}
        onOpenExport={() => setExportOpen(true)}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />}

      {activeMode === "hub" && (
        <HubStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          onNavigateStudio={setActiveMode}
          onLaunch3DMode={handleLaunch3DMode}
          onLaunch2DMode={handleLaunch2DMode}
          onOpenExport={() => setExportOpen(true)}
        />
      )}

      {activeMode === "library" && (
        <LibraryStudio
          project={project}
          onUpdateProject={updateProject}
          onNavigateStudio={setActiveMode}
        />
      )}

      {activeMode === "graphic" && (
        <GraphicStudio
          project={project}
          mediaMap={mediaMap}
          selectedSlideIndex={selectedSlideIndex}
          onSelectSlide={setSelectedSlideIndex}
          onUpdateProject={updateProject}
          onRegisterMedia={(f) => registerMedia(f, "image")}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />
      )}

      {activeMode === "video" && (
        <VideoStudio
          project={project}
          aiSettings={aiSettings}
          mediaMap={mediaMap}
          selectedSlideIndex={selectedSlideIndex}
          onSelectSlide={setSelectedSlideIndex}
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
        />
      )}

      {activeMode === "scene3d" && (
        <Studio3D
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          initialTab="modeler"
          onNavigateStudio={setActiveMode}
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onSendCaptureToGraphic={handleSend3DToGraphic}
          onSendCaptureToWebtoon={handleSend3DToWebtoon}
          onSendClipToVideo={handleSend3DClipToVideo}
        />
      )}

      {activeMode === "ultraforge" && (
        <Studio3D
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          initialTab="game3d"
          onNavigateStudio={setActiveMode}
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onSendCaptureToGraphic={handleSend3DToGraphic}
          onSendCaptureToWebtoon={handleSend3DToWebtoon}
          onSendClipToVideo={handleSend3DClipToVideo}
        />
      )}

      {(activeMode === "odisea" || activeMode === "iliada" || activeMode === "nexo") && (
        <NuevasForjasStudio
          mode={activeMode}
          aiSettings={aiSettings}
          onOpenAiModal={() => setAiModalOpen(true)}
        />
      )}

      {activeMode === "forjasparty" && (
        <ForjasParty3DStudio
          project={project}
          onUpdateProject={updateProject}
          initialRoomCode={initialRoomCode}
        />
      )}

      {activeMode === "pixel2d" && (
        <PixelForgeStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          initialSubTab="level"
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onSendSpriteToGraphic={handleSend3DToGraphic}
          onSendSpriteToWebtoon={handleSend3DToWebtoon}
        />
      )}

      {activeMode === "artforge" && (
        <PixelForgeStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          initialSubTab="sprites"
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onSendSpriteToGraphic={handleSend3DToGraphic}
          onSendSpriteToWebtoon={handleSend3DToWebtoon}
        />
      )}

      {activeMode === "webtoon" && (
        <WebtoonStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          onUpdateProject={updateProject}
          onRegisterMedia={(f) => registerMedia(f, "image")}
        />
      )}

      {activeMode === "campaign" && (
        <CampaignStudio
          project={project}
          mediaMap={mediaMap}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          onReplaceProject={replaceProject}
          onUpdateProject={updateProject}
          onNavigateStudio={setActiveMode}
          onResetWorkspace={handleResetWorkspace}
        />
      )}

      {activeMode === "narraforge" && (
        <NarraForgeStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          onUpdateProject={updateProject}
          onNavigateStudio={setActiveMode}
        />
      )}

      {activeMode === "calcoforge" && (
        <CalcoForgeStudio
          project={project}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          mediaMap={mediaMap}
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onSendClipToVideo={handleSend3DClipToVideo}
          onNavigateStudio={setActiveMode}
        />
      )}

      {(activeMode === "musica" ||
        activeMode === "mundoforge" ||
        activeMode === "tiempoforge" ||
        activeMode === "motorforge" ||
        activeMode === "oficioforge" ||
        activeMode === "ojos" ||
        activeMode === "gitforge") && (
        <ForgeSuiteStudio
          mode={activeMode}
          project={project}
          mediaMap={mediaMap}
          aiSettings={aiSettings}
          onOpenAiModal={() => abrirIA()}
          onUpdateProject={updateProject}
          onRegisterMedia={registerMedia}
          onNavigateStudio={setActiveMode}
        />
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        project={project}
        mediaMap={mediaMap}
        selectedSlideIndex={selectedSlideIndex}
        onGoToVideoStudio={() => setActiveMode("video")}
      />

      <MultiAiModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        aiSettings={aiSettings}
        onChangeAiSettings={handleChangeAiSettings}
        project={project}
        onReplaceProject={(next) => replaceProject(next)}
        onOpenTerminal={() => {
          setAiModalOpen(false);
          setTerminalOpen(true);
        }}
      />

      <TerminalConsoleModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        activeMode={activeMode}
        project={project}
        aiSettings={aiSettings}
        onOpenAiModal={() => {
          setTerminalOpen(false);
          abrirIA();
        }}
        onUpdateProject={updateProject}
        onBridgeStatusChange={setTerminalStatus}
      />
    </div>
  );
}
