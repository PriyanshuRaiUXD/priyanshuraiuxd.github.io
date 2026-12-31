import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { paint, rgb, type M } from '../../ui/lines';
import type { OfficeGeo } from './geo.office';
import { clamp, penOf, points, sheet, smooth, type P, type Sheet } from './pen';
import './board.css';

/* THE OFFICE, ALONE: a desk, a screen with a grey button, an empty chair. The golden line of the board comes in and ends at
   the button. It stands on the start page, on the strip of the phone and at the end of the project.

   <Office geo={OFFICE_WIDE} drawn={1}>button</Office>     the board (1440 x 470): the office stands on the golden line
   <Office geo={OFFICE_TALL} ... />                        the phone (390 x 452): the line comes down at the right edge
   <Office geo={OFFICE_MINI} ... />                        only the screen (240 x 240), standing on the golden line

   drawn     how much of the drawing exists, 0..1. The line arrives at the button last
   on        how far the line has gone on after the button, 0..1: only at the end of the page, when the bill is out
   children  what lies exactly on the drawn button: the real <button>, or a picture of it
   portal    the board lets the screen fly into the project from here

   Two sheets lie over each other: the room, and the screen as a sheet of its own. So the screen alone can fly.
   The drawing comes from draw/grey/office.py: plates public/board/plates/grey-office-*.json and geo.office.ts. */
export interface OfficeProps { geo: OfficeGeo; drawn: number; on?: number; children?: ReactNode; portal?: string; /** px of the golden line */ line?: number; alt?: string }

/** when each part is drawn, as shares of `drawn`: the screen first, because it is what this is about */
const TIMES = { monitor: [0, 0.5], foot: [0.24, 0.5], glass: [0.18, 0.62], key: [0.34, 0.66], desk: [0.3, 0.78], chair: [0.5, 0.95] } as const;
type Part = keyof typeof TIMES;
const ROOM: readonly Part[] = ['foot', 'desk', 'chair'], SCREEN: readonly Part[] = ['monitor', 'glass', 'key'];

/** the ways of the golden line as points, and how long they are */
interface Way { q: P[]; s: number[] }
const ways = new Map<readonly number[], Way>();
function wayOf(flat: readonly number[]): Way {
  let w = ways.get(flat);
  if (!w) {
    const q = points(flat), s = [0];
    for (let i = 1; i < q.length; i++) s.push(s[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1]));
    ways.set(flat, (w = { q, s }));
  }
  return w;
}
/** the first part of a way, up to the share u of its length */
function upTo({ q, s }: Way, u: number): P[] {
  const d = clamp(u) * s[s.length - 1]!, out: P[] = [];
  for (let i = 0; i < q.length; i++) {
    if (s[i]! <= d) { out.push(q[i]!); continue; }
    const a = q[i - 1]!, b = q[i]!, t = (d - s[i - 1]!) / Math.max(1e-6, s[i]! - s[i - 1]!);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break;
  }
  return out;
}

/** a box of the plate as css, in the frame it stands in (another box of the plate) */
const place = ([x, y, w, h]: readonly number[], [X, Y, W, H]: readonly number[]): CSSProperties => ({ position: 'absolute', left: `${((x! - X!) / W!) * 100}%`, top: `${((y! - Y!) / H!) * 100}%`, width: `${(w! / W!) * 100}%`, height: `${(h! / H!) * 100}%` });

export function Office({ geo: g, drawn, on = 0, children, portal, line, alt }: OfficeProps) {
  const all = useMemo(() => [0, 0, g.w, g.h], [g]);
  return (
    <div className="of" data-lay={g.name} style={{ aspectRatio: `${g.w} / ${g.h}` }}>
      <Leaf geo={g} box={all} parts={ROOM} drawn={drawn} on={on} line={line} alt={alt} />
      {/* the real button lies in the sheet of the screen: it leaves the page together with it */}
      <div style={place(g.screen, all)} data-portal={portal}>
        <Leaf geo={g} box={g.screen} parts={SCREEN} drawn={drawn} on={on} line={line} />
        {children && <div className="of-key" style={{ ...place(g.key, g.screen), opacity: smooth(0.66, 0.73, drawn) }}>{children}</div>}
      </div>
    </div>
  );
}

/** one sheet: some parts of the plate and the golden line, as far as they lie in this box of the plate */
function Leaf({ geo: g, box, parts, drawn, on, line, alt }: { geo: OfficeGeo; box: readonly number[]; parts: readonly Part[]; drawn: number; on: number; line?: number; alt?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), now = useRef({ drawn, on, line }), st = useRef({ s: null as Sheet | null, key: '' }); now.current = { drawn, on, line };
  const draw = useCallback(() => {
    const c = cv.current, s = st.current, v = now.current; if (!c) return;
    const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W || !H) return;
    const key = [W, H, s.s ? 1 : 0, v.drawn, v.on, v.line].join(); if (key === s.key) return; s.key = key;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const ink = rgb(getComputedStyle(c).color);
    paint(c, (L, w, h) => {
      const p = penOf(L), z = w / box[2]!, x = -box[0]! * z, y = -box[1]! * z, m: M = [z, 0, 0, z, x, y]; p.begin(w, h);
      if (s.s) for (const n of parts) { const u = smooth(TIMES[n][0], TIMES[n][1], v.drawn); if (u > 0) p.part(s.s, n, m, { u, color: ink, least: 0.5 }); }
      const wide = v.line ?? Math.max(2, 3 * Math.min(1, z)), at = (q: P[]): P[] => q.map(([a, b]) => [a * z + x, b * z + y]);
      const come = smooth(0.12, 1, v.drawn); if (come > 0) p.gold(at(upTo(wayOf(g.to), come)), wide);
      if (v.on > 0) p.gold(at(upTo(wayOf(g.on), v.on)), wide);
    });
  }, [g, box, parts]);
  useLayoutEffect(() => { draw(); });
  useEffect(() => { let go = true; void sheet(`grey-office-${g.name}`).then((s) => { if (go) { st.current.s = s; draw(); } }).catch(() => {}); return () => { go = false; }; }, [g, draw]);
  useEffect(() => { const c = cv.current!, ro = new ResizeObserver(() => draw()); ro.observe(c); return () => ro.disconnect(); }, [draw]);
  return <canvas ref={cv} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} />;
}

/** The real grey button on the drawn one. It gives a hair under the finger and comes back, as on the first screen of the project.
    Nothing else happens. A press with the keyboard gives in the same way: the number in `key` starts the movement again */
export function GreyKey({ presses, onPress }: { presses: number; onPress: () => void }) {
  return <button type="button" className="of-grey" onClick={onPress}><span key={presses} data-give={presses > 0 ? '' : undefined}>Send bill</span></button>;
}
export const ALT = 'An engraving of an office: a desk with a mug and a large screen, and beside it an empty chair. The screen shows order 40017, 1,840.00 euros, and a grey button. A golden line runs to the button and ends there.';
