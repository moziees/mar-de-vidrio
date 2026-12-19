import assert from "node:assert/strict";
import { normalizeProject, PRESET_PROJECTS } from "../src/data/presets.ts";
import { buildStandalone2DHtml } from "../src/engine/pixel2dExport.ts";
import { buildRaceLevel } from "../src/engine/pixel2dRaceLevel.ts";

const project = normalizeProject(structuredClone(PRESET_PROJECTS[0].project));
project.pixel2d.levels[0].backgroundMediaId = "costa";
project.pixel2d.levels[1].backgroundMediaId = "montaña";
const saved = normalizeProject(JSON.parse(JSON.stringify(project)));
const assets = {
  costa: { kind: "image", name: "costa", dataUrl: "data:image/png;base64,AA==" },
  montaña: { kind: "image", name: "montaña", dataUrl: "data:image/png;base64,QQ==" },
};
const html = buildStandalone2DHtml(saved.pixel2d, assets);
const payload = JSON.parse(html.match(/^const D = (.*);$/m)[1]);
assert.deepEqual(payload.levels.slice(0, 2).map((level) => level.backgroundMediaId), ["costa", "montaña"]);
assert.deepEqual(payload.lifecycleMedia, assets);
assert.match(html, /backgroundImageId !== bgId/);

for (const [cols, rows] of [[20, 9], [48, 14], [96, 20]]) {
  const layouts = [0.2, 0.8].map((seed) => buildRaceLevel(cols, rows, () => seed));
  assert.notDeepEqual(layouts[0].tiles, layouts[1].tiles);
  for (const { tiles, spawn } of layouts) {
    assert.equal(tiles.length, cols * rows);
    const start = spawn.row * cols + spawn.col;
    const goal = tiles.indexOf(5);
    assert.ok(goal >= 0);
    const frontier = [start];
    const visited = new Set(frontier);
    for (const cell of frontier) {
      for (const next of [cell - 1, cell + 1, cell - cols, cell + cols]) {
        if (next >= 0 && next < tiles.length && tiles[next] !== 1 && !visited.has(next)) {
          visited.add(next);
          frontier.push(next);
        }
      }
    }
    assert.ok(visited.has(goal), "la salida debe comunicar con la meta");
    assert.ok([...visited].some((cell) => Math.floor(cell / cols) < spawn.row - 1));
    assert.ok([...visited].some((cell) => Math.floor(cell / cols) > spawn.row + 1));
  }
}
assert.equal(buildRaceLevel(19, 9, () => 0.2), null);
console.log("Fondos por nivel exportados y circuitos conectados y distintos en los tres tamaños.");
