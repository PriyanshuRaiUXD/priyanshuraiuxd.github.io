import { HEALTHY, moves } from './sound';
import { engrave } from './engraving';
import { HAMMER, skin, sway, X0, X1 } from './scan';

/* THE LAST LOOP: three plans, one inside the other, drawn like an
   architect draws. Everything is measured in metres and computed, nothing is
   filled: what lies behind a body is really cut away, with a small gap, so the
   drawing works on every ground. All lines of one pen become ONE path. */
type P = [number, number];
export type Box = [number, number, number, number];
const { PI, sin, cos, hypot, abs, min, max, round, floor, ceil, atan2 } = Math, TAU = PI * 2;
const rnd = (i: number) => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ── shapes ────────────────────────────────────────────────────────────── */
const box = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const oval = (x: number, y: number, a: number, b = a, n = 28, from = 0, to = TAU): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(from, to, i / n); return [x + cos(t) * a, y + sin(t) * b] as P; });
const rbox = (x: number, y: number, w: number, h: number, r: number, n = 4): P[] => [[x + w - r, y + r, -PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, PI / 2], [x + r, y + r, PI]].flatMap(([a, b, t]) => oval(a!, b!, r, r, n, t!, t! + PI / 2));
/** a soft line through all points */
function soft(q: P[], shut = true, n = 5): P[] {
  const L = q.length, at = (i: number) => (shut ? q[(i + L) % L]! : q[max(0, min(L - 1, i))]!), out: P[] = [];
  for (let i = 0; i < (shut ? L : L - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v); out.push([f(0), f(1)]); } }
  if (!shut) out.push(q[L - 1]!); return out;
}
const side = (q: P[], w: (t: number) => number): P[] => q.map((p, i) => { const a = q[max(0, i - 1)]!, b = q[min(q.length - 1, i + 1)]!, l = hypot(b[0] - a[0], b[1] - a[1]) || 1, d = w(i / (q.length - 1)); return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d]; });
/** an arm, a leg, a cable: a soft line with a body */
function limb(q: P[], w: number[], n = 5): P[] {
  const c = soft(q, false, n), f = (t: number) => { const k = min(w.length - 1.001, t * (w.length - 1)), i = floor(k); return mix(w[i]!, w[i + 1]!, k - i); }, z = c[c.length - 1]!, y = c[c.length - 2]!, a = atan2(z[1] - y[1], z[0] - y[0]), r = w[w.length - 1]!;
  return [...side(c, f), ...oval(z[0], z[1], r, r, 6, a + PI / 2, a - PI / 2), ...side(c, (t) => -f(t)).reverse()];
}
function hull(q: P[]): P[] { const s = [...q].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (v: P[]) => { const h: P[] = []; for (const p of v) { while (h.length > 1) { const a = h[h.length - 2]!, b = h[h.length - 1]!; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; }; return [...half(s), ...half([...s].reverse())]; }
const inside = (q: P[], x: number, y: number) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i]!, b = q[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

/* ── the sheet ─────────────────────────────────────────────────────────── */
/** 0 = tone (hatching), 1 to 4 = the pens, 5 to 7 = the golden line */
type Pen = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const PENS = [0.6, 0.6, 0.9, 1.3, 2, 1.2, 3, 2];
class Sheet {
  d = ['', '', '', '', '', '', '', ''];
  /** single strokes shorter than this are dropped, they look like dirt */
  crumb = 0.25;
  private m = [1, 0, 0, 1, 0, 0]; private over: { q: P[]; b: Box }[] = [];
  /** k = units for one metre, x and y = what lies in the upper left corner, win = where the drawing ends */
  constructor(readonly k: number, x: number, y: number, private win: Box = [-420, -300, 1620, 960], private gap = 2.2) { this.m = [k, 0, 0, k, -x * k, -y * k]; }
  /** draw in the coordinates of a thing that stands at x, y and is turned by a */
  at(x: number, y: number, a: number, f: () => void, flip = 1) {
    const o = this.m, [A, B, C, D, E, F] = o as [number, number, number, number, number, number], c = cos(a), s = sin(a);
    this.m = [A * c * flip + C * s * flip, B * c * flip + D * s * flip, C * c - A * s, D * c - B * s, A * x + C * y + E, B * x + D * y + F]; f(); this.m = o;
  }
  /** a small drawing of its own: k times as large, with its 0, 0 at x, y */
  scale(x: number, y: number, k: number, f: () => void) { const o = this.m; this.m = [k, 0, 0, k, x, y]; f(); this.m = o; }
  /** draw in the units of the sheet */
  flat(f: () => void) { this.scale(0, 0, 1, f); }
  to = (p: P): P => { const m = this.m as [number, number, number, number, number, number]; return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; };
  line(pen: Pen, q: P[], shut = false) { const u = q.map(this.to); if (shut && u.length) u.push(u[0]!); this.cut(pen, u); return this; }
  /** nothing that is drawn later will be seen here */
  hide(q: P[], gap = this.gap) {
    const u = q.map(this.to).filter((p, i, a) => { const b = a[(i + 1) % a.length]!; return hypot(p[0] - b[0], p[1] - b[1]) > 0.05; }), n = u.length; if (n < 3) return this;
    let area = 0; u.forEach((p, i) => { const b = u[(i + 1) % n]!; area += p[0] * b[1] - b[0] * p[1]; }); const s = area > 0 ? gap : -gap;
    const g = u.map((p, i): P => { const a = u[(i + n - 1) % n]!, b = u[(i + 1) % n]!, l1 = hypot(p[0] - a[0], p[1] - a[1]), l2 = hypot(b[0] - p[0], b[1] - p[1]), x1 = (p[1] - a[1]) / l1, y1 = (a[0] - p[0]) / l1, x2 = (b[1] - p[1]) / l2, y2 = (p[0] - b[0]) / l2, k = s / max(0.5, 1 + x1 * x2 + y1 * y2); return [p[0] + (x1 + x2) * k, p[1] + (y1 + y2) * k]; });
    const X = g.map((p) => p[0]), Y = g.map((p) => p[1]); this.over.push({ q: g, b: [min(...X), min(...Y), max(...X), max(...Y)] }); return this;
  }
  /** a line on top of everything, with paper on both sides */
  top(pen: Pen, q: P[], w: number) { this.line(pen, q); return this.hide([...side(q, () => w), ...side(q, () => -w).reverse()], 0); }
  /** a thing with an outline: first what is on it, then the outline, then it hides the rest */
  body(pen: Pen, q: P[], on?: () => void, gap?: number) { on?.(); this.line(pen, q, true); return this.hide(q, gap); }
  /** parallel lines in a shape. Angle and distance belong to the sheet, so neighbours fit. */
  hatch(q: P[], step = 4, a = -PI / 4, pen: Pen = 0) {
    const u = q.map(this.to), c = cos(a), s = sin(a), r = u.map(([x, y]): P => [x * c + y * s, y * c - x * s]), Y = r.map((p) => p[1]);
    for (let y = ceil(min(...Y) / step) * step; y < max(...Y); y += step) { const x: number[] = []; r.forEach((p, i) => { const b = r[(i + 1) % r.length]!; if (p[1] > y !== b[1] > y) x.push(p[0] + ((b[0] - p[0]) * (y - p[1])) / (b[1] - p[1])); }); x.sort((m, n) => m - n); for (let i = 0; i + 1 < x.length; i += 2) this.cut(pen, [[x[i]! * c - y * s, x[i]! * s + y * c], [x[i + 1]! * c - y * s, x[i + 1]! * s + y * c]]); }
    return this;
  }
  /** light comes from the upper left: a thing h metres high throws this shade on the floor */
  shade(q: P[], h: number, step = 3.6) { const u = q.map(this.to), d = h * this.k * 0.3; this.flat(() => this.hatch(hull([...u, ...u.map(([x, y]): P => [x + d, y + d * 0.8])]), step)); return this; }
  private cut(pen: Pen, u: P[]) {
    const [wx, wy, wX, wY] = this.win, U = u.map((p) => p[0]), V = u.map((p) => p[1]), ax = min(...U), aX = max(...U), ay = min(...V), aY = max(...V), near = this.over.filter(({ b }) => aX > b[0] && ax < b[2] && aY > b[1] && ay < b[3]); let out = '', px = NaN, py = NaN; const n1 = (v: number) => String(round(v * 10) / 10);
    for (let i = 1; i < u.length; i++) {
      const a = u[i - 1]!, b = u[i]!, dx = b[0] - a[0], dy = b[1] - a[1], x0 = min(a[0], b[0]), x1 = max(a[0], b[0]), y0 = min(a[1], b[1]), y1 = max(a[1], b[1]); if (x1 < wx || x0 > wX || y1 < wy || y0 > wY) continue;
      let t0 = 0, t1 = 1; for (const [p, q] of [[-dx, a[0] - wx], [dx, wX - a[0]], [-dy, a[1] - wy], [dy, wY - a[1]]] as const) { if (p < 0) t0 = max(t0, q / p); else if (p > 0) t1 = min(t1, q / p); } if (t0 >= t1) continue;
      let see: P[] = [[t0, t1]];
      for (const { q, b: bb } of near) {
        if (!see.length) break; if (x1 < bb[0] || x0 > bb[2] || y1 < bb[1] || y0 > bb[3]) continue;
        const ts = [t0, t1]; for (let k = 0, j = q.length - 1; k < q.length; j = k++) { const c = q[j]!, e = q[k]!, ex = e[0] - c[0], ey = e[1] - c[1], den = dx * ey - dy * ex; if (abs(den) < 1e-9) continue; const t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / den, v = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / den; if (t > t0 && t < t1 && v >= 0 && v <= 1) ts.push(t); }
        ts.sort((m, n) => m - n); for (let k = 1; k < ts.length; k++) { const s = ts[k - 1]!, e = ts[k]!, m = (s + e) / 2; if (e - s > 1e-6 && inside(q, a[0] + dx * m, a[1] + dy * m)) see = see.flatMap(([f, g]): P[] => { const r: P[] = []; if (f < s) r.push([f, min(g, s)]); if (g > e) r.push([max(f, e), g]); if (g <= s || f >= e) return [[f, g]]; return r; }); }
      }
      for (const [s, e] of see) { if ((e - s) * (abs(dx) + abs(dy)) < this.crumb && u.length < 4) continue; const sx = a[0] + dx * s, sy = a[1] + dy * s, ex = a[0] + dx * e, ey = a[1] + dy * e; if (!(abs(sx - px) + abs(sy - py) <= 0.02)) out += `M${n1(sx)} ${n1(sy)}`; out += `L${n1(ex)} ${n1(ey)}`; px = ex; py = ey; }
    }
    this.d[pen] += out;
  }
}
/** walls: rectangles that melt into one body, with openings. x0, y0, x1, y1 */
function walls(s: Sheet, solid: Box[], open: Box[], pen: Pen, step = 0) {
  const uq = (v: number[]) => [...new Set(v.map((x) => round(x * 1000) / 1000))].sort((a, b) => a - b), all = [...solid, ...open], xs = uq(all.flatMap((r) => [r[0], r[2]])), ys = uq(all.flatMap((r) => [r[1], r[3]]));
  const at = (r: Box, x: number, y: number) => x > r[0] && x < r[2] && y > r[1] && y < r[3], on = (i: number, j: number) => { if (i < 0 || j < 0 || i > xs.length - 2 || j > ys.length - 2) return false; const x = (xs[i]! + xs[i + 1]!) / 2, y = (ys[j]! + ys[j + 1]!) / 2; return solid.some((r) => at(r, x, y)) && !open.some((r) => at(r, x, y)); };
  for (let j = 0; j < ys.length; j++) { let a = -1; for (let i = 0; i < xs.length; i++) { const e = on(i, j - 1) !== on(i, j); if (e && a < 0) a = i; if (!e && a >= 0) { s.line(pen, [[xs[a]!, ys[j]!], [xs[i]!, ys[j]!]]); a = -1; } } }
  for (let i = 0; i < xs.length; i++) { let a = -1; for (let j = 0; j < ys.length; j++) { const e = on(i - 1, j) !== on(i, j); if (e && a < 0) a = j; if (!e && a >= 0) { s.line(pen, [[xs[i]!, ys[a]!], [xs[i]!, ys[j]!]]); a = -1; } } }
  if (step) for (let j = 0; j < ys.length - 1; j++) { let a = -1; for (let i = 0; i < xs.length; i++) { const e = on(i, j); if (e && a < 0) a = i; if (!e && a >= 0) { s.hatch(box(xs[a]!, ys[j]!, xs[i]! - xs[a]!, ys[j + 1]! - ys[j]!), step); a = -1; } } }
}

/* ── things that stand in both plans, in metres. fine = close enough to see the small parts ── */
interface Who { /** 0 short, 1 bun, 2 bald, 3 long */ hair?: number; arms?: [P[], P[]]; legs?: 'walk' | 'sit' | 'none'; coat?: boolean; lean?: number }
/** somebody seen from above, looking up the sheet */
function person(s: Sheet, x: number, y: number, a: number, { hair = 0, arms = [[[-0.2, 0.02], [-0.27, -0.12], [-0.17, -0.3]], [[0.2, 0.02], [0.27, -0.12], [0.17, -0.3]]], legs = 'none', coat = false, lean = 0 }: Who = {}) {
  const f = s.k > 100;
  s.at(x, y, a, () => {
    s.at(0, -lean, 0, () => {
      const H = soft([[0, -0.1], [0.05, -0.088], [0.075, -0.035], [0.078, 0.03], [0.052, 0.088], [0, 0.104], [-0.052, 0.088], [-0.078, 0.03], [-0.075, -0.035], [-0.05, -0.088]]);
      if (f && hair === 2) { for (const r of [0.72, 0.86]) s.line(1, oval(0, 0, 0.078 * r, 0.102 * r, 24, 0.1, PI - 0.1)); s.line(1, oval(-0.018, -0.03, 0.024, 0.03, 8, PI, PI * 1.5)); }
      else if (f) for (let i = 0; i < 30; i++) { const t = (i / 30) * TAU, front = max(0, -sin(t)), r0 = [0.12, 0.42, 0.62][i % 3]!, r1 = 0.95 - 0.26 * front ** 3; s.line(1, Array.from({ length: 6 }, (_, k): P => { const r = mix(r0, r1, k / 5), u = t + 0.5 * (r - 0.4); return [0.01 + cos(u) * 0.076 * r - 0.01 * r, 0.03 + sin(u) * 0.101 * r - 0.03 * r]; })); }
      if (hair === 1) s.body(f ? 2 : 1, oval(0, 0.118, 0.036, 0.032, 16), f ? () => { s.line(1, oval(0, 0.118, 0.022, 0.018, 12, 0.6, 5.4)); s.line(1, oval(0, 0.118, 0.01, 0.008, 8)); } : undefined, f ? 1.5 : 0.8);
      s.body(f ? 3 : 2, H, undefined, f ? 1.6 : 1);
      if (f) { for (const m of [-1, 1]) s.body(2, soft([[m * 0.074, -0.022], [m * 0.09, -0.026], [m * 0.094, 0.002], [m * 0.078, 0.018]]), undefined, 1.4); s.line(2, [[-0.016, -0.098], [-0.007, -0.119], [0.007, -0.119], [0.016, -0.098]]); }
      if (hair === 3) s.body(f ? 2 : 1, soft([[-0.075, -0.02], [-0.098, 0.06], [-0.075, 0.15], [0, 0.17], [0.075, 0.15], [0.098, 0.06], [0.075, -0.02], [0, 0.0]]), f ? () => { for (let i = -4; i < 5; i++) s.line(1, soft([[i * 0.015, 0.08], [i * 0.019, 0.12], [i * 0.0165, 0.155]], false, 3)); } : undefined, 1);
    });
    arms.forEach((q, i) => {
      const m = i ? 1 : -1, w = q[q.length - 1]!, e = q[q.length - 2]!, t = atan2(w[1] - e[1], w[0] - e[0]) + PI / 2; if (!q.length) return;
      if (f) s.at(w[0], w[1], t, () => { const q2 = soft([[-0.028, 0.02], [-0.04, -0.04], [-0.038, -0.085], [-0.034, -0.142], [-0.02, -0.152], [-0.011, -0.168], [0.003, -0.172], [0.012, -0.16], [0.024, -0.15], [0.032, -0.128], [0.036, -0.08], [0.036, -0.03], [0.028, 0.02]]); s.body(2, limb([[0.026, -0.02], [0.052, -0.062], [0.058, -0.1]], [0.014, 0.013, 0.009]), undefined, 1.2); s.body(2, q2, () => { for (const [a0, b0] of [[-0.02, -0.145], [-0.003, -0.158], [0.014, -0.15]]) s.line(1, [[a0!, -0.082], [a0!, b0!]]); }, 1.6); }, -m);
      s.body(f ? 2 : 1, limb(q, f ? [0.066, 0.05, 0.036] : [0.07, 0.055, 0.045], f ? 6 : 3), f ? () => { s.at(w[0], w[1], t, () => { s.line(1, [[-0.04, 0.03], [0.04, 0.03]]); s.line(1, [[-0.038, 0.012], [0.038, 0.012]]); }); s.at(e[0], e[1], t, () => { for (const k of [-0.03, -0.008, 0.014]) s.line(1, soft([[-m * 0.052, k], [-m * 0.02, k - 0.012], [m * 0.012, k - 0.004]], false, 3)); }); } : undefined, f ? 2 : 1);
    });
    const T = soft([[-0.232, 0.015], [-0.2, -0.062], [-0.1, -0.092], [0, -0.088], [0.1, -0.092], [0.2, -0.062], [0.232, 0.015], [0.2, 0.09], [0.1, 0.122], [0, 0.128], [-0.1, 0.122], [-0.2, 0.09]]);
    if (legs === 'walk') for (const m of [-1, 1]) s.body(f ? 2 : 1, soft([[m * 0.09 - 0.045, -m * 0.12 + 0.1], [m * 0.09 - 0.05, -m * 0.12 - 0.08], [m * 0.09, -m * 0.12 - 0.15], [m * 0.09 + 0.05, -m * 0.12 - 0.08], [m * 0.09 + 0.045, -m * 0.12 + 0.1]]), undefined, 1);
    s.body(f ? 3 : 2, T, f ? () => {
      s.line(1, oval(0, 0.02, 0.1, 0.108, 24, -0.4, PI + 0.4)); s.line(1, oval(0, 0.02, 0.116, 0.112, 24, 0.05, PI - 0.05));
      for (const m of [-1, 1]) { s.line(1, soft([[m * 0.1, -0.01], [m * 0.15, -0.012], [m * 0.17, -0.02]], false)); for (const k of [0, 1, 2]) s.line(1, soft([[m * (0.1 + k * 0.03), 0.112 - k * 0.012], [m * (0.115 + k * 0.026), 0.085 - k * 0.012], [m * (0.118 + k * 0.026), 0.055 - k * 0.01]], false, 3)); } if (coat) s.line(1, [[0, 0.128], [0, 0.1]]);
    } : undefined, f ? 2 : 1);
    if (legs === 'sit') for (const m of [-1, 1]) { s.body(f ? 2 : 1, soft([[m * 0.115 - 0.05, -0.5], [m * 0.115 - 0.046, -0.62], [m * 0.115, -0.68], [m * 0.115 + 0.046, -0.62], [m * 0.115 + 0.05, -0.5]]), undefined, 1); s.body(f ? 2 : 1, limb([[m * 0.1, 0], [m * 0.12, -0.25], [m * 0.115, -0.47]], [0.09, 0.08, 0.066]), undefined, 1); }
  });
}
/** a swivel chair; its back is at the bottom of the sheet */
function swivel(s: Sheet, x: number, y: number, a: number) {
  const f = s.k > 100;
  s.at(x, y, a, () => {
    s.body(f ? 3 : 1, limb([[-0.2, 0.2], [0, 0.265], [0.2, 0.2]], [0.028, 0.034, 0.028]), f ? () => s.line(1, soft([[-0.19, 0.2], [0, 0.26], [0.19, 0.2]], false)) : undefined, 1.2);
    if (f) for (const m of [-1, 1]) s.body(2, rbox(m * 0.27 - 0.03, -0.12, 0.06, 0.26, 0.028), () => s.line(1, [[m * 0.27, -0.08], [m * 0.27, 0.1]]));
    s.body(f ? 2 : 1, rbox(-0.235, -0.24, 0.47, 0.46, 0.09), f ? () => s.line(1, rbox(-0.215, -0.22, 0.43, 0.42, 0.075), true) : undefined, 1.2);
    if (f) for (let i = 0; i < 5; i++) s.at(0, 0, (i / 5) * TAU + 0.3, () => { s.body(2, oval(0, -0.32, 0.026, 0.03, 12)); s.body(1, [[-0.018, -0.05], [-0.011, -0.31], [0.011, -0.31], [0.018, -0.05]]); });
  });
}
const chair = (s: Sheet, x: number, y: number, a: number) => s.at(x, y, a, () => { s.body(1, rbox(-0.23, 0.17, 0.46, 0.07, 0.03, 2), undefined, 0.8); s.body(1, rbox(-0.24, -0.24, 0.48, 0.44, 0.06, 2), undefined, 1); });
/** hinge, direction of the closed leaf, direction in which it opens */
function door(s: Sheet, x: number, y: number, [cx, cy]: P, [ox, oy]: P, w = 0.9) {
  const f = s.k > 100, A = atan2(oy, ox), B = atan2(cy, cx), d = atan2(sin(B - A), cos(B - A)), t = 0.045;
  s.body(f ? 3 : 2, [[x, y], [x + ox * w, y + oy * w], [x + ox * w + cx * t, y + oy * w + cy * t], [x + cx * t, y + cy * t]], undefined, 1);
  if (f) s.at(x + ox * (w - 0.07), y + oy * (w - 0.07), atan2(cy, cx), () => s.line(2, [[-0.05, 0], [-0.05, -0.0], [0.1, 0], [0.1, 0.09]]));
  s.line(1, oval(x, y, w, w, 24, A, A + d));
}
/** a window in a wall that runs from x to x + w (or down, when up is set) */
function pane(s: Sheet, x: number, y: number, w: number, t: number, up = false) {
  const q = (a: number, b: number): P => (up ? [x + b, y + a] : [x + a, y + b]), f = s.k > 100;
  s.line(f ? 2 : 1, [q(0, 0), q(w, 0)]).line(f ? 2 : 1, [q(0, t), q(w, t)]);
  for (const v of f ? [0.42, 0.5, 0.58] : [0.5]) s.line(1, [q(0, t * v), q(w, t * v)]);
  if (f) for (const v of [0, 0.5, 1]) { const c = q(mix(0.03, w - 0.03, v), t / 2); s.body(2, box(c[0] - (up ? 0.045 : 0.03), c[1] - (up ? 0.03 : 0.045), up ? 0.09 : 0.06, up ? 0.06 : 0.09), undefined, 0.5); }
}
/** a tree or a bush as an architect sets it into a plan */
function tree(s: Sheet, x: number, y: number, r: number, seed = 1) {
  const n = max(9, round(r * 7) + 6), k = r * s.k, q: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.25 * rnd(seed + i), R = r * (0.88 + 0.16 * rnd(seed * 3 + i)), b = ((i + 1) / n) * TAU + 0.25 * rnd(seed + ((i + 1) % n)), S = r * (0.88 + 0.16 * rnd(seed * 3 + ((i + 1) % n))), p: P = [x + cos(a) * R, y + sin(a) * R], z: P = [x + cos(b) * S, y + sin(b) * S], m = (a + b) / 2, c: P = [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2], h = hypot(z[0] - p[0], z[1] - p[1]) / 2; q.push(...oval(c[0], c[1], h, h, s.k > 100 ? 6 : 5, m - PI / 2, m + PI / 2).slice(0, -1)); }
  s.body(k > 60 && s.k > 100 ? 2 : 1, q, () => {
    if (k < 9) return; const arms = k > 26 ? 7 : 5;
    for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU + rnd(seed + 40 + i) * 0.7, L = r * (0.62 + 0.24 * rnd(seed + 50 + i)), w = 0.16 * (rnd(seed + 60 + i) - 0.5), pt = (t: number, o = 0): P => [x + cos(a + w * t * 4 + o) * L * t, y + sin(a + w * t * 4 + o) * L * t]; s.line(1, [pt(0), pt(0.35), pt(0.7), pt(1)]); if (k > 26) for (const [t, o] of [[0.45, 0.42], [0.62, -0.36], [0.78, 0.26]] as const) s.line(0, [pt(t), pt(t + 0.24, o)]); }
    if (k > 26) for (let j = 1; j < 4; j++) for (let i = 0; i < 8; i++) { const a = -0.35 + i * 0.27 + rnd(seed + j * 9 + i) * 0.1, R = r * (0.93 - j * 0.13); s.line(0, oval(x + cos(a) * R, y + sin(a) * R, r * 0.085, r * 0.085, s.k > 100 ? 5 : 3, a - 1.3, a + 1.3)); }
  }, 1.4);
}
/** a plant in a pot, leaf by leaf, the upper leaves first */
function plant(s: Sheet, x: number, y: number, r: number, seed: number) {
  const f = s.k > 100, n = f ? 15 : 8;
  for (let i = 0; i < n; i++) s.at(x, y, i * 2.4 + rnd(seed + i) * 0.5, () => { const L = r * mix(0.5, 1, i / n), w = r * 0.15, b = 0.1 * r * (rnd(seed + 20 + i) - 0.5); s.body(f ? 2 : 1, soft([[0, -r * 0.04], [w * 0.8, -L * 0.35], [w + b, -L * 0.62], [b * 2, -L], [-w + b, -L * 0.62], [-w * 0.8, -L * 0.35]]), f ? () => { s.line(1, soft([[0, -L * 0.1], [b * 0.6, -L * 0.5], [b * 1.8, -L * 0.94]], false)); for (const m of [-1, 1]) for (const k of [0.35, 0.52, 0.68]) s.line(0, [[b * k, -L * k], [b * k + m * w * 0.66, -L * (k + 0.12)]]); } : undefined, f ? 1.4 : 0.7); });
  s.body(f ? 2 : 1, oval(x, y, r * 0.46, r * 0.46, 26), f ? () => s.line(1, oval(x, y, r * 0.4, r * 0.4, 26)) : undefined);
}

