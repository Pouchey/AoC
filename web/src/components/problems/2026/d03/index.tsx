import { Canvas } from '../../viz/Canvas';
import { C } from '../../viz/colors';
import { DayViz, Stat, Stats } from '../../viz/DayViz';
import type { VizProps } from '../../viz/types';
import { trace, type Frame } from './trace';

/** Squares drawn with low opacity so dense areas glow; the latest ones stand out. */
const MAX_DRAWN = 6000;
const RECENT = 12;

function Forest({ frame }: { frame: Frame }) {
  const { trees, rows, cols, squares, found, anchor } = frame;
  return (
    <Canvas
      aspect={rows / cols}
      maxHeight={600}
      draw={(ctx, w, h) => {
        const cell = Math.min(w / cols, h / rows);
        const x = (c: number) => (c + 0.5) * cell;
        const y = (r: number) => (r + 0.5) * cell;
        ctx.fillStyle = C.cell;
        ctx.fillRect(0, 0, cols * cell, rows * cell);

        const outline = (sq: Frame['squares'][number]) => {
          ctx.beginPath();
          ctx.moveTo(x(sq[0][1]), y(sq[0][0]));
          for (const k of [1, 2, 3, 0]) ctx.lineTo(x(sq[k][1]), y(sq[k][0]));
        };
        const start = Math.max(0, found - MAX_DRAWN);
        ctx.lineWidth = Math.min(2, Math.max(0.75, cell * 0.12));
        ctx.strokeStyle = C.blue;
        ctx.globalAlpha = found > 500 ? 0.08 : 0.35;
        for (let k = start; k < found - RECENT; k++) {
          outline(squares[k]);
          ctx.stroke();
        }
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = Math.min(3, Math.max(1.5, cell * 0.2));
        for (let k = Math.max(start, found - RECENT); k < found; k++) {
          ctx.globalAlpha = 0.4 + (0.6 * (k - found + RECENT + 1)) / RECENT;
          outline(squares[k]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const radius = Math.min(6, Math.max(1, cell * 0.3));
        trees.forEach(([r, c], i) => {
          ctx.fillStyle = i === anchor ? C.red : i < anchor ? C.green : C.muted;
          ctx.beginPath();
          ctx.arc(x(c), y(r), i === anchor ? radius * 1.8 : radius, 0, Math.PI * 2);
          ctx.fill();
        });
      }}
    />
  );
}

export default function Day03(props: VizProps) {
  return (
    <DayViz
      {...props}
      trace={trace}
      fps={12}
      caption={
        props.part === 1
          ? 'Each tree (red) is paired with the trees to its right; the pair is a top edge and the two trees below it close the square.'
          : 'Any two trees form a side; turning it a quarter gives the other two corners. Each square is counted from its first corner in reading order.'
      }
      render={(frame) => (
        <div className="space-y-3">
          <Stats>
            <Stat label="Trees scanned" value={`${frame.anchor + 1} / ${frame.trees.length}`} />
            <Stat label="Squares" value={frame.found} color={C.gold} />
          </Stats>
          <Forest frame={frame} />
        </div>
      )}
    />
  );
}
