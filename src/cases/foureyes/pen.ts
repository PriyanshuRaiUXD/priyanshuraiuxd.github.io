import { loadPlate, prepare, type PlateFile } from '../../ui/ink';
import { calm } from '../../ui/kit';
import { Loose, pieces, rgb, type Lines, type Look, type M } from '../../ui/lines';
import { pose, ready, type Face, type FaceFile } from './pose';

/* Everything the drawings of this project share: colours, plates by their
   parts, curves with a length, and faces that look and blink. */
export type P = [number, number];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const line = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const INK = rgb('#12382b'), SECOND = rgb('#66897a'), GOLD = rgb('#f4b81c'), ONE: M = [1, 0, 0, 1, 0, 0];
/** a plate stays readable at every size: how much thicker its pens are at total scale k */
export const penFor = (k: number) => (k > 1 ? k ** -0.45 : k ** -0.25);

/* ── plates ────────────────────────────────────────────────────────────── */
interface Part { from: number; to: number; a: number; b: number }
export interface Sheet { name: string; w: number; h: number; data: Float32Array; n: number; part: Map<string, Part> }
/** may give a stroke to another part: gets the part and the middle and left and right of the stroke */
export type Split = (part: string, x: number, y: number, left: number, right: number) => string;
const sheets = new Map<string, Promise<Sheet>>();
/** fetch and prepare a plate in small bites, so that no frame waits for it */
export function sheet(name: string, split?: Split): Promise<Sheet> {
  let p = sheets.get(name);
  if (!p) sheets.set(name, (p = (async () => {
    const f = await loadPlate(`/board/plates/foureyes-${name}.json`), G = [...f.g], N = 9;
    const list = f.s.map((r) => {
      if (!split) return r; let x = r[2]!, y = r[3]!, l = x, r1 = x, t = y, b = y; for (let j = 4; j < r.length; j += 2) { x += r[j]!; y += r[j + 1]!; l = Math.min(l, x); r1 = Math.max(r1, x); t = Math.min(t, y); b = Math.max(b, y); }
      const n = split(f.g[r[1]!]!, (l + r1) / 20, (t + b) / 20, l / 10, r1 / 10); let k = G.indexOf(n); if (k < 0) k = G.push(n) - 1; const c = [...r]; c[1] = k; return c;
    }).sort((a, b) => a[1]! - b[1]!);
    const bites = Math.max(1, Math.ceil(list.length / 800)), got: { data: Float32Array; n: number }[] = [], part = new Map<string, Part>(); let at = 0;
    for (let i = 0; i < bites; i++) {
      await calm(); const S = prepare({ w: f.w, h: f.h, g: G, s: list.slice(Math.floor((i * list.length) / bites), Math.floor(((i + 1) * list.length) / bites)) } as PlateFile), q = pieces(S.s), T = new Map<number, [number, number]>();
      for (const k of S.s) { const r = T.get(k.g); if (r) { r[0] = Math.min(r[0], k.t0); r[1] = Math.max(r[1], k.t1); } else T.set(k.g, [k.t0, k.t1]); }
      for (let o = 0; o < q.n; o++) q.data[o * N + 5]! += i;                  /* times run on from bite to bite */
      for (const [g, [a, b]] of q.part) { const t = T.get(g)!, n = G[g]!, r = part.get(n); if (r) { r.to = at + b; r.b = t[1] + i; } else part.set(n, { from: at + a, to: at + b, a: t[0] + i, b: t[1] + i }); }
      got.push(q); at += q.n;
    }
    const data = new Float32Array(at * N); let o = 0; for (const q of got) { data.set(q.data.subarray(0, q.n * N), o); o += q.n * N; }
    return { name, w: f.w, h: f.h, data, n: at, part };
  })())); return p;
}
export interface How { a?: number; /** 0..1, how much of the part exists */ u?: number; thick?: number; color?: [number, number, number]; least?: number; over?: boolean }
/** draws parts of a plate. Without names: all of them */
export function put(L: Lines, s: Sheet, names: string | readonly string[] | null, m: M, { a = 1, u = 1, thick, color = INK, least, over }: How = {}) {
  if (a < 0.004 || u <= 0) return; if (!L.has(`fe:${s.name}`)) L.set(`fe:${s.name}`, s.data, s.n); const t = thick ?? penFor(Math.hypot(m[0], m[1]));
  for (const n of names === null ? s.part.keys() : typeof names === 'string' ? [names] : names) { const r = s.part.get(n); if (r) L.draw(`fe:${s.name}`, { m, color, alpha: a, p: u >= 1 ? 1e6 : mix(r.a, r.b, u), thick: t, least, over, from: r.from, to: r.to }); }
}
/** a loose line of points in the units of m */
const free = new Loose();
export function run(L: Lines, id: string, q: readonly P[], w: number, o: Partial<Look> = {}) { if (q.length < 2) return; free.clear().move(q[0]![0], q[0]![1], w); for (let i = 1; i < q.length; i++) free.line(q[i]![0], q[i]![1]); L.set(id, free.data, free.n, true); L.draw(id, { m: ONE, color: INK, ...o }); }

