import { useEffect, useRef, useState, type ReactNode } from 'react';
import { later } from '../board/core/later';
import { GreyButton, Zeiss } from '../brand/logos';
import { Drum, warm, type DrumHandle } from '../cases/zeiss/ear';
import { Link } from '../lib/router';
import { calm, calmMotion } from '../ui/kit';
import { Loose, paint, rgb } from '../ui/lines';
import './do.css';

/* "What I can do for your team." Three sentences a team might say, and beside
   each answer the drawing of the project that stands behind it. The golden
   line (Thread.tsx) runs under the drawings, from side to side. The laptop of
   the last chapter shows this very part, small, and the camera moves into it:
   then `ghost` is true and nothing in it can be pressed. */
interface Row { q: string; a: string; links: { name: string; href: string; Logo: typeof Zeiss; k: string }[]; side: 'l' | 'r'; pic: (on: boolean, ghost: boolean) => ReactNode }

/** the eardrum gives way under the pointer, and swings out when it leaves */
function Ear({ on }: { on: boolean }) {
  const drum = useRef<DrumHandle>(null), st = useRef({ p: 0, v: 0, want: 0, id: 0, held: false });
  /* its lines are computed long before the camera arrives */
  useEffect(() => { void calm().then(() => warm(0.6)); }, []);
  const run = () => { const s = st.current; if (s.id || calmMotion()) return; let last = performance.now(); const step = (n: number) => { const dt = Math.min(0.03, (n - last) / 1000); last = n; s.v += ((s.want - s.p) * 420 - s.v * (s.held ? 26 : 5.5)) * dt; s.p += s.v * dt; const still = !s.held && Math.abs(s.p) < 0.004 && Math.abs(s.v) < 0.06; if (still) s.p = 0; drum.current?.show(Math.max(-1, Math.min(1, s.p))); s.id = still || (s.held && Math.abs(s.want - s.p) < 0.002 && Math.abs(s.v) < 0.02) ? 0 : requestAnimationFrame(step); }; s.id = requestAnimationFrame(step); };
  return <div className="me-ear" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(), d = Math.hypot((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5), s = st.current; s.held = d < 0.46; s.want = s.held ? -(1 - d / 0.6) : 0; run(); }} onPointerLeave={() => { st.current.held = false; st.current.want = 0; run(); }}><Drum ref={drum} alt="" on={on} unit={0.36} q={0.6} ms={1300} /></div>;
}

