type GridPoint = { col: number; row: number };

export function buildRaceLevel(cols: number, rows: number, random: () => number) {
  if (cols < 20 || rows < 9) return null;

  const start = { col: 2, row: Math.floor(rows / 2) };
  const top = 2;
  const bottom = rows - 3;
  const bendRows = random() < 0.5 ? [top, bottom, top] : [bottom, top, bottom];
  const tiles = new Array<number>(cols * rows).fill(1);
  let position = start;

  function openTrack({ col, row }: GridPoint) {
    for (let y = row - 1; y <= row + 1; y++) {
      for (let x = col - 1; x <= col + 1; x++) tiles[y * cols + x] = 0;
    }
  }

  function extendTo(target: GridPoint) {
    while (position.col !== target.col || position.row !== target.row) {
      position = {
        col: position.col + Math.sign(target.col - position.col),
        row: position.row + Math.sign(target.row - position.row),
      };
      openTrack(position);
    }
  }

  openTrack(start);
  for (const [index, row] of bendRows.entries()) {
    const col = Math.round(((index + 1) * (cols - 6)) / 4) + 2;
    extendTo({ col, row: position.row });
    extendTo({ col, row });
  }
  extendTo({ col: cols - 3, row: position.row });
  openTrack(position);
  tiles[position.row * cols + position.col] = 5;
  return { tiles, spawn: start };
}
