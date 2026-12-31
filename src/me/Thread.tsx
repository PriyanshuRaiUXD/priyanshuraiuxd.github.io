import { useEffect, useRef, useState, type RefObject } from 'react';
import { calmMotion, useLoop, useVisible } from '../ui/kit';

/* The golden line below the laptop. It runs out of the cursor, down the left
   edge, under every drawing from side to side, down the other edge, and in the end it lies down as
   the line on which the visitor writes. Made of straight pieces and small
   corners that only grow (transform), so it costs nothing to draw. */
const W = 4;
interface Piece { x: number; y: number; l: number; /** right, down, left */ d: 'r' | 'd' | 'l'; /** the corner after it */ turn?: string; /** length before it */ s: number }
interface Plan { p: Piece[]; r: number; /** how far down the window has to be, and how long the line is then */ key: [number, number][]; first: number; all: number }

export function Thread({ low, go }: { low: RefObject<HTMLDivElement | null>; /** the camera has arrived */ go: RefObject<boolean> }) {
  const [plan, setPlan] = useState<Plan | null>(null), box = useRef<HTMLDivElement | null>(null), [see, on] = useVisible<HTMLDivElement>(0.001), st = useRef({ s: 0, was: -1 });
  useEffect(() => {
    const el = low.current!; const measure = () => {
      const o = el.getBoundingClientRect(), pad = parseFloat(getComputedStyle(el.querySelector('.me-do')!).paddingLeft), x0 = Math.round(pad / 2), x1 = Math.round(o.width - pad / 2), r = Math.min(30, x0 - 2), h = el.querySelector('.me-do .c-h')!.getBoundingClientRect(), y0 = Math.round(h.top - o.top + 2), first = Math.round(h.height - 2);
      const rows = [...el.querySelectorAll('.me-low > .me-do [data-row]')].map((e) => Math.round(e.getBoundingClientRect().bottom - o.top)), write = Math.round(el.querySelector('textarea')!.getBoundingClientRect().bottom - o.top - W / 2 - 1), p: Piece[] = [], key: [number, number][] = [[y0, first]]; let y = y0, s = 0;
      const put = (q: Omit<Piece, 's'>) => { p.push({ ...q, s }); s += q.l + (q.turn ? (r * Math.PI) / 2 : 0); };
      const a = (x: number, y2: number, dx: number, dy: number, w: 0 | 1) => `M${x} ${y2}a${r} ${r} 0 0 ${w} ${dx} ${dy}`;
      rows.forEach((v, i) => { const left = i % 2 === 0, x = left ? x0 : x1, k = left ? 1 : -1, before = rows[i - 1] ?? y0; put({ x, y, l: v - r - y, d: 'd', turn: a(x, v - r, k * r, r, left ? 0 : 1) }); key.push([v - (v - before) * 0.42, s]); put({ x: x + k * r, y: v, l: x1 - x0 - 2 * r, d: left ? 'r' : 'l', turn: a(left ? x1 - r : x0 + r, v, k * r, r, left ? 1 : 0) }); key.push([v, s]); y = v + r; });
      /* after an even number of rows it comes down on the left, after an odd one on the right */
      if (rows.length % 2) { put({ x: x1, y, l: write - r - y, d: 'd', turn: a(x1, write - r, -r, r, 1) }); key.push([write - 90, s]); put({ x: x1 - r, y: write, l: x1 - r - pad, d: 'l' }); }
      else { put({ x: x0, y, l: write - r - y, d: 'd', turn: a(x0, write - r, r, r, 0) }); key.push([write - 90, s]); put({ x: x0 + r, y: write, l: o.width - pad - x0 - r, d: 'r' }); } key.push([write + 60, s]);
      st.current.was = -1; setPlan({ p, r, key, first, all: s });
    };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); el.querySelectorAll('[data-row], textarea').forEach((e) => ro.observe(e)); void document.fonts.ready.then(measure); return () => ro.disconnect();
  }, [low]);
  useLoop(on && !!plan, (_, dt) => {
    const q = plan!, s = st.current, el = box.current; if (!el) return; const at = innerHeight * 0.88 - el.getBoundingClientRect().top, key = q.key; let i = 0; while (i < key.length - 1 && at > key[i + 1]![0]) i++;
    const a = key[i]!, b = key[i + 1], want = !go.current ? q.first : at <= a[0] ? a[1] : b ? a[1] + ((b[1] - a[1]) * (at - a[0])) / (b[0] - a[0]) : q.all; s.s = calmMotion() ? q.all : Math.max(q.first, s.s + (want - s.s) * (1 - Math.exp(-dt * 6))); if (Math.abs(s.s - want) < 0.5) s.s = want; if (Math.abs(s.s - s.was) < 0.05) return;
    q.p.forEach((v, n) => { const line = el.children[n * 2] as HTMLElement, turn = el.children[n * 2 + 1]?.firstElementChild as SVGPathElement | null, f = Math.max(0, Math.min(1, (s.s - v.s) / v.l)); if (line.dataset.f !== String(f)) { line.dataset.f = String(f); line.style.transform = v.d === 'd' ? `scaleY(${f})` : `scaleX(${v.d === 'l' ? -f : f})`; } if (turn) { const g = Math.max(0, Math.min(1, (s.s - v.s - v.l) / ((q.r * Math.PI) / 2))); if (turn.dataset.g !== String(g)) { turn.dataset.g = String(g); turn.style.strokeDashoffset = String(1 - g); turn.style.visibility = g > 0 ? '' : 'hidden'; } } });
    s.was = s.s;
  });
  return (
    <div ref={(n) => { box.current = n; see.current = n; }} className="me-thread" aria-hidden="true">
      {plan?.p.flatMap((v, i) => [
        <i key={`l${i}`} style={v.d === 'd' ? { left: v.x - W / 2, top: v.y, width: W, height: v.l, transform: 'scaleY(0)' } : { left: v.x, top: v.y - W / 2, width: v.l, height: W, transform: 'scaleX(0)' }} />,
        <svg key={`t${i}`} width="1" height="1" style={{ left: 0, top: 0 }}>{v.turn && <path d={v.turn} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1} style={{ visibility: 'hidden' }} />}</svg>,
      ])}
    </div>
  );
}