/* ── curves ────────────────────────────────────────────────────────────── */
/** the curve of the plates: quadratic pieces through the middle of neighbours */
export function curve(c: readonly P[], step = 1): P[] {
  const out: P[] = [c[0]!]; let a = c[0]!;
  for (let i = 1; i < c.length - 1; i++) { const b = c[i]!, n = c[i + 1]!, e: P = i === c.length - 2 ? n : [(b[0] + n[0]) / 2, (b[1] + n[1]) / 2], k = Math.max(3, Math.min(24, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(e[0] - b[0], e[1] - b[1])) / step))); for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * e[0], v * v * a[1] + 2 * v * u * b[1] + u * u * e[1]]); } a = e; }
  if (c.length === 2) out.push(c[1]!); return out;
}
/** a way with its length: take a piece out of it */
export class Way {
  private s: number[] = [0]; readonly long: number;
  constructor(readonly q: P[]) { for (let i = 1; i < q.length; i++) this.s.push(this.s[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1])); this.long = this.s[q.length - 1]!; }
  at(u: number): P { const d = clamp(u) * this.long; let i = 1; while (i < this.q.length - 1 && this.s[i]! < d) i++; const k = (d - this.s[i - 1]!) / (this.s[i]! - this.s[i - 1]! || 1); return [mix(this.q[i - 1]![0], this.q[i]![0], k), mix(this.q[i - 1]![1], this.q[i]![1], k)]; }
  piece(a: number, b: number): P[] { if (b <= a) return []; if (a <= 0 && b >= 1) return this.q; const out: P[] = [this.at(a)], A = a * this.long, B = b * this.long; this.q.forEach((p, i) => { if (this.s[i]! > A && this.s[i]! < B) out.push(p); }); out.push(this.at(b)); return out; }
}

