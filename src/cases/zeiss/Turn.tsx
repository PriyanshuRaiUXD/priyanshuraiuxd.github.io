import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { Lockup } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { FIGMA } from '../../data/figma';
import { Scale } from '../../phone/Scale';
import { usePhone } from '../../phone/when';
import { Btn, calm, calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Lines, Loose } from '../../ui/lines';
import { Here } from '../figma/Here';
import { Drum, hertz, linesOf, TONES, warm, type DrumHandle } from './ear';
import { Count, figures, Over, Row, SideWords, told, usePresses, write, type Presses } from './Presses';
import { Own } from './Own';
import { Ears, Screen } from './Six';
import { COUNT, countAt, CUT, FINE, fit, handleAt, HUM, labelAt, LEAD, mix, paintStage, SELF, share, sideAt, sideName, smooth, swingOf, toneAt, UNIT, way, WHEN, type Geo } from './stage';
import { FIRST, onTone, setTone, toneNow, turn, turned, useTone, useToneWhile } from './tone';

/* THE CONTROL, AND WHAT BECAME OF IT. The first window has the
   question, why the answer belongs in the viewer, where that was, and one thing to
   touch. It is what they found in 2024: a control for the sound that is played into the
   ear, and pictures that don't follow it. The golden line comes in as that sound.
   The visitor turns, and closes the gap between the two. For whoever only scrolls
   the page does it, and a quiet golden ring says where. Then the same eardrum lies
   down on its side
   and is the picture in the real screen, the scale around it is the control
   below, and the number of the picture goes with it. Places and drawing: stage.ts.
   What there is to press: Presses.tsx */
const W0 = worldOf('zeiss')!, QUESTION = 'Which of 320 pictures is this?', STOOD = 'The sound changed. The picture didn’t.', TIED = 'So I tied every picture to its sound.', WHY = 'I designed a viewer for ear doctors. They matched 320 pictures and two charts by eye. In it, one control moves both together.', WHO = 'UX internship at ZEISS, 2024', HAD = 'The device already had this control.', EACH = 'One picture for each sound, 320 in all.', MINE = 'What I added is the link: one control moves the picture and the mark on the chart together. It belongs in the viewer, where doctors read the exam.', ENLARGED = 'Movement strongly enlarged.';
/** the counter tries some numbers and doesn't know any */
const GUESS = [217, 64, 305, 118, 291, 33, 176, 252, 89], STEP = 72;
/** after so many sounds, or as soon as somebody lets go after a few */
const TRIED = 24, FEW = 8, SHUT = 0.42;
const hum = (v: number) => 4 + HUM[v - 1]! * 15, tall = (v: number) => 4 + swingOf(v) * 26;
/** the sound the page turns to by itself, and how long the ring stays after the last thing it did (ms) */
const GOES = { wide: 97, phone: 122 }, RING = 1200;
/** on the phone the first sentence leaves while the drum begins to tip, and the next one is there before it lies */
const NEXT = { out: [0.14, 0.22], in: [0.22, 0.3] } as const;
const next = (n: HTMLElement, T: number) => { const a = smooth(NEXT.in[0], NEXT.in[1], T); n.style.opacity = a.toFixed(3); n.style.visibility = a > 0 ? 'visible' : 'hidden'; };
/** keys that only move the page */
const SCROLLS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);
/** middle and size, px on the glass */
type Place = [number, number, number, number];

/** no stage: less motion, or a window that is too low for it (a phone held sideways) */
function useFlat(phone: boolean) {
  const ask = useCallback(() => calmMotion() || (!phone && innerHeight < 500), [phone]), [flat, set] = useState(ask);
  useEffect(() => { const f = () => set(ask()); f(); window.addEventListener('resize', f); window.addEventListener('pr:motion', f); return () => { window.removeEventListener('resize', f); window.removeEventListener('pr:motion', f); }; }, [ask]);
  return flat;
}
export function Turn() { const phone = usePhone(), flat = useFlat(phone); return <Stage key={`${phone}${flat}`} phone={phone} flat={flat} />; }

