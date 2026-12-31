import { useEffect, useRef, useState } from 'react';
import type { Band } from '../../board/core/types';
import { Say, Unfold, useStrip, Who } from '../../phone/parts';
import { cam, clamp, mix, on, smooth, type Pt, type Room } from '../../phone/strip';
import { keep, kept } from '../../ui/kit';
import { Loose, rgb, type M } from '../../ui/lines';
import { clock, devAt, HOT, loadNight, night, points, press, type Night } from './data';
import { alarm, sheet, type Sheet } from './pen';
import './phone.css';

/* THE NIGHT ON THE STRIP. Scrolling is the clock: the readings fall like rain,
   the moon sinks with the thumb, and the golden line of the strip is one of
   them. It leaves its row long before anybody is told. */
const ROWS = ['PDI-101', 'PI-102', 'FI-105', 'PI-104', 'AI-110', 'VI-103A', 'TI-204', 'TI-205', 'TI-207', 'TI-301', 'FI-301'], DOWN = new Set(['PI-102', 'FI-105', 'PI-104', 'FI-301']), INK = rgb('#e4ecea'), WARN = rgb('#e8952e'), BREAK = 6060;
/** px of a 390 px wide window: the quiet hours are short, the last ten minutes long */
const Y = (s: number) => 34 + (Math.min(s, BREAK) / 60) * 3.7 + (Math.max(0, s - BREAK) / 60) * 15, back = (y: number) => { const q = ((y - 34) / 3.7) * 60; return clamp(q <= BREAK ? q : BREAK + ((y - 34 - (BREAK / 60) * 3.7) / 15) * 60, 0, HOT); }, X = (i: number) => 44 + i * 25, LONG = Y(HOT), WAY = (t: string, d: number) => press(d) * 60 * (DOWN.has(t) ? -1 : 1) * (t === 'AI-110' ? 0.55 : 1);
let rain: { data: Float32Array; n: number; row: [number, number][] } | null = null, west: Sheet | null = null; const begin = () => Promise.all([loadNight().then(make), sheet('leitstand-west').then((s) => { west = s; })]);
function make(n: Night) { if (rain) return; const l = new Loose(), row: [number, number][] = []; ROWS.forEach((t, i) => { const a = l.n; points(n, n.order.indexOf(t)).filter(([s]) => s <= HOT).forEach(([s, d], k) => { const x = X(i) + WAY(t, d), y = Y(s); if (k) l.line(x, y); else l.move(x, y, 1); }); row.push([a, l.n]); }); const data = l.data.slice(0, l.n * 9); for (let k = 0; k < l.n; k++) { data[k * 9 + 5] = data[k * 9 + 1]!; data[k * 9 + 6] = Math.max(0.01, data[k * 9 + 3]! - data[k * 9 + 1]!); } rain = { data, n: l.n, row }; }
export default function LeitstandStrip() {
  const [won, setWon] = useState(() => !!kept('ls.strip')), sky = useRef<HTMLDivElement>(null), plant = useRef<HTMLDivElement>(null), face = useRef<HTMLParagraphElement>(null), st = useRef({ dim: won ? 1 : 0, won, l: new Loose(), lit: 0 });
  const golden = (r: Room): Pt[] => { const b = r.box(sky.current), u = r.u; if (!b.h || !night) return [[r.rail, 0], [r.rail, r.h]]; const x0 = X(0) * u, p: Pt[] = [[r.rail, 0], [r.rail, b.y - 40], [r.rail, b.y - 14], [r.rail - 30, b.y - 14], [x0 + 26, b.y - 14], [x0, b.y - 14], [x0, b.y + 12]]; for (let s = 0; s <= HOT; s += s < 5900 ? 200 : 4) p.push([(X(0) + WAY('PDI-101', devAt(night, 'PDI-101', s))) * u, b.y + Y(s) * u]); const e = b.y + (LONG + 10) * u, q = r.box(plant.current), g = q.y + q.h - 24; p.push([x0 - 6, e], [16, e + 20], [16, e + 50], [16, g - 30], [16, g], [46, g], [r.rail - 40, g], [r.rail, g], [r.rail, g + 40], [r.rail, r.h]); return p; };
  const strip = useStrip({ line: golden, draw: (s) => {
    const n = night, b = s.box(sky.current), q = st.current; if (!n || !rain || !b.h || s.top - 500 > b.y + b.h + 400 || s.bottom + 500 < b.y) return; const { L, u } = s, want = q.won ? 1 : 0; let alive = false; q.dim = s.calm ? want : clamp(q.dim + Math.sign(want - q.dim) * (s.dt / 0.4)); if (q.dim !== want) alive = true;
    if (!L.has('leitstand')) L.set('leitstand', rain.data, rain.n); const m = s.m([u, 0, 0, u, 0, b.y]), y = s.calm ? LONG : clamp((s.reach - b.y) / u, 0, LONG), now = back(y); if (y > 34) rain.row.forEach(([from, to], i) => { if (i) L.draw('leitstand', { m, color: INK, p: y, from, to, alpha: 0.66 * (1 - 0.5 * q.dim), thick: 1.05 / u }); });
    /* the moon hangs at the lower end of the rain */
    if (y > 20) { const l = q.l.clear(), c: Pt = [Math.min(338, X(10) + 44), y], r = 17; for (let i = 0; i <= 32; i++) { const a = i * 0.19635, p: Pt = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; if (i) l.line(...p); else l.move(...p, 1.5); } for (let i = -3; i <= 3; i++) { const h = Math.sqrt(r * r - (i * 4.4) ** 2); l.move(c[0] - h + 2, c[1] + i * 4.4, 1).line(c[0] - h + 2 + h * 1.25, c[1] + i * 4.4 - 3); } l.move(X(0), y, 0.8).line(c[0] - r - 5, y); L.set('leitstand-moon', l.data, l.n, true); L.draw('leitstand-moon', { m, color: INK }); }
    const f = face.current!, t = clock(now), bells = n.event.filter((a) => a[0] <= now).length; f.style.transform = `translate(0,${(Math.max(20, y) * u).toFixed(1)}px) translate(0,-50%)`; if (f.firstChild!.textContent !== t) f.firstChild!.textContent = t; const w = bells ? `${bells} ${bells === 1 ? 'alarm' : 'alarms'}` : ''; if (f.lastChild!.textContent !== w) f.lastChild!.textContent = w;
    /* the plant below: strainers and pumps, with everything that rings at ten to four */
    const a = s.box(plant.current); if (west && a.h && s.bottom > a.y - 260) { if (!L.has('leitstand-west')) L.set('leitstand-west', west.data, west.n); const z = 0.58 * u, M0: M = cam([560, 730], [s.W / 2, a.y + a.h - 24], z), M1 = s.m(M0), p = s.calm ? 1 : clamp((s.reach - a.y + 40) / (a.h * 0.8)); if (p > 0) { L.draw('leitstand-west', { m: M1, color: INK, p: p >= 1 ? 1e6 : p * west.part.size * 0.34, alpha: 0.95, thick: 1, least: 0.45 }); const g = smooth(0.75, 1, p), l = q.l.clear(); if (g > 0) for (const t2 of ['PI-102', 'P-101A', 'VI-103A', 'II-103A', 'P-101', 'P-101B', 'VI-103B']) { const c = on(M0, ...(n.lamps[t2] as [number, number])); if (c[0] < s.W + 10) alarm(l, c[0], c[1], g, mix(0.7, 1.05, g)); } if (l.n) { L.set('leitstand-lamps', l.data, l.n, true); L.draw('leitstand-lamps', { m: s.m([1, 0, 0, 1, 0, 0]), color: WARN, over: true }); } } }
    return alive;
  } });
  useEffect(() => { void begin().then(() => strip.again()).catch(() => {}); }, [strip]);
  const tell = () => { st.current.won = true; keep('ls.strip', 1); setWon(true); strip.again(); };
  return (
    <div className="ls-ph">
      <div className="ls-ph-q"><Who line="Concept, 2026, not tested" /><h2 className="k-h p-h">Forty alarms. Which one matters?</h2><p className="p-p">A night in a chemical plant. Every falling line is one of its readings. Scroll, and the time runs.</p></div>
      <div ref={sky} className="ls-ph-s" role="img" aria-label="Eleven readings fall from two o’clock to ten to four. The golden one slowly leaves its row. Shortly before the end all of them break."><p ref={face} className="ls-ph-t k-num" aria-hidden="true"><b>02:00</b><span /></p><Say x={150} y={Y(CLEANED) - 12} ground="#0E2529">Time to clean a sieve.<br />Nobody is told.</Say></div>
      <div ref={plant} className="ls-ph-d" aria-hidden="true" />
      <div className="ls-ph-a" aria-live="polite">{won ? <><h3 className="k-h p-h">This one. It moved first.</h3><p className="p-p">It had been leaving its row since nine minutes past two. My screen draws that line, long before anything rings.</p><Unfold /></> : <><p className="p-p">Forty alarms in ten minutes. One reading had been telling it all night.</p><button type="button" className="k-btn" onClick={tell}>Which one?</button><Unfold quiet /></>}</div>
      <p className="p-soft">A simulated plant, not a real accident.</p>
    </div>
  );
}
const CLEANED = 4378;
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/leitstand-mini.json', c: [150, 100], at: [195, 92], z: 0.78 };
