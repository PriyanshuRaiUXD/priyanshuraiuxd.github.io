import { calm } from '../../ui/kit';
import { at, GOLD, GROUND, INK, load, move, mul, T, turn, type Glass, type M } from './glass';
import type { How, Pose } from './stage';
import type { Door } from './story';

/* WHAT STANDS ON THE GLASS. A thing of the story has a name and seven numbers in every moment: where it stands (x, y),
   how large (k), how far turned (r), how strong (a), how much of it is drawn (p) and how thick its pens are (w). A
   moment is a list of such things (`Scene`); what is not in the list is not drawn. From one moment to the next a thing
   moves, grows or turns if it is in both, draws itself if it is new, and takes itself back if it is gone. Besides the
   things there are plain numbers: where the camera is, how far the thread has run. */
export type P2 = readonly [number, number];
export type Place = readonly [x: number, y: number, k?: number, r?: number, o?: { a?: number; p?: number; w?: number }];
export type Scene = { [k: string]: Place | number };
const KEYS = ['x', 'y', 'k', 'r', 'a', 'p', 'w'] as const;
/** the moments of a part as complete lists of numbers. A thing that is not drawn in a moment waits where it was last (or where it will be first) */
export function poses(list: readonly Scene[], names: readonly string[], base: Pose): Pose[] {
  const out = list.map((sc) => { const p: Pose = { ...base }; for (const k in sc) if (typeof sc[k] === 'number') p[k] = sc[k] as number; return p; });
  for (const n of names) list.forEach((sc, i) => { let pl = sc[n] as Place | undefined; const here = !!pl; for (let j = i - 1; j >= 0 && !pl; j--) pl = list[j]![n] as Place | undefined; for (let j = i + 1; j < list.length && !pl; j++) pl = list[j]![n] as Place | undefined; put(out[i]!, n, pl ?? [0, 0], here); });
  return out;
}
export function put(p: Pose, n: string, pl: Place, here = true) { const o = pl[4]; p[`${n}.x`] = pl[0]; p[`${n}.y`] = pl[1]; p[`${n}.k`] = pl[2] ?? 1; p[`${n}.r`] = pl[3] ?? 0; p[`${n}.a`] = o?.a ?? 1; p[`${n}.p`] = here ? o?.p ?? 1 : 0; p[`${n}.w`] = o?.w ?? 1; }
/** the way into a moment. A name of a thing stands for all its numbers; a thing that was not drawn before stands at its place at once and only draws itself */
export function hows(from: Pose, spec: How, names: ReadonlySet<string>, came?: Pose | null): How {
  const out: How = {}; for (const n of names) if (!(from[`${n}.p`]! > 0) && !(came && `${n}.x` in came)) for (const k of 'xykraw') out[`${n}.${k}`] = [0, 1];
  for (const k in spec) { if (!names.has(k)) continue; const fresh = `${k}.x` in out; for (const q of fresh ? ['p'] : KEYS) out[`${k}.${q}`] = spec[k]!; }
  for (const k in spec) if (!names.has(k)) out[k] = spec[k]!;
  return out;
}
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), PP = (p: number) => (p >= 1 ? 2 : p);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** the place of a thing as a matrix */
export const mat = (s: Pose, n: string): M => { const k = s[`${n}.k`]!, r = s[`${n}.r`]!, m = move(s[`${n}.x`]!, s[`${n}.y`]!, k); return r ? mul(m, turn(r)) : m; };
/** draw the thing n (the drawing `id`) if it is in the picture */
export function draw(g: Glass, s: Pose, V: M, n: string, id = n, pen = 1) { const p = s[`${n}.p`]!; if (p > 0) g.put(T(id), mul(V, mat(s, n)), PP(p), s[`${n}.a`], pen * s[`${n}.w`]!); }

/* ── the golden thread: a soft line through points, laid in pieces so that where it crosses itself the later part lies on top ── */
export function thread(g: Glass, pts: readonly P2[], m: M, w = 4.6, part = 1, soft = 0.5, pen = 1) {
  const n = pts.length; if (n < 2 || part <= 0.001) return; const xy: number[] = [pts[0]![0], pts[0]![1]], ends: number[] = [], cum: number[] = [0]; let len = 0;
  for (let i = 0; i < n - 1; i++) { const p0 = pts[Math.max(0, i - 1)]!, p1 = pts[i]!, p2 = pts[i + 1]!, p3 = pts[Math.min(n - 1, i + 2)]!, ax = p1[0] + ((p2[0] - p0[0]) * soft) / 3, ay = p1[1] + ((p2[1] - p0[1]) * soft) / 3, bx = p2[0] - ((p3[0] - p1[0]) * soft) / 3, by = p2[1] - ((p3[1] - p1[1]) * soft) / 3, k = Math.max(2, Math.min(14, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6)));
    for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t, x = u * u * u * p1[0] + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * p2[0], y = u * u * u * p1[1] + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * p2[1]; len += Math.hypot(x - xy[xy.length - 2]!, y - xy[xy.length - 1]!); xy.push(x, y); cum.push(len); } ends.push(xy.length); }
  let last = xy.length; if (part < 1) { const to = len * part; let j = 1; while (j < cum.length - 1 && cum[j]! < to) j++; const u = (to - cum[j - 1]!) / Math.max(1e-6, cum[j]! - cum[j - 1]!); xy[j * 2] = mix(xy[j * 2 - 2]!, xy[j * 2]!, u); xy[j * 2 + 1] = mix(xy[j * 2 - 1]!, xy[j * 2 + 1]!, u); last = j * 2 + 2; }
  const W = w * pen; let a = 0; for (let c = 3; a < last - 2; c += 3) { const b = Math.min(last, ends[Math.min(ends.length, c) - 1]!), cut = xy.slice(a, b); if (cut.length >= 4) { g.line(a ? cut.slice(2) : cut, W + 3.6 * pen, m, GROUND); g.line(cut, W + 1.3 * pen, m, INK, 1, true); g.line(xy.slice(Math.max(0, a - 8), b), W, m, GOLD); } if (b >= last) break; a = b - 2; }
}
/** a knot: the thread runs round and through itself (draw/studigo/story/art.mjs, knotWay) */
export const knotWay = (x: number, y: number, r: number): P2[] => Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * 6.2832; return [x + r * (0.62 * Math.sin(2 * t + 0.4) + 0.42 * Math.sin(5 * t)), y + r * 0.62 * (0.6 * Math.cos(3 * t + 0.2) + 0.45 * Math.sin(7 * t + 1))] as const; });
export const between = (a: readonly P2[], b: readonly P2[], t: number): P2[] => a.map((p, i) => [mix(p[0], b[i]![0], t), mix(p[1], b[i]![1], t)] as const);

