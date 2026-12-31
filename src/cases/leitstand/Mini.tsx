import { useEffect, useRef } from 'react';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { paint, rgb } from '../../ui/lines';
import { Pen, sheet, smooth, type P, type Sheet } from './pen';
import './board.css';

/** the small drawing on the first screen and on the map: the plant stands on the line, and in its sky one reading leaves its row */
const pens = new WeakMap<object, Pen>();
export function PlantMini({ done = true }: { done?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.3), st = useRef({ t: 0, s: null as Sheet | null, key: '' });
  useEffect(() => { let go = true; void sheet('leitstand-mini').then((s) => { if (go) st.current.s = s; }).catch(() => {}); return () => { go = false; }; }, []);
  useLoop(on && done, (_, dt) => {
    const s = st.current, c = cv.current!; if (!s.s) return; s.t = calmMotion() ? 9 : Math.min(9, s.t + dt); const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d), key = `${W}:${Math.min(s.t, 2.4).toFixed(3)}`; if (!W || key === s.key) return; s.key = key; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const color = rgb(getComputedStyle(c).color); paint(c, (L, w, h) => { let p = pens.get(L); if (!p) pens.set(L, (p = new Pen(L))); p.begin(w, h); const k = w / 262; p.all(s.s!, [], [k, 0, 0, k, -16 * k, h - 191 * k], { u: smooth(0, 1.3, s.t), least: 0.5, color });
      const y0 = h - 230 * k, run = smooth(0.7, 1.7, s.t) * w; if (run < 2) return; for (const i of [0, 1, 3]) p.run([[0, y0 + i * 8.5 * k], [run, y0 + i * 8.5 * k]], 1, { alpha: 0.6, color }); const q: P[] = []; for (let x = 0; x <= run; x += 2) { const u = x / w; q.push([x, y0 + 17 * k - 26 * k * Math.max(0, u - 0.18) ** 2.2 * 1.55]); } p.gold(q, Math.max(1.8, 2.6 * k)); });
  });
  return <div ref={see} className="ls-mini"><canvas ref={cv} aria-hidden="true" /></div>;
}
