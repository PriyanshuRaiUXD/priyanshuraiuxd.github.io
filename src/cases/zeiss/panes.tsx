import { memo, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { calmMotion, useLoop } from '../../ui/kit';
import { along, Drum, HEALTHY, hertz, level, moves, nano, normal, STUCK, TONES, type DrumHandle, type Ear } from './ear';
import { drawScan, HAMMER, skin } from './scan';

/* The four views of one ear exam. Each one fills its box, whatever size the
   version gives it, and all of them read the same sound. `plain` = the short
   way: a chart that somebody who has never seen one can read, with a sound that
   is low or high. The figures of the trade (Hz, dB) stay in the loop with the
   six versions. */
export type Side = 'R' | 'L';
export type View = 'scan' | 'move' | 'hear' | 'photo';
export const VIEWS: View[] = ['scan', 'move', 'hear', 'photo'];
export const TITLE: Record<View, [string, string]> = { scan: ['OCT section', 'a cut through the ear, made with light'], move: ['Mobility', 'how far the centre of the eardrum moves at each sound'], hear: ['Audiogram', 'how quiet a sound can be and still be heard'], photo: ['Otoscopy', 'the eardrum from outside'] };
/** the same in a few words, for the short way: every view has its plain name beside the one of the trade. A pane of the phone is as wide as two of them */
export const SHORT: Record<View, string> = { scan: 'the eardrum from the side', move: 'how far it moves', hear: 'what the ear hears', photo: 'a photo of the eardrum' };
export const TINY: Record<View, string> = { scan: 'from the side', move: 'how it moves', hear: 'what it hears', photo: 'a photo' };
export const LEFT: Ear = { off: -1.8, hill: [0.29, 0.1, 4.2], dip: [0.72, 0.06, 4], fluid: 0 };
export const LEFT_STUCK: Ear = { ...LEFT, fluid: 25 };
export const earOf = (side: Side, fluid: boolean): Ear => (side === 'R' ? (fluid ? STUCK : HEALTHY) : fluid ? LEFT_STUCK : LEFT);
export const frac = (tone: number) => (tone - 1) / (TONES - 1);
export const peak = (e: Ear) => { let b = 1, v = 0; for (let t = 1; t <= TONES; t++) { const m = moves(frac(t), e); if (m > v) { v = m; b = t; } } return b; };
/** colours of the trade: right ear red, left ear blue */
export const HUE: Record<Side, string> = { R: '#ef7d6d', L: '#7fb8ea' };
export const GOLD = '#f4b81c';

/* Hearing thresholds in dB HL, steps of 5 as in practice, all simulated: [Hz, dB].
   Healthy: near the median of 189 adults of 18 to 24 years (von Gablenz 2020).
   Fluid: a clear case, not the average, near the 35 more affected ears of
   children in Cai 2017; the bone line with its dip at 2 kHz after Dinc 2022.
   Nobody measured 3 and 6 kHz with fluid there, so those two points are left out. */
type Points = [number, number][];
const HZ = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000], WET = [250, 500, 1000, 2000, 4000, 8000], BONES = [500, 1000, 2000, 3000, 4000], BWET = [500, 1000, 2000, 4000];
const pts = (f: number[], v: number[]): Points => f.map((z, i) => [z, v[i]!]);
const AIR: Record<Side, [Points, Points]> = { R: [pts(HZ, [5, 5, 0, 5, 0, 5, 5, 10]), pts(WET, [35, 35, 35, 30, 40, 45])], L: [pts(HZ, [0, 5, 5, 0, 5, 5, 5, 10]), pts(WET, [35, 30, 35, 35, 40, 45])] };
const BONE: Record<Side, [Points, Points]> = { R: [pts(BONES, [5, 0, 0, 0, 5]), pts(BWET, [5, 5, 15, 10])], L: [pts(BONES, [0, 5, 0, 0, 5]), pts(BWET, [5, 0, 15, 5])] };
const at = (p: Points, f: number) => { let i = 0; while (i < p.length - 2 && f > p[i + 1]![0]) i++; const a = p[i]!, b = p[i + 1]!, k = Math.max(0, Math.min(1, Math.log(f / a[0]) / Math.log(b[0] / a[0]))); return a[1] + (b[1] - a[1]) * k; };
export const heard = (f: number, fluid: boolean, side: Side = 'R') => at(AIR[side][fluid ? 1 : 0], f);
/** what one writes down: steps of 5 dB */
export const heardAt = (f: number, fluid: boolean, side: Side) => Math.round(heard(f, fluid, side) / 5) * 5;
export const nm = (v: number) => (v < 10 ? v.toFixed(1) : String(Math.round(v)));
/* where the sounds of normal speech lie, one metre away: letter, Hz, dB HL (Uchanski and Davidson 2024, table 5) */
const SPEECH: [string, number, number][] = [['m', 250, 40], ['oo', 414, 49], ['oo', 1148, 35], ['ee', 369, 41], ['ee', 2769, 45], ['ah', 893, 49], ['ah', 1410, 46], ['sh', 3777, 52], ['s', 7052, 38]];

