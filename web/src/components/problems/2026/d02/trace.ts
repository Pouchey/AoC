import type { TraceFn } from '../../viz/types';

export const COLORS = 'roygbv';

export interface Frame {
  /** color index taken at each step (shared) */
  seq: number[];
  /** cumulative position after each step, pos[0] = 0 at the start (shared) */
  pos: number[];
  /** number of steps done in this frame */
  step: number;
  /** letters left per color */
  remaining: number[];
}

/** Distance from color `from` to the next waypoint of color `to` (6 when equal). */
const distance = (from: number, to: number) => ((to - from + 5) % 6) + 1;

export const trace: TraceFn<Frame> = (input, part) => {
  const program = [...input.trim()].map((ch) => COLORS.indexOf(ch)).filter((c) => c >= 0);
  const left = [0, 0, 0, 0, 0, 0];
  program.forEach((c) => left[c]++);

  const seq: number[] = [];
  const pos = [0];
  const frames: Frame[] = [];
  const every = Math.max(1, Math.ceil(program.length / 400));
  const snap = () => frames.push({ seq, pos, step: seq.length, remaining: [...left] });
  snap();

  let current = 0;
  for (let k = 0; k < program.length; k++) {
    let next = program[k];
    if (part === 2) {
      // greedy: furthest reachable color that still has letters (distance 6 down to 1)
      for (let d = 6; d >= 1; d--) {
        const c = (current + d) % 6;
        if (left[c] > 0) {
          next = c;
          break;
        }
      }
    }
    left[next]--;
    pos.push(pos[pos.length - 1] + distance(current, next));
    seq.push(next);
    current = next;
    if (seq.length % every === 0 || k === program.length - 1) snap();
  }
  return { frames, answer: pos[pos.length - 1] };
};
