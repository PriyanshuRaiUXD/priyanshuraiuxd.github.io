import { calmMotion } from '../ui/kit';
import { Lines, Loose, rgb, type M } from '../ui/lines';

/* ONE STRIP OF PAPER. The page scrolls as every page does. Behind the words
   lies one canvas, larger than the window, that sits IN the page: so words and
   drawing never slip against each other, however fast the thumb is. It is moved
   on and drawn again only when the window comes near its edge, or when
   something in it is alive. One golden line runs through all pieces; it is the
   pen, and it follows the thumb. */
export type Pt = [number, number];
export const GOLD = '#f4b81c';
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** m after n */
export const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
/** a point of a drawing (c) lies here on the piece (at), so large (z), turned by r degrees */
export const cam = (c: Pt, at: Pt, z: number, r = 0, flip = false): M => { const t = (r * Math.PI) / 180, a = z * Math.cos(t), b = z * Math.sin(t), f = flip ? -1 : 1, m: M = [a * f, b * f, -b, a, 0, 0]; m[4] = at[0] - (m[0] * c[0] + m[2] * c[1]); m[5] = at[1] - (m[1] * c[0] + m[3] * c[1]); return m; };
export const on = (m: M, x: number, y: number): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/** the measures of a piece, in css px. Everything else a piece knows is in its own px: 0,0 = its upper left corner */
export interface Room { /** width of the window */ W: number; /** height of the window, address bar away */ H: number; /** 1 on a window of 390 px: drawings grow with it */ u: number; /** height of the piece */ h: number; /** where the golden line comes in at the top and goes out at the bottom */ rail: number; calm: boolean; /** where an element of the piece lies in it */ box: (el: Element | null) => { x: number; y: number; w: number; h: number } }
export interface Shot extends Room {
  L: Lines; dt: number;
  /** upper and lower edge of the window in the piece */
  top: number; bottom: number;
  /** 0..1 while the piece passes through the window */
  t: number;
  /** how far down the golden line has come: draw what lies above it */
  reach: number;
  /** 0..1, how much of the golden line of this piece exists */
  f: number;
  /** the point of the pen on the line of this piece */
  tip: () => Pt;
  /** a matrix of the piece as the canvas needs it */
  m: (m: M) => M;
  /** only between these two heights */
  cut: (y0: number, y1: number, f: () => void) => void;
  /** what is drawn so far fades away: still there at `from`, gone at `to` and on to `end`. Room for words, without a box */
  veil: (from: number, to: number, end?: number) => void;
  /** a thin line through points */
  pen: (p: Pt[], o: { ink: string; w?: number; alpha?: number }) => void;
  /** a thin line from a word to its place, with a dot */
  lead: (word: Pt, place: Pt, ink: string, alpha?: number) => void;
}
export interface Piece {
  /** draws the piece. true = something in it is alive, call again on the next frame */
  draw?: (s: Shot) => boolean | void;
  /** the way of the golden line through the piece, from (rail, 0) to (rail, h). Left out = straight down */
  line?: (r: Room, s?: Shot) => Pt[];
  /** the golden line is only there between these heights of the piece, in pairs from top to bottom. Left out = all of it. For a piece in
      which the line can stop: what comes after it begins again at the upper edge of the next piece. The line has to run downwards here */
  gold?: (r: Room) => [number, number][];
  /** so many px it draws above its own upper edge */
  above?: number;
}
interface Entry { el: HTMLElement; now: { current: Piece }; y: number; h: number; from: number; len: number; way: [number, number][] }

/** corners become curves, straight ways stay one piece */
function soft(p: Pt[]): Pt[] {
  if (p.length < 3) return p; const out: Pt[] = [p[0]!]; let a = p[0]!;
  for (let i = 1; i < p.length - 1; i++) { const c = p[i]!, e = p[i + 1]!, b: Pt = i === p.length - 2 ? e : [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2], way = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, bow = Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / way, k = clamp(Math.ceil(Math.sqrt(bow) * 1.9), 1, 24); for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); } a = b; }
  return out.filter((c, i) => { const a = out[i - 1], b = out[i + 1]; return !a || !b || Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) > 0.02; });
}
const straight = (r: Room): Pt[] => [[r.rail, 0], [r.rail, r.h]];
/** what of a way lies between two heights */
const between = (p: Pt[], a: number, b: number): Pt[] => { const out: Pt[] = []; for (let i = 1; i < p.length; i++) { const c = p[i - 1]!, d = p[i]!, lo = Math.max(a, c[1]), hi = Math.min(b, d[1]); if (hi <= lo) continue; const at = (y: number): Pt => [mix(c[0], d[0], (y - c[1]) / (d[1] - c[1])), y]; if (!out.length) out.push(at(lo)); out.push(at(hi)); } return out; };
/** the point at 0..1 of a way */
function along(p: Pt[], f: number): Pt { let all = 0; for (let i = 1; i < p.length; i++) all += Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]); let s = all * f; for (let i = 1; i < p.length; i++) { const a = p[i - 1]!, b = p[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l) return [mix(a[0], b[0], s / (l || 1)), mix(a[1], b[1], s / (l || 1))]; s -= l; } return p[p.length - 1] ?? [0, 0]; }

