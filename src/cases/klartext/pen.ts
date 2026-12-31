import { loadPlate, prepare, type PlateFile } from '../../ui/ink';
import { Loose, pieces, rgb, type Lines, type Look, type M } from '../../ui/lines';

/* Plates by their parts, the eraser, and the one-line alphabet of the machine.
   Every part of a plate is drawn whole. What stands in front takes away what is
   behind it (the ground of the page shows), then it is drawn itself. */
export type P = [number, number];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const line = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const smooth = (a: number, b: number, v: number) => { const t = line(a, b, v); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const INK = rgb('#14130f'), GOLD = rgb('#f4b81c'), ONE: M = [1, 0, 0, 1, 0, 0];
/** first n, then m */
export const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const to = (m: M, p: P): P => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
export const inv = (m: M): M => { const d = m[0] * m[3] - m[1] * m[2], a = m[3] / d, b = -m[1] / d, c = -m[2] / d, e = m[0] / d; return [a, b, c, e, -(a * m[4] + c * m[5]), -(b * m[4] + e * m[5])]; };
export const push = (m: M, dx: number, dy: number): M => (dx || dy ? [m[0], m[1], m[2], m[3], m[0] * dx + m[2] * dy + m[4], m[1] * dx + m[3] * dy + m[5]] : m);
export const blend = (a: M, b: M, t: number) => a.map((v, i) => mix(v, b[i]!, t)) as M;
export const inside = (q: readonly P[], x: number, y: number) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i]!, b = q[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

/* ── a camera: point c of the plate stands at `at`, z times as large ───── */
export interface Cam { x: number; y: number; z: number }
export const look = (c: P, at: P, z: number): Cam => ({ x: at[0] - c[0] * z, y: at[1] - c[1] * z, z });
export type Key = [when: number, cam: Cam];
/** flies from place to place: zoom and way belong together, so the flight feels straight */
export function fly(keys: Key[], t: number): Cam {
  let i = 0; while (i < keys.length - 1 && t > keys[i + 1]![0]) i++; const [t0, a] = keys[i]!, n = keys[i + 1]; if (!n || t <= t0) return a; const b = n[1];
  const u = smooth(t0, n[0], t), z = Math.exp(mix(Math.log(a.z), Math.log(b.z), u)), k = Math.abs(a.z - b.z) < 0.02 ? u : (z - a.z) / (b.z - a.z); return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z };
}

/* ── plates ────────────────────────────────────────────────────────────── */
interface Part { from: number; to: number; a: number; b: number }
export interface Sheet { name: string; data: Float32Array; n: number; part: Map<string, Part> }
const sheets = new Map<string, Promise<Sheet>>();
/* all plates stand in one line: never two bites in one frame */
const rest = () => new Promise<void>((r) => { if (window.requestIdleCallback) window.requestIdleCallback(() => r(), { timeout: 60 }); else window.setTimeout(r, 16); });
let queue: Promise<unknown> = Promise.resolve(); const myTurn = () => { const p = queue.then(rest); queue = p; return p; };
/** fetch and prepare a plate, in small bites so that no frame is lost */
export function sheet(name: string, split?: (part: string, x: number) => string): Promise<Sheet> {
  let p = sheets.get(name);
  if (!p) { sheets.set(name, (p = (async () => {
    const file = await loadPlate(`/board/plates/klartext-${name}.json`), G = [...file.g], f = !split ? file : { ...file, g: G, s: file.s.map((r) => { const n = split(file.g[r[1]!]!, r[2]! / 10); let k = G.indexOf(n); if (k < 0) k = G.push(n) - 1; return r[1] === k ? r : [r[0]!, k, ...r.slice(2)]; }).sort((a, b) => a[1]! - b[1]!) }, bites = Math.max(1, Math.ceil(f.s.length / 380)), got: { data: Float32Array; n: number }[] = [], part = new Map<string, Part>(); let at = 0;
    for (let i = 0; i < bites; i++) {
      await myTurn(); const Q = prepare({ ...f, s: f.s.slice(Math.floor((i * f.s.length) / bites), Math.floor(((i + 1) * f.s.length) / bites)) } as PlateFile), q = pieces(Q.s), T = new Map<number, P>();
      for (const k of Q.s) { const r = T.get(k.g); if (r) { r[0] = Math.min(r[0], k.t0); r[1] = Math.max(r[1], k.t1); } else T.set(k.g, [k.t0, k.t1]); }
      for (let o = 0; o < q.n; o++) q.data[o * 9 + 5] = q.data[o * 9 + 5]! + i;
      for (const [g, [a, b]] of q.part) { const t = T.get(g)!, n = f.g[g]!, r = part.get(n); if (r) { r.to = at + b; r.b = t[1] + i; } else part.set(n, { from: at + a, to: at + b, a: t[0] + i, b: t[1] + i }); }
      got.push(q); at += q.n;
    }
    const data = new Float32Array(at * 9); let o = 0; for (const q of got) { data.set(q.data.subarray(0, q.n * 9), o); o += q.n * 9; } return { name: `kt-${name}`, data, n: at, part };
  })())); p.catch(() => sheets.delete(name)); }
  return p;
}

