/**
 * A tiny Tilt puzzle. Tilting the board slides every block until something stops it.
 * `#` is a wall, `G` the goal, `R` the block that must end on the goal, `B` a helper block.
 */
export type Dir = "up" | "down" | "left" | "right";
export type Cell = [x: number, y: number];
export type Step = { dir: Dir | null; blocks: Cell[] };
export type Board = { size: number; walls: Set<number>; goal: number; start: number[] };

const DIRS: Record<Dir, Cell> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function parseBoard(rows: string[]): Board {
  const size = rows.length;
  const walls = new Set<number>();
  const helpers: number[] = [];
  let goal = -1;
  let red = -1;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const i = y * size + x;
      if (ch === "#") walls.add(i);
      if (ch === "G") goal = i;
      if (ch === "R") red = i;
      if (ch === "B") helpers.push(i);
    }),
  );
  return { size, walls, goal, start: [red, ...helpers] };
}

export function slide(board: Board, blocks: number[], dir: Dir): number[] {
  const { size, walls } = board;
  const [dx, dy] = DIRS[dir];
  const next = [...blocks];
  // Move the blocks nearest the downhill edge first so they stack correctly.
  const depth = (i: number) => (i % size) * dx + Math.floor(i / size) * dy;
  const order = blocks.map((_, i) => i).sort((a, b) => depth(blocks[b]!) - depth(blocks[a]!));
  for (const b of order) {
    let x = next[b]! % size;
    let y = Math.floor(next[b]! / size);
    for (;;) {
      const nx = x + dx;
      const ny = y + dy;
      const n = ny * size + nx;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size || walls.has(n)) break;
      if (next.some((o, i) => i !== b && o === n)) break;
      x = nx;
      y = ny;
    }
    next[b] = y * size + x;
  }
  return next;
}

/** Breadth-first search, so the first solution found is also the shortest. */
export function solve(board: Board): Step[] | null {
  const cells = (s: number[]): Cell[] => s.map((i) => [i % board.size, Math.floor(i / board.size)]);
  const queue: { blocks: number[]; path: Step[] }[] = [
    { blocks: board.start, path: [{ dir: null, blocks: cells(board.start) }] },
  ];
  const seen = new Set([board.start.join()]);
  for (let head = 0; head < queue.length; head++) {
    const { blocks, path } = queue[head]!;
    if (blocks[0] === board.goal) return path;
    for (const dir of Object.keys(DIRS) as Dir[]) {
      const next = slide(board, blocks, dir);
      const key = next.join();
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ blocks: next, path: [...path, { dir, blocks: cells(next) }] });
    }
  }
  return null;
}
