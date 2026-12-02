import { Canvas } from '../../viz/Canvas';
import { C } from '../../viz/colors';
import { DayViz, Stat, Stats } from '../../viz/DayViz';
import type { VizProps } from '../../viz/types';
import { COLORS, trace, type Frame } from './trace';

const PAINT = [C.red, '#ff9f43', C.gold, C.green, C.blue, C.purple];
const WINDOW = 60;
const ARCS = 8;

function Tape({ frame }: { frame: Frame }) {
  const { pos, step, remaining } = frame;
  const here = pos[step];
  const start = Math.max(0, here - WINDOW + 8);
  const most = Math.max(1, ...frame.seq.reduce((acc, c) => (acc[c]++, acc), [0, 0, 0, 0, 0, 0]));
  return (
    <Canvas
      aspect={0.42}
      maxHeight={340}
      draw={(ctx, w, h) => {
        const cw = w / WINDOW;
        const tapeY = h * 0.42;
        const x = (p: number) => (p - start + 0.5) * cw;
        // waypoints
        for (let i = 0; i < WINDOW; i++) {
          ctx.fillStyle = PAINT[(start + i) % 6];
          ctx.globalAlpha = start + i <= here ? 0.9 : 0.35;
          ctx.fillRect(i * cw + 1, tapeY, cw - 2, cw * 0.9);
        }
        ctx.globalAlpha = 1;
        // last jumps as arcs
        for (let k = Math.max(1, step - ARCS + 1); k <= step; k++) {
          const a = x(pos[k - 1]);
          const b = x(pos[k]);
          if (b < 0) continue;
          ctx.strokeStyle = k === step ? C.text : C.muted;
          ctx.globalAlpha = k === step ? 1 : 0.3 + (0.5 * (k - step + ARCS)) / ARCS;
          ctx.lineWidth = k === step ? 2 : 1.25;
          ctx.beginPath();
          ctx.ellipse(
            (a + b) / 2,
            tapeY - 2,
            Math.max(1, (b - a) / 2),
            Math.min(tapeY - 8, (b - a) * 0.6),
            0,
            Math.PI,
            0
          );
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // robot
        ctx.fillStyle = C.text;
        ctx.beginPath();
        ctx.moveTo(x(here), tapeY + cw * 1.1);
        ctx.lineTo(x(here) - cw * 0.45, tapeY + cw * 1.8);
        ctx.lineTo(x(here) + cw * 0.45, tapeY + cw * 1.8);
        ctx.fill();
        // letters left per color
        const bw = w / 6;
        const top = tapeY + cw * 2.4;
        const bh = h - top - 4;
        remaining.forEach((n, c) => {
          ctx.fillStyle = PAINT[c];
          const hh = (n / most) * bh;
          ctx.fillRect(c * bw + bw * 0.2, h - 4 - hh, bw * 0.6, hh);
        });
      }}
    />
  );
}

export default function Day02(props: VizProps) {
  return (
    <DayViz
      {...props}
      trace={trace}
      fps={20}
      caption={
        props.part === 1
          ? 'The robot follows the program on the endless roygbv tape, jumping to the next waypoint of each color. Bars: letters still to play.'
          : 'Greedy rearrangement: at each step the robot takes the color that sends it furthest (its own color = 6, then the one just before…). Bars: letters left.'
      }
      render={(frame) => {
        const last = frame.step > 0 ? frame.seq[frame.step - 1] : 0;
        return (
          <div className="space-y-3">
            <Stats>
              <Stat label="Step" value={`${frame.step} / ${frame.seq.length}`} />
              <Stat label="On" value={COLORS[last]} color={PAINT[last]} />
              <Stat label="Distance" value={frame.pos[frame.step]} color={C.gold} />
            </Stats>
            <Tape frame={frame} />
          </div>
        );
      }}
    />
  );
}