/* ── the alphabet: capitals are 10 high, y runs down ───────────────────── */
interface Letters { w: Record<string, number>; at: Record<string, P>; data: Float32Array; n: number }
let abc: Letters | null = null;
export async function letters() {
  if (abc) return; const f = (await loadPlate('/board/plates/klartext-letters.json')) as unknown as { g: Record<string, [number, ...P[][]]> }, w: Record<string, number> = {}, at: Record<string, P> = {}, bag: number[] = []; let n = 0;
  for (const [c, [wide, ...s]] of Object.entries(f.g)) { w[c] = wide; const from = n, all = s.reduce((a, q) => a + q.length - 1, 0); let i = 0; for (const q of s) for (let k = 1; k < q.length; k++) { bag.push(...q[k - 1]!, ...q[k]!, 1, i / all, 1 / all, 0, 0); n++; i++; } at[c] = [from, n]; }
  abc = { w, at, data: new Float32Array(bag), n };
}
/** width of a word whose capitals are h high */
export const wide = (s: string, h: number) => { if (!abc) return 0; let x = 0; for (const c of s) x += c === ' ' ? 3.6 : (abc.w[c] ?? 5) + 1.9; return ((x - 1.9) * h) / 10; };

export interface How { a?: number; /** 0..1, how much of the part is drawn */ u?: number; thick?: number; color?: [number, number, number]; least?: number; over?: boolean }
/** a drawing hand on one canvas. All places in css px of the canvas. */
export class Hand {
  private loose = new Loose(); private wipe: Wipe; private n = 0; W = 0; H = 0;
  constructor(readonly L: Lines) { this.wipe = wipeOf(L); }
  begin(W: number, H: number) { this.W = W; this.H = H; this.n = 0; this.L.clear(); }
  part(s: Sheet, name: string, m: M, { a = 1, u = 1, thick = 1, color = INK, least, over }: How = {}) {
    const r = s.part.get(name); if (!r || a < 0.004 || u <= 0) return; if (!this.L.has(s.name)) this.L.set(s.name, s.data, s.n);
    this.L.draw(s.name, { m, color, alpha: a, p: u >= 1 ? 1e6 : mix(r.a, r.b, u), thick, least, over, from: r.from, to: r.to });
  }
  /** a line of points that changes on every frame */
  run(q: readonly P[], w: number, o: Partial<Look> = {}) { if (q.length < 2) return; const l = this.loose.clear().move(q[0]![0], q[0]![1], w); for (let i = 1; i < q.length; i++) l.line(q[i]![0], q[i]![1]); this.free(l, o); }
  gold(q: readonly P[], w = 3.6, o: Partial<Look> = {}) { this.run(q, w, { color: GOLD, over: true, ...o }); }
  free(l: Loose, o: Partial<Look> = {}) { if (!l.n) return; const id = `kt~${this.n++}`; this.L.set(id, l.data, l.n, true); this.L.draw(id, { m: ONE, color: INK, ...o }); }
  /** a word, h high, pen w wide (both in the units of m). m: x to the right, y down, 0,0 = its foot on the left */
  text(s: string, m: M, h: number, w: number, { a = 1, u = 1, color = INK }: How = {}) {
    if (!abc || a < 0.004 || u <= 0) return; if (!this.L.has('kt-abc')) this.L.set('kt-abc', abc.data, abc.n); const k = h / 10; let x = 0; const n = s.length;
    for (let i = 0; i < n; i++) { const c = s[i]!; if (c === ' ') { x += 3.6; continue; } const r = abc.at[c]; if (!r) { x += 6.9; continue; } const v = u >= 1 ? 1 : clamp(u * n - i); if (v > 0) this.L.draw('kt-abc', { m: mul(m, [k, 0, 0, k, x * k, 0]), color, alpha: a, p: v >= 1 ? 2 : v, thick: w / k, from: r[0], to: r[1] }); x += abc.w[c]! + 1.9; }
  }
  /** the lines run out softly between two heights of the canvas */
  fade(y0: number, y1: number, n = 28) { const d = (y1 - y0) / n; for (let i = 0; i <= n; i++) { const y = y0 + i * d, q: P[] = [[0, 0], [this.W, 0], [this.W, i < n ? d : this.H], [0, i < n ? d : this.H]], v = ((i + 1) / (n + 1)) ** 1.4; this.erase([(this.bands[i] ??= q)], [this.W / this.bands[i]![1]![0], 0, 0, d / (this.bands[i]![2]![1] || 1), 0, y], v); } }
  private bands: P[][] = [];
  /** what lies in these shapes is gone, `a` = how much of it. Shapes that never change stay on the graphics chip */
  erase(q: readonly (readonly P[])[] | undefined, m: M = ONE, a = 1) { if (q && a > 0.004) for (const s of q) if (s.length > 2) this.wipe(s, m, this.W, this.H, a); }
}