export function useBox<T extends Element>(): [RefObject<T | null>, number, number] {
  const ref = useRef<T>(null), [b, set] = useState([0, 0]);
  useLayoutEffect(() => { const el = ref.current!; const f = () => set((o) => { const w = (el as unknown as HTMLElement).clientWidth, h = (el as unknown as HTMLElement).clientHeight; return o[0] === w && o[1] === h ? o : [w, h]; }); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  return [ref, b[0]!, b[1]!];
}
/** drag along a chart that has the sounds as its axis */
export function useToneDrag(set: (t: number) => void, l = 0, r = 0) {
  const run = (e: PointerEvent<HTMLElement>) => {
    if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect(), k = b.width / (e.currentTarget.offsetWidth || b.width); set(Math.max(1, Math.min(TONES, Math.round(1 + ((e.clientX - b.left - l * k) / (b.width - (l + r) * k)) * (TONES - 1)))));
  };
  return { onPointerDown: run, onPointerMove: run };
}

/* ── the section ───────────────────────────────────────────────────────── */
export const ScanPane = memo(function ScanPane({ tone, side, fluid, big, on, gold, plain, still, beams }: { tone: number; side: Side; fluid: boolean; big: boolean; on: boolean; gold?: boolean; /** without the four names in the picture */ plain?: boolean; /** it is there, but it doesn't swing yet */ still?: boolean; /** how much of the picture has been taken, 0..1 */ beams?: RefObject<number> }) {
  const [box, w, h] = useBox<HTMLDivElement>(), cv = useRef<HTMLCanvasElement>(null), st = useRef({ ph: 0, fl: fluid ? 1 : 0, m: 0, tone, at: -1e9, wide: 0 });
  const paint = (swing: number) => { const c = cv.current; if (!c || !w || !h) return; const z = Math.min(2, (devicePixelRatio || 1) * (c.getBoundingClientRect().width / w || 1)); if (c.width !== Math.round(w * z) || c.height !== Math.round(h * z)) { c.width = Math.round(w * z); c.height = Math.round(h * z); } const g = c.getContext('2d')!; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, w, h); drawScan(g, w, h, { swing, fluid: st.current.fl, mirror: side === 'L', ink: '#f3efe6', gold: gold ? GOLD : null, upto: beams?.current ?? 1, wide: [st.current.m, st.current.wide] }); };
  const m = still ? 0 : moves(frac(tone), earOf(side, fluid));
  useLoop(on && !calmMotion(), (_, dt) => { const s = st.current; s.ph += dt * (4.5 + 9 * frac(tone)); s.fl += ((fluid ? 1 : 0) - s.fl) * (1 - Math.exp(-dt * 6)); s.m += (m - s.m) * (1 - Math.exp(-dt * 14)); if (s.tone !== tone) { s.tone = tone; s.at = performance.now(); } s.wide += ((performance.now() - s.at < 1100 && !still ? 1 : 0) - s.wide) * (1 - Math.exp(-dt * 5)); paint(Math.sin(s.ph) * s.m); });
  /* with less motion the skin stands at its furthest place, otherwise it waits where it was */
  useEffect(() => { const c = calmMotion(); if (!on || c) { st.current.fl = fluid ? 1 : 0; if (c) { st.current.m = m; st.current.wide = 1; } paint(c ? m : Math.sin(st.current.ph) * st.current.m); } });
  const X = (x: number) => (side === 'L' ? 1 - x : x);
  return (
    <div ref={box} className="v-fill"><canvas ref={cv} role="img" aria-label={`OCT section through the ${side === 'R' ? 'right' : 'left'} ear, ${fluid ? 'fluid' : 'air'} behind the eardrum`} />
      {big && w > 420 && !plain && <ol className="v-tags">{([['ear canal', 0.30, 0.28], ['eardrum', 0.63, skin(0.63) - 0.105], ['hammer', HAMMER + 0.085, skin(HAMMER) + 0.10], [fluid ? 'middle ear, full of fluid (effusion)' : 'middle ear, full of air', 0.64, 0.80]] as const).map(([t, x, y]) => <li key={t} style={{ left: `${X(x) * 100}%`, top: `${y * 100}%` }}>{t}</li>)}</ol>}
      {big && (w > 420 || plain) && <small className="v-note">movement strongly enlarged</small>}
    </div>
  );
});

/* ── the photo, drawn ──────────────────────────────────────────────────── */
export const MARKS = [['umbo', 'umbo', 'the deepest point, at the tip of the hammer'], ['handle', 'malleus handle', 'the hammer shines through'], ['light', 'cone of light', 'a reflex of the lamp'], ['rim', 'annulus', 'the firm ring that holds it']] as const;
export type MarkId = (typeof MARKS)[number][0];
export const PhotoPane = memo(function PhotoPane({ tone, side, fluid, big, on, marks }: { tone: number; side: Side; fluid: boolean; big: boolean; on: boolean; marks?: MarkId | null }) {
  const d = useRef<DrumHandle>(null), ph = useRef(0), m = moves(frac(tone), earOf(side, fluid));
  useLoop(on && !calmMotion(), (_, dt) => { ph.current += dt * (4.5 + 9 * frac(tone)); d.current?.show(Math.sin(ph.current) * m); });
  const s = side === 'L' ? -1 : 1;
  return (
    <div className="v-fill v-photo"><div className="v-disc"><Drum ref={d} mirror={side === 'L'} ms={0} unit={0.345} q={big ? 1.2 : 0.7} alt={`Eardrum of the ${side === 'R' ? 'right' : 'left'} ear from outside, drawn`} />
      {marks && <svg viewBox="-145 -145 290 290" aria-hidden="true"><g transform={`scale(${s} 1)`} fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round">{marks === 'umbo' && <circle cx="5" cy="22" r="11" />}{marks === 'handle' && <path d="M2 24 L36 -52" strokeWidth="13" strokeOpacity="0.4" />}{marks === 'light' && <path d="M8 29 L22 82 M12 27 L56 62" />}{marks === 'rim' && <ellipse rx="101" ry="99" />}</g></svg>}</div>
      {big && <small className="v-note">movement strongly enlarged</small>}{big && marks && <p className="v-means"><b>{MARKS.find((x) => x[0] === marks)![1]}</b> {MARKS.find((x) => x[0] === marks)![2]}</p>}</div>
  );
});

/* ── charts ────────────────────────────────────────────────────────────── */
const TICK = [250, 500, 1000, 2000, 4000, 8000], name = (f: number) => (f >= 1000 ? `${f / 1000}k` : String(f));
/** above 6 kHz nobody measured the normal eardrum here: continued, so drawn lighter and dashed */
const END = along(6000);
/** room for the axis words, only when the chart is large enough to read them */
export const pads = (w: number, h: number) => (w > 330 && h > 140 ? { l: 48, r: 18, t: w < 506 ? 46 : 29, b: 28 } : { l: 10, r: 10, t: 8, b: 8 });
type ChartProps = { tone: number; side: Side; fluid: boolean; set: (t: number) => void; /** only what has to be said about the grey */ plain?: boolean };
/** the reading beside the golden dot, on the side where there is room */
const Read = ({ x, y, w, children }: { x: number; y: number; w: number; children: string }) => <text className="v-read" x={x > w - 96 ? x - 11 : x + 11} y={y - 10} textAnchor={x > w - 96 ? 'end' : 'start'}>{children}</text>;
export const MovePane = memo(function MovePane({ tone, side, fluid, set, plain }: ChartProps) {
  const [box, w, h] = useBox<HTMLDivElement>(), p = pads(w, h), W = w - p.l - p.r, H = h - p.t - p.b, drag = useToneDrag(set, p.l, p.r), e = earOf(side, fluid), f = frac(tone), v = nano(f, e), x = p.l + f * W, y = p.t + H - level(v) * H;
  /* the reading stands above the line, also where the line climbs beside the dot. In a low chart on a phone two lines of words are in the way there: then it stands below the line */
  const near = [14, 26, 38, 50, 62].map((d) => p.t + H - level(nano(Math.max(0, Math.min(1, f + ((x > w - 96 ? -d : d) / (W || 1)))), e)) * H), top = Math.min(y, ...near.map((q) => q + 3)), over = W < 440 && H < 130 && top < p.t + 18 ? Math.max(y, ...near) + 32 : top;
  return (
    <div ref={box} className="v-fill v-chart" {...drag}>{w > 0 && <svg width={w} height={h} aria-hidden="true">
      <MoveBody key={`${side}${fluid}`} side={side} fluid={fluid} w={w} h={h} plain={plain} />
      <path d={`M${x} ${p.t}V${p.t + H}`} stroke={GOLD} strokeWidth="1.5" /><circle cx={x} cy={y} r={h > 200 ? 5.5 : 4} fill="#12110f" stroke={GOLD} strokeWidth="2" />{p.l > 20 && <Read x={x} y={over} w={w}>{`${nm(v)} nm`}</Read>}
      <GreyWords w={w} h={h} plain={plain} />
    </svg>}</div>
  );
});
/** the grey of the normal ears, as lines */
export const band = (X: (f: number) => number, Y: (v: number) => number, W: number, gap = 4) => { let d = ''; const n = Math.max(8, Math.round(W / gap)); for (let i = 0; i <= n; i++) { const f = i / n, [a, b] = normal(f); d += `M${X(f).toFixed(1)} ${Y(level(a)).toFixed(1)}V${Y(level(b)).toFixed(1)}`; } return d; };
export const lineOf = (e: Ear, X: (f: number) => number, Y: (v: number) => number, from = 0, to = 1) => { let d = ''; const n = Math.max(8, Math.round(180 * (to - from))); for (let i = 0; i <= n; i++) { const f = from + ((to - from) * i) / n; d += `${i ? 'L' : 'M'}${X(f).toFixed(1)} ${Y(level(nano(f, e))).toFixed(1)}`; } return d; };
/** one ear as a line: solid as far as it was measured, dashed above */
export const EarLine = ({ e, X, Y, hue, wide = 2 }: { e: Ear; X: (f: number) => number; Y: (v: number) => number; hue: string; wide?: number }) => <g className="v-ear" fill="none" stroke={hue} strokeWidth={wide} strokeLinejoin="round"><path d={lineOf(e, X, Y, 0, END)} pathLength={1} className="v-line" /><path d={lineOf(e, X, Y, END, 1)} strokeDasharray="4 4" /></g>;
/** paper of the mobility chart: grid, axes with their words, and the grey of the normal ears, as lines */
export const MoveGrid = memo(function MoveGrid({ w, h, plain }: { w: number; h: number; plain?: boolean }) {
  const p = pads(w, h), W = w - p.l - p.r, H = h - p.t - p.b, X = (f: number) => p.l + f * W, Y = (v: number) => p.t + H - v * H, words = p.l > 20, two = W < 440;
  let grey = '', pale = '', mean = ''; const n = Math.max(8, Math.round(W / (words ? 4 : 3.4)));
  for (let i = 0; i <= n; i++) { const f = i / n, [a, b] = normal(f), d = `M${X(f).toFixed(1)} ${Y(level(a)).toFixed(1)}V${Y(level(b)).toFixed(1)}`; if (f > END) pale += d; else { grey += d; mean += `${i ? 'L' : 'M'}${X(f).toFixed(1)} ${Y(level(Math.sqrt(a * b))).toFixed(1)}`; } }
  return <g><path d={grey} className="v-band" /><path d={pale} className="v-band" data-pale="" />{words && <path d={mean} className="v-mean" />}
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M${p.l} ${Y(k / 3)}H${p.l + W}`} className={k ? 'v-grid' : 'v-ax'} />)}{words && TICK.map((t) => <path key={t} d={`M${X(along(t))} ${p.t}V${p.t + H}`} className="v-grid" />)}
    {words && <g className="v-lab">{plain ? <><text x={p.l} y={h - 8}>low sounds</text><text x={p.l + W} y={h - 8} textAnchor="end">high sounds</text></> : TICK.map((t) => <text key={t} x={X(along(t))} y={h - 8} textAnchor={t === 250 ? 'start' : t === 8000 ? 'end' : 'middle'}>{t === 250 ? (W < 340 ? '250' : '250 Hz') : t === 8000 ? '8 kHz' : name(t)}</text>)}{[1, 10, 100, 1000].map((v, k) => <text key={v} x={p.l - 9} y={Y(k / 3) + 4.5} textAnchor="end">{v}</text>)}
      <text x={p.l} y={17}>{plain ? <>how far the eardrum moves, in {w < 362 ? 'nm' : 'nanometres'}{two && <tspan x={p.l} dy="18">Grey: 56 normal ears</tspan>}</> : two ? <>how far the eardrum moves, in nm<tspan x={p.l} dy="18">at 100 dB SPL. Grey: 56 normal ears</tspan></> : 'movement in nanometres, peak to peak, at 100 dB SPL'}</text></g>}</g>;
});
/** what the grey means. Drawn last, so that the golden line passes behind the words. In a narrow chart it stands above, beside the axis, where no line crosses it */
export const GreyWords = ({ w, h, plain }: { w: number; h: number; plain?: boolean }) => { const p = pads(w, h), H = h - p.t - p.b, x = p.l + 10, two = H > 160 && w > 380 && !plain; return p.l > 20 && w - p.l - p.r >= 440 ? <text className="v-lab" x={x} y={p.t + H - (two ? 29 : 11)}>Grey: 56 normal ears{!plain && ', mean and 1 SD'}{two && <tspan x={x} dy="18">two of three normal ears lie in the grey</tspan>}</text> : null; };
const MoveBody = memo(function MoveBody({ side, fluid, w, h, plain }: { side: Side; fluid: boolean; w: number; h: number; plain?: boolean }) {
  const p = pads(w, h), W = w - p.l - p.r, H = h - p.t - p.b;
  return <g><MoveGrid w={w} h={h} plain={plain} /><EarLine e={earOf(side, fluid)} X={(f) => p.l + f * W} Y={(v) => p.t + H - v * H} hue={HUE[side]} /></g>;
});

/** an audiogram is never stretched: one octave is as wide as 20 dB are high */
export const hearPads = (w: number, h: number) => {
  const slim = w < 430, words = w > 330 && h > (slim ? 170 : 130), t = words ? 28 : 8, b = words ? (slim ? 46 : 10) : 8, lo = -10, hi = words ? 80 : 60, u = Math.min((w - (words ? 60 : 16)) / 6, ((h - t - b) * 20) / (hi - lo)), l = words ? 52 + u / 2 : (w - 5 * u) / 2;
  return { words, slim, t: words ? t : (h - ((hi - lo) * u) / 20) / 2, lo, hi, u, l, r: w - l - 5 * u };
};
export const HearPane = memo(function HearPane({ tone, side, fluid, set, plain }: ChartProps) {
  const [box, w, h] = useBox<HTMLDivElement>(), q = hearPads(w, h), { u, l, r, t, words, slim, lo, hi } = q, drag = useToneDrag(set, l, r), X = (hz: number) => l + Math.log2(hz / 250) * u, Y = (db: number) => t + ((db - lo) * u) / 20, x0 = l - u / 2, x1 = l + 5.5 * u, k = words ? Math.min(6.4, u * 0.13) : 3.6, i = fluid ? 1 : 0, air = AIR[side][i]!, bone = BONE[side][i]!, s = side === 'R' ? -1 : 1, cx = l + frac(tone) * 5 * u, db = heard(hertz(tone), fluid, side), letters = words && !plain && u > 44;
  const L = (v: Points, gap: number) => { let d = ''; for (let n = 0; n < v.length - 1; n++) { const a = [X(v[n]![0]), Y(v[n]![1])] as const, b = [X(v[n + 1]![0]), Y(v[n + 1]![1])] as const, m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = Math.min(0.5, gap / m); d += `M${a[0] + (b[0] - a[0]) * g} ${a[1] + (b[1] - a[1]) * g}L${b[0] - (b[0] - a[0]) * g} ${b[1] - (b[1] - a[1]) * g}`; } return d; };
  let norm = '', gap = ''; if (w) { for (let y = Y(lo); y < Y(20) - 1; y += 3.6) norm += `M${x0} ${y}H${x1}`; if (fluid && !plain) for (let x = X(500) + 2; x < X(4000); x += 4) { const f = 250 * 2 ** ((x - l) / u); gap += `M${x.toFixed(1)} ${(Y(at(bone, f)) + 5).toFixed(1)}V${(Y(at(air, f)) - 5).toFixed(1)}`; } }
  const lost = SPEECH.filter(([, z, d]) => heard(z, fluid, side) > d), signs = side === 'R' ? ['O', fluid ? '[' : '<'] : ['X', fluid ? ']' : '>'], bones = `through the bone, ${fluid ? 'other ear masked' : side === 'R' ? 'right ear' : 'left ear'}`;
  return (
    <div ref={box} className="v-fill v-chart" {...drag}>{w > 0 && <svg width={w} height={h} aria-hidden="true">
      <path d={norm} className="v-norm" /><path d={TICK.map((z) => `M${X(z)} ${Y(lo)}V${Y(hi)}`).join('')} className="v-grid" />{words && !plain && <path d={[750, 1500, 3000, 6000].map((z) => `M${X(z)} ${Y(lo)}V${Y(hi)}`).join('')} className="v-grid" strokeDasharray="3 5" />}
      {Array.from({ length: (hi - lo) / 10 + 1 }, (_, n) => lo + n * 10).map((d) => <g key={d}><path d={`M${x0} ${Y(d)}H${x1}`} className={d === 0 ? 'v-ax' : 'v-grid'} />{words && !plain && d % 20 === 0 && <text className="v-lab" x={x0 - 9} y={Y(d) + 4.5} textAnchor="end">{d}</text>}</g>)}
      {words && plain && <g className="v-lab"><text x={X(250)} y={t - 10} textAnchor="middle">low</text><text x={X(8000)} y={t - 10} textAnchor="middle">high</text><text x={x0 - 9} y={Y(0) + 5} textAnchor="end">quiet</text><text x={x0 - 9} y={Y(70) + 5} textAnchor="end">loud</text></g>}
      {words && !plain && <text className="v-lab" x={x0 - 9} y={t - 10} textAnchor="end">dB HL</text>}{words && !plain && u > 60 && <><text className="v-lab" x={x0 - 9} y={Y(10) + 4} textAnchor="end">quiet</text><text className="v-lab" x={x0 - 9} y={Y(70) + 4} textAnchor="end">loud</text></>}
      {words && !plain && TICK.map((z) => <text key={z} className="v-lab" x={X(z)} y={t - 10} textAnchor="middle">{z === 8000 && u > 44 ? '8 kHz' : name(z)}</text>)}
      <path d={gap} className="v-gap" />
      {letters && SPEECH.map(([c, z, d], n) => { const off = lost.some((o) => o[1] === z), x = X(z); return <g key={n} className="v-say" data-lost={off ? '' : undefined}><text x={x} y={Y(d) + 5} textAnchor="middle">{c}</text>{off && <path d={`M${x - 8} ${Y(d) + 6}l16 -11`} />}</g>; })}
      {fluid && !plain && <path d={L(bone, k + 3)} fill="none" stroke={HUE[side]} strokeWidth="1.3" strokeDasharray="5 4" />}<path d={L(air, k + 2)} fill="none" stroke={HUE[side]} strokeWidth="1.8" />
      {air.map(([z, d]) => { const x = X(z), y = Y(d); return side === 'R' ? <circle key={z} cx={x} cy={y} r={k} fill="none" stroke={HUE.R} strokeWidth="2" /> : <path key={z} d={`M${x - k} ${y - k}l${2 * k} ${2 * k}m0 ${-2 * k}l${-2 * k} ${2 * k}`} stroke={HUE.L} strokeWidth="2" />; })}
      {words && !plain && bone.map(([z, d]) => { const x = X(z) + s * k * 1.5, y = Y(d); return <path key={z} d={fluid ? `M${x} ${y - k}h${s * k * 0.8}v${2 * k}h${-s * k * 0.8}` : `M${x} ${y - k}l${s * k} ${k}l${-s * k} ${k}`} fill="none" stroke={HUE[side]} strokeWidth="1.7" />; })}
      <path d={`M${cx} ${Y(lo)}V${Y(hi)}`} stroke={GOLD} strokeWidth="1.5" /><circle cx={cx} cy={Y(db)} r={words ? 4 : 3} fill={GOLD} />{letters && <Read x={cx} y={Y(db) - 4} w={x1}>{`${heardAt(hertz(tone), fluid, side)} dB`}</Read>}
    </svg>}
      {words && w > 0 && (plain ? <div className="v-key" style={slim ? { left: 14, right: 10, bottom: 6 } : { left: x1 + 16, right: 12, top: Y(lo) }}><p>{slim && 'How quiet a sound can be and still be heard. '}Grey: normal ears.</p>{!slim && fluid && <p data-hot="">With fluid behind the eardrum a sound has to be louder.</p>}</div> : slim ? <div className="v-key" style={{ left: 10, right: 10, bottom: 6 }}><p>{h > 330 && 'Grey: normal, better than 20 dB (WHO). '}<b style={{ color: HUE[side] }}>{signs[0]}</b> through the ear. <b style={{ color: HUE[side] }}>{signs[1]}</b> {bones}. {letters && <>Letters: normal speech at one metre.{lost.length > 0 && ' The s gets lost.'}</>}</p></div>
        : <div className="v-key" style={{ left: x1 + 16, right: 12, top: Y(lo) }}><p>normal: better than 20 dB (WHO)</p><p><b style={{ color: HUE[side] }}>{signs[0]}</b> through the ear</p><p><b style={{ color: HUE[side] }}>{signs[1]}</b> {bones}</p>
          {fluid && <p data-hot="">The gap in this ear: the inner ear works, the way there is blocked.</p>}{letters && <p>Letters: sounds of normal speech, one metre away. {lost.length ? `The ${lost.map((x) => x[0]).join(' and the ')} gets lost.` : 'All of them are heard.'}</p>}</div>)}
    </div>
  );
});
export const Num = ({ children }: { children: ReactNode }) => <b className="k-num">{children}</b>;
