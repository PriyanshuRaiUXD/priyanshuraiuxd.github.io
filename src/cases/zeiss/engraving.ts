/* The eardrum as an engraving. Every line is computed, so every line can
   swing: 300 fibres run from the umbo to the rim, rings cross them where it is
   dark, light comes from the upper left. Units: half the width of the drum = 1,
   y goes DOWN as on a screen. Unmirrored = right ear, as a doctor sees it. */


import { EASE, PEN, rest, SWING, TILT, UX, UY, type Run } from './drum';

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* small steady noise */
function noise(seed: number) {
  const g = new Float32Array(4096); let s = seed * 9301 + 49297; for (let i = 0; i < g.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; g[i] = s / 0x3fffffff - 1; }
  const at = (x: number, y: number) => g[((x & 63) + ((y & 63) << 6)) & 4095]!;
  return (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b; };
}
const n1 = noise(3), n2 = noise(11), n3 = noise(29);

/** the outline, seen from the centre */
const rim = (a: number) => (1 + 0.022 * Math.cos(2 * a - 0.6) + 0.012 * Math.sin(3 * a + 0.4)) * Math.hypot(Math.cos(a), 1.09 * Math.sin(a));
/** distance from the umbo to the outline in every direction */
const REACH = new Float32Array(721);
for (let i = 0; i <= 720; i++) {
  const a = (i / 720) * TAU, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 2;
  for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2, x = UX + c * m, y = UY + s * m; if (Math.hypot(x, y) < rim(Math.atan2(y, x))) lo = m; else hi = m; }
  REACH[i] = lo;
}
const reach = (a: number) => { const f = ((((a % TAU) + TAU) % TAU) / TAU) * 720, i = Math.floor(f); return REACH[i]! + (REACH[Math.min(720, i + 1)]! - REACH[i]!) * (f - i); };

/* the hammer handle: from the umbo up and forward to its short process */
const HX = 0.34, HY = -0.80, HL = Math.hypot(HX, HY);
const handle = (t: number): [number, number] => [UX + HX * t + 0.05 * t * t, UY + HY * t];
const handleW = (t: number) => 0.030 + 0.030 * t ** 1.3 + 0.020 * Math.exp(-(((t - 0.03) / 0.09) ** 2));
function toHandle(x: number, y: number) { const t = clamp(((x - UX) * HX + (y - UY) * HY) / (HL * HL), 0, 1), h = handle(t); return { d: Math.hypot(x - h[0], y - h[1]), t, side: (x - h[0]) * HY - (y - h[1]) * HX }; }

/** where and how much it swings: more on the soft back half, never at the rim, little on the handle */
export function give(x: number, y: number) {
  const r = Math.hypot(x, y) / rim(Math.atan2(y, x)), edge = clamp(1 - r ** 4), h = toHandle(x, y);
  return edge * (0.34 + 0.86 * Math.exp(-(((x + 0.44) / 0.36) ** 2 + ((y - 0.06) / 0.52) ** 2)) + 0.62 * Math.exp(-(((x - 0.50) / 0.28) ** 2 + ((y - 0.16) / 0.42) ** 2))) * (0.45 + 0.55 * smooth(0.02, 0.22, h.d));
}
/* the bright triangle every doctor looks for: 5 o'clock in a right ear */
const LIGHT = 1.02;
function inLight(x: number, y: number) { const dx = x - UX, dy = y - UY, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx) - LIGHT; a = Math.atan2(Math.sin(a), Math.cos(a)); return d > 0.085 && d < 0.60 + 0.07 * n3(a * 30 + 40, 2) - 0.5 * a * a && Math.abs(a) < 0.205; }

/** how dark the paper should look at this place, 0..1 */
function dark(x: number, y: number) {
  const e = 0.012, nx = -(rest(x + e, y) - rest(x - e, y)) / (2 * e), ny = -(rest(x, y + e) - rest(x, y - e)) / (2 * e), l = 1 / Math.hypot(nx, ny, 1);
  const lit = clamp((nx * -0.52 + ny * -0.60 + 0.62) * l), r = Math.hypot(x, y) / rim(Math.atan2(y, x)), h = toHandle(x, y);
  let v = 0.96 - 1.12 * lit ** 1.25;
  v += 0.46 * smooth(0.80, 1, r) + 0.17 * n1(x * 2.3 + 9, y * 2.3) + 0.10 * n2(x * 6 + 3, y * 6);
  v += 0.32 * Math.exp(-(((x + 0.36 + (y + 0.5) * 0.12) / 0.075) ** 2)) * smooth(-0.86, -0.7, y) * (1 - smooth(-0.22, -0.02, y));      /* the anvil shines through */
  v += 0.55 * Math.exp(-((Math.max(0, h.d - handleW(h.t)) / 0.055) ** 2)) * (h.side < 0 ? 0.25 : 1) * smooth(0.04, 0.2, h.t);          /* shade beside the handle */
  return clamp(v, 0, 1.1);
}