/* ── the measures of the pictures, wide (1440 x 810) and phone (390 x 844), as they stand in draw/studigo/story/scenes.mjs ── */
export interface Lay { wide: boolean; W: number; H: number; pre: string; /* the square */ fy: number; k: number; xs: readonly number[]; /* a counter */ c: { x: number; y: number; w: number; h: number; sw: number; hx: number; hy: number; hk: number; mx: number; my: number; mk: number; px: number; py: number; pk: number; pw: number }; tw: number; /* the knot */ m: P2; r: number; hk: number; hx: number; hy: number }
export const LW: Lay = { wide: true, W: 1440, H: 810, pre: 'w', fy: 646, k: 0.87, xs: [330, 720, 1110], c: { x: 600, y: 642, w: 540, h: 322, sw: 124, hx: 172, hy: -56, hk: 0.8, mx: 70, my: 648, mk: 0.7, px: 1010, py: 606, pk: 0.86, pw: 110 }, tw: 4.6, m: [720, 724], r: 92, hk: 0.5, hx: 2, hy: 646 };
export const LP: Lay = { wide: false, W: 390, H: 844, pre: 'p', fy: 404, k: 0.375, xs: [66, 195, 324], c: { x: 46, y: 700, w: 298, h: 232, sw: 84, hx: 98, hy: -44, hk: 0.56, mx: 12, my: 392, mk: 0.46, px: 300, py: 680, pk: 0.62, pw: 80 }, tw: 4, m: [195, 548], r: 62, hk: 0.27, hx: 4, hy: 512 };
export const lay = (ph: boolean) => (ph ? LP : LW);
/** the three doors by name, how high the step before each of them is, and the opening in each front (in its own units: x, y, w, h) */
export const FRONT = ['hall', 'office', 'bank'] as const, STEP = [50, 0, 24], HOLE: readonly (readonly [number, number, number, number])[] = [[122, -196, 96, 146], [124, -178, 92, 178], [142, -182, 56, 158]];
/** a front whose middle stands at x on the ground y */
export const front = (x: number, y: number, k: number, o?: Place[4]): Place => [x - 170 * k, y, k, 0, o];
/** where one stands before door d of the square */
export const doorAt = (L: Lay, d: number): P2 => [L.xs[d]!, L.fy - STEP[d]! * L.k];
/** small things get stronger pens, as in the stills (their class sm) */
export const sm = (k: number) => (k >= 0.86 ? 1 : k <= 0.72 ? 1.6 : 1.6 - ((k - 0.72) / 0.14) * 0.6);

/* ── the square with its three doors ── */
/** the order in which the three doors answer. The page sets it when a door is pressed */
export const world = { order: [2, 1, 0] as Door[], /** the door under the finger, -1 = none */ hot: -1, /** how far each door stands open by itself: once, to show that doors can be pressed */ crack: [0, 0, 0] };
/** the camera that goes through a door: cam 0 = on the square, 1 = inside. G = where the square stands, C = where the room behind the door stands, hole = the opening of the door on the glass */
export function through(g: Glass, s: Pose, V: M, L: Lay): { G: M; C: M; hole: [number, number, number, number]; z: number } {
  const e = clamp(s.cam!), d = Math.round(s.di!), k = s[`${FRONT[d]}.k`]!, h = HOLE[d]!, hx = s[`${FRONT[d]}.x`]! + h[0] * k, hy = s[`${FRONT[d]}.y`]! + h[1] * k, hw = h[2] * k, hh = h[3] * k, D: P2 = [hx + hw / 2, hy + hh / 2], F: P2 = s.rm! > 0.5 ? (L.wide ? [370, 490] : [195, 345]) : [L.c.x + L.c.w / 2, L.c.y - L.c.h / 2];
  /* so near that the opening is larger than the window, wherever the picture stands in it */
  const x0 = -V[4] / V[0], x1 = (g.W - V[4]) / V[0], y0 = -V[5] / V[3], y1 = (g.H - V[5]) / V[3], sm3 = (u: number) => u * u * (3 - 2 * u), e1 = sm3(clamp(e / 0.62)), e2 = sm3(clamp((e - 0.5) / 0.5)), S = (1.02 * (y1 - y0)) / hh, z = S ** e1 * (1 + 0.3 * e2), cx = mix(D[0], F[0], sm3(e)), cy = mix(D[1], F[1], sm3(e)), c = mix(L.wide ? 0.3 : 0.24, 1, sm3(e));
  /* the doorway: as wide and high as the door, and at the end as the window */
  const wx = mix((hw / 2) * z, Math.max(cx - x0, x1 - cx) * 1.04, e2), wy = mix((hh / 2) * z, Math.max(cy - y0, y1 - cy) * 1.04, e2);
  return { G: [z, 0, 0, z, cx - D[0] * z, cy - D[1] * z], C: [c, 0, 0, c, cx - F[0] * c, cy - F[1] * c], hole: [cx - wx, cy - wy, 2 * wx, 2 * wy], z };
}
/** the thread on the square after three answers: to every door and back, on the left on to the landlord's house, and a knot in the middle. tight 0 = it still lies loose */
export function tangle(L: Lay, s: Pose, tight = 1, m: P2 = L.m, r0 = L.r, short = 0, kh = 1): P2[] {
  const w = L.wide, r = r0 * (1 + 1.25 * (1 - tight)), [h, o, b] = [0, 1, 2].map((i) => [s[`${FRONT[i]}.x`]! + 170 * s[`${FRONT[i]}.k`]!, s[`${FRONT[i]}.y`]! - STEP[i]! * s[`${FRONT[i]}.k`]!] as const) as [P2, P2, P2], q = r0 / L.r, hd: P2 = [mix(h[0] - 30 * q, s['house.x']! + 66 * s['house.k']!, kh), mix(h[1] + 30 * q, s['house.y']! - 3, kh)], sl = 26 * (1 - tight) * q, far: P2 = w ? [1180, 800] : [262, 716];
  return [[mix(far[0], m[0] + r * 1.6, short), mix(far[1], m[1] + r * 0.9, short)], [m[0] + r * 0.9, m[1] + 40 * q], ...knotWay(m[0], m[1], r), [m[0] - r, m[1] - 30 * q], [h[0] + 20 * q, h[1] + (w ? 60 : 40) * q + sl], h, ...(w ? [[h[0] - 70 * q, h[1] + 56 * q + sl], [hd[0] + 70 * q, hd[1] + 22 * q], hd, [hd[0] + 96 * q, hd[1] + 40 * q + sl]] as P2[] : [[h[0] + 26 * q, h[1] + 72 * q + sl], [hd[0] + 62 * q, hd[1] + 12 * q], hd, [hd[0] + 70 * q, hd[1] + 36 * q + sl]] as P2[]), [h[0] + (w ? 60 : 30) * q, h[1] + (w ? 46 : 44) * q + sl], [m[0] - 40 * q, m[1] - 70 * q], [o[0] - 30 * q, o[1] + 40 * q + sl], o, [o[0] + (w ? 50 : 26) * q, o[1] + 36 * q + sl], [m[0] + 60 * q, m[1] - 60 * q], [b[0] - (w ? 60 : 30) * q, b[1] + 50 * q + sl], b];
}
export function square(g: Glass, s: Pose, V: M, L: Lay, G: M = [1, 0, 0, 1, 0, 0], z = 1) {
  const Q = mul(V, G), pen = z ** -0.82, a = s.sq ?? 1; if (a <= 0.01) return;
  if (s.pv! > 0) g.put(T(`paving-${L.pre}`), Q, PP(s.pv!), a, pen); draw(g, s, Q, 'tree', 'tree', pen); draw(g, s, Q, 'lamp1', 'lamp', pen); draw(g, s, Q, 'lamp2', 'lamp', pen); draw(g, s, Q, 'house', 'house', pen * sm(s['house.k']!));
  FRONT.forEach((n, d) => { const k = s[`${n}.k`]!, w = pen * sm(k), open = Math.max(d === Math.round(s.di!) ? s.aj! : 0, s.cam! < 0.01 ? Math.max(d === world.hot ? 0.34 : 0, world.crack[d]!) : 0); draw(g, s, Q, n, n, w); if (open <= 0.01 || !(s[`${n}.p`]! >= 1)) return;
    /* the door opens from its middle: the open front, seen only through a slit that grows */
    const m = mul(Q, mat(s, n)), h = HOLE[d]!, top = d === 0 ? h[1] - 50 : h[1], [x0, y0] = at(m, h[0] + (h[2] / 2) * (1 - open), top), [x1, y1] = at(m, h[0] + (h[2] / 2) * (1 + open), h[1] + h[3]); g.clip(x0, y0, x1 - x0, y1 - y0); g.put(T(`${n}-open`), m, 2, 1, w); g.open(); });
  if (s.bg! > 0.01) g.put(T(`${L.pre}-ground-b`), Q, PP(s.bg!), 1, pen); draw(g, s, Q, 'ghost', 'office', pen * 1.6);
  if (s.rg! > 0.01) { const r = ROW(L); g.line([r.xs[0]! - 170 * r.k - 20, r.y, mix(r.xs[0]! - 170 * r.k - 20, r.xs[3]! + 170 * r.k + 20, s.rg!), r.y], 1.2, Q, INK, 1, false); }
  if (s.gt! > 0.01) g.line([0, L.wide ? 690 : 800, L.W * s.gt!, L.wide ? 690 : 800], 1.8, Q, INK, 1, false);
  /* the thread the ball has laid: from its loose end to where the ball is now */
  if (s.tr! > 0.01) { const r = 22 * (L.wide ? 1 : 17 / 22), [bx, by] = L.wide ? [720, 742] : [196, 520], to = L.wide ? [1040, 806] : [310, 590], x = s['ball.x']!, y = s['ball.y']!, q = s['ball.k']! * r, far = Math.hypot(x - bx, y - by) > 3;
    thread(g, [[to[0]!, to[1]!], [bx + (to[0]! - bx) * 0.7, to[1]! - r * 0.6], [bx + (to[0]! - bx) * 0.3, by + r * 1.5], [bx - r * 0.5, by + r * 0.6], ...(far ? [[mix(bx, x, 0.5), mix(by, y, 0.5) + r * 0.7], [x - q * 0.3, y + q * 0.7]] as P2[] : [])], Q, 4, s.tr, 0.5, pen); }
  if (s.tg! > 0.01) thread(g, tangle(L, s, s.tk!, [s.kx!, s.ky!], s.kr!, s.ks!, s.kh!), Q, (L.wide ? 4.6 : 3.8) * s.tws!, s.tg, 0.5, pen);
  draw(g, s, Q, 'ball', 'ball', pen);
}

