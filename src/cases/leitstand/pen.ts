import { Hand, type How } from '../studigo/pen';
import { Loose, rgb, type Lines, type Look, type M } from '../../ui/lines';
import type { P } from '../studigo/map';

/* The hand for this project: light lines on a night ground, and one eraser more.
   The plant stands in front of the sky, so its whole outline takes the lines
   behind it away. That outline is a net of 2,000 small boxes, sent once. */
export { blend, clamp, curve, line, mix, mul, ONE, sheet, smooth, to, turn, Way, zoomOf } from '../studigo/pen';
export type { Sheet } from '../studigo/pen';
export type { P };
export const NIGHT = '#0e2529', INK = rgb('#e4ecea'), GOLD = rgb('#f4b81c'), WARN = rgb('#e8952e');

export class Pen extends Hand {
  private net: ((z: number, zy: number, x: number, y: number) => void) | null = null;
  constructor(L: Lines) { super(L); }
  override part(s: Parameters<Hand['part']>[0], n: string | readonly string[], m: M, how: How = {}) { super.part(s, n, m, { color: INK, ...how }); }
  override free(l: Loose, o: Partial<Look> = {}) { super.free(l, { color: INK, ...o }); }
  /** all parts of a plate that are not in `no` */
  all(s: Parameters<Hand['part']>[0], no: readonly string[], m: M, how: How = {}) { this.part(s, names(s, no), m, how); }
  /** a rectangle is gone; k = how much of it */
  clear(x: number, y: number, X: number, Y: number, k = 1) { if (k > 0.004) this.erase([[x, y], [X, y], [X, Y], [x, Y]], undefined, [k, k, k, k]); }
  round(x: number, y: number, r: number) { this.erase(Array.from({ length: 28 }, (_, i): P => [x + r * Math.cos(i / 4.4563), y + r * Math.sin(i / 4.4563)])); }
  /** what the plant covers is gone. boxes: x0 y0 x1 y1 in the units of the plant */
  cover(boxes: Float32Array, z: number, x: number, y: number) { (this.net ??= net(this.L, boxes, () => [this.W, this.H]))(z, z, x, y); }
}
const lists = new WeakMap<object, Map<string, string[]>>();
const names = (s: { part: Map<string, unknown> }, no: readonly string[]) => { let m = lists.get(s); if (!m) lists.set(s, (m = new Map())); const k = no.join(); let l = m.get(k); if (!l) m.set(k, (l = [...s.part.keys()].filter((n) => !no.includes(n)))); return l; };
const V = '#version 300 es\nlayout(location=0) in vec2 a; uniform vec4 k; uniform vec2 v; void main() { vec2 q = a * k.xy + k.zw; gl_Position = vec4(q.x / v.x * 2.0 - 1.0, 1.0 - q.y / v.y * 2.0, 0.0, 1.0); }', F = '#version 300 es\nprecision mediump float; out vec4 o; void main() { o = vec4(0.0, 0.0, 0.0, 1.0); }';
function net(L: Lines, b: Float32Array, view: () => [number, number]) {
  const gl = (L.canvas as HTMLCanvasElement).getContext('webgl2')!, pen = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, p = gl.createProgram()!;
  for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.linkProgram(p); const uk = gl.getUniformLocation(p, 'k'), uv = gl.getUniformLocation(p, 'v'), vao = gl.createVertexArray(), n = b.length / 4, d = new Float32Array(n * 12);
  for (let i = 0; i < n; i++) { const [x, y, X, Y] = b.subarray(i * 4, i * 4 + 4) as unknown as [number, number, number, number]; d.set([x, y, X, y, x, Y, X, y, X, Y, x, Y], i * 12); }
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  return (z: number, zy: number, x: number, y: number) => { if (L.lost) return; const [W, H] = view(); gl.useProgram(p); gl.bindVertexArray(vao); gl.uniform4f(uk, z, zy, x, y); gl.uniform2f(uv, W, H); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, n * 6); gl.useProgram(pen); };
}
/** the alarm: a ring with rays, never only a colour. g = 0..1, how far it has lit up */
export function alarm(l: Loose, x: number, y: number, g = 1, k = 1) {
  const r = 6 * k; for (let i = 0; i <= 18; i++) { const a = (i / 18) * 6.2832, X = x + r * Math.cos(a), Y = y + r * Math.sin(a); if (i) l.line(X, Y); else l.move(X, Y, 2.2 * Math.max(0.72, k)); }
  if (g > 0.05) for (let i = 0; i < 8; i++) { const a = i * 0.7854, c = Math.cos(a), s = Math.sin(a), e = 9.5 * k + 4.5 * k * g; l.move(x + 9.5 * k * c, y + 9.5 * k * s, 1.8 * Math.max(0.72, k)).line(x + e * c, y + e * s); }
}