/* ── 1 the screen, 30 cm ───────────────────────────────────────────────── */
const TONE = 142, F = (TONE - 1) / 319, PX = 997, SEC: Box = [26, 68, 780, 462], COL = { x: 820, w: 354, h: 147.4, y: [68, 225.3, 382.6] as [number, number, number] };
const secX = (f: number) => SEC[0] + f * SEC[2], secY = (f: number, d = 0) => SEC[1] + skin(f) * SEC[3] + d * sway(f) * SEC[3] * 0.105;
const chX = (f: number) => 864 + f * 301.2, moveY = (m: number) => 204 - m * 93.5, 
  /* the upper part of the form, -10 to 30 dB: so one octave is as wide as 20 dB is high, as the norm wants it */
  dbY = (v: number) => 238 + ((v + 10) / 40) * 122;
const AIR = [5, 5, 0, 5, 5, 10], BONE = [null, 5, 0, 0, 5, null], heardAt = (f: number) => { const i = min(4, floor(f * 5)); return mix(AIR[i]!, AIR[i + 1]!, f * 5 - i); };
const HAND = 210 + F * 964, GY = 546;
/** the one position, as one line: control, photo, audiogram, mobility, eardrum */
const POSITION = (): P[] => { const r = 7, e = secY(X1); return [[HAND, 566], [HAND, GY + r], ...oval(HAND + r, GY + r, r, r, 5, PI, PI * 1.5), ...oval(PX - r, GY - r, r, r, 5, PI / 2, 0), [PX, e + r], ...oval(PX - r, e + r, r, r, 5, 0, -PI / 2), ...Array.from({ length: 91 }, (_, i): P => { const f = mix(X1, X0, i / 90); return [secX(f), secY(f)]; })]; };
function drawScreen() {
  const s = new Sheet(1, 0, 0, [-4, -4, 1204, 664], 2);
  s.line(4, rbox(2, 2, 1196, 656, 15, 6), true).line(1, rbox(12, 12, 1176, 636, 6), true);
  s.line(1, [[26, 57], [1174, 57]]);
  for (const [x, w, on] of [[934, 146, 78], [1092, 82, 42]] as const) { s.line(1, rbox(x, 24, w, 24, 12, 6), true); s.line(2, rbox(x + 3, 27, on, 18, 9, 6), true); }
  s.line(2, rbox(28, 25, 20, 20, 3), true); s.line(2, soft([[34, 40], [33, 33], [38, 29.5], [43, 33], [41, 37], [38.5, 41]], false));
  /* the section, line by line, as the machine draws it */
  s.line(1, rbox(...SEC, 4), true);
  const [bx, by, bw, bh] = SEC, n = 229, st = bw / n, up = (pen: Pen, x: number, a: number, b: number) => { s.line(pen, [[x, a], [x, min(b, by + bh - 4)]]); };
  for (let i = 1; i < n - 1; i++) {
    const f = (i + 0.5) / n, x = bx + i * st + st / 2, k = i * 97;
    if (f < 0.087 || f > 0.825) { const y = by + max(0.03, f < 0.5 ? 0.1 + 3.6 * (f - 0.02) : 0.115 + 1.95 * (f - 0.845)) * bh + 7 * rnd(k); up(4, x, y, y + bh * (0.024 + 0.014 * rnd(k + 1))); for (let j = 0; j < 10; j++) { const q = y + bh * (0.052 + j * 0.034 + 0.02 * rnd(k + j + 2)); if (rnd(k + j * 7) > 0.16 + j * 0.088 && q < by + bh - 8) up(j < 3 ? 2 : j < 6 ? 1 : 0, x, q, q + 7.5 - j * 0.5); } continue; }
    const y = secY(f), t = (0.0125 + 0.004 * sin(f * 21)) * bh, ham = Math.exp(-(((f - HAMMER) / 0.03) ** 2));
    up(4, x, y - t, y + t);
    if (ham > 0.1) { up(4, x, y + t * 1.5, y + t * 1.5 + ham * 0.1 * bh); for (let j = 0; j < 6; j++) if (rnd(k + j + 9) > 0.28) up(j < 3 ? 2 : 1, x, y + t * 2.2 + ham * 0.105 * bh + j * 10, y + t * 2.2 + ham * 0.105 * bh + j * 10 + 5); }
    else for (let j = 0; j < 5; j++) { const q = y + t + bh * (0.02 + 0.018 * j + 0.008 * rnd(k + j + 60)); if (rnd(k + j + 70) > 0.3 + 0.13 * j) up(j < 2 ? 2 : j < 3 ? 1 : 0, x, q, q + 5.6 - 0.8 * j); }
    const g = by + (0.925 - 0.05 * sin((f - 0.1) * 3.4)) * bh; if (g > y + bh * 0.24 && rnd(k + 800) > 0.18) { up(2, x, g, g + 6); if (rnd(k + 810) > 0.42) up(0, x, g + 10, g + 14); }
  }
  /* how far it swings at this tone */
  for (const [d, pen] of [[0.9, 1], [0.6, 0], [0.3, 0]] as const) for (const m of [-d, d]) s.line(pen, Array.from({ length: 81 }, (_, i): P => { const f = mix(X0, X1, i / 80); return [secX(f), secY(f, m) + (m > 0 ? 7 : -7) * min(1, abs(m) * sway(f) * 8)]; }));
  /* three small views */
  for (const y of COL.y) { s.line(1, rbox(COL.x, y, COL.w, COL.h, 4), true); s.line(2, [[1159, y + 9], [1165, y + 9], [1165, y + 15]]).line(2, [[1158, y + 22], [1152, y + 22], [1152, y + 16]]).line(1, [[1165, y + 9], [1152, y + 22]]); }
  s.line(2, [[858, 204], [1166, 204]]); for (let i = 0; i <= 94; i++) s.line(0, [[chX(i / 94), 203], [chX(i / 94), moveY(moves(i / 94, HEALTHY)) + 2]]); s.line(3, Array.from({ length: 121 }, (_, i): P => [chX(i / 120), moveY(moves(i / 120, HEALTHY))]));
  for (const v of [0.25, 0.5, 0.75, 1]) s.line(1, [[852, moveY(v)], [858, moveY(v)]]); for (let i = 0; i < 6; i++) { s.line(1, [[chX(i / 5), 204], [chX(i / 5), 209]]); s.line(1, [[chX(i / 5), 360], [chX(i / 5), 365]]); }
  s.hatch(box(864, dbY(-10), 301, dbY(20) - dbY(-10)), 5); for (const v of [0, 20]) s.line(1, [[858, dbY(v)], [1166, dbY(v)]]); for (const v of [-10, 10, 30]) s.line(1, [[852, dbY(v)], [858, dbY(v)]]);
  AIR.forEach((d, i) => { s.body(3, oval(chX(i / 5), dbY(d), 4.6), undefined, 0.5); const b = BONE[i]; if (b !== null) s.line(1, [[chX(i / 5) - 5, dbY(b!) - 5], [chX(i / 5) - 12, dbY(b!)], [chX(i / 5) - 5, dbY(b!) + 5]]); }); s.line(3, AIR.map((d, i): P => [chX(i / 5), dbY(d)]));
  /* the eardrum, the same engraving as everywhere in this project */
  const S = 58, ox = PX - 0.05 * S, oy = 453, c = cos(0.42), sn = sin(0.42); for (const { pen, p } of engrave(0.4)) { const q: P[] = []; for (let i = 0; i < p.length; i += pen > 1 ? 4 : 12) { const z = p[i + 2]!, w = 1 / (1 - 0.16 * z); q.push([ox + p[i]! * w * S, oy + (p[i + 1]! * c - z * sn) * w * S]); } s.line(pen === 3 ? 3 : pen === 2 ? 2 : pen === 1 ? 1 : 0, q); }
  /* the control: 320 pictures in a row */
  s.line(2, oval(54, 590, 22, 22, 40)); s.line(2, [[48, 580], [65, 590], [48, 600]], true); s.line(1, rbox(210, 562, 964, 56, 5), true);
  s.line(6, rbox(HAND - 11, 574, 22, 32, 6), true); for (const d of [-3.5, 0, 3.5]) s.line(5, [[HAND + d, 584], [HAND + d, 596]]);
  s.hide(rbox(HAND - 11, 574, 22, 32, 6), 3.5); for (let i = 0; i < 320; i++) { const x = 212 + ((i + 0.5) / 320) * 960, h = 3 + moves(i / 319, HEALTHY) * 20; s.line(i % 10 ? 1 : 2, [[x, 590 - h], [x, 590 + h]]); }
  s.line(6, POSITION()).line(6, [[HAND, 610], [HAND, 626]]);
  s.line(6, oval(PX, moveY(moves(F, HEALTHY)), 5)).line(6, oval(PX, dbY(heardAt(F)), 2.4));
  return s;
}

