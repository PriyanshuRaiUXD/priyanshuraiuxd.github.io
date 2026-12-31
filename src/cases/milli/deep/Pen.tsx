import { useCallback, useEffect, useRef, useState } from 'react';
import { usePhone } from '../../../phone/when';
import { Btn, calmMotion, useVisible } from '../../../ui/kit';
import { useArt, useRun } from '../art';
import { GOLD, mix, NIGHT } from '../fluid';
import { penCover, sprung, syr, syrup } from '../move';
import { plate, type Pen as Hand } from '../pen';
import { drawSyringe, level } from '../syringe';
import './deep.css';

/* WOULDN'T A FELT PEN DO? Everybody's first thought, and a good one: three rows
   of thirty families, and then the one thing a pen can't do. */
const ROWS = [[11, 'told how much', '11 got it right'], [25, 'given a syringe and shown once', '25'], [30, 'the same, with a line drawn on it', '30']] as const;

/** thirty small syringes on one golden line; those who were right are filled */
function Thirty({ right }: { right: number }) {
  const phone = usePhone(), per = phone ? 10 : 30, n = useRef(0), [see, , ever] = useVisible<HTMLDivElement>(0.5), [run] = useRun();
  const [cv, draw, ready] = useArt(['small'], (p, W) => {
    const t = plate('small').x.t5, k = W / (per * 32), wide = W / k; p.view(k); for (let r = 0; r < 30 / per; r++) { const y = 34.5 + r * 112;
      for (let i = 0; i < per; i++) { const S = syr(t, { x: 16 + i * 32, y, k: t.k }), m = [1, 0, 0, 1, S.x - t.axis, y - S.line], ok = r * per + i < n.current; if (ok) p.free((l) => syrup(l, S, 5, { gap: 2.4, w: 0.95, tip: false })); for (const g of ['line', 'seal', 'rod', 'thumb']) p.ink('small', `t5.${g}`, { m }, { alpha: ok ? 1 : 0.5 }); }
      p.free(level(-5, wide + 5, y, 3), GOLD, true); }
  });
  useEffect(() => { if (!ready || !ever) return; if (calmMotion()) { n.current = right; draw(); return; } run((ms) => { const v = Math.min(right, Math.floor(ms / 26)); if (v !== n.current) { n.current = v; draw(); } return v >= right; }); }, [ready, ever]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={see} className="m-thirty" style={{ aspectRatio: phone ? '320 / 336' : '960 / 112' }}><canvas ref={cv} role="img" aria-label={`${right} of 30 syringes are filled`} /></div>;
}
/** the pen mark stays, the golden line goes */
function Two() {
  const phone = usePhone(), st = useRef({ gap: 0, pen: 0 }), [see, , ever] = useVisible<HTMLDivElement>(0.6), [later, setLater] = useState(false), [run] = useRun();
  const paint = useCallback((p: Hand, W: number, H: number) => {
    const k = H / 380, w = W / k, y = 146.5, n = plate('syringe').x, x1 = w / 2 - (phone ? 84 : 130), x2 = w / 2 + (phone ? 84 : 130), s = st.current, a = syr(n, { x: x1, y, k: 4.3 }), b = syr(n, { x: x2, y, k: 4.3 }), r = phone ? 72 : 100; p.view(k);
    const f = drawSyringe(p, a, 5), g = drawSyringe(p, b, 5); p.free((l) => { if (s.gap) { sprung(l, x2 - r, x2, y, s.gap, 44); sprung(l, x2 + r, x2, y, s.gap, 44); } else level(x2 - r, x2 + r, y)(l); }, GOLD, true); f(); g();
    p.ink('bits', 'mark', { m: [1, 0, 0, 1, x1 - 210, y - 40] }, { p: s.pen, thick: 1.2 });
    if (s.pen < 1.4) { const q = 0.62, t = (24 * Math.PI) / 180, m = [-q * Math.cos(t), -q * Math.sin(t), -q * Math.sin(t), q * Math.cos(t)] as const, up = Math.max(0, s.pen - 1) * 300, M = [...m, x1 + mix(24, -24, Math.min(1, s.pen)) - m[0] * 12 - m[2] * 34 - up, y - m[1] * 12 - m[3] * 34 - up * 0.45]; p.free((l) => penCover(l, plate('pen').x, M), NIGHT, true, true); for (const c of plate('pen').g) p.ink('pen', c, { m: M, thick: 1 / q }, { alpha: Math.min(1, (1.4 - s.pen) / 0.3) }); }
  }, [phone]);
  const [cv, draw, ready] = useArt(['syringe', 'bits', 'pen'], paint);
  useEffect(() => { if (!ready || !ever) return; if (calmMotion()) { st.current.pen = 2; draw(); return; } run((ms) => { st.current.pen = Math.min(1.4, Math.max(0, (ms - 300) / 700)); draw(); return ms > 1400; }); }, [ready, ever]);   // eslint-disable-line react-hooks/exhaustive-deps
  const press = () => { const on = !later; setLater(on); st.current.pen = 2; if (!on || calmMotion()) { st.current.gap = on ? 900 : 0; draw(); return; } run((ms) => { st.current.gap = Math.max(1, ms); draw(); return ms > 560; }); };
  return (
    <div ref={see} className="m-two"><canvas ref={cv} role="img" aria-label={later ? 'The pen mark is still there, the golden line is gone.' : 'Two syringes. One has a pen mark at 5, the other one a golden line.'} />
      <p><b>felt pen</b><b>Milli</b></p><Btn onClick={press} aria-pressed={later}>Half a year later</Btn></div>
  );
}
export default function PenLoop() {
  return (
    <section id="pen" data-part="A felt pen" className="c-sec m-deep">
      <p className="m-large">For the measuring, nearly. A clinic in Phoenix tried it with three groups of 30 parents.</p>
      <div className="m-rows">{ROWS.map(([n, who, what]) => <div key={n}><p>{who}: <b>{what}</b></p><Thirty right={n} /></div>)}</div>
      <p className="m-text">The last step can still be chance. Then all 90 got a line, and a month later 23 of the 26 seen again had it right.</p>
      <h3 className="k-h">But a pen mark stays where it is, and Mia doesn’t.</h3>
      <Two />
      <div className="m-text"><p>With 2,110 US parents, syringes with fewer marks caused as many mistakes, but a single line wasn’t tested. So Milli takes no marks away.</p>
        <p>In 2018, German pharmacy news advised marking the syringe. And in the US there is a seizure syringe that the pharmacist sets and locks. One article tells of three mistakes with it, once with the wrong dose locked in. Only the parents who knew what to check noticed in time.</p>
        <Links of={[['McMahon, 1997', 'https://doi.org/10.1542/peds.100.3.330'], ['Yin, 2016', 'https://doi.org/10.1542/peds.2016-0357'], ['Apotheke adhoc, 2018', 'https://www.apotheke-adhoc.de/nachrichten/detail/pta-live/trockensaefte-wasser-rein-fertig/'], ['Pharmacy Times, 2015', 'https://www.pharmacytimes.com/view/dispensing-alert-dial-set-and-lock-that-dose']]} /></div>
    </section>
  );
}
export const Links = ({ of }: { of: [string, string][] }) => <p className="m-links">{of.map(([t, h]) => <a key={h} className="k-link" href={h} target="_blank" rel="noreferrer">{t}</a>)}</p>;
