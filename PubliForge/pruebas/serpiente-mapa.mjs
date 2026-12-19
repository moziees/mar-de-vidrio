import assert from "node:assert/strict";
import { Script } from "node:vm";
import { defaultPixel2D } from "../src/data/presets.ts";
import { buildStandalone2DHtml } from "../src/engine/pixel2dExport.ts";
import { buildSnakeArena, snakeAppleFor, snakeBlocked } from "../src/engine/pixel2dSnake.ts";

const level = {
  id: "escenario",
  name: "Escenario con pared",
  gridCols: 10,
  gridRows: 8,
  spawn: { col: 2, row: 3 },
  tiles: new Array(80).fill(0),
};
for (let row = 0; row < level.gridRows; row++) level.tiles[row * 10 + 5] = 1;
const arena = buildSnakeArena(level);
assert.ok(arena);
assert.equal(arena.cells.length, 40);
assert.ok(snakeBlocked(arena, { c: 5, r: 3 }, arena.segments, false));
assert.ok(snakeBlocked(arena, { c: 6, r: 3 }, arena.segments, false));
assert.deepEqual(arena.segments[0], { c: 2, r: 3 });
const apple = snakeAppleFor(arena, arena.segments, () => 0.99);
assert.ok(apple && apple.c < 5);
assert.ok(!arena.segments.some((part) => part.c === apple.c && part.r === apple.r));
const project = { ...defaultPixel2D(), mode: "snake2d", levels: [level] };
const html = buildStandalone2DHtml(project);
const payload = JSON.parse(html.match(/^const D = (.*);$/m)[1]);
assert.deepEqual(payload.snakeArenas[0], arena);
assert.doesNotThrow(() => new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
assert.throws(() => buildStandalone2DHtml({
  ...project, levels: [{ ...level, tiles: new Array(80).fill(1) }],
}), /cuatro casillas libres y conectadas/);
console.log("Serpiente: paredes, salida y fruta verificadas en la arena que se exporta.");
