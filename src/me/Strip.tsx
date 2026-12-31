import { useEffect, useRef, useState } from 'react';
import { loadPlate, prepare, type Plate } from '../ui/ink';
import { calmMotion } from '../ui/kit';
import { Loose, nameOf, paint, pieces, rgb } from '../ui/lines';
import { CROWN } from './world';

/* The whole way in one narrow picture, 1440 x 250. The golden line draws it
   from the left to the right. On the board the line of the board itself does
   that (`line` false); then only the crown is golden here. */
export interface StripX { way: number[]; crown: [number, number]; hidden: [number, number][]; ground: number }
const SRC = '/board/plates/me-strip.json';
export const stripX = () => loadPlate(SRC).then((f) => (f as unknown as { x: StripX }).x);
const gold = new Loose();
export function Strip({ on = true, ms = 2600, line = true, wide, className = '', onTick }: { on?: boolean; ms?: number; line?: boolean; /** 1440 = all of it. Less = a part of it, from `from` on */ wide?: [number, number]; className?: string; onTick?: (u: number) => void }) {
  const cv = useRef<HTMLCanvasElement>(null), st = useRef({ P: null as Plate | null, x: null as StripX | null, u: 0 }), [ready, setReady] = useState(false), tick = useRef(onTick); tick.current = onTick;
  const [a, b] = wide ?? [0, 1440];
  const draw = (u: number) => {
    const c = cv.current, { P, x } = st.current; if (!c || !P || !x) return; st.current.u = u; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d); if (!W) return; const H = Math.round((W * 250) / (b - a)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    paint(c, (L, w) => {
      const k = w / (b - a), id = nameOf(P), m: [number, number, number, number, number, number] = [k, 0, 0, k, -a * k, 0]; if (!L.has(id)) { const q = pieces(P.s); L.set(id, q.data, q.n); } L.draw(id, { m, color: rgb(getComputedStyle(c).color), p: u, thick: 1.15, least: d > 1.4 ? 0.46 : 0.62 });
      const q = gold.clear(), head = 1440 * Math.min(1, u * 1.06); if (line) { let open = false; const t = (line ? 3.4 : 3) / k; for (let i = 1; i < x.way.length; i++) { const X0 = (i - 1) * 3, X1 = i * 3; if (X1 > head) break; if (x.hidden.some(([m0, m1]) => X1 > m0 && X0 < m1)) { open = false; continue; } if (!open) { q.move(X0, x.ground - x.way[i - 1]!, t); open = true; } q.line(X1, x.ground - x.way[i]!); } }
      if (head > x.crown[0]) CROWN.forEach((l) => l.forEach((v, i) => { const X = x.crown[0] + v[0] * 9, Y = x.crown[1] + 1.5 + v[1] * 9; if (i) q.line(X, Y); else q.move(X, Y, 1.7 / k); }));
      if (q.n) { L.set('me-gold', q.data, q.n, true); L.draw('me-gold', { m, color: rgb('#f4b81c'), over: true }); }
    });
  };
  useEffect(() => { let go = true; void loadPlate(SRC).then((f) => { if (!go) return; st.current.P = prepare(f); st.current.x = (f as unknown as { x: StripX }).x; setReady(true); }).catch(() => {}); return () => { go = false; }; }, []);
  useEffect(() => { const c = cv.current!; const ro = new ResizeObserver(() => draw(st.current.u)); ro.observe(c); return () => ro.disconnect(); }, [ready]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ready || !on) return; if (calmMotion() || !ms) { draw(1); tick.current?.(1); return; } let id = 0, t0 = 0;
    const run = (t: number) => { if (!t0) t0 = t; const v = Math.min(1, (t - t0) / ms), u = v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2; draw(u); tick.current?.(u); if (v < 1) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); return () => cancelAnimationFrame(id);
  }, [ready, on]);                                                  // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={cv} className={`me-strip ${className}`} role="img" style={{ aspectRatio: `${b - a} / 250` }} aria-label={wide ? 'One narrow engraving: the crowned church tower and half-timbered houses of Siegen, with a golden line running over them.' : 'One narrow engraving: a palace gate, a rickshaw and rain in Pune, the crowned church tower and half-timbered houses of Siegen, the two towers of Munich in front of the Alps. A golden line runs through all of it.'} />;
}
