/* The drawing board for the plans of this project: shapes, a sheet on which
   things in front hide what lies behind, and the things that stand in a plan.
   Same hand as in ../zeiss/heights.tsx (copied from there, because every project is loaded alone). */
export type P = [number, number];
export type Box = [number, number, number, number];
export const { PI, sin, cos, hypot, abs, min, max, round, floor, ceil, log, atan2 } = Math, TAU = PI * 2;
export const rnd = (i: number) => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ── shapes ────────────────────────────────────────────────────────────── */
export const box = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const oval = (x: number, y: number, a: number, b = a, n = 28, from = 0, to = TAU): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(from, to, i / n); return [x + cos(t) * a, y + sin(t) * b] as P; });
export const rbox = (x: number, y: number, w: number, h: number, r: number, n = 4): P[] => [[x + w - r, y + r, -PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, PI / 2], [x + r, y + r, PI]].flatMap(([a, b, t]) => oval(a!, b!, r, r, n, t!, t! + PI / 2));
/** a soft line through all points */
export function soft(q: P[], shut = true, n = 5): P[] {
  const L = q.length, at = (i: number) => (shut ? q[(i + L) % L]! : q[max(0, min(L - 1, i))]!), out: P[] = [];
  for (let i = 0; i < (shut ? L : L - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v); out.push([f(0), f(1)]); } }
  if (!shut) out.push(q[L - 1]!); return out;
}
export const side = (q: P[], w: (t: number) => number): P[] => q.map((p, i) => { const a = q[max(0, i - 1)]!, b = q[min(q.length - 1, i + 1)]!, l = hypot(b[0] - a[0], b[1] - a[1]) || 1, d = w(i / (q.length - 1)); return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d]; });
/** an arm, a leg, a cable: a soft line with a body */
export function limb(q: P[], w: number[], n = 5): P[] {
  const c = soft(q, false, n), f = (t: number) => { const k = min(w.length - 1.001, t * (w.length - 1)), i = floor(k); return mix(w[i]!, w[i + 1]!, k - i); }, z = c[c.length - 1]!, y = c[c.length - 2]!, a = atan2(z[1] - y[1], z[0] - y[0]), r = w[w.length - 1]!;
  return [...side(c, f), ...oval(z[0], z[1], r, r, 6, a + PI / 2, a - PI / 2), ...side(c, (t) => -f(t)).reverse()];
}
export function hull(q: P[]): P[] { const s = [...q].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (v: P[]) => { const h: P[] = []; for (const p of v) { while (h.length > 1) { const a = h[h.length - 2]!, b = h[h.length - 1]!; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; }; return [...half(s), ...half([...s].reverse())]; }
export const inside = (q: P[], x: number, y: number) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i]!, b = q[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

/* ── the sheet ─────────────────────────────────────────────────────────── */
/** 0 = tone (hatching), 1 to 4 = the pens, 5 to 7 = the golden line */
export type Pen = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const PENS = [0.6, 0.6, 0.9, 1.3, 2, 1.2, 3, 2];
export class Sheet {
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
  /** a crowd (a wood, a town): its members hide each other, for the rest only the outline q counts */
  crowd(q: P[], f: () => void, gap?: number) { const n = this.over.length; f(); this.over.length = n; return this.hide(q, gap); }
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
export function walls(s: Sheet, solid: Box[], open: Box[], pen: Pen, step = 0) {
  const uq = (v: number[]) => [...new Set(v.map((x) => round(x * 1000) / 1000))].sort((a, b) => a - b), all = [...solid, ...open], xs = uq(all.flatMap((r) => [r[0], r[2]])), ys = uq(all.flatMap((r) => [r[1], r[3]]));
  const at = (r: Box, x: number, y: number) => x > r[0] && x < r[2] && y > r[1] && y < r[3], on = (i: number, j: number) => { if (i < 0 || j < 0 || i > xs.length - 2 || j > ys.length - 2) return false; const x = (xs[i]! + xs[i + 1]!) / 2, y = (ys[j]! + ys[j + 1]!) / 2; return solid.some((r) => at(r, x, y)) && !open.some((r) => at(r, x, y)); };
  for (let j = 0; j < ys.length; j++) { let a = -1; for (let i = 0; i < xs.length; i++) { const e = on(i, j - 1) !== on(i, j); if (e && a < 0) a = i; if (!e && a >= 0) { s.line(pen, [[xs[a]!, ys[j]!], [xs[i]!, ys[j]!]]); a = -1; } } }
  for (let i = 0; i < xs.length; i++) { let a = -1; for (let j = 0; j < ys.length; j++) { const e = on(i - 1, j) !== on(i, j); if (e && a < 0) a = j; if (!e && a >= 0) { s.line(pen, [[xs[i]!, ys[a]!], [xs[i]!, ys[j]!]]); a = -1; } } }
  if (step) for (let j = 0; j < ys.length - 1; j++) { let a = -1; for (let i = 0; i < xs.length; i++) { const e = on(i, j); if (e && a < 0) a = i; if (!e && a >= 0) { s.hatch(box(xs[a]!, ys[j]!, xs[i]! - xs[a]!, ys[j + 1]! - ys[j]!), step); a = -1; } } }
}

/* ── things that stand in both plans, in metres. fine = close enough to see the small parts ── */
export interface Who { /** 0 short, 1 bun, 2 bald, 3 long */ hair?: number; arms?: [P[], P[]]; legs?: 'walk' | 'sit' | 'none'; coat?: boolean; lean?: number }
/** somebody seen from above, looking up the sheet */
export function person(s: Sheet, x: number, y: number, a: number, { hair = 0, arms = [[[-0.2, 0.02], [-0.27, -0.12], [-0.17, -0.3]], [[0.2, 0.02], [0.27, -0.12], [0.17, -0.3]]], legs = 'none', coat = false, lean = 0 }: Who = {}) {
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
export function swivel(s: Sheet, x: number, y: number, a: number) {
  const f = s.k > 100;
  s.at(x, y, a, () => {
    s.body(f ? 3 : 1, limb([[-0.2, 0.2], [0, 0.265], [0.2, 0.2]], [0.028, 0.034, 0.028]), f ? () => s.line(1, soft([[-0.19, 0.2], [0, 0.26], [0.19, 0.2]], false)) : undefined, 1.2);
    if (f) for (const m of [-1, 1]) s.body(2, rbox(m * 0.27 - 0.03, -0.12, 0.06, 0.26, 0.028), () => s.line(1, [[m * 0.27, -0.08], [m * 0.27, 0.1]]));
    s.body(f ? 2 : 1, rbox(-0.235, -0.24, 0.47, 0.46, 0.09), f ? () => s.line(1, rbox(-0.215, -0.22, 0.43, 0.42, 0.075), true) : undefined, 1.2);
    if (f) for (let i = 0; i < 5; i++) s.at(0, 0, (i / 5) * TAU + 0.3, () => { s.body(2, oval(0, -0.32, 0.026, 0.03, 12)); s.body(1, [[-0.018, -0.05], [-0.011, -0.31], [0.011, -0.31], [0.018, -0.05]]); });
  });
}
export const chair = (s: Sheet, x: number, y: number, a: number) => s.at(x, y, a, () => { s.body(1, rbox(-0.23, 0.17, 0.46, 0.07, 0.03, 2), undefined, 0.8); s.body(1, rbox(-0.24, -0.24, 0.48, 0.44, 0.06, 2), undefined, 1); });
/** hinge, direction of the closed leaf, direction in which it opens */
export function door(s: Sheet, x: number, y: number, [cx, cy]: P, [ox, oy]: P, w = 0.9) {
  const f = s.k > 100, A = atan2(oy, ox), B = atan2(cy, cx), d = atan2(sin(B - A), cos(B - A)), t = 0.045;
  s.body(f ? 3 : 2, [[x, y], [x + ox * w, y + oy * w], [x + ox * w + cx * t, y + oy * w + cy * t], [x + cx * t, y + cy * t]], undefined, 1);
  if (f) s.at(x + ox * (w - 0.07), y + oy * (w - 0.07), atan2(cy, cx), () => s.line(2, [[-0.05, 0], [-0.05, -0.0], [0.1, 0], [0.1, 0.09]]));
  s.line(1, oval(x, y, w, w, 24, A, A + d));
}
/** a window in a wall that runs from x to x + w (or down, when up is set) */
export function pane(s: Sheet, x: number, y: number, w: number, t: number, up = false) {
  const q = (a: number, b: number): P => (up ? [x + b, y + a] : [x + a, y + b]), f = s.k > 100;
  s.line(f ? 2 : 1, [q(0, 0), q(w, 0)]).line(f ? 2 : 1, [q(0, t), q(w, t)]);
  for (const v of f ? [0.42, 0.5, 0.58] : [0.5]) s.line(1, [q(0, t * v), q(w, t * v)]);
  if (f) for (const v of [0, 0.5, 1]) { const c = q(mix(0.03, w - 0.03, v), t / 2); s.body(2, box(c[0] - (up ? 0.045 : 0.03), c[1] - (up ? 0.03 : 0.045), up ? 0.09 : 0.06, up ? 0.06 : 0.09), undefined, 0.5); }
}
/** a tree or a bush as an architect sets it into a plan */
export function tree(s: Sheet, x: number, y: number, r: number, seed = 1) {
  const n = max(9, round(r * 7) + 6), k = r * s.k, q: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.25 * rnd(seed + i), R = r * (0.88 + 0.16 * rnd(seed * 3 + i)), b = ((i + 1) / n) * TAU + 0.25 * rnd(seed + ((i + 1) % n)), S = r * (0.88 + 0.16 * rnd(seed * 3 + ((i + 1) % n))), p: P = [x + cos(a) * R, y + sin(a) * R], z: P = [x + cos(b) * S, y + sin(b) * S], m = (a + b) / 2, c: P = [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2], h = hypot(z[0] - p[0], z[1] - p[1]) / 2; q.push(...oval(c[0], c[1], h, h, s.k > 100 ? 6 : 5, m - PI / 2, m + PI / 2).slice(0, -1)); }
  s.body(k > 60 && s.k > 100 ? 2 : 1, q, () => {
    if (k < 9) return; const arms = k > 26 ? 7 : 5;
    for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU + rnd(seed + 40 + i) * 0.7, L = r * (0.62 + 0.24 * rnd(seed + 50 + i)), w = 0.16 * (rnd(seed + 60 + i) - 0.5), pt = (t: number, o = 0): P => [x + cos(a + w * t * 4 + o) * L * t, y + sin(a + w * t * 4 + o) * L * t]; s.line(1, [pt(0), pt(0.35), pt(0.7), pt(1)]); if (k > 26) for (const [t, o] of [[0.45, 0.42], [0.62, -0.36], [0.78, 0.26]] as const) s.line(0, [pt(t), pt(t + 0.24, o)]); }
    if (k > 26) for (let j = 1; j < 4; j++) for (let i = 0; i < 8; i++) { const a = -0.35 + i * 0.27 + rnd(seed + j * 9 + i) * 0.1, R = r * (0.93 - j * 0.13); s.line(0, oval(x + cos(a) * R, y + sin(a) * R, r * 0.085, r * 0.085, s.k > 100 ? 5 : 3, a - 1.3, a + 1.3)); }
  }, 1.4);
}
/** a plant in a pot, leaf by leaf, the upper leaves first */
export function plant(s: Sheet, x: number, y: number, r: number, seed: number) {
  const f = s.k > 100, n = f ? 15 : 8;
  for (let i = 0; i < n; i++) s.at(x, y, i * 2.4 + rnd(seed + i) * 0.5, () => { const L = r * mix(0.5, 1, i / n), w = r * 0.15, b = 0.1 * r * (rnd(seed + 20 + i) - 0.5); s.body(f ? 2 : 1, soft([[0, -r * 0.04], [w * 0.8, -L * 0.35], [w + b, -L * 0.62], [b * 2, -L], [-w + b, -L * 0.62], [-w * 0.8, -L * 0.35]]), f ? () => { s.line(1, soft([[0, -L * 0.1], [b * 0.6, -L * 0.5], [b * 1.8, -L * 0.94]], false)); for (const m of [-1, 1]) for (const k of [0.35, 0.52, 0.68]) s.line(0, [[b * k, -L * k], [b * k + m * w * 0.66, -L * (k + 0.12)]]); } : undefined, f ? 1.4 : 0.7); });
  s.body(f ? 2 : 1, oval(x, y, r * 0.46, r * 0.46, 26), f ? () => s.line(1, oval(x, y, r * 0.4, r * 0.4, 26)) : undefined);
}

/** a bed, the pillow is at the top; 0.95 x 2.05 m */
export function bed(s: Sheet, x: number, y: number, a: number, who = false) {
  const f = s.k > 100;
  s.at(x, y, a, () => {
    if (who) s.body(1, oval(0, -0.68, 0.085, 0.11, 14), undefined, 0.8);
    s.body(1, rbox(-0.36, -0.9, 0.72, 0.42, 0.08, 2), undefined, 0.6);
    s.body(f ? 3 : 2, rbox(-0.475, -1.025, 0.95, 2.05, 0.06, 2), () => { s.line(1, [[-0.475, -0.36], [0.475, -0.36]]); s.line(1, [[-0.475, -0.22], [0.475, -0.22]]); if (who) { s.line(1, soft([[-0.2, -0.22], [-0.24, 0.3], [-0.15, 0.85], [0.02, 0.9], [0.17, 0.84], [0.24, 0.3], [0.2, -0.22]], false)); } });
  });
}
/** corners become round */
export const bend = (q: P[], r: number): P[] => q.flatMap((p, i) => {
  const a = q[i - 1], b = q[i + 1]; if (!a || !b) return [p]; const f = (c: P): P => { const l = hypot(c[0] - p[0], c[1] - p[1]) || 1, k = min(r, l / 2) / l; return [mix(p[0], c[0], k), mix(p[1], c[1], k)]; }, u = f(a), v = f(b);
  return Array.from({ length: 7 }, (_, k): P => { const t = k / 6, w = 1 - t; return [w * w * u[0] + 2 * w * t * p[0] + t * t * v[0], w * w * u[1] + 2 * w * t * p[1] + t * t * v[1]]; });
});
export const each = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i); };
export type At = [x: number, y: number, a?: number];
export function desk(s: Sheet, [x, y, a = 0]: At, who?: Who, w = 1.4) {
  s.at(x, y, a, () => {
    if (who) person(s, 0, 1.02, 0, { arms: [[[-0.2, 0.02], [-0.3, -0.16], [-0.14, -0.38]], [[0.2, 0.02], [0.3, -0.16], [0.16, -0.38]]], ...who });
    swivel(s, who ? 0 : 0.12, who ? 1.1 : 1.02, who ? 0 : 0.5); s.body(1, box(-0.3, 0.16, 0.6, 0.07), undefined, 0.8); s.body(1, box(-0.2, 0.42, 0.4, 0.14), undefined, 0.8); s.at(w / 2 - 0.3, 0.2, 0.2, () => s.body(1, box(-0.1, 0, 0.21, 0.3)));
    s.body(2, box(-w / 2, 0.02, w, 0.72));
  });
}
export const couch = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => s.body(2, rbox(-0.33, 0.04, 0.66, 1.95, 0.07, 2), () => { s.line(1, rbox(-0.22, 0.12, 0.44, 0.3, 0.08, 2), true); s.line(1, [[-0.33, 0.6], [0.33, 0.6]]).line(1, [[-0.33, 1.72], [0.33, 1.72]]); }));
export const shelf = (s: Sheet, [x, y, a = 0]: At, w: number, d = 0.42) => s.at(x, y, a, () => s.body(2, box(0, 0.02, w, d), () => { const n = round(w / 0.6); each(n, (i) => { if (i) s.line(1, [[(i / n) * w, 0.02], [(i / n) * w, d]]); each(4, (k) => { const u = ((i + 0.16 + k * 0.2) / n) * w, h = d * (0.3 + 0.4 * rnd(x * 7 + i * 5 + k)); s.line(0, box(u, 0.08, (0.14 / n) * w, h), true); }); }); }));
export const basin = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => s.body(1, rbox(-0.25, 0.02, 0.5, 0.4, 0.06, 2), () => { s.line(1, oval(0, 0.23, 0.17, 0.13, 16), true); s.line(1, [[0, 0.05], [0, 0.18]]); }));
export const wc = (s: Sheet, [x, y, a = 0]: At) => s.at(x, y, a, () => { s.body(1, soft([[-0.17, 0.2], [-0.19, 0.42], [0, 0.66], [0.19, 0.42], [0.17, 0.2]]), () => s.line(1, oval(0, 0.41, 0.11, 0.15, 14))); s.body(1, rbox(-0.2, 0.02, 0.4, 0.18, 0.03, 2)); });
export const disc = (s: Sheet, x: number, y: number, r: number, pen: Pen = 1) => s.body(pen, oval(x, y, r, r, 20), () => s.line(1, oval(x, y, r * 0.82, r * 0.82, 20)));
export const waits = (s: Sheet, x: number, y: number, a: number, who?: Who) => { if (who) person(s, x, y, a, { legs: 'sit', ...who }); chair(s, x, y, a); };
export const walks = (s: Sheet, x: number, y: number, a: number, hair = 0, coat = false) => person(s, x, y, a, { legs: 'walk', hair, coat });
export function car(s: Sheet, x: number, y: number, a: number) {
  s.at(x, y, a, () => {
    for (const m of [-1, 1]) s.body(1, soft([[m * 0.88, -0.75], [m * 1.05, -0.72], [m * 1.02, -0.6], [m * 0.88, -0.6]]));
    s.body(2, soft([[0, -2.24], [0.62, -2.14], [0.86, -1.6], [0.87, 0], [0.86, 1.6], [0.7, 2.14], [0, 2.22], [-0.7, 2.14], [-0.86, 1.6], [-0.87, 0], [-0.86, -1.6], [-0.62, -2.14]]), () => {
      s.line(1, soft([[-0.68, -0.72], [0, -0.92], [0.68, -0.72], [0.56, -0.2], [0, -0.3], [-0.56, -0.2]]), true).line(1, soft([[-0.6, 1.5], [0, 1.6], [0.6, 1.5], [0.54, 1.14], [0, 1.18], [-0.54, 1.14]]), true);
      s.hatch([[-0.56, -0.62], [0.6, -0.62], [0.5, -0.28], [-0.5, -0.28]], 3); for (const m of [-1, 1]) { s.line(1, [[m * 0.74, -0.6], [m * 0.64, -0.1], [m * 0.64, 1.08], [m * 0.72, 1.4]]); s.line(1, [[m * 0.64, 0.42], [m * 0.85, 0.42]]); s.line(1, soft([[m * 0.5, -2.06], [m * 0.6, -1.4], [m * 0.56, -0.92]], false)); }
    });
  });
}
export const way = (q: P[], w: (t: number) => number): P[] => [...side(q, w), ...side(q, (t) => -w(t)).reverse()];
/** a road or a river hides what lies under it, piece by piece: short pieces are quick to check */
export const under = (s: Sheet, q: P[], w: (t: number) => number, gap: number) => { for (let i = 0, n = q.length - 1; i < n; i += 8) { const p = q.slice(i, i + 9); s.hide(way(p, (t) => w((i + t * (p.length - 1)) / n)), gap); } };
export const blob = (x: number, y: number, a: number, b: number, seed: number, n = 11): P[] => soft(Array.from({ length: n }, (_, i): P => { const t = (i / n) * TAU, r = 0.8 + 0.34 * rnd(seed + i); return [x + cos(t) * a * r, y + sin(t) * b * r]; }));
export function town(s: Sheet, x: number, y: number, R: number, a: number, seed: number) {
  const W = 19, H = 13.5, n = ceil(R / W) + 1, all: P[] = [], q: { p: P[]; d: number; k: number }[] = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const k = seed + i * 31 + j * 7, u = i * W + (j % 2) * 5, v = j * H, d = hypot(u, v * 1.25) / R + 0.24 * rnd(k); if (d < 1) q.push({ d, k, p: box(u - W / 2 + 1.5, v - H / 2 + 1.3, W - 3 - 3 * rnd(k + 1), H - 2.6 - 2 * rnd(k + 2)) }); }
  q.forEach(({ p }) => all.push(...p));
  s.crowd(hull(all.map(([u, v]): P => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)])), () => s.at(x, y, a, () => q.forEach(({ p, d, k }) => {
    const [u, v] = p[0]!, w = p[1]![0] - u, h = p[2]![1] - v;
    if (d > 0.8) each(3, (i) => { if (rnd(k + i + 4) > 0.42) s.body(1, box(u + i * 6, v + rnd(k + i) * (h - 5), 3.4 + rnd(k + i + 9) * 1.4, 3.2), undefined, 0.6); });
    else s.body(1, p, () => { if (rnd(k + 5) > 0.3) s.hatch(p, 2.3); else s.line(0, box(u + 3, v + 3, w - 6, h - 6), true); }, 0.6);
  })), 6);
}
export const wood = (s: Sheet, x: number, y: number, a: number, b: number, seed: number) => { const q = blob(x, y, a, b, seed); s.crowd(q, () => {
  let k = seed * 9; for (let v0 = y + b * 1.2, j = 0; v0 > y - b * 1.2; v0 -= 6, j++) for (let u0 = x - a * 1.2 + (j % 2) * 4.8; u0 < x + a * 1.2; u0 += 9.6) {
    k++; const u = u0 + 5 * rnd(k), v = v0 + 4 * rnd(k + 50), r = 2.7 + 2.4 * rnd(k + 99) ** 2; if (!inside(q, u, v) || rnd(k + 7) < 0.1) continue;
    s.line(1, oval(u, v, r, r, 8, 2.4, 7)).line(0, [[u + r * 0.2, v + r * 0.75], [u + r * 0.75, v - r * 0.1]]).line(0, [[u + r * 0.4, v + r], [u + r + 2.6, v + r]]).hide(oval(u, v, r, r, 8), 0.7);
  }
}, 3); };
export function hill(s: Sheet, x: number, y: number, a: number, b: number, n: number, seed: number) {
  const ring = (t: number) => oval(0, 0, 1, 1, 64).map(([c, d], i): P => { const w = (i / 64) * TAU, r = t * (1 + 0.16 * sin(2 * w + seed) + 0.09 * sin(3 * w + seed * 2.3) * t + 0.05 * sin(7 * w + seed)); return [x + c * a * r + (1 - t) * a * 0.12, y + d * b * r - (1 - t) * b * 0.1]; });
  for (let i = 1; i <= n; i++) s.line(i % 4 === 0 ? 1 : 0, ring(i / n)); s.hide(ring(1), 4);
}
