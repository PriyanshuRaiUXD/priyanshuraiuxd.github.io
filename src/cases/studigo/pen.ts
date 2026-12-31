import { loadPlate, prepare, type PlateFile } from '../../ui/ink';
import { calm } from '../../ui/kit';
import { Loose, onto, pieces, rgb, type Lines, type Look, type M } from '../../ui/lines';
import type { P } from './map';

/* Plates by their parts, and the eraser. A sheet, a hand, a door lies IN FRONT
   of something: the eraser takes away what is behind it (really away, the
   ground of the page shows), then the thing in front is drawn. */
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const line = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const INK = rgb('#1b1d1a'), GOLD = rgb('#f4b81c'), WHITE = rgb('#eef0ea');
export const ONE: M = [1, 0, 0, 1, 0, 0];
/** first n, then m */
export const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const to = (m: M, p: P): P => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
export const zoomOf = (m: M) => Math.hypot(m[0], m[1]);
export const blend = (a: M, b: M, t: number) => a.map((v, i) => mix(v, b[i]!, t)) as M;
/** turn by a around a point */
export const turn = (a: number, x: number, y: number): M => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };

/* ── a camera that knows a few places and flies between them ───────────── */
export type Key = [at: number, x: number, y: number, z: number];
export function fly(keys: Key[], t: number): { x: number; y: number; z: number } {
  let i = 0; while (i < keys.length - 1 && t > keys[i + 1]![0]) i++; const a = keys[i]!, b = keys[i + 1]; if (!b || t <= a[0]) return { x: a[1], y: a[2], z: a[3] };
  const u = smooth(a[0], b[0], t), z = Math.exp(mix(Math.log(a[3]), Math.log(b[3]), u)), k = Math.abs(a[3] - b[3]) < 0.02 ? u : (1 / z - 1 / a[3]) / (1 / b[3] - 1 / a[3]);
  return { x: mix(a[1], b[1], k), y: mix(a[2], b[2], k), z };
}

/* ── plates ────────────────────────────────────────────────────────────── */
interface Part { from: number; to: number; a: number; b: number }
export interface Sheet { name: string; w: number; h: number; data: Float32Array; n: number; part: Map<string, Part>; count: Record<string, number> }
const sheets = new Map<string, Promise<Sheet>>();
/** a free moment, but soon: somebody may already be looking at the empty place */
const rest = () => new Promise<void>((r) => { if (window.requestIdleCallback) window.requestIdleCallback(() => r(), { timeout: 60 }); else window.setTimeout(r, 16); });
/* all plates stand in one line: never two bites in one frame */
let queue: Promise<unknown> = Promise.resolve(); const myTurn = () => { const p = queue.then(rest); queue = p; return p; };
/** the two shared pens of the page (ui/lines.ts) are started in a quiet moment, not when the first drawing needs them */
export async function warmPens() { for (const n of [64, 1200]) { await calm(); const c = document.createElement('canvas'); c.width = n; c.height = 8; onto(c.getContext('2d')!, (L) => { new Hand(L); }); } }
/** fetch and prepare a plate, in small bites so that no frame is lost. `split` may give a stroke to another part. */
export function sheet(name: string, split?: (part: string, y: number) => string): Promise<Sheet> {
  const id = split ? `${name}*` : name; let p = sheets.get(id);
  if (!p) sheets.set(id, (p = (async () => {
    const f = await loadPlate(`/board/plates/${name}.json`), G = [...f.g], s = f.s, bites = Math.max(1, Math.ceil(s.length / 420)), got: { data: Float32Array; n: number }[] = [], part = new Map<string, Part>(), count: Record<string, number> = {}; let at = 0;
    if (split) for (const r of s) { let y = r[3]!, lo = y, hi = y; for (let j = 5; j < r.length; j += 2) { y += r[j]!; lo = Math.min(lo, y); hi = Math.max(hi, y); } const n = split(f.g[r[1]!]!, (lo + hi) / 20); let k = G.indexOf(n); if (k < 0) k = G.push(n) - 1; r[1] = k; }
    const list = split ? [...s].sort((a, b) => a[1]! - b[1]!) : s;
    for (let i = 0; i < bites; i++) {
      await myTurn(); const P = prepare({ w: f.w, h: f.h, g: G, s: list.slice(Math.floor((i * list.length) / bites), Math.floor(((i + 1) * list.length) / bites)) } as PlateFile), q = pieces(P.s), T = new Map<number, [number, number]>();
      for (const k of P.s) { const r = T.get(k.g); if (r) { r[0] = Math.min(r[0], k.t0); r[1] = Math.max(r[1], k.t1); } else T.set(k.g, [k.t0, k.t1]); count[G[k.g]!] = (count[G[k.g]!] ?? 0) + 1; }
      /* every bite has its own time: times run on, so a part that is cut in two is still drawn in one go */
      for (let o = 0; o < q.n; o++) q.data[o * 9 + 5] = q.data[o * 9 + 5]! + i;
      for (const [g, [a, b]] of q.part) { const t = T.get(g)!, n = G[g]!, r = part.get(n); if (r) { r.to = at + b; r.b = t[1] + i; } else part.set(n, { from: at + a, to: at + b, a: t[0] + i, b: t[1] + i }); }
      got.push(q); at += q.n;
    }
    const data = new Float32Array(at * 9); let o = 0; for (const q of got) { data.set(q.data.subarray(0, q.n * 9), o); o += q.n * 9; }
    return { name: id, w: f.w, h: f.h, data, n: at, part, count };
  })())); return p;
}

