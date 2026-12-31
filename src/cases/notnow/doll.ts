import { loadPlate, prepare, type PlateFile, type Stroke } from '../../ui/ink';
import { calmMotion } from '../../ui/kit';
import { onto, pieces, rgb, type M } from '../../ui/lines';

/* THE HAND OF THIS PROJECT. Opens its plates, keeps every part as a small
   picture, and moves the people: jointed figures, like the cut-out dolls of
   1880. A pose is 17 numbers, and between two poses the numbers are mixed.
   Every plate, part and time: draw/notnow/STORY.md. */
export const INK = '#1c203a', GROUND = '#f5ddce', EVENING = '#e6d3d3', PAPER = '#fffaf6', BLUE = '#2b54d6', RED = '#ce3e2c', GOLD = '#f4b81c';
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a: number, b: number, t: number) => a + (b - a) * t, part = (a: number, b: number, t: number) => clamp((t - a) / (b - a)), ease = (t: number) => t * t * (3 - 2 * t), out = (t: number) => 1 - (1 - t) ** 3, even = (t: number) => t;
const RAD = Math.PI / 180;

/** a number on its way. It can turn round at any moment, from where it is */
export class Go {
  private a: number; b: number; private t0 = 0; private ms = 0; private e = ease;
  constructor(v: number) { this.a = this.b = v; }
  to(b: number, ms: number, now: number, wait = 0, e = ease) { if (b === this.b) return this; this.a = this.at(now); this.b = b; this.t0 = now + wait; this.ms = ms; this.e = e; return this; }
  set(v: number) { this.a = this.b = v; this.ms = 0; return this; }
  at(now: number) { return this.ms ? lerp(this.a, this.b, this.e(clamp((now - this.t0) / this.ms))) : this.b; }
  done(now: number) { return !this.ms || now >= this.t0 + this.ms; }
}

/* ── plates ───────────────────────────────────────────────────────────── */
/** a canvas that knows how many of its pixels one unit of the drawing has */
export type Pen = CanvasRenderingContext2D & { dpr: number };
type Areas = Record<string, Float32Array[]>;
interface Bit { c: HTMLCanvasElement; x: number; y: number; q: number }
type Stamps = { c: HTMLCanvasElement; at: Record<string, { sx: number; sy: number; sw: number; sh: number; x: number; y: number; q: number }> };
export interface Sheet { name: string; w: number; h: number; k: number; g: string[]; by: Stroke[][]; box: [number, number, number, number][]; f: Areas; c: Areas; at: Record<string, [number, number]>; m: Record<string, M>; bits: Map<string, Bit>; stamps: Map<string, Stamps>; soft: Map<string, ReturnType<typeof pieces>> }
type Raw = PlateFile & { z: number; k?: number; f?: Record<string, number[][]>; c?: Record<string, number[][]>; at?: Record<string, [number, number]>; m?: Record<string, M> };
/** outlines and golden lines are written like strokes: tenths, the first point, then the differences */
const open = (v: number[]) => { const o = new Float32Array(v.length); let x = 0, y = 0; for (let i = 0; i < v.length; i += 2) { x += v[i]!; y += v[i + 1]!; o[i] = x / 10; o[i + 1] = y / 10; } return o; };
const areas = (o?: Record<string, number[][]>): Areas => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, v.map(open)]));
const sheets = new Map<string, Sheet>(), asked = new Map<string, Promise<Sheet>>(), file = (n: string) => `/board/plates/notnow-${n}.json`;
const quiet = () => new Promise<void>((r) => { const w = window as Window & { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number }; if (w.requestIdleCallback) w.requestIdleCallback(() => r(), { timeout: 160 }); else window.setTimeout(r, 16); });
/** opens a plate. Its parts are prepared a few at a time in quiet moments, or all at once when somebody waits for it (`now`) */
export const need = (name: string, now = false): Promise<Sheet> => {
  let p = asked.get(name); if (p) return p;
  asked.set(name, p = loadPlate(file(name)).then(async (d) => {
    const r = d as Raw, c = areas(r.c), by: Stroke[][] = [], box: Sheet['box'] = [], raw: number[][][] = r.g.map(() => []); for (const k of r.s) raw[k[1]!]!.push(k);
    for (let i = 0, n = 0; i < r.g.length; i++) {
      if (!now && (n += raw[i]!.length) > 160) { n = 0; await quiet(); } const P = prepare({ ...r, s: raw[i]! }); let a = 1e9, b = 1e9, x = -1e9, y = -1e9; for (const k of P.s) for (let j = 0; j < k.p.length; j++) k.p[j]! /= r.z;
      for (const q of [...P.s.map((k) => k.p), ...(c[r.g[i]!] ?? [])]) for (let j = 0; j < q.length; j += 2) { a = Math.min(a, q[j]!); x = Math.max(x, q[j]!); b = Math.min(b, q[j + 1]!); y = Math.max(y, q[j + 1]!); } by.push(P.s); box.push([a - 2, b - 2, x + 2, y + 2]);
    }
    const s: Sheet = { name, w: r.w, h: r.h, k: r.k ?? 1, g: r.g, by, box, f: areas(r.f), c, at: r.at ?? {}, m: r.m ?? {}, bits: new Map(), stamps: new Map(), soft: new Map() }; sheets.set(name, s); return s;
  })); p.catch(() => asked.delete(name)); return p;
};
/** a plate that is there already */
export const got = (name: string) => sheets.get(name);

