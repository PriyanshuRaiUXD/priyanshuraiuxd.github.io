import { Lines, Loose, rgb, type M } from '../../ui/lines';

/* THE GLASS OF STUDIGO. The machine is the one of cases/nexuspm/glass.ts: a shape first wipes away what stands
   behind it and is then drawn, so one thing can move in front of another, grow, turn or draw itself, and nothing is
   cross-faded. Two things are different here. The drawings arrive as plates that are taken apart before the page is
   built (draw/studigo/page-tools/bake.mjs writes public/board/plates/studigo-story-*.bin), so nothing is cut in the
   visitor's browser. And there is paper: a light shape that is really painted, with ink that lies on top of it. */
type P = [number, number];
export type { M };
export const INK = rgb('#1B1D1A'), GROUND = rgb('#D9DCD4'), GOLD = rgb('#F4B81C');
const INKS = [INK, GROUND, GOLD, rgb('#F7F8F4'), rgb('#ffffff')];
/** 0 strokes, 1 wipe, 2 fill · from · to · which ink · how strong · on top · when it appears while the thing draws itself */
type Op = [number, number, number, number, number, number, number];
export interface Thing { id: string; lines: Float32Array; n: number; tris: Float32Array; ops: Op[] }
/** a after b */
export const mul = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
export const move = (x: number, y: number, k = 1, ky = k): M => [k, 0, 0, ky, x, y];
/** a turn about the point x, y */
export const turn = (deg: number, x = 0, y = 0): M => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };
export const at = (m: M, x: number, y: number): P => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/* ── the plates ── */
interface Head { q: number; n: [number, number, number]; things: Record<string, { c: [number, number]; p: number; t: [number, number]; n: number; ops: number[][] }> }
interface Plate { head: Head; cnt: Uint16Array; pts: Int16Array; tri: Int16Array; ws: Uint8Array }
const asked = new Map<string, Promise<void>>(), plates: Plate[] = [], made = new Map<string, Thing>();
/** fetch a plate once. Its things exist from then on */
export function load(name: string): Promise<void> {
  let p = asked.get(name); if (!p) asked.set(name, (p = fetch(`/board/plates/studigo-story-${name}.bin`).then((r) => r.arrayBuffer()).then((b) => {
    const v = new DataView(b), hl = v.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hl))) as Head, [nc, np, nt] = head.n; let o = 8 + hl;
    const cnt = new Uint16Array(b, o, nc); o += (nc + (nc % 2)) * 2; const pts = new Int16Array(b, o, np); o += np * 2; const tri = new Int16Array(b, o, nt); o += nt * 2; plates.push({ head, cnt, pts, tri, ws: new Uint8Array(b, o, nc) }); window.dispatchEvent(new Event('sg:plate'));
  }).catch(() => { asked.delete(name); })));
  return p;
}
/** a thing by its name: taken out of its plate the first time it is needed. Nothing while its plate is on the way */
export function T(id: string): Thing | undefined {
  let t = made.get(id); if (t) return t;
  for (const pl of plates) { const h = pl.head.things[id]; if (!h) continue; const q = 1 / pl.head.q, n = h.n, lines = new Float32Array(n * 9); let o = 0, p = h.p;
    for (let j = h.c[0]; j < h.c[0] + h.c[1]; j++) { const c = pl.cnt[j]!, w = pl.ws[j]! / 32; for (let i = 0; i + 1 < c; i++, o += 9) { lines[o] = pl.pts[p + i * 2]! * q; lines[o + 1] = pl.pts[p + i * 2 + 1]! * q; lines[o + 2] = pl.pts[p + i * 2 + 2]! * q; lines[o + 3] = pl.pts[p + i * 2 + 3]! * q; lines[o + 4] = w; lines[o + 5] = (o / 9 / n) * 0.88; lines[o + 6] = 0.12; } p += c * 2; }
    const tris = new Float32Array(h.t[1]); for (let i = 0; i < tris.length; i++) tris[i] = pl.tri[h.t[0] + i]! * q;
    /* the pen goes through the drawing in the order of the file */
    let seen = 0; const ops = h.ops.map((r): Op => { if (r[0] === 0) { seen = r[2]!; return [0, r[1]!, r[2]!, r[3]!, r[4]!, r[5]!, (r[1]! / n) * 0.88]; } return [r[0]!, r[1]!, r[2]!, r[3]!, r[4]!, r[5]!, (seen / Math.max(1, n)) * 0.88]; });
    made.set(id, (t = { id: `sg-${id}`, lines, n, tris, ops })); return t; }
  return undefined;
}