/* ── behind a door: the counter. What stands behind its glass hangs on a belt: one answer after the other comes up from below ── */
export function room(g: Glass, s: Pose, V: M, L: Lay, C: M) {
  const c = L.c, N = mul(V, C), pre = `c${L.pre}-`, sh = c.sw * 1.38, sx = c.x + c.hx - c.sw * 0.1, sy = c.y + c.hy + c.sw * 0.09 - sh, tm = s.tm!;
  /* the small door beside it: the house where one gets the paper */
  const md = (fw: number, step: number): P2 => [c.mx + (fw / 2) * c.mk, c.my - step * c.mk], dh = md(340, 50), dl = md(220, 12);
  for (const [n, id, p] of [['hall', 'hall', s.mh!], ['house', 'house', s.mo!]] as const) if (p > 0) { g.put(T(`${L.pre}-mg-${n}`), mul(N, move(c.mx, c.my)), PP(p)); g.put(T(id), mul(N, move(c.mx, c.my, c.mk)), PP(p), 1, 1.6); }
  g.put(T(`${pre}base`), mul(N, move(c.x, c.y)));
  const [ox, oy] = at(N, c.x, c.y - c.h), [ex, ey] = at(N, c.x + c.w, c.y); g.clip(ox, oy, ex - ox, ey - oy);
  world.order.forEach((d, j) => { const off = (j + 1 - s.belt!) * (c.h + 4); if (Math.abs(off) >= c.h + 4) return; const B = mul(N, move(c.x, c.y + off)); g.put(T(`${pre}back-${FRONT[d]}`), B); if (d === 0) g.put(T(`${L.pre}-got`), mul(B, move(c.w * 0.76, -c.h * 0.9))); });
  /* somebody holds up the paper that is missing: only its outline. cl = how far below the edge it still is */
  const up = s.cl! * (sh + 60), S = mul(N, move(sx, sy + up)); g.put(T(`${L.pre}-dsheet`), S); if (s.dm! > 0) g.put(T(`${L.pre}-dmark`), S, PP(s.dm!)); if (s.dh! > 0) g.put(T(`${L.pre}-dhouse`), S, PP(s.dh!));
  g.put(T('hand-key'), mul(N, [-c.hk, 0, 0, c.hk, c.x + c.hx, c.y + c.hy + up]));
  world.order.forEach((d, j) => { const off = (j + 1 - s.belt!) * (c.h + 4); if (Math.abs(off) < c.h + 4) g.put(T(d === 2 ? `${pre}glass-bank` : `${pre}glass`), mul(N, move(c.x, c.y + off))); }); g.open();
  g.put(T(`${pre}front`), mul(N, move(c.x, c.y)));
  world.order.forEach((d, j) => { const p = s[`sg${j + 1}`]!; if (p > 0) g.put(T(`${pre}sign-${FRONT[d]}`), mul(N, move(c.x, c.y)), PP(p)); });
  /* the thread runs out of the outline to the door where one gets this paper */
  if (s.ti! > 0.01) { const fa: P2 = [sx + c.sw * 0.68, sy + sh * 0.74], fb: P2 = [sx + c.sw * 0.5, sy + sh * 0.44], way = (f: P2, d: P2): P2[] => (L.wide ? [f, [f[0] - 70, f[1] - 84], [c.x - 60, c.y - c.h * 0.62], [d[0] + 150, d[1] - 40], [d[0] + 40, d[1] + 26], d] : [f, [f[0] + 62, f[1] - 110], [f[0] + 72, c.y - c.h - 40], [f[0] + 22, c.y - c.h - 80], [d[0] + 62, d[1] + 38], d]);
    thread(g, tm <= 0 ? way(fa, dh) : tm >= 1 ? way(fb, dl) : between(way(fa, dh), way(fb, dl), tm), N, L.tw, s.ti); }
}
/** the row of doors in which the office changes its place (scenes.mjs, b-order) */
export const ROW = (L: Lay) => (L.wide ? { k: 0.42, xs: [330, 590, 850, 1110], y: 792, a: 26, p: 92, h: [20, 26, 4] } : { k: 0.245, xs: [51, 147, 243, 339], y: 770, a: 14, p: 62, h: [13, 16, 2] });
/** n points at even distances along the soft line through pts: two such lines can become one another point by point */
export function even(pts: readonly P2[], n = 160, soft = 0.5): P2[] {
  const xy: P2[] = [pts[0]!], cum = [0]; let len = 0;
  for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)]!, p1 = pts[i]!, p2 = pts[i + 1]!, p3 = pts[Math.min(pts.length - 1, i + 2)]!, ax = p1[0] + ((p2[0] - p0[0]) * soft) / 3, ay = p1[1] + ((p2[1] - p0[1]) * soft) / 3, bx = p2[0] - ((p3[0] - p1[0]) * soft) / 3, by = p2[1] - ((p3[1] - p1[1]) * soft) / 3, k = Math.max(3, Math.min(24, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 4)));
    for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t, x = u * u * u * p1[0] + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * p2[0], y = u * u * u * p1[1] + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * p2[1], q = xy[xy.length - 1]!; len += Math.hypot(x - q[0], y - q[1]); xy.push([x, y]); cum.push(len); } }
  const out: P2[] = []; for (let i = 0, j = 1; i < n; i++) { const to = (len * i) / (n - 1); while (j < cum.length - 1 && cum[j]! < to) j++; const u = (to - cum[j - 1]!) / Math.max(1e-6, cum[j]! - cum[j - 1]!); out.push([mix(xy[j - 1]![0], xy[j]![0], u), mix(xy[j - 1]![1], xy[j]![1], u)]); }
  return out;
}
/** the thread of the later parts: in moment k it lies as ways[k], on the way there it becomes that line point by point. hd = the point of an arrow at its end */
function strand(g: Glass, s: Pose, V: M, L: Lay, ways: readonly (readonly P2[])[]) {
  const w = s.way!, i = Math.max(0, Math.min(ways.length - 1, Math.floor(w))), f = w - i, a = ways[i]!, b = ways[Math.min(ways.length - 1, i + 1)]!, pts = f < 0.001 || a === b ? a : between(a, b, f * f * (3 - 2 * f)); if (!pts.length) return;
  thread(g, pts, V, s.wth!, s.wp, 0.5);
  if (s.hd! > 0.5) { const e = pts[pts.length - 1]!, q = pts[pts.length - 6]!, dl = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / dl, dy = (e[1] - q[1]) / dl, r = L.wide ? 12 : 8, hl = r * 2.3, hw = r * 1.05, tx = e[0] + dx * hl * 0.8 + dx * 3, ty = e[1] + dy * hl * 0.8 + dy * 3, tri = [tx, ty, tx - dx * hl - dy * hw, ty - dy * hl + dx * hw, tx - dx * hl + dy * hw, ty - dy * hl - dx * hw]; g.fill(tri, V, 2); g.line([...tri, tx, ty], 1.3, V, INK, 1, true); }
}
/** a counter in its parts (plate c): the frame, what stands behind the glass, what is held up or let down inside, the front and the sign */
function desk(g: Glass, N: M, pre: string, place: string, w: number, h: number, inner: () => void) { g.put(T(`${pre}base`), N); const [ox, oy] = at(N, 0, -h), [ex, ey] = at(N, w, 0); g.clip(ox, oy, ex - ox, ey - oy); g.put(T(`${pre}back-${place}`), N); inner(); g.open(); g.put(T(`${pre}front`), N); g.put(T(`${pre}sign-${place}`), N); }
/** behind the first door once more: somebody holds out a paper with a stamp. rx = how far the room has gone to the side, cl2 = how far below the edge the paper still is */
function roomB(g: Glass, s: Pose, V: M, L: Lay, C: M) {
  const c = L.wide ? { x: 150, y: 640, w: 440, h: 300, u: 0.9, sw: 124 } : { x: 46, y: 440, w: 298, h: 190, u: 0.62, sw: 84 }, pre = L.wide ? 'bw-' : 'bp-', N = mul(mul(V, C), move(c.x + s.rx!, c.y)), sh = c.sw * 1.38, hx = c.w * 0.34, hy = -c.h * 0.2, up = s.cl2! * (sh + 90);
  desk(g, N, pre, 'hall', c.w, c.h, () => { g.put(T('sheet'), mul(N, move(hx - c.sw * 0.1, hy + c.sw * 0.09 - sh + up, c.sw / 150)), 2, 1, 150 / c.sw); g.put(T('hand-key'), mul(N, [-0.74 * c.u, 0, 0, 0.74 * c.u, hx, hy + up])); g.put(T(`${pre}glass`), N); });
}
/** the counter of the bank, and its blind (bl = how far it is down) */
function bank(g: Glass, s: Pose, V: M, L: Lay) {
  if (!(s['sb.p']! > 0)) return; const w = L.wide ? 380 : 270, h = L.wide ? 270 : 200, pre = L.wide ? 'sw-' : 'sp-', N = mul(V, move(s['sb.x']!, s['sb.y']!));
  desk(g, N, pre, 'bank', w, h, () => { g.put(T(`${pre}glass-bank`), N); if (s.bl! > 0.001) g.put(T(`${pre}blind`), mul(N, move(0, -(1 - s.bl!) * (h * 0.93 + 3)))); });
}
/* ── three doors one behind the other (enfilade of art.mjs, drawn here wall by wall so that each door can open and the whole can be walked through).
   A wall j stands at w<j> (1 = at the window, small = far away), its door is open by d<j>. Everything runs to vx, vy. ── */