/* ── made in quiet moments ────────────────────────────────────────────────
   A picture is painted once without being seen. Whatever it would have had to
   make on the way is made afterwards, one small thing in each quiet moment. */
let todo: (() => void)[] | null = null; const EMPTY: Bit = { c: document.createElement('canvas'), x: 0, y: 0, q: 1 }; EMPTY.c.width = EMPTY.c.height = 1;
export function rehearse(dpr: number, paint: (g: Pen) => void): (() => void)[] { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d') as Pen; g.dpr = dpr; todo = []; try { paint(g); return todo; } catch { return []; } finally { todo = null; } }

/* ── parts ────────────────────────────────────────────────────────────── */
const trace = (g: CanvasRenderingContext2D, polys: Float32Array[]) => { g.beginPath(); for (const p of polys) { for (let i = 0; i < p.length; i += 2) if (i) g.lineTo(p[i]!, p[i + 1]!); else g.moveTo(p[0]!, p[1]!); g.closePath(); } };
const near = () => Math.min(2, devicePixelRatio || 1), pen = (dpr: number) => (dpr < 1.5 ? 1.3 : 1.08);
interface How { m?: M; alpha?: number; cover?: boolean; ground?: string; ink?: string; thick?: number }
/** a part as a small picture, drawn once for each size: the ground under it, then its lines */
function picture(P: Sheet, name: string, k: number, dpr: number, { cover = true, ground = GROUND, ink = INK, thick = pen(dpr) }: How): Bit {
  const key = `${name}|${(k * dpr).toFixed(3)}|${cover ? ground : ''}|${ink}|${thick}`; let b = P.bits.get(key); if (b) return b; if (todo) { todo.push(() => { picture(P, name, k, dpr, { cover, ground, ink, thick }); }); return EMPTY; } if (P.bits.size > 90) P.bits.clear();
  const i = P.g.indexOf(name), q = k * dpr, [a0, b0, x1, y1] = P.box[i]!, x0 = Math.floor(a0 * q) / q, y0 = Math.floor(b0 * q) / q, c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil((x1 - x0) * q)); c.height = Math.max(1, Math.ceil((y1 - y0) * q)); const g = c.getContext('2d')!;
  if (cover && P.c[name]) { g.setTransform(q, 0, 0, q, -x0 * q, -y0 * q); g.fillStyle = ground; trace(g, P.c[name]!); g.fill('evenodd'); }
  const D = pieces(P.by[i]!); if (D.n) onto(g, (L) => { const d = near(), s = q / d; L.set('nn', D.data, D.n, true); L.draw('nn', { m: [s, 0, 0, s, -x0 * s, -y0 * s], color: rgb(ink), thick, least: (0.42 * dpr) / d }); });
  P.bits.set(key, b = { c, x: x0, y: y0, q }); return b;
}
export function put(g: Pen, P: Sheet | undefined, name: string, o: How = {}) {
  if (!P || o.alpha === 0) return; const m = o.m, b = picture(P, name, m ? Math.hypot(m[0], m[1]) : 1, g.dpr, o), t = m && g.getTransform(), a = g.globalAlpha; if (o.alpha !== undefined) g.globalAlpha = a * o.alpha; if (m) g.transform(...m); g.drawImage(b.c, b.x, b.y, b.c.width / b.q, b.c.height / b.q); if (t) g.setTransform(t); g.globalAlpha = a;
}
export function fill(g: Pen, P: Sheet | undefined, name: string, color: string, m?: M) { const a = P?.f[name]; if (!a) return; const t = m && g.getTransform(); if (m) g.transform(...m); trace(g, a); g.fillStyle = color; g.fill('evenodd'); if (t) g.setTransform(t); }
/** lines that change on every frame. They get a small canvas of their own, as large as the part, not as the window */
const slate = document.createElement('canvas');
function live(g: Pen, box: readonly number[], D: ReturnType<typeof pieces>, o: { p?: number; shift?: [number, number]; pad?: number }) {
  const t = g.getTransform(), pad = 4 + (o.pad ?? 0), x = Math.floor(t.a * (box[0]! - pad) + t.e), y = Math.floor(t.d * (box[1]! - pad) + t.f), w = Math.ceil(t.a * (box[2]! - box[0]! + 2 * pad)), h = Math.ceil(t.d * (box[3]! - box[1]! + 2 * pad)), d = near(); if (w < 1 || h < 1) return;
  if (slate.width < w || slate.height < h) { slate.width = Math.max(slate.width, w); slate.height = Math.max(slate.height, h); } onto(slate.getContext('2d')!, (L) => { L.set('nn', D.data, D.n, true); L.draw('nn', { m: [t.a / d, 0, 0, t.d / d, (t.e - x) / d, (t.f - y) / d], color: rgb(INK), thick: pen(g.dpr), p: o.p, shift: o.shift }); }, 'copy');
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(slate, 0, 0, w, h, x, y, w, h); g.setTransform(t);
}
const boxOf = (P: Sheet, name: string) => P.box[P.g.indexOf(name)]!;
/** a part as far as it is drawn, u 0..1: the burin at work */
export function upto(g: Pen, P: Sheet | undefined, name: string, u: number, m?: M) {
  if (!P || u <= 0) return; if (u >= 1) { put(g, P, name, { m, cover: false }); return; } if (todo) return; const s = P.by[P.g.indexOf(name)]!, a = s[0]!.t0, b = s[s.length - 1]!.t1; let D = P.soft.get(name); if (!D) P.soft.set(name, (D = pieces(s)));
  const t = m && g.getTransform(); if (m) g.transform(...m); live(g, boxOf(P, name), D, { p: lerp(a, b, u) }); if (t) g.setTransform(t);
}
/** a part whose points give way: `give` says how much each of them, `by` how far */
export function bend(g: Pen, P: Sheet, name: string, give: (x: number, y: number) => number, by: [number, number]) {
  let D = P.soft.get(`~${name}`); if (!D) P.soft.set(`~${name}`, (D = pieces(P.by[P.g.indexOf(name)]!, give))); trace(g, P.c[name]!); g.fillStyle = GROUND; g.fill('evenodd'); live(g, boxOf(P, name), D, { shift: by, pad: 16 });
}
/** the matrix that puts the point `at` of a thing on x, y */
export const stand = (P: Sheet, name: string, x: number, y: number, k = 1): M => { const [a, b] = P.at[name]!; return [k, 0, 0, k, x - a * k, y - b * k]; };

