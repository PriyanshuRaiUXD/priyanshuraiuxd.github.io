import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { usePhone } from '../../phone/when';
import { alarm, clamp, GOLD, INK, mix, smooth, WARN, type P } from './pen';
import { CLEAN, clock, coveredAt, devAt, FIRST, flowAt, GI, GOLDEN, HOT, plain, ROWS, said, SALT, strong } from './data';
import { air, at, basketOf, fit, onScreen, path, plantIn, roomOf, type Air, type Fit, type View } from './scene';
import { goTo, Lamps, tag, useRun, useScene, Words } from './use';
import { NightPhone } from './NightPhone';

/* THE NIGHT. One drawing from the room through the window, into the sieve and
   out again. The scroll is the clock. Whoever takes the moon has the clock in
   their own hand, as long as they hold it. */
const STEP = [0, 0.095, 0.235, 0.335, 0.455, 0.56, 0.665, 0.855, 0.925];
/** share of the scroll, second of the night. The flood gets more room than the quiet */
const TIME: [number, number][] = [[0, 0], [0.1, 0], [0.24, 1440], [0.33, 1980], [0.45, 3900], [0.475, CLEAN + 2], [0.55, CLEAN + 2], [0.655, FIRST], [0.7, 6096], [0.78, 6164], [0.82, HOT], [1, HOT]];
export const timeAt = (keys: [number, number][], t: number) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1]![0]) i++; const [a, s] = keys[i]!, [b, e] = keys[i + 1]!; return mix(s, e, clamp((t - a) / (b - a))); };
const RUN = 20, FROM = 0.1, TILL = 0.655;
interface Tag { p: P; x: number; right?: boolean; t: string; q: string; in: [number, number] }
/** names in the plant: where the line points, where the word stands (px of 1440), when */
const TAGS: Tag[] = [
  { p: [1690, 440], x: 866, right: true, t: 'reactor', q: 'the pot that heats itself', in: [0.105, 0.137] }, { p: [206, 330], x: 300, t: 'cooling tower', q: 'cools the water down again', in: [0.137, 0.17] },
  { p: [432, 586], x: 330, t: 'strainer', q: 'a sieve in the pipe. The golden line is its reading', in: [0.17, 0.203] }, { p: [896, 640], x: 590, t: 'pump', q: 'pushes the water round, a second one waits', in: [0.203, 0.24] },
];
/** names in the sieve, in the units of its plate */
const INNER: Tag[] = [
  { p: [322, 452], x: 172, right: true, t: 'strainer basket', q: 'holds leaves and slime back', in: [0.415, 0.55] }, { p: [346, 610], x: 172, right: true, t: 'fouling', q: 'slime from the cooling tower', in: [0.425, 0.55] }, { p: [938, 326], x: 1000, t: 'differential pressure', q: 'what the sieve costs the water', in: [0.435, 0.55] },
];
const INNER_Y = [500, 610, 380];
/** short names for the rows that get strong while nobody is told */
const NAME: Record<string, string> = { 'PI-102': 'pressure before the pumps', 'PI-104': 'pressure in the main pipe', 'FI-105': 'cooling water' };
const MARKS = ['0', '0.2', '0.4', '0.6', '0.8', '1.0'];

