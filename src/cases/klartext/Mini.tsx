import { useEffect, useRef } from 'react';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { paint, type M } from '../../ui/lines';
import { have, need, S } from './machine';
import { Hand, line, push } from './pen';
import './board.css';

/** the small drawing on the first screen and on the map: a blade in the row of letters. Now and then it falls, and goes up again */
export function BladeMini({ done = true }: { done?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.3), st = useRef({ p: 0, t: 0, key: '' });
  useEffect(() => { void need('mini').catch(() => {}); }, []);
  useLoop(on && done, (_, dt) => {
    const s = st.current, c = cv.current!; if (!have('mini')) return; const calm = calmMotion(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W) return; s.p = calm ? 1 : Math.min(1, s.p + dt / 1.1); if (s.p >= 1) s.t += dt;
    const u = s.t % 6.4, fall = calm ? 0 : line(2.2, 2.32, u) - line(4.6, 5, u), key = `${W}:${s.p.toFixed(3)}:${fall.toFixed(2)}`; if (key === s.key) return; s.key = key; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    paint(c, (L, w, hh) => { const h = new Hand(L), k = w / 262, m: M = [k, 0, 0, k, -17 * k, hh - 205 * k], F = S.mini, how = { u: s.p, least: 0.5 }; h.W = w; h.H = hh; for (const n of ['rail', 'letters', 'gate', 'blade', 'front']) h.part(F, n, n === 'blade' ? push(m, 0, 26 * fall) : m, how); });
  });
  return <div ref={see} className="kt-mini"><canvas ref={cv} aria-hidden="true" /></div>;
}
