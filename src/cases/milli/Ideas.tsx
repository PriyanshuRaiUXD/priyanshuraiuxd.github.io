import { useCallback, useEffect, useRef, useState } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, useVisible } from '../../ui/kit';
import { useArt, useRun } from './art';
import { needle, rod, sprung, syr, syrup, way } from './move';
import { plate, type Pen } from './pen';
import { clamp, GOLD, INK, LINE, mix, soft } from './fluid';
import { drawSyringe, level } from './syringe';

/* THREE IDEAS WITH THEIR PRICE. When the picture has drawn itself, the dose
   becomes wrong in all three at the same moment: 4 ml where 5 belong. The first
   line runs on, the second goes round and round, the third one breaks, because
   the scale knows something that the pharmacy doesn't. Only that one goes on. */
const IDEAS = [
  { what: 'The pharmacy marks the syringe', costs: 'Nobody checks it.' },
  { what: 'The phone repeats it', costs: 'And the mistake.' },
  { what: 'Parents add tonight’s weight', costs: 'Without it, no dose.', chosen: true },
];
/** ms: the line draws itself, a moment later the dose sinks, the third line breaks, and after a while everything is well again */
const DRAW = 900, WAIT = 700, SINKS = 500, BREAKS = 500, STAYS = 2600, HEALS = 400, ALL = WAIT + SINKS + BREAKS + STAYS + HEALS, KG = 15.1;
interface Now { draw: number; /** 0..1: the dose is wrong */ wrong: number; /** ms since the third line broke */ broke: number }
const now = (ms: number): Omit<Now, 'draw'> => { const t = ms - WAIT, back = 1 - soft((t - SINKS - BREAKS - STAYS) / HEALS); return { wrong: soft(t / SINKS) * back, broke: t > SINKS && back === 1 ? t - SINKS : 0 }; }, WELL: Now = { draw: 1, wrong: 0, broke: 0 }, WRONG: Now = { draw: 1, wrong: 1, broke: 900 };

