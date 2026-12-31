/* How the eyes move: draw/foureyes/pose.mjs with types. pose(face, look, shut)
   returns lines in plate units. They replace the parts ball, iris, lid and lash
   of the still plate. look in degrees, x > 0 = to the right, y > 0 = down;
   shut 0 = open, 1 = closed. The upper lid follows the look down by itself. */
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Fn = (d: number) => number;
interface Bit { s: number; pen: number; p: Float32Array }
export interface FaceFile { far: boolean; k: number; ox: number; oy: number; cd: number; ri: number; depth: number; d: number[]; up: number[]; lo: number[]; shut: number[]; crease: [number, number][]; glint: [number, number][]; ball: number[][]; lid: number[][]; iris: number[][]; lash: number[][] }
export interface Face { far: boolean; k: number; ox: number; oy: number; cd: number; ri: number; depth: number; d0: number; d1: number; glint: [number, number][]; up: Fn; lo: Fn; down: Fn; crease: Fn; ball: Bit[]; lid: Bit[]; iris: Bit[]; lash: Bit[] }
/** once per file */
export function ready(f: FaceFile): Face {
  const n = f.d.length, d0 = f.d[0]!, step = (f.d[n - 1]! - d0) / (n - 1);
  const at = (l: number[]): Fn => (d) => { const k = clamp((d - d0) / step, 0, n - 1), i = Math.min(n - 2, Math.floor(k)); return mix(l[i]!, l[i + 1]!, k - i); };
  const c = f.crease, cn = c.length, cs = (c[cn - 1]![0] - c[0]![0]) / (cn - 1), crease: Fn = (d) => { const k = clamp((d - c[0]![0]) / cs, 0, cn - 1), i = Math.min(cn - 2, Math.floor(k)); return mix(c[i]![1], c[i + 1]![1], k - i); };
  const pts = (r: number[], from: number, q: number) => { const o = new Float32Array(r.length - from); for (let i = from; i < r.length; i++) o[i - from] = r[i]! / q; return o; };
  const two = (l: number[][]): Bit[] => l.map((r) => ({ s: r[0] ? 1 : -1, pen: r[1]!, p: pts(r, 2, 10) }));
  return { far: f.far, k: f.k, ox: f.ox, oy: f.oy, cd: f.cd, ri: f.ri, depth: f.depth, glint: f.glint, up: at(f.up), lo: at(f.lo), down: at(f.shut), crease, d0, d1: f.d[n - 1]!, ball: two(f.ball), lid: two(f.lid), iris: f.iris.map((r) => ({ s: 0, pen: r[0]!, p: pts(r, 1, 100) })), lash: two(f.lash) };
}
export type Line = [pen: number, points: number[]];
type Ok = (x: number, y: number) => boolean;
/** keep the pieces of a line for which ok(x, y) is true; the ends are found to a tenth of a unit */
function keep(p: Float32Array | number[], ok: Ok, out: Line[], pen: number) {
  let cur: number[] | null = null, X = p[0]!, Y = p[1]!, was = ok(X, Y); if (was) cur = [X, Y];
  for (let i = 2; i < p.length; i += 2) {
    const x = p[i]!, y = p[i + 1]!, n = Math.max(1, Math.ceil(Math.hypot(x - X, y - Y) / 1.6)), sx = X, sy = Y;
    for (let j = 1; j <= n; j++) {
      const ax = mix(sx, x, (j - 1) / n), ay = mix(sy, y, (j - 1) / n), bx = mix(sx, x, j / n), by = mix(sy, y, j / n), is = ok(bx, by);
      if (is !== was) { let a = 0, b = 1; for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (ok(mix(ax, bx, m), mix(ay, by, m)) === was) a = m; else b = m; } const ex = mix(ax, bx, a), ey = mix(ay, by, a); if (was && cur) { cur.push(ex, ey); if (cur.length > 3) out.push([pen, cur]); cur = null; } else cur = [mix(ax, bx, b), mix(ay, by, b)]; was = is; }
      if (is && j === n && cur) cur.push(bx, by);
    }
    X = x; Y = y;
  }
  if (cur && cur.length > 3) out.push([pen, cur]);
}
export function pose(f: Face, look: readonly [number, number] = [0, 0], shut = 0): Line[] {
  const out: Line[] = [], { k, ox, oy, cd, ri, d0, d1 } = f, yaw = (look[0] * Math.PI) / 180, pit = (look[1] * Math.PI) / 180, R = f.depth;
  /* the lid keeps its place on the iris when the look goes down, and lifts a little when it goes up */
  const lag = look[1] > 0 ? clamp(look[1] / 26, 0, 1) * 0.56 : clamp(look[1] / 14, -1, 0) * 0.1, c = clamp(lag + (1 - lag) * shut, -0.12, 1), low = look[1] > 0 ? clamp(look[1] / 26, 0, 1) * 0.9 * (1 - shut) : 0;
  const edge = (d: number) => mix(f.up(d), f.down(d), c), sill = (d: number) => f.lo(d) + low * Math.sin(Math.PI * clamp((d - d0) / (d1 - d0), 0, 1));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), spin = (x: number, y: number): [number, number] => { const z = R * Math.sqrt(Math.max(0, 1 - ((x * x + y * y) / (ri * ri)) * 0.02)), y1 = y * cp + z * sp, z1 = z * cp - y * sp; return [x * cy + z1 * sy, y1]; };
  for (const s of [-1, 1]) {
    const cx = ox + s * cd * k, m = spin(0, 0), IX = cx + m[0] * k, IY = oy + m[1] * k, open: Ok = (x, y) => { const d = ((x - ox) * s) / k, Y = (y - oy) / k; return d > d0 && d < d1 && Y > edge(d) + 0.04 && Y < sill(d) - 0.02; };
    const inI = (x: number, y: number, q: number) => { const u = (x - IX) / k / cy, v = (y - IY) / k / cp; return u * u + v * v < q * q; };
    const G = f.glint.map(([x, y]): [number, number] => [cx + (m[0] * 0.55 + x) * k, oy + (m[1] * 0.55 + y) * k]), inG: Ok = (x, y) => { let t = false; for (let i = 0, j = 3; i < 4; j = i++) { const a = G[i]!, b = G[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) t = !t; } return t; };
    if (c < 0.985) {
      for (const q of f.ball) if (q.s === s) keep(q.p, (x, y) => open(x, y) && !inI(x, y, ri + 0.12), out, q.pen);
      for (const q of f.iris) { const p = new Float32Array(q.p.length); for (let i = 0; i < p.length; i += 2) { const v = spin(q.p[i]! * (s > 0 ? 1 : -1), q.p[i + 1]!); p[i] = cx + v[0] * k; p[i + 1] = oy + v[1] * k; } keep(p, (x, y) => open(x, y) && !inG(x, y), out, q.pen); }
      /* the lid throws a shadow on the eye: lines that follow its edge */
      for (const [o, a, b, pen] of (f.far ? [[0.45, 0.05, 0.96, 2], [1.0, 0.12, 0.88, 1], [1.6, 0.24, 0.74, 0]] : [[0.28, 0.05, 0.96, 1], [0.58, 0.09, 0.92, 1], [0.9, 0.14, 0.88, 1], [1.24, 0.2, 0.8, 0], [1.62, 0.28, 0.7, 0]]) as [number, number, number, number][]) { const p: number[] = []; for (let i = 0; i <= 40; i++) { const d = mix(d0, d1, mix(a, b, i / 40)); p.push(ox + s * d * k, oy + (edge(d) + o) * k); } keep(p, open, out, pen); }
    }
    /* the lid is a sheet that comes out from under the fold */
    const dy = (d: number) => (edge(d) - f.down(d)) * k;
    for (const q of f.lid) if (q.s === s) { const p = q.p.slice(); for (let i = 0; i < p.length; i += 2) p[i + 1]! += dy(((p[i]! - ox) * s) / k); keep(p, (x, y) => (y - oy) / k > f.crease(((x - ox) * s) / k) + 0.45, out, q.pen); }
    /* its edge: heavy lines, the root of the lashes */
    for (const [o, a, b, pen] of [[0, 0, 1, 2], [-0.16, 0.1, 1, 3], [-0.4, 0.3, 1, 2]] as [number, number, number, number][]) { const p: number[] = []; for (let i = 0; i <= 44; i++) { const d = mix(d0, d1, mix(a, b, i / 44)); p.push(ox + s * d * k, oy + (edge(d) + o) * k); } out.push([pen, p]); }
    for (const q of f.lash) if (q.s === s) { const n = q.p.length / 4, p: number[] = []; for (let i = 0; i < n; i++) p.push(mix(q.p[i * 4]!, q.p[i * 4 + 2]!, c), mix(q.p[i * 4 + 1]!, q.p[i * 4 + 3]!, c)); out.push([q.pen, p]); }
  }
  return out;
}