function hallway(g: Glass, s: Pose, V: M, L: Lay) {
  if (!(s.hv! > 0.5)) return; const vx = s.vx!, vy = s.vy!, hw = s.hw!, up = s.up!, base = s.hb!, yf = (q: number) => vy + (base - vy) * q, xa = -V[4] / V[0] - 2, xb = (g.W - V[4]) / V[0] + 2, ya = -V[5] / V[3] - 2, yb = (g.H - V[5]) / V[3] + 2;
  const clip = (x: number, y: number, w: number, h: number) => { const [px, py] = at(V, x, y); g.clip(px, py, w * V[0], h * V[3]); }, rad: number[] = [];
  for (let i = -16; i <= 16; i++) rad.push(vx + i * 9, vy + 6, vx + i * L.W * 0.19, Math.max(yb, L.H + 40)); for (const q of [0.24, 0.29, 0.35, 0.43, 0.53, 0.66, 0.82, 1.02]) rad.push(xa, yf(q), xb, yf(q));
  const floor = (y: number) => { clip(xa, y, xb - xa, yb - y + 4); g.segs(rad, 0.55, V, INK, 0.55); g.open(); };
  const leaves = (x0: number, x1: number, top: number, y: number, q: number, d: number) => { const th = (Math.min(1, Math.max(0, d)) * Math.PI) / 2, pf = 1 - 0.24 * Math.sin(th);
    for (const xe of [x0, x1]) { const xf = vx + (xe + (vx - xe) * Math.cos(th) - vx) * pf, tf = vy + (top - vy) * pf, bf = vy + (y - vy) * pf, quad = [xe, top, xe, y, xf, bf, xf, tf], n = Math.max(2, Math.round(Math.abs(xf - xe) / (2.4 * Math.max(0.6, q)))), seg: number[] = [];
      for (let i = 1; i < n; i++) { const u = i / n; seg.push(mix(xe, xf, u), mix(top, tf, u), mix(xe, xf, u), mix(y, bf, u)); } g.fill(quad, V); g.segs(seg, 0.55, V); g.line([...quad, xe, top], 1.2, V, INK, 1, false); g.line([mix(xe, xf, 0.5), mix(top, tf, 0.5) + 10 * q, mix(xe, xf, 0.5), mix(y, bf, 0.5) - 10 * q], 0.8, V, INK, 1, false); } };
  if (s.hs! < 0.999) clip(vx - (vx - xa) * s.hs!, ya, (xb - xa) * s.hs!, yb - ya);
  const layer = (j: number) => {
    const q = s[`w${j}`]!, d = s[`d${j}`]!, y = yf(q), x0 = vx - hw * q, x1 = vx + hw * q, top = vy - up * q, t = 16 * q, past = x0 < xa && x1 > xb && top < ya && y > yb, door = j < 3 || d > 0.001;
    if (!past) { g.fill([xa, ya, xb, ya, xb, y, xa, y], V); /* the further away a wall is, the closer its lines: the nearest one has none */ const dark = Math.min(1, (0.8 - q) / 0.15), gap = 1.2 + 5.7 * q; if (dark > 0.01) { const seg: number[] = []; for (let yy = gap / 2; yy < y; yy += gap) if (yy > ya) seg.push(xa, yy, xb, yy); g.segs(seg, 0.55, V, INK, dark); } g.line([xa, y, xb, y], 1.2, V, INK, 1, false); floor(y);
      if (j < 3 && s[`ws${j}`]! > 0) g.put(T(`${L.pre}-sign${j}`), mul(V, move(vx, vy, q)), PP(s[`ws${j}`]!), 1, 1 / q);
      if (door) { const seg: number[] = []; for (let xx = x1 + 0.9; xx < x1 + t; xx += 1.8) seg.push(xx, top, xx, y); g.fill([x0 - t, top - t, x1 + t, top - t, x1 + t, y, x0 - t, y], V); g.line([x0 - t, y, x0 - t, top - t, x1 + t, top - t, x1 + t, y], 1.8, V, INK, 1, false); g.line([x0 - t / 2, y, x0 - t / 2, top - t / 2, x1 + t / 2, top - t / 2, x1 + t / 2, y], 0.8, V, INK, 1, false); g.segs(seg, 0.55, V); } }
    if (!door) return; clip(x0, top, x1 - x0, y - top);
    if (j < 3) layer(j + 1); else { const ys = yf(0.2); g.fill([xa, ya, xb, ya, xb, ys, xa, ys], V); g.fill([xa, ya, xb, ya, xb, ys, xa, ys], V, 3, s.std!); g.line([xa, ys - 8, xb, ys - 8], 0.8, V, INK, s.std!, false); g.line([xa, ys, xb, ys], 1.2, V, INK, 1, false); floor(ys); }
    /* a paper lies on the floor between the first door and the second */
    if (j === 0 && s.fs! > 0.01) { const k = q / 0.94, q0 = 0.84 * k, q1 = 0.69 * k, pw = L.wide ? 56 : 36, y0 = yf(q0), y1 = yf(q1), p = [vx - pw * q0, y0, vx + pw * q0, y0, vx + pw * q1, y1, vx - pw * q1, y1], seg: number[] = [], el: number[] = []; g.fill(p, V, 3); g.line([...p, p[0]!, p[1]!], 1.8, V, INK, 1, true);
      for (let yy = y1 + (y0 - y1) * 0.14; yy < y1 + (y0 - y1) * 0.62; yy += 2.6 * k) { const u = (yy - y1) / (y0 - y1), half = pw * mix(q1, q0, u) * 0.8; seg.push(vx - half, yy, vx + half * (0.5 + 0.5 * hand(yy)), yy); } g.segs(seg, 0.8, V, INK, 1);
      for (let i = 0; i <= 16; i++) el.push(vx + pw * 0.3 * q0 + pw * 0.26 * q0 * Math.cos(i * 0.3927), yf(q0 * 0.93) + pw * 0.1 * q0 * Math.sin(i * 0.3927)); g.line(el, 1.2, V, INK, 1, true); }
    if (!past) leaves(x0, x1, top, y, q, d); g.open(); if (past) return; g.line([x0, top, x1, top, x1, y, x0, y, x0, top], 1.2, V, INK, 1, false);
    if (j === 0 && s.stp! > 0) g.put(T(`${L.pre}-steps`), mul(V, move(vx, vy, q)), PP(s.stp!), 1, 1 / q);
  };
  layer(0); if (s.hs! < 0.999) g.open();
}
/** everything, in the order in which one thing lies in front of another. ways = how the thread lies in each moment of this part */
export function paint(g: Glass, s: Pose, V: M, ph: boolean, ways?: readonly (readonly P2[])[]) {
  const L = lay(ph), cam = s.cam!;
  if (cam <= 0.001) square(g, s, V, L); else { const t = through(g, s, V, L); if (cam < 0.999) square(g, s, V, L, t.G, t.z); const [x, y] = at(V, t.hole[0], t.hole[1]); g.clip(x, y, t.hole[2] * V[0], t.hole[3] * V[3]); g.fill([0, 0, g.W, 0, g.W, g.H, 0, g.H], [1, 0, 0, 1, 0, 0]); if (s.rm! > 0.5) roomB(g, s, V, L, t.C); else room(g, s, V, L, t.C); g.open(); }
  if (s.fl! > 0.01) g.line([s['hall.x']! + 170 * s['hall.k']! - (L.wide ? 120 : 70), s['hall.y']!, s['bank.x']! + 170 * s['bank.k']! + (L.wide ? 120 : 70), s['hall.y']!], 1.2, V, INK, s.fl! * 0.62, false);
  crowd(g, s, V, L);
  /* the office changes its place: an arrow from the fourth place back to the second */
  if (s.oa! > 0.01) { const r = ROW(L), top = r.y - 400 * r.k, ay = top - r.a, pk = top - r.p, x0 = r.xs[3]!, x1 = x0 - 60 * r.k, x2 = r.xs[1]! + 120 * r.k, x3 = r.xs[1]! + 8, n = Math.max(2, Math.round(28 * clamp(s.oa!))), q: number[] = []; for (let i = 0; i <= n; i++) { const t = i / 28, u = 1 - t; q.push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * ay + 3 * u * u * t * pk + 3 * u * t * t * pk + t * t * t * (ay - 2)); } g.line(q, 2.6, V, INK, 1, false); if (s.oa! > 0.97) g.line([x3 + r.h[0]!, ay - r.h[0]!, x3, ay - 2, x3 + r.h[1]!, ay + r.h[2]!], 2.6, V, INK, 1, false); }
  /* the months and the visa · the day that becomes the leaf of a calendar */
  draw(g, s, V, 'tl', `${L.pre}-tl`); for (const n of ['m0', 'm1', 'm2']) draw(g, s, V, n, 'leaf'); draw(g, s, V, 'visa'); draw(g, s, V, 'suit0');
  if (s.gd! > 0.001 && s.gd! < 0.999) { const x = s['cal.x']!, y = s['cal.y']!, w = L.wide ? 480 : 270, h = L.wide ? 400 : 330, cx = s['day.x']!, cy = s['day.y']!, r = (L.wide ? 12 : 8) + s.gd! * (L.wide ? 640 : 480), q: number[] = [], [ox, oy] = at(V, x, y); g.clip(ox, oy, w * V[0], h * V[3]); for (let i = 0; i < 48; i++) q.push(cx + r * Math.cos((i / 48) * 6.2832), cy + r * Math.sin((i / 48) * 6.2832)); g.fill(q, V, 2); q.push(q[0]!, q[1]!); g.line(q, 1.8, V, INK, 1, true); g.open(); g.line([x, y, x + w, y, x + w, y + h, x, y + h, x, y], 1.8, V, INK, clamp(s.gd! * 3), true); }
  draw(g, s, V, 'cal', `${L.pre}-cal`);
  if (ways && s.wp! > 0.001 && s.wz! < 0.5) strand(g, s, V, L, ways);
  draw(g, s, V, 'pa', 'psheet-city', 1 / Math.max(0.3, s['pa.k']!)); draw(g, s, V, 'pb', 'psheet-money', 1 / Math.max(0.3, s['pb.k']!)); if (!(s.gd! > 0.001)) draw(g, s, V, 'day'); draw(g, s, V, 'sh', 'sheet', 1 / Math.max(0.3, s['sh.k']!)); draw(g, s, V, 'env', 'env', 1 / Math.max(0.3, s['env.k']!));
  bank(g, s, V, L); hallway(g, s, V, L);
  for (const n of ['ph1', 'ph2', 'ph3']) draw(g, s, V, n, `${L.pre}-phone`);
  for (const n in SHOTS) frame(g, s, V, n);
  if (s.ar! > 0.01) { const x = 932 + 32 * clamp(s.ar! / 0.6); g.line([932, 405, x, 405], 2.6, V, INK, 1, false); if (s.ar! > 0.6) g.line([954, 397, 964, 405, 954, 413], 2.6, V, INK, 1, false); }
  /* from the row as it was down to the row of today */
  if (s.ab! > 0.01) { const [mx, y0, y1, w] = L.wide ? [1053, 460.6, 542, 9] : [195, 688.5, 726, 6], y = mix(y0, y1, clamp(s.ab! / 0.7)); g.line([mx, y0, mx, y], 2.6, V, INK, 1, false); if (s.ab! > 0.7) g.line([mx - w, y1 - w * 1.2, mx, y1, mx + w, y1 - w * 1.2], 2.6, V, INK, 1, false); }
  if (ways && s.wp! > 0.001 && s.wz! >= 0.5) strand(g, s, V, L, ways);
  for (let i = 0; i < 5; i++) draw(g, s, V, `f${i}`, `b${WHO[i]}`); for (let i = 0; i < 5; i++) draw(g, s, V, `e${i}`, `b${WHO[i]}`);
  draw(g, s, V, 'card'); draw(g, s, V, 'suit'); draw(g, s, V, 'suitin', 'suit-in'); draw(g, s, V, 'fan', 'fan', 1 / Math.max(0.3, s['fan.k']!)); if (s['bpass.p']! > 0) g.put(T('bpass'), mul(V, mat(s, 'pass')), PP(s['bpass.p']!)); draw(g, s, V, 'pass'); draw(g, s, V, 'hand', 'hand-key'); draw(g, s, V, 'take', 'hand-take');
  if (s['press.p']! > 0) g.put(T('hand-press'), mul(V, [-s['press.k']!, 0, 0, s['press.k']!, s['press.x']!, s['press.y']!]), PP(s['press.p']!));
}
/* ── the fifty who answered, from behind: row after row. cy = you are one of them, cn = how many others are drawn, cd = how many of them have gone dark ── */
export const WHO = [3, 12, 27, 38, 44], YOU = 4;
function crowd(g: Glass, s: Pose, V: M, L: Lay) {
  const n = s.cn!, you = s.cy!; if (n <= 0 && you <= 0) return; const cols = L.wide ? 10 : 6, k = L.wide ? 0.76 : 0.47, px = L.wide ? 122 : 62, py = L.wide ? 89 : 58, x0 = L.W / 2 - (px * (cols - 1)) / 2, y0 = L.wide ? 452 : 376, rest = 50 % cols, full = 50 - rest, me = L.wide ? YOU : 2;
  for (let i = 0, j = 0; i < 50; i++) { const p = i === me ? Math.max(you, n > 0 ? 1 : 0) : clamp(n - j++); if (p <= 0) continue; g.put(T(`b${i}`), mul(V, move((i >= full ? L.W / 2 - (px * (rest - 1)) / 2 : x0) + (i % cols) * px, y0 + Math.floor(i / cols) * py, k)), PP(p), i < 35 ? mix(0.62, 1, clamp(s.cd! - i)) : 0.62); }
}
/* ── real screens: the picture is an ordinary element under the glass, its frame and the shade at its lower right are drawn on the glass ── */
export interface Shot { src: string; w: number; h: number; /** it has no frame of its own: it stands in a drawn phone */ bare?: boolean; /** a second picture below the first one, 8 px lower, in the same card */ more?: { src: string; w: number; h: number }; /** another picture of the same place, shown instead while the number `tick` is 0: its name, size, and how far lower it lies */ was?: { src: string; w: number; h: number; dy: number }; /** corner of the frame, how far the frame stands off */ e: number; m: number; white?: boolean; /** only a part of the picture: where it begins in it, and how large the whole picture is */ crop?: [number, number, number, number]; alt: string }
export const SHOTS: Record<string, Shot> = {
  ws: { src: 'wire-steps', w: 311, h: 311, e: 8, m: 6, alt: 'A wireframe of 2025. City Registration. A bar shows how far one is. Step 1: Personal Details. Back, Next.' },
  ww: { src: 'wire-words', w: 311, h: 311, e: 8, m: 6, alt: 'A wireframe of 2025. Field: Familienstand, with a small sign beside it. Below it: What this means: This is your marital status (e.g., single, married). It is required for tax purposes.' },
  wt: { src: 'wire-status', w: 311, h: 311, e: 8, m: 6, alt: 'A wireframe of 2025. My Applications. Visa Extension: In Review. City Registration: Completed.' },
  nf: { src: 'now-family', w: 374, h: 186, e: 10, m: 8, alt: 'The app of today. Familienstand, close. Whether you are single, married, divorced or widowed. It matters if your family wants to join you one day.' },
  g02: { src: 'g02', w: 390, h: 844, e: 10, m: 8, alt: 'The list of 2026. Three errands, in this order. 1 City registration, until 15 October. One of two papers is missing. It gives you the Meldebescheinigung, the proof of where you live. 2 Bank account. Needs the paper from the first errand. It gives you the proof of your money. 3 Visa. Yours ends on 2 January. Needs both papers from above. Below: Home, A letter came, Papers.' },
  g02p: { src: 'g02', w: 390, h: 458, crop: [0, 112, 390, 844], e: 10, m: 8, alt: 'The list of 2026. Three errands, in this order. 1 City registration, until 15 October. One of two papers is missing. It gives you the Meldebescheinigung, the proof of where you live. 2 Bank account. Needs the paper from the first errand. It gives you the proof of your money. 3 Visa. Yours ends on 2 January. Needs both papers from above.' },
  t7: { src: 'g07-tabs', w: 390, h: 79, e: 10, m: 8, alt: 'The three buttons as they were: Home, A letter came, Papers.' },
  t3: { src: 'h3-tabs', w: 390, h: 79, e: 10, m: 8, alt: 'The three buttons of today: To do, I got a paper, My papers.' },
  r7: { src: 'h7-row', w: 300, h: 92, e: 10, m: 10, white: true, was: { src: 'h5-row', w: 346, h: 208, dy: 4 }, alt: 'A row of the list. Bank account, Konto. Done on 14 April. A tick stands before it.' },
  qc: { src: 'h5-ask', w: 346, h: 54, more: { src: 'h5-row', w: 346, h: 208 }, e: 10, m: 10, white: true, alt: 'The app of today asks: Did you get an account? Bank account, Konto. No last day. Both papers are here. Two answers: Yes, it is open. They said no.' },
  r1: { src: 'h1', w: 390, h: 844, e: 0, m: 0, bare: true, alt: 'The finished app on day one. Thursday, 1 April. First your address. It opens the other two. Register your address, Anmeldung, until 15 April. Two weeks, says the law. One paper is missing: your landlord’s. A button: Get it. Below: Meldebestätigung. The city gives you this paper. The office and the bank both ask for it. Then: Residence permit. Your visa ends on 2 July. One email, on the day you have the paper. Then: Bank account. No last day.' },
  r2: { src: 'l1', w: 390, h: 844, e: 0, m: 0, bare: true, alt: 'The finished app, a paper read. Stadt Siegen, Bürgerbüro: Meldebestätigung, an example. Keep this one. The city says where you live. You need it twice: for the residence permit today, for the bank account when you like.' },
  r3: { src: 'l5', w: 390, h: 844, e: 0, m: 0, bare: true, alt: 'The finished app, the last answer. A drawing of the card. You may stay. Aufenthaltserlaubnis. This is the card itself. Carry it with you like your passport. Two days to remember: valid until 30 June 2029, write again on 30 March 2029.' },
  nc: { src: 'h5n-say', w: 346, h: 54, more: { src: 'h5n-row', w: 346, h: 196 }, e: 10, m: 10, white: true, alt: 'The next screen: No account yet. Bank account, Konto. There is a simple account that a bank can hardly refuse. In German it is called Basiskonto. A button: Ask for it.' },
};
const hand = (i: number) => 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1);
/** how high a screen is in the picture, with its second picture if it has one */
export const high = (q: Shot, k: number) => (q.more ? (q.h + q.more.h) * k + 8 : q.h * k);
/** the frame of the screen n and the shade at its lower right, as art.mjs draws them (edge) */
function frame(g: Glass, s: Pose, V: M, n: string) {
  const q = SHOTS[n]!; if (q.bare || !(s[`${n}.p`]! > 0)) return; const k = s[`${n}.k`]!, x = s[`${n}.x`]!, top = (s[`${n}:t`] ?? 0) * k, y = s[`${n}.y`]! + top, w = q.w * k, h = high(q, k) - top - (s[`${n}:b`] ?? 0) * k, m = q.m, r = Math.min(q.e, (w + 2 * m) / 2, (h + 2 * m) / 2), seg: number[] = [], pts: number[] = [];
  for (let i = 0; i < Math.round(w / 3.1); i++) seg.push(x + 10 + i * 3.1, y + h + m, x + 16 + i * 3.1, y + h + m + 7 * (0.86 + 0.14 * hand(i))); for (let i = 0; i < Math.round((h - 6) / 3.1); i++) seg.push(x + w + m, y + 10 + i * 3.1, x + w + m + 7 * (0.86 + 0.14 * hand(i)), y + 16 + i * 3.1);
  if (w > 24) g.segs(seg, 0.8, V, INK, s[`${n}.a`]);
  for (const [cx, cy, a0] of [[x + w + m - r, y - m + r, -90], [x + w + m - r, y + h + m - r, 0], [x - m + r, y + h + m - r, 90], [x - m + r, y - m + r, 180]] as const) for (let i = 0; i <= 5; i++) { const a = ((a0 + 18 * i) * Math.PI) / 180; pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
  g.fill(pts, V); pts.push(pts[0]!, pts[1]!); g.line(pts, 1.8, V, INK, s[`${n}.a`], false);
}
/** puts the real screens of a stage where the numbers say */
export function shots(s: Pose, el: (k: string) => HTMLElement | null, names: readonly string[]) {
  for (const n of names) { const e = el(n); if (!e) continue; const on = s[`${n}.p`]! > 0; e.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue; const k = s[`${n}.k`]!, t = s[`${n}:t`] ?? 0, b = s[`${n}:b`] ?? 0, m = SHOTS[n]!.m / k; e.style.opacity = String(s[`${n}.a`]); e.style.transform = `translate(${s[`${n}.x`]!.toFixed(2)}px,${s[`${n}.y`]!.toFixed(2)}px) scale(${k.toFixed(4)})`; e.style.setProperty('--sk', String(k)); e.style.clipPath = t || b ? `inset(${(t - m).toFixed(2)}px -40px ${(b - m).toFixed(2)}px -40px)` : ''; if (SHOTS[n]!.was) e.toggleAttribute('data-was', s.tick! < 0.5); }
}

export const NUMS: Pose = { /* the square: how strong, its paving, the camera through door di, how far that door is open */ sq: 1, pv: 1, cam: 0, di: 2, aj: 0, /* the thread of the ball, the tangle: how much is drawn, how tight, where its knot is and how large, its short end */ tr: 0, tg: 0, tk: 1, kx: 0, ky: 0, kr: 1, ks: 0, kh: 1, tws: 1,
  /* the room: which answer is up, their signs, the small door (town hall, house), the paper: how far below, its round mark, its house, the thread: how far it has run, to which door */ belt: 1, sg1: 0, sg2: 0, sg3: 0, mh: 0, mo: 0, cl: 0, dm: 1, dh: 0, ti: 0, tm: 0,
  /* the ground under the far doors, the fifty: you, the others, how many are dark · the arrow from the word of 2025 to the word of today */ fl: 0, cy: 0, cn: 0, cd: 0, ar: 0, /* the room behind the first door of the list: which room, how far to the side, the paper below the edge · the arrow between the two rows of buttons */ rm: 0, rx: 0, cl2: 1, ab: 0,
  /* the ground of the line, of the row and of the day · the arrow of the office · the day grows into the leaf · the blind of the bank · the tick in the row */ bg: 0, rg: 0, gt: 0, oa: 0, gd: 0, bl: 0, tick: 1, /* the words at the arc and at the end of the line */ tx: 0, tv: 0,
  /* the three doors one behind the other: there or not, how far the picture has opened, the point everything runs to, half the width and the height of an opening at the window, where the floor ends, the four walls and their doors, their signs, the steps, the paper on the floor, daylight · the button of the page stands in the picture */ hv: 0, hs: 1, vx: 720, vy: 576, hw: 250, up: 172, hb: 800, w0: 0.94, w1: 0.6, w2: 0.37, w3: 0.2, d0: 0, d1: 0, d2: 0, d3: 0, ws0: 0, ws1: 0, ws2: 0, stp: 0, fs: 0, std: 1, use: 0,
  /* the thread of the later parts: which line (and on the way to the next), how much is drawn, how thick, over the screens or under the papers, an arrow at its end */ way: 0, wp: 0, wth: 4.6, wz: 0, hd: 0,
  /* how much of a screen is still hidden: below, above (in its own px) */ 'g02:b': 0, 'g02p:b': 0, 'qc:t': 0, 'qc:b': 0, 'nc:b': 0, /* a hand of the picture lies in the corner of the button of the page */ cor: 0,
  /* the phone: what counts in the picture lies between these two heights of a window of 390 x 844 */ p0: 250, p1: 770 };
/** the plates a stage needs. The others follow one after the other in quiet moments, so that nobody who jumps ahead waits for a drawing */
export const warm = (...plates: string[]) => Promise.all(plates.map(load)).then(async () => { for (const p of ['a', 'b', 'c', 'd']) { await calm(); await load(p); } });
let page: HTMLElement | null = null;
/** is this the stage one looks at? Four stages lie on the page, and each of them makes its picture again when a plate arrives late or the window changes: only the one in sight may move the button of the page */
export function inSight(el: (k: string) => HTMLElement | null): HTMLElement | null {
  if (!page?.isConnected) page = document.querySelector<HTMLElement>('.p-studigo'); const me = el('here')?.closest<HTMLElement>('.n-stage'); if (!page || !me) return null; const mid = innerHeight / 2; let win: HTMLElement | null = null;
  page.querySelectorAll<HTMLElement>('.n-stage').forEach((b) => { const r = b.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid && b.style.opacity !== '0') win = b; }); return win === me ? page : null;
}
/** the button of the page waits while a hand of the picture lies in its corner (cor) */
export function corner(s: Pose, el: (k: string) => HTMLElement | null) { const p = inSight(el); if (!p) return; p.toggleAttribute('data-hand', s.cor! > 0.5); if (!(s.use! > 0.5)) p.removeAttribute('data-use'); }
/** every thing of the story that has a place of its own */
export const NAMES = ['tree', 'lamp1', 'lamp2', 'house', 'hall', 'office', 'bank', 'ball', 'suit', 'pass', 'bpass', 'hand', 'f0', 'f1', 'f2', 'f3', 'f4', 'e0', 'e1', 'e2', 'e3', 'e4', 'ghost', 'tl', 'm0', 'm1', 'm2', 'visa', 'suit0', 'cal', 'pa', 'pb', 'day', 'sh', 'env', 'sb', 'fan', 'take', 'press', 'card', 'suitin', 'ph1', 'ph2', 'ph3', ...Object.keys(SHOTS)], SET: ReadonlySet<string> = new Set(NAMES);
/** the moments of a part as numbers */
export const part = (list: readonly Scene[]) => poses(list, NAMES, NUMS);
