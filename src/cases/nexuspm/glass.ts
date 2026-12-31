import { Lines, Loose, rgb, type M } from '../../ui/lines';
import { flatten } from '../../ui/svg';

/* THE GLASS. The drawings of the story are svg cut by rule (pen.js). Here each of them is taken apart once: its
   strokes become pieces for the line engine, its filled shapes become triangles, both in the order of the file.
   On the glass a shape first wipes away what stands behind it and is then drawn. So one thing can move in front
   of another, grow, turn or draw itself, and nothing has to be cross-faded. A thing is made once; afterwards only
   its place, its size and how much of it exists are numbers. */
type P = [number, number];
export type { M };
export const INK = rgb('#1e293b'), GOLD = rgb('#f4b81c');
const INKS = [INK, rgb('#dfe4ea'), GOLD, rgb('#edf0f4'), rgb('#ffffff')];
/** 0 strokes, 1 wipe, 2 fill · from · to · which ink · when it appears while the thing draws itself */
type Op = [number, number, number, number, number];
export interface Thing { id: string; lines: Float32Array; n: number; tris: Float32Array; ops: Op[] }
const PEN: [string, number][] = [['hook', 4.2], ['ring', 2.6], ['s2', 3], ['s', 1.7], ['c', 1.8], ['l', 1.2], ['f', 0.8], ['h', 0.55], ['lit', 1], ['snow', 0.6]];
/** a after b */
export const mul = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
export const move = (x: number, y: number, k = 1, ky = k): M => [k, 0, 0, ky, x, y];
/** a turn about the point x, y */
export const turn = (deg: number, x = 0, y = 0): M => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };
const tf = (s: string | null): M => { let m: M = [1, 0, 0, 1, 0, 0]; for (const q of (s ?? '').matchAll(/(translate|scale|rotate)\(([^)]*)\)/g)) { const v = q[2]!.split(/[\s,]+/).filter(Boolean).map(Number); m = mul(m, q[1] === 'translate' ? move(v[0]!, v[1] ?? 0) : q[1] === 'scale' ? move(0, 0, v[0]!, v[1] ?? v[0]!) : turn(v[0]!, v[1] ?? 0, v[2] ?? 0)); } return m; };
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
const rect = (x: number, y: number, w: number, h: number, r: number) => (r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`);

/** a simple outline as triangles, by cutting ears */
function ears(l: P[], out: number[]) {
  const p = l.slice(); if (p.length > 3 && Math.hypot(p[0]![0] - p[p.length - 1]![0], p[0]![1] - p[p.length - 1]![1]) < 0.01) p.pop(); if (p.length < 3) return;
  let A = 0; for (let i = 0; i < p.length; i++) { const a = p[i]!, b = p[(i + 1) % p.length]!; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) p.reverse();
  const X = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = p.length * 3; p.length > 3 && guard > 0; guard--) {
    let cut = -1; const n = p.length;
    for (let i = 0; i < n && cut < 0; i++) {
      const a = p[(i + n - 1) % n]!, b = p[i]!, c = p[(i + 1) % n]!, x = X(a, b, c); if (x < 1e-7) { if (x > -1e-7) cut = i; continue; }
      let free = true; for (let j = 0; j < n && free; j++) { const d = p[j]!; if (d !== a && d !== b && d !== c && X(a, b, d) >= 0 && X(b, c, d) >= 0 && X(c, a, d) >= 0) free = false; }
      if (free) { out.push(a[0], a[1], b[0], b[1], c[0], c[1]); cut = i; }
    }
    /* an outline that crosses itself: a fan. It is a wipe, nobody sees the difference */
    if (cut < 0) { for (let i = 1; i + 1 < p.length; i++) out.push(p[0]![0], p[0]![1], p[i]![0], p[i]![1], p[i + 1]![0], p[i + 1]![1]); return; }
    p.splice(cut, 1);
  }
  if (p.length === 3) out.push(p[0]![0], p[0]![1], p[1]![0], p[1]![1], p[2]![0], p[2]![1]);
}

/** takes a drawing apart. Classes as in pen.js: g = filled with the ground (wipes), full = solid, lit = light strokes on something solid, h f l c = the pens */
export function thing(id: string, svg: string): Thing {
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, 'image/svg+xml'), L: number[] = [], T: number[] = [], ops: Op[] = [];
  const op = (k: number, ink: number, from: number, to: number) => { const o = ops[ops.length - 1]; if (to <= from) return; if (o && o[0] === k && o[3] === ink && o[2] === from) o[2] = to; else ops.push([k, from, to, ink, 0]); };
  const walk = (el: Element, m: M, light: boolean) => {
    for (const e of el.children) {
      const cl = ` ${e.getAttribute('class') ?? ''} `, has = (k: string) => cl.includes(` ${k} `), tag = e.tagName;
      if (tag === 'g') { walk(e, mul(m, tf(e.getAttribute('transform'))), light || has('light')); continue; }
      const n = (k: string) => +(e.getAttribute(k) ?? 0), d = tag === 'path' ? e.getAttribute('d') ?? '' : tag === 'circle' ? ring(n('cx'), n('cy'), n('r')) : tag === 'rect' ? rect(n('x'), n('y'), n('width'), n('height'), n('rx')) : ''; if (!d) continue;
      const q = flatten(d, 2).map((l) => l.map(([x, y]): P => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]])), solid = has('full') || has('sf'), fill = solid ? (light ? 3 : 0) : has('g') ? 1 : has('snow') ? 4 : has('yf') ? 2 : -1;
      if (fill >= 0) { const a = T.length / 2; for (const l of q) ears(l, T); op(fill === 1 ? 1 : 2, fill, a, T.length / 2); }
      if (solid || (has('g') && !has('l') && !has('c') && !has('f'))) continue;
      const own = /stroke-width:\s*([\d.]+)/.exec(e.getAttribute('style') ?? '')?.[1] ?? e.getAttribute('stroke-width'), w = (own ? +own : PEN.find(([k]) => has(k))?.[1] ?? 1) * Math.hypot(m[0], m[1]), a = L.length / 9;
      for (const l of q) for (let i = 0; i + 1 < l.length; i++) L.push(l[i]![0], l[i]![1], l[i + 1]![0], l[i + 1]![1], w, 0, 0, 0, 0);
      op(0, has('lit') ? 1 : has('y') ? 2 : light ? 3 : 0, a, L.length / 9);
    }
  };
  walk(doc.documentElement, [1, 0, 0, 1, 0, 0], false);
  /* the pen goes through the drawing in the order of the file */
  const n = L.length / 9, lines = new Float32Array(L); for (let i = 0; i < n; i++) { lines[i * 9 + 5] = (i / n) * 0.88; lines[i * 9 + 6] = 0.12; } let at = 0; for (const o of ops) { if (o[0] === 0) { o[4] = (o[1] / n) * 0.88; at = o[2]; } else o[4] = (at / n) * 0.88; }
  return { id, lines, n, tris: new Float32Array(T), ops };
}

export class Glass {
  private gl: WebGL2RenderingContext; private pen: WebGLProgram; private prog: WebGLProgram; private u: (WebGLUniformLocation | null)[]; private fills = new Map<string, WebGLVertexArrayObject>(); private loose = new Loose(); private k = 0; W = 1; H = 1; d = 1; /** the phone stands near to some things and far from others: there a pen grows and shrinks less than the drawing does */ soft = false;
  private constructor(readonly L: Lines) {
    const gl = (this.gl = (L.canvas as HTMLCanvasElement).getContext('webgl2')!), p = (this.prog = gl.createProgram()!); this.pen = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram;
    for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a; uniform mat3 m; uniform vec2 v; void main() { vec2 p = (m * vec3(a, 1.0)).xy; gl_Position = vec4(p.x / v.x * 2.0 - 1.0, 1.0 - p.y / v.y * 2.0, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform vec4 c; out vec4 o; void main() { o = c; }']] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.linkProgram(p); this.u = ['m', 'v', 'c'].map((k) => gl.getUniformLocation(p, k));
  }
  /** null where there is no graphics chip */
  static on(c: HTMLCanvasElement): Glass | null { const L = Lines.on(c); return L ? new Glass(L) : null; }
  size(w: number, h: number, d: number) { this.W = w; this.H = h; this.d = d; this.L.size(w, h, d); }
  begin() { this.gl.disable(this.gl.SCISSOR_TEST); this.L.clear(); this.k = 0; }
  /** only inside this box (css px), until open() */
  clip(x: number, y: number, w: number, h: number) { const gl = this.gl, d = this.d; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x * d), Math.round((this.H - y - h) * d), Math.round(w * d), Math.round(h * d)); }
  open() { this.gl.disable(this.gl.SCISSOR_TEST); }
  /** p = how much of it is drawn (2 = all of it at once), a = how strong, pen = how much thicker its pens are */
  put(t: Thing, m: M, p = 2, a = 1, pen = 1) {
    const L = this.L, gl = this.gl; if (a <= 0.01 || p <= 0 || L.lost) return;
    if (!L.has(t.id)) { L.set(t.id, t.lines, t.n); const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, t.tris, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); this.fills.set(t.id, vao); }
    const d = this.d, z = Math.hypot(m[0], m[1]), thick = pen * (!this.soft ? 1 : z > 1 ? z ** -0.5 : z < 0.6 ? (z / 0.6) ** -0.45 : 1);
    for (const o of t.ops) {
      if (p < 1 && o[4] > p) break; const ink = INKS[o[3]]!;
      if (o[0] === 0) { L.draw(t.id, { m, color: [ink[0], ink[1], ink[2]], alpha: a, p, from: o[1], to: o[2], over: o[3] === 2, thick }); continue; }
      gl.useProgram(this.prog); gl.bindVertexArray(this.fills.get(t.id)!); gl.uniformMatrix3fv(this.u[0]!, false, [m[0] * d, m[1] * d, 0, m[2] * d, m[3] * d, 0, m[4] * d, m[5] * d, 1]); gl.uniform2f(this.u[1]!, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.blendEquation(gl.FUNC_ADD);
      if (o[0] === 1) { gl.blendFunc(gl.ZERO, gl.ZERO); gl.uniform4f(this.u[2]!, 0, 0, 0, 0); } else { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform4f(this.u[2]!, ink[0] * a, ink[1] * a, ink[2] * a, a); }
      gl.drawArrays(gl.TRIANGLES, o[1], o[2] - o[1]); gl.useProgram(this.pen);
    }
  }
  /** a line that is different in every picture: x y x y ... in the units of m */
  line(pts: readonly number[], w: number, m: M, ink = INK, a = 1) { if (this.L.lost || a <= 0.01) return; const l = this.loose.clear().move(pts[0]!, pts[1]!, w); for (let i = 2; i < pts.length; i += 2) l.line(pts[i]!, pts[i + 1]!); const id = `~${this.k++}`; this.L.set(id, l.data, l.n, true); this.L.draw(id, { m, color: ink, alpha: a, over: ink === GOLD }); }
  end() { this.L.end(); }
}
