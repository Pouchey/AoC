import { ints } from '../../viz/lib';
import type { TraceFn } from '../../viz/types';

export interface Frame {
  /** IDs in list order (shared); this frame has tallied the first `seen` */
  ids: number[];
  /** distinct IDs, ascending (shared) */
  keys: number[];
  seen: number;
  /** highest final count, for a fixed bar scale */
  max: number;
  /** current top (part 1) or bottom (part 2) 3 IDs */
  picked: number[];
}

export const tally = (ids: number[], seen: number) => {
  const counts = new Map<number, number>();
  for (let k = 0; k < seen; k++) counts.set(ids[k], (counts.get(ids[k]) ?? 0) + 1);
  return counts;
};

const pick = (counts: Map<number, number>, part: 1 | 2) =>
  [...counts]
    .sort((a, b) => (part === 1 ? b[1] - a[1] : a[1] - b[1]))
    .slice(0, 3)
    .map(([id]) => id);

export const trace: TraceFn<Frame> = (input, part) => {
  const ids = ints(input);
  const keys = [...new Set(ids)].sort((a, b) => a - b);
  const max = Math.max(...tally(ids, ids.length).values());
  const frames: Frame[] = [];
  const every = Math.max(1, Math.ceil(ids.length / 300));
  const counts = new Map<number, number>();
  ids.forEach((id, k) => {
    counts.set(id, (counts.get(id) ?? 0) + 1);
    if ((k + 1) % every === 0 || k === ids.length - 1)
      frames.push({ ids, keys, seen: k + 1, max, picked: pick(counts, part) });
  });
  const picked = pick(counts, part);
  return { frames, answer: picked.reduce((a, b) => a * b, 1) };
};