/* ── faces ─────────────────────────────────────────────────────────────── */
const PENS = [0.5, 0.75, 1.15, 1.7], faces = new Map<string, Promise<Face>>(), EYE = ['ball', 'iris', 'lid', 'lash'];
/** `a`, `b`, `a-far`, `b-far` */
export const face = (who: string) => { let p = faces.get(who); if (!p) faces.set(who, (p = loadPlate(`/board/plates/foureyes-eyes-${who}-move.json`).then((f) => ready(f as unknown as FaceFile)))); return p; };
/** the lines of one pose, ready for the graphics chip */
export class Posed {
  data = new Float32Array(9 * 9000); n = 0; private key = '';
  /** true when something changed */
  set(f: Face, look: readonly [number, number], shut: number) {
    const key = `${look[0].toFixed(1)}:${look[1].toFixed(1)}:${shut.toFixed(2)}`; if (key === this.key) return false; this.key = key;
    const l = pose(f, look, shut), N = l.length; let need = 0; for (const [, p] of l) need += p.length / 2 - 1; if (need * 9 > this.data.length) this.data = new Float32Array(need * 12); const d = this.data; let o = 0;
    for (let i = 0; i < N; i++) { const [pen, p] = l[i]!, c = p.length / 2 - 1, w = PENS[pen]!, t0 = (i / N) * 0.88, dt = 0.12 / c; for (let k = 0; k < c; k++) { d[o] = p[k * 2]!; d[o + 1] = p[k * 2 + 1]!; d[o + 2] = p[k * 2 + 2]!; d[o + 3] = p[k * 2 + 3]!; d[o + 4] = w; d[o + 5] = t0 + dt * k; d[o + 6] = dt; d[o + 7] = 0; d[o + 8] = 0; o += 9; } }
    this.n = o / 9; return true;
  }
}
/** one pair of eyes with everything around it. p = how much of it is drawn: folds, eyes, skin, brows */
export function drawFace(L: Lines, id: string, s: Sheet, e: Posed, m: M, { p = 1, a = 1, thick, fresh = true }: { p?: number; a?: number; thick?: number; fresh?: boolean } = {}) {
  if (p <= 0 || a < 0.004) return; const h: How = { a, thick }, t = thick ?? penFor(Math.hypot(m[0], m[1]));
  put(L, s, 'fold', m, { ...h, u: line(0, 0.28, p) }); put(L, s, ['lower', 'corner'], m, { ...h, u: line(0.34, 0.62, p) }); put(L, s, 'skin', m, { ...h, u: line(0.3, 0.94, p) }); put(L, s, 'brow', m, { ...h, u: line(0.56, 1, p) });
  if (fresh || !L.has(id)) L.set(id, e.data, e.n, true); L.draw(id, { m, color: INK, alpha: a, thick: t, p: p >= 1 ? 2 : line(0.1, 0.56, p) });
}
export const EYE_PARTS = EYE;
/** where a pair of eyes looks. Eyes jump, they do not glide; only following the pen is smooth. Lids fall every few seconds. */
export class Gaze {
  look: [number, number]; shut = 0; private from: [number, number]; private to: [number, number]; private go = 1; private rest = 0; private b = -1; private next = 2 + Math.random() * 3;
  constructor(x = 0, y = 0) { this.look = [x, y]; this.from = [x, y]; this.to = [x, y]; }
  blink() { if (this.b < 0) this.b = 0; }
  /** how: jump to a new target, follow it like a pen, or be exactly there (the scroll moves it) */
  step(dt: number, x: number, y: number, how: 'jump' | 'follow' | 'be' = 'jump', calm = false, blinks = true) {
    if (calm || how === 'be') { this.look[0] = this.to[0] = x; this.look[1] = this.to[1] = y; this.go = 1; }
    else if (how === 'follow') { const k = 1 - Math.exp(-dt * 22); this.look[0] += (x - this.look[0]) * k; this.look[1] += (y - this.look[1]) * k; this.to = [...this.look]; this.go = 1; }
    else {
      this.rest -= dt; if (this.go >= 1 && this.rest <= 0 && Math.hypot(x - this.to[0], y - this.to[1]) > 1.2) { this.from = [...this.look]; this.to = [x, y]; this.go = 0; this.rest = 0.36; }
      if (this.go < 1) { this.go = Math.min(1, this.go + dt / 0.06); const u = this.go * this.go * (3 - 2 * this.go); this.look[0] = mix(this.from[0], this.to[0], u); this.look[1] = mix(this.from[1], this.to[1], u); }
    }
    if (calm) { this.shut = 0; this.b = -1; return; }
    if (blinks) { this.next -= dt; if (this.next < 0) { this.next = 4 + Math.random() * 3; this.blink(); } }
    if (this.b >= 0) { this.b += dt * 1000; const b = this.b; this.shut = b < 90 ? b / 90 : b < 130 ? 1 : b < 300 ? 1 - (b - 130) / 170 : 0; if (b >= 300) this.b = -1; }
  }
}
