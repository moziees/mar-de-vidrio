import assert from "node:assert/strict";
import { createVideoDiskSink } from "../src/engine/videoDiskSink.ts";

const events = [];
let unblock;
const blocked = new Promise((resolve) => { unblock = resolve; });
const sink = createVideoDiskSink({
  async write(blob) {
    await blocked;
    events.push(blob.size);
  },
  async close() { events.push("cierre"); },
  async abort() { events.push("cancelado"); },
});
const block = new Blob([new Uint8Array(5 * 1024 * 1024)]);
sink.append(block);
sink.append(block);
sink.append(new Blob(["final"]));
assert.equal(sink.shouldPause(false), true);
unblock();
await sink.finish();
assert.equal(sink.shouldPause(true), false);
assert.deepEqual(events, [block.size, block.size, 5, "cierre"]);

const fail = createVideoDiskSink({
  async write() { throw new Error("Disco lleno"); },
  async close() { assert.fail("no se cierra una grabación fallida"); },
  async abort() { events.push("cancelado"); },
});
fail.append(new Blob(["datos"]));
await assert.rejects(fail.finish(), /Disco lleno/);
await fail.abort();
assert.equal(events.at(-1), "cancelado");

const overload = createVideoDiskSink({
  async write() { assert.fail("una cola excedida no inicia más escrituras"); },
  async close() { assert.fail("no debe guardar una grabación truncada"); },
  async abort() {},
});
for (let index = 0; index < 7; index++) overload.append(block);
await assert.rejects(overload.finish(), /ritmo de grabación/);
await overload.abort();

console.log("Grabación en disco: orden, pausa, cola acotada y fallo sin entrega.");
