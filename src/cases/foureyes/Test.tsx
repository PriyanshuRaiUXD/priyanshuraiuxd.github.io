import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { calmMotion, useDrag, useLoop, useVisible } from '../../ui/kit';
import { Loose, paint } from '../../ui/lines';
import { clamp, GOLD, INK, line, mix, SECOND, smooth, type P } from './pen';

/* The test that could prove the concept wrong. Two piles of bills that were
   paid although the account had been changed. Both are only dashed: there is
   no result. The visitor moves the second pile and reads what each height
   would mean. */
const OLD = 0.7, N = 30;
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export function Test() {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.2), [v, setV] = useState(0.3), [moved, setMoved] = useState(false), st = useRef({ p: 0, v: 0, want: 0.3, key: '', l: new Loose(), s: new Loose() }), touched = useRef(false);
  st.current.want = v;
  useLoop(on, (_, dt) => {
    const s = st.current, c = cv.current!, calm = calmMotion(); s.p = calm ? 1 : Math.min(1, s.p + dt / 1.7); s.v += (s.want - s.v) * (calm || touched.current ? 1 : 1 - Math.exp(-dt * 5)); const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1, 1100 / Math.max(1, w)), W = Math.round(w * d), H = Math.round(h * d); if (!w) return;
    const key = `${s.p.toFixed(3)}:${s.v.toFixed(3)}:${W}:${H}`; if (key === s.key) return; s.key = key; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    /* a pile seen from the front and a little from above: bw wide, its depth goes up to the right */
    const bw = w * 0.27, ex = w * 0.075, ey = Math.min(46, h * 0.13), base = h - 38, area = base - ey - 14, Y = (u: number) => base - u * area, l = s.l.clear(), f = s.s.clear(), grow = smooth(0.05, 0.8, s.p), y0 = Y(OLD);
    const dash = (o: Loose, a: P, b: P, pen: number, on: number, off: number, start = 0) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < 0.5) return; const ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n; for (let q = -start; q < n; q += on + off) { const q0 = Math.max(0, q), q1 = Math.min(n, q + on); if (q1 > q0) o.move(a[0] + ux * q0, a[1] + uy * q0, pen).line(a[0] + ux * q1, a[1] + uy * q1); } };
    const pile = (x: number, u: number, seed: number) => {
      const top = Y(u), n = Math.max(1, Math.round(u * N * grow)), step = (base - top) / Math.max(1, Math.round(u * N));
      for (let i = 0; i < n; i++) { const y = base - i * step, j = i === n - 1 ? 0 : (rnd(i + seed) - 0.5) * 7, k = (rnd(i * 3 + seed) - 0.5) * 5, last = i === n - 1; if (last) continue; dash(i % 5 ? f : l, [x + j, y], [x + bw + j, y], i % 5 ? 0.9 : 1.1, 9, 4, rnd(i + 40) * 13); dash(f, [x + bw + j, y], [x + bw + ex + k, y - ey], 0.9, 5, 3.5, rnd(i + 60) * 8); }
      /* the bill on top, with its writing */
      const t = base - (base - top) * grow, at = (a: number, b: number): P => [x + a * bw + b * ex, t - b * ey]; for (const [a, b] of [[at(0, 0), at(1, 0)], [at(1, 0), at(1, 1)], [at(1, 1), at(0, 1)], [at(0, 1), at(0, 0)]] as const) dash(l, a, b, 1.7, 9, 4);
      for (const [b, a0, a1] of [[0.8, 0.07, 0.36], [0.8, 0.72, 0.92], [0.58, 0.07, 0.92], [0.42, 0.07, 0.6], [0.42, 0.78, 0.92], [0.2, 0.07, 0.5]] as const) dash(f, at(a0, b), at(a1, b), b === 0.2 ? 1.9 : 1, 14 * (0.6 + b), 4); return t;
    };
    const a = w * 0.1, b = w * 0.56; l.move(4, base + 1, 1.5).line(mix(4, w - 4, line(0, 0.3, s.p)), base + 1); for (let i = 0; i < w / 6; i++) if (i / (w / 6) < line(0, 0.4, s.p)) f.move(8 + i * 6, base + 2, 0.7).line(3 + i * 6, base + 7);
    pile(a, OLD, 1); const t = pile(b, s.v, 100); for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) l.dot(b + bw / 2 + ex / 2 - 7 + r * 7, t - ey - 14 + i * 7, 3.2);
    const q = d / Math.min(2, devicePixelRatio || 1), m: [number, number, number, number, number, number] = [q, 0, 0, q, 0, 0]; paint(c, (L) => {
      L.set('fe-tests', f.data, f.n, true); L.draw('fe-tests', { m, color: SECOND, thick: 1.1 }); L.set('fe-test', l.data, l.n, true); L.draw('fe-test', { m, color: INK });
      if (s.p > 0.7) { const g = f.clear().move(4, y0, 3).line(mix(4, w - 4, smooth(0.7, 1, s.p)), y0); L.set('fe-testg', g.data, g.n, true); L.draw('fe-testg', { m, color: GOLD, over: true }); }
    });
  });
  useEffect(() => { st.current.key = ''; }, [v]);
  const put = (n: number) => { touched.current = true; setMoved(true); setV(Math.round(clamp(n, 0.04, 0.96) * 100) / 100); }, drag = useDrag<HTMLDivElement>((_, y) => put(1 - y)), key = (e: KeyboardEvent) => { const d = { ArrowUp: 0.04, ArrowRight: 0.04, ArrowDown: -0.04, ArrowLeft: -0.04 }[e.key]; if (d) { e.preventDefault(); put(v + d); } };
  const lost = v >= OLD - 0.004, near = !lost && v > OLD - 0.1, says = !moved ? 'No result yet. Drag the new pile.' : lost ? 'Then the concept would be wrong.' : near ? 'Then the piles would be too close. Nobody should believe that yet.' : 'Then it would be worth a larger test.';
  return (
    <section id="test" data-part="How it could be wrong" className="c-sec fe-test">
      <div className="fe-plan" ref={see}>
        <div>
          <h2 className="k-h c-h">Two groups would pay the same bills.</h2>
          <div className="c-lead"><p>One group with the old screen, one with the new. Among each person’s bills, one has a changed bank account. This test hasn’t happened. It is how the concept could be proved wrong.</p></div>
          <p className="fe-says" aria-live="polite"><b>{says}</b></p>
          <p className="fe-rule"><i aria-hidden="true" />If the new pile reaches the golden line, the concept has failed.</p>
        </div>
        <figure>
          <figcaption>Bills with a changed account that would get paid. Both heights are made up.</figcaption>
          <div className="fe-chart"><canvas ref={cv} aria-hidden="true" /><div className="fe-lever" role="slider" tabIndex={0} aria-label="Height of the pile for the new screen" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-valuetext={says} onKeyDown={key} data-drag-me="" {...drag} /><span className="fe-x" style={{ left: '27%' }}>old screen</span><span className="fe-x" style={{ left: '73%' }}>new screen</span></div>
        </figure>
      </div>
      <div className="fe-before">
        <div><h3>First, a small round</h3><p>Five to eight people from accounts payable, one at a time, to find out where the screen is unclear. That can’t prove anything yet.</p></div>
        <div><h3>What gets counted</h3><p>Changed accounts paid, calls to the wrong number, and minutes per bill. Never who was slow.</p></div>
        <div><h3>Who to ask first</h3><p>Accounts payable, purchasing, IT, internal audit, and the works council, which speaks for the staff.</p></div>
      </div>
      <div className="fe-openq"><h3>Still open</h3><ul>
        <li>Whether people really make the call when the day is full.</li>
        <li>Whether a call helps when the thief had the phone number changed first.</li>
        <li>How many German companies lose money this way. No official German figure was found.</li>
      </ul></div>
    </section>
  );
}
