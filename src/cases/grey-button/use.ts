import { useCallback, useRef, useState } from 'react';
import { calmMotion, useLoop } from '../../ui/kit';
import type { Geo } from './geo';

/* What the visitor can do with the circuit, the same on the board and on the phone:
   press the button (it sinks, nothing comes), put the two levers down, press again (it works). */
export const WHO = [['Work report.', 'The technician.'], ['Purchase request.', 'Purchasing.']] as const;
const FALL = 0.42, PRESS = 0.13;
/** a lever falls like a thing with weight: slowly first, then fast, and it stops in the jaw */
const fall = (t: number) => t * t * (3 - 2 * t) * (0.4 + 0.6 * t);

export function useCircuit() {
  const [down, setDown] = useState<[boolean, boolean]>([false, false]), [asked, setAsked] = useState(false), [live, setLive] = useState(false), [out, setOut] = useState(false), [ping, setPing] = useState(0);
  const [v, setV] = useState({ closed: [0, 0] as [number, number], press: 0 }), a = useRef({ c: [0, 0], p: 0, want: 0, hold: 0 });
  const busy = v.press !== a.current.want || down.some((d, i) => (d ? 1 : 0) !== a.current.c[i]) || a.current.hold > 0;
  useLoop(busy, (_, dt) => {
    const s = a.current, calm = calmMotion(); down.forEach((d, i) => { const to = d ? 1 : 0; const was = s.c[i]!; s.c[i] = calm ? to : to > was ? Math.min(1, was + dt / FALL) : to < was ? Math.max(0, was - dt / (FALL * 0.7)) : was; });
    if (s.hold > 0) { s.hold -= dt; if (s.hold <= 0) s.want = 0; } s.p = calm && s.hold <= 0 ? s.want : s.want > s.p ? Math.min(s.want, s.p + dt / PRESS) : Math.max(s.want, s.p - dt / (PRESS * 1.6));
    setV({ closed: [fall(s.c[0]!), fall(s.c[1]!)], press: s.p });
  });
  /** the button: without current it goes down and comes back, with current it stays down and the current runs on */
  const push = useCallback(() => { const s = a.current; if (live) { s.want = 1; s.hold = 0; } else { s.want = 1; s.hold = 0.3; setAsked(true); setPing((n) => n + 1); } setV((x) => ({ ...x })); }, [live]);
  const lever = useCallback((i: number) => { setDown((d) => { const n: [boolean, boolean] = [d[0], d[1]]; n[i] = !n[i]; if (!n[i]) { setLive(false); setOut(false); a.current.want = 0; } return n; }); setAsked(true); }, []);
  /** the circuit tells how far the current has come */
  const reach = useCallback((piece: number, g: Geo) => { setLive(piece >= g.sw.length); setOut(piece > g.sw.length); }, []);
  const again = useCallback(() => { setDown([false, false]); setLive(false); setOut(false); setAsked(false); a.current.want = 0; a.current.hold = 0; }, []);
  const open = down.filter((d) => !d).length;
  return { ...v, down, asked, live, out, ping, open, push, lever, reach, again };
}
/** what the screen says at each moment: a heading and one line */
export function words(c: { asked: boolean; open: number; live: boolean; out: boolean }): [string, string] {
  if (c.out) return ['Released.', 'In the project the button says all this in words.'];
  if (c.open === 0) return ['Nothing is open.', c.live ? 'Now the button has current. Press it.' : 'The current is on its way.'];
  if (!c.asked) return ['Why is this button grey?', 'Often it stays silent. Press it.'];
  if (c.open === 1) return ['One step is open.', 'Put the other lever down too.'];
  return ['Two steps are open. Neither is yours.', 'The current stops at the first lever. Put both down.'];
}
/** the name of the button for screen readers, as in the program */
export const named = (c: { open: number; live: boolean }) => (c.live ? 'Release for billing' : `Release for billing, not yet possible, ${c.open} ${c.open === 1 ? 'step' : 'steps'} open`);
/** the box a lever needs under the finger: where it stands and where it lies */
export function leverBox(g: Geo, i: number): [number, number, number, number] {
  const sw = g.sw[i]!, a = sw.turn * (g.open * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), [px, py] = sw.pivot as [number, number]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < sw.lever.length; k += 2) { const x = sw.lever[k]!, y = sw.lever[k + 1]!, dx = x - px, dy = y - py; for (const [X, Y] of [[x, y], [px + dx * c - dy * s, py + dx * s + dy * c]] as const) { x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); } }
  return [x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12];
}
