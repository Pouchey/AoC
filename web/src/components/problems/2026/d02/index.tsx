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

/** Part 2: the six piles on a clock, the robot's color, the distance to each pile and the greedy pick. */
function Wheel({ frame }: { frame: Frame }) {
  const { seq, pos, step, remaining } = frame;
  const total = seq.length;
  const cur = step > 0 ? seq[step - 1] : 0;
  const next = step < total ? seq[step] : -1;
  const most = Math.max(1, ...seq.reduce((acc, c) => (acc[c]++, acc), [0, 0, 0, 0, 0, 0]));
  const end = pos[total];
  return (
    <Canvas
      aspect={0.62}
      maxHeight={460}
      draw={(ctx, w, h) => {
        const stripH = Math.max(14, h * 0.06);
        const cx = w / 2;
        const cy = (h - stripH - 16) / 2;
        const R = Math.min(cx, cy) * 0.82;
        const r0 = R * 0.28;
        const angle = (c: number) => -Math.PI / 2 + (c * Math.PI) / 3;
        const span = Math.PI / 3;
        for (let c = 0; c < 6; c++) {
          const a0 = angle(c) - span / 2 + 0.04;
          const a1 = angle(c) + span / 2 - 0.04;
          // empty track
          ctx.fillStyle = C.cell;
          ctx.beginPath();
          ctx.arc(cx, cy, R, a0, a1);
          ctx.arc(cx, cy, r0, a1, a0, true);
          ctx.fill();
          // pile left, as a radial bar
          const rr = r0 + ((R - r0) * remaining[c]) / most;
          ctx.fillStyle = PAINT[c];
          ctx.globalAlpha = c === cur ? 1 : 0.75;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, a0, a1);
          ctx.arc(cx, cy, r0, a1, a0, true);
          ctx.fill();
          ctx.globalAlpha = 1;
          if (c === cur) {
            ctx.strokeStyle = C.text;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, R + 3, a0, a1);
            ctx.stroke();
          }
          // distance from the robot's color to this pile
          const d = ((c - cur + 5) % 6) + 1;
          const lx = cx + Math.cos(angle(c)) * (R + 16);
          const ly = cy + Math.sin(angle(c)) * (R + 16);
          ctx.font = `${c === next ? 'bold ' : ''}13px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = c === next ? C.gold : remaining[c] ? C.muted : C.line;
          ctx.fillText(`${COLORS[c]} · ${d}`, lx, ly);
        }
        // arrow to the greedy pick (a loop when it stays on its color)
        if (next >= 0) {
          ctx.strokeStyle = C.gold;
          ctx.fillStyle = C.gold;
          ctx.lineWidth = 2.5;
          const from = [cx + Math.cos(angle(cur)) * r0 * 0.9, cy + Math.sin(angle(cur)) * r0 * 0.9];
          if (next === cur) {
            ctx.beginPath();
            ctx.arc(from[0], from[1], r0 * 0.35, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            const to = [
              cx + Math.cos(angle(next)) * r0 * 0.9,
              cy + Math.sin(angle(next)) * r0 * 0.9
            ];
            ctx.beginPath();
            ctx.moveTo(from[0], from[1]);
            ctx.quadraticCurveTo(cx, cy, to[0], to[1]);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(to[0], to[1], 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = C.text;
        ctx.font = '600 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(next >= 0 ? `+${((next - cur + 5) % 6) + 1}` : 'done', cx, cy);
        // whole route: one segment per jump, width = distance, colored by the landing color
        const y = h - stripH - 2;
        for (let k = 0; k < total; k++) {
          ctx.fillStyle = PAINT[seq[k]];
          ctx.globalAlpha = k < step ? 0.95 : 0.2;
          ctx.fillRect((pos[k] / end) * w, y, ((pos[k + 1] - pos[k]) / end) * w + 0.5, stripH);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = C.text;
        ctx.fillRect((pos[step] / end) * w - 1, y - 4, 2, stripH + 8);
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
          : 'Greedy rearrangement: the piles of letters sit on a clock; from its color the robot reaches each pile in 6, 5, 4… steps and always takes the furthest non-empty one (gold). Bottom: the whole route, one segment per jump.'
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
            {props.part === 1 ? <Tape frame={frame} /> : <Wheel frame={frame} />}
          </div>
        );
      }}
    />
  );
}
