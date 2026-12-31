import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { usePhone } from '../../phone/when';
import { alarm, clamp, mix, smooth, WARN } from './pen';
import { CLEAN, clock, FIRST, GI, HOT, night, SWAP } from './data';
import { air, fit, path, plantIn, type Fit } from './scene';
import { goTo, tag, useRun, useScene } from './use';
import { timeAt } from './Night';
import { LimitPhone } from './LimitPhone';

/* THE LIMIT. The honest objection, and the visitor carries it out: the alarm
   is set lower, and the same night runs once more, over the broken one. */
const STEP = [0, 0.36, 0.5, 0.595, 0.672, 0.835, 0.935];
export const TIME: [number, number][] = [[0, 0], [0.375, 0], [0.5, CLEAN + 10], [0.7, CLEAN + 10], [0.79, SWAP + 20], [0.82, SWAP + 60], [0.95, 7200], [1, 7200]];
/** the hand gets a fifth of the way, the second night the rest. The numbers of this part count on this scale */
export const warp = (t: number) => (t < 0.22 ? (t / 0.22) * 0.36 : 0.36 + ((t - 0.22) / 0.78) * 0.64), RUN: [number, number] = [0.222, 0.43];
/** as long as nobody has touched the limit, scrolling pulls it down */
export const byItself = (t: number) => mix(HIGH, BEST, smooth(0.07, 0.29, t));
export const LOW = 0.1, HIGH = 0.9, BEST = 0.35, round = (v: number) => Math.round(clamp(v, LOW, HIGH) * 20) / 20;
const TRIP = 6102, near = (s: number) => clock(Math.round(s / 60) * 60);
/** what the operator would have got out of a limit */
export function tells(v: number): [string, string] {
  const s = night?.cross[String(v)] ?? 0; if (!s) return ['', '']; const t = `Rings at ${near(s)}.`;
  if (v >= 0.9) return [t, 'The pumps stop about a minute later.']; if (v === BEST) return [t, `${Math.round((TRIP - s) / 60)} minutes before the pumps stop, 25 before the first alarm of the event.`];
  if (v < BEST) return [t, 'Too early, and it may ring too often. That is how it got to 0.90 in my story.']; return [t, `${Math.round((TRIP - s) / 60)} minutes before the pumps stop.`];
}
export const crossOf = (v: number) => night?.cross[String(v)] ?? FIRST;
/** the hand is free, but at the point where a maker says "clean now" it holds on softly */
export const snap = (v: number) => (Math.abs(v - BEST) < 0.022 ? BEST : clamp(v, LOW, HIGH));