export interface How { a?: number; /** 0..1, how much of the part is drawn */ u?: number; thick?: number; color?: [number, number, number]; least?: number; over?: boolean; /** only some pieces of the part, counted from its beginning */ only?: [number, number] }
/** a drawing hand on one canvas. All places in css px of the canvas. */
export class Hand {
  private loose = new Loose(); private wipe: Wipe; private n = 0; W = 0; H = 0;
  constructor(readonly L: Lines) { this.wipe = wipeOf(L); }
  begin(W: number, H: number) { this.W = W; this.H = H; this.n = 0; this.L.clear(); }
  has = (s: Sheet) => this.L.has(s.name);
  put(s: Sheet) { if (!this.L.has(s.name)) this.L.set(s.name, s.data, s.n); return this; }
  part(s: Sheet, names: string | readonly string[], m: M, { a = 1, u = 1, thick = 1, color = INK, least, over, only }: How = {}) {
    if (a < 0.004 || u <= 0) return; this.put(s);
    for (const n of typeof names === 'string' ? [names] : names) { const r = s.part.get(n); if (r) this.L.draw(s.name, { m, color, alpha: a, p: u >= 1 ? 1e6 : mix(r.a, r.b, u), thick, least, over, from: r.from + (only?.[0] ?? 0), to: only ? Math.min(r.to, r.from + only[1]) : r.to }); }
  }
  /** a line of points that changes on every frame */
  run(q: readonly P[], w: number, o: Partial<Look> = {}) { if (q.length < 2) return; const l = this.loose.clear(); l.move(q[0]![0], q[0]![1], w); for (let i = 1; i < q.length; i++) l.line(q[i]![0], q[i]![1]); this.free(l, o); }
  gold(q: readonly P[], w = 3, o: Partial<Look> = {}) { this.run(q, w, { color: GOLD, over: true, ...o }); }
  free(l: Loose, o: Partial<Look> = {}) { if (!l.n) return; const id = `studigo~${this.n++}`; this.L.set(id, l.data, l.n, true); this.L.draw(id, { m: ONE, color: INK, ...o }); }
  /** what lies in this shape is gone. `soft` = strength at every point (1 = all of it) */
  erase(q: readonly P[], m: M = ONE, soft?: readonly number[]) { if (q.length > 2) this.wipe(q, m, this.W, this.H, soft); }
  /** the drawing ends softly below the words */
  head(y: number, deep = 44) { this.erase([[0, 0], [this.W, 0], [this.W, y - deep], [0, y - deep]]); this.erase([[0, y - deep], [this.W, y - deep], [this.W, y], [0, y]], ONE, [1, 1, 0, 0]); }
}

