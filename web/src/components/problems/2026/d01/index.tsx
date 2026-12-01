import { Canvas } from '../../viz/Canvas';
import { C } from '../../viz/colors';
import { DayViz, Stat, Stats } from '../../viz/DayViz';
import type { VizProps } from '../../viz/types';
import { tally, trace, type Frame } from './trace';

function Bars({ frame }: { frame: Frame }) {
  const { ids, keys, seen, max, picked } = frame;
  const counts = tally(ids, seen);
  const last = ids[seen - 1];
  return (
    <Canvas
      aspect={0.45}
      maxHeight={360}
      draw={(ctx, w, h) => {
        const pad = 6;
        const bw = (w - pad * 2) / keys.length;
        const unit = (h - pad * 2) / max;
        keys.forEach((id, i) => {
          const n = counts.get(id) ?? 0;
          if (!n) return;
          ctx.fillStyle = picked.includes(id) ? C.gold : id === last ? C.blue : C.muted;
          ctx.globalAlpha = picked.includes(id) || id === last ? 1 : 0.55;
          ctx.fillRect(
            pad + i * bw,
            h - pad - n * unit,
            Math.max(1, bw - (bw > 3 ? 1 : 0)),
            n * unit
          );
        });
        ctx.globalAlpha = 1;
      }}
    />
  );
}

export default function Day01(props: VizProps) {
  return (
    <DayViz
      {...props}
      trace={trace}
      fps={30}
      caption={
        props.part === 1
          ? 'Tally each container ID as the list is read (one bar per distinct ID). Answer: product of the 3 most common IDs (gold).'
          : 'Same tally; this time the answer multiplies the 3 least common IDs (gold).'
      }
      render={(frame) => {
        return (
          <div className="space-y-3">
            <Stats>
              <Stat label="Read" value={`${frame.seen} / ${frame.ids.length}`} />
              <Stat label="Distinct IDs" value={tally(frame.ids, frame.seen).size} color={C.blue} />
              <Stat
                label={props.part === 1 ? 'Top 3' : 'Bottom 3'}
                value={frame.picked.join(' × ')}
                color={C.gold}
              />
            </Stats>
            <Bars frame={frame} />
          </div>
        );
      }}
    />
  );
}