/* ── 2 the room, 3 m ───────────────────────────────────────────────────── */
/* Drawings 2 and 3 share one building. 0, 0 is the upper left corner of drawing 3. */
const K2 = 165, V2: P = [3.55, 4.45], K3 = 26, ROOM: P = [4.46, 4.86], SCREEN = 0.62, SX = 1.71;                    // the screen is 62 cm wide, SX its middle
export const HOLE2: Box = [(ROOM[0] + SX - SCREEN / 2 - V2[0]) * K2, (ROOM[1] + 0.035 - V2[1]) * K2, SCREEN * K2, 0];
export const HOLE3: Box = [V2[0] * K3, V2[1] * K3, (1200 / K2) * K3, 0];
const N8 = 8.06, N9 = 8.2, S15 = 15.9, S16 = 16.04;
const SOLID: Box[] = [[4.1, 4.5, 42.1, 4.86], [4.1, 20.54, 42.1, 20.9], [4.1, 4.5, 4.46, 20.9], [41.74, 4.5, 42.1, 20.9], [4.46, N8, 41.74, N9], ...[10.06, 14.4, 18.74, 23.08, 26.2, 31.4, 36.6].map((x): Box => [x, 4.86, x + 0.14, N8]),
  [19, S15, 41.74, S16], ...[19, 23.9, 28.9, 35.2].map((x): Box => [x, S16, x + 0.14, 20.54]),
  ...([[7.6, 15.9], [18.3, 29.5], [31.7, 38.6]] as P[]).flatMap(([a, b]): Box[] => [[a, 10.4, b, 10.54], [a, 13.56, b, 13.7], [a, 10.4, a + 0.14, 13.7], [b - 0.14, 10.4, b, 13.7]]), ...[10.4, 13.2, 23.4, 25.3, 27.2, 35.2].map((x): Box => [x, 10.54, x + 0.14, 13.56])];
