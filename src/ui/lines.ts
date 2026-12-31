import type { Stroke } from './ink';

/* The pen of the whole site. Every line is a chain of short pieces with round
   ends, drawn by the graphics chip in one go: ten thousand pieces cost less
   than a tenth of a millisecond, at every size, always sharp. How much of a
   drawing exists, how it bends and where the camera stands are only numbers. */
const PENS = [0.5, 0.75, 1.15, 1.7], SIZE = 9;          /* x0 y0 x1 y1 width time duration give0 give1 */
const VERT = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec3 b; layout(location=2) in vec2 g;
uniform mat3 m; uniform vec2 view, shift; uniform float p, thick, least, zoom, spread; out vec3 q; flat out vec2 w;
void main() {
  float k = b.z > 0.0 ? clamp((p - b.y) / b.z, 0.0, 1.0) : step(b.y, p);
  vec2 E = mix(a.xy, a.zw, k), A = (m * vec3(a.xy + (shift + spread * a.xy) * g.x, 1.0)).xy, B = (m * vec3(E + (shift + spread * E) * mix(g.x, g.y, k), 1.0)).xy, d = B - A; float l = length(d); vec2 u = l > 1e-4 ? d / l : vec2(1.0, 0.0), n = vec2(-u.y, u.x);
  float s = max(b.x * thick * zoom, least), h = max(s, 1.0) * 0.5; w = vec2(h, min(s, 1.0)); float r = h + 1.0, x = float(gl_VertexID & 1), y = float(gl_VertexID >> 1) * 2.0 - 1.0;
  vec2 at = mix(A - u * r, B + u * r, x) + n * y * r; q = vec3(mix(-r, l + r, x), y * r, l);
  gl_Position = k <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(at / view * 2.0 - 1.0, 0.0, 1.0) * vec4(1.0, -1.0, 1.0, 1.0);
}`;
const FRAG = `#version 300 es
precision highp float; in vec3 q; flat in vec2 w; uniform vec4 ink; out vec4 o;
void main() { float x = q.x - clamp(q.x, 0.0, q.z), d = length(vec2(x, q.y)), a = clamp(w.x + 0.5 - d, 0.0, 1.0) * w.y * ink.a; o = vec4(ink.rgb * a, a); }`;

export type M = [number, number, number, number, number, number];
export interface Look { m: M; color: [number, number, number]; alpha?: number; /** 0..1, how much exists */ p?: number; /** pens are this much thicker (in the units of the drawing) */ thick?: number; /** thinnest line in css px */ least?: number; /** every point moves by this times its own `give` */ shift?: [number, number]; /** and away from the origin by this times `give`: it comes closer */ spread?: number; /** lies on top of what is there, instead of melting into it */ over?: boolean; from?: number; to?: number }
export const rgb = (css: string): [number, number, number] => { const v = css.match(/[\d.]+/g); if (css[0] === '#') { const n = parseInt(css.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; } return v ? [+v[0]! / 255, +v[1]! / 255, +v[2]! / 255] : [1, 1, 1]; };

/** strokes of a plate as pieces, in the order of their parts. Returns where every part begins and ends. */
export function pieces(strokes: Stroke[], give?: (x: number, y: number) => number) {
  const list = [...strokes].sort((a, b) => a.g - b.g), n = list.reduce((s, k) => s + Math.max(0, k.p.length / 2 - 1), 0), data = new Float32Array(n * SIZE), part = new Map<number, [number, number]>(); let o = 0;
  for (const k of list) {
    const c = k.p.length / 2 - 1, dt = (k.t1 - k.t0) / c, r = part.get(k.g) ?? [o / SIZE, 0]; let g = give ? give(k.p[0]!, k.p[1]!) : 0;
    for (let i = 0; i < c; i++) { const x = k.p[i * 2 + 2]!, y = k.p[i * 2 + 3]!, e = give ? give(x, y) : 0; data.set([k.p[i * 2]!, k.p[i * 2 + 1]!, x, y, PENS[k.pen]!, k.t0 + dt * i, dt, g, e], o); g = e; o += SIZE; }
    r[1] = o / SIZE; part.set(k.g, r);
  }
  return { data, n, part };
}
/** lines that change on every frame: collected here, then handed over at once */
export class Loose {
  data = new Float32Array(4096 * SIZE); n = 0; private x = NaN; private y = NaN; private w = 1;
  clear() { this.n = 0; this.x = NaN; return this; }
  move(x: number, y: number, w = 1) { this.x = x; this.y = y; this.w = w; return this; }
  line(x: number, y: number) { if (this.n * SIZE >= this.data.length) { const d = new Float32Array(this.data.length * 2); d.set(this.data); this.data = d; } const o = this.n++ * SIZE, d = this.data; d[o] = this.x; d[o + 1] = this.y; d[o + 2] = x; d[o + 3] = y; d[o + 4] = this.w; d[o + 5] = -1; d[o + 6] = 0; d[o + 7] = 0; d[o + 8] = 0; this.x = x; this.y = y; return this; }
  dot(x: number, y: number, w: number) { return this.move(x, y, w).line(x, y); }
}

export class Lines {
  private gl: WebGL2RenderingContext; private at: Record<string, WebGLUniformLocation> = {}; private sets = new Map<string, { vao: WebGLVertexArrayObject; buf: WebGLBuffer; n: number; room: number }>(); private W = 1; private H = 1; private d = 1; lost = false;
  private constructor(readonly canvas: HTMLCanvasElement | OffscreenCanvas, gl: WebGL2RenderingContext) { this.gl = gl; this.start(); (canvas as HTMLCanvasElement).addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); }
  /** null when this machine cannot do it */
  static on(canvas: HTMLCanvasElement | OffscreenCanvas): Lines | null { try { const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null; return gl ? new Lines(canvas, gl) : null; } catch { return null; } }
  private start() {
    const gl = this.gl, p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'lines');
    gl.useProgram(p); for (const n of ['m', 'view', 'shift', 'p', 'thick', 'least', 'zoom', 'spread', 'ink']) this.at[n] = gl.getUniformLocation(p, n)!; gl.enable(gl.BLEND);
  }
  /** size in css px, d = density */
  size(w: number, h: number, d: number) { const c = this.canvas, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } this.W = W; this.H = H; this.d = d; this.gl.viewport(0, 0, W, H); }
  /** the same for a canvas that many drawings share: it only grows, the drawing stands in its upper left corner */
  room(W: number, H: number, d: number) { const c = this.canvas; if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); } this.W = W; this.H = H; this.d = d; this.gl.viewport(0, c.height - H, W, H); }
  clear() { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT); }
  has(id: string) { return this.sets.has(id); }
  set(id: string, data: Float32Array, n: number, loose = false) {
    const gl = this.gl; let s = this.sets.get(id);
    if (!s) { const vao = gl.createVertexArray()!, buf = gl.createBuffer()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); [[0, 4, 0], [1, 3, 16], [2, 2, 28]].forEach(([i, c, o]) => { gl.enableVertexAttribArray(i!); gl.vertexAttribPointer(i!, c!, gl.FLOAT, false, SIZE * 4, o!); gl.vertexAttribDivisor(i!, 1); }); this.sets.set(id, (s = { vao, buf, n: 0, room: 0 })); }
    gl.bindBuffer(gl.ARRAY_BUFFER, s.buf); if (n > s.room || !loose) { s.room = loose ? Math.ceil(n * 1.4) : n; gl.bufferData(gl.ARRAY_BUFFER, s.room * SIZE * 4, loose ? gl.STREAM_DRAW : gl.STATIC_DRAW); } /* a length of 0 would mean "all of it" */ if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * SIZE); s.n = n;
  }
  draw(id: string, o: Look) {
    const gl = this.gl, s = this.sets.get(id); if (!s?.n || this.lost) return; const [a, b, c, e, x, y] = o.m, d = this.d, from = o.from ?? 0, n = (o.to ?? s.n) - from; if (n <= 0 || o.alpha === 0) return;
    gl.bindVertexArray(s.vao); if (from || s.n) { gl.bindBuffer(gl.ARRAY_BUFFER, s.buf); [[0, 4, 0], [1, 3, 16], [2, 2, 28]].forEach(([i, k, q]) => gl.vertexAttribPointer(i!, k!, gl.FLOAT, false, SIZE * 4, from * SIZE * 4 + q!)); }
    gl.uniformMatrix3fv(this.at.m!, false, [a * d, b * d, 0, c * d, e * d, 0, x * d, y * d, 1]); gl.uniform2f(this.at.view!, this.W, this.H); gl.uniform2f(this.at.shift!, o.shift?.[0] ?? 0, o.shift?.[1] ?? 0); gl.uniform1f(this.at.spread!, o.spread ?? 0); gl.uniform1f(this.at.p!, o.p ?? 2); gl.uniform1f(this.at.thick!, o.thick ?? 1); gl.uniform1f(this.at.least!, (o.least ?? 0.42) * d); gl.uniform1f(this.at.zoom!, Math.hypot(a, b) * d); gl.uniform4f(this.at.ink!, ...o.color, o.alpha ?? 1);
    /* lines of one ink melt where they touch, so a joint is never darker than the line */
    if (o.over) { gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else { gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  /** give the graphics chip back, once the canvas has really left the page */
  end() { window.setTimeout(() => { if (!(this.canvas as HTMLCanvasElement).isConnected) this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }, 1500); }
}

/* ── one renderer for all the drawings that stand still or are small ─────
   A browser allows about sixteen contexts, so everything except the big moving
   stages shares two of them: one for small canvases, one for large ones. The
   result is copied into an ordinary canvas (which the jump can copy again). */
const pool: (Lines | null | undefined)[] = [], known = new WeakMap<object, string>(); let next = 0;
/** a name for a set of lines that belongs to this object, for `L.has(id)` and `L.set(id, ...)` */
export const nameOf = (o: object) => { let id = known.get(o); if (!id) known.set(o, (id = `p${next++}`)); return id; };
const pick = (size: number) => { const i = size > 1100 ? 1 : 0; let L = pool[i]; if (L === undefined || L?.lost) pool[i] = L = Lines.on(document.createElement('canvas')); return L; };
/** draws on top of what an ordinary canvas already shows. false = no graphics chip here */
export function onto(g: CanvasRenderingContext2D, draw: (L: Lines, w: number, h: number) => void, how: GlobalCompositeOperation = 'source-over'): boolean {
  const { width: W, height: H } = g.canvas, L = pick(Math.max(W, H)); if (!L || !W || !H) return !!L; const d = Math.min(2, devicePixelRatio || 1); L.room(W, H, d); L.clear(); draw(L, W / d, H / d);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.drawImage(L.canvas as HTMLCanvasElement, 0, 0, W, H, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; return true;
}
/** the same for a canvas that shows nothing else (its width and height in device px must be set) */
export const paint = (c: HTMLCanvasElement, draw: (L: Lines, w: number, h: number) => void) => onto(c.getContext('2d')!, draw, 'copy');
/** a plate up to p, as wide as the canvas */
export const inkInto = (c: HTMLCanvasElement, plate: { w: number; h: number; s: Stroke[] }, p: number, color: string) => paint(c, (L, w) => {
  const id = nameOf(plate), k = w / plate.w; if (!L.has(id)) { const q = pieces(plate.s); L.set(id, q.data, q.n); } L.draw(id, { m: [k, 0, 0, k, 0, 0], color: rgb(color), p });
});