/* ── the eraser ────────────────────────────────────────────────────────── */
type Wipe = (q: readonly P[], m: M, W: number, H: number, a: number) => void;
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
  const had = wipes.get(L); if (had) return had; const gl = (L.canvas as HTMLCanvasElement).getContext('webgl2')!, pen = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, p = gl.createProgram()!, own = new WeakMap<object, { vao: WebGLVertexArrayObject; n: number }>();
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a; uniform vec2 v; uniform mat3 m; void main() { vec2 q = (m * vec3(a, 1.0)).xy; gl_Position = vec4(q.x / v.x * 2.0 - 1.0, 1.0 - q.y / v.y * 2.0, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float k; out vec4 o; void main() { o = vec4(0.0, 0.0, 0.0, k); }']] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.linkProgram(p); const V = gl.getUniformLocation(p, 'v'), M3 = gl.getUniformLocation(p, 'm'), K = gl.getUniformLocation(p, 'k');
  const f: Wipe = (q, m, W, H, a) => {
    if (L.lost) return; let s = own.get(q); if (!s) { const t = cut(q), d = new Float32Array(t.length * 2); t.forEach((i, k) => { d[k * 2] = q[i]![0]; d[k * 2 + 1] = q[i]![1]; }); const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); own.set(q, (s = { vao, n: t.length })); }
    gl.useProgram(p); gl.bindVertexArray(s.vao); gl.uniform2f(V, W, H); gl.uniform1f(K, a); gl.uniformMatrix3fv(M3, false, [m[0], m[1], 0, m[2], m[3], 0, m[4], m[5], 1]); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, s.n); gl.useProgram(pen);
  };
  wipes.set(L, f); return f;
}

/** a soft curve through the middle of neighbours, as in the plates */
export function curve(c: readonly P[], step = 4): P[] {
  const out: P[] = [c[0]!]; let a = c[0]!; for (let i = 1; i < c.length - 1; i++) { const b = c[i]!, n = c[i + 1]!, e: P = i === c.length - 2 ? n : [(b[0] + n[0]) / 2, (b[1] + n[1]) / 2], k = Math.max(2, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(e[0] - b[0], e[1] - b[1])) / step)); for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * e[0], v * v * a[1] + 2 * v * u * b[1] + u * u * e[1]]); } a = e; } return out;
}
/** the first part of a way, u = 0..1 of its length */
export function upTo(q: readonly P[], u: number, from = 0): P[] {
  if (u <= from) return []; if (u >= 1 && !from) return q as P[]; const s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1])); const all = s[s.length - 1]!, A = from * all, B = u * all, at = (d: number): P => { let i = 1; while (i < q.length - 1 && s[i]! < d) i++; const k = clamp((d - s[i - 1]!) / (s[i]! - s[i - 1]! || 1)); return [mix(q[i - 1]![0], q[i]![0], k), mix(q[i - 1]![1], q[i]![1], k)]; };
  return [at(A), ...q.filter((_, i) => s[i]! > A && s[i]! < B), at(B)] as P[];
}