const NWIN: P[] = [[7.36, 1.8], [11.2, 2.2], [19.9, 2.2], [23.7, 1.9], [27, 1.6], [29.2, 1.6], [32.3, 1.6], [34.5, 1.6], [37.6, 3.2]], SWIN: P[] = [[5.2, 2.6], [8.4, 2.6], [20.2, 2.6], [25.1, 2.6], [29.8, 2], [32.6, 2], [36.4, 4.2]];
/** x of the opening, its width, the hinge is on the right side */
const NDOOR: [number, number, boolean][] = [[8.81, 0.9, true], [13.3, 0.9, true], [17.6, 0.9, true], [19.1, 0.9, false], [23.5, 0.9, false], [26.6, 1.1, false], [31.8, 1.1, false], [40.6, 0.9, true]], SDOOR: [number, number, boolean][] = [[19.4, 0.9, false], [27.8, 0.9, true], [29.4, 1.1, false], [38.35, 0.9, true]];
const OPEN: Box[] = [...NWIN.map(([x, w]): Box => [x, 4.5, x + w, 4.86]), ...SWIN.map(([x, w]): Box => [x, 20.54, x + w, 20.9]), [4.1, 5.9, 4.46, 7.2], [41.74, 17, 42.1, 19.4], [41.74, 5.6, 42.1, 7.4], [41.74, 11.1, 42.1, 13.1], [13.9, 20.54, 15.9, 20.9], ...NDOOR.map(([x, w]): Box => [x, N8, x + w, N9]), ...SDOOR.map(([x, w]): Box => [x, S15, x + w, S16]),
  [11.1, 13.56, 12, 13.7], [13.7, 13.56, 14.6, 13.7], [8.6, 10.4, 9.5, 10.54], [18.3, 11, 18.44, 13], [23.9, 13.56, 24.9, 13.7], [25.8, 13.56, 26.8, 13.7], [33, 13.56, 33.9, 13.7], [36.2, 13.56, 37.1, 13.7]];
