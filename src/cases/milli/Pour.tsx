import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Lockup } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { opening, usePhone } from '../../phone/when';
import { calm, calmMotion, forget, kept, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Lines } from '../../ui/lines';
import { bring, Pen } from './pen';
import { clamp, FALL, FULL, soft, step } from './fluid';
import { AFTER, POUR, POURED, RUNS } from './pourer';
import { fit, paintStage, px, sideLevel, type Geo, type Scene } from './stage';

/* CAN YOU POUR 5 ML? The visitor holds the drop and lets go. What is in the cup
   then is never touched: the eye sinks to the height of the table, a lens goes to
   the edge, and the number that stands there is the number that was poured. Then
   the same line climbs into a syringe. For whoever only scrolls the page does the
   same three things; a hand takes over at any time, and what a hand has done the
   page neither repeats nor takes back. Places and drawing: stage.ts, fluid.ts. */

/** the study of 2008: what the 96 people had in the cup on average, and what counted as right */
const MEAN = 6.3, RIGHT = [4.5, 5.5] as const;
/** in windows of scrolling: the page pours from .. to, the eye sinks, the syringe comes, the stage ends */
const WAY = { wide: { from: 0.15, to: 0.45, side: 0.48, half: 0.78, end: 1.1 }, phone: { from: 0.12, to: 0.36, side: 0.39, half: 0.64, end: 0.92 } };
/** ms: the way of the eye, with the bottle before it and the lens after it; the syringe; both back */
const SINK = 1650, HALF = 1200, BACK = 700;
const LINE1 = 'I designed an app that checks the dose.';
const W0 = worldOf('milli')!, STUDY = { a: 'https://doi.org/10.1345/aph.1K420', b: 'https://doi.org/10.1001/archpedi.1997.02170440016003' }, ASK = W0.question.replace('5 ml', '5\u00a0ml'), one = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
type By = 'hand' | 'page' | null;

export function Pour() { const phone = usePhone(); return <Stage key={String(phone)} phone={phone} />; }

