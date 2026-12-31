import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { calm as quiet, calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { BEST, byItself, crossOf, HIGH, LOW, round, RUN, SAY, snap, tells, TIME, warp } from './Limit';
import { alarm, clamp, mix, smooth, WARN } from './pen';
import { CLEAN, clock, HOT, SWAP } from './data';
import { placeP, roomP } from './NightPhone';
import { rain, rainY, ready, type Fall } from './rain';
import { path } from './scene';
import { goTo, tag, useRun, useScene } from './use';

/* The limit on the phone: a dashed line that stands upright and is pulled to the left */
const STEP = [0, 0.36, 0.5, 0.595, 0.672, 0.835, 0.935];
const time = (t: number) => { let i = 0; while (i < TIME.length - 2 && t > TIME[i + 1]![0]) i++; const [a, s] = TIME[i]!, [b, e] = TIME[i + 1]!; return mix(s, e, clamp((t - a) / (b - a))); };
export function LimitPhone() {
  const cv = useRef<HTMLCanvasElement>(null), scene = useScene(cv), [see, on] = useVisible<HTMLDivElement>(0.02), grab = useRef<HTMLDivElement>(null), when = useRef<HTMLParagraphElement>(null), stop = useRef<HTMLParagraphElement>(null), face = useRef<HTMLParagraphElement>(null), [step, setStep] = useState(0), [v, setV] = useState(HIGH), [again, setAgain] = useState(false), l = useRef(new Loose());
  const st = useRef({ t: 0, want: 0, v: HIGH, shown: HIGH, back: (() => 0) as (x: number) => number, lit: new Map<string, number>(), ph: 0, own: false, head: 250, made: false }), words = useRef<HTMLDivElement>(null);
  const sec = useSticky<HTMLElement>((raw) => { const s = st.current, t = warp(raw); s.want = t; if (!s.own) { s.v = byItself(t); setV(round(s.v)); } let k = 0; STEP.forEach((x, i) => { if (t >= x) k = i; }); setStep(k); }); useRun(sec, again, () => setAgain(false), ...RUN, 5);
  const set = (x: number, free = false) => { st.current.own = true; st.current.v = free ? snap(x) : round(x); setV(round(x)); };
  useLoop(on, (T, dt) => {
    const o = scene(), s = st.current; if (!o) return; const { sc, W, H } = o; if (!s.made) { s.made = true; void quiet().then(() => ready(sc, true)); } const { h } = sc, calm = calmMotion(), k = calm ? 1 : 1 - Math.exp(-dt * 10), u = W / 390; s.t += (s.want - s.t) * k; const t = s.t, now = time(t); if (!calm) s.ph += dt; s.shown += ((t > 0.355 ? BEST : s.v) - s.shown) * (calm ? 1 : 1 - Math.exp(-dt * 18));
    const first = 1 - smooth(0.35, 0.375, t), pumps = placeP(W, H, [600, 610], 0.62), room = roomP(W, H), walk = placeP(W, H, [470, 620], 0.84, 0.74), view = path([[0.56, pumps], [0.605, room], [0.655, room], [0.7, walk], [0.8, walk], [0.84, pumps]], t), w = smooth(Math.log(room.z), Math.log(pumps.z * 0.92), Math.log(view.z)), into = smooth(Math.log(pumps.z * 1.06), Math.log(walk.z), Math.log(view.z));
    /* the drawing begins below the words, however long they are */
    { const e = words.current!.querySelector<HTMLElement>('[data-on]'); if (e) { const want = Math.max(250, e.offsetTop + words.current!.offsetTop + e.offsetHeight + 72); s.head += (want - s.head) * (calm ? 1 : 1 - Math.exp(-dt * 9)); } } const head = s.head;
    if (first > 0.01) {
      /* the golden row alone, large: two hours from top to bottom, the limit from left to right */
      const top = head + 24, foot = H - 226, min = (foot - top) / 111, x0 = 52 * u, wide = 268 * u, f: Fall = { s: HOT, y: foot, min, x: x0, gap: 20 * u, lim: wide }, X = (b: number) => x0 + ((b - 0.083) / 0.817) * wide; s.back = (x) => ((x - x0) / wide) * 0.817 + 0.083; rain(sc, { ...f, lim: 60 * u, a: 0.16 * first }); rain(sc, { ...f, a: 0, gold: first, px: 3.8 });
      const x = X(s.shown), q = l.current.clear(); for (let y = top - 14; y < foot + 14; y += 20) q.move(x, y, 2).line(x, Math.min(y + 12, foot + 14)); h.free(q, { color: WARN, alpha: first, over: true }); const c = crossOf(round(s.shown)), cy = rainY(c, f), sy = rainY(6102, f); q.clear(); for (let a = 0; a < W; a += 8) q.move(a, sy, 1).line(a + 4, sy); h.free(q, { alpha: 0.7 * first }); q.clear(); alarm(q, X(round(s.shown)), cy, 1, 1.25); h.free(q, { color: WARN, alpha: first, over: true });
      const g = grab.current!; g.style.transform = `translate(${x.toFixed(1)}px,${(foot + 36).toFixed(1)}px)`; tag(when.current!, first, X(round(s.shown)) + (s.shown > 0.6 ? -20 : 20), cy, s.shown > 0.6); const w2 = clock(Math.round(c / 60) * 60); if (when.current!.textContent !== w2) when.current!.textContent = w2; tag(stop.current!, first, 14, sy + 16);
    } else { tag(when.current!, 0, 0, 0); tag(stop.current!, 0, 0, 0); } grab.current!.style.opacity = first.toFixed(2); grab.current!.style.pointerEvents = first > 0.5 ? 'auto' : 'none';
    const calmSky = smooth(0.84, 0.86, t), sky = (1 - first) * w * (1 - into), MOON = Math.min(H * 0.56, head + 220), f: Fall = { s: now, y: calmSky ? mix(MOON, Math.min(MOON, head + 14 + (now / 60) * 1.9), calmSky) : Math.min(MOON, head + 14 + (now / 60) * 6), min: mix(6, 1.9, calmSky), x: 40 * u, gap: 24 * u, lim: 60 * u, second: true };
    if (sky > 0.02) { rain(sc, { ...f, a: 0.62 * sky, gold: sky }); if (sky < 1) h.clear(0, 0, W, H, 1 - sky); }
    if (first < 1) { sc.plant(view, { a: 1 - first, t: s.ph }); sc.water(view, [now < SWAP ? 'supply' : 'supplyB', 'jacket', 'jacket_out', 'condenser', 'cooler', 'back'], s.ph, 1, (1 - first) * w, 3); if (sky > 0.9) { h.clear(0, f.y + 2, W, f.y + 26); h.erase([[0, f.y + 26], [W, f.y + 26], [W, f.y + 76], [0, f.y + 76]], undefined, [1, 1, 0, 0]); } }
    const ring = t > 0.375 && now >= CLEAN + 8 && now < SWAP ? 1 : 0, g0 = s.lit.get('PDI-101') ?? 0; s.lit.set('PDI-101', calm ? ring : clamp(g0 + (ring ? dt / 0.16 : -dt / 0.12))); sc.lamps(view, s.lit, 1, mix(1.2, 1.4, into)); if (into > 0.3) sc.walker(view, calm ? 0 : T, smooth(0.35, 0.95, into)); if (w < 1) sc.room(view, { s: now, person: false, second: true });
    if (first < 1) { h.clear(0, 0, W, head - 40, 1 - first); h.erase([[0, head - 40], [W, head - 40], [W, head], [0, head]], undefined, [1, 1, 0, 0]); } const mx = W - 44, ma = sky; if (ma > 0.05) { h.run([[f.x, f.y], [mx - 26, f.y]], 1, { alpha: 0.5 * ma }); sc.moon(mx, f.y, 22, ma); } const txt = clock(now); if (face.current!.textContent !== txt) face.current!.textContent = txt; tag(face.current!, ma, mx - 32, f.y, true);
  });
  const pull = (e: PointerEvent<HTMLDivElement>) => { if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId); else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; set(st.current.back(e.clientX - see.current!.getBoundingClientRect().left), true); }, drop = () => { st.current.v = round(st.current.v); }, key = (e: KeyboardEvent) => { const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key]; if (d) { e.preventDefault(); set(v + d); } }, [a, b] = tells(v), live = step === 0;
  return (
    <section ref={sec} id="limit" data-part="The limit" className="ls-limit">
      <div ref={see} className="ls-stage" data-g="">
        <canvas ref={cv} role="img" aria-label="The golden line of the strainer runs down through the night and leaves its row. A dashed line marks its alarm. Pulled to the left, it rings earlier. Then the same night runs again." />
        <div ref={words} className="ls-words">{SAY.map(([x, y], i) => <div key={i} data-on={i === step ? '' : undefined} aria-hidden={i !== step}><h2 className="k-h c-h">{x}</h2><p>{y}</p></div>)}</div>
        <p ref={when} className="ls-tag k-num" aria-hidden="true" /><p ref={stop} className="ls-tag" aria-hidden="true">the pumps stop</p><p ref={face} className="ls-tag k-num ls-face" aria-hidden="true" />
        <div ref={grab} className="ls-grab" role="slider" aria-orientation="horizontal" tabIndex={live ? 0 : -1} aria-label="Alarm limit of the strainer" aria-valuemin={LOW} aria-valuemax={HIGH} aria-valuenow={v} aria-valuetext={`${v.toFixed(2)} bar. ${a} ${b}`} data-drag-me="" onPointerDown={pull} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} onKeyDown={key}><i /></div>
        <div className="ls-set" data-on={live ? '' : undefined}><p aria-live="polite"><b>{v.toFixed(2)} bar. {a}</b> {b}</p><button type="button" className="k-btn" data-size="s" onClick={() => { set(BEST); if (calmMotion()) goTo(sec.current!, RUN[1]); else setAgain(true); }}>Same night again, with 0.35</button></div>
      </div>
    </section>
  );
}

