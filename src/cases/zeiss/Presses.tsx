import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { calmMotion } from '../../ui/kit';
import { level, nano, TONES } from './ear';
import { earOf, frac, HUE, pads, type Side, type View } from './panes';
import { inner } from './sheets';
import { countIn, COUNT, sideName, swingOf, WHEN, type Geo } from './stage';
import { toneNow } from './tone';

/* THE REAL SCREEN AND THE ONE THING TO PRESS. Version 6 stands there as it
   opens, with its picture large, and it stands still: nothing in it moves its
   place unless a hand presses it. The golden line leads to the switch for the
   other ear. For whoever only scrolls the page does that one press, with a
   quiet ring around it (Turn.tsx), and scrolling back takes it back. */
export function usePresses(live: boolean, /** everything has been seen: the stage may end here (windows scrolled) */ trim: (end: number) => void) {
  const [main, setMain] = useState<View>('scan'), [side, setSide] = useState<Side>('R'), [did, setDid] = useState(false);
  const now = useRef({ main, side, live, hand: false, rise: -1e9, T: 0 }), n = now.current; n.main = main; n.live = live;
  const open = useCallback((v: View) => { if (v === 'move' && now.current.main !== v) now.current.rise = performance.now(); setMain(v); }, []);
  const put = useCallback((s: Side) => { now.current.side = s; setSide(s); setDid(s === 'L' || now.current.hand); }, []);
  const ear = useCallback((s: Side) => { const q = now.current; q.hand = true; put(s); if (s === 'L') trim(Math.max(q.T + 0.15, WHEN.live + 0.3)); }, [put, trim]);
  /** called on every frame with the way that has been scrolled. True in the moment in which the page itself has pressed the other ear */
  const auto = (T: number) => { const q = now.current; q.T = T; if (!q.live || q.hand) return false; const s: Side = T >= WHEN.press ? 'L' : 'R'; if (s === q.side) return false; put(s); return s === 'L'; };
  /** back in the first window: the picture is a picture again */
  const back = useCallback(() => { setMain('scan'); put('R'); }, [put]);
  return { main, side, /** the chart has just been opened */ rise: performance.now() - n.rise < 900, /** the golden line asks for the other ear */ ask: live && !did, open, ear, auto, back };
}
export type Presses = ReturnType<typeof usePresses>;

export const SAY = {
  six: ['A doctor needs four things at once.', 'My screen shows them together.'], fluid: ['This ear has a problem: fluid behind the eardrum.', 'It hardly moves, so its line is low.'], /* the phone has two short lines */ low: ['There is fluid behind this eardrum.', 'It hardly moves.'], left: 'Press the left ear.',
} as const;
/** what the visitor is told right now. The ear with fluid hardly moves, whatever sound one turns to: that has to be said, or the picture looks broken */
const words = (p: Presses, phone?: boolean) => (p.side === 'L' ? (phone ? SAY.low : SAY.fluid) : SAY.six);
export const told = (p: Presses) => words(p).join(' ');
/** the one sentence above the screen: what version 6 begins with, or what the other ear shows. On the phone always in the same row */
export const Line = ({ p, phone }: { p: Presses; phone?: boolean }) => <h2 key={p.side} className="k-h" data-long={p.side === 'L' ? '' : undefined}>{words(p, phone).map((s) => <span key={s}>{s} </span>)}</h2>;
/** The sentence stands in one line above the screen and is never cut by the header: as wide as the screen, or, above a narrow screen, as wide as the window lets it. Only when that is too small to read does it take two lines. `long` = its width in letters' sizes (measured: 31.7 and 25.7) */
const above = (g: Geo, long: boolean): CSSProperties => { const own = g.sheet.W * g.z, room = Math.max(own, g.W - g.ax - 24), em = long ? 32 : 26, one = own / em >= 20 ? own / em : room / em >= 20 ? Math.min(25, room / em) : 22; return { width: 'max-content', maxWidth: room, '--fit': `${one.toFixed(2)}px` } as CSSProperties; };
export const Row = forwardRef<HTMLDivElement, { p: Presses }>(function Row({ p }, ref) { return <div ref={ref} className="z-row"><Line p={p} phone /></div>; });