/* the wide picture, 1440 units: the line at 352.5, the way out 30 px from the right edge of the window */
const Y = 352.5, K = 4.5;
function wide(p: Pen, W: number, H: number, top: number, k: number, s: Now) {
  const x0 = (W - 1440 * k) / 2, l5 = (Y - 200) * k + top, y0 = Math.floor(l5) + 0.5 - Y * k, left = -x0 / k - 5, out = (W - 30 - x0) / k, end = (H - y0) / k + 5, X = plate('ideas').x, n = plate('syringe').x, y = Y + s.wrong * n.mm * K, ml = 5 - s.wrong, S = (x: number) => syr(n, { x, y: Y, k: K }), at = (x: number, y: number) => ({ m: [1, 0, 0, 1, x - 6, y - 8] }); p.view(k, x0, y0);
  for (const x0 of [640, 1090]) { const q = X.little, x = x0 - 6 + q.axis; p.free((l) => { for (let v = Math.round(y + 4) + 0.5; v < Y + q.mm * 5 * q.k - 1; v += 3) l.move(x - q.ri * q.k + 1, v, 1).line(x + q.ri * q.k - 1, v); }); p.ink('ideas', 'phone', at(x0, 208)); p.ink('ideas', 'little', at(x0, 208)); }
  const after = [drawSyringe(p, S(180), ml, { marks: 0 }), drawSyringe(p, S(548), ml), drawSyringe(p, S(1314), ml)], m = [1, 0, 0, 1, 872 - X.scale.box[0], 482 - X.scale.box[1]]; for (const g of ['s.body', 's.mat', 's.dial']) p.ink('ideas', g, { m });
  p.free((l) => {
    const u = s.draw, tip = needle(l, X.scale, m, KG, LINE, false), P = [[tip[0], tip[1]], [tip[0] - 22, tip[1] + 4, 14], [856, Y + (tip[1] - Y) * 0.6, 44], [856, Y, 38]];
    way(l, [[left, y], [330, y]], LINE, u); if (u >= 1) for (const [a, b] of [[343, 362], [375, 387], [400, 405]] as const) level(a, b, y)(l);
    way(l, [[640, y], [446, y, 26], [446, 634, 26], [836, 634, 26], [836, y, 26], [640, y]], LINE, u);
    if (!s.broke && s.wrong < 0.02) way(l, [...P, [out, Y, 26], [out, end]], LINE, u); else { way(l, [...P, [930, Y]]); if (s.broke) sprung(l, 930, 1076, Y, s.broke, 34); else level(930, 1076, Y)(l); way(l, [[1104, y], [out, y, 26], [out, end]]); }
  }, GOLD, true); after.forEach((f) => f());
}
/* on the phone one below the other, each with its own moment. tops = where the three drawings begin, px */
function slim(p: Pen, W: number, H: number, tops: number[], s: Now[]) {
  const k = W / 390, X = plate('small').x, q = X.little, end = H / k + 5, base = tops.map((t) => Math.floor(t + 102 * k) / k + 0.5 / k), S = [120, 116, 336].map((x, i) => syr(X.s, { x, y: base[i], k: X.s.k })), low = (i: number) => s[i]!.wrong * X.s.mm * X.s.k, at = (i: number) => ({ m: [1, 0, 0, 1, S[i]!.x - X.s.axis, base[i]! - S[i]!.line] }); p.view(k);
  S.forEach((o, i) => { const ml = 5 - s[i]!.wrong, a = at(i); p.free((l) => syrup(l, o, ml, { gap: 3, w: 1 })); p.ink('small', 's.seal', { m: [1, 0, 0, 1, a.m[4]!, a.m[5]! + low(i)] }); p.free((l) => rod(l, o, ml, 8, true), INK); p.ink('small', 's.thumb', a); p.ink('small', 's.line', a); });
  ([[1, 180], [2, 190]] as const).forEach(([i, x]) => { const y = base[i]!, m = [1, 0, 0, 1, x - X.phone[0], y - q.line], a = m[4]! + q.axis; p.free((l) => { for (let v = Math.round(y + low(i) + 3) + 0.5; v < y + q.mm * 5 * q.k - 1; v += 3) l.move(a - q.ri * q.k + 1, v, 1).line(a + q.ri * q.k - 1, v); }); p.ink('small', 'i.phone', { m }); p.ink('small', 'i.little', { m }); });
  const [, b1, b2] = base as [number, number, number], m = [1, 0, 0, 1, 40 - X.scale.box[0], b2 + 47.5 - X.scale.box[1]]; for (const g of ['body', 'mat', 'dial']) p.ink('small', `i.${g}`, { m });
  p.free((l) => {
    const [y0, y1, y2] = base.map((b, i) => b + low(i)) as [number, number, number], t = needle(l, X.scale, m, KG, LINE, false), P = [[...t], [t[0] - 16, t[1] + 3, 9], [20, b2 + 59.5, 26], [20, b2, 22]], c = s[2]!;
    way(l, [[12, -5], [12, y0, 22], [190, y0]], LINE, s[0]!.draw); if (s[0]!.draw >= 1) for (const [a, b] of [[202, 217], [228, 237], [248, 252]] as const) level(a, b, y0)(l);
    way(l, [[200, y1], [66, y1, 22], [66, b1 + 145.5, 22], [300, b1 + 145.5, 22], [300, y1, 22], [200, y1]], LINE, s[1]!.draw);
    if (!c.broke && c.wrong < 0.02) way(l, [...P, [378, b2, 22], [378, end]], LINE, c.draw); else { way(l, [...P, [80, b2]]); if (c.broke) sprung(l, 80, 180, b2, c.broke, 18); else level(80, 180, b2)(l); way(l, [[200, y2], [378, y2, 22], [378, end]]); }
  }, GOLD, true); for (const i of [1, 2]) p.ink('small', 's.marks', at(i));
}