/* ── people ───────────────────────────────────────────────────────────── */
export type Who = [head: string, body: string, tail: string | null, legs: string, bag?: string];
export type Rest = 'sit' | 'nod' | 'lie' | 'curl' | 'wake' | 'stand';
type Key = 'hx' | 'hy' | 'back' | 'head' | 'nx' | 'ny' | 'na' | 'fx' | 'fy' | 'fa' | 'px' | 'py' | 'qx' | 'qy' | 'cx' | 'flat' | 'shut';
export type Pose = Record<Key, number> & { spin?: number; /** small: no sign on a coin that lies */ plain?: boolean };
export interface Table { w: number; h: number; horizon: number; mid: number; line: number; size: { S: number; M: number }; back: Record<string, number[]>; front: Record<string, number[]>; state: Record<string, [number, string, number, Rest | 'go' | null][]> }
export interface Way { lines: Record<string, [string, string]>; who: Who[]; rest: Rest[]; ph: number[]; keys: Key[]; pose: Record<Rest, number[]>; bone: Record<string, number> & { shoulder: [number, number]; neck: [number, number] }; coin: { r: number; flat: number }; stride: number; wide: Table; tall: Table }
export let W: Way | undefined; let ways: Promise<Way> | undefined;
export const theWay = () => (ways ??= loadPlate(file('way')).then((d) => (W = d as unknown as Way), (e) => { ways = undefined; throw e; }));
/** the one with the honest payment to the dentist. Nobody else has curly hair and a striped pullover */
export const ME: Who = ['curl', 'stripe', null, 'mid'], CROOK = 8;