function building(s: Sheet) {
  const f = s.k > 100;
  for (const [x, w, r] of NDOOR) door(s, r ? x + w : x, N8, [r ? -1 : 1, 0], [0, -1], w); for (const [x, w, r] of SDOOR) door(s, r ? x + w : x, S16, [r ? -1 : 1, 0], [0, 1], w);
  for (const [x, w] of NWIN) pane(s, x, 4.5, w, 0.36); for (const [x, w] of SWIN) pane(s, x, 20.54, w, 0.36); pane(s, 4.1, 5.9, 1.3, 0.36, true); pane(s, 41.74, 17, 2.4, 0.36, true); pane(s, 41.74, 5.6, 1.8, 0.36, true); pane(s, 41.74, 11.1, 2, 0.36, true);
  walls(s, SOLID.slice(0, 4), OPEN, 4, f ? 6.5 : 3.1); walls(s, SOLID.slice(4), OPEN, f ? 3 : 2, f ? 6.5 : 0);
}
/** the examination room; it is drawn in both plans */
function exam(s: Sheet) {
  const f = s.k > 100;
  s.at(ROOM[0], ROOM[1], 0, () => {
    const shades: [P[], number][] = [], cast = (q: P[], h: number) => { shades.push([q.map(s.to), h]); };
    /* the screen, folded flat into the plan */
    const w = SCREEN, x = SX - w / 2, y = 0.035, h = w * 0.55, e = y + h;
    if (f) { const c = w / 1200, q = (a: number, b: number): P => [x + a * c, y + b * c]; s.line(5, POSITION().map(([a, b]) => q(a, b))); for (const by of COL.y) s.line(by > 300 ? 1 : 5, box(...q(COL.x, by), COL.w * c, COL.h * c), true); s.line(1, box(...q(SEC[0], SEC[1]), SEC[2] * c, SEC[3] * c), true).line(1, box(...q(210, 562), 964 * c, 56 * c), true); s.body(2, rbox(x, y, w, h, 0.008), undefined, 1.6);
      for (const m of [x, x + w]) s.line(1, [[m, e], [m, e + 0.014]]); }
    else s.body(1, box(x, y, w, h), undefined, 0.8);
    s.body(f ? 3 : 2, soft([[x, e + 0.014], [SX, e + 0.02], [x + w, e + 0.014], [x + w, e + 0.03], [SX + 0.09, e + 0.05], [SX - 0.09, e + 0.05], [x, e + 0.03]]), undefined, 1.4);
    if (f) s.body(2, rbox(SX - 0.12, e + 0.02, 0.24, 0.09, 0.03));
    /* the doctor */
    person(s, SX, 1.07, 0, { hair: 1, coat: true, lean: 0.045, arms: [[[-0.2, 0.02], [-0.31, -0.17], [-0.15, -0.4]], [[0.2, 0.02], [0.33, -0.16], [0.225, -0.385]]] }); cast(oval(SX, 1.1, 0.26, 0.2), 0.7);
    s.body(f ? 2 : 1, limb([[SX - 0.17, 1.2], [SX - 0.2, 1.36]], [0.05, 0.03]), undefined, 1); s.body(f ? 2 : 1, limb([[SX + 0.17, 1.2], [SX + 0.21, 1.35]], [0.05, 0.03]), undefined, 1);
    swivel(s, SX, 1.14, 0);
    /* what lies on the desk, then the desk */
    if (f) {
      s.body(2, soft([[SX + 0.225, 0.52], [SX + 0.257, 0.545], [SX + 0.257, 0.6], [SX + 0.225, 0.63], [SX + 0.193, 0.6], [SX + 0.193, 0.545]])); s.line(1, soft([[SX + 0.225, 0.515], [SX + 0.24, 0.46], [SX + 0.34, 0.45], [SX + 0.36, 0.3], [SX + 0.42, 0.14], [SX + 0.4, 0.02]], false));
      s.body(2, rbox(SX - 0.24, 0.52, 0.4, 0.125, 0.012), () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) s.line(1, rbox(SX - 0.23 + i * 0.0295, 0.53 + r * 0.028, 0.022, 0.02, 0.003, 1), true); });
      s.at(SX - 0.56, 0.46, -0.16, () => { s.body(2, box(0, 0, 0.21, 0.297), () => { for (let i = 0; i < 8; i++) s.line(1, [[0.025, 0.07 + i * 0.026], [0.185 - 0.07 * rnd(i + 4), 0.07 + i * 0.026]]); s.line(2, box(0.025, 0.02, 0.05, 0.03), true); }); }); s.at(SX - 0.53, 0.44, 0.05, () => s.body(1, box(0, 0, 0.21, 0.297)));
      s.at(SX - 0.29, 0.44, 0.5, () => s.body(2, rbox(0, 0, 0.012, 0.15, 0.005, 2)));
      s.body(2, oval(SX + 0.57, 0.24, 0.044), () => s.line(1, oval(SX + 0.57, 0.24, 0.036)).line(1, oval(SX + 0.575, 0.245, 0.024, 0.024, 12, 0.3, 2.6))); s.body(2, limb([[SX + 0.61, 0.24], [SX + 0.655, 0.225], [SX + 0.645, 0.27], [SX + 0.6, 0.262]], [0.007, 0.007]), undefined, 1);
      s.at(SX + 0.6, 0.55, 0.2, () => s.body(2, rbox(-0.09, -0.12, 0.18, 0.24, 0.02), () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) s.line(1, oval(0.005 + i * 0.03, -0.03 + r * 0.032, 0.009, 0.009, 8)); s.line(1, rbox(-0.075, -0.1, 0.05, 0.2, 0.02), true); s.line(1, box(-0.005, -0.1, 0.075, 0.04), true); }));
      for (let i = 0; i < 9; i++) s.line(0, soft([[SX - 0.78, 0.06 + i * 0.09], [SX - 0.3, 0.055 + i * 0.09 + 0.01 * rnd(i)], [SX + 0.2, 0.065 + i * 0.09], [SX + 0.78, 0.06 + i * 0.09]].slice(i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 3 : 4) as P[], false));
    }
    const desk = rbox(SX - 0.8, 0, 1.6, 0.8, 0.02); s.body(f ? 4 : 2, desk, f ? () => s.line(1, [[SX - 0.785, 0.78], [SX + 0.785, 0.78]]) : undefined); cast(desk, 0.75);
    /* the patient, and the hand piece that listens at the ear */
    const CH: [number, number, number] = [3.72, 1.86, -1.28];
    s.at(...CH, () => {
      if (f) s.at(0.165, 0.2, 1.72, () => { s.body(2, limb([[0, 0.0], [0, -0.05]], [0.022, 0.006])); s.body(3, rbox(-0.036, 0.02, 0.072, 0.17, 0.02), () => { s.line(1, rbox(-0.022, 0.05, 0.044, 0.06, 0.006), true); for (let i = 0; i < 4; i++) s.line(1, [[-0.028, 0.128 + i * 0.012], [0.028, 0.128 + i * 0.012]]); }); });
      person(s, 0, 0.24, 0, { hair: 0, lean: -0.05, legs: 'sit', arms: [[[-0.2, 0.02], [-0.29, -0.12], [-0.27, -0.38]], [[0.2, 0.02], [0.29, -0.12], [0.27, -0.38]]] });
      if (f) { s.line(1, soft([[-0.16, 0.02], [-0.08, -0.03], [0, -0.035], [0.08, -0.03], [0.16, 0.02]], false)); }
      for (const m of [-1, 1]) s.body(f ? 2 : 1, rbox(m * 0.3 - 0.045, -0.24, 0.09, 0.44, 0.04), f ? () => s.line(1, rbox(m * 0.3 - 0.03, -0.22, 0.06, 0.4, 0.03), true) : undefined);
      s.body(f ? 2 : 1, rbox(-0.15, 0.32, 0.3, 0.16, 0.05), f ? () => s.line(1, rbox(-0.13, 0.34, 0.26, 0.12, 0.04), true) : undefined);
      s.body(f ? 3 : 1, rbox(-0.27, 0.08, 0.54, 0.34, 0.09), f ? () => s.line(1, rbox(-0.245, 0.105, 0.49, 0.29, 0.07), true) : undefined); s.body(f ? 3 : 1, rbox(-0.27, -0.3, 0.54, 0.42, 0.07), f ? () => s.line(1, rbox(-0.245, -0.275, 0.49, 0.4, 0.05), true) : undefined);
      s.body(f ? 3 : 1, rbox(-0.2, -0.64, 0.4, 0.24, 0.05), f ? () => { for (let i = 0; i < 7; i++) s.line(1, [[-0.17, -0.61 + i * 0.03], [0.17, -0.61 + i * 0.03]]); } : undefined); s.body(1, limb([[0, -0.1], [0, -0.42]], [0.05, 0.05]));
      s.body(f ? 2 : 1, oval(0, 0.02, 0.36, 0.36, 40), f ? () => s.line(1, oval(0, 0.02, 0.33, 0.33, 40)) : undefined); cast(rbox(-0.33, -0.3, 0.66, 0.78, 0.09), 0.6); cast(rbox(-0.2, -0.64, 0.4, 0.3, 0.05), 0.35);
    });
    /* the device on its trolley */
    if (f) for (const d of [0, 0.011]) s.line(2, soft([[3.93, 1.5 + d], [4.06, 1.36 + d], [4.18, 1.5 + d], [4.36, 1.42 + d], [4.38, 1.12 + d], [4.16, 0.94 + d], [3.9, 1.02 + d], [3.72, 0.9 + d]], false, 8)); else s.line(1, soft([[3.95, 1.55], [4.3, 1.4], [4.25, 1], [3.72, 0.9]], false));
    s.at(3.42, 0.86, 0.09, () => {
      const top = rbox(-0.3, -0.26, 0.6, 0.52, 0.035);
      s.body(f ? 4 : 2, top, f ? () => {
        s.line(2, rbox(-0.26, -0.225, 0.36, 0.3, 0.015), true); for (let i = 0; i < 11; i++) s.line(1, [[-0.235, -0.2 + i * 0.017], [0.01, -0.2 + i * 0.017]]); s.line(1, oval(0.055, -0.15, 0.022)); s.line(1, oval(0.055, -0.15, 0.012, 0.012, 14)); for (let i = 0; i < 3; i++) s.line(1, oval(0.055, -0.08 + i * 0.045, 0.011, 0.011, 12));
        s.line(2, rbox(-0.26, 0.1, 0.36, 0.12, 0.015), true); for (let i = 0; i < 5; i++) s.line(1, oval(-0.215 + i * 0.066, 0.16, 0.022, 0.022, 18)); for (let i = 0; i < 5; i++) s.line(1, oval(-0.215 + i * 0.066, 0.16, 0.009, 0.009, 10));
        s.line(2, rbox(0.135, -0.225, 0.13, 0.445, 0.02), true); s.line(1, oval(0.2, -0.16, 0.036)); s.line(1, oval(0.2, -0.16, 0.022)); s.line(1, box(0.155, -0.08, 0.09, 0.07), true); s.line(1, rbox(0.175, 0.03, 0.05, 0.15, 0.02), true);
      } : () => s.line(1, box(-0.22, -0.2, 0.3, 0.4), true)); cast(top, 0.85);
      if (f) { s.body(2, limb([[-0.27, -0.3], [0.27, -0.3]], [0.014, 0.014])); for (const [a, b] of [[-0.31, -0.24], [0.31, -0.24], [-0.31, 0.27], [0.31, 0.27]] as P[]) s.body(2, rbox(a - 0.026, b - 0.04, 0.052, 0.08, 0.02, 3)); }
    });
    /* the rest of the room */
    const stool = oval(2.72, 2.42, 0.18, 0.18, 32); s.body(f ? 3 : 1, stool, f ? () => { s.line(1, oval(2.72, 2.42, 0.155, 0.155, 30)); s.line(1, oval(2.72, 2.42, 0.012, 0.012, 8)); } : undefined); if (f) for (let i = 0; i < 5; i++) s.at(2.72, 2.42, i * TAU / 5 + 0.2, () => { s.body(2, oval(0, -0.26, 0.024, 0.028, 12)); s.body(1, [[-0.014, -0.1], [-0.01, -0.25], [0.01, -0.25], [0.014, -0.1]]); }); cast(stool, 0.5);
    s.body(f ? 3 : 1, rbox(5.14, 0.24, 0.46, 0.56, 0.05), f ? () => { s.body(2, limb([[5.56, 0.52], [5.42, 0.52]], [0.018, 0.013])); for (const d of [-0.07, 0.07]) s.body(1, oval(5.55, 0.52 + d, 0.02, 0.02, 14)); s.line(2, rbox(5.18, 0.29, 0.32, 0.46, 0.11, 7), true); s.line(1, rbox(5.21, 0.32, 0.26, 0.4, 0.09, 7), true); s.line(2, oval(5.35, 0.52, 0.02, 0.02, 14)); for (let i = 0; i < 6; i++) s.line(0, oval(5.35, 0.52, 0.045 + i * 0.012, 0.06 + i * 0.018, 14, 0.2, 1.4)); } : () => s.line(1, oval(5.35, 0.52, 0.13, 0.19, 18))); 
    if (f) { s.body(2, rbox(5.5, 0.92, 0.1, 0.12, 0.02)); s.body(2, rbox(5.47, 1.1, 0.13, 0.27, 0.01), () => s.line(1, [[5.5, 1.12], [5.5, 1.35]])); s.body(2, oval(5.42, 1.62, 0.13, 0.13, 30), () => { s.line(1, oval(5.42, 1.62, 0.112, 0.112, 28)); s.line(1, soft([[5.35, 1.6], [5.4, 1.55], [5.46, 1.6], [5.42, 1.68], [5.37, 1.66]])); }); }
    const cup = box(0.55, 2.75, 1.9, 0.45); s.body(f ? 3 : 1, cup, f ? () => {
      for (const v of [0.475, 0.95, 1.425]) s.line(1, [[0.55 + v, 2.79], [0.55 + v, 3.2]]); s.line(1, [[0.55, 2.79], [2.45, 2.79]]); for (const v of [0.42, 0.53, 1.37, 1.48]) s.line(2, [[0.55 + v, 2.765], [0.55 + v + 0.05, 2.765]]);
      for (const [a, b] of [[0.72, 2.9], [0.98, 2.9]] as P[]) { s.body(2, box(a, b, 0.23, 0.12), () => { s.line(1, oval(a + 0.115, b + 0.06, 0.05, 0.022, 18)); s.line(1, soft([[a + 0.09, b + 0.06], [a + 0.11, b + 0.035], [a + 0.13, b + 0.065], [a + 0.15, b + 0.045]], false)); }); } for (let i = 0; i < 3; i++) { s.line(2, oval(1.42 + i * 0.13, 2.98, 0.048, 0.048, 22)); s.line(1, oval(1.42 + i * 0.13, 2.98, 0.034, 0.034, 18)); } s.line(2, box(1.86, 2.87, 0.42, 0.26), true); for (let i = 0; i < 6; i++) s.line(1, limb([[1.92 + i * 0.06, 2.92], [1.92 + i * 0.06, 3.07]], [0.007, 0.012], 2), true);
    } : () => s.line(1, [[1.5, 2.75], [1.5, 3.2]])); cast(box(0.55, 2.75, 1.9, 0.22), 0.8);
    if (f) { s.body(2, rbox(2.98, 0.03, 1.6, 0.1, 0.01), () => { for (let i = 1; i < 32; i++) s.line(1, [[2.98 + i * 0.05, 0.04], [2.98 + i * 0.05, 0.12]]); }); s.line(2, [[4.62, 0.06], [4.62, 0.1]]); }
    /* somebody came along */
    s.at(0.42, 1.98, PI / 2, () => { if (f) s.at(0.02, 0.02, 0.1, () => s.body(2, soft([[-0.13, -0.08], [0, -0.1], [0.13, -0.07], [0.15, 0.05], [0.1, 0.1], [-0.1, 0.11], [-0.15, 0.04]]), () => { s.line(1, soft([[-0.09, -0.02], [-0.05, 0.05], [0.05, 0.05], [0.09, -0.01]], false)); s.line(1, [[-0.13, -0.04], [0.13, -0.03]]); })); chair(s, 0, 0, 0); cast(box(-0.24, -0.24, 0.48, 0.48), 0.45); });
    plant(s, 0.4, 0.42, 0.34, 3);
    if (f) for (const [q, h] of shades) s.flat(() => s.shade(q, h));
  });
}