export function Ideas() { const phone = usePhone(); return <Three key={String(phone)} phone={phone} />; }
function Three({ phone }: { phone: boolean }) {
  const sec = useRef<HTMLElement>(null), arts = useRef<(HTMLElement | null)[]>([]), st = useRef<Now[]>([0, 1, 2].map(() => ({ draw: 0, wrong: 0, broke: 0 }))), [k, setK] = useState(1);
  const [cv, draw, ready] = useArt(phone ? ['small'] : ['ideas', 'syringe'], (p, W, H) => { const o = sec.current!.getBoundingClientRect().top, t = arts.current.map((e) => (e ? e.getBoundingClientRect().top - o : 0)); if (phone) slim(p, W, H, t, st.current); else wide(p, W, H, t[0]!, kOf(W), st.current[0]!); }, true);
  /** as large as the window allows: headline and words have to stand in it, too */
  const kOf = (W: number) => Math.max(0.5, Math.min(W / 1440, 1.5, (innerHeight * 0.88 - 196) / 440));
  useEffect(() => { if (phone) return; const f = () => setK(kOf(sec.current!.clientWidth)); f(); const ro = new ResizeObserver(f); ro.observe(sec.current!); window.addEventListener('resize', f); return () => { ro.disconnect(); window.removeEventListener('resize', f); }; }, [phone]);
  useEffect(draw, [k, draw]);
  const runs = [useRun(), useRun(), useRun()], put = useCallback((i: number, s: Now) => { if (phone) st.current[i] = s; else st.current = [s, s, s]; draw(); }, [phone, draw]);
  /** once more: the dose is wrong */
  const wrong = useCallback((i: number, first = false, times = 1) => {
    if (calmMotion()) { put(i, st.current[i]!.wrong ? WELL : WRONG); return; } const go = (n: number, from: number) => runs[i]![0]((ms) => { const t = ms + from, u = first ? clamp(t / DRAW) : 1, r = t - (first ? DRAW : 0); put(i, { draw: u < 1 ? mix(0, 1, u * (2 - u)) : 1, ...(r > 0 ? now(r) : { wrong: 0, broke: 0 }) }); if (r < ALL) return false; if (n > 1) { first = false; runs[i]![0]((w) => { if (w < 2600) return false; go(n - 1, 0); return true; }); } return true; }); go(times, first ? 0 : WAIT);
  }, [put]);                                                        // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={sec} id="ideas" data-part="Three ideas" className="c-sec m-ideas" style={{ '--k': k } as React.CSSProperties}>
      <canvas ref={cv} className="m-full" role="img" aria-label="Three ideas. A syringe with a golden line that runs on. A syringe and a phone, the line goes round between them. A bathroom scale, a phone and a syringe: the line begins at the scale. When the dose is wrong, only the third line breaks." />
      <h2 className="k-h c-h" data-size="m">A second check has to know something new.</h2>
      <div className="m-three">{IDEAS.map((d, i) => <Idea key={i} {...d} i={i} phone={phone} ready={ready} art={(n) => { arts.current[i] = n; }} begin={() => { if (phone || !i) wrong(i, true, phone ? 2 : 3); }} press={() => wrong(phone ? i : 0)} stop={() => runs[i]![1]()} />)}</div>
    </section>
  );
}
function Idea({ what, costs, chosen, phone, ready, art, begin, press }: (typeof IDEAS)[number] & { i: number; phone: boolean; ready: boolean; art: (n: HTMLElement | null) => void; begin: () => void; press: () => void; stop: () => void }) {
  const [see, , ever] = useVisible<HTMLButtonElement>(phone ? 0.75 : 0.6), done = useRef(false); useEffect(() => { if (ever && ready && !done.current) { done.current = true; begin(); } }, [ever, ready]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <button ref={see} type="button" className="m-idea" onClick={press} aria-label={`${what}. ${costs}${chosen ? ' Chosen.' : ''} Press to let the dose be wrong.`}><i ref={art} aria-hidden="true" /><b>{what}</b><span>{costs}</span>{chosen && <em>Chosen</em>}</button>;
}