const rot = (x: number, y: number, a: number): [number, number] => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [x * c - y * s, x * s + y * c]; };
function two(sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, side: number): [number, number] { const dx = tx - sx, dy = ty - sy, L = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.3), a = Math.atan2(dx, -dy) / RAD, q = (c: number) => Math.acos(clamp(c, -1, 1)) / RAD; return [a + side * q((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)), a - side * q((l2 * l2 + L * L - l1 * l1) / (2 * l2 * L))]; }
const poses = new Map<Rest, Pose>();
export const pose = (n: Rest): Pose => { let p = poses.get(n); if (!p) poses.set(n, (p = Object.fromEntries(W!.keys.map((k, i) => [k, W!.pose[n][i]!])) as unknown as Pose)); return { ...p }; };
export const mix = (a: Pose, b: Pose, t: number): Pose => { const o = { ...a }; for (const k of W!.keys) o[k] = lerp(a[k], b[k], t); return o; };
/** rolls the coin. ph 0..1 = two steps = 104 cm of way */
export function push(ph: number): Pose {
  const w = W!, S = w.stride, foot = (p: number) => { p = ((p % 1) + 1) % 1; if (p < 0.5) { const u = p / 0.5, v = Math.max(0, u - 0.72) / 0.28; return [S * (0.5 - u) + 2, 7 + 6 * v, -26 * v] as const; } const u = (p - 0.5) / 0.5, s = ease(u); return [S * (s - 0.5) + 2, 7 + 6 * (1 - s) + 11 * Math.sin(Math.PI * u), -26 * (1 - s) + 16 * Math.sin(Math.PI * u) * s] as const; }, a = foot(ph), b = foot(ph + 0.5), q = Math.cos(4 * Math.PI * ph), h = -76, R = w.coin.r, x = R * Math.cos(142 * RAD), y = R + R * Math.sin(142 * RAD);
  return { hx: h, hy: 87 - 1.6 * q, back: -17 + 1.5 * q, head: 10, nx: h + a[0], ny: a[1], na: a[2], fx: h + b[0], fy: b[1], fa: b[2], px: x, py: y + 1, qx: x + 7, qy: y + 6, cx: 0, flat: 1, shut: 0 };
}
/** from rolling to resting, t 0..1: stops, lays the coin down, sits or lies on it. Backwards = gets up again */
export function settle(from: Pose, rest: Rest, t: number): Pose {
  if (t <= 0) return from; const st = pose('stand'), tip: Pose = { ...st, hx: -60, hy: 74, back: -44, head: 16, px: -30, py: 34, qx: -22, qy: 32, flat: W!.coin.flat, shut: 0 }, r = pose(rest);
  return t < 0.22 ? mix(from, st, ease(t / 0.22)) : t < 0.55 ? mix(st, tip, ease(part(0.22, 0.55, t))) : mix(tip, { ...r, shut: t > 0.9 ? r.shut : 0 }, ease(part(0.55, 1, t)));
}
type Limb = [name: string, x: number, y: number, a: number, q?: number];
/** all parts of somebody in one pose, from behind to the front */
function limbs(who: Who, p: Pose): Limb[] {
  const w = W!, B = w.bone, [hd, bd, tl, lg, bag] = who, H: [number, number] = [p.hx, p.hy], add = (o: [number, number], q: [number, number]): [number, number] => [o[0] + q[0], o[1] + q[1]], sh = add(H, rot(...B.shoulder, p.back)), nk = add(H, rot(...B.neck, p.back)), SQ = w.coin.flat;
  const leg = (x: number, y: number, a: number): [number, Limb[]] => { const [t, s] = two(H[0], H[1], x, y, B.thigh!, B.shin!, 1), kn = add(H, rot(0, -B.thigh!, t)), ft = add(kn, rot(0, -B.shin!, s)); return [t, [[`${lg}.foot`, ...ft, a], [`${lg}.thigh`, ...H, t], [`${lg}.shin`, ...kn, s]]]; }, arm = (x: number, y: number, o: [number, number]): Limb[] => { const S = add(sh, o), [u, f] = two(S[0], S[1], x, y, B.upper!, B.fore!, -1), el = add(S, rot(0, -B.upper!, u)); return [[`${bd}.upper`, ...S, u], [`${bd}.fore`, ...el, f]]; };
  const [tn, N] = leg(p.nx, p.ny, p.na), [tf, F] = leg(p.fx, p.fy, p.fa), an = arm(p.px, p.py, [0, 0]), af = arm(p.qx, p.qy, rot(5, -1, p.back)), up = p.flat > 0.9, low = p.hy < 60, lie = (1 - p.flat) / (1 - SQ), cy = w.coin.r * Math.max(0, (p.flat - SQ) / (1 - SQ)) + 9 * lie, cx = p.cx;
  const C: Limb[] = [...(p.flat < 0.97 ? [['edge', cx, cy, 0, lie] as Limb] : []), ...(up ? [['side', cx, cy, 0, p.flat] as Limb] : []), ['coin', cx, cy, 0, p.flat], ...(up ? [['tone', cx, cy, 0, p.flat] as Limb] : []), ...(up || !p.plain ? [['sign', cx, cy, p.spin ?? 0, p.flat] as Limb] : [])];
  const T: Limb[] = tl ? [[`${tl}.tail`, ...H, low ? Math.min(tn, tf) * 0.86 : p.back * 0.35 + ((tn + tf) / 2) * 0.55]] : [], a = p.back + p.head, face: Limb[] = [[`${hd}.head`, ...nk, a], [p.shut > 0.5 ? 'eye.shut' : 'eye.open', ...nk, a]], trunk: Limb[] = [...(bag ? [['bag.back', ...H, p.back] as Limb] : []), [`${bd}.torso`, ...H, p.back]], over = hd === 'long' || hd === 'scarf' || hd === 'tail', mid = over ? [...trunk, ...face] : [...face, ...trunk];
  return [...(up ? [] : C), ...af, ...F, ...(low ? [] : [...N, ...T]), ...mid, ...(low ? [...N, ...T] : []), ...(up ? C : []), ...an];
}
/** all parts of the people on ONE picture, a sheet of stamps: the chip copies from one place, and a hundred people stay cheap */
function stamps(P: Sheet, k: number, dpr: number, ground: string, thick: number, who: Who): Stamps | null {
  /* the large people are few: each has a sheet of their own, with their own parts only */
  const own = P.name === 'one', key = `${k.toFixed(3)}|${dpr}|${ground}|${thick}|${own ? who.join() : ''}`; let r = P.stamps.get(key); if (r) return r; if (todo) { todo.push(() => { stamps(P, k, dpr, ground, thick, who); }); return null; } if (P.stamps.size > 12) P.stamps.clear(); const q = k * dpr, WIDE = 1024, at: Stamps['at'] = {}; let x = 0, y = 0, row = 0;
  const mine = (n: string) => !own || COIN.has(n) || n.startsWith('eye') || who.some((w) => !!w && n.startsWith(`${w}.`));
  P.g.forEach((n, i) => { if (!mine(n)) return; const [a, b, c, d] = P.box[i]!, w = Math.ceil((c - a) * q) + 2, h = Math.ceil((d - b) * q) + 2; if (x + w > WIDE) { x = 0; y += row; row = 0; } at[n] = { sx: x + 1, sy: y + 1, sw: w - 2, sh: h - 2, x: a, y: b, q }; x += w; row = Math.max(row, h); });
  const c = document.createElement('canvas'); c.width = WIDE; c.height = y + row; const g = c.getContext('2d')!; g.fillStyle = ground; for (const n of P.g) { if (!P.c[n] || !at[n]) continue; const s = at[n]!; g.setTransform(q, 0, 0, q, s.sx - s.x * q, s.sy - s.y * q); trace(g, P.c[n]!); g.fill('evenodd'); }
  const D = pieces(own ? P.by.filter((_, i) => mine(P.g[i]!)).flat() : P.by.flat()), e = near(); onto(g, (L) => { L.set('nn', D.data, D.n, true); P.g.forEach((n, i) => { const z = D.part.get(i), s = at[n]; if (z && s) L.draw('nn', { m: [q / e, 0, 0, q / e, (s.sx - s.x * q) / e, (s.sy - s.y * q) / e], color: rgb(INK), thick, least: (0.42 * dpr) / e, from: z[0], to: z[1] }); }); }); P.stamps.set(key, r = { c, at }); return r;
}
const COIN = new Set(['side', 'coin', 'tone', 'sign', 'edge']);
export interface Dress { ground?: string; /** the coin of a crook */ red?: boolean }
/** draws somebody. x, y = where the coin touches the line, h = height when standing, flip -1 = looks to the left, in between = turns round. The coin is never mirrored */
export function doll(g: Pen, P: Sheet | undefined, who: Who, p: Pose, x: number, y: number, h: number, flip = 1, { ground = GROUND, red }: Dress = {}) {
  if (!P || !W) return; g.imageSmoothingQuality = 'low'; const k = h / 172, kk = k / P.k, D = g.dpr, S = stamps(P, Math.ceil(kk * 4) / 4, D < 1.5 ? 2 : Math.ceil(D * 2) / 2, ground, D < 1.5 ? 1.45 : 1.12, who), m = g.getTransform(); if (!S) return;
  for (const [name, px, py, a, q = 1] of limbs(who, p)) {
    const b = S.at[name]; if (!b) continue; const at = P.at[name]!, f = COIN.has(name) ? 1 : flip, t = -a * RAD, c = Math.cos(t) * kk, s = Math.sin(t) * kk; g.transform(f * c, q * s, -f * s, q * c, x + flip * px * k, y - py * k); g.drawImage(S.c, b.sx, b.sy, b.sw, b.sh, b.x - at[0], b.y - at[1], b.sw / b.q, b.sh / b.q);
    if (red && name === 'coin') { g.globalCompositeOperation = 'multiply'; g.fillStyle = RED; g.beginPath(); g.arc(0, 0, W.coin.r * P.k * 0.79, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; } g.setTransform(m);
  }
}
const resting = new Map<string, { c: HTMLCanvasElement; w: number; e: number; H: number }>();
/** somebody who rests: the whole person as one picture, until they move again */
export function rest(g: Pen | null, P: Sheet | undefined, who: Who, name: Rest, x: number, y: number, h: number, flip = 1, o: Dress & { plain?: boolean; /** density, when it is made ahead */ at?: number } = {}) {
  if (!P || !W) return; const D = o.at ?? g!.dpr, H = Math.round(h * 2) / 2, key = `${P.name}|${who.join()}|${name}|${H}|${flip}|${D.toFixed(3)}|${o.ground ?? ''}|${o.red ?? ''}`; let b = resting.get(key);
  if (!b) { if (todo) { todo.push(() => rest(null, P, who, name, 0, 0, h, flip, { ...o, at: D })); if (g) doll(g, P, who, pose(name), x, y, h, flip, o); return; } if (resting.size > 500) resting.clear(); const w = Math.ceil(H * 1.3 * D), e = Math.ceil(H * 0.85 * D), c = document.createElement('canvas'); c.width = w; c.height = e; const q = c.getContext('2d') as Pen; q.dpr = D; q.imageSmoothingQuality = 'high'; q.setTransform(D, 0, 0, D, 0, 0); doll(q, P, who, { ...pose(name), plain: o.plain }, w / D / 2, e / D - H * 0.14, H, flip, o); resting.set(key, b = { c, w: w / D, e: e / D, H }); }
  g?.drawImage(b.c, Math.round((x - b.w / 2) * D) / D, Math.round((y - b.e + b.H * 0.14) * D) / D, b.w, b.e);
}
/** so many turns has a coin made after this way, in degrees */
export const rolled = (way: number, h: number) => way / (0.29 * h) / RAD;
/** and so many steps has the person made */
export const steps = (way: number, h: number) => way / ((1.04 * h) / 1.72);

/* ── the golden line: points at even distance, s = way along it ───────── */
const lens = new WeakMap<Float32Array, Float32Array>(), shapes = new Map<string, Float32Array>();
export const shape = (side: 'wide' | 'tall', name: string) => { const id = `${side}.${name}`; let q = shapes.get(id); if (!q) { const D = W![side]; shapes.set(id, (q = open(D.back[name] ?? D.front[name]!))); } return q; };
const long = (q: Float32Array) => { let o = lens.get(q); if (!o) { o = new Float32Array(q.length / 2); for (let i = 1; i < o.length; i++) o[i] = o[i - 1]! + Math.hypot(q[i * 2]! - q[i * 2 - 2]!, q[i * 2 + 1]! - q[i * 2 - 1]!); lens.set(q, o); } return o; };
/** how long it is */
export const way = (q: Float32Array) => long(q)[q.length / 2 - 1]!;
/** the place after the way s, and to which side the line runs there. Beyond its end it goes straight on, `dir` says to which side */
export function spot(q: Float32Array, s: number, dir: 1 | -1): [number, number, number] {
  const L = long(q); let a = 0, b = L.length - 1; if (s <= 0) return [q[0]! - dir * -s, q[1]!, dir]; if (s >= L[b]!) return [q[b * 2]! + dir * (s - L[b]!), q[b * 2 + 1]!, dir];
  while (b - a > 1) { const m = (a + b) >> 1; if (L[m]! <= s) a = m; else b = m; } const u = (s - L[a]!) / (L[b]! - L[a]! || 1); return [lerp(q[a * 2]!, q[b * 2]!, u), lerp(q[a * 2 + 1]!, q[b * 2 + 1]!, u), q[b * 2]! - q[a * 2]!];
}
export const blend = (a: Float32Array, b: Float32Array, t: number) => { if (t >= 1) return b; if (t <= 0) return a; const o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = lerp(a[i]!, b[i]!, t); return o; };
/** draws it smooth, through the middles */
export function gold(g: Pen, q: ArrayLike<number>, w: number) {
  const n = q.length / 2; g.beginPath(); g.moveTo(q[0]!, q[1]!); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(q[i * 2]!, q[i * 2 + 1]!, (q[i * 2]! + q[i * 2 + 2]!) / 2, (q[i * 2 + 1]! + q[i * 2 + 3]!) / 2); g.lineTo(q[n * 2 - 2]!, q[n * 2 - 1]!); stroke(g, w);
}
/** the same for a line that is written as an svg path */
export const goldPath = (g: Pen, d: string, w: number) => { g.strokeStyle = GOLD; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
const stroke = (g: Pen, w: number) => { g.strokeStyle = GOLD; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
export const still = () => calmMotion();