function Stage({ phone }: { phone: boolean }) {
  const [was] = useState(() => kept<number>(POURED)), stage = useRef<HTMLDivElement | null>(null), cv = useRef<HTMLCanvasElement>(null), words = useRef<HTMLDivElement>(null), hold = useRef<HTMLButtonElement>(null), next = useRef<HTMLButtonElement>(null), knob = useRef<HTMLDivElement>(null), num = useRef<HTMLElement>(null), pen = useRef<Pen | null>(null), geo = useRef<Geo | null>(null);
  /* it has flown in from the board: then everything is there already */
  const [flown] = useState(() => { const c = document.querySelector<HTMLCanvasElement>('.b-flight canvas'); return c ? c.width / c.height : 0; });
  const [g, setG] = useState<Geo | null>(null), [say, setSay] = useState<-1 | 0 | 1 | 2>(0), [result, setResult] = useState<{ ml: number; by: By }>({ ml: was ?? 0, by: null }), [ring, setRing] = useState(false), [held, setHeld] = useState(false), [see, on] = useVisible<HTMLDivElement>(0.02);
  /* how long the way is. It gets shorter for whoever has done with the hand what it would show */
  const [way, setWay] = useState(phone ? WAY.phone : WAY.wide), W = useRef(way); W.current = way;
  const q = useRef({ T: -1, want: 0, born: 0, ready: false, ml: was ?? 0, from: 0, end: was ?? 0, by: (was ? 'hand' : null) as By, hold: false, t0: 0, off: was ? 0 : 1e9, rest: was ? 2600 : 1000, tip: was ? 1 : 0, drop: was ? 0 : 1, u: 0, h: 0, shut: 0, side: false, half: false, hand: false, again: -9, far: false, idle: 0, pull: 5, say: 0, key: '', /** the place of the keyboard has to go on when its button leaves */ keys: false }).current;

  /* ── measures ── */
  const measure = useCallback(() => { const el = stage.current, w = words.current; if (!el || !w || !el.clientWidth) return; const n = fit(el.clientWidth, el.clientHeight, phone, w.offsetTop + w.offsetHeight + (el.clientHeight < 500 ? 22 : 0), !phone && el.clientWidth <= 1080 && el.clientHeight >= 500 ? 56 : 0); geo.current = n; q.key = ''; setG(n); }, [phone, q]);
  useLayoutEffect(() => { measure(); const ro = new ResizeObserver(measure); ro.observe(stage.current!); ro.observe(words.current!); void document.fonts?.ready.then(measure); return () => ro.disconnect(); }, [measure]);

  /* ── the pen: cup, bottle and drop come first, the phone and the table after them ── */
  useEffect(() => {
    let go = true; const L = Lines.on(cv.current!); if (L) pen.current = new Pen(L); else stage.current!.dataset.plain = ''; if (was) forget(POURED);
    void bring(['cup', 'bottle', 'bits', 'syringe', 'phone', phone ? 'table-s' : 'table']).then(() => { if (!go) return; q.ready = true; q.born = flown || calmMotion() ? -1e6 : performance.now(); /* on the phone the page lies folded in the strip: the pen begins when the paper is flat */ if (opening.now) { q.born = Infinity; window.addEventListener('pr:flat', () => { q.born = calmMotion() ? -1e6 : performance.now(); }, { once: true }); } measure(); void calm().then(() => bring(['lens'])).then(measure).catch(() => {}); }).catch(() => {});
    return () => { go = false; L?.end(); pen.current = null; };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps

  /* ── pouring ── */
  const begin = (by: By) => { if (q.hold || q.u > 0 || q.h > 0) return; if (by === 'hand' && q.by !== 'hand') { q.by = 'hand'; q.end = q.ml; } q.by = by; q.hold = true; q.idle = 0; q.t0 = performance.now() - (q.drop > 0.5 ? 0 : FALL * 0.4); q.drop = 0; q.off = 1e9; if (by === 'hand') setHeld(true); };
  const stop = () => { if (!q.hold) return; q.hold = false; q.off = 0; q.from = q.ml; setHeld(false); q.rest = 1000;
    q.end = q.by === 'hand' ? Math.min(FULL, Math.round((q.ml + AFTER) * 10) / 10) : q.ml; };
  /** whoever has poured has seen it: the page needn't scroll through it once more */
  const trim = (cut: number) => setWay((w) => { const c = Math.max(0, Math.min(cut, w.half - q.T - 0.14)); return c > 0.02 ? { ...w, half: w.half - c, end: w.end - c } : w; });
  const take = () => { q.half = true; q.hand = true; setRing(false); setWay((w) => ({ ...w, end: Math.min(w.end, Math.max(q.T + 0.34, 0.34)) })); if (next.current?.matches(':focus-visible')) window.setTimeout(() => knob.current?.focus({ preventScroll: true }), calmMotion() ? 60 : HALF + 300); };
  const again = () => { q.side = false; q.hand = false; q.half = false; q.again = q.T; q.by = null; q.off = 1e9; setWay(phone ? WAY.phone : WAY.wide); if (document.activeElement?.matches(':focus-visible')) window.setTimeout(() => hold.current?.focus({ preventScroll: true }), calmMotion() ? 60 : BACK + 80); };
  const press = (e: PointerEvent) => { if (e.button) return; if (e.type === 'pointerdown') { q.keys = false; e.currentTarget.setPointerCapture(e.pointerId); begin('hand'); } else stop(); };
  const key = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (e.key === 'Enter' && q.hold) stop(); else { q.keys = true; begin('hand'); } } };

  const sec = useSticky<HTMLElement>((t) => { q.want = t * W.current.end; if (q.T < 0) q.T = q.want; });
  useEffect(() => { if (!on && q.T > 0.3) q.far = true; }, [on, q]);
  useLoop(on, (_, dt) => {
    const G = geo.current, p = pen.current, w = W.current, still = calmMotion(), ms = dt * 1000, now = performance.now(); if (!G) return; q.T += (q.want - q.T) * (1 - Math.exp(-dt * 9)); if (Math.abs(q.want - q.T) < 6e-4) q.T = q.want; const T = q.T;
    /* back at the top after the rest of the page: everything as in the beginning */
    if (q.far && T < 0.02) { Object.assign(q, { far: false, side: false, half: false, hand: false, by: null, off: 1e9, again: -9, pull: 5 }); setWay(phone ? WAY.phone : WAY.wide); }
    const since = q.hold ? now - q.t0 : 0, up = q.u <= 0 && q.h <= 0, free = Math.abs(T - q.again) > 0.12, sinks = Math.min(w.side, w.half - 0.12), /* whoever scrolls fast is not kept waiting */ hurry = q.by === 'hand' ? 1 : 1 + 1.8 * clamp((T - sinks) / 0.25);
    /* the page pours for whoever only scrolls */
    if (q.by !== 'hand' && q.ready) {
      const want = !free ? 0 : T >= sinks ? MEAN : MEAN * clamp((T - w.from) / (w.to - w.from)); if (up) {
        if (want > q.ml + 0.05 && !q.hold) begin('page'); else if (q.hold && q.ml >= want - 0.02) { q.idle += ms; if (q.idle > 160) stop(); } else if (q.hold) q.idle = 0;
        if (!q.hold && want < q.ml - 0.05) q.ml = still ? want : Math.max(want, q.ml - dt * 16); if (q.ml <= 0 && !q.hold && want <= 0) { q.by = null; q.off = 1e9; } }
      if (q.hold && (since > FALL || still)) q.ml = still ? want : Math.min(want, q.ml + dt * 13 * hurry); q.side = free && T >= sinks && q.ml >= MEAN - 0.1; if (q.side) { stop(); q.ml = MEAN; }
    } else if (q.hold) { if (since > FALL) q.ml += dt * POUR; if (q.ml >= FULL - AFTER) stop(); }
    if (!q.hold && q.off < 1e8) {
      q.off += ms; if (q.by === 'hand') { if (q.off < RUNS || q.ml < q.end) q.ml = still || q.off > 380 ? q.end : q.from + (q.end - q.from) * step(0, 380, q.off);
        if (q.end < 1) { /* a slip of the finger */ if (q.off > 620) { q.end = q.ml = still ? 0 : Math.max(0, q.ml - dt * 3); if (q.ml <= 0) { q.by = null; q.off = 1e9; } } } else if (!q.side && q.off > q.rest) { q.side = true; trim(w.side - Math.max(0, T)); } }
    }
    if (!q.hand) q.half = q.side && q.u >= SINK && T >= w.half; const near = q.side && !q.half && !q.hand && T > w.half - 0.09; setRing((r) => (r === near ? r : near));
    /* what moves by itself */
    const go = (v: number, to: boolean, len: number, back = BACK) => (still ? (to ? len : 0) : to ? Math.min(len, v + ms * hurry) : Math.max(0, v - (ms * len) / back)); q.u = go(q.u, q.side || q.h > 0, SINK); q.shut = go(q.shut, q.half, 180, 260); q.h = go(q.h, q.half && q.shut >= 180, HALF); if (!q.half && q.h > 0) q.shut = 180;
    const poured = q.by !== null && !q.hold && q.off < 1e8; q.tip = still ? +poured : clamp(q.tip + (poured ? ms / RUNS : -ms / 260)); if (q.by === null && up) q.drop = still ? 1 : Math.min(1, q.drop + ms / 300); if (q.by === null && up && q.ml > 0 && !q.hold) q.ml = still ? 0 : Math.max(0, q.ml - dt * 20);
    const n = q.h > 520 ? 2 : q.h > 0 || q.half ? -1 : q.u > 900 ? 1 : q.u > 90 ? -1 : 0; if (n !== q.say) { q.say = n; setSay(n); if (n === 1) { const r = { ml: Math.round(q.ml * 10) / 10, by: q.by }; setResult(r); if (q.keys && (document.activeElement === document.body || document.activeElement === hold.current)) { q.keys = false; window.setTimeout(() => next.current?.focus({ preventScroll: true }), 60); } } }
    if (!p || !q.ready) return;
    const open = now - q.born, breath = open - 1500, s: Scene = { open: Math.max(0, open), leave: clamp(q.u / 420), sink: clamp((q.u - 260) / 900), lens: step(1300, SINK, q.u) * (1 - q.shut / 180), half: q.h / HALF, ml: q.h > 0 ? q.ml + (5 - q.ml) * soft(q.h / 500) : still ? Math.floor(q.ml * 10 + 0.001) / 10 : q.ml, pull: q.pull, tip: 9 * soft(q.tip), press: q.hold && q.ml <= 0.01 && !still ? Math.min(since, FALL) : 0, pours: !still && q.u <= 0 && ((q.hold && since > FALL) || (q.off < RUNS && q.by !== null)), flow: q.hold ? 1 : 1 - 0.8 * step(0, 300, q.off), cut: !q.hold && q.off > 260 ? 0.5 * 9810 * ((q.off - 260) / 1000) ** 2 * 4.8 : 0, drop: q.drop, swell: breath > 0 && breath < 700 && !still && q.by === null ? Math.sin((Math.PI * breath) / 700) : 0 };
    const id = `${s.open < 900 ? s.open : 900}:${s.leave}:${s.sink}:${s.lens}:${s.half}:${s.ml.toFixed(3)}:${s.pull}:${s.tip}:${s.press}:${s.pours}:${s.flow}:${s.cut}:${s.drop}:${s.swell}`; if (id === q.key) return; q.key = id; p.begin(G.W, G.H); paintStage(p, G, s);
    if (G.syr && knob.current) knob.current.style.top = `${px(G, 0, G.syr.Y(q.pull))[1]}px`;
  });

  /* ── the plunger: easy, and that is the point ── */
  const from = useRef<[number, number] | null>(null), [pull, setPull] = useState(5), draw = (v: number) => { q.pull = clamp(Math.round(v * 20) / 20, 0, 5.6); setPull(q.pull); if (num.current) num.current.textContent = `${one(q.pull)} ml`; };
  const grab = (e: PointerEvent) => { const S = geo.current?.syr; if (!S) return; if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientY, q.pull]; draw(q.pull); (e.currentTarget as HTMLElement).dataset.held = ''; } else if (e.type === 'pointermove') { if (from.current) draw(from.current[1] - (e.clientY - from.current[0]) / (S.k * S.n.mm * geo.current!.k)); } else { from.current = null; delete (e.currentTarget as HTMLElement).dataset.held; } };
  const pullKey = (e: KeyboardEvent) => { const v = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 0.5, PageDown: -0.5, Home: -9, End: 9 }[e.key]; if (v) { e.preventDefault(); draw(q.pull + v); } };

  const hang = useCallback((n: HTMLDivElement | null) => { stage.current = n; see.current = n; }, [see]), P = (x: number, y: number) => { const [a, b] = px(g!, x, y); return { left: a, top: b }; }, H = g?.G.hold ?? [0, 0, 0, 0], side = say === 1, half = say === 2, lens = phone ? 84 : 139;
  const right = result.ml >= RIGHT[0] && result.ml <= RIGHT[1], told = result.by === 'page' ? `On average, people poured ${one(MEAN)}\u00a0ml.` : right ? `You poured ${one(result.ml)}\u00a0ml, and that counts as right.` : `You poured ${one(result.ml)}\u00a0ml.`;
  /* the words for the band stand beside it, never on the golden line */
  const line = g ? px(g, 0, sideLevel(g, result.ml))[1] : 0, band = g ? px(g, 0, g.lens[1])[1] : 0, over = !phone && line > band + 8;
  /* where the drawing lands that flew in: the whole scene from the board, a square from the small drawing */
  const land: CSSProperties = !g || !flown || flown > 1.4 ? { inset: 0 } : { ...P(phone ? 0 : 260, phone ? 400 : 390), width: 380 * g.k, height: 380 * g.k };
  return (
    <header ref={sec} id="top" data-part="The pour" className="c-cover m-pour" style={{ height: `${((1 + way.end) * 100).toFixed(1)}svh` }}>
      <div ref={hang} className="m-pour-s">
        <div data-portal="milli" className="m-land" style={land} /><canvas ref={cv} className="m-full" aria-hidden="true" />
        <div ref={words} className="m-words" data-on={say === 0 ? '' : undefined}>{phone ? <p className="m-label">{W0.field}</p> : <Lockup w={{ name: W0.field, Logo: W0.Logo }} size="l" />}<h1 tabIndex={-1} className="k-h">{ASK}</h1><p className="m-me">{LINE1}</p></div>
        <div className="m-words" data-on={side ? '' : undefined} inert={!side}>{!phone && <Lockup className="m-mark" w={{ name: '', Logo: W0.Logo }} size="l" />}<h2 className="k-h">{told}</h2><p className="m-fact">82 of 96 adults missed it by more than half a millilitre. <a className="k-link" href={STUDY.a} target="_blank" rel="noreferrer">US study, 2008</a></p></div>
        <div className="m-words" data-low="" data-on={half ? '' : undefined} inert={!half}><h2 className="k-h">A syringe helps with one half.</h2><p>64 of 96 got it right. But at a children’s hospital, only 40 of 100 parents named the right dose. <a className="k-link" href={STUDY.b} target="_blank" rel="noreferrer">US study, 1997</a></p></div>
        {g && <>
          {/* from the drop down to the cup. The page can be scrolled beside the drop, and on it with a second finger */}
          <button ref={hold} type="button" className="m-hold" data-held={held ? '' : undefined} inert={say !== 0} aria-label="Hold to pour, let go at 5 millilitres" style={{ ...P(H[0]!, H[1]!), width: H[2]! * g.k, height: H[3]! * g.k }} onPointerDown={press} onPointerUp={press} onPointerCancel={press} onLostPointerCapture={() => stop()} onKeyDown={key} onKeyUp={(e) => { if (e.key === ' ') stop(); }} onBlur={() => stop()} onContextMenu={(e) => e.preventDefault()}><i style={{ left: (g.lip[0] - H[0]!) * g.k, top: (g.lip[1] + 39 - H[1]!) * g.k, width: 76 * g.k, height: 76 * g.k }} /></button>
          <p className="m-half" data-on={side ? '' : undefined} data-over={over ? '' : undefined} style={phone ? { top: px(g, 0, 712)[1] } : { left: px(g, g.lens[0] + 157, 0)[0], top: over ? Math.min(band + 26, line - 12) : Math.max(band - 26, line + 12) }}><b>half a millilitre</b><span>under 1 mm</span></p>
          <div className="m-act" data-on={side ? '' : undefined} inert={!side}>
            <button type="button" className="m-again" style={phone ? undefined : P(g.side.x, 782)} onClick={again}><span className="k-link">Again</span></button>
            <button ref={next} type="button" className="k-btn m-take" data-ring={ring ? '' : undefined} style={phone ? undefined : { left: Math.min(g.W - 130, px(g, g.lens[0] + 520, 0)[0]), top: px(g, 0, sideLevel(g, result.ml))[1] }} onClick={take}>Take a syringe</button>
          </div>
          {g.syr && <div ref={knob} className="m-knob" data-on={half ? '' : undefined} role="slider" tabIndex={half ? 0 : -1} aria-orientation="vertical" aria-label="Plunger of the syringe" aria-valuemin={0} aria-valuemax={5.6} aria-valuenow={pull} aria-valuetext={`${one(pull)} millilitres`} style={{ left: px(g, g.syr.x, 0)[0], top: px(g, 0, g.syr.Y(q.pull))[1], '--r': `${g.syr.n.ro * g.syr.k * g.k}px` } as CSSProperties} onPointerDown={grab} onPointerMove={grab} onPointerUp={grab} onPointerCancel={grab} onKeyDown={pullKey}><i aria-hidden="true"><svg viewBox="0 0 16 26"><path d="M2 8 8 1l6 7M2 18l6 7 6-7" /></svg></i><b ref={num} className="k-num">5.0 ml</b></div>}
        </>}
        <p className="k-hide" role="status">{side ? told : ''}</p>
      </div>
    </header>
  );
}
