import { useEffect, useRef, useState } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, Seg, useVisible } from '../../ui/kit';
import type { M } from '../../ui/lines';
import { MONTHS, readMonth } from './check';
import { Field } from './Kit';
import { calendar, INDEX, month3, TILES } from './machine';
import { clamp, curve, line, look, smooth, to, type P } from './pen';
import { useSheet } from './stage';

/* THE MONTH. Five ways to write March push the same wheel. Who allows only a
   number takes the rods away from the words. */
/* where the wheel stands on the page: field, switch, all five plates and the answer fit into one window */
const TALL = 790, AT = [478, 112, 0.75] as const, ROW = [148, 74, 0, -74, -148], NAMED = [false, false, true, true, true];
const near = (from: number, to_: number) => { let d = (to_ - from) % 12; if (d > 6) d -= 12; if (d < -6) d += 12; return from + d; };
export function Month() {
  const phone = usePhone(), cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLElement>(0.02), [v, setV] = useState(''), [only, setOnly] = useState<'all' | 'num'>('all'), [asked, setAsked] = useState(false), used = useRef(false);
  const got = readMonth(v), word = v.trim(), tile = TILES.findIndex((t) => t.toLowerCase() === word.toLowerCase().replace(/\.$/, '')), named = word !== '' && !/^\d+$/.test(word), refused = only === 'num' && named, month = typeof got === 'number' && !refused ? got : null;
  const st = useRef({ p: 0, at: 1, from: 1, goal: 1, T: 1, shake: 1, rod: [1, 1, 1, 1, 1], push: [0, 0, 0, 0, 0], scroll: 0 }), now = useRef({ month, tile, word, only, got, refused, on }); now.current = { month, tile, word, only, got, refused, on };
  /* until somebody types, the scroll turns the wheel: December, January, February, March */
  useEffect(() => { const f = () => { const e = see.current; if (!e || used.current) return; const b = e.getBoundingClientRect(); st.current.scroll = clamp((innerHeight * 0.62 - b.top) / (innerHeight * 0.62)); wake(); }; f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const cam = (W: number, H: number): { c: { x: number; y: number }; z: number } => { if (phone) { const z = (0.74 * W) / 390, c = look(INDEX, [W * 0.89, H * 0.36], z); return { c, z }; } const s = H / TALL, c = look([0, 0], [(W - 1440 * s) / 2 + AT[0] * s, AT[1] * s], AT[2] * s); return { c, z: AT[2] * s }; };
  const wake = useSheet(cv, ['month'], on, (h, W, H, dt) => {
    const s = st.current, n = now.current, calm = calmMotion(); s.p = calm ? 1 : Math.min(1, s.p + dt / 1.6); let live = s.p < 1;
    if (!used.current) { const g = line(0.35, 0.95, s.scroll) * 3; s.at = Math.floor(g) + smooth(0.3, 0.8, g % 1); s.goal = s.at; }
    else { const goal = n.month ? near(s.goal, n.month) : s.goal; if (goal !== s.goal) { s.from = s.at; s.goal = goal; s.T = 0; } if (s.T < 1) { s.T = calm ? 1 : Math.min(1, s.T + dt / (0.24 + 0.09 * Math.abs(s.goal - s.from))); const u = 1 - (1 - s.T) ** 3; s.at = s.from + (s.goal - s.from) * u; live = true; } if (s.shake < 1) { s.shake = calm ? 1 : Math.min(1, s.shake + dt / 0.42); live = true; } }
    const lever = !used.current ? (s.scroll > 0.45 ? 3 : -1) : n.word === '' ? -1 : n.tile >= 0 ? n.tile : 0, reach = !used.current || n.month ? 13 : 5; let slide = 0;
    s.push.forEach((q, i) => { const g = i === lever ? reach : 0; if (q !== g) { s.push[i] = calm ? g : q < g ? Math.min(g, q + dt * 110) : Math.max(g, q - dt * 60); live = true; } if (reach > 6) slide = Math.max(slide, s.push[i]! * 0.92); }); s.rod.forEach((q, i) => { const g = n.only === 'num' && NAMED[i] ? 0 : 1; if (q !== g) { s.rod[i] = calm ? g : clamp(q + Math.sign(g - q) * dt * 4); live = true; } });
    const { c, z } = cam(W, H), m: M = [z, 0, 0, z, c.x, c.y], frac = s.at - Math.floor(s.at), words = TILES.map((t, i) => (i === 0 && used.current && n.word && n.tile < 0 ? n.word.slice(0, 14) : t)), wob = s.shake < 1 ? 0.5 * Math.sin(s.shake * Math.PI) * (1 - s.shake * 0.3) : 0;
    calendar(h, m, { month: s.at + wob, words, pushed: s.push, rod: s.rod, slide, hop: Math.sin(Math.PI * frac), u: s.p, tone: (i) => (n.only === 'num' && NAMED[i] ? 0.55 : 1) });
    /* the date leaves the wheel */
    const px = Math.max(0.85, Math.min(1.1, z / 0.84)), a = to(m, INDEX), q: P[] = phone ? [a, [a[0] + 30, a[1] - 4], [W + 20, a[1] - 14]] : curve([a, [a[0] + 110 * z, a[1] - 12 * z], [a[0] + 250 * z, a[1] - 46 * z], [W + 20, a[1] - 50 * z]]); if (s.p > 0.85) h.gold(q, 3.6 * px, { p: 2 }); return live;
  });
  const type = (t: string) => { if (!used.current) { used.current = true; st.current.goal = Math.round(st.current.at); st.current.at = st.current.goal; st.current.T = 1; } setAsked(false); setV(t); const r = readMonth(t); if (r === 'range') st.current.shake = 0; };
  const error = !asked || word === '' || month ? null : refused ? 'Invalid date.' : got === 'range' ? `There are 12 months. Enter a number from 1 to 12${only === 'num' ? '' : ', or the name'}.` : 'I don’t know this month. Write it like 3 or March.';
  const ref = (el: HTMLElement | null) => { see.current = el; };
  useEffect(() => { const el = see.current!, f = () => { if (!phone) el.style.setProperty('--s', Math.min(el.clientWidth / 1440, innerHeight / 780).toFixed(4)); }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, [phone, see]);
  /** a tile on the page: the middle of the drawn one */
  const place = (i: number) => { const p = month3(-593, ROW[i]!, 22), x = AT[0] + p[0] * AT[2], y = AT[1] + p[1] * AT[2]; return { left: `calc(50% + ${(x - 720).toFixed(1)}px * var(--s))`, top: `calc(${y.toFixed(1)}px * var(--s))` }; };
  return (
    <section ref={ref} id="month" data-part="The month" className="kt-month">
      <canvas ref={cv} role="img" aria-label="A wheel with the twelve months, drawn as an engraving. Five small plates, 3, 03, Mar, March and März, are tied to the same bar and turn the wheel to March." />
      <div className="kt-month-w">
        <h2 className="k-h c-h" data-size="m">People write March. The form wanted 3.</h2>
        <p>Hundreds of people typed the month as a word. The form learned to accept it, and errors dropped sharply.</p><small>GOV.UK, service for future teachers. A short report, no number for the drop.</small>
        <Field id="kt-month" label="When did you buy it?" hint={only === 'num' ? 'Month, as a number.' : 'Type the month as you like.'} value={v} autoComplete="off" spellCheck={false} onChange={type} onBlur={() => setAsked(true)} onKeyDown={(e) => { if (e.key === 'Enter') setAsked(true); }} error={error} good={month ? `${MONTHS[month - 1]}. Understood.` : undefined} busy={error && refused ? 'Typical words of a system.' : undefined} />
        <Seg label="What the form takes" value={only} onChange={(o) => { setOnly(o); if (!used.current) type('March'); setAsked(true); }} options={[['all', 'names and numbers'], ['num', 'only numbers']] as const} />
      </div>
      <div className="kt-tiles" role="group" aria-label="Five ways to write March">{TILES.map((t, i) => <button key={t} type="button" className="kt-tile" lang={i === 4 ? 'de' : undefined} aria-label={`Type ${t}`} style={phone ? undefined : place(i)} onClick={() => { type(t); setAsked(true); }}>{phone ? t : null}</button>)}</div>
    </section>
  );
}
