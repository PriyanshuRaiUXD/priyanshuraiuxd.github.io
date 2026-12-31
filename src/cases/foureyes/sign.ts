import { useCallback, useEffect, useRef, type PointerEvent as RP } from 'react';
import { forget, keep, useKept } from '../../ui/kit';
import type { Loose } from '../../ui/lines';
import { curve, type P } from './pen';

/* The visitor's own signature. It is kept as points in the units of the
   approval slip, so it lies on it wherever the slip goes: on the board, on the
   page, under the camera. It stays in this window and is sent nowhere. */
export const KEY = 'foureyes.signed';
export interface Signed { by: 'hand' | 'button'; s: number[][] }
/** the signature of the button "Sign for me" */
export const SAMPLE: number[][] = [[446, 934, 452, 918, 462, 908, 468, 914, 460, 930, 456, 941, 466, 934, 476, 922, 483, 924, 480, 934, 490, 930, 500, 921, 505, 927, 503, 934, 514, 928, 524, 921, 530, 929, 541, 924, 560, 905, 566, 897, 560, 914, 552, 940, 560, 932, 575, 922, 590, 927, 606, 924, 640, 919]];
/** the field on the slip, in its units: the pen writes here */
export const FIELD = { x: 392, y: 836, w: 312, h: 134 };


const soft = new WeakMap<number[], { n: number; q: P[]; w: number[] }>();
/** a stroke of the hand, calmed: near points fall together, the rest becomes one curve. The pen gets thinner when it is fast. */
function calmed(s: number[]) {
  const old = soft.get(s); if (old && old.n === s.length) return old; const p: P[] = [];
  for (let i = 0; i < s.length; i += 2) { const a: P = [s[i]!, s[i + 1]!], b = p[p.length - 1]; if (!b || i === s.length - 2 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.6) p.push(a); }
  const m = p.map((a, i): P => { const b = p[i - 1], c = p[i + 1]; return b && c ? [(b[0] + 2 * a[0] + c[0]) / 4, (b[1] + 2 * a[1] + c[1]) / 4] : a; });
  const q = m.length > 2 ? curve(m, 1.1) : m.length === 1 ? [m[0]!, [m[0]![0] + 0.1, m[0]![1]] as P] : m, w: number[] = []; let v = 1;
  for (let i = 0; i < q.length; i++) { const t = (i / q.length) * (m.length - 1), k = Math.max(1, Math.min(m.length - 1, Math.round(t))), d = m.length > 1 ? Math.hypot(m[k]![0] - m[k - 1]![0], m[k]![1] - m[k - 1]![1]) : 4; v += (Math.max(0.74, Math.min(1.22, 1.26 - d * 0.035)) - v) * 0.14; w.push(v * Math.min(1, 0.5 + i * 0.05, 0.42 + (q.length - 1 - i) * 0.05)); }
  const r = { n: s.length, q, w }; soft.set(s, r); return r;
}
/** the strokes as loose lines, w wide; upto = 0..1, how much of the signature is written */
export function write(l: Loose, s: readonly number[][], w: number, upto = 1) {
  const c = s.map(calmed), all = c.reduce((n, q) => n + q.q.length, 0); let left = Math.ceil(all * upto);
  for (const { q, w: v } of c) for (let i = 1; i < q.length && left > 0; i++, left--) l.move(q[i - 1]![0], q[i - 1]![1], w * v[i]!).line(q[i]![0], q[i]![1]);
  return l;
}
const long = (s: readonly number[][]) => s.reduce((n, q) => { for (let i = 2; i < q.length; i += 2) n += Math.hypot(q[i]! - q[i - 2]!, q[i + 1]! - q[i - 1]!); return n; }, 0);

export interface Pad { on: { onPointerDown: (e: RP<HTMLElement>) => void; onPointerMove: (e: RP<HTMLElement>) => void; onPointerUp: (e: RP<HTMLElement>) => void; onPointerCancel: (e: RP<HTMLElement>) => void }; /** what is being written right now */ now: React.RefObject<number[][]>; /** true while the pen is on the paper */ down: React.RefObject<boolean>; /** 0..1 while the button writes */ sample: React.RefObject<number>; signed: Signed | undefined; byButton: () => void; undo: () => void }
/** the element with `on` must lie exactly on `field` (units of the slip). `touch` is called whenever something changed */
export function useSign(touch: () => void, field = FIELD, /** so far the pen may leave the field before it is lifted off the paper */ SPARE = 10): Pad {
  const signed = useKept<Signed>(KEY), now = useRef<number[][]>([]), sample = useRef(1), down = useRef(false), off = useRef(false), t = useRef(0), g = useRef(touch); g.current = touch;
  useEffect(() => { if (signed) now.current = signed.s; g.current(); }, [signed]);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const at = (e: RP<HTMLElement>, el: HTMLElement) => { const b = el.getBoundingClientRect(), s = now.current[now.current.length - 1]!, all = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? []; let q = s;
    /* the paper ends at the edge of the slip: over it the pen writes nothing, and when it comes back a new stroke begins */
    for (const v of all.length ? all : [e.nativeEvent as PointerEvent]) { const x = field.x + ((v.clientX - b.left) / b.width) * field.w, y = field.y + ((v.clientY - b.top) / b.height) * field.h; if (x < field.x - SPARE || y < field.y - SPARE || x > field.x + field.w + SPARE || y > field.y + field.h + SPARE) { off.current = true; continue; } if (off.current) { off.current = false; if (q.length) now.current = [...now.current, (q = [])]; } q.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10); }
    g.current(); };
  const up = useCallback(() => { if (!down.current) return; down.current = false; window.clearTimeout(t.current); t.current = window.setTimeout(() => { now.current = now.current.filter((s) => s.length); if (long(now.current) > 34) keep<Signed>(KEY, { by: 'hand', s: now.current.map((s) => s.slice(0, 1600)) }); else { now.current = []; g.current(); } }, 600); }, []);
  return {
    now, down, sample, signed,
    on: {
      onPointerDown: (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); /* a name may have many strokes: only the sample of the button makes room for the hand */ if (signed?.by === 'button') { forget(KEY); now.current = []; } off.current = false; window.clearTimeout(t.current); e.currentTarget.setPointerCapture(e.pointerId); down.current = true; sample.current = 1; now.current = [...now.current, []]; at(e, e.currentTarget); },
      onPointerMove: (e) => { if (down.current) at(e, e.currentTarget); }, onPointerUp: up, onPointerCancel: up,
    },
    byButton: () => { window.clearTimeout(t.current); now.current = SAMPLE; sample.current = 0; g.current(); keep<Signed>(KEY, { by: 'button', s: SAMPLE }); },
    undo: () => { window.clearTimeout(t.current); now.current = []; sample.current = 1; forget(KEY); g.current(); },
  };
}