export const SAY: [ReactNode, ReactNode][] = [
  ['This is not a screen problem.', 'An engineer would say: set the alarm lower, stop the feed when the water fails, and your story is over. That is right. Now set it lower.'],
  ['The same night again.', 'The alarm is set to 0.35 bar now. Everything else stays as it was.'], ['03:13. One alarm.', 'It is the only one of the event.'],
  ['Somebody gets up.', 'Helmet and torch are gone from the hook.'], ['One alarm. One walk with a torch.', 'Beside the full sieve waits a clean one. At 03:18 the water runs through it. The pumps never stop.'],
  ['The same night. Nothing happened.', 'The reactor stayed at 80 °C. That is the whole result.'],
  ['Good limits and automatic stops come first.', <>The line doesn’t replace them. It is for the event nobody has set a limit for, and afterwards it shows which limit was missing.<small>The small alarms of every night still come. In the model the new basket begins to clog, too.</small></>],
];
/** a number that can be typed: it stays as it is written until Enter or until the hand leaves it */
function Field({ v, set }: { v: number; set: (x: number) => void }) {
  const [text, setText] = useState<string | null>(null), num = (t: string) => Number(t.replace(',', '.')), done = () => { if (text === null) return; const x = num(text); if (text.trim() && Number.isFinite(x)) set(round(x)); setText(null); };
  return <input type="text" inputMode="decimal" role="spinbutton" aria-valuemin={LOW} aria-valuemax={HIGH} aria-valuenow={v} aria-label="Alarm limit in bar" value={text ?? v.toFixed(2)} onFocus={(e) => e.target.select()} onBlur={done}
    onChange={(e) => { const t = e.target.value, x = num(t); setText(t); if (t.trim() && x >= LOW && x <= HIGH && Math.abs(x - round(x)) < 1e-6) set(x); }}
    onKeyDown={(e) => { const d = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key]; if (d) { e.preventDefault(); setText(null); set(v + d); } else if (e.key === 'Enter') { const el = e.currentTarget; done(); requestAnimationFrame(() => el.select()); } else if (e.key === 'Escape') setText(null); }} />;
}
export function Limit() { return usePhone() ? <LimitPhone /> : <Wide />; }
function Wide() {
  const cv = useRef<HTMLCanvasElement>(null), scene = useScene(cv), [see, on] = useVisible<HTMLDivElement>(0.02), grab = useRef<HTMLDivElement>(null), told = useRef<HTMLParagraphElement>(null), when = useRef<HTMLParagraphElement>(null), stop = useRef<HTMLParagraphElement>(null), face = useRef<HTMLParagraphElement>(null), [step, setStep] = useState(0), [v, setV] = useState(HIGH), [again, setAgain] = useState(false), l = useRef(new Loose());
  const st = useRef({ t: 0, want: 0, v: HIGH, shown: HIGH, held: false, own: false, f: null as Fit | null, back: (() => 0) as (y: number) => number, lit: new Map<string, number>(), ph: 0 });
  const sec = useSticky<HTMLElement>((raw) => { const s = st.current, t = warp(raw); s.want = t; if (!s.own) { s.v = byItself(t); setV(round(s.v)); } let k = 0; STEP.forEach((x, i) => { if (t >= x) k = i; }); setStep(k); });
  useRun(sec, again, () => setAgain(false), ...RUN, 5);
  const set = (x: number, free = false) => { st.current.own = true; st.current.v = free ? snap(x) : round(x); setV(round(x)); };

  useLoop(on, (T, dt) => {
    const o = scene(), s = st.current; if (!o) return; const { sc, W, H, fresh } = o, { h, n } = sc, calm = calmMotion(); if (fresh || !s.f) s.f = fit(W, H); const f = s.f, S = f.S, k = calm ? 1 : 1 - Math.exp(-dt * 9); s.t += (s.want - s.t) * k; if (Math.abs(s.want - s.t) < 1e-4) s.t = s.want; const t = s.t; if (!calm) s.ph += dt;
    const zr = Math.max(W / 1440, H / 900), room = plantIn({ z: zr, x: (W - 1440 * zr) / 2, y: H - 812 * zr }), zw = 1.3 * S, walk = { z: zw, x: 90 * S + (W - 1440 * S) * 0.3, y: H - 1032 * S }, view = path([[0.56, f.whole], [0.605, room], [0.655, room], [0.7, walk], [0.8, walk], [0.84, f.whole]], t);
    const w = smooth(Math.log(room.z), Math.log(f.whole.z), Math.log(view.z)), into = smooth(Math.log(f.whole.z * 1.1), Math.log(walk.z), Math.log(view.z)), ka = air(f, w), now = timeAt(TIME, t), place = sc.place(view, ka);
    /* the golden row is drawn larger while the limit is in the hand, then it goes back into its row */
    const big = 1 - smooth(0.355, 0.385, t), own = place.y(GI), step1 = view.z * ka.ky * 90, base = mix(own, f.top + 126 * S, big), amp = mix(step1, 142 * S, big), dev = (bar: number) => (bar - 0.083) / 0.817, yOf = (bar: number) => base - dev(bar) * amp;  s.back = (y) => ((base - y) / amp) * 0.817 + 0.083;
    const goal = t > 0.355 ? BEST : s.v; s.shown += (goal - s.shown) * (calm ? 1 : 1 - Math.exp(-dt * (s.held ? 40 : 14))); const second = t > 0.375, mx = place.x(now), gone = 1 - smooth(0.2, 0.7, into);
    /* the broken night stays to the right of the moon until the calm one has passed over it */
    sc.rows(view, ka, { s: HOT, a: mix(0.62, 0.2, Math.max(big, smooth(0.36, 0.4, t))) * gone }); if (second) h.clear(-1, 0, mx, H);
    if (!second || t < 0.99) sc.rows(view, ka, { s: HOT, ink: 0, gold: mix(1, 0.3, smooth(0.36, 0.4, t)) * gone, at: () => ({ y: base, k: amp / step1 }), goldPx: mix(3.4, 3.8, big) }); if (second) { h.clear(-1, 0, mx, H); sc.rows(view, ka, { s: now, second: true, a: mix(0.5, 0.62, w) * gone }); }
    sc.mask(view); sc.plant(view, { a: mix(0.75, 1, w), t: s.ph, wide: view.x * w }); if (second) { sc.water(view, [now < SWAP ? 'supply' : 'supplyB', 'jacket', 'jacket_out', 'condenser', 'cooler', 'back'], s.ph, 1, w * smooth(0.38, 0.41, t), mix(3, 4.6, into) * S); sc.rows(view, ka, { s: now, second: true, ink: 0, gold: gone }); }
    /* one alarm, at the strainer, from 03:13 until the clean basket is in */
    const ring = second && now >= CLEAN + 8 && now < SWAP ? 1 : 0, g0 = s.lit.get('PDI-101') ?? 0, g = calm ? ring : clamp(g0 + (ring ? dt / 0.16 : -dt / 0.12)); s.lit.set('PDI-101', g); sc.lamps(view, s.lit, 1, mix(1, 1.5, into));
    if (into > 0.3) sc.walker(view, calm ? 0 : T, smooth(0.35, 0.95, into)); if (w < 1) sc.room(view, { s: now, person: false, second: true, near: 0, a: 1 - smooth(0.1, 0.8, w) });
    if (w < 1) { const y0 = H - 128 * zr, k = 1 - smooth(0.3, 0.9, w), x0 = W * 0.53, e = 40; h.clear(x0, y0, W * 0.92, H + 9, k); h.erase([[x0 - e, y0], [x0, y0], [x0, H + 9], [x0 - e, H + 9]], undefined, [0, k, k, 0]); h.erase([[W * 0.92, y0], [W * 0.92 + e, y0], [W * 0.92 + e, H + 9], [W * 0.92, H + 9]], undefined, [k, 0, 0, k]); }

    /* the limit: a dashed line over the whole sky, and the place where the golden line meets it */
    const la = (1 - smooth(0.55, 0.565, t)) + smooth(0.845, 0.86, t) * (1 - smooth(0.93, 0.95, t)) * 0.6, y = yOf(s.shown), hx = W - 58, q = l.current.clear(); if (la > 0.01) { for (let x = 0; x < (big > 0.5 ? hx - 28 : W); x += 20) q.move(x, y, 2).line(Math.min(x + 12, hx - 28 + (big > 0.5 ? 0 : 90)), y); h.free(q, { color: WARN, alpha: la, over: true }); }
    const c = crossOf(round(s.shown)), cx = place.x(c), a1 = big * (1 - smooth(0.33, 0.36, t)); if (a1 > 0.02) { q.clear().move(place.x(TRIP), f.top - 40 * S, 1); for (let u = f.top - 12 * S; u < base + 24 * S; u += 8) q.move(place.x(TRIP), u, 1).line(place.x(TRIP), u + 4); h.free(q, { alpha: 0.8 * a1 }); q.clear(); alarm(q, cx, yOf(round(s.shown)), 1, 1.15); h.free(q, { color: WARN, alpha: a1, over: true }); }
    const ma = smooth(0.375, 0.385, t) * (t > 0.6 ? smooth(0.83, 0.845, t) : 1 - smooth(0.55, 0.565, t)); const mo = Math.min(mx, W - 46 * S); if (ma > 0.02) sc.moon(mo, f.top - 32 * S - 4, 24 * Math.max(0.85, S), ma);
    { const e = face.current!, left = mx > W - 190, txt = clock(now); if (e.textContent !== txt) e.textContent = txt; tag(e, ma, mo + (left ? -38 : 38) * Math.max(0.85, S), f.top - 32 * S - 4, left); }
    const gr = grab.current!; gr.style.transform = `translate(${hx.toFixed(1)}px,${y.toFixed(1)}px)`; gr.style.opacity = a1.toFixed(2); gr.style.pointerEvents = a1 > 0.5 ? 'auto' : 'none';
    tag(when.current!, a1 * (Math.abs(cx - place.x(TRIP)) < 96 ? 0 : 1), cx, yOf(round(s.shown)) - 30); when.current!.style.transform += ' translateX(-50%)'; const w2 = near(c); if (when.current!.textContent !== w2) when.current!.textContent = w2;
    tag(stop.current!, a1, place.x(TRIP) - 10, base + 27 * S, true); { const e = told.current!; e.style.opacity = a1.toFixed(2); e.style.transform = `translate(${(W - 1440 * S + 250 * S).toFixed(1)}px,${(f.low + 6).toFixed(1)}px)`; }
  });
  const pull = (e: PointerEvent<HTMLDivElement>) => { const s = st.current; if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); s.held = true; } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const b = see.current!.getBoundingClientRect(); set(s.back(e.clientY - b.top), true); };
  const drop = () => { const s = st.current; s.held = false; s.v = round(s.v); };
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2, Home: -9, End: 9 }[e.key]; if (d) { e.preventDefault(); set(v + d); } };
  const [a, b] = tells(v), live = step === 0;
  return (
    <section ref={sec} id="limit" data-part="The limit" className="ls-limit">
      <div ref={see} className="ls-stage" data-g="">
        <canvas ref={cv} role="img" aria-label="The plant under the sky of that night. A dashed line marks where the alarm of the strainer is set. After it has been pulled down, the same night runs again: one alarm, somebody walks to the strainer with a torch, and every line stays in its row." />
        <div className="ls-words">{SAY.map(([x, y], i) => <div key={i} data-on={i === step ? '' : undefined} data-walk={i === 4 ? '' : undefined} data-desk={i === 3 ? '' : undefined} data-left={i === 6 ? '' : undefined} aria-hidden={i !== step}><h2 className="k-h c-h">{x}</h2><p>{y}</p></div>)}</div>
        <p ref={when} className="ls-tag" aria-hidden="true" /><p ref={stop} className="ls-tag" aria-hidden="true">the pumps stop</p><p ref={face} className="ls-tag ls-face k-num" aria-hidden="true" />
        <p ref={told} className="ls-tells" aria-live="polite"><b>{a}</b> {b}</p>
        <div ref={grab} className="ls-grab" role="slider" aria-orientation="vertical" tabIndex={live ? 0 : -1} aria-label="Alarm limit of the strainer" aria-valuemin={LOW} aria-valuemax={HIGH} aria-valuenow={v} aria-valuetext={`${v.toFixed(2)} bar. ${a} ${b}`} data-drag-me="" onPointerDown={pull} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} onKeyDown={key}><i /><p className="k-num">{v.toFixed(2)} bar</p></div>
        <div className="ls-set" data-on={live ? '' : undefined}><label>Alarm at <Field v={v} set={set} /> bar</label><button type="button" className="k-btn" data-size="s" onClick={() => { set(BEST); if (calmMotion()) goTo(sec.current!, RUN[1]); else setAgain(true); }}>Same night again, with 0.35</button></div>
        <p className="ls-foot" data-on={live ? '' : undefined}><span>A simulated plant. The golden row is drawn larger here than the others.</span></p>
      </div>
    </section>
  );
}