/* the six layouts of the ENT viewer, as on its own page (cases/zeiss/Tries.tsx): x, y, w, h in % of the screen */
type Box = [number, number, number, number]; type View = 'scan' | 'move' | 'hear' | 'photo';
const big: Box = [0, 0, 66, 100], side = (k: number): Box => [68, k * 34, 32, 32], VIEWS: View[] = ['scan', 'move', 'hear', 'photo'];
const TRIES: [string, Record<View, Box>][] = [
  ['Boxes on paper', { scan: [0, 0, 39, 26], move: [41, 0, 59, 26], photo: [0, 30, 39, 70], hear: [41, 30, 59, 70] }],
  ['Charts first', { scan: [0, 0, 19, 48], photo: [0, 52, 19, 48], move: [21, 0, 79, 42], hear: [21, 46, 79, 54] }],
  ['Picture first', { scan: big, move: side(0), hear: side(1), photo: side(2) }],
  ['Tabs', { scan: big, move: [68, 12, 32, 88], hear: [68, 12, 32, 88], photo: [68, 12, 32, 88] }],
  ['One long page', { scan: [0, 0, 100, 60], move: [0, 64, 100, 60], hear: [0, 128, 100, 60], photo: [0, 192, 100, 60] }],
  ['Four panes', { scan: big, move: side(0), hear: side(1), photo: side(2) }],
];
/* what stands in the four views: chains of points in a box of 200 x 100. `fit`: keeps its shape when the box changes */
type Pt = [number, number]; interface Bit { p: Pt[]; w: number; a?: 'soft' | 'gold' }
const skin = (x: number) => 82 - 9 * (x / 60) - 55 / (1 + Math.exp(-(x - 112) / 15)), run = (n: number, f: (i: number) => Pt): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(i)), ring = (x: number, y: number, r: number, n = 40): Pt[] => run(n, (i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]);
const bend = (q: Pt[]): Pt[] => { const out: Pt[] = []; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)]!, b = q[i]!, c = q[i + 1]!, d = q[Math.min(q.length - 1, i + 2)]!; for (let j = 0; j < 8; j++) { const t = j / 8, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } } out.push(q[q.length - 1]!); return out; };
const EARS: Pt[] = [[20, 22], [52, 21], [84, 17], [116, 19], [148, 28], [180, 37]];
const ART: Record<View, { fit?: boolean; bits: Bit[] }> = {
  scan: { bits: [{ p: run(48, (i) => { const x = 14 + i * 3.3; return [x, skin(x)]; }), w: 1.7 }, { p: run(48, (i) => { const x = 14 + i * 3.3; return [x, skin(x) + 5.5 + Math.sin(i / 6)]; }), w: 1 },
    ...Array.from({ length: 150 }, (_, i): Bit => { const x = 15 + i * 1.04, y = skin(x) + 9 + ((i * 13) % 7), l = 5 + ((i * 29) % 17) * (x < 120 ? 0.5 : 0.95); return { p: [[x, y], [x, Math.max(y + 2, Math.min(y + l, 95))]], w: 0.75, a: 'soft' }; }),
    ...Array.from({ length: 5 }, (_, i): Bit => ({ p: [[176 + i * 4, 11 + (i % 2) * 2], [186 + i * 2.6, 32 - i * 2]], w: 0.9, a: 'soft' })), ...Array.from({ length: 4 }, (_, i): Bit => ({ p: [[5 + i * 0.6, 56 + i * 7], [13 - i * 0.6, 74 + i * 4]], w: 0.9, a: 'soft' }))] },
  move: { bits: [...[10, 36, 63, 90].map((y): Bit => ({ p: [[10, y], [192, y]], w: 0.75, a: 'soft' })), { p: [[10, 8], [10, 90]], w: 1 }, { p: bend([[10, 38], [40, 33], [84, 31], [112, 47], [132, 60], [164, 66], [192, 74]]), w: 1.7 }, { p: [[118, 6], [118, 92]], w: 2.6, a: 'gold' }] },
  hear: { fit: true, bits: [...[8, 25, 42, 59, 76, 93].map((y): Bit => ({ p: [[20, y], [180, y]], w: 0.75, a: 'soft' })), ...EARS.map(([x]): Bit => ({ p: [[x, 8], [x, 93]], w: 0.75, a: 'soft' })), ...EARS.slice(1).map((q, i): Bit => { const o = EARS[i]!, l = Math.hypot(q[0] - o[0], q[1] - o[1]), u = [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; return { p: [[o[0] + u[0]! * 5, o[1] + u[1]! * 5], [q[0] - u[0]! * 5, q[1] - u[1]! * 5]], w: 1.4 }; }), { p: [[116, 6], [116, 95]], w: 2.6, a: 'gold' }, ...EARS.map(([x, y]): Bit => ({ p: ring(x, y, 5, 18), w: 1.5 }))] },
  photo: { fit: true, bits: [{ p: ring(100, 50, 44), w: 1.7 }, { p: ring(100, 50, 40), w: 0.75, a: 'soft' }, { p: [[95, 54], [118, 20]], w: 1.1 }, { p: [[100, 57], [124, 23]], w: 1.4 }, ...Array.from({ length: 54 }, (_, i): Bit => { const a = (i / 54) * 6.2832, r = 14 + ((i * 5) % 9); return { p: [[97 + Math.cos(a) * r, 55 + Math.sin(a) * r * 0.9], [100 + Math.cos(a) * 37, 50 + Math.sin(a) * 37]], w: 0.75, a: 'soft' }; })] },
};
const INK = rgb('#17181b'), GOLD = rgb('#f4b81c'), pen = { firm: new Loose(), soft: new Loose(), gold: new Loose() };
interface State { b: Record<View, Box>; see: Record<View, number>; paper: number }
const stateOf = (v: number): State => ({ b: TRIES[v]![1], see: { scan: 1, move: 1, hear: v === 3 ? 0 : 1, photo: v === 3 ? 0 : 1 }, paper: v ? 0 : 1 });
const between = (a: State, b: State, u: number): State => { const m = (x: number, y: number) => x + (y - x) * u; return { b: Object.fromEntries(VIEWS.map((x) => [x, a.b[x].map((n, i) => m(n, b.b[x][i]!))])) as unknown as Record<View, Box>, see: Object.fromEntries(VIEWS.map((x) => [x, m(a.see[x], b.see[x])])) as unknown as Record<View, number>, paper: m(a.paper, b.paper) }; };
function sketch(c: HTMLCanvasElement, s: State) {
  paint(c, (L, W, H) => {
    const M = 14, w = W - 2 * M, h = H - M - 30, end = H - 25;
    for (const x of VIEWS) {
      const [l, t, bw, bh] = s.b[x], X = M + (l / 100) * w, Y = M + (t / 100) * h, B = (bw / 100) * w, D = (bh / 100) * h; if (Y > end || s.see[x] < 0.02) continue; pen.firm.clear(); pen.soft.clear(); pen.gold.clear();
      /* what lies below the edge of the screen is cut off */
      const chain = (o: Loose, p: Pt[], wd: number) => { let open = false; for (let i = 1; i < p.length; i++) { const a = p[i - 1]!, b = p[i]!; if (a[1] > end && b[1] > end) { open = false; continue; } const cut = (q: Pt, r: Pt): Pt => (q[1] <= end ? q : [r[0] + ((q[0] - r[0]) * (end - r[1])) / (q[1] - r[1]), end]); if (!open) { const f = cut(a, b); o.move(f[0], f[1], wd); open = true; } const e = cut(b, a); o.line(e[0], e[1]); } };
      const r = 4, frame: Pt[] = [[X + r, Y], [X + B - r, Y], [X + B - 1, Y + 1], [X + B, Y + r], [X + B, Y + D - r], [X + B - 1, Y + D - 1], [X + B - r, Y + D], [X + r, Y + D], [X + 1, Y + D - 1], [X, Y + D - r], [X, Y + r], [X + 1, Y + 1], [X + r, Y]];
      if (s.paper > 0.5) for (let i = 1; i < frame.length; i++) { const a = frame[i - 1]!, b = frame[i]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11)); for (let k = 0; k < n; k++) chain(pen.firm, [[a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], [a[0] + ((b[0] - a[0]) * (k + 0.55)) / n, a[1] + ((b[1] - a[1]) * (k + 0.55)) / n]], 1.4); }
      else chain(pen.firm, frame, 1);
      const art = ART[x], kx = art.fit ? Math.min(B / 200, D / 100) : B / 200, ky = art.fit ? kx : D / 100, ox = X + (B - 200 * kx) / 2, oy = Y + (D - 100 * ky) / 2; const inner = { firm: 1 - s.paper };
      if (inner.firm > 0.02) for (const q of art.bits) chain(q.a ? pen[q.a] : pen.firm, q.p.map(([a, b]): Pt => [ox + a * kx, oy + b * ky]), q.w);
      const m: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0]; L.set('six-s', pen.soft.data, pen.soft.n, true); L.draw('six-s', { m, color: INK, alpha: 0.62 * s.see[x] * inner.firm, over: true, least: 0.5 }); L.set('six-g', pen.gold.data, pen.gold.n, true); L.draw('six-g', { m, color: GOLD, alpha: s.see[x] * inner.firm, over: true }); L.set('six-f', pen.firm.data, pen.firm.n, true); L.draw('six-f', { m, color: INK, alpha: s.see[x], over: true });
    }
    /* the 320 pictures as a ruler, right above the golden line */
    if (s.paper < 0.98) { pen.soft.clear(); for (let x = M; x <= W - M; x += 5) pen.soft.move(x, H - 19, 1).line(x, H - 6); L.set('six-r', pen.soft.data, pen.soft.n, true); L.draw('six-r', { m: [1, 0, 0, 1, 0, 0], color: INK, alpha: 0.55 * (1 - s.paper), over: true }); }
  });
}
function Six({ on, ghost }: { on: boolean; ghost: boolean }) {
  const [v, setV] = useState(5), cv = useRef<HTMLCanvasElement>(null), st = useRef<State>(stateOf(5));
  useEffect(() => { const c = cv.current!; const size = () => { const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } sketch(c, st.current); }; /* first drawn when it is seen: a canvas that waits below the window costs a long frame when it arrives */ const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { io.disconnect(); ro.observe(c); } }); io.observe(c); return () => { ro.disconnect(); io.disconnect(); }; }, []);
  useEffect(() => { const c = cv.current!, a = st.current, b = stateOf(v); if (!c.width) { st.current = b; return; } if (calmMotion()) { st.current = b; sketch(c, b); return; } let id = 0, t0 = 0; const step = (t: number) => { if (!t0) t0 = t; const u = Math.min(1, (t - t0) / 560), e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; st.current = u < 1 ? between(a, b, e) : b; sketch(c, st.current); if (u < 1) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id); }, [v]);
  return (
    <div className="me-six" data-on={on ? '' : undefined}>
      <div className="me-six-b" role="group" aria-label="The six versions of the ear viewer">{TRIES.map(([n, b], i) => (
        <button type="button" key={n} aria-pressed={i === v} aria-label={`Version ${i + 1}, ${n}`} disabled={ghost} onClick={() => setV(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setV(i); }}><svg viewBox="0 0 62 37" aria-hidden="true">{VIEWS.filter((x) => i !== 3 || x === 'scan' || x === 'move').map((x) => { const [l, t, w, h] = b[x]; return t < 100 && <path key={x} d={`M${1 + l * 0.6} ${1 + t * 0.35}h${w * 0.6}V${Math.min(36, 1 + (t + h) * 0.35)}h${-w * 0.6}Z`} strokeDasharray={i ? undefined : '3 2.4'} />; })}{i === 3 && <path d="M41.800 1v4.200M41.800 1h5.600v4.200M49 1h5.600v4.200M56.200 1h4.800v4.200" />}</svg></button>))}</div>
      <p className="me-six-n" aria-live="polite"><b>{v + 1}</b> {TRIES[v]![0]}{v < 5 ? <span>dropped</span> : <span>the last one</span>}</p>
      <div className="me-six-s" aria-hidden="true"><canvas ref={cv} />{v === 3 && <i className="me-six-t"><u /><u /><u /></i>}</div>
    </div>
  );
}