/* ── the number of the picture ─────────────────────────────────────────── */
/** three figures as in a counter: nobody knows them until picture and sound are connected. An empty place stays empty: 97, not 097 */
export const figures = (t: number | null) => (t === null ? '???' : String(t).padStart(3, '\u2007'));
export const write = (el: HTMLElement | null, s: string) => { if (el && el.dataset.s !== s) { el.dataset.s = s; [...el.querySelectorAll('b')].forEach((b, i) => { b.textContent = s[i]!; }); } };
export const Count = forwardRef<HTMLButtonElement, { t: number | null; tied: boolean; style?: CSSProperties; className?: string; onPress?: () => void }>(function Count({ t, tied, style, className = '', onPress }, ref) {
  const [s] = useState(() => figures(t));
  return <button ref={ref} type="button" tabIndex={-1} disabled={!onPress} aria-label={tied ? 'Number of the picture' : 'Number of the picture: nobody knows it yet'} className={`z-count ${className}`} data-tied={tied ? '' : undefined} data-s={s} style={{ width: COUNT.w, height: COUNT.h, ...style }} onClick={onPress}><small aria-hidden="true">picture</small>{[0, 1, 2].map((i) => <b key={i}>{s[i]}</b>)}</button>;
});

const F = (v: number) => v.toFixed(1);
/** everything that lies over the screen and doesn't belong to it: the golden line, the name of the eardrum, the sentence. Places are px on the glass, from the corner of the screen */
export function Over({ g, p, tone, on, soon, app }: { g: Geo; p: Presses; tone: number; /** the screen is complete */ on: boolean; /** it is coming */ soon: boolean; app: RefObject<HTMLElement | null> }) {
  const z = g.z, S = g.sheet, strip = S.strip, f = frac(tone), phone = g.phone, slim = g.slim, [sw, setSw] = useState<[number, number, number, number, number, number] | null>(null), num = useRef<HTMLButtonElement>(null), me = useRef<HTMLDivElement>(null);
  /* where the switch for the left ear is: it belongs to the screen, so it is measured, and again when its words get their font */
  useLayoutEffect(() => {
    const six = me.current?.parentElement, seg = phone || !six ? null : six.querySelector<HTMLElement>('.v-set .k-seg'); if (!six || !seg) { setSw(null); return; }
    const f = () => { const o = six.getBoundingClientRect(), r = seg.lastElementChild!.getBoundingClientRect(), s = seg.getBoundingClientRect(); setSw([r.left - o.left, r.top - o.top, r.width, r.height, s.left - o.left, s.right - o.left]); }; f(); const ro = new ResizeObserver(f); ro.observe(seg); return () => ro.disconnect();
  }, [g, phone, on]);
  useLayoutEffect(() => write(num.current, figures(tone)), [tone, on]);
  if (!on) return soon && !phone ? <div className="z-over"><div className="z-above" style={above(g, p.side === 'L')}><Line p={p} /></div></div> : null;
  const W = S.W * z, hx = strip ? (strip[0] + strip[2] * f) * z : g.W / 2 - g.ax, gy = g.gap - g.ay, r = 12, n = sideName(g), c = countIn(g, p.main, p.side), b = inner(S.lay[6]!(p.main, 'move').move, slim), q = pads(b[2], b[3]);
  const base = phone ? `M${F(hx)} ${F(g.low - g.ay)}V${F(gy - 9)}` : `M${F(-g.ax - 20)} ${F(gy)}H${F(hx)}V${F(gy + 3)}`;
  /* the control reaches up into the chart when that is the large one, there is its sound */
  const stem = p.main === 'move' && !slim ? `M${F((b[0] + q.l + f * (b[2] - q.l - q.r)) * z)} ${F(gy)}V${F((b[1] + b[3] - q.b) * z)}` : null;
  /* from the control up between the views to the other ear */
  const gx = 825 * z, s = Math.max(-r, Math.min(r, hx - gx)), top = (S.top - 4) * z, lead = sw && !slim ? `M${F(hx)} ${F(gy)}H${F(gx + s)}Q${F(gx)} ${F(gy)} ${F(gx)} ${F(gy - r)}V${F(top + r)}Q${F(gx)} ${F(top)} ${F(gx + r)} ${F(top)}H${F(sw[0] + sw[2] / 2)}V${F(sw[1] + sw[3])}` : null;
  return (
    <div ref={me} className="z-over" data-phone-over={phone ? '' : undefined}>
      <svg width={W} height={S.H * z} aria-hidden="true">
        <path d={base} />{stem && <path d={stem} className="z-late" />}
        {p.ask && sw && <g>{lead && <path d={lead} pathLength={1} className="z-run" />}<rect x={sw[0]} y={sw[1]} width={sw[2]} height={sw[3]} rx={sw[3] / 2} pathLength={1} className="z-run z-round" /></g>}
        {p.main === 'scan' && p.side === 'R' && <g className="z-thin"><path d={`M${F(n.x + 12)} ${F(n.y - (n.two ? 24 : 14))}L${F(n.cx)} ${F(n.cy)}`} /><circle cx={n.cx} cy={n.cy} r="2.2" /></g>}
      </svg>
      {p.main === 'move' && p.rise && !calmMotion() && <Rise g={g} side={p.side} at={[b[0] * z, b[1] * z, b[2], b[3], z]} app={app} />}
      <Count ref={num} t={tone} tied className="z-count-in" style={{ left: c.x - COUNT.w / 2, top: c.y - COUNT.h / 2, scale: c.k.toFixed(3) }} />
      {p.main === 'scan' && p.side === 'R' && <p className="z-name z-still" style={{ left: n.x, top: n.y }}><SideWords /></p>}
      {!phone && <div className="z-above" style={above(g, p.side === 'L')}><Line p={p} /></div>}
      {p.ask && sw && <p className="z-gold z-beside" style={{ ...(slim ? { left: sw[5] + 14 } : { right: W - sw[4] + 14 }), top: sw[1] + sw[3] / 2 }}>{SAY.left}</p>}
    </div>
  );
}
/** the name of the lying drum: it comes along from the first window. When the screen is there, the title of the picture says from where one looks, and the name gets shorter */
export const SideWords = ({ two, way }: { two?: boolean; way?: boolean }) => <><span>the same eardrum</span>{way && <i>,{two ? <br /> : ' '}from the side</i>}</>;

