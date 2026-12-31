import { useEffect, useRef, useState } from 'react';
import { Unfold, useStrip, Who } from '../../phone/parts';
import type { Band } from '../../board/core/types';
import type { Pt, Room } from '../../phone/strip';
import { forget, keep, useVisible } from '../../ui/kit';
import { Front } from './Mini';
import { answers, DOORS, ORDER, orderOf, STORY, type Door } from './story';
import './out.css';

/* THE SQUARE ON THE PHONE. The golden line comes down the strip and becomes a knot before three doors. Press a door:
   the knot comes loose, the line goes on, and the door says what it asks for. Inside, this door answers first. */
/** a knot: the line runs round and through itself (knotWay of the drawings) */
const knotWay = (x: number, y: number, r: number) => Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * 6.2832; return [x + r * (0.62 * Math.sin(2 * t + 0.4) + 0.42 * Math.sin(5 * t)), y + r * 0.62 * (0.6 * Math.cos(3 * t + 0.2) + 0.45 * Math.sin(7 * t + 1))] as const; });
/** in the folded strip: the three fronts at the height of their doors, and before the middle one the knot. c = the middle of the knot; it lies high, because the veil under the name covers the lower part of a band */
export const band: Band = { plate: '/board/plates/studigo-band.json', c: [554, 300], at: [195, 31], z: 0.28 };
const HIGH = 300, ASK = STORY[0]!, KY = 232, calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function DoorsStrip() {
  const [art, , seen] = useVisible<HTMLDivElement>(0.3), [door, setDoor] = useState<Door | -1>(-1), [loose, setLoose] = useState(0), aim = useRef(0);
  /* the knot comes loose in half a second, and ties itself again when the door is given back */
  useEffect(() => { aim.current = door < 0 ? 0 : 1; if (calm()) { setLoose(aim.current); return; } let id = 0, last = performance.now(); const run = (n: number) => { const dt = (n - last) / 520; last = n; let done = false; setLoose((v) => { const to = aim.current, nv = to > v ? Math.min(to, v + dt) : Math.max(to, v - dt); done = nv === to; return nv; }); if (!done) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); return () => cancelAnimationFrame(id); }, [door]);
  useStrip({
    line: (r: Room): Pt[] => { const a = r.box(art.current), x = r.rail; if (!a.h) return [[x, 0], [x, r.h]]; const u = r.u, e = loose * loose * (3 - 2 * loose), cy = a.y + KY * u, cx = 195 * u, k = (p: readonly [number, number]): Pt => [p[0] + (x - p[0]) * e, p[1]];
      if (e > 0.995) return [[x, 0], [x, r.h]];
      return [[x, 0], [x, cy - 52 * u], k([x - 4 * u, cy - 20 * u]), k([x - 40 * u, cy - 6 * u]), k([cx + 86 * u, cy - 6 * u]), ...knotWay(cx, cy + 4 * u, 46 * u).map(k), k([cx + 80 * u, cy + 34 * u]), k([x - 16 * u, cy + 80 * u]), [x, cy + 150 * u], [x, r.h]]; },
  });
  const press = (d: Door) => { if (door === d) { setDoor(-1); forget(ORDER); } else { setDoor(d); keep(ORDER, d); } };
  return (
    <div className="sgo sgo-ph">
      <div className="sgo-ph-q"><Who line={ASK.own!.split(' · ')[1]} /><h2 className="k-h p-h">{ASK.h}</h2><p className="p-p" aria-live="polite">{door < 0 ? ASK.t : answers(orderOf(door as Door))[0]!.h}</p></div>
      <div ref={art} className="sgo-ph-a" data-on={seen ? '' : undefined} style={{ height: `calc(${HIGH} * var(--u))` }}>
        <svg viewBox={`0 0 390 ${HIGH}`} aria-hidden="true"><path className="c" d="M0 184H390" />{DOORS.map(([id], d) => <Front key={id} of={id} x={[8, 124, 240][d]!} y={184} k={0.315} id={`ph${id}`} />)}</svg>
        {DOORS.map(([id, name], d) => <button key={id} type="button" className="sgo-door" style={{ left: `${d * 29.74}%` }} data-on={door === d ? '' : undefined} aria-pressed={door === d} aria-label={`Ask at the door of the ${name.toLowerCase()}`} onClick={() => press(d as Door)} />)}
      </div>
      <Unfold quiet={door < 0}>{door < 0 ? undefined : 'What do the other two say?'}</Unfold>
    </div>
  );
}
