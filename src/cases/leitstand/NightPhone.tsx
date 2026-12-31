import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { alarm, clamp, mix, smooth, WARN, type P } from './pen';
import { CLEAN, clock, coveredAt, devAt, FIRST, flowAt, GOLDEN, HOT, plain, press, said, SALT } from './data';
import { rain, RAIN, rainY, type Fall } from './rain';
import { at, basketOf, path, plantAround, plantIn, type View } from './scene';
import { goTo, Lamps, tag, useRun, useScene, Words } from './use';
import { WORDS } from './Night';

/* The night on the phone: time runs down. Rain of twelve readings above, a
   piece of the plant below, and in between the moon. */
const STEP = [0, 0.095, 0.235, 0.335, 0.455, 0.56, 0.665, 0.855, 0.925], TIME: [number, number][] = [[0, 0], [0.1, 0], [0.24, 1440], [0.33, 1980], [0.45, 3900], [0.475, CLEAN + 2], [0.55, CLEAN + 2], [0.655, FIRST], [0.7, 6096], [0.78, 6164], [0.82, HOT], [1, HOT]];
const time = (t: number) => { let i = 0; while (i < TIME.length - 2 && t > TIME[i + 1]![0]) i++; const [a, s] = TIME[i]!, [b, e] = TIME[i + 1]!; return mix(s, e, clamp((t - a) / (b - a))); };
const TAGS: { p: P; x: number; right?: boolean; t: string; q: string; in: [number, number] }[] = [
  { p: [432, 580], x: 34, t: 'strainer', q: 'a sieve. The golden line is its reading', in: [0.103, 0.135] }, { p: [896, 640], x: 96, t: 'pump', q: 'pushes the water round, a second one waits', in: [0.135, 0.168] }, { p: [1690, 400], x: 24, t: 'reactor', q: 'the pot that heats itself', in: [0.19, 0.24] },
];
export const roomP = (W: number, H: number, y = 0): View => { const z = Math.max(0.62 * (W / 390), (H - 250) / 960); return plantIn({ z, x: W / 2 - 615 * z, y: y || H - 900 * z - 16 }); };
export const placeP = (W: number, H: number, p: P, z: number, y = 0.79): View => { const Z = z * (W / 390); return { z: Z, x: W / 2 - p[0] * Z, y: H * y - p[1] * Z }; };

