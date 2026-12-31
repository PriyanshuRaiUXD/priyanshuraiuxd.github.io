import { useEffect, useRef } from 'react';
import { calmMotion, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { alarm, clamp, mix, WARN, type P } from './pen';
import { loadNight, night } from './data';
import { Src, usePaint } from './use';

/* Ten minutes, three times, on the same measure. Rings that come at the same
   moment stand on each other, so nobody needs an axis to see the difference. */
const FROM = 5975, TEN = 600;
const heap = (xs: number[], d: number): P[] => { const out: P[] = []; for (const x of xs) { let k = 0; while (out.some(([a, b]) => b === k && Math.abs(a - x) < d)) k++; out.push([x, k]); } return out; };
export function Ten() {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLElement>(0.05), l = useRef(new Loose()), st = useRef({ p: 0, y: [0, 0, 0] as number[], memo: '' as string, q: [] as P[][] });
  useEffect(() => { void loadNight(); }, []);
  usePaint(cv, on, () => { const s = st.current, r = see.current!.getBoundingClientRect(); s.y = [...see.current!.querySelectorAll('li i')].map((e) => { const b = e.getBoundingClientRect(); return b.bottom - r.top; }); s.p = calmMotion() ? 1 : Math.max(s.p, clamp((innerHeight * 0.78 - r.top) / (innerHeight * 0.72))); return `${s.p.toFixed(3)}:${s.y.map(Math.round).join()}`; }, (sc, W, H) => {
    const s = st.current, pad = Math.max(24, Math.min(132, W * 0.061)), all = W - 2 * pad, k = W < 600 ? 0.5 : 0.62, d = 25 * k, key = `${W}`; if (s.memo !== key) { s.memo = key; s.q = [Array.from({ length: 10 }, (_, i) => ((i + 0.5) / 10) * all), night!.alarms.filter((a) => a[0] >= FROM && a[0] <= FROM + TEN).map((a) => ((a[0] - FROM) / TEN) * all), Array.from({ length: 275 }, (_, i) => ((i + 0.5) / 275) * 1.1 * all)].map((x) => heap(x, d)); }
    s.q.forEach((q, i) => { const u = clamp(s.p * 1.9 - i * 0.45), y = s.y[i]! - 13, x1 = u * (W + 20); sc.h.gold([[-4, y], [Math.max(0, x1), y]], 3.2); l.current.clear(); for (const [x, lv] of q) { const X = pad + x, g = clamp((x1 - X) / 40); if (g > 0 && X < W + 20) alarm(l.current, X, y - lv * d * 0.98, g, k * mix(0.6, 1, g)); } sc.h.free(l.current, { color: WARN, over: true }); }); void H;
  });
  return (
    <section ref={see} id="ten" data-part="Ten" className="c-sec ls-ten">
      <canvas ref={cv} role="img" aria-label="Three lines, each ten minutes long. On the first one ten alarms, evenly spread. On the second one the forty of this night, thirty of them in one heap. On the third one 275, a closed band that runs out of the window." />
      <h2 className="k-h c-h">Ten is the guide.</h2>
      <ol>
        <li><i /><b className="k-h">10</b><div><p>The usual guide: no more than ten alarms in the first ten minutes after a major upset.</p><small>An agreement among experts, not a measured limit. <Src to="https://www.hse.gov.uk/pubns/chis6.pdf">HSE information sheet 6</Src></small></div></li>
        <li><i /><b className="k-h">40</b><div><p>This night: forty.</p><small>Every ring stands at its real second, from 03:39:35 to 03:49:35. What rang at the same moment stands on each other.</small></div></li>
        <li><i /><b className="k-h">275</b><div><p>In 1994, two refinery operators in Wales faced 275 alarms in the last eleven minutes before an explosion.</p><small>Counted from one record that survived. The times are not known, so I spread them evenly. 26 people were hurt, nobody died. <Src to="https://jesip.org.uk/uploads/media/incident_reports_and_inquiries/Texaco%20Refinery%20Explosion.pdf">HSE report on Milford Haven</Src></small></div></li>
      </ol>
      <p className="ls-ten-e">In 15 German alarm systems checked in 2016 and 2017, none met all the recommendations.<small>14 control rooms that took part by choice. <Src to="https://link.springer.com/article/10.1007/s41449-018-00137-8">Bockelmann, Nickel, Nachreiner, 2019</Src></small></p>
    </section>
  );
}
