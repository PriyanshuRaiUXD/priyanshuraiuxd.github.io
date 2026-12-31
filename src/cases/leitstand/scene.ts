import { calm as quiet } from '../../ui/kit';
import { Loose, type M } from '../../ui/lines';
import { alarm, clamp, GOLD, INK, mix, Pen, sheet, smooth, turn, WARN, type P, type Sheet } from './pen';
import { DARK, devAt, END, GI, lens, loadNight, points, press, ROWS, rowY, sky, strong, X, type Night } from './data';

/* The four pictures of this page are ONE world: the plant (2400 x 800 units,
   100 units are a metre), its sky, the room that looks at it, and the inside
   of one strainer. A view is a zoom and a place, and every way between two
   views is one pure zoom, so nothing ever has to be faded into something else. */
export interface View { z: number; x: number; y: number }
export const m = (v: View): M => [v.z, 0, 0, v.z, v.x, v.y];
export const at = (v: View, p: P): P => [p[0] * v.z + v.x, p[1] * v.z + v.y];
export const zoom = (a: View, b: View, t: number): View => { const u = t * t * (3 - 2 * t), z = Math.exp(mix(Math.log(a.z), Math.log(b.z), u)), k = Math.abs(a.z - b.z) < 1e-3 ? u : (z - a.z) / (b.z - a.z); return { z, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) }; };
/** the camera stands at the places of a list and flies between them */
export const path = (keys: [number, View][], t: number): View => { let i = 0; while (i < keys.length - 1 && t > keys[i + 1]![0]) i++; const a = keys[i]!, b = keys[i + 1]; return !b || t <= a[0] ? a[1] : zoom(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };

/* the room: its window looks at the plant */
const ZR = 0.458, RX = 170, RY = 191;
export const roomOf = (p: View): View => { const z = p.z / ZR; return { z, x: p.x - RX * z, y: p.y - RY * z }; };
export const plantIn = (r: View): View => ({ z: r.z * ZR, x: r.x + RX * r.z, y: r.y + RY * r.z });
/* the strainer: its section stands exactly where the strainer stands in the plant */
const ZB = 0.2007, BP: P = [470, 458], BW: P = [432, 642];
export const basketOf = (p: View): View => { const z = p.z * ZB; return { z, x: p.x + BW[0] * p.z - BP[0] * z, y: p.y + BW[1] * p.z - BP[1] * z }; };
export const plantAround = (b: View): View => { const z = b.z / ZB; return { z, x: b.x + BP[0] * b.z - BW[0] * z, y: b.y + BP[1] * b.z - BW[1] * z }; };

export interface Fit { W: number; H: number; /** css px per px of a window of 1440 x 810 */ S: number; whole: View; deep: View; /** where the sky begins and ends when the whole plant is in sight */ top: number; low: number }
export function fit(W: number, H: number, top = 0): Fit {
  const S = Math.min(W / 1440, H / 810), z = 0.6 * S, y = H - 40 * S - 730 * z, /* a phone held sideways: the words end higher */ t = top || Math.max(H < 500 ? 132 : 214, 246 * Math.min(1, S * 1.02) + (H - 810 * S) * 0.12);
  return { W, H, S, whole: { z, x: W - 1440 * S, y }, deep: plantAround({ z: S, x: 120 * S + (W - 1440 * S) / 2, y: H - 722 * S }), top: t, low: y + 223.4 * z };
}
/** the sky in the units of the plant. w = 0 as it stands in the window of the room, 1 as wide and high as this window allows */
export interface Air { kx: number; x: number; ky: number; y: number }
export const air = (f: Fit, w: number): Air => { const { z, x, y } = f.whole, ky = (f.low - f.top) / (366.7 * z), y0 = (f.top - y) / z + 143.3 * ky; return { kx: mix(1, f.W / (2400 * z), w), x: mix(0, -x / z, w), ky: mix(1, ky, w), y: mix(0, y0, w) }; };

export interface SkyLook { s: number; a?: number; /** strength of one row */ row?: (i: number) => number; px?: (i: number) => number; second?: boolean; wide?: number; gold?: number; goldPx?: number; ink?: number; /** a row at another height, k times as steep */ at?: (i: number) => { y: number; k: number } | null; /** the row that somebody follows: it is the golden one */ follow?: number }
export interface Sheets { west: Sheet; east: Sheet; room: Sheet; basket: Sheet; moon: Sheet; walker: Sheet }
/** plates of this page, one after the other; what has arrived can be drawn */
export const got: Partial<Sheets> = {}; let asked: Promise<void> | null = null;
export const fetchAll = () => (asked ??= (async () => { await loadNight(); for (const k of ['room', 'west', 'east', 'moon', 'basket', 'walker'] as const) got[k] = await (k === 'room' ? sheet('leitstand-room', (g, y) => (g === 'person' && y < 424 ? 'mullion' : g)) : sheet(`leitstand-${k}`)); })().catch(() => { asked = null; }));

export class Scene {
  readonly h: Pen; private l = new Loose(); private g = new Loose(); private z = new Loose();
  constructor(readonly L: ConstructorParameters<typeof Pen>[0], readonly n: Night) { this.h = new Pen(L); }
  /** everything goes to the graphics chip in quiet moments, one piece at a time, before anybody scrolls to it */
  async warm(alive: () => boolean) { await fetchAll(); const { L } = this.h, calm = async () => { await new Promise((r) => setTimeout(r, 50)); await quiet(); }; for (const s of Object.values(got)) { await calm(); if (!alive() || L.lost) return; this.h.put(s); this.touch(s.name); } for (const second of [false, true]) { await calm(); if (!alive()) return; const S = sky(this.n, second), id = second ? 'ls-sky2' : 'ls-sky'; if (!L.has(id)) L.set(id, S.data, S.n); this.touch(id); await calm(); if (!alive()) return; this.screens({ z: 1, x: -9999, y: 0 }, 1, 0.001, second); } }
  /** the chip takes a plate over only when it is drawn for the first time: so it is drawn once where nobody sees it */
  touch(id: string) { this.h.L.draw(id, { m: [1, 0, 0, 1, -99999, 0], color: INK, alpha: 0.002 }); }
  /** rows of the night up to a second. The golden one comes on top, by `gold` */
  rows(v: View, k: Air, o: SkyLook) {
    const { L } = this.h, S = sky(this.n, o.second), id = o.second ? 'ls-sky2' : 'ls-sky'; if (!L.has(id)) L.set(id, S.data, S.n);
    const le = lens(o.wide ?? 0), z = v.z * k.kx, x0 = v.x + v.z * k.x, zy = v.z * k.ky, y0 = v.y + v.z * k.y, p = clamp(o.s / END, 0, 1) || 1e-6, A: M = [z * le.q, 0, 0, zy, x0, y0], B: M = [z * le.f, 0, 0, zy, x0 + z * le.shift, y0];
    /* the sieve without flow: its zero says nothing, so from there on the line is broken */
    const blind = !o.second && o.s > DARK, F = o.follow ?? GI;
    const one = (i: number, px: number, a: number, gold = false) => {
      if (a < 0.01) return; const r = S.row[i]!, k = o.at?.(i), d = k ? zy * k.k : zy, y = k ? k.y - rowY0(i) * d : y0, dash = blind && i === GI, P = dash ? DARK / END : p;
      for (const [w, M] of [[r.quiet, A], [r.flood, B]] as const) L.draw(id, { m: k ? [M[0], 0, 0, d, M[4], y] : M, color: gold ? GOLD : INK, alpha: a, p: P, thick: px / M[0], from: w[0], to: w[1], over: gold });
      if (dash) { const l = this.z.clear(), e = x0 + z * le.at(o.s), Y = (x: number) => y + d * rowY(GI, devAt(this.n, 'PDI-101', le.back((x - x0) / z))); for (let x = x0 + z * le.at(DARK) + 7; x < e; x += 7 + px * 2) l.move(x, Y(x), px).line(Math.min(e, x + 6), Y(Math.min(e, x + 6))); this.h.free(l, { color: gold ? GOLD : INK, alpha: a, over: gold }); }
    };
    if (o.ink !== 0) for (let i = 0; i < ROWS; i++) if (i !== F) { const b = (o.a ?? 0.62) * (o.row?.(i) ?? 1), u = strong(this.n, this.n.order[i]!, Math.min(o.s, END), o.second); one(i, mix(o.px?.(i) ?? 1, Math.max(o.px?.(i) ?? 1, 2.2), u), mix(b, Math.min(1, b * 1.5), u)); }
    if (o.gold) one(F, o.goldPx ?? 3.4, o.gold, true);
  }
  /** where a second lies on the window, and a second for a place */
  place(v: View, k: Air, wide = 0) { const le = lens(wide), z = v.z * k.kx, x0 = v.x + v.z * k.x; return { x: (s: number) => x0 + z * le.at(s), s: (x: number) => le.back((x - x0) / z), y: (i: number, d = 0) => v.y + v.z * (k.y + k.ky * (rowY0(i) - press(d) * 90 * (i === 1 ? 0.55 : 1))) }; }
  mask(v: View) { this.h.cover(this.n.boxes, v.z, v.x, v.y); }
  /** the plant. open = the strainer has lost its shell */
  plant(v: View, { a = 1, open = 0, t = 0, shake = 0, u = 1, wide = 0, turning = 1, least }: { least?: number; a?: number; open?: number; t?: number; shake?: number; u?: number; /** the ground goes on to the left */ wide?: number; turning?: number } = {}) {
    const { h } = this, w = got.west, e = got.east, M = m(v), E = m({ z: v.z, x: v.x + 1200 * v.z, y: v.y }), thick = v.z > 1 ? v.z ** -0.5 : 1; if (a < 0.004) return;
    if (w) {
      h.all(w, ['strainerA', 'valveA', 'pumpA', 'horizon'], M, { a, u, thick, least }); h.part(w, 'horizon', M, { a: a * 0.8, u, thick, least }); h.part(w, 'valveA', M, { a, u, thick, least }); h.part(w, 'strainerA', M, { a, u: Math.min(u, 1 - open), thick, least }); h.part(w, 'pumpA', shake ? m({ ...v, x: v.x + shake }) : M, { a, u, thick, least });
      if (wide > 2 && u >= 1) h.part(w, ['horizon', 'ground'], m({ ...v, x: v.x - 1198 * v.z }), { a: a * 0.9, thick, least });
    }
    if (e) { h.all(e, ['stirrer'], E, { a, u, thick, least }); const c = Math.cos(t * Math.PI * turning), s = Math.sign(c || 1) * Math.max(0.03, Math.abs(c)), x = 490; h.part(e, 'stirrer', [E[0] * s, 0, 0, E[3], E[4] + E[0] * x * (1 - s), E[5]], { a, u, thick: thick / Math.max(0.12, Math.abs(s)), least }); }
  }
  /** water as dashes that run. on = 0: it stands still and gets short */
  water(v: View, names: readonly string[], ph: number, on: number, a = 1, px = 3) {
    if (a * on < 0.01) return; const l = this.l.clear(), per = 26 / 0.6, long = (9 / 0.6) * mix(0.1, 1, on), w = px * (v.z / 0.6) ** 0.35;
    for (const n of names) { const way = this.n.ways[n]!; for (let d = (((ph * 90) % per) + per) % per - per; d < way.long; d += per) { const x = Math.max(0, d), y = Math.min(way.long, d + long); if (y <= x) continue; const q = way.piece(x / way.long, y / way.long).map((p) => at(v, p)); l.move(q[0]![0], q[0]![1], w); for (let i = 1; i < q.length; i++) l.line(q[i]![0], q[i]![1]); } }
    this.h.free(l, { alpha: a * Math.min(1, on * 1.6) });
  }
  /** alarms where they are in the plant. lit = how far each one has lit up */
  lamps(v: View, lit: Map<string, number>, a = 1, k = 1) {
    if (a < 0.01) return; const l = this.g.clear(); for (const [tag, g] of lit) { const p = this.n.lamps[tag]; if (p && g > 0.01) { const [x, y] = at(v, p); alarm(l, x, y, g, k * mix(0.6, 1, g)); } } this.h.free(l, { color: WARN, alpha: a, over: true });
  }
  moon(x: number, y: number, r: number, u = 1, hot = 0) { const s = got.moon; if (!s) return; const k = r / 54; if (u > 0.4) this.h.round(x, y, r + 4); this.h.all(s, [], [k, 0, 0, k, x - 70 * k, y - 70 * k], { thick: 1.4, a: u }); if (hot > 0.01) { const l = this.l.clear(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.2832, X = x + (r + 7) * Math.cos(a), Y = y + (r + 7) * Math.sin(a); if (i) l.line(X, Y); else l.move(X, Y, 1.4); } this.h.free(l, { alpha: hot * u }); } }
  /** the inside of the strainer. u = how far it is drawn */
  basket(p: View, s: { covered: number; bar: number; flow: number; ph: number; u: number; a?: number }) {
    const { h } = this, B = got.basket, b = basketOf(p), M = m(b), a = s.a ?? 1; if (!B || s.u <= 0 || a < 0.01) return; const o = { a, u: s.u };
    h.part(B, ['pot', 'lid', 'inlet', 'outlet', 'legs', 'basket', 'cut', 'dial'], M, o);
    for (let k = 1; k <= 8; k++) { const f = k <= 6 ? clamp(s.covered * 8 - (k - 1)) : 0; h.part(B, `holes${k}`, M, { a: a * (1 - smooth(0.2, 0.95, f)), u: s.u }); if (f > 0) h.part(B, `slime${k}`, M, { a, u: f * s.u }); }
    /* threads of water: a full band lets nothing through, the others get faster */
    if (s.flow > 0.01 && s.u > 0.7) { const l = this.l.clear(), free = 1 - s.covered, per = 74, long = 58 * s.flow; for (const { band, way } of this.n.thread) { const open = 1 - clamp(s.covered * 8 - (band - 1)); if (open < 0.05) continue; for (let d = ((s.ph * 150) / free + band * 23) % per - per; d < way.long; d += per) { const x = Math.max(0, d), y = Math.min(way.long, d + long * Math.min(1, open * 2)); if (y <= x) continue; const q = way.piece(x / way.long, y / way.long); q.forEach((c, i) => { const [X, Y] = at(b, c); if (i) l.line(X, Y); else l.move(X, Y, 1.3); }); } } h.free(l, { alpha: 0.85 * a * smooth(0.7, 1, s.u) }); }
    /* the needle is the golden line */
    const { c, marks } = this.n.basket.dial, w = ((210 - 240 * s.bar) * Math.PI) / 180, d: P = [Math.cos(w), -Math.sin(w)], q: P = [-d[1], d[0]], A = a * smooth(0.6, 0.9, s.u), pt = (f: number, g: number) => at(b, [c[0] + d[0] * f + q[0] * g, c[1] + d[1] * f + q[1] * g]); h.gold([pt(-22, 3.4), pt(68, 0), pt(-22, -3.4)], Math.max(1.6, 3.2 * b.z), { alpha: A });
    const k = this.l.clear(); for (const n of ['0.35', '0.9']) { const g = marks[n]!, r = Math.hypot(g[0] - c[0], g[1] - c[1]), e: P = [(g[0] - c[0]) / r, (g[1] - c[1]) / r]; const f = (R: number) => at(b, [c[0] + e[0] * R, c[1] + e[1] * R]); k.move(...f(97), 2.4).line(...f(n === '0.35' ? 128 : 116)); } h.free(k, { alpha: A });
  }
  /** the room in front of it. near = how far the camera has come past the desk */
  room(p: View, o: { s: number; a?: number; person?: boolean; near?: number; second?: boolean; u?: (part: string) => number; screens?: number }) {
    const { h, n } = this, R = got.room, r = roomOf(p), a = o.a ?? 1, near = o.near ?? 0; if (!R || a < 0.01) return; const M = m(r), who = o.person !== false, u = o.u ?? (() => 1);
    /* what stands close comes faster */
    const e = 1 + 1.6 * near, cx = r.x + 720 * r.z, cy = r.y + 420 * r.z, C: View = { z: r.z * e, x: cx + (r.x - cx) * e, y: cy + (r.y - cy) * e }, N = m(C), an = a * (1 - smooth(0.3, 0.86, near)), aw = a * (1 - smooth(0.62, 1, near));
    if (an > 0.3) { for (const q of n.room.screens) h.erase(q, N); }
    if (an > 0.01) { this.screens(C, o.s, an * (o.screens ?? 1), o.second); if (who && u('person') > 0.5) { h.erase(body(n), N); } }
    for (const g of ['wall', 'frame', 'clock', ...(who ? ['mullion'] : []), ...(who || !o.second ? ['gear'] : [])]) h.part(R, g, M, { a: aw * (g === 'wall' ? 0.7 : 1), u: u(g) });
    for (const g of ['desk', 'things', 'lamp', 'screens', ...(who ? ['person', 'chair'] : ['behind', 'chair2'])]) h.part(R, g, N, { a: an, u: u(g) });
    const { c, r: cr } = n.room.clock, H = ((2 + o.s / 3600) / 12) * 6.2832, I = ((o.s % 3600) / 3600) * 6.2832; if (u('clock') > 0.5) for (const [w, l, x] of [[H, 0.5, 3], [I, 0.8, 2]] as const) h.run([at(r, c), at(r, [c[0] + cr * l * Math.sin(w), c[1] - cr * l * Math.cos(w)])], x * r.z, { alpha: aw });
  }
  /** the same night on the four screens */
  private screens(r: View, s: number, a: number, second = false) {
    const { h, n } = this, { L } = h, id = second ? 'ls-scr2' : 'ls-scr'; let g = screenGold[+second]!;
    if (!L.has(id)) { const l = new Loose(), go = new Loose(), all = n.order.map((_, i) => points(n, i, second).filter((q, k) => q[0] % 120 === 0 || (q[0] > 6060 && k % 4 === 0))); for (const q of n.room.screens) all.forEach((row, i) => { const t = i === GI ? go : l; row.forEach(([b, d], k) => { const [x, y] = onScreen(q, b / END, i, d); if (k) t.line(x, y); else t.move(x, y, 1); }); }); let o = 0; const d = new Float32Array((l.n + go.n) * 9), put = (t: Loose) => { d.set(t.data.subarray(0, t.n * 9), o * 9); o += t.n; }; put(l); put(go); g = screenGold[+second] = [l.n, o]; const T = all.map((row) => row.slice(1).map((q, k) => [row[k]![0] / END, q[0] / END] as const)); let i = 0; for (const f of [(k: number) => k !== GI, (k: number) => k === GI]) for (let c = 0; c < 4; c++) T.forEach((row, k) => { if (f(k)) for (const [b, e] of row) { d[i * 9 + 5] = b; d[i * 9 + 6] = e - b; i++; } }); L.set(id, d, o); }
    const M = m(r), p = clamp(s / END, 1e-6, 1); L.draw(id, { m: M, color: INK, alpha: 0.62 * a, p, thick: 0.75 / r.z, to: g[0] }); L.draw(id, { m: M, color: GOLD, alpha: a, p, thick: 1.8 / r.z, from: g[0], to: g[1], over: true });
  }
  walker(p: View, t: number, u: number, a = 1) {
    const s = got.walker; if (!s || u <= 0) return; const { foot, plant, torch, outline } = this.n.walker, z = p.z / 2.4, f = at(p, plant), v: View = { z, x: f[0] - foot[0] * z, y: f[1] - foot[1] * z }, M = m(v); if (u > 0.3) this.h.erase(outline, M);
    this.h.all(s, ['beam'], M, { a, u, thick: 1.15 }); const w = turn((Math.sin(t * 1.5) * 3 * Math.PI) / 180, torch[0], torch[1]); this.h.part(s, 'beam', [z * w[0], z * w[1], z * w[2], z * w[3], z * w[4] + v.x, z * w[5] + v.y], { a, u: smooth(0.8, 1, u), thick: 1.3 });
  }
}
const screenGold: [number, number][] = [[0, 0], [0, 0]], rowY0 = (i: number) => -143.3 + 16.67 * i;
/** a reading on a screen of the desk: u across, row i, d away from its place */
export const onScreen = (q: readonly P[], u: number, i: number, d: number): P => { const v = clamp(0.12 + i * 0.034 - press(d) * 0.15, 0.02, 0.98), f = (k: 0 | 1) => mix(mix(q[0]![k], q[1]![k], u), mix(q[3]![k], q[2]![k], u), v); return [f(0), f(1)]; };
let bodyQ: P[] | null = null;
/** the outline of the person, without the thin edges of the desk that hang on it */
const body = (n: Night) => (bodyQ ??= n.room.person.filter(([x, y]) => x > 290 && x < 735 && !(y < 420)));
export { X };
