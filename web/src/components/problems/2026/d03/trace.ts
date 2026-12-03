import { grid } from '../../viz/lib';
import type { TraceFn } from '../../viz/types';

/** Four corners [row, col], in order around the square. */
export type Square = [number, number][];

export interface Frame {
  /** tree positions [row, col] (shared) */
  trees: [number, number][];
  rows: number;
  cols: number;
  /** squares in the order they are found (shared) */
  squares: Square[];
  /** number of squares found so far */
  found: number;
  /** current corner A being scanned, as an index in `trees` */
  anchor: number;
}

export const trace: TraceFn<Frame> = (input, part) => {
  const g = grid(input);
  const rows = g.length;
  const cols = g[0].length;
  const trees: [number, number][] = [];
  g.forEach((line, r) => line.forEach((ch, c) => ch === '#' && trees.push([r, c])));
  const set = new Set(trees.map(([r, c]) => r * cols + c));
  const has = (r: number, c: number) =>
    r >= 0 && r < rows && c >= 0 && c < cols && set.has(r * cols + c);

  const squares: Square[] = [];
  const foundAt: number[] = [];
  // A square is counted from its first corner A in reading order, with B after A and the
  // other two corners at A and B shifted by the quarter-turned side (dc, -dr).
  trees.forEach((a, i) => {
    for (let j = i + 1; j < trees.length; j++) {
      const b = trees[j];
      const dr = b[0] - a[0];
      const dc = b[1] - a[1];
      if (part === 1 && dr !== 0) break; // trees are in reading order: same row first
      const c1: [number, number] = [b[0] + dc, b[1] - dr];
      const d1: [number, number] = [a[0] + dc, a[1] - dr];
      const after = ([r, c]: [number, number]) => r > a[0] || (r === a[0] && c > a[1]);
      if (after(c1) && after(d1) && has(...c1) && has(...d1)) squares.push([a, b, c1, d1]);
    }
    foundAt.push(squares.length);
  });

  const frames: Frame[] = [];
  const every = Math.max(1, Math.ceil(trees.length / 300));
  for (let i = 0; i < trees.length; i++)
    if (i % every === 0 || i === trees.length - 1)
      frames.push({ trees, rows, cols, squares, found: foundAt[i], anchor: i });
  return { frames, answer: squares.length };
};