const level = (i: number, n: number) => { for (let k = 0; k < n; k++) if (i % (1 << (n - k)) === 0) return k; return n; };

/** q = how many lines. cut = where the end of the ear canal stops around the drum (its rim is 1): the first window has a scale there */
export function engrave(q = 1, cut = 0): Run[] {
  const out: Run[] = [];
  const push = (pen: Run['pen'], pts: number[], at: number) => { if (pts.length < 6) return; const m = pts.length / 2, p = new Float32Array(m * 4); for (let i = 0; i < m; i++) { const x = pts[i * 2]!, y = pts[i * 2 + 1]!, r = Math.hypot(x, y) / rim(Math.atan2(y, x)); p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = r > 1.004 ? 0 : rest(x, y); p[i * 4 + 3] = r > 1.004 ? 0 : give(x, y); } out.push({ pen, p, at }); };
  /** walk along a line and lift the pen wherever `on` says so */
  const line = (pen: Run['pen'], n: number, f: (t: number) => [number, number], on: (x: number, y: number, t: number) => boolean, at: number, min = 4) => {
    let run: number[] = []; const end = () => { if (run.length >= min * 2) push(pen, run, at); run = []; };
    for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = f(t); if (on(x, y, t)) run.push(x, y); else end(); } end();
  };
  const onHandle = (x: number, y: number) => { const h = toHandle(x, y); return h.d < handleW(h.t) + 0.008; };

  /* 1 the rim: a ring of firm tissue, open at the top */
  const gap = (a: number) => { const d = Math.atan2(Math.sin(a + Math.PI / 2 - 0.12), Math.cos(a + Math.PI / 2 - 0.12)); return Math.abs(d) < 0.20; };
  for (const [k, pen] of [[1, 3], [1.045, 2], [1.022, 0]] as const) line(pen, 260, (t) => { const a = t * TAU - 1.2, r = rim(a) * (k + 0.004 * n2(Math.cos(a) * 5, Math.sin(a) * 5 + k * 9)); return [Math.cos(a) * r, Math.sin(a) * r]; }, (x, y) => !gap(Math.atan2(y, x)), 0);
  const ticks = Math.round(210 * q); for (let i = 0; i < ticks; i++) { const a = (i / ticks) * TAU + 0.01 * n1(i, 3); if (gap(a)) continue; const c = Math.cos(a), s = Math.sin(a), r = rim(a), sh = c * 0.6 + s * 0.7; if (sh < -0.2 && i % 2) continue; line(0, 4, (t) => { const k = 1.003 + 0.037 * t; return [c * r * k + s * 0.012 * t, s * r * k - c * 0.012 * t]; }, () => true, 0.02 + (0.05 * i) / ticks, 3); }

  /* 2 the handle, its end and its short process */
  const side = (sgn: number) => (t: number): [number, number] => { const a = handle(t), b = handle(Math.min(1, t + 0.01)), dx = b[0] - a[0] || HX * 0.01, dy = b[1] - a[1] || HY * 0.01, l = Math.hypot(dx, dy), w = handleW(t) * (1 - 0.0 * t); return [a[0] - (dy / l) * w * sgn, a[1] + (dx / l) * w * sgn]; };
  line(2, 40, (t) => side(1)(t * 0.94), () => true, 0.10); line(2, 40, (t) => side(-1)(t * 0.94), () => true, 0.11);
  line(2, 18, (t) => { const a = Math.atan2(-HY, -HX) - Math.PI / 2 + Math.PI * t, w = handleW(0); return [UX + Math.cos(a) * w, UY + Math.sin(a) * w]; }, () => true, 0.12);
  /* short strokes around the bone give it a round body */
  for (let k = 0; k < 46; k++) { const t0 = 0.05 + k * 0.0188, w = 0.30 + 0.22 * ((k * 0.618) % 1) + (t0 > 0.7 ? 0.1 : 0); line(0, 6, (t) => { const s = side(1)(t0 + 0.012 * Math.sin(t * w * Math.PI)), o = side(-1)(t0 + 0.012 * Math.sin(t * w * Math.PI)); return [s[0] + (o[0] - s[0]) * t * w, s[1] + (o[1] - s[1]) * t * w]; }, () => true, 0.13 + 0.0003 * k, 3); }
  for (let k = 0; k < 2; k++) { const u = 0.86 - k * 0.24; line(0, 40, (t) => { const s = side(1)(t * 0.93), o = side(-1)(t * 0.93), m = (1 - u) / 2; return [s[0] + (o[0] - s[0]) * m, s[1] + (o[1] - s[1]) * m]; }, (_x, _y, t) => k < 3 || (t > 0.1 + 0.05 * k && t < 0.9 - 0.09 * k), 0.13 + 0.004 * k); }
  const K = handle(0.99), kr = 0.082;
  line(2, 40, (t) => { const a = t * TAU; return [K[0] + 0.012 + Math.cos(a) * kr, K[1] + Math.sin(a) * kr * 0.88]; }, () => true, 0.15);
  for (let k = 1; k < 7; k++) line(0, 22, (t) => { const a = -0.5 + 2.5 * t, r = kr * (1 - k * 0.11); return [K[0] + 0.012 + Math.cos(a) * r + 0.004 * k, K[1] + Math.sin(a) * r * 0.88 + 0.005 * k]; }, (_x, _y, t) => t > k * 0.06 && t < 1 - k * 0.06, 0.155);
  /* the two folds that run from it to the rim */
  for (const sgn of [-1, 1]) for (let k = 0; k < 3; k++) line(k ? 0 : 1, 30, (t) => { const a = -Math.PI / 2 + 0.12 + sgn * 0.62, r = rim(a), ex = Math.cos(a) * r, ey = Math.sin(a) * r, x = K[0] + sgn * kr * 0.7, y = K[1] - 0.012 + k * 0.016; return [x + (ex - x) * t, y + (ey - y) * t + 0.055 * Math.sin(t * Math.PI) + k * 0.004]; }, (_x, _y, t) => t > k * 0.08 && t < 1 - k * 0.14, 0.17);
  /* the slack part above the folds */
  for (let k = 0; k < 9; k++) line(0, 26, (t) => { const a = -Math.PI / 2 + 0.12 + (t - 0.5) * (1.02 - k * 0.085), r = rim(a) * (0.985 - k * 0.019); return [Math.cos(a) * r, Math.sin(a) * r + 0.004 * n1(t * 9, k)]; }, (x, y) => Math.hypot(x - K[0] - 0.012, y - K[1]) > kr + 0.012 && dark(x, y) > 0.1 + (k % 3) * 0.14, 0.18);

  /* 3 the fibres: long lines from the umbo to the rim, fewer where it is bright */
  const N = Math.round(400 * q / 8) * 8, thr = [-1, 0.10, 0.26, 0.45], from = [0.075, 0.16, 0.29, 0.47];
  for (let i = 0; i < N; i++) {
    const L = level(i, 3), a0 = (i / N) * TAU, j = n3(i * 0.7, 5), slack = (a: number) => Math.abs(Math.atan2(Math.sin(a + Math.PI / 2 - 0.12), Math.cos(a + Math.PI / 2 - 0.12))) < 0.56;
    line(L < 1 ? 1 : 0, 46, (t) => { const s = 0.05 + 0.95 * t, a = a0 + 0.030 * n1(Math.cos(a0) * 3 + s * 2.2, Math.sin(a0) * 3 + 7) + 0.010 * Math.sin(s * 9 + a0 * 5), r = s * reach(a) * 0.992; return [UX + Math.cos(a) * r, UY + Math.sin(a) * r]; },
      (x, y, t) => { const s = 0.05 + 0.95 * t; if (s < from[L]! + 0.05 * j || onHandle(x, y) || inLight(x, y)) return false; if (slack(Math.atan2(y, x)) && Math.hypot(x, y) / rim(Math.atan2(y, x)) > 0.80) return false; if (Math.hypot(x - K[0] - 0.012, y - K[1]) < kr + 0.012) return false; return dark(x, y) + 0.05 * j > thr[L]!; }, 0.2 + 0.5 * ((i * 0.618) % 1));
  }
  /* 4 the rings: they cross the fibres in the shade */
  const M = Math.round(76 * q / 4) * 4, rt = [0.40, 0.55, 0.70];
  for (let k = 2; k < M; k++) {
    const L = level(k, 2), s = k / M;
    line(0, 230, (t) => { const a = t * TAU + k * 0.7, r = s * reach(a) * (1 + 0.012 * n2(Math.cos(a) * 4 + k, Math.sin(a) * 4)); return [UX + Math.cos(a) * r, UY + Math.sin(a) * r]; },
      (x, y) => !onHandle(x, y) && !inLight(x, y) && Math.hypot(x - K[0] - 0.012, y - K[1]) > kr + 0.012 && dark(x, y) + 0.06 * n3(x * 9, y * 9) > rt[L]!, 0.7 + 0.18 * s, 5);
  }
  /* 6 vessels: along the handle and in from the rim */
  const vessel = (x: number, y: number, a: number, len: number, deep: number, at: number, seed: number) => {
    const pts: number[] = [x, y]; const steps = Math.round(len / 0.022);
    for (let i = 0; i < steps; i++) { a += 0.24 * n2(seed * 7 + i * 0.35, seed); x += Math.cos(a) * 0.022; y += Math.sin(a) * 0.022; if (Math.hypot(x, y) / rim(Math.atan2(y, x)) > 0.985 || inLight(x, y)) break; pts.push(x, y); if (deep < 2 && i > 4 && (i + seed) % 8 === 0) vessel(x, y, a + (((i + seed) >> 3) % 2 ? 0.7 : -0.7), len * 0.42, deep + 1, at + 0.01, seed + i + 1); }
    push(deep ? 0 : 1, pts, at);
  };
  { const v = side(-1)(0.92), w = side(1)(0.9); vessel(v[0] - 0.02, v[1], Math.atan2(-HY, -HX) + 0.10, 0.78, 0, 0.92, 2); vessel(w[0] + 0.02, w[1] + 0.02, Math.atan2(-HY, -HX) - 0.16, 0.62, 0, 0.93, 5); }
  for (const [a, l, s] of [[2.5, 0.42, 3], [3.35, 0.36, 9], [1.75, 0.34, 14], [0.05, 0.30, 21], [-2.55, 0.34, 33]] as const) { const r = rim(a) * 0.97; vessel(Math.cos(a) * r, Math.sin(a) * r, a + Math.PI, l, 0, 0.94, s); }

  /* 7 the end of the ear canal around it, fading into the paper */
  const W = Math.round(34 * q);
  for (let k = 1; k <= W; k++) {
    const u = k / W, sc = 1.06 + 0.40 * u ** 1.25, L = level(k, 2), fade = cut ? 0.9 * smooth(cut - 0.13, cut, sc) : 0; if (cut && sc > cut) break;
    line(L < 1 ? 1 : 0, 220, (t) => { const a = t * TAU + k, r = rim(a) * sc * (1 + 0.014 * n1(Math.cos(a) * 2 + u * 2, Math.sin(a) * 2)); return [Math.cos(a) * r - 0.05 * u, Math.sin(a) * r - 0.03 * u]; },
      (x, y) => { const a = Math.atan2(y, x), v = 0.92 - 0.98 * u - fade + 0.26 * (Math.cos(a - 0.85)) + 0.20 * n1(x * 2 + 4, y * 2 + 8); return v > [0.14, 0.32, 0.48][L]! + 0.10 * n3(x * 7, y * 7); }, 0.86 + 0.14 * u, 6);
  }
  return out.sort((a, b) => a.at - b.at);
}