/* takes away what is drawn, softly: nothing is painted over, so the paper below keeps its colour */
const FADE = [`#version 300 es
void main() { gl_Position = vec4(float(gl_VertexID & 1) * 4.0 - 1.0, float(gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`, `#version 300 es
precision highp float; uniform vec3 r; out vec4 o; void main() { float y = r.z - gl_FragCoord.y; o = vec4(0.0, 0.0, 0.0, smoothstep(0.0, 1.0, (y - r.x) / (r.y - r.x))); }`];

export class Strip {
  private list: Entry[] = []; private L: Lines | null = null; private gl: WebGL2RenderingContext | null = null; private id = 0; private last = 0; private at = -1; private C = 0; private M = 0; private W = 0; private H = 0; private d = 1; private boxes = new Map<Element, { x: number; y: number; w: number; h: number }>();
  private gold = new Loose(); private thin = new Loose(); private head = 0; private host: HTMLElement | null = null; private canvas: HTMLCanvasElement | null = null; asleep = false; private places = new Set<() => void>(); private lost: (() => void) | null = null;

  private cutting = false; private eraser: { p: WebGLProgram; at: WebGLUniformLocation; vao: WebGLVertexArrayObject; back: WebGLProgram } | null = null;
  private fade(a: number, b: number, end: number) {
    const G = this.gl!, C = Math.round(this.C * this.d); if (!this.eraser) { const back = G.getParameter(G.CURRENT_PROGRAM) as WebGLProgram, p = G.createProgram()!; [G.VERTEX_SHADER, G.FRAGMENT_SHADER].forEach((t, i) => { const x = G.createShader(t)!; G.shaderSource(x, FADE[i]!); G.compileShader(x); G.attachShader(p, x); }); G.linkProgram(p); this.eraser = { p, at: G.getUniformLocation(p, 'r')!, vao: G.createVertexArray()!, back }; }
    const y0 = Math.max(0, Math.floor(Math.min(a, b))), y1 = Math.min(C, Math.ceil(Math.max(b, end))); if (y1 <= y0) return; const cut = this.cutting;
    if (!cut) { G.enable(G.SCISSOR_TEST); G.scissor(0, C - y1, Math.round(this.W * this.d), y1 - y0); } G.useProgram(this.eraser.p); G.bindVertexArray(this.eraser.vao); G.uniform3f(this.eraser.at, a, b, C); G.blendEquation(G.FUNC_ADD); G.blendFunc(G.ZERO, G.ONE_MINUS_SRC_ALPHA); G.drawArrays(G.TRIANGLES, 0, 3); G.useProgram(this.eraser.back); if (!cut) G.disable(G.SCISSOR_TEST);
  }
  /** the canvas is there, or a new one after the graphics chip was taken away */
  mount(host: HTMLElement, canvas: HTMLCanvasElement, lost: () => void) {
    this.host = host; this.canvas = canvas; this.lost = lost; this.L = Lines.on(canvas); this.eraser = null; this.gl = this.L ? (canvas.getContext('webgl2') as WebGL2RenderingContext) : null; this.at = -1;
    const gone = () => this.lost?.(), scroll = () => this.wake(), size = () => this.measure();
    canvas.addEventListener('webglcontextlost', gone); window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', size); const ro = new ResizeObserver(size); ro.observe(host); this.measure();
    return () => { canvas.removeEventListener('webglcontextlost', gone); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', size); ro.disconnect(); cancelAnimationFrame(this.id); this.id = 0; this.L?.end(); this.L = null; };
  }
  add(el: HTMLElement, now: { current: Piece }) { const e: Entry = { el, now, y: 0, h: 0, from: 0, len: 1, way: [] }; this.list.push(e); this.list.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)); this.measure(); return () => { this.list = this.list.filter((x) => x !== e); this.measure(); }; }
  /** f is called whenever the strip has moved */
  onMove = (f: () => void) => { this.places.add(f); return () => { this.places.delete(f); }; };
  wake = () => { if (!this.id && !this.asleep) this.id = requestAnimationFrame(this.tick); };

  private room(e: Entry): Room {
    return { W: this.W, H: this.H, u: this.W / 390, h: e.h, rail: this.W - 24, calm: calmMotion(), box: (el) => { if (!el) return { x: 0, y: 0, w: 0, h: 0 }; let b = this.boxes.get(el); if (!b) { const r = el.getBoundingClientRect(), o = e.el.getBoundingClientRect(); this.boxes.set(el, (b = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height })); } return b; } };
  }
  /** places and lengths. The height of the window counts without the address bar, so nothing jumps when it goes away */
  measure = () => {
    const host = this.host, L = this.L; if (!host || this.asleep) return; const W = host.clientWidth; if (!W) return; const probe = host.querySelector<HTMLElement>('.p-lvh'), H = Math.max(probe?.offsetHeight ?? 0, innerHeight);
    if (W !== this.W || Math.abs(H - this.H) > 1 || this.at < 0) { this.W = W; this.H = H; this.M = Math.round(H * 0.34); this.C = H + 2 * this.M; this.d = Math.min(2, devicePixelRatio || 1); host.style.setProperty('--u', `${W / 390}px`); if (L && this.canvas) { this.canvas.style.height = `${this.C}px`; L.size(W, this.C, this.d); } this.at = -1; }
    const was = this.deep(); this.boxes.clear(); const top = host.getBoundingClientRect().top; let from = 0;
    for (const e of this.list) { const b = e.el.getBoundingClientRect(); e.y = b.top - top; e.h = b.height; }
    for (const e of this.list) { const p = soft((e.now.current.line ?? straight)(this.room(e))); let s = 0, deep = p[0]?.[1] ?? 0; e.way = p.map((q, i) => { if (i) s += Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]); deep = Math.max(deep, q[1]); return [s, deep]; }); e.from = from; e.len = s; from += s; }
    this.head = was === null ? 0 : this.down(was); this.at = -1; this.wake();
  };
  /** the height the pen has reached */
  private deep() { if (!this.head) return null; for (const e of this.list) if (e.len && this.head <= e.from + e.len + 0.01) { const s = this.head - e.from; let i = 0; while (i < e.way.length - 1 && e.way[i + 1]![0] <= s + 0.01) i++; const a = e.way[i]!, b = e.way[i + 1]; return e.y + a[1] + (b ? (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0] || 1)) : 0) + 0.01; } const l = this.list[this.list.length - 1]; return l ? l.y + l.h : null; }
  /** the length of the golden line down to this height of the strip */
  private down(y: number) { let r = 0; for (const e of this.list) { const l = y - e.y, w = e.way; if (!w.length) continue; if (w[0]![1] > l) break; let i = 0; while (i < w.length - 1 && w[i + 1]![1] <= l) i++; const a = w[i]!, b = w[i + 1]; r = e.from + a[0] + (b ? (b[0] - a[0]) * clamp((l - a[1]) / (b[1] - a[1] || 1)) : 0); } return r; }
  /** the line stands where it belongs, without running there */
  still() { this.head = 0; this.jump = true; this.wake(); }
  private jump = false; private hold = true; private first = true;
  /** the first drawing is there: the pen may start */
  start() { if (this.hold) { this.hold = false; this.last = performance.now(); this.again(); } }
  where() { const y = scrollY; let i = 0; this.list.forEach((e, k) => { if (e.y <= y + this.H * 0.45) i = k; }); return i; }

  private tick = (now: number) => {
    this.id = 0; const L = this.L; this.places.forEach((f) => f()); if (!L || L.lost || this.asleep || !this.W) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000)); this.last = now; const calm = calmMotion(), y = scrollY, H = this.H, C = this.C, M = this.M;
    /* the pen runs after the thumb and never goes back */
    const goal = this.hold ? 0 : Math.max(this.head, this.down(y + H + 60)), far = goal - this.head; let step = far; if (!calm && !this.jump && far < 3.2 * H + 900) step = far * (1 - Math.exp(-dt * (this.first ? 2.1 : 6))); if (this.jump && this.list.length) this.jump = false; const ran = far > 0.5; if (!ran && goal) this.first = false; this.head = ran ? Math.max(this.head + step, this.first || this.hold ? 0 : this.down(y + H * 0.34)) : goal;
    const max = Math.max(0, (this.host?.offsetHeight ?? 0) - C), edge = M * 0.3, moved = this.at < 0 || (y < this.at + edge && this.at > 0) || (y + H > this.at + C - edge && this.at < max); if (moved) this.at = Math.round(clamp(y - M, 0, max));
    let alive = ran; const A = this.at, seen = (e: Entry, a: number, b: number) => e.y - (e.now.current.above ?? 0) * (this.W / 390) < b && e.y + e.h > a;
    if (!moved && !ran && !this.stir) { if (!this.list.some((e) => this.live.has(e) && seen(e, y - 40, y + H + 40))) { if (this.live.size) this.live.forEach((e) => { if (!seen(e, A, A + C)) this.live.delete(e); }); return; } }
    this.stir = false; if (moved) this.canvas!.style.transform = `translate3d(0,${A}px,0)`; L.clear(); this.live.clear(); const lines: { p: Pt[]; f: number; o: number; h: number; gold?: [number, number][] }[] = [];
    for (const e of this.list) {
      const near = seen(e, A, A + C), room = this.room(e), o = e.y - A, f = e.len ? clamp((this.head - e.from) / e.len) : 0; if (!near && !(e.y < A + C && e.y + e.h > A)) continue;
      let i = 0; const s = this.head - e.from; if (f >= 1) i = e.way.length - 1; else while (i < e.way.length - 1 && e.way[i + 1]![0] <= s) i++; const A0 = e.way[i], B0 = e.way[i + 1], reach = f >= 1 ? 1e6 : s < 0 || !A0 ? -1e6 : A0[1] + (B0 ? (B0[1] - A0[1]) * clamp((s - A0[0]) / (B0[0] - A0[0] || 1)) : 0);
      const shot: Shot = { ...room, L, dt, f, tip: () => along(soft((e.now.current.line ?? straight)(room)), f), top: y - e.y, bottom: y + H - e.y, t: clamp((y + H - e.y) / (e.h + H)), reach, m: (m) => [m[0], m[1], m[2], m[3], m[4], m[5] + o],
        cut: (a, b, g) => { const G = this.gl!; const y0 = Math.max(0, Math.round((a + o) * this.d)), y1 = Math.min(C * this.d, Math.round((b + o) * this.d)); if (y1 <= y0) return; G.enable(G.SCISSOR_TEST); G.scissor(0, Math.round(C * this.d) - y1, Math.round(this.W * this.d), y1 - y0); this.cutting = true; g(); this.cutting = false; G.disable(G.SCISSOR_TEST); },
        veil: (a, b, end = b) => this.fade((a + o) * this.d, (b + o) * this.d, (end + o) * this.d),
        pen: (p, k) => { const q = this.thin.clear(); p.forEach((v, j) => { if (j) q.line(v[0], v[1] + o); else q.move(v[0], v[1] + o, k.w ?? 1); }); L.set('thin', q.data, q.n, true); L.draw('thin', { m: [1, 0, 0, 1, 0, 0], color: rgb(k.ink), alpha: k.alpha ?? 1, over: true }); },
        lead: (a, b, ink, alpha = 1) => { const q = this.thin.clear(); q.move(a[0], a[1] + o, 1).line(b[0], b[1] + o); L.set('thin', q.data, q.n, true); L.draw('thin', { m: [1, 0, 0, 1, 0, 0], color: rgb(ink), alpha: 0.7 * alpha, over: true }); q.clear().dot(b[0], b[1] + o, 5); L.set('thin', q.data, q.n, true); L.draw('thin', { m: [1, 0, 0, 1, 0, 0], color: rgb(ink), alpha, over: true }); } };
      if (near && e.now.current.draw?.(shot)) { this.live.add(e); if (seen(e, y - 40, y + H + 40)) alive = true; }
      if (f > 0 && e.len) lines.push({ p: soft((e.now.current.line ?? straight)(room, shot)).map((p) => [p[0], p[1] + o] as Pt), f, o, h: e.h, gold: e.now.current.gold?.(room) });
    }
    /* the golden line lies on top of everything, in one go */
    const g = this.gold.clear(); let open = false;
    const lay = (q: Pt[]) => { q.forEach((v, i) => { if (i || open) g.line(v[0], v[1]); else g.move(v[0], v[1], 3); }); open = q.length > 0; };
    for (const { p, f, o, h, gold } of lines) {
      let all = 0; for (let i = 1; i < p.length; i++) all += Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]); const stop = all * f, q: Pt[] = [p[0]!]; let s = 0;
      for (let i = 1; i < p.length; i++) { const a = p[i - 1]!, b = p[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l > stop) { const k = (stop - s) / (l || 1); q.push([mix(a[0], b[0], k), mix(a[1], b[1], k)]); break; } s += l; q.push(b); }
      if (!gold) lay(q); else { gold.forEach(([a, b], i) => { if (i || a > 0.5) open = false; const part = between(q, a + o, b + o); if (part.length) lay(part); }); if ((gold[gold.length - 1]?.[1] ?? 0) < h - 0.5) open = false; }
      if (f < 1) break;
    }
    if (g.n) { L.set('gold', g.data, g.n, true); L.draw('gold', { m: [1, 0, 0, 1, 0, 0], color: rgb(GOLD), over: true }); }
    if (alive) this.wake();
  };
  private live = new Set<Entry>(); private stir = false;
  /** something changed that is not the scroll: draw again */
  again = () => { this.stir = true; this.wake(); };
  sleep() { this.asleep = true; cancelAnimationFrame(this.id); this.id = 0; }
  rise() { this.asleep = false; this.at = -1; this.measure(); }
}
