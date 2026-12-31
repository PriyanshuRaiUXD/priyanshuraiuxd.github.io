import { useEffect, useRef } from 'react';
import { calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Lines, Loose } from '../../ui/lines';
import { clamp, INK, line, mix, SECOND, smooth, type P } from './pen';
import { Src } from './sources';

/* 3,563 double checks in a hospital, one closed eye for each. In 36 of them
   both people really checked on their own: these open. The pointer opens
   others for a moment, they fall shut again. */
const COL = 95, N = 3563, D = 12.6, OPEN = [54, 80, 106, 166, 214, 521, 602, 633, 778, 861, 894, 931, 942, 1385, 1399, 1458, 1846, 1926, 1950, 1978, 1989, 2001, 2104, 2219, 2341, 2556, 2617, 2760, 2919, 3081, 3253, 3357, 3375, 3481, 3500, 3524], REAL = new Set(OPEN);
export function Checks() {
  const cv = useRef<HTMLCanvasElement>(null), gl = useRef<Lines | null>(null), [see, on] = useVisible<HTMLDivElement>(0.05), st = useRef({ t: 0, want: 0, key: '', x: -1, y: -1, col: COL, lift: new Map<number, number>(), shut: new Loose(), open: new Loose(), W: 0, H: 0 });
  const sec = useSticky<HTMLElement>((t, into) => { st.current.want = 0.3 * into ** 2 + 0.7 * t; });
  useEffect(() => { gl.current = Lines.on(cv.current!); return () => gl.current?.end(); }, []);
  const layout = (w: number, h: number) => { const col = w < 720 ? Math.round(Math.sqrt((N * w) / h)) : COL; const rows = Math.ceil(N / col), d = Math.min((w - 4) / col, (h - 8) / rows); return { col, d, x: (w - col * d) / 2, y: (h - rows * d) / 2 }; };
  /** an eye at x, y: o = 0 closed, 1 open; k = size of a cell against the drawing */
  const eye = (l: Loose, x: number, y: number, o: number, k: number, gx = 0, gy = 0) => {
    const a = mix(4.1, 5.4, o) * k, q = (top: number, w: number) => { for (let i = 0; i <= 6; i++) { const u = i / 6, X = x + (u * 2 - 1) * a, Y = y + (mix(-0.6, 0.3, o) + 2 * u * (1 - u) * top) * k; if (i) l.line(X, Y); else l.move(X, Y, w); } };
    q(mix(4, 6, o), mix(0.62, 0.9, o) * Math.max(0.7, k)); if (o > 0.05) { q(mix(4, -7.6, o), 1.25 * Math.max(0.7, k)); l.dot(x + gx * o * k, y - 0.4 * k + gy * o * k, 4.6 * k * o); }
  };
  useLoop(on, (_, dt) => {
    const s = st.current, c = cv.current!, L = gl.current; if (!L) return; const calm = calmMotion(); s.t += (s.want - s.t) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(s.want - s.t) < 1e-3) s.t = s.want;
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; let fresh = false; if (w !== s.W || h !== s.H) { s.W = w; s.H = h; L.size(w, h, d); fresh = true; }
    const g = layout(w, h), k = g.d / D, at = (i: number): P => [g.x + g.d * ((i % g.col) + 0.5), g.y + g.d * (Math.floor(i / g.col) + 0.5)];
    /* near the pointer they open, then they fall shut */
    if (s.x >= 0) { const r = 1.6, cx = (s.x - g.x) / g.d - 0.5, cy = (s.y - g.y) / g.d - 0.5; for (let a = Math.floor(cx - r); a <= cx + r + 1; a++) for (let b = Math.floor(cy - r); b <= cy + r + 1; b++) { const i = b * g.col + a; if (a < 0 || b < 0 || a >= g.col || i >= N || REAL.has(i)) continue; const v = clamp(1.35 - Math.hypot(a - cx, b - cy) / r); if (v > (s.lift.get(i) ?? 0)) s.lift.set(i, v); } }
    if (fresh) { s.shut.clear(); for (let i = 0; i < N; i++) { const [x, y] = at(i); eye(s.shut, x, y, 0, k); } const e = s.shut.n / N; for (let o = 0; o < s.shut.n; o++) { s.shut.data[o * 9 + 5] = Math.floor(o / e) / N; s.shut.data[o * 9 + 6] = 1 / N; } L.set('shut', s.shut.data, s.shut.n); }
    const p = clamp(s.t / 0.62), up = smooth(0.62, 0.86, s.t), key = `${p.toFixed(4)}:${up.toFixed(3)}:${s.x.toFixed(0)}:${s.y.toFixed(0)}`; if (!fresh && key === s.key && !s.lift.size) return; s.key = key;
    s.open.clear(); L.clear(); const drawn = p * N, off: number[] = [];
    for (const [j, i] of OPEN.entries()) if (i < drawn) { const [x, y] = at(i), o = line(j * 0.012, j * 0.012 + 0.5, up), dx = s.x >= 0 ? s.x - x : 0, dy = s.x >= 0 ? s.y - y : 0, l = Math.hypot(dx, dy) || 1, m = Math.min(1.6, l / 60); if (o > 0.02) off.push(i); else continue; eye(s.open, x, y, o, k * mix(1, 1.16, o), (dx / l) * m, (dy / l) * m * 0.6); }
    for (const [i, v] of s.lift) { if (i < drawn) { const [x, y] = at(i); off.push(i); eye(s.open, x, y, v * v * (3 - 2 * v), k); } const n = v - dt / 0.32; if (n <= 0) s.lift.delete(i); else s.lift.set(i, n); }
    /* all closed eyes at once, without those that are open right now */
    off.sort((a, b) => a - b); off.push(N); const e = s.shut.n / N; let from = 0; for (const i of off) { if (i > from) L.draw('shut', { m: [1, 0, 0, 1, 0, 0], color: SECOND, least: 0.9, thick: 1.35, p: p >= 1 ? 2 : p, from: from * e, to: i * e }); from = i + 1; }
    if (s.open.n) { L.set('open', s.open.data, s.open.n, true); L.draw('open', { m: [1, 0, 0, 1, 0, 0], color: INK, over: true }); }
  });
  useEffect(() => { const c = cv.current!, move = (e: PointerEvent) => { const b = c.getBoundingClientRect(); st.current.x = e.clientX - b.left; st.current.y = e.clientY - b.top; }, out = () => { st.current.x = -1; st.current.y = -1; }; c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); c.addEventListener('pointerleave', out); return () => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerdown', move); c.removeEventListener('pointerleave', out); }; }, []);
  return (
    <section ref={sec} id="checks" data-part="One in a hundred" className="fe-checks">
      <div ref={see} className="fe-checks-s">
        <div><h2 className="k-h c-h">Only 36 of 3,563 checks were independent.</h2><p>Researchers watched nurses in one children’s hospital check medicines twice, as the rules required. In these <b>36</b> cases, both really checked on their own. <Src of="hospital" /></p></div>
        <canvas ref={cv} role="img" aria-label="3,563 small closed eyes in rows. 36 of them open." />
        <ul>
          <li>The required checks had no clear link with fewer errors. Whether independent ones would help, the study can’t say: they were almost never done.</li>
          <li>In a small simulation, two nurses always found a wrong vial, one alone in about half the cases. Two still missed a wrong dose in two of three cases. <Src of="vial" /></li>
          <li>In two lab experiments the second checker made less effort when they could see the first one’s verdict. Two were still better than one. <Src of="second" /></li>
        </ul>
      </div>
    </section>
  );
}