export interface Look { /** -1..1, where in its swing the skin is */ swing?: number; /** 0..1, how much of the drawing exists */ done?: number; mirror?: boolean; /** px per unit */ size: number; x: number; y: number; ink: string; /** thickness of the pens, 1 = as designed for 1 unit = 150 px */ pen?: number }
/** one frame without a graphics chip */
export function drawDrum(g: CanvasRenderingContext2D, runs: Run[], o: Look) {
  const { size: S, x: X, y: Y, swing = 0, done = 1 } = o, m = o.mirror ? -1 : 1, c = Math.cos(TILT), s = Math.sin(TILT), amp = SWING * swing, ease = EASE, f0 = done >= 1 ? 1e9 : (runs.length + ease) * done, n = Math.min(runs.length, Math.ceil(f0));
  g.strokeStyle = o.ink; g.lineCap = 'round'; g.lineJoin = 'round'; const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < n; i++) { const { p, pen } = runs[i]!, d = paths[pen]!, e = f0 - i >= ease ? p.length : Math.ceil((p.length / 4) * ((f0 - i) / ease)) * 4; for (let k = 0; k < e; k += 4) { const z = p[k + 2]! + amp * p[k + 3]!, w = 1 / (1 - 0.16 * z), px = X + m * p[k]! * w * S, py = Y + (p[k + 1]! * c - z * s) * w * S; if (k) d.lineTo(px, py); else d.moveTo(px, py); } }
  const th = o.pen ?? 1; paths.forEach((d, i) => { g.lineWidth = PEN[i]! * th; g.stroke(d); });
}
