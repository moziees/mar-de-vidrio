import { defaultGameLifecycle, defaultPixel2D } from "../data/presets.ts";
import { buildStandalone2DHtml } from "./pixel2dExport.ts";
import { buildRaceLevel } from "./pixel2dRaceLevel.ts";

export function exportMdvGame(mode: "plataformas" | "carreras", title: string) {
  const data = defaultPixel2D();
  data.title = title || (mode === "carreras" ? "Gran Premio de Vidrio" : data.title);
  data.lifecycle = defaultGameLifecycle(data.title, data.accentColor);
  if (mode === "carreras") {
    data.mode = "racing2d";
    Object.assign(data.lifecycle.startMenu, {
      subtitle: "DOS CIRCUITOS",
      tagline: "Conduce hasta la meta de cada circuito.",
      ctaLabel: "INICIAR CARRERA",
    });
    const scenes = [
      ["Salida", "Avanza por el trazado hasta llegar a la meta."],
      ["Segundo circuito", "Superaste el primer trazado. Sigue hasta la segunda meta."],
      ["Victoria", "Has completado el gran premio."],
    ];
    data.lifecycle.slots.forEach((slot, index) => {
      [slot.title, slot.text] = scenes[index];
      slot.speaker = "CONTROL DE CARRERA";
    });
    data.levels = [0.2, 0.8].map((seed, index) => {
      const gridCols = 48;
      const gridRows = 14;
      const course = buildRaceLevel(gridCols, gridRows, () => seed)!;
      return {
        ...course,
        id: "circuito-" + (index + 1),
        name: "Circuito " + (index + 1),
        gridCols,
        gridRows,
        decorTiles: new Array<number>(gridCols * gridRows).fill(0),
        bgColor: data.bgColor,
        accentColor: data.accentColor,
        solidColor: data.solidColor,
      };
    });
  }
  return buildStandalone2DHtml(data);
}
