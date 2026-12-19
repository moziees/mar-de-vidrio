import type { Pixel2DLevel } from "../types/studio.ts";

type Cell = { c: number; r: number };

export function buildSnakeArena(level: Pixel2DLevel) {
  const { gridCols: cols, gridRows: rows, tiles, spawn } = level;
  const step = [{ c: 1, r: 0 }, { c: 0, r: 1 }, { c: -1, r: 0 }, { c: 0, r: -1 }];
  const open = tiles.map((tile) => tile !== 1);
  const preferred = spawn.row * cols + spawn.col;
  const visited = new Uint8Array(open.length);
  const starts = [preferred, ...open.keys()];

  for (const start of starts) {
    if (!open[start] || visited[start]) continue;
    const queue = [start];
    visited[start] = 1;
    const cells: Cell[] = [];
    for (const index of queue) {
      const current = { c: index % cols, r: Math.floor(index / cols) };
      cells.push(current);
      for (const { c, r } of step) {
        const x = current.c + c;
        const y = current.r + r;
        const next = y * cols + x;
        if (x >= 0 && x < cols && y >= 0 && y < rows && open[next] && !visited[next]) {
          visited[next] = 1;
          queue.push(next);
        }
      }
    }
    if (cells.length < 4) continue;

    const available = new Array<boolean>(open.length).fill(false);
    for (const index of queue) available[index] = true;
    const head = cells[0];
    const dir = step.find(({ c, r }) =>
      cells.some((cell) => cell.c === head.c + c && cell.r === head.r + r)
    )!;
    const segments = [head];
    for (let distance = 1; distance <= 2; distance++) {
      const tail = { c: head.c - dir.c * distance, r: head.r - dir.r * distance };
      if (!cells.some((cell) => cell.c === tail.c && cell.r === tail.r)) break;
      segments.push(tail);
    }
    return { cols, rows, available, cells, segments, dir, target: Math.min(14, cells.length) };
  }
  return null;
}

type Arena = NonNullable<ReturnType<typeof buildSnakeArena>>;

export function snakeAppleFor(arena: Arena, segments: Cell[], random = Math.random): Cell | null {
  const free = arena.cells.filter((cell) =>
    !segments.some((segment) => cell.c === segment.c && cell.r === segment.r)
  );
  return free[Math.floor(random() * free.length)] ?? null;
}

export function snakeBlocked(arena: Arena, head: Cell, segments: Cell[], growing: boolean) {
  return head.c < 0 || head.c >= arena.cols || head.r < 0 || head.r >= arena.rows ||
    !arena.available[head.r * arena.cols + head.c] ||
    segments.some((segment, i) =>
      (growing || i < segments.length - 1) && segment.c === head.c && segment.r === head.r
    );
}

export function drawSnakeArena(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  arena: (Arena & { backdrop?: HTMLCanvasElement }) | null,
  segments: Cell[],
  apple: Cell | null,
) {
  if (!arena) {
    ctx.fillStyle = "#F2F3F5";
    ctx.font = "16px system-ui";
    ctx.fillText("Deja al menos cuatro casillas libres y conectadas.", 24, 36);
    return;
  }
  const size = Math.min((width - 16) / arena.cols, (height - 16) / arena.rows);
  const left = (width - arena.cols * size) / 2;
  const top = (height - arena.rows * size) / 2;
  ctx.save();
  ctx.translate(left, top);
  const boardWidth = Math.ceil(arena.cols * size);
  const boardHeight = Math.ceil(arena.rows * size);
  if (!arena.backdrop || arena.backdrop.width !== boardWidth || arena.backdrop.height !== boardHeight) {
    const backdrop = document.createElement("canvas");
    backdrop.width = boardWidth;
    backdrop.height = boardHeight;
    const board = backdrop.getContext("2d");
    if (board) {
      for (let r = 0; r < arena.rows; r++) {
        for (let c = 0; c < arena.cols; c++) {
          board.fillStyle = arena.available[r * arena.cols + c]
            ? (r + c) % 2 ? "rgba(30,41,59,0.25)" : "rgba(15,23,42,0.4)"
            : "rgba(15,23,42,0.88)";
          board.fillRect(c * size, r * size, size, size);
        }
      }
      board.strokeStyle = "#60A5FA";
      board.strokeRect(0.5, 0.5, boardWidth - 1, boardHeight - 1);
      arena.backdrop = backdrop;
    }
  }
  if (arena.backdrop) ctx.drawImage(arena.backdrop, 0, 0);
  if (apple) {
    ctx.fillStyle = "#FB7185";
    ctx.beginPath();
    ctx.arc((apple.c + 0.5) * size, (apple.r + 0.5) * size, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [index, segment] of segments.entries()) {
    ctx.fillStyle = index === 0 ? "#86EFAC" : "#22C55E";
    ctx.fillRect((segment.c + 0.09) * size, (segment.r + 0.09) * size, size * 0.82, size * 0.82);
  }
  ctx.restore();
}