export function NightPhone() {
  const cv = useRef<HTMLCanvasElement>(null), scene = useScene(cv), [see, on] = useVisible<HTMLDivElement>(0.02), knob = useRef<HTMLDivElement>(null), face = useRef<HTMLSpanElement>(null), tags = useRef<HTMLOListElement>(null), salt = useRef<HTMLParagraphElement>(null), who = useRef<HTMLParagraphElement>(null), word = useRef<HTMLParagraphElement>(null), dial = useRef<HTMLDivElement>(null), [step, setStep] = useState(0), [free, setFree] = useState(false), [auto, setAuto] = useState(false), [pulled, setPulled] = useState(false), lamps = useRef(new Lamps()), l = useRef(new Loose());
  const st = useRef({ t: 0, want: 0, ph: 0, s: 0, hold: null as number | null, back: 0, from: 0, y0: 0, s0: 0 });
  const sec = useSticky<HTMLElement>((t) => { st.current.want = t; let k = 0; STEP.forEach((v, i) => { if (t >= v) k = i; }); setStep(k); setFree((t > 0.095 && t < 0.345) || (t > 0.585 && t < 0.822)); });
  useLoop(on, (T, dt) => {
    const o = scene(), s = st.current; if (!o) return; const { sc, W, H } = o, { h, n } = sc, calm = calmMotion(), k = calm ? 1 : 1 - Math.exp(-dt * 10), u = W / 390; s.t += (s.want - s.t) * k; const t = s.t;
    if (s.hold !== null) { s.s = s.hold; s.back = 1; s.from = s.hold; } else { s.back = calm ? 0 : Math.max(0, s.back - dt / 0.55); s.s = mix(time(t), s.from, s.back * s.back * (3 - 2 * s.back)); } const now = s.s, look = smooth(0.835, 0.86, t);
    /* the plant is shown in pieces: the pumps, the pot, the inside of the sieve */
    const room = roomP(W, H), pumps = placeP(W, H, [600, 610], 0.62), pot = placeP(W, H, [1690, 480], 0.7), b0 = 0.47 * u, deep0 = plantAround({ z: b0, x: -226 * b0, y: (250 + H - 90) / 2 - 432 * b0 }), v = path([[0.012, room], [0.095, pumps], [0.17, pumps], [0.195, pot], [0.24, pot], [0.275, pumps], [0.335, pumps], [0.43, deep0], [0.55, deep0], [0.605, pumps], [0.7, pumps], [0.745, placeP(W, H, [1060, 590], 0.5)], [0.785, pot], [0.82, pot], [0.852, deep0], [0.905, deep0], [0.948, room]], t);
    const w = smooth(Math.log(room.z), Math.log(pumps.z * 0.92), Math.log(v.z)), deep = smooth(Math.log(pot.z * 1.12), Math.log(deep0.z * 0.86), Math.log(v.z)), flow = flowAt(now); if (!calm) s.ph += dt * flow; const lit = lamps.current.step(n, now, T, dt, (x) => x !== 'LI-302'), bright = smooth(0.245, 0.26, t) * (1 - smooth(0.33, 0.36, t));
    const head = 232, MOON = Math.min(H * 0.56, head + 236), wide = mix(6, 25, smooth(0.657, 0.7, t)), f: Fall = { s: now, y: Math.min(MOON, head + 18 + (now / 60) * 6), min: 6, wide, x: 40 * u, gap: 24 * u, lim: 60 * u }, sky = w * (1 - deep);
    rain(sc, { ...f, a: 0.62 * sky, row: (i) => (bright ? (i === 4 ? mix(1, 1.6, bright) : mix(1, 0.4, bright)) : 1), gold: sky * (1 - 0.5 * bright) }); if (sky > 0.02 && sky < 1) h.clear(0, 0, W, H, 1 - sky);
    sc.plant(v, { a: mix(0.8, 1, w) * (1 - smooth(0.5, 0.96, deep)), open: smooth(0.2, 0.74, deep), t: s.ph, shake: now > 6078 && now < 6102 && !calm ? Math.sin(T * 70) * 1.5 : 0 }); if (w > 0.9 && deep < 0.1) { h.clear(0, f.y + 2, W, f.y + 26); h.erase([[0, f.y + 26], [W, f.y + 26], [W, f.y + 76], [0, f.y + 76]], undefined, [1, 1, 0, 0]); rain(sc, { ...f, a: 0, gold: sky * (1 - 0.5 * bright) }); }
    sc.water(v, ['supply', 'jacket', 'jacket_out', 'condenser', 'cooler', 'back'], s.ph, flow, smooth(0.1, 0.13, t) * w * (1 - deep), 3); sc.lamps(v, lit, 1 - deep, mix(0.8, 1.15, w));
    if (deep > 0.05) sc.basket(v, { covered: coveredAt(n, now), bar: 0.083 + Math.max(-0.1, devAt(n, GOLDEN, look > 0.01 && t < 0.91 ? mix(6128, 6140, smooth(0.862, 0.884, t)) : now)) * 0.817, flow: t > 0.8 ? 0 : flow, ph: s.ph, u: smooth(0.3, 0.92, deep) });
    if (t > 0.835 && t < 0.92) { const c = at(basketOf(v), [930, 385]), a = smooth(0.84, 0.855, t) * (1 - smooth(0.876, 0.884, t)); if (a > 0.01) { l.current.clear(); alarm(l.current, c[0], c[1], 1, 1.3); h.free(l.current, { color: WARN, alpha: a, over: true }); } }
    if (w < 1) sc.room(v, { s: now, near: t < 0.5 ? smooth(0.02, 0.09, t) : 1 - smooth(0.915, 0.945, t) });
    h.clear(0, 0, W, head - 30); h.erase([[0, head - 30], [W, head - 30], [W, head + 6], [0, head + 6]], undefined, [1, 1, 0, 0]);
    /* the moon */
    const mx = W - 44, my = f.y, ma = Math.min(smooth(0.085, 0.1, t), 1 - smooth(0.905, 0.925, t)) * (1 - deep); if (ma > 0.02) { h.run([[f.x, my], [mx - 26, my]], 1, { alpha: 0.5 * ma }); sc.moon(mx, my, 22, ma, s.hold !== null ? 1 : 0); }
    const kn = knob.current!, bells = n.event.filter((a) => a[0] <= now).length; kn.style.transform = `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px)`; kn.style.opacity = Math.min(ma, 1 - smooth(0.82, 0.828, t)).toFixed(2); kn.dataset.bells = bells && (t > 0.6 || s.hold !== null) ? '' : 'no'; const txt = clock(now), fc = face.current!; if (fc.textContent !== txt) fc.textContent = txt; const nb = fc.nextElementSibling as HTMLElement; if (nb.firstChild!.textContent !== String(bells)) { nb.firstChild!.textContent = String(bells); nb.lastChild!.textContent = bells === 1 ? ' alarm' : ' alarms'; }
    const tell = `${txt}, ${n.name[GOLDEN]!.toLowerCase()} ${said(n, GOLDEN, now)}, ${bells ? `${bells} alarms` : 'no alarm about it'}`; if (kn.dataset.v !== tell) { kn.dataset.v = tell; kn.setAttribute('aria-valuenow', String(Math.round(now / 60))); kn.setAttribute('aria-valuetext', tell); }
    const q = l.current.clear(); tags.current!.childNodes.forEach((e, i) => { const g = TAGS[i]!, a = s.hold !== null ? 0 : Math.min(smooth(g.in[0], g.in[0] + 0.007, t), 1 - smooth(g.in[1] - 0.007, g.in[1], t)), p = at(v, g.p), y = Math.min(p[1] - 60, f.y + 74); tag(e as HTMLElement, a, g.x, y); if (a > 0.02) q.move(p[0], p[1], 1).line(clamp(p[0], g.x + 10, g.x + 150), y + 24).dot(p[0], p[1], 5); }); if (q.n) h.free(q, { alpha: 0.8 });
    { const e = who.current!, a = smooth(0.592, 0.606, t) * (1 - smooth(0.66, 0.668, t)) * sky, v2 = `${said(n, GOLDEN, now)}, alarm at 0.90`; tag(e, a, f.x + press(devAt(n, GOLDEN, now)) * f.lim + 12, f.y - 96); if (e.lastChild!.textContent !== v2) e.lastChild!.textContent = v2; }
    { const e = word.current!, g = lamps.current.word, a = smooth(0.668, 0.674, t) * (1 - smooth(0.815, 0.822, t)) * (s.hold === null ? 1 : 0), p = g && lit.has(g) ? at(v, n.lamps[g]!) : null; if (!p || a < 0.01 || p[0] < 0 || p[0] > W || p[1] < f.y + 50) e.style.opacity = '0'; else { let v2 = ''; for (const x of n.alarms) if (x[1] === g && x[0] <= now) v2 = plain(x); if (e.textContent !== v2) e.textContent = v2; const r = p[0] > W * 0.5; tag(e, a, p[0] + (r ? -20 : 20), p[1], r); } }
    { const y = rainY(561, f), a = bright * (s.hold !== null ? 0 : 1); tag(salt.current!, a, 4.9 * 24 * u + 88 * u, y); if (a > 0.02) { q.clear(); alarm(q, f.x + 4 * f.gap + devAt(n, SALT, 561) * 0.55 * f.lim, y, 1, 0.95); h.free(q, { color: WARN, alpha: a, over: true }); } }
    { const e = dial.current!, b = basketOf(v), a = smooth(0.8, 1, deep), [x, y] = at(b, [938, 420]); e.style.opacity = a.toFixed(2); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`; const bar = `${said(n, GOLDEN, look > 0.01 && t < 0.91 ? mix(6120, 6150, look) : now)}`; if (e.firstChild!.textContent !== bar) e.firstChild!.textContent = bar; const c = look > 0 && t < 0.91 ? '03:42' : txt; if (e.children[1]!.textContent !== c) e.children[1]!.textContent = c; }
  });
  useRun(sec, auto, () => setAuto(false), 0.1, 0.655, 20);
  const pull = (e: PointerEvent<HTMLDivElement>) => { const s = st.current; if (e.type === 'pointerdown') { e.currentTarget.setPointerCapture(e.pointerId); s.y0 = e.clientY; s.s0 = s.s; setAuto(false); setPulled(true); } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; s.hold = clamp(s.s0 + ((e.clientY - s.y0) / 3.2) * 60, 0, 7200); };
  const letGo = () => { st.current.hold = null; }, key = (e: KeyboardEvent) => { const s = st.current, d = { ArrowDown: 60, ArrowRight: 60, ArrowUp: -60, ArrowLeft: -60, PageDown: 600, PageUp: -600 }[e.key]; if (!d) return; e.preventDefault(); s.hold = clamp((s.hold ?? s.s) + d, 0, 7200); };
  const runs = step < 6;
  return (
    <section ref={sec} id="night" data-part="The night" className="ls-night">
      <div ref={see} className="ls-stage" data-g="">
        <canvas ref={cv} role="img" aria-label="A night in a chemical plant, drawn as an engraving. Twelve readings hang above it like rain, time runs down. One golden line slowly leaves its row while a sieve in the cooling water fills with slime. Then the lines break and alarms light up." />
        <Words step={step} all={WORDS} />
        <ol ref={tags} className="ls-tags" aria-hidden="true">{TAGS.map((q) => <li key={q.t}><b>{q.t}</b><span>{q.q}</span></li>)}</ol><p ref={salt} className="ls-tag" aria-hidden="true"><b>02:09</b> 51 seconds</p><p ref={who} className="ls-tag ls-two" aria-hidden="true"><b>the sieve</b><span /></p><p ref={word} className="ls-tag ls-word" aria-hidden="true" />
        <div ref={dial} className="ls-dial-p k-num" aria-hidden="true"><b>0.08 bar</b><span>02:00</span></div>
        <div ref={knob} className="ls-moon" role="slider" aria-orientation="vertical" tabIndex={free ? 0 : -1} aria-label="Moon, the time of the night" aria-valuemin={0} aria-valuemax={120} aria-valuenow={0} data-free={free ? '' : undefined} data-left="" data-drag-me="" onPointerDown={pull} onPointerMove={pull} onPointerUp={letGo} onPointerCancel={letGo} onKeyDown={key} onBlur={letGo}><p><span ref={face} className="k-num">02:00</span><em className="k-num"><span>0</span>{' alarms'}</em>{!pulled && <small>Pull the moon</small>}</p></div>
        <p className="ls-foot" data-on={step > 5 ? '' : undefined}><span>{step === 6 ? 'The last ten minutes are drawn longer.' : 'A simulated plant, not a real accident.'}</span></p>
        <div className="ls-run" data-on={runs ? '' : undefined}><button type="button" className="k-btn" data-size="s" data-quiet="" tabIndex={runs ? 0 : -1} onClick={() => { if (calmMotion()) goTo(sec.current!, 0.6); else setAuto((x) => !x); }}>{auto ? 'Stop' : 'Let the night run'}</button><small>{auto ? '300 times faster' : '98 minutes in 20 seconds'}</small></div>
      </div>
    </section>
  );
}
export { RAIN };