function drawRoom() {
  const s = new Sheet(K2, V2[0], V2[1], [-330, -190, 1530, 850]);
  const eye = s.to([ROOM[0] + SX, ROOM[1] + 0.915]), c = HOLE2[2] / 1200, at = (a: number, b: number): P => [HOLE2[0] + a * c, HOLE2[1] + b * c], A = at(COL.x - 14, COL.y[0] - 14), B = at(COL.x + COL.w + 14, COL.y[1] + COL.h + 14);
  s.flat(() => { s.hide(box(598, 408, 62, 26), 4); s.line(6, [A, eye, B]); s.line(6, [[A[0], B[1]], A, [B[0], A[1]], B], true); });
  exam(s); building(s);
  /* what one sees of the neighbours, the floor and the garden */
  for (const [x, y, r, n] of BUSH) tree(s, x, y, r, n);
  s.flat(() => { s.line(2, [[150, 640], [645, 640]]); for (let i = 0; i < 4; i++) s.line(2, [[150 + i * 165, 634], [150 + i * 165, 646]]); s.hide(box(650, 624, 50, 30), 2); });
  bed(s, 10.75, 6.3, 0);
  const ox = ROOM[0], oy = ROOM[1], t = 0.4; for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) { const x = ox + i * t, y = oy + j * t, d = hypot(x - 7.1, (y - 6.5) * 1.35) / 3.4, l = max(0.03, 0.2 * min(1, 1.55 - 1.5 * d)); if (d > 1.12 || x > 10.03 || y > 8.04) continue; s.line(0, [[max(ox, x - l), y], [min(ox + 5.6, x + l), y]]); s.line(0, [[x, max(oy, y - l)], [x, min(oy + 3.2, y + l)]]); }
  return s;
}