export function Night() { return usePhone() ? <NightPhone /> : <Wide />; }
function Wide() {
  const cv = useRef<HTMLCanvasElement>(null), scene = useScene(cv), [see, on] = useVisible<HTMLDivElement>(0.02), knob = useRef<HTMLDivElement>(null), face = useRef<HTMLSpanElement>(null), tags = useRef<HTMLOListElement>(null), tip = useRef<HTMLParagraphElement>(null), salt = useRef<HTMLParagraphElement>(null), ends = useRef<HTMLDivElement>(null), word = useRef<HTMLParagraphElement>(null), dial = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0), [free, setFree] = useState(false), [auto, setAuto] = useState(false), [pulled, setPulled] = useState(false), lamps = useRef(new Lamps()), more = useRef(new Loose());
  const st = useRef({ t: 0, want: 0, ph: 0, s: 0, hold: null as number | null, back: 0, from: 0, hot: 0, hover: false, over: null as P | null, f: null as Fit | null, place: null as null | { x: (s: number) => number; s: (x: number) => number; y: (i: number, d?: number) => number }, list: null as null | { x: number; y: number; w: number; h: number }, wide: 0, now: 0 });
  const sec = useSticky<HTMLElement>((t) => { const s = st.current; s.want = t; let k = 0; STEP.forEach((v, i) => { if (t >= v) k = i; }); setStep(t > 0.975 ? 9 : k); setFree(t > 0.095 && t < 0.345 || t > 0.575 && t < 0.822); });

  useLoop(on, (T, dt) => {
    const o = scene(), s = st.current; if (!o) return; const { sc, W, H, fresh } = o, { h, n } = sc, calm = calmMotion(); if (fresh || !s.f) { s.f = fit(W, H); s.list = null; }
    const k = calm ? 1 : 1 - Math.exp(-dt * 9), f = s.f, S = f.S; s.t += (s.want - s.t) * k; if (Math.abs(s.want - s.t) < 1e-4) s.t = s.want; const t = s.t; s.now = T;

    { const cut = sec.current!.getBoundingClientRect().bottom <= H + 0.6 ? 'out' : ''; if (see.current!.dataset.cut !== cut) see.current!.dataset.cut = cut; }
    /* the clock: the scroll, or the hand */
    const own = timeAt(TIME, t); if (s.hold !== null) { s.s = s.hold; s.back = 1; s.from = s.hold; } else { s.back = calm ? 0 : Math.max(0, s.back - dt / 0.55); s.s = mix(own, s.from, s.back * s.back * (3 - 2 * s.back)); } const now = s.s, look = smooth(0.835, 0.86, t);
    /* the camera */
    const zr = Math.max(W / 1440, H / 900), room = plantIn({ z: zr, x: (W - 1440 * zr) / 2, y: Math.max(196, H * 0.285) }), v = path([[0.012, room], [0.095, f.whole], [0.335, f.whole], [0.435, f.deep], [0.55, f.deep], [0.605, f.whole], [0.82, f.whole], [0.852, f.deep], [0.905, f.deep], [0.948, room]], t);
    const w = smooth(Math.log(room.z), Math.log(f.whole.z), Math.log(v.z)), deep = smooth(Math.log(f.whole.z * 1.15), Math.log(f.deep.z * 0.86), Math.log(v.z)), open = smooth(0.2, 0.74, deep), wide = smooth(0.657, 0.7, t) * (1 - smooth(0.856, 0.87, t)), ka: Air = air(f, w), fly = smooth(0.957, 0.996, t);
    const flow = flowAt(now), water = smooth(0.1, 0.13, t) * w * (1 - deep), old = lamps.current.step(n, now, T, dt, (x) => x !== 'LI-302'), place = (s.place = sc.place(v, ka, wide)); if (!calm) s.ph += dt * mix(0, 1, flow); s.wide = wide;
    const bright = smooth(0.24, 0.255, t) * (1 - smooth(0.33, 0.36, t)), hov = s.over && t < 0.83 && !deep ? row(s.over, place, now, n) : -1;

    /* sky, then the plant in front of it, then what lights up */
    if (fly < 1) {
      const a = (1 - deep * 0.9) * (1 - fly); sc.rows(v, ka, { s: now, a: mix(0.5, 0.62, w) * a, wide, row: (i) => (i === hov ? 1.6 : bright ? (i === 1 ? mix(1, 1.6, bright) : mix(1, 0.42, bright)) : 1), px: (i) => (i === hov ? 2 : i === 1 ? mix(1, 2, bright) : 1) });
      sc.mask(v); sc.plant(v, { a: mix(0.75, 1, w) * (1 - smooth(0.5, 0.96, deep)) * (1 - fly), open, t: s.ph, shake: now > 6078 && now < 6102 && !calm ? Math.sin(T * 70) * 1.5 * S : 0, wide: v.x * w });
      sc.water(v, ['supply', 'jacket', 'jacket_out', 'condenser', 'cooler', 'back'], s.ph, flow, water * (1 - 0.6 * bright), 3 * S);
      sc.lamps(v, old, mix(1, 1, w) * (1 - deep) * (1 - fly), mix(0.7, 1, w) * Math.max(0.86, S));
      sc.rows(v, ka, { s: now, wide, ink: 0, gold: (1 - smooth(0.25, 0.6, deep)) * (1 - fly) * (bright ? mix(1, 0.5, bright) : 1), goldPx: 3.4 });
    }
    if (deep > 0.05) sc.basket(v, { covered: coveredAt(n, now), bar: 0.083 + Math.max(-0.1, devAt(n, GOLDEN, look > 0.01 && t < 0.91 ? mix(6128, 6140, smooth(0.862, 0.884, t)) : now)) * 0.817, flow: t > 0.8 ? 0 : flow, ph: s.ph, u: smooth(0.3, 0.92, deep), a: 1 });
    /* the lamp at the gauge goes out */
    if (t > 0.835 && t < 0.92) { const g = basketOf(v), c = at(g, [1010, 330]), a = smooth(0.84, 0.855, t) * (1 - smooth(0.876, 0.884, t)); if (a > 0.01) { const l = more.current.clear(); alarm(l, c[0], c[1], 1, 1.25 * S); h.free(l, { color: WARN, alpha: a, over: true }); } }
    if (w < 1) sc.room(v, { s: now, a: 1 - fly, near: t < 0.5 ? smooth(0.02, 0.09, t) : 1 - smooth(0.915, 0.945, t), });
    /* one of the four screens becomes the list */
    if (t > 0.957) toList(v, now, fly);
    /* the drawing ends below the words */
    const top = H < 500 ? 118 : Math.max(172, H * 0.235); if (w < 1 && !fly) { h.erase([[0, 0], [W, 0], [W, top - 26], [0, top - 26]]); h.erase([[0, top - 26], [W, top - 26], [W, top + 14], [0, top + 14]], undefined, [1, 1, 0, 0]); } else if (deep > 0.02) { const q = H < 500 ? 100 : 150; h.erase([[0, 0], [W, 0], [W, q], [0, q]]); h.erase([[0, q], [W, q], [W, q + 40 * S], [0, q + 40 * S]], undefined, [1, 1, 0, 0]); }

    /* the moon stands at the end of the rows. In the sieve it waits beside the gauge */
    const mx = mix(deep > 0.001 || w === 1 ? sc.place(f.whole, air(f, 1), wide).x(now) : place.x(now), W - 190 * S, deep), my = mix(f.top - 32 * S - 4, f.top + 8, deep), ma = Math.min(smooth(0.08, 0.1, t), 1 - smooth(0.905, 0.925, t)), mt = Math.min(ma, 1 - smooth(0.82, 0.828, t) * (1 - smooth(0.852, 0.862, t)), 1 - smooth(0.898, 0.907, t)); s.hot += ((s.hover || s.hold !== null ? 1 : 0) - s.hot) * (calm ? 1 : 1 - Math.exp(-dt * 16));
    if (ma > 0.02) sc.moon(mx, my, 24 * Math.max(0.85, S), ma, s.hot * (1 - deep));
    const kn = knob.current!, left = deep < 0.5 && mx > W - 190, sh = look > 0 && t < 0.91 ? Math.round(mix(now, 6138, look)) : now, bells = n.event.filter((a) => a[0] <= now).length; kn.style.transform = `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px)`; kn.style.opacity = mt.toFixed(2); kn.dataset.left = left ? '' : 'no'; kn.dataset.bells = bells && (t > 0.6 || s.hold !== null) && !look ? '' : 'no';
    const fc = face.current!, txt = clock(sh); if (fc.textContent !== txt) fc.textContent = txt; const nb = fc.nextElementSibling as HTMLElement, bt = String(bells); if (nb.firstChild!.textContent !== bt) { nb.firstChild!.textContent = bt; nb.lastChild!.textContent = bells === 1 ? ' alarm' : ' alarms'; }
    const min = Math.round(now / 60), tell = `${clock(now)}, ${n.name[GOLDEN]!.toLowerCase()} ${said(n, GOLDEN, now)}, ${bells ? `${bells} ${bells === 1 ? 'alarm' : 'alarms'}` : 'no alarm about it'}`; if (kn.dataset.v !== tell) { kn.dataset.v = tell; kn.setAttribute('aria-valuenow', String(min)); kn.setAttribute('aria-valuetext', tell); }

    /* words in the drawing */
    const shown = (q: Tag, sp: number) => Math.min(smooth(q.in[0], q.in[0] + sp, t), 1 - smooth(q.in[1] - sp, q.in[1], t)), l = more.current.clear(), b = basketOf(v), wy = mix(f.low, at(f.whole, [0, 300])[1], 0.42);
    tags.current!.childNodes.forEach((e, i) => { const inner = i >= TAGS.length, q = inner ? INNER[i - TAGS.length]! : TAGS[i]!, a = s.hold !== null && !inner ? 0 : shown(q, 0.007), p = at(inner ? b : v, q.p), y = inner ? b.y + INNER_Y[i - TAGS.length]! * b.z : wy, x = inner ? b.x + q.x * b.z : W - 1440 * S + q.x * S; tag(e as HTMLElement, a, x, y, q.right); if (a > 0.02) l.move(p[0], p[1], 1).line(x + (q.right ? 8 : -8), y).dot(p[0], p[1], 4.6); }); if (l.n) h.free(l, { alpha: 0.72 });
    { const e = salt.current!, a = bright * (s.hold !== null ? 0 : 1), x = place.x(561), y = place.y(1, devAt(n, SALT, 561)); tag(e, a, Math.max(20, x - 20), f.top - 66); if (a > 0.02) { const q = more.current.clear(); alarm(q, x, y, 1, 0.9); h.free(q, { color: WARN, alpha: a, over: true }); } }
    /* a row that has left its place says who it is, at its end */
    { const quiet = smooth(0.592, 0.606, t) * (1 - smooth(0.66, 0.668, t)), used: number[] = []; (ends.current!.childNodes as NodeListOf<HTMLElement>).forEach((e) => { const g = e.dataset.g2!, i = n.order.indexOf(g), a = quiet * (g === GOLDEN ? 1 : H < 500 ? 0 : smooth(0.5, 1, strong(n, g, now))); let y2 = place.y(i, devAt(n, g, now)); if (a > 0.01) { for (let k = 0; k < 16 && used.some((v) => Math.abs(v - y2) < 23); k++) y2 += 6; used.push(y2); const v2 = said(n, g, now).replace('-', '−') + (g === GOLDEN && H >= 500 ? ', alarm at 0.90' : ''), c = e.lastChild!; if (c.textContent !== v2) c.textContent = v2; } tag(e, a, place.x(now) + 16, y2); }); }
    /* the newest lamp has a word */
    { const e = word.current!, g = lamps.current.word, a = smooth(0.668, 0.674, t) * (1 - smooth(0.815, 0.822, t)) * (s.hold === null ? 1 : 0), p = g && old.has(g) ? n.lamps[g] : null; if (!p || a < 0.01) e.style.opacity = '0'; else { let v2 = ''; for (const q of n.alarms) if (q[1] === g && q[0] <= now) v2 = plain(q); if (e.textContent !== v2) e.textContent = v2; const [x, y] = at(v, p), r = x > W - 390; tag(e, a, x + (r ? -20 : 20), y, r); } }
    { const e = tip.current!, q = s.over; if (hov < 0 || !q) e.style.opacity = '0'; else { const g = n.order[hov]!, x = clamp(q[0], 20, W - 330), v2 = `${n.name[g]}, ${said(n, g, now)}`; if (e.textContent !== v2) e.textContent = v2; tag(e, 1, x + 14, q[1] - 22); } }
    { const e = dial.current!, a = smooth(0.8, 1, deep); e.style.opacity = a.toFixed(2); if (a > 0.01) e.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) scale(${b.z.toFixed(4)})`; e.dataset.hush = t > 0.8 ? '' : 'no'; }

    function toList(p: View, sec2: number, u: number) {
      { const L = document.getElementById('list'), r = L?.querySelector('[data-rows]'), q = r?.querySelector('li')?.getBoundingClientRect(); if (!L || !r || !q) return; const a = L.getBoundingClientRect(), c = r.getBoundingClientRect(); s.list = { x: c.left - a.left, y: c.top - a.top, w: c.width, h: q.height }; }
      const Z = s.list, r = roomOf(p), Q = n.room.screens[1]!.map((c) => at(r, c)), e = u * u * (3 - 2 * u), all = 11.4 * Z.h, G: P[] = [[Z.x, Z.y], [Z.x + Z.w, Z.y], [Z.x + Z.w, Z.y + all], [Z.x, Z.y + all]], K = Q.map((c, i): P => [mix(c[0], G[i]![0], e), mix(c[1], G[i]![1], e)]); h.erase(K); const a = 1, flat = smooth(0.25, 0.9, u);
      h.run([...K, K[0]!], mix(2, 1, e), { alpha: a * (1 - smooth(0.7, 1, u)) }); const l2 = more.current, share = sec2 / 7200;
      for (let i = 0; i < ROWS; i++) { l2.clear(); const N = 60, end = mix(share, 1, flat), rule = (i + 1) / 11.4; for (let j = 0; j <= N; j++) { const uu = (j / N) * end, d = devAt(n, n.order[i]!, Math.min(sec2, uu * 7200)) * (1 - flat), q0 = onScreen(K, uu, i, d), top2 = mix(K[0]![1], K[1]![1], uu), bot = mix(K[3]![1], K[2]![1], uu), y = mix(q0[1], mix(top2, bot, rule), flat); if (j) l2.line(q0[0], y); else l2.move(q0[0], y, i === GI ? mix(2.2, 1, flat) : mix(0.9, 1, flat)); } const gold = i === GI ? 1 - smooth(0.45, 0.9, u) : 0; h.free(l2, { color: [mix(INK[0], GOLD[0], gold), mix(INK[1], GOLD[1], gold), mix(INK[2], GOLD[2], gold)], alpha: a * (i === GI ? mix(0.3, 1, gold) : mix(0.62, 0.3, flat)) * (i > 10 ? 1 - smooth(0.4, 0.8, u) : 1), over: gold > 0 }); }
    }
  });

  /* ── the hand on the moon ── */
  const pull = (e: PointerEvent<HTMLDivElement>) => { const s = st.current; if (!s.place) return; if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setAuto(false); setPulled(true); } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const b = see.current!.getBoundingClientRect(); s.hold = clamp(s.place.s(e.clientX - b.left), 0, 7200); };
  const letGo = () => { st.current.hold = null; };
  const key = (e: KeyboardEvent) => { const s = st.current, d = { ArrowRight: 60, ArrowUp: 60, ArrowLeft: -60, ArrowDown: -60, PageUp: 600, PageDown: -600 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? 7200 : d ? (s.hold ?? s.s) + d : null; if (to === null) return; e.preventDefault(); setPulled(true); s.hold = clamp(Math.round(to / 60) * 60, 0, 7200); };
  const roam = (e: PointerEvent) => { const b = see.current!.getBoundingClientRect(); st.current.over = [e.clientX - b.left, e.clientY - b.top]; };
  /* 98 minutes in 20 seconds, for whoever wants to feel the wait instead of scrolling it */
  useRun(sec, auto, () => setAuto(false), FROM, TILL, RUN);
  return (
    <section ref={sec} id="night" data-part="The night" className="ls-night">
      <div ref={see} className="ls-stage" data-g="" onPointerMove={roam} onPointerLeave={() => { st.current.over = null; }}>
        <canvas ref={cv} role="img" aria-label="A night in a chemical plant, drawn as an engraving. A person sits in a control room and looks out at the plant. The sky above it is made of 23 lines, each one a reading. One golden line slowly leaves its row while a sieve in the cooling water fills with slime. Then the lines fall and alarms light up everywhere." />
        <Words step={step} all={WORDS} />
        <ol ref={tags} className="ls-tags" aria-hidden="true">{[...TAGS, ...INNER].map((q) => <li key={q.t} data-right={q.right ? '' : undefined}><b>{q.t}</b><span>{q.q}</span></li>)}</ol>
        <p ref={salt} className="ls-tag" aria-hidden="true"><b>02:09</b> Rang for 51 seconds.</p><p ref={tip} className="ls-tag ls-tip" aria-hidden="true" /><p ref={word} className="ls-tag ls-word" aria-hidden="true" />
        <div ref={ends} aria-hidden="true"><p className="ls-tag ls-end" data-g2={GOLDEN}><b>the sieve</b><span /></p>{Object.entries(NAME).map(([g, q]) => <p key={g} className="ls-tag ls-end" data-g2={g}>{q} <span /></p>)}</div>
        <div ref={dial} className="ls-dial" aria-hidden="true">{MARKS.map((x) => <i key={x} data-m={x}>{x}</i>)}<b data-m="0.35">0.35</b><b data-m="0.90">0.90 alarm</b><small>bar</small></div>
        <div ref={knob} className="ls-moon" role="slider" tabIndex={free ? 0 : -1} aria-label="Moon, the time of the night" aria-valuemin={0} aria-valuemax={120} aria-valuenow={0} data-free={free ? '' : undefined} data-drag-me="" onPointerDown={pull} onPointerMove={pull} onPointerUp={letGo} onPointerCancel={letGo} onKeyDown={key} onBlur={letGo} onPointerEnter={() => { st.current.hover = true; }} onPointerLeave={() => { st.current.hover = false; }}><p><span ref={face} className="k-num">02:00</span><em className="k-num"><span>0</span>{' alarms'}</em>{!pulled && <small>Pull the moon</small>}</p></div>
        <p className="ls-foot" data-on={step > 0 && step < 9 ? '' : undefined}><span>A simulated plant. Built from known parts, not from a real accident.{step >= 6 && step < 7 ? ' The last ten minutes are drawn wider.' : ''}</span></p>
        <div className="ls-run" data-on={step < 6 ? '' : undefined}><button type="button" className="k-btn" data-size="s" data-quiet="" tabIndex={step < 6 ? 0 : -1} onClick={() => { if (calmMotion()) goTo(sec.current!, 0.6); else setAuto((x) => !x); }}>{auto ? 'Stop' : 'Let the night run'}</button><small>{auto ? '300 times faster than the clock' : '98 minutes in 20 seconds'}</small></div>
      </div>
    </section>
  );
}
/** the row under the pointer, or -1 */
const row = (q: P, place: { x: (s: number) => number; s: (x: number) => number; y: (i: number, d?: number) => number }, now: number, n: Parameters<typeof devAt>[0]) => { const s = place.s(q[0]); if (s > now + 60) return -1; let best = -1, d = 8; for (let i = 0; i < ROWS; i++) { const y = place.y(i, devAt(n, n.order[i]!, Math.min(s, now))), e = Math.abs(y - q[1]); if (e < d) { d = e; best = i; } } return best; };
export const WORDS: [ReactNode, ReactNode][] = [
  ['Two o’clock. A quiet night.', 'One person watches a chemical plant. Every line in the sky is one of its readings.'],
  ['A pot that heats itself. Water cools it.', 'Everything here hangs on one water pipe.'],
  ['The loud line means nothing.', 'It jumps every night, and its small alarm comes and goes.'],
  ['A sieve slowly fills with slime.', 'The water has to squeeze through what is left. The gauge shows what that costs.'],
  ['03:13. It should be cleaned now.', 'The sieve costs the water 0.35 bar, four times as much as at two. Its alarm is set to 0.90: in my story it once rang too often.'],
  ['So nobody is told.', 'The golden line is the sieve. It has been leaving its row since nine minutes past two.'],
  ['Then forty alarms in ten minutes.', 'Twenty-seven of them within one minute.'],
  ['The alarm about the cause went out.', 'Eight minutes earlier, 03:42. No flow, no pressure drop. The blocked sieve reads zero, as if it were clean.'],
  ['Now you.', 'Forty-two alarms are on the screen.'],
];