/** the chart opens, and one sees what it is made of: the 320 strokes of the control fly up, each to the height its eardrum has moved, and are the line */
function Rise({ g, side, at, app }: { g: Geo; side: Side; at: [number, number, number, number, number]; app: RefObject<HTMLElement | null> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current, x = c?.getContext('2d'), box = app.current; if (!c || !x || !box) return; /* it moves for less than a second: one point per px is enough, and four times as many would cost frames */ const d = g.phone ? 1.5 : 1, X0 = g.ax, Y0 = g.ay, w = g.W - (g.phone ? 0 : 2 * g.ax), h0 = g.H - g.ay; c.width = Math.round(w * d); c.height = Math.round(h0 * d);
    const [bx, by, bw, bh, z] = at, q = pads(bw, bh), e = earOf(side, side === 'L'), t = toneNow(), rule = g.phone ? box.closest('.z-turn')?.querySelector('.z-low .p-scale-b')?.getBoundingClientRect() : null, o = box.getBoundingClientRect(), hue = HUE[side], io = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
    const from = (i: number): [number, number] => (rule ? [g.W / 2 + (i + 1 - t) * 3, rule.top + rule.height / 2 - o.top + g.ay] : [g.strip[0] + (g.strip[2] * (i + 0.5)) / TONES, g.strip[1]]), half = (i: number) => (g.phone ? 4 + swingOf(i + 1) * 26 : (3 + swingOf(i + 1) * 20) * 0.88 * z);
    const to = (i: number): [number, number] => { const f = i / (TONES - 1); return [g.ax + bx + (q.l + f * (bw - q.l - q.r)) * z, g.ay + by + (q.t + (bh - q.t - q.b) * (1 - level(nano(f, e)))) * z]; };
    box.dataset.rise = ''; let id = 0, t0 = 0; const run = (now: number) => {
      if (!t0) t0 = now; const s = (now - t0) / 1000, gone = Math.max(0, 1 - Math.max(0, s - 0.62) / 0.24); x.setTransform(d, 0, 0, d, -X0 * d, -Y0 * d); x.clearRect(X0, Y0, w, h0); if (s > 0.5) delete box.dataset.rise; if (gone <= 0) return;
      const ink = new Path2D(), red = new Path2D(); for (let i = 0; i < TONES; i++) { const u = io(Math.max(0, Math.min(1, (s - 0.16 * (Math.abs(i + 1 - t) / Math.max(t, TONES - t))) / 0.46))), a = from(i), b = to(i), X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, h = half(i) + (2.4 - half(i)) * u; if (X < -4 || X > g.W + 4) continue; const p = u > 0.8 ? red : ink; p.moveTo(X, Y - h); p.lineTo(X, Y + h); }
      x.lineWidth = 1.1; x.globalAlpha = 0.85 * gone; x.strokeStyle = '#f3efe6'; x.stroke(ink); x.lineWidth = 1.6; x.globalAlpha = gone; x.strokeStyle = hue; x.stroke(red); id = requestAnimationFrame(run);
    }; id = requestAnimationFrame(run); return () => { cancelAnimationFrame(id); delete box.dataset.rise; };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={cv} className="z-rise" aria-hidden="true" style={{ left: 0, top: 0, width: g.W - (g.phone ? 0 : 2 * g.ax), height: g.H - g.ay }} />;
}