/* ── 3 the floor, 30 m ─────────────────────────────────────────────────── */
const BUSH: [number, number, number, number][] = [[3.62, 5.15, 0.44, 1], [3.5, 7.85, 0.52, 5], [3.68, 9.05, 0.4, 8]];
/** a bed, the pillow is at the top; 0.95 x 2.05 m */
function bed(s: Sheet, x: number, y: number, a: number, who = false) {
  const f = s.k > 100;
  s.at(x, y, a, () => {
    if (who) s.body(1, oval(0, -0.68, 0.085, 0.11, 14), undefined, 0.8);
    s.body(1, rbox(-0.36, -0.9, 0.72, 0.42, 0.08, 2), undefined, 0.6);
    s.body(f ? 3 : 2, rbox(-0.475, -1.025, 0.95, 2.05, 0.06, 2), () => { s.line(1, [[-0.475, -0.36], [0.475, -0.36]]); s.line(1, [[-0.475, -0.22], [0.475, -0.22]]); if (who) { s.line(1, soft([[-0.2, -0.22], [-0.24, 0.3], [-0.15, 0.85], [0.02, 0.9], [0.17, 0.84], [0.24, 0.3], [0.2, -0.22]], false)); } });
  });
}
/** corners become round */
const bend = (q: P[], r: number): P[] => q.flatMap((p, i) => {
  const a = q[i - 1], b = q[i + 1]; if (!a || !b) return [p]; const f = (c: P): P => { const l = hypot(c[0] - p[0], c[1] - p[1]) || 1, k = min(r, l / 2) / l; return [mix(p[0], c[0], k), mix(p[1], c[1], k)]; }, u = f(a), v = f(b);
  return Array.from({ length: 7 }, (_, k): P => { const t = k / 6, w = 1 - t; return [w * w * u[0] + 2 * w * t * p[0] + t * t * v[0], w * w * u[1] + 2 * w * t * p[1] + t * t * v[1]]; });
});
const each = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i); };
type At = [x: number, y: number, a?: number];
/* furniture for the floor: the wall is at the top of each thing, at y = 0 */
function desk(s: Sheet, [x, y, a = 0]: At, who?: Who, w = 1.4) {
  s.at(x, y, a, () => {
    if (who) person(s, 0, 1.02, 0, { arms: [[[-0.2, 0.02], [-0.3, -0.16], [-0.14, -0.38]], [[0.2, 0.02], [0.3, -0.16], [0.16, -0.38]]], ...who });
    swivel(s, who ? 0 : 0.12, who ? 1.1 : 1.02, who ? 0 : 0.5); s.body(1, box(-0.3, 0.16, 0.6, 0.07), undefined, 0.8); s.body(1, box(-0.2, 0.42, 0.4, 0.14), undefined, 0.8); s.at(w / 2 - 0.3, 0.2, 0.2, () => s.body(1, box(-0.1, 0, 0.21, 0.3)));
    s.body(2, box(-w / 2, 0.02, w, 0.72));
  });
}
const couch = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => s.body(2, rbox(-0.33, 0.04, 0.66, 1.95, 0.07, 2), () => { s.line(1, rbox(-0.22, 0.12, 0.44, 0.3, 0.08, 2), true); s.line(1, [[-0.33, 0.6], [0.33, 0.6]]).line(1, [[-0.33, 1.72], [0.33, 1.72]]); }));
const shelf = (s: Sheet, [x, y, a = 0]: At, w: number, d = 0.42) => s.at(x, y, a, () => s.body(2, box(0, 0.02, w, d), () => { const n = round(w / 0.6); each(n, (i) => { if (i) s.line(1, [[(i / n) * w, 0.02], [(i / n) * w, d]]); each(4, (k) => { const u = ((i + 0.16 + k * 0.2) / n) * w, h = d * (0.3 + 0.4 * rnd(x * 7 + i * 5 + k)); s.line(0, box(u, 0.08, (0.14 / n) * w, h), true); }); }); }));
const basin = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => s.body(1, rbox(-0.25, 0.02, 0.5, 0.4, 0.06, 2), () => { s.line(1, oval(0, 0.23, 0.17, 0.13, 16), true); s.line(1, [[0, 0.05], [0, 0.18]]); }));
const wc = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => { s.body(1, soft([[-0.17, 0.2], [-0.19, 0.42], [0, 0.66], [0.19, 0.42], [0.17, 0.2]]), () => s.line(1, oval(0, 0.41, 0.11, 0.15, 14))); s.body(1, rbox(-0.2, 0.02, 0.4, 0.18, 0.03, 2)); });
const disc = (s: Sheet, x: number, y: number, r: number, pen: Pen = 1) => s.body(pen, oval(x, y, r, r, 20), () => s.line(1, oval(x, y, r * 0.82, r * 0.82, 20)));
/** somebody on a chair in the waiting room */
const waits = (s: Sheet, x: number, y: number, a: number, who?: Who) => { if (who) person(s, x, y, a, { legs: 'sit', ...who }); chair(s, x, y, a); };
const walks = (s: Sheet, x: number, y: number, a: number, hair = 0, coat = false) => person(s, x, y, a, { legs: 'walk', hair, coat });
function car(s: Sheet, x: number, y: number, a: number) {
  s.at(x, y, a, () => {
    for (const m of [-1, 1]) s.body(1, soft([[m * 0.88, -0.75], [m * 1.05, -0.72], [m * 1.02, -0.6], [m * 0.88, -0.6]]));
    s.body(2, soft([[0, -2.24], [0.62, -2.14], [0.86, -1.6], [0.87, 0], [0.86, 1.6], [0.7, 2.14], [0, 2.22], [-0.7, 2.14], [-0.86, 1.6], [-0.87, 0], [-0.86, -1.6], [-0.62, -2.14]]), () => {
      s.line(1, soft([[-0.68, -0.72], [0, -0.92], [0.68, -0.72], [0.56, -0.2], [0, -0.3], [-0.56, -0.2]]), true).line(1, soft([[-0.6, 1.5], [0, 1.6], [0.6, 1.5], [0.54, 1.14], [0, 1.18], [-0.54, 1.14]]), true);
      s.hatch([[-0.56, -0.62], [0.6, -0.62], [0.5, -0.28], [-0.5, -0.28]], 3); for (const m of [-1, 1]) { s.line(1, [[m * 0.74, -0.6], [m * 0.64, -0.1], [m * 0.64, 1.08], [m * 0.72, 1.4]]); s.line(1, [[m * 0.64, 0.42], [m * 0.85, 0.42]]); s.line(1, soft([[m * 0.5, -2.06], [m * 0.6, -1.4], [m * 0.56, -0.92]], false)); }
    });
  });
}
const TREES: [number, number, number][] = [[1.1, 1.9, 1.55], [6.9, 1.8, 1.25], [9.6, 2.3, 1.75], [17.4, 1.6, 1.4], [25.6, 2.2, 1.7], [37.4, 1.9, 1.55], [44.5, 3.4, 1.7], [44.2, 11.7, 1.35], [45.1, 14.9, 1.8], [1.4, 12.9, 1.75], [2, 16.4, 1.2], [0.6, 21.2, 1.5], [-3, 8.2, 1.9], [-5.6, 13, 1.4], [-4.2, 20.2, 1.8], [49.2, 7.8, 1.9], [50.4, 18.6, 1.6], [48.4, 23, 1.4], [-6.8, 3, 1.5], [52.6, 2.6, 1.4]];
/** the exam travels: screen, door, corridor, door, the other screen */
const TRAVEL: P[] = [[ROOM[0] + SX + 0.38, 5.07], [9.26, 5.07], [9.26, 9.55], [41.05, 9.55], [41.05, 5.07], [39.58, 5.07]];
function drawFloor() {
  const s = new Sheet(K3, 0, 0, undefined, 1.5), up = PI, east = PI / 2, west = -PI / 2;
  s.top(7, bend(TRAVEL, 0.42), 0.14); for (const x of [ROOM[0] + SX, 39.2]) s.body(5, box(x - 0.31, 4.9, 0.62, 0.34), () => s.line(5, [[x + 0.05, 4.9], [x + 0.05, 5.24]]), 1);
  /* who walks about */
  walks(s, 23.6, 8.8, west, 1, true); walks(s, 31, 8.66, east, 2); walks(s, 17.2, 12.4, 0.3, 3); walks(s, 6, 11.6, up);
  exam(s);
  /* the one who reads was not in the room */
  desk(s, [39.2, 4.86], { hair: 2, coat: true }, 1.6); shelf(s, [36.74, 7.9, west], 2.6); disc(s, 38.3, 7.2, 0.3); waits(s, 38.95, 7.3, west); plant(s, 37.1, 5.1, 0.3, 9);
  bed(s, 10.75, 6.3, 0); desk(s, [12.9, 4.86]); disc(s, 11.9, 7.1, 0.18); basin(s, [14.4, 6.9, east]);
  /* the hearing test: a box in a room without a window */
  waits(s, 15.75, 6.15, east, { hair: 3, arms: [[[-0.2, 0.02], [-0.26, -0.1], [-0.16, -0.22]], [[0.2, 0.02], [0.26, -0.1], [0.16, -0.22]]] }); walls(s, [[14.75, 5.05, 16.85, 5.2], [14.75, 7.1, 16.85, 7.25], [14.75, 5.05, 14.9, 7.25], [16.7, 5.05, 16.85, 7.25]], [[16.7, 5.7, 16.85, 6.6], [14.95, 7.1, 15.75, 7.25]], 2, 3.1); pane(s, 16.7, 5.7, 0.9, 0.15, true); desk(s, [16.88, 6.15, west], { hair: 1 }, 1.3);
  desk(s, [20.9, 4.86], { hair: 0, coat: true }); waits(s, 21.6, 6.5, 0.35, { hair: 3 }); couch(s, [22.7, 5.4]); basin(s, [18.88, 5.4, west]);
  desk(s, [24.6, 4.86], { hair: 3 }); shelf(s, [26.2, 5, east], 2.6); shelf(s, [25.3, 8.06, up], 0.62);
  for (const [x, y, a, w] of [[28.5, 5.95, 0, 1], [30.4, 5.95, 0, 0], [35.5, 5.5, east, 1], [35.5, 7.3, east, 1]] as const) bed(s, x, y, a, !!w);
  s.body(1, box(29.25, 4.9, 0.42, 0.42)); s.line(1, soft(Array.from({ length: 13 }, (_, i): P => [29.46 + (i % 2 ? 0.05 : -0.05), 5.4 + i * 0.13]), false, 3)); s.body(1, box(36.1, 6.2, 0.42, 0.42)); waits(s, 33.6, 7.35, east, { hair: 1 }); s.body(2, rbox(31.56, 5.1, 0.45, 1.5, 0.04, 2));
  /* the core: store, toilets, stairs, lifts, kitchen, linen */
  shelf(s, [7.74, 13.5, west], 2.8); shelf(s, [10.4, 10.62, east], 2.8); shelf(s, [9.9, 13.56, up], 1.5);
  each(3, (i) => { wc(s, [10.98 + i * 0.89, 10.54]); if (i) s.body(1, box(10.52 + i * 0.89, 10.54, 0.05, 1.45)); }); each(2, (i) => basin(s, [13.2, 12.4 + i * 0.7, east]));
  wc(s, [13.8, 10.54]); basin(s, [15.1, 10.54]); s.line(1, oval(14.65, 12, 0.75, 0.75, 36).filter((_, i) => i % 3 !== 2), false);
  s.body(1, box(18.9, 12, 3.3, 0.1)); s.top(1, [[19.1, 12.8], [22.75, 12.8], [22.75, 11.3], [20.2, 11.3]], 0.07); s.line(1, [[20.5, 11.12], [20.2, 11.3], [20.5, 11.48]]); each(12, (i) => { const x = 18.9 + i * 0.3; s.line(1, [[x, 12.1], [x, 13.56]]); if (i > 3) s.line(1, [[x, 10.54], [x, 12]]); else s.line(1, [[x, 10.54], [x + 0.18, 11.2]]); }); s.line(1, [[19.7, 12], [20.2, 11.1], [20, 11.05], [20.35, 10.54]]);
  for (const x of [23.54, 25.44]) { s.line(1, box(x + 0.16, 10.8, 1.44, 2.3), true).line(1, [[x + 0.16, 10.8], [x + 1.6, 13.1]]).line(1, [[x + 1.6, 10.8], [x + 0.16, 13.1]]); s.line(2, [[x + 0.36, 13.24], [x + 0.88, 13.24]]).line(2, [[x + 0.92, 13.3], [x + 1.4, 13.3]]); }
  for (const [x, y, r] of [[27.75, 11, 0.2], [28.35, 11, 0.2], [27.7, 11.6, 0.12], [28.1, 11.6, 0.12], [28.6, 12.8, 0.3]] as const) disc(s, x, y, r); s.line(1, [[27.34, 13.56], [28.1, 12.4]]);
  s.line(1, box(31.84, 10.56, 3.3, 0.6), true); basin(s, [34.4, 10.6]); each(4, (i) => s.line(1, oval(32.3 + (i % 2) * 0.3, 10.74 + floor(i / 2) * 0.26, 0.09, 0.09, 10))); person(s, 32.3, 12.55, east, { legs: 'sit', hair: 3 }); chair(s, 32.3, 12.55, east); chair(s, 34.2, 12.4, west); s.body(2, oval(33.25, 12.45, 0.55, 0.55, 30), () => { for (const [a, b] of [[33, 12.5], [33.4, 12.2]] as P[]) s.line(1, oval(a, b, 0.05, 0.05, 8)); });
  shelf(s, [35.34, 13.5, west], 2.8); shelf(s, [38.46, 10.62, east], 2.8); shelf(s, [36, 10.54], 1.8);
  for (const [x, r] of [[11.1, 0], [13.7, 0], [33, 1], [36.2, 0]] as const) door(s, r ? x + 0.9 : x, 13.56, [r ? -1 : 1, 0], [0, -1]);
  /* a bed on its way */
  s.at(27.3, 14.85, east, () => { person(s, 0.02, -1.5, up, { legs: 'walk', hair: 1, arms: [[[-0.2, 0.02], [-0.26, -0.18], [-0.24, -0.42]], [[0.2, 0.02], [0.26, -0.18], [0.24, -0.42]]] }); bed(s, 0, 0, 0, true); for (const m of [-1, 1]) for (const y of [-0.9, 0.9]) s.line(1, oval(m * 0.53, y, 0.05, 0.08, 8)); }); 
  /* waiting room */
  each(8, (i) => waits(s, 4.86, 14.6 + i * 0.66, east, [, { hair: 3 }, { hair: 0 }, , , { hair: 2 }][i]));
  each(5, (i) => { waits(s, 9.2, 15.3 + i * 0.66, east, [{ hair: 0 }, , , { hair: 1 }][i]); waits(s, 8.62, 15.3 + i * 0.66, west, [, , { hair: 3 }, , { hair: 0 }][i]); });
  for (const [x, y] of [[6.75, 15.9], [11.2, 16.3]] as P[]) s.body(2, rbox(x - 0.3, y - 0.55, 0.6, 1.1, 0.05, 2), () => { each(3, (i) => s.at(x - 0.02, y - 0.3 + i * 0.28, 0.3 - i * 0.25, () => s.line(1, box(-0.13, -0.09, 0.26, 0.18), true))); });
  disc(s, 6.9, 19.2, 0.42, 2); each(4, (i) => disc(s, 6.9 + cos(i * 1.57 + 0.5) * 0.66, 19.2 + sin(i * 1.57 + 0.5) * 0.66, 0.13)); plant(s, 4.95, 20.05, 0.4, 4); plant(s, 12.4, 20, 0.45, 6); plant(s, 7.1, 13.95, 0.36, 12);
  /* reception */
  walks(s, 15.35, 17.3, east, 2); person(s, 17.55, 17.1, west, { hair: 1 }); swivel(s, 17.62, 17.1, west); person(s, 17.6, 18.7, west - 0.3, { hair: 3 }); swivel(s, 17.68, 18.68, west - 0.3); each(2, (i) => s.at(16.62, 17.05 + i * 1.5, west, () => { s.body(1, box(-0.28, 0.12, 0.56, 0.07)); s.body(1, box(-0.2, 0.36, 0.4, 0.13)); }));
  const RD = limb([[18.4, 16.25], [16.9, 16.3], [16.5, 16.9], [16.5, 18.3], [16.6, 19.6]], [0.34, 0.34, 0.36, 0.36, 0.34], 6); s.body(2, RD); s.line(1, soft([[18.4, 16.03], [16.8, 16.06], [16.26, 16.75], [16.26, 18.3], [16.38, 19.8]], false)); shelf(s, [19, 16.6, east], 3);
  /* the rooms to the south */
  desk(s, [19.14, 18.7, west], { hair: 1, coat: true }); waits(s, 20.9, 19.5, -0.9, { hair: 2 }); couch(s, [23.5, 18.4]); basin(s, [23.9, 17, east]); disc(s, 22.6, 18.4, 0.18);
  desk(s, [26.35, 18.4, east], {}, 1.5); desk(s, [26.35, 18.4, west], { hair: 3 }, 1.5); shelf(s, [24.04, 20.3, west], 2.8); plant(s, 28.45, 20.1, 0.35, 7);
  each(3, (i) => disc(s, 32.1 + cos(i * 2.09) * 0.42, 18 + sin(i * 2.09) * 0.42, 0.24)); person(s, 31.25, 18.35, east, { hair: 2 }); person(s, 32.95, 18.1, west, { hair: 1 }); s.at(32.1, 18.3, 0, () => bed(s, 0, 0, 0, true));
  s.body(2, rbox(33.9, 17.2, 0.5, 0.9, 0.04, 2), () => each(5, (i) => s.line(1, [[34, 17.34 + i * 0.15], [34.3, 17.34 + i * 0.15]]))); s.body(2, rbox(30, 18.9, 0.6, 0.6, 0.06, 2), () => s.line(1, box(30.12, 19, 0.36, 0.2), true)); shelf(s, [35, 20.54, up], 3.6); each(2, (i) => basin(s, [31.4 + i * 0.7, 16.04]));
  each(4, (i) => { waits(s, 37.2 + i * 0.9, 17.72, up, [, { hair: 0 }, , { hair: 3 }][i]); waits(s, 37.2 + i * 0.9, 19.3, 0, [{ hair: 1 }][i]); }); s.body(2, rbox(36.7, 18, 3.75, 1.02, 0.2, 3), () => each(3, (i) => s.at(37.4 + i * 1.1, 18.4, 0.2 - i * 0.2, () => s.line(1, box(0, 0, 0.21, 0.3), true)))); plant(s, 41.3, 16.5, 0.36, 2);
  /* the way in */
  s.line(2, [[13.95, 20.66], [14.5, 20.66]]).line(2, [[15.3, 20.66], [15.86, 20.66]]).line(1, [[13.9, 20.78], [15.9, 20.78]]); s.line(1, box(14.1, 19.1, 1.6, 1.2), true).hatch(box(14.1, 19.1, 1.6, 1.2), 3.1, PI / 2);
  building(s); s.hide(box(4.1, 4.5, 38, 16.4)); 
  /* outside */
  walks(s, 14.6, 22, 0.05, 3); TREES.forEach(([x, y, r], i) => tree(s, x, y, r, i * 7 + 2)); for (const [x, y, r, n] of BUSH) tree(s, x, y, r, n);
  car(s, 25.6, 24, west); car(s, 38.4, 24, west);
  s.shade(box(4.1, 4.5, 38, 16.4), 3.4, 3.6);
  for (const x of [13.7, 16.1]) s.line(1, [[x, 21], [x, 22.9]]); each(3, (i) => s.line(0, [[13.7, 21.5 + i * 0.6], [16.1, 21.5 + i * 0.6]])); for (const y of [22.85, 22.97]) s.line(1, [[16.1, y], [60, y]]).line(1, [[-20, y], [13.7, y]]); each(4, (i) => s.line(1, [[22.6 + i * 6.4, 22.97], [22.6 + i * 6.4, 25]]));
  s.flat(() => { s.line(2, [[104, 626], [364, 626]]); each(3, (i) => s.line(2, [[104 + i * 130, 620], [104 + i * 130, 632]])); });
  return s;
}

/* the three plans in their order. The worker computes them beside the page (heights.worker.ts) */
export const PLANS = [drawScreen, drawRoom, drawFloor];
/** the paths of one of them */
export const plan = (i: number) => PLANS[i]!().d;