/* a file of its own, like on the first screen: the page does not wait for it */
const Grey = later(() => import('../cases/grey-button/Mini').then((m) => m.Mini));
const ROWS: Row[] = [
  { q: 'The experts need everything on one screen.', a: 'I find out what belongs together and join it. One slider moves 320 pictures and the mark on the chart.', links: [{ name: 'Ear viewer', href: '/case/zeiss', Logo: Zeiss, k: 'UX internship at ZEISS, 2024' }], side: 'l', pic: (on) => <Ear on={on} /> },
  { q: 'People ring IT, because a button is grey and nothing says why.', a: 'I let the button say what is missing, where, and who can do it.', links: [{ name: 'Grey button', href: '/case/grey-button', Logo: GreyButton, k: 'My own project, 2026' }], side: 'r', pic: (on) => <Grey done={on} /> },
  { q: 'We only believe it when it runs.', a: 'Six versions in six months at ZEISS, the first one on paper. And the grey button runs: press it.', links: [{ name: 'Try version 6', href: '/case/zeiss#tries', Logo: Zeiss, k: 'My rebuild, 2026. The original is at ZEISS.' }, { name: 'Press the grey button', href: '/run/grey-button', Logo: GreyButton, k: 'It runs in your browser.' }], side: 'l', pic: (on, ghost) => <Six on={on} ghost={ghost} /> },
];
/** `on`: the drawings may begin. In the laptop only the first two are drawn, the others lie below its edge */
export function Do({ on, ghost = false }: { on: boolean; ghost?: boolean }) {
  return (
    <>
      {ghost ? <p className="k-h c-h"><i className="me-cur" /><span>What I can do for your team</span></p> : <h2 className="k-h c-h">What I can do for your team</h2>}
      <ul>{ROWS.map((d, i) => (
        <li key={d.q} data-side={d.side} data-row="" data-wide={i === ROWS.length - 1 ? '' : undefined}>
          <div className="me-do-t">{ghost ? <p className="k-h me-do-q">{d.q}</p> : <h3 className="k-h me-do-q">{d.q}</h3>}<p className="me-do-a">{d.a}</p>{d.links.map((l) => <Link key={l.href} href={l.href} className="me-do-l" tabIndex={ghost ? -1 : undefined}><i aria-hidden="true"><l.Logo /></i><span><b>{l.name}</b><small>{l.k}</small></span></Link>)}</div>
          <div className="me-do-p">{(!ghost || i < 2) && d.pic(on, ghost)}</div>
        </li>))}</ul>
    </>
  );
}