/* ── the eraser ────────────────────────────────────────────────────────── */
type Wipe = (q: readonly P[], m: M, W: number, H: number, soft?: readonly number[]) => void;
const wipes = new WeakMap<Lines, Wipe>(), cuts = new WeakMap<object, number[]>();
/** any outline as triangles (ears cut off one after the other) */
function cut(q: readonly P[]): number[] {
  const old = cuts.get(q); if (old) return old; const out: number[] = [], v = q.map((_, i) => i), X = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let area = 0; q.forEach((p, i) => { const n = q[(i + 1) % q.length]!; area += p[0] * n[1] - n[0] * p[1]; }); const s = Math.sign(area) || 1;
  let left = v.length * 2; while (v.length > 3 && left-- > 0) for (let i = 0; i < v.length; i++) {
    const a = v[(i + v.length - 1) % v.length]!, b = v[i]!, c = v[(i + 1) % v.length]!, A = q[a]!, B = q[b]!, C = q[c]!; if (X(A, B, C) * s <= 0) { if (X(A, B, C) === 0) { v.splice(i, 1); break; } continue; }
    if (v.some((k) => k !== a && k !== b && k !== c && X(A, B, q[k]!) * s >= 0 && X(B, C, q[k]!) * s >= 0 && X(C, A, q[k]!) * s >= 0)) continue; out.push(a, b, c); v.splice(i, 1); break;
  }
  if (v.length === 3) out.push(v[0]!, v[1]!, v[2]!); cuts.set(q, out); return out;
}
function wipeOf(L: Lines): Wipe {
  const had = wipes.get(L); if (had) return had; const gl = (L.canvas as HTMLCanvasElement).getContext('webgl2')!, pen = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, p = gl.createProgram()!;
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec3 a; uniform vec2 v; out float k; void main() { k = a.z; gl_Position = vec4(a.x / v.x * 2.0 - 1.0, 1.0 - a.y / v.y * 2.0, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in float k; out vec4 o; void main() { o = vec4(0.0, 0.0, 0.0, k * k * (3.0 - 2.0 * k)); }']] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.linkProgram(p); const view = gl.getUniformLocation(p, 'v'), vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.useProgram(pen);
  const f: Wipe = (q, m, W, H, soft) => {
    if (L.lost) return; const t = q.length === 4 ? [0, 1, 2, 0, 2, 3] : cut(q), d = new Float32Array(t.length * 3); t.forEach((i, k) => { const [x, y] = to(m, q[i]!); d[k * 3] = x; d[k * 3 + 1] = y; d[k * 3 + 2] = soft ? soft[i]! : 1; });
    gl.useProgram(p); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.uniform2f(view, W, H); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, t.length); gl.useProgram(pen);
  };
  wipes.set(L, f); return f;
}

/* ── a curve of points as in the plates: quadratic pieces through the middle of neighbours ── */
export function curve(c: readonly P[], step = 3): P[] {
  const out: P[] = [c[0]!]; let a = c[0]!; for (let i = 1; i < c.length - 1; i++) { const b = c[i]!, n = c[i + 1]!, e: P = i === c.length - 2 ? n : [(b[0] + n[0]) / 2, (b[1] + n[1]) / 2], k = Math.max(2, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(e[0] - b[0], e[1] - b[1])) / step)); for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * e[0], v * v * a[1] + 2 * v * u * b[1] + u * u * e[1]]); } a = e; } return out;
}
/** a way with its length: cut a piece out of it, or ask for one point (0..1) */
export class Way {
  private s: number[] = [0]; readonly long: number;
  constructor(readonly q: P[]) { for (let i = 1; i < q.length; i++) this.s.push(this.s[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1])); this.long = this.s[q.length - 1]!; }
  at(u: number): P { const d = clamp(u) * this.long; let i = 1; while (i < this.q.length - 1 && this.s[i]! < d) i++; const k = (d - this.s[i - 1]!) / (this.s[i]! - this.s[i - 1]! || 1); return [mix(this.q[i - 1]![0], this.q[i]![0], k), mix(this.q[i - 1]![1], this.q[i]![1], k)]; }
  piece(a: number, b: number): P[] { if (b <= a) return []; const out: P[] = [this.at(a)], A = a * this.long, B = b * this.long; this.q.forEach((p, i) => { if (this.s[i]! > A && this.s[i]! < B) out.push(p); }); out.push(this.at(b)); return out; }
}
/** corners of a way made round */
export const round = (q: P[], r: number): P[] => q.flatMap((p, i): P[] => { const a = q[i - 1], b = q[i + 1]; if (!a || !b) return [p]; const f = (o: P): P => { const l = Math.hypot(o[0] - p[0], o[1] - p[1]), k = Math.min(r, l / 2) / (l || 1); return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k]; }, s = f(a), e = f(b); return Array.from({ length: 9 }, (_, j) => { const u = j / 8, v = 1 - u; return [v * v * s[0] + 2 * v * u * p[0] + u * u * e[0], v * v * s[1] + 2 * v * u * p[1] + u * u * e[1]] as P; }); });
