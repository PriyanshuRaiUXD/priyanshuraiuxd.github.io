import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePhone } from '../../phone/when';
import { Face } from './app/Hand';
import { busy, dentist, TABLE } from './atWork';
import { ease, Go, gold, got, put, still, type Pen } from './doll';
import { Draw, type DrawHandle } from './Draw';

/* THE DENTIST. She works, in the light of the morning. The string has fallen on
   the floor, and it is the line that leads to the next door. Whoever presses her
   gets the answer of the whole page: one hand, palm out. Not now. */
const AT = { wide: { w: 1440, h: 520, x: 948, y: 470, k: 1 }, tall: { w: 390, h: 372, x: 88, y: 346, k: 0.84 } } as const;
export function Dentist() {
  const phone = usePhone(), S = AT[phone ? 'tall' : 'wide'], cv = useRef<DrawHandle>(null), st = useRef({ up: new Go(0), t0: 0 }), [said, setSaid] = useState('');
  useEffect(() => { if (!said) return; const id = window.setTimeout(() => { st.current.up.to(0, still() ? 0 : 460, performance.now()); cv.current?.again(); setSaid(''); }, 1500); return () => window.clearTimeout(id); }, [said]);
  const ask = () => { st.current.up.to(1, still() ? 0 : 420, performance.now(), 0, (u) => 1 - (1 - u) ** 2 * (1 + 1.4 * u)); setSaid('She raises one hand, palm out, and doesn’t look up.'); cv.current?.again(); };
  const cm = 2.7 * S.k, x0 = S.x - (phone ? 46 : 250);
  const paint = (g: Pen, now: number, t: number, x1: number) => {
    const P = got('dentist'); if (!P) return true; const a = P.at.light!; put(g, P, 'light', { m: [S.k, 0, 0, S.k, S.x - a[0] * S.k, S.y - a[1] * S.k], alpha: 0.62 * (still() ? 1 : ease(Math.min(1, t / 1.1))), cover: false });
    /* one loose end beside her stool, then flat on the floor and out */
    const p = phone ? [x0 + 4, S.y - 5, x0 - 8, S.y - 9, x0 - 14, S.y - 2, x0 - 4, S.y + 5, x0 + 14, S.y + 3, x0 + 34, S.y + 1] : [x0 + 46, S.y - 12, x0 + 20, S.y - 20, x0 + 2, S.y - 6, x0 + 18, S.y + 10, x0 + 54, S.y + 8, x0 + 88, S.y - 6, x0 + 128, S.y - 3, x0 + 170, S.y + 1]; gold(g, [...p, S.x + 200, S.y + 1, x1 - 40, S.y + 1, x1 + 20, S.y + 1], phone ? 4 : 4.8);
    const up = st.current.up; dentist(g, P, 'l', S.x, S.y, S.k, { up: up.at(now), work: still() ? 0 : busy(t) }); return !still();
  };
  const pc = (v: number, of: number) => `${(v / of) * 100}%`, r = 11.5 * cm;
  return (
    <section id="dentist" data-part="The dentist" className="nnd1-sec">
      <h2 className="k-h">The dentist never noticed that she was on a string.</h2>
      <div className="nnd1-box" style={{ aspectRatio: `${S.w} / ${S.h}` }}>
        <Draw ref={cv} className="nnd1-cv" plates={['dentist']} from={0.4} place={(w) => [w / S.w, 0, 0]} paint={(g, s) => paint(g, s.now, s.t, s.x1)} alt="A dentist at work. A golden string lies on the floor beside her." />
        <div className="nnd1-coin" aria-hidden="true" style={{ left: pc(S.x + TABLE.coin * cm - r, S.w), top: pc(S.y - TABLE.high * cm - 2 * r, S.h), width: pc(2 * r, S.w) } as CSSProperties}><i className="nn n-coin" data-open=""><Face /></i></div>
        <button type="button" className="nnd1-press" aria-label="Ask the dentist" onClick={ask} style={{ left: pc(S.x - 40 * cm, S.w), top: pc(S.y - 146 * cm, S.h), width: pc(152 * cm, S.w), height: pc(146 * cm, S.h) }} />
      </div>
      <p className="k-hide" role="status">{said}</p>
    </section>
  );
}