export class Glass {
  private gl: WebGL2RenderingContext; private pen: WebGLProgram; private prog: WebGLProgram; private u: (WebGLUniformLocation | null)[]; private fills = new Map<string, WebGLVertexArrayObject>(); private loose = new Loose(); private k = 0; private quad: WebGLVertexArrayObject; private qb: WebGLBuffer; private box: [number, number, number, number][] = []; W = 1; H = 1; d = 1; /** the phone stands near to some things and far from others: there a pen grows and shrinks less than the drawing does */ soft = false;
  private constructor(readonly L: Lines) {
    const gl = (this.gl = (L.canvas as HTMLCanvasElement).getContext('webgl2')!), p = (this.prog = gl.createProgram()!); this.pen = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram;
    for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a; uniform mat3 m; uniform vec2 v; void main() { vec2 p = (m * vec3(a, 1.0)).xy; gl_Position = vec4(p.x / v.x * 2.0 - 1.0, 1.0 - p.y / v.y * 2.0, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform vec4 c; out vec4 o; void main() { o = c; }']] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.linkProgram(p); this.u = ['m', 'v', 'c'].map((k) => gl.getUniformLocation(p, k));
    this.quad = gl.createVertexArray()!; gl.bindVertexArray(this.quad); this.qb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, 256, gl.STREAM_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  }
  /** null where there is no graphics chip */
  static on(c: HTMLCanvasElement): Glass | null { const L = Lines.on(c); return L ? new Glass(L) : null; }
  size(w: number, h: number, d: number) { this.W = w; this.H = h; this.d = d; this.L.size(w, h, d); }
  begin() { this.gl.disable(this.gl.SCISSOR_TEST); this.box.length = 0; this.L.clear(); this.k = 0; }
  /** only inside this box (css px) and inside the boxes that are open already, until open() */
  clip(x: number, y: number, w: number, h: number) { const gl = this.gl, d = this.d, b = this.box[this.box.length - 1]; let x0 = x, y0 = y, x1 = x + w, y1 = y + h; if (b) { x0 = Math.max(x0, b[0]); y0 = Math.max(y0, b[1]); x1 = Math.min(x1, b[2]); y1 = Math.min(y1, b[3]); } x1 = Math.max(x0, x1); y1 = Math.max(y0, y1); this.box.push([x0, y0, x1, y1]); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x0 * d), Math.round((this.H - y1) * d), Math.round((x1 - x0) * d), Math.round((y1 - y0) * d)); }
  open() { const gl = this.gl, d = this.d; this.box.pop(); const b = this.box[this.box.length - 1]; if (!b) gl.disable(gl.SCISSOR_TEST); else gl.scissor(Math.round(b[0] * d), Math.round((this.H - b[3]) * d), Math.round((b[2] - b[0]) * d), Math.round((b[3] - b[1]) * d)); }
  private paint(vao: WebGLVertexArrayObject, m: M, ink: number, a: number, from: number, n: number) {
    const gl = this.gl, d = this.d; gl.useProgram(this.prog); gl.bindVertexArray(vao); gl.uniformMatrix3fv(this.u[0]!, false, [m[0] * d, m[1] * d, 0, m[2] * d, m[3] * d, 0, m[4] * d, m[5] * d, 1]); gl.uniform2f(this.u[1]!, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.blendEquation(gl.FUNC_ADD);
    if (ink < 0) { gl.blendFunc(gl.ZERO, gl.ZERO); gl.uniform4f(this.u[2]!, 0, 0, 0, 0); } else { const c = INKS[ink]!; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform4f(this.u[2]!, c[0] * a, c[1] * a, c[2] * a, a); }
    gl.drawArrays(gl.TRIANGLES, from, n); gl.useProgram(this.pen);
  }
  /** p = how much of it is drawn (2 = all of it at once), a = how strong, pen = how much thicker its pens are */
  put(t: Thing | undefined, m: M, p = 2, a = 1, pen = 1) {
    const L = this.L, gl = this.gl; if (!t || a <= 0.01 || p <= 0 || L.lost) return;
    if (!L.has(t.id)) { L.set(t.id, t.lines, t.n); const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, t.tris, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); this.fills.set(t.id, vao); }
    const z = Math.hypot(m[0], m[1]), thick = pen * (!this.soft ? 1 : z > 1 ? z ** -0.5 : z < 0.6 ? (z / 0.6) ** -0.45 : 1);
    for (const o of t.ops) {
      if (p < 1 && o[6] > p) break; const ink = INKS[o[3]]!;
      if (o[0] === 0) L.draw(t.id, { m, color: ink, alpha: a * o[4], p, from: o[1], to: o[2], over: o[5] > 0, thick });
      else this.paint(this.fills.get(t.id)!, m, o[0] === 1 ? -1 : o[3], a * o[4], o[1], o[2] - o[1]);
    }
  }
  /** a line that is different in every picture: x y x y ... in the units of m */
  line(pts: readonly number[], w: number, m: M, ink = INK, a = 1, over = ink !== INK) { const n = pts.length; if (this.L.lost || a <= 0.01 || n < 4) return; const l = this.loose.clear().move(pts[0]!, pts[1]!, w); for (let i = 2; i < n; i += 2) l.line(pts[i]!, pts[i + 1]!); const id = `~${this.k++}`; this.L.set(id, l.data, l.n, true); this.L.draw(id, { m, color: ink, alpha: a, over }); }
  /** pieces that do not hang together: x0 y0 x1 y1 ... */
  segs(pts: readonly number[], w: number, m: M, ink = INK, a = 1) { if (this.L.lost || a <= 0.01 || pts.length < 4) return; const l = this.loose.clear(); for (let i = 0; i + 3 < pts.length; i += 4) l.move(pts[i]!, pts[i + 1]!, w).line(pts[i + 2]!, pts[i + 3]!); const id = `~${this.k++}`; this.L.set(id, l.data, l.n, true); this.L.draw(id, { m, color: ink, alpha: a, over: ink !== INK }); }
  /** a shape that is different in every picture, its corners in order and bulging nowhere inwards. ink -1 = it wipes */
  fill(pts: readonly number[], m: M, ink = -1, a = 1) { const gl = this.gl, n = pts.length / 2; if (n < 3 || this.L.lost) return; const v = new Float32Array((n - 2) * 6); for (let i = 1; i + 1 < n; i++) v.set([pts[0]!, pts[1]!, pts[i * 2]!, pts[i * 2 + 1]!, pts[i * 2 + 2]!, pts[i * 2 + 3]!], (i - 1) * 6); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STREAM_DRAW); this.paint(this.quad, m, ink, a, 0, (n - 2) * 3); }
  end() { this.L.end(); }
}