function Stage({ phone, flat }: { phone: boolean; flat: boolean }) {
  const stage = useRef<HTMLDivElement | null>(null), cv = useRef<HTMLCanvasElement>(null), words = useRef<HTMLDivElement>(null), first = useRef<HTMLDivElement>(null), old = useRef<HTMLDivElement>(null), drum = useRef<DrumHandle>(null), knob = useRef<HTMLDivElement>(null), label = useRef<HTMLParagraphElement>(null), num = useRef<HTMLButtonElement>(null), lying = useRef<HTMLParagraphElement>(null), low = useRef<HTMLDivElement>(null), app = useRef<HTMLDivElement>(null), ring = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), beams = useRef(flat ? 1 : 0);
  const gl = useRef<Lines | null>(null), pens = useRef<{ ink: Loose; gold: Loose; fine: Loose } | null>(null), geo = useRef<Geo | null>(null), hold = useRef<{ x: number; y: number; a: number; t: number; p: number } | null>(null), idle = useRef(0);
  const st = useRef({ T: -1, want: 0, ready: false, born: 0, sets: false, drum: false, tied: false, shut: 0, since: 0, named: 0, spin: 0, ph: 0, amp: 0, kick: 0, drawn: 0, nudge: 0, guess: 0, way: 0, last: toneNow(), key: '', step: flat ? 2 : 0, still: 0, wide: 0, /* what the page has just done by itself, and when */ mark: null as { at: 'sound' | 'number' | 'ear'; t: number } | null, /* the switch for the other ear, and the middle of the scale under the thumb */ seat: null as Place | null, rule: 0 });
  const [g, setG] = useState<Geo | null>(null), [say, setSay] = useState<0 | 1 | 2>(0), [moved, setMoved] = useState(false), [linked, setLinked] = useState(false), [step, setStep] = useState(flat ? 2 : 0), [born, setBorn] = useState(false), [gone, setGone] = useState(false), [see, on] = useVisible<HTMLDivElement>(0.02), /* how long the way is. It gets shorter for whoever has already done with the hand what it would show */ [span, setSpan] = useState({ lead: LEAD, end: WHEN.end }), sp = useRef(span), trim = useCallback((end: number) => { if (!flat) setSpan((s) => (end < s.end ? { ...s, end } : s)); }, [flat]), press = usePresses(step === 2, trim), auto = useRef(press.auto); auto.current = press.auto; sp.current = span;

  /* it has just flown in from the board: then it is there already, and only the scale draws itself */
  const [ms] = useState(() => (document.querySelector('.b-flight') ? 0 : 2100));

  /* ── measures ── */
  useLayoutEffect(() => {
    const measure = () => {
      const el = stage.current, w = words.current; if (!el || !w) return; const W = el.clientWidth, H = el.clientHeight, pad = parseFloat(getComputedStyle(el).getPropertyValue('--pad-px')) || Math.max(20, Math.min(132, W * 0.061)), row = phone ? parseFloat(getComputedStyle(el).paddingTop) || 56 : 0, extra = FIGMA.zeiss?.at ? 26 : 0; if (!W) return;
      const n = fit(W, H, w.offsetTop + w.offsetHeight - (phone ? 26 : 0), { phone, pad, row, extra, low: phone ? low.current!.offsetTop : undefined, bar: W <= 1080 && !!document.querySelector('.b-bar-in') }); const o = geo.current; geo.current = n; Object.assign(st.current, { key: '', wide: 0, seat: null, rule: 0 }); place(); if (!o || (['W', 'H', 'cy', 'S', 'low', 'ay', 'z'] as const).some((k) => Math.abs(o[k] - n[k]) > 0.5)) setG(n);
    };
    measure(); const ro = new ResizeObserver(measure); ro.observe(stage.current!); ro.observe(words.current!); if (low.current) ro.observe(low.current); void document.fonts?.ready.then(measure); return () => ro.disconnect();
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the pen: the drum stands first in a canvas of its own (it flies in from the board), the large pen takes it over as soon as it moves ── */
  useEffect(() => {
    let go = true; const q = st.current, L = (gl.current = Lines.on(cv.current!)); pens.current = { ink: new Loose(), gold: new Loose(), fine: new Loose() };
    void warm(FINE, CUT).then(async (runs) => { if (!go) return; q.ready = true; await calm(); if (!go) return; const k = linesOf(runs); L?.set('drum', k.up.d, k.up.n); L?.set('side', k.side.d, k.side.n); q.sets = !!L; await calm(); if (go) setBorn(true); });
    return () => { go = false; window.clearTimeout(idle.current); L?.end(); gl.current = null; };
  }, []);

  /* ── the hand ── */
  /** everything that has to be there in the same moment as the hand: without React */
  const place = () => {
    const G = geo.current, q = st.current; if (!G) return; const t = toneNow(), show = t - q.nudge, w = way(Math.max(0, q.T - sp.current.lead)), text = turned() || q.spin ? `sound ${t}` : 'sound', l = label.current, k = knob.current;
    const c = num.current; if (c) { const a = countAt(G, w); write(c, figures(q.tied ? t : q.guess > 0 ? GUESS[Math.min(GUESS.length - 1, Math.floor((performance.now() - q.guess) / STEP))]! : null)); c.style.transform = `translate(${(a.x - COUNT.w / 2).toFixed(1)}px,${(a.y - COUNT.h / 2).toFixed(1)}px) scale(${a.k.toFixed(3)})`; }
    if (lying.current) { const T = q.T - sp.current.lead, a = phone ? smooth(0.26, 0.33, T) : smooth(0.34, 0.42, T), n = lying.current.style; n.opacity = a.toFixed(2); n.setProperty('--side', (1 - w.show).toFixed(2)); if (a > 0) { const [x, y] = sideAt(G, w); n.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
    if (l) { if (l.textContent !== text) { if (l.textContent?.length !== text.length) q.wide = 0; l.textContent = text; } if (!q.wide) q.wide = l.offsetWidth; const [x, y] = labelAt(G, show, q.wide, 26); l.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    if (k) { const h = handleAt(G, w, show), /* the golden line comes in, picks the handle up and carries it to its place */ lead = G.cx - G.R + 48, arc = Math.PI * G.R * share(show), at = q.born < 1 && !turned() ? handleAt(G, w, 1 + (show - 1) * Math.max(0, Math.min(1, (q.born * (lead + arc) - lead) / arc))) : h; k.style.transform = `translate(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px) rotate(${at.turn.toFixed(4)}rad) scale(${at.size.toFixed(3)})`; k.setAttribute('aria-valuenow', String(t)); k.setAttribute('aria-valuetext', `sound ${t} of ${TONES}, ${Math.round(hertz(t))} hertz, ${q.tied ? `picture ${t}` : 'the picture does not follow'}`); }
  };
  /** whatever the page does by itself gets a quiet golden ring, at the thing that changes: the sound, the number of the picture, the other ear. It follows its thing, and it is gone after a moment or as soon as the visitor touches anything */
  const quiet = () => { st.current.mark = null; delete ring.current?.dataset.on; };
  const circle = (now: number) => {
    const e = ring.current, G = geo.current, q = st.current, m = q.mark; if (!e || !G || !m) return; /* the number has moved on into the screen: there it is old news */ if (now - m.t > RING || (m.at === 'number' && q.T - sp.current.lead > WHEN.shut)) { quiet(); return; } const w = way(Math.max(0, q.T - sp.current.lead));
    const on = (n: Element | null | undefined): Place | null => { if (!n) return null; const b = n.getBoundingClientRect(), s = stage.current!.getBoundingClientRect(); return [b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, b.width, b.height]; }; let b: Place | null = null, r = 99;
    if (m.at === 'sound') { if (phone) { if (!q.rule) q.rule = on(low.current?.querySelector('.p-scale-b'))?.[1] ?? 0; b = [G.W / 2, q.rule, 62, 62]; } else { const h = handleAt(G, w, toneNow()), d = 54 * h.size; b = [h.x, h.y, d, d]; } }
    else if (m.at === 'number') { const a = countAt(G, w); b = [a.x, a.y, COUNT.w * a.k + 20, COUNT.h * a.k + 20]; r = 9 * a.k + 10; }
    else { q.seat ??= on((phone ? low.current?.querySelector('.z-low-r .k-seg') : app.current?.querySelector('.v-set .k-seg'))?.lastElementChild); if (q.seat) b = [q.seat[0], q.seat[1], q.seat[2] + 6, q.seat[3] + 6]; }
    if (!b) return; Object.assign(e.style, { width: `${b[2].toFixed(1)}px`, height: `${b[3].toFixed(1)}px`, borderRadius: `${r.toFixed(1)}px`, transform: `translate(${(b[0] - b[2] / 2).toFixed(1)}px,${(b[1] - b[3] / 2).toFixed(1)}px)` }); e.dataset.on = '';
  };
  useEffect(() => { const f = (e: Event) => { if (e.type === 'pointerdown' || !SCROLLS.has((e as globalThis.KeyboardEvent).key)) quiet(); }; window.addEventListener('pointerdown', f, true); window.addEventListener('keydown', f, true); return () => { window.removeEventListener('pointerdown', f, true); window.removeEventListener('keydown', f, true); }; }, []);
  /** the hand rests: whoever has turned a little has seen it */
  const rest = () => { if (st.current.way >= FEW) stood(); };
  /** what has just been seen gets its sentence */
  const stood = () => setSay((v) => (v ? v : 1));
  /** the counter tries some numbers and gives up: that is the whole problem. Then the handle shows itself */
  const guess = () => { const q = st.current; if (q.tied) return; if (turned() || q.spin) { tie(true); return; } if (calmMotion()) { (knob.current ?? low.current?.querySelector<HTMLElement>('[role=slider]'))?.focus({ preventScroll: true }); return; } q.guess = performance.now(); q.drawn = q.guess - 600; delete low.current?.dataset.nudge; };
  /** somebody taps where one has to pull: the scale shows it once more */
  const hint = () => { const e = low.current; if (!e || turned() || st.current.spin || calmMotion()) return; delete e.dataset.nudge; void e.offsetWidth; e.dataset.nudge = ''; };
  useEffect(() => onTone(() => {
    const q = st.current, t = toneNow(); q.nudge = 0; if (turned()) { quiet(); q.way += Math.abs(t - q.last); q.born = 1; q.guess = 0; setMoved(true); if (q.way >= TRIED) stood(); window.clearTimeout(idle.current); idle.current = window.setTimeout(rest, 420); } q.last = t; place();
  }), []);                                                          // eslint-disable-line react-hooks/exhaustive-deps
  const grab = (e: PointerEvent<Element>) => {
    const G = geo.current; if (!G) return; const b = stage.current!.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, h = hold.current;
    if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const a = toneAt(G, x, y), own = e.currentTarget === knob.current; if (!own) { turn(a); knob.current?.focus({ preventScroll: true }); } hold.current = { x, y, a, p: a, t: own ? toneNow() : a }; return; }
    if (e.type !== 'pointermove') { if (h) { hold.current = null; rest(); } return; } if (!h) return;
    /* along the arc or to the side: whatever moves the hand more. Below the drum the angle says nothing */
    h.p = y < G.cy ? toneAt(G, x, y) : h.p > TONES / 2 ? TONES : 1; const along = h.p - h.a, side = ((x - h.x) / (Math.PI * G.R)) * (TONES - 1); turn(h.t + (Math.abs(along) >= Math.abs(side) ? along : side));
  };
  const hand = { onPointerDown: grab, onPointerMove: grab, onPointerUp: grab, onPointerCancel: grab };
  const key = (e: KeyboardEvent) => { const k = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, PageUp: 20, PageDown: -20 }[e.key]; if (k) { e.preventDefault(); turn(toneNow() + k); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); turn(e.key === 'Home' ? 1 : TONES); } };
  /** the gap closes */
  const tie = useCallback((own = false) => { const q = st.current; if (q.tied) return; q.tied = true; q.born = 1; if (!own && !flat) q.mark = { at: 'number', t: performance.now() }; setLinked(true); setSay(2); place(); if (own && !flat) setSpan((s) => ({ ...s, lead: Math.min(s.lead, Math.max(0.1, q.T + 0.06)) })); /* the button is gone now: the keyboard goes on to the control. A finger doesn't need that, and would only see a frame around it */ if (own && document.activeElement?.matches(':focus-visible')) (knob.current ?? low.current?.querySelector<HTMLElement>('[role=slider]'))?.focus({ preventScroll: true }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the way ── */
  const sec = useSticky<HTMLElement>((t) => { const q = st.current; if (flat) { if (scrollY > innerHeight * WHEN.shut && t < 1) tie(); return; } q.want = t * (sp.current.lead + sp.current.end); if (q.T < 0) q.T = q.want; if (q.want > 0.02) setBorn(true); });
  useLoop(on, (_, dt) => {
    const q = st.current, G = geo.current, L = gl.current; if (!G) return; const still = calmMotion(), now = performance.now(), T0 = q.T;
    if (flat) q.T = 0; else { q.T += (q.want - q.T) * (1 - Math.exp(-dt * 9)); if (Math.abs(q.want - q.T) < 6e-4) q.T = q.want; } const T = Math.max(0, q.T - sp.current.lead);
    /* the first scene for whoever only scrolls: the handle turns with the page, the sentence stays for a moment, then the gap closes. A hand takes it over at any time */
    if (!flat && !q.tied) { const u = turned() || still ? 0 : smooth(SELF.from, SELF.to, q.T); if (u > 0 || q.spin) { if (!q.spin) { q.spin = 1; setMoved(true); } if (!turned()) { const was = toneNow(); setTone(mix(FIRST, phone ? GOES.phone : GOES.wide, u)); if (toneNow() !== was) q.mark = { at: 'sound', t: now }; if (Math.abs(FIRST - toneNow()) >= TRIED) stood(); } } if (q.T >= SELF.tie) tie(); }
    if (q.ready && q.born < 1) { q.born = still ? 1 : Math.min(1, q.born + dt / 1.5); place(); }
    /* the handle moves once, so that everybody sees: this can be turned, and the picture doesn't follow */
    if (q.drawn && !turned() && !q.tied && !q.spin && !still && q.T < 0.03) { const u = (now - q.drawn - 1200) / 1300; q.nudge = u > 0 && u < 1 ? 18 * Math.sin(Math.PI * u) ** 1.5 : 0; if (u > 0) { place(); if (phone && u < 0.2) low.current!.dataset.nudge = ''; } } else if (q.nudge) { q.nudge = 0; place(); }
    if (q.guess) { if (now - q.guess > STEP * GUESS.length || q.tied) q.guess = 0; place(); }
    if (q.tied) { const was = q.shut; q.shut = still ? 1 : Math.min(1, q.shut + dt / SHUT); q.since = still ? 9 : q.since + dt; if (was < 0.8 && q.shut >= 0.8 && T < WHEN.lie) q.kick = 1; }
    const t = toneNow(), far = q.shut >= 0.8 ? swingOf(t) : 0, front = 1 - smooth(0.02, WHEN.lie, T); q.kick *= Math.exp(-dt * 2.6); q.amp += (far - q.amp) * (1 - Math.exp(-dt * 14)); q.ph += dt * (4.5 + (9 * (t - 1)) / TONES + 6 * q.kick);
    q.named += ((q.born >= 1 ? 1 : 0) - q.named) * (still ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(q.named - 1) < 0.004) q.named = 1;
    const swing = (still ? far : Math.sin(q.ph) * Math.min(1.05, q.amp + q.kick * 0.5)) * front, link = 1 - (1 - q.shut) ** 3, w = way(T);
    if (q.T !== T0) { place(); const out = phone ? 1 - smooth(NEXT.out[0], NEXT.out[1], T) : w.out, o = `${out.toFixed(3)}/${w.near.toFixed(3)}`, F = first.current!; if (F.dataset.out !== o) { F.dataset.out = o; F.style.setProperty('--leave', out.toFixed(3)); F.style.setProperty('--near', w.near.toFixed(3)); } if (!flat) beams.current = w.beams; setGone(T > WHEN.gone - 0.04); /* the screen comes as a whole. Before that it is painted once, too faint to be seen: painted in the middle of the way it would cost frames */ if (!flat && app.current) app.current.style.opacity = Math.max(0.002, w.show).toFixed(3); if (row.current) next(row.current, T); }
    const n = flat ? 2 : T >= WHEN.live ? 2 : T >= WHEN.show ? 1 : 0; if (n !== q.step) { if (n < 1) press.back(); q.step = n; q.still = 0; setStep(n); }
    if (n === 2 && auto.current(T)) q.mark = { at: 'ear', t: now }; circle(now);
    /* from the moment it is complete, the screen stands there itself */
    q.still = n === 2 && !flat ? q.still + 1 : 0; const mine = q.sets && (q.tied || q.T > 0.02); if (mine !== q.drum) { q.drum = mine; q.key = ''; }
    if (!mine) drum.current?.show(L ? 0 : swing);
    if (!L || q.still > 6) return; if (q.still === 6) { L.clear(); q.key = ''; return; }
    const id = `${T.toFixed(4)}:${(t - q.nudge).toFixed(2)}:${q.born.toFixed(3)}:${q.named.toFixed(3)}:${link.toFixed(3)}:${q.since < 0.7 ? q.since.toFixed(3) : ''}:${swing.toFixed(3)}:${mine}:${G.W}x${G.H}`; if (id === q.key) return; q.key = id;
    L.size(G.W, G.H, Math.min(2, devicePixelRatio || 1)); paintStage(L, G, { T, tone: t - q.nudge, born: q.born, drum: mine, named: q.named, ph: q.tied ? q.ph : 0, link, since: q.since, swing }, pens.current!); old.current!.style.opacity = mine ? '0' : '1';
  });

  /* the keyboard can't reach a screen that is still a drawing: one button goes there, and hands the focus to the first thing to press */
  const ahead = useRef(false), on2 = () => { ahead.current = true; const b = sec.current!.getBoundingClientRect(); window.scrollTo({ top: b.top + scrollY + innerHeight * (sp.current.lead + WHEN.live + 0.07), behavior: 'smooth' }); };
  useEffect(() => { if (step === 2 && ahead.current) { ahead.current = false; (phone ? low.current?.querySelector<HTMLElement>('.z-low-r .k-seg button:last-child') : app.current?.querySelector<HTMLElement>('.v-set .k-seg button:last-child'))?.focus({ preventScroll: true }); } }, [step, phone]);
  const rowIn = useCallback((n: HTMLDivElement | null) => { row.current = n; if (n) next(n, st.current.T - sp.current.lead); }, []);
  const hang = useCallback((n: HTMLDivElement | null) => { stage.current = n; see.current = n; }, [see]);
  const arc = g && !phone ? `M${g.cx - g.R} ${g.cy}A${g.R} ${g.R} 0 0 1 ${g.cx + g.R} ${g.cy}` : '', box = g ? g.S / UNIT : 0, all = { phone, flat, g, step, press, app, beams, on };
  return (
    <header ref={sec} id="top" data-part="The control" className="c-cover z-turn" data-flat={flat ? '' : undefined} style={flat ? undefined : { height: `${((1 + span.lead + span.end) * 100).toFixed(1)}svh` }}>
      <i id="control" className="z-at" />{!flat && <i id="screen" data-part="The screen" className="z-at" style={{ top: `${(span.lead + WHEN.live) * 100 + 4}svh` }} />}
      <div ref={hang} className="z-turn-s">
        <div ref={old} className="z-turn-d" style={g ? { left: g.cx - box / 2, top: g.cy - box / 2, width: box } : { visibility: 'hidden' }}><Drum ref={drum} alt="An eardrum, drawn as an engraving" portal="zeiss" unit={UNIT} q={FINE} cut={CUT} ms={ms} on={!!g} onDone={() => { const q = st.current; q.drawn = performance.now(); if (!calmMotion() && !turned() && !q.tied) q.guess = q.drawn; }} /></div>
        {!flat && born && g && <Shown {...all} />}
        <canvas ref={cv} className="z-turn-c" aria-hidden="true" />
        <div ref={first} className="z-turn-1" inert={gone}>
          <div ref={words} className="z-turn-w">
            {phone ? <p className="z-label">{WHO}</p> : <Lockup w={{ name: WHO, Logo: W0.Logo }} size="l" />}
            <div className="z-say"><h1 tabIndex={-1} className="k-h" data-on={say === 0 ? '' : undefined}>{QUESTION}</h1><p className="k-h" aria-hidden="true" data-on={say === 1 ? '' : undefined}>{STOOD}</p><p className="k-h" aria-hidden="true" data-on={say === 2 ? '' : undefined}>{TIED}</p></div>
            {/* the handle stands between headline and button: that is the order of the keyboard */}
            {!phone && <div className="z-turn-h" data-off={step >= 2 && !flat ? '' : undefined}><svg aria-hidden="true"><path d={arc} {...hand} /></svg>
              <div ref={knob} className="z-knob" role="slider" tabIndex={0} aria-label="Sound" aria-valuemin={1} aria-valuemax={TONES} aria-valuenow={200} onKeyDown={key} data-drag-me="" {...hand}><i className="k-grip" /></div></div>}
            <div className="z-next"><p className="z-what" data-on={say === 0 ? '' : undefined}>{WHY}</p><div data-on={say === 1 ? '' : undefined} aria-hidden={say !== 1}><p><b>{HAD}</b> <span>{EACH}</span></p>{!phone && say === 1 && <Btn onClick={() => tie(true)}>Connect them</Btn>}</div><p className="z-mine" data-on={say === 2 ? '' : undefined} aria-hidden={say !== 2}>{MINE}</p></div>
          </div>
          <div className="z-rest">
          {g && <p className="z-who" data-off={linked ? '' : undefined} style={{ left: g.name[0], top: g.name[1] }}>eardrum</p>}
          {/* the dashed way itself can be pressed, too */}
          {g && !linked && <Gap g={g} phone={phone} tie={tie} />}
          {g && phone && say === 1 && <Btn className="z-tie" style={{ top: g.low - 36 }} onClick={() => tie(true)}>Connect them</Btn>}
          {!phone && linked && <p className="z-own-c">{ENLARGED}</p>}
          {!phone && <p ref={label} className="z-lab" aria-hidden="true" data-on={g ? '' : undefined} data-off={moved ? '' : undefined}>sound</p>}
          </div>
        </div>
        {/* the number of the picture, on the picture. It goes along into the screen, there Presses.tsx takes it over */}
        {g && (flat || step < 2) && <Count ref={num} t={null} tied={linked} className={linked ? '' : 'z-count-on'} onPress={guess} />}
        {g && !flat && step < 2 && <p ref={lying} className="z-name z-lying" aria-hidden="true"><SideWords two={sideName(g).two} way /></p>}
        {phone && <Low box={low} linked={linked} moved={moved} part={flat ? 1 : step >= 1 ? 2 : 1} press={press} hint={hint} />}
        {phone && !flat && born && <Row ref={rowIn} p={press} />}
        {!flat && <i ref={ring} className="z-ring" aria-hidden="true" />}
        {!flat && step < 2 && <Btn className="z-on" onClick={on2}>On to the screen</Btn>}
        <p className="k-hide" role="status">{step === 2 ? told(press) : say === 1 ? `${STOOD} ${HAD} ${EACH}` : say === 2 ? TIED : ''}</p>
      </div>
      {flat && g && <section id="screen" data-part="The screen" className="z-flat">{phone && <Row p={press} />}<Shown {...all} />{phone && <Low linked moved part={2} press={press} />}</section>}
    </header>
  );
}

/** the way that is missing, large enough for a finger. It is a second way to press the button, so the keyboard doesn't stop here */
function Gap({ g, phone, tie }: { g: Geo; phone: boolean; tie: (own: boolean) => void }) {
  const line = useRef<SVGLineElement>(null); useEffect(() => { const f = () => { const p = handleAt(g, way(0), toneNow()), to = [g.cx + 0.0474 * g.S, g.cy + 0.192 * g.S], k = phone ? 0 : 0.16, x = phone ? g.W / 2 : p.x, y = phone ? g.low : p.y; line.current?.setAttribute('x1', String(x + (to[0]! - x) * k)); line.current?.setAttribute('y1', String(y + (to[1]! - y) * k)); line.current?.setAttribute('x2', String(to[0])); line.current?.setAttribute('y2', String(to[1])); }; f(); return onTone(f); }, [g, phone]);
  return <svg className="z-gap" aria-hidden="true"><line ref={line} onClick={() => tie(true)} /></svg>;
}

/** two small arrows: this goes to both sides. They leave with the first move */
const Pull = ({ off }: { off: boolean }) => <svg className="z-pull" data-off={off ? '' : undefined} viewBox="-60 -20 120 40" aria-hidden="true"><path d="M-34 -9l-9 9l9 9M34 -9l9 9l-9 9" /></svg>;
/** only this follows every sound, nothing around it is built again */
const Wheel = memo(function Wheel({ linked, moved }: { linked: boolean; moved: boolean }) { const tone = useTone(); return <Scale value={tone} count={TONES} onChange={turn} high={linked ? tall : hum} label="Sound" text={`sound ${tone} of ${TONES}, ${Math.round(hertz(tone))} hertz, ${linked ? `picture ${tone}` : 'the picture does not follow'}`}><b>{moved ? `sound ${tone}` : 'sound'}</b></Scale>; });
/** the golden line goes on from the needle to the other ear, wherever that stands */
function Down() {
  const me = useRef<SVGSVGElement>(null), [d, set] = useState('');
  useLayoutEffect(() => { const f = () => { const s = me.current!, o = s.getBoundingClientRect(), b = s.parentElement!.querySelector('.k-seg')!.lastElementChild!.getBoundingClientRect(), x = innerWidth / 2 - o.left, X = b.left + b.width / 2 - o.left, y = b.top - o.top - 7; set(`M${x} -14V${y - 7}Q${x} ${y} ${x + 7} ${y}H${X - 7}Q${X} ${y} ${X} ${y + 7}`); }; f(); const ro = new ResizeObserver(f); ro.observe(me.current!.parentElement!); return () => ro.disconnect(); }, []);
  return <svg ref={me} className="z-down" aria-hidden="true"><path d={d} pathLength={1} /></svg>;
}
/** the scale under the thumb, and one line below it */
function Low({ box, linked, moved, part, press, hint }: { box?: RefObject<HTMLDivElement | null>; linked: boolean; moved: boolean; part: 1 | 2; press: Presses; hint?: () => void }) {
  return (
    <div ref={box} className="z-low" data-part-now={part}><i className="z-low-l" aria-hidden="true" />
      {/* below the real screen it is the control of that screen */}
      <div className="z-wheel" data-screen={part === 2 ? 'sound' : undefined} onClick={hint}><Wheel linked={linked} moved={moved} />{part === 1 && !linked && <Pull off={moved} />}{part === 1 && !moved && <i className="z-finger" aria-hidden="true" />}</div>
      {/* where the real screen first appears stands what it is, and beside it the one thing to press */}
      <div className="z-low-r"><p className="z-own-p" data-on={part === 1 && linked ? '' : undefined}>{ENLARGED}</p>
        <div data-screen="head" data-on={part === 2 ? '' : undefined} inert={part !== 2}><Own className="z-own-p" /><Ears short side={press.side} set={press.ear} className={press.ask ? 'z-call' : ''} />{press.ask && <Down />}</div></div>
    </div>
  );
}

/** the real screen, and what lies over it */
function Shown({ g: G, phone, flat, step, press: p, app, beams, on }: { g: Geo | null; phone: boolean; flat: boolean; step: number; press: Presses; app: RefObject<HTMLDivElement | null>; beams: RefObject<number>; on: boolean }) {
  /* without a stage the screen isn't bound to the height of the window */
  const g = useMemo(() => { if (!flat) return G!; const n = fit(G!.W, 1500, 0, { phone, pad: Math.max(20, G!.W * 0.061), row: 0, low: 520 }); if (phone) n.low = n.ay + (n.sheet.H + 22) * n.z; return n; }, [G, flat, phone]);
  const tone = useToneWhile(flat || step >= 1), [run, setRun] = useState(false), at = useRef(0), set = useCallback((t: number) => { setRun(false); turn(t); }, []), [see, near] = useVisible<HTMLDivElement>(0.2), live = flat ? near : on && step === 2;
  useLoop(run && live, (_, dt) => { at.current += dt * 46; if (Math.abs(at.current - toneNow()) > 4) at.current = toneNow() + dt * 46; setTone(at.current > TONES ? 1 : at.current); });
  useEffect(() => { if (step < 2) setRun(false); }, [step]);
  /* one function for ever: a new one on every render would take the place away in the moment in which Over measures it */
  const put = useCallback((n: HTMLDivElement | null) => { app.current = n; see.current = n; }, [app, see]);
  return (
    <div ref={put} className="z-six" data-step={step} inert={step < 2} style={{ left: g.ax, top: g.ay, width: g.sheet.W * g.z, height: g.sheet.H * g.z, '--z': g.z } as CSSProperties}>
      <Here slug="zeiss" at={p.main !== 'move' ? 'six' : p.side === 'L' ? 'left' : 'chart'} round={phone ? 0 : 10 / g.sheet.W}>
        <Screen sheet={g.sheet} slim={g.slim} phone={phone} main={p.main} side={p.side} fluid={p.side === 'L'} tone={tone} set={set} run={run} onRun={() => setRun((r) => !r)} on={flat ? near : on && step >= 1} still={!flat && step < 2} beams={beams} calm tight={!g.slim && g.z < 0.86} onMain={p.open} onSide={p.ear} />
      </Here>
      <Over g={g} p={p} tone={tone} on={flat || step === 2} soon={step >= 1} app={app} />
    </div>
  );
}
