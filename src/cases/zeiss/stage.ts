import { lie, onSkin, push, SWING, TILT, UX, UY } from './drum';
import { skin, X0, X1 } from './scan';
import type { Side, View } from './panes';
import { inner, phoneSheet, SLIM, WIDE, type Sheet } from './sheets';
import { HEALTHY, moves, TONES } from './sound';
import type { Loose, M } from '../../ui/lines';

/* THE FIRST STAGE, as numbers. An eardrum with the scale of the 320 tones
   around it, half sunk into the page. While the visitor scrolls, the drum turns
   onto its side until one sees its edge, the edge tilts and is the curve in the
   picture of the real screen. The scale bends straight and is the control below
   it. Everything here only says where things are at `T` (windows scrolled) and
   draws them. No React, so that it can be checked without a browser. */
export type Pt = [number, number];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const both = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export const share = (tone: number) => (tone - 1) / (TONES - 1);

/** how large the drum is in its own canvas, where the ear canal around it stops, how fine it is cut */
export const UNIT = 0.4, CUT = 1.17, FINE = 1.6;
/** the tip of the hammer in units of the drum, as it is drawn at rest, and how much it gives way in a swing */
const TIP: Pt = [0.0474, 0.1921], TIP_GIVES = 0.234;
/** the first stretch belongs to the first scene: for whoever only scrolls the page turns the handle from `from` to `to`, leaves time for the sentence about it, and closes the gap at `tie` (windows scrolled). Everything after that counts from LEAD on. Whoever has closed the gap by hand doesn't have to scroll through it (Turn.tsx) */
export const LEAD = 0.8, SELF = { from: 0.02, to: 0.16, tie: 0.48 };
/** when what happens, in windows scrolled after LEAD. The sentence of the first window stays until the drum lies on its side, so there is never a window without a word. The screen comes as a whole, with everything in it: an empty box looks like a page that has not loaded. From `live` on it stands still with its picture large, for longer than one push of the wheel, and at `press` the page changes to the other ear */
export const WHEN = { lie: 0.1, shut: 0.32, gone: 0.42, show: 0.42, live: 0.6, press: 1.36, end: 2.02 };

export interface Geo {
  W: number; H: number; phone: boolean;
  /** window 1: middle of drum and scale, half the drum, radius of the scale */ cx: number; cy: number; S: number; R: number;
  /** wide: the height at which the golden line comes in. phone: where the drawing ends and the scale under the thumb begins */ low: number;
  /** the name of the drum, and the place on the drum it speaks of */ name: Pt; spot: Pt;
  /** the screen: its sheet, its place on the glass, its scale */ sheet: Sheet; slim: boolean; ax: number; ay: number; z: number;
  /** on the glass: the large picture (x, y, w, h), the strip of the tones (x, middle, w), and the height where the golden line runs beside it */ scan: [number, number, number, number]; strip: [number, number, number]; gap: number;
}

/** `words` = where the words of window 1 end. `extra` = room for one more line under the screen */
export function fit(W: number, H: number, words: number, o: { phone: boolean; pad: number; low?: number; row?: number; extra?: number; /** the row with the parts of the page lies at the lower edge (narrow windows with a mouse) */ bar?: boolean }): Geo {
  const put = (sheet: Sheet, slim: boolean, ax: number, ay: number, z: number) => { const b = inner(sheet.lay[6]!('scan', 'move').scan, slim); return { sheet, slim, ax, ay, z, scan: [ax + b[0] * z, ay + b[1] * z, b[2] * z, b[3] * z] as Geo['scan'] }; };
  if (o.phone) {
    const low = o.low!, row = o.row ?? 56, /* on a low phone the screen gets a little smaller, so that it ends above "sound 122" */ z = Math.min(W / 390, Math.max(W / 390 * 0.8, (low - row - 58 - 22) / 284)), tip = low - 92, S = Math.min(W * 0.62, Math.max(120, (tip - words) / 0.87)), cx = W / 2 - TIP[0] * S, cy = tip - TIP[1] * S;
    const from = row + 58, room = (low - from - 22) / z, h = Math.round(clamp(room, 284, 500)), s = put(phoneSheet(h), true, (W - 390 * z) / 2, from + Math.max(0, (room - h) * z * 0.4), z);
    return { W, H, phone: true, cx, cy, S, R: 0, low, name: [24, low - 36], spot: [cx - 0.42 * S, cy + 0.16 * S], ...s, strip: [0, low, W], gap: s.ay + h * z + 11 };
  }
  const foot = o.bar ? 72 : H < 500 ? 12 : 24, wall = H - foot, R = Math.max(90, Math.min((wall - words - 64) / (1 + 0.77 * TIP[1]), W / 2 - (W < 1200 && W > 900 ? 225 : 128))), S = 0.77 * R, sunk = wall - TIP[1] * S, /* a window that is higher than wide: the drum comes up to the words */ cy = sunk - Math.max(0, sunk - R - words - 64) * 0.62, cx = W / 2, a = 0.61, far = R + 132;
  /* the row at the top fades out until 76 px */
  const flat = H < 720, bar = 76, top = flat ? 49 : 56, over = 8, under = (flat ? 28 : 34) + (o.extra ?? 0) + (o.bar ? 52 : 0), size = (s: Sheet) => Math.min((H - bar - top - over - under - 8) / s.H, (W - 2 * o.pad) / s.W, 1.6);
  /* the wide sheet, unless its words would get too small and the tall one is the larger of the two */
  const slim = W < 760 || (size(WIDE) < 0.68 && size(SLIM) > size(WIDE)), sheet = slim ? SLIM : WIDE, z = size(sheet), free = H - bar - top - over - under - sheet.H * z, s = put(sheet, slim, (W - sheet.W * z) / 2, bar + top + over + free / 2, z), t = sheet.strip!;
  return { W, H, phone: false, cx, cy, S, R, low: Math.min(H - 14, cy + 38), name: [Math.min(cx + Math.cos(a) * far, W - 92), cy - Math.sin(a) * far], spot: [cx + Math.cos(a) * S * 0.74, cy - Math.sin(a) * S * 0.74], ...s, strip: [s.ax + t[0] * z, s.ay + t[1] * z, t[2] * z], gap: s.ay + (t[1] - 29) * z };
}

/** where the scale is, on its way from an arc around the drum to a straight strip: u = 0..1 along it. The ends stay low, the middle comes down, like a bow that is let go. Also the direction away from it */
export function bow(g: Geo, k: number, u: number): [number, number, number, number] {
  const open = Math.PI * (1 - k), long = mix(Math.PI * g.R, g.strip[2], k), y = mix(g.cy, g.strip[1], k), x = mix(g.cx, g.strip[0] + g.strip[2] / 2, k);
  if (open < 1e-3) return [x + long * (u - 0.5), y, 0, -1];
  const r = long / open, a = open * (u - 0.5); return [x + r * Math.sin(a), y - r * (Math.cos(a) - Math.cos(open / 2)), Math.sin(a), -Math.cos(a)];
}
/** the state of the way at T */
export const way = (T: number) => ({
  /** the sentence */ out: 1 - smooth(WHEN.shut, WHEN.gone, T), /** what stands around the drum */ near: 1 - smooth(0.02, 0.12, T), side: smooth(0.1, 0.48, T), roll: smooth(0.25, 0.53, T), go: smooth(0.16, 0.53, T), bow: smooth(0.1, 0.47, T), up: smooth(0.32, 0.5, T),
  edge: smooth(0.1, 0.3, T), skin: smooth(0.45, 0.57, T), ink: 1 - smooth(0.48, 0.59, T), show: smooth(WHEN.show, 0.54, T), beams: clamp((T - 0.46) / 0.12),
});
export type Way = ReturnType<typeof way>;
/** the drum on the glass */
export function drumAt(g: Geo, w: Way) {
  const [sx, sy, sw, sh] = g.scan, a: Pt = [sx + X0 * sw, sy + skin(X0) * sh], b: Pt = [sx + X1 * sw, sy + skin(X1) * sh], S1 = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
  return { S: mix(g.S, S1, w.go), x: mix(g.cx, (a[0] + b[0]) / 2, w.go), y: mix(g.cy, (a[1] + b[1]) / 2, w.go), tilt: mix(TILT, 1.5, w.side), roll: w.roll * Math.atan2(b[1] - a[1], b[0] - a[0]), deep: mix(1, 0.48, w.roll) };
}
/** the handle is larger as long as it is the one thing to touch */
const BIG = 1.3;
/** the counter with the number of the picture, as large as at size 1 */
export const COUNT = { w: 134, h: 66 };
export interface At { x: number; y: number; k: number }
/** its middle and its size in the first window: on the drum, beside the hammer */
const countOn = (g: Geo): At => ({ x: g.cx + g.S * (g.phone ? 0.56 : 0.6), y: g.cy - g.S * (g.phone ? 0.22 : 0.17) + /* a low phone shows only the lower half of the drum: the counter comes down to it */ (g.phone && g.H <= 600 ? 67 : 0), k: clamp(g.S / 300, 0.42, 1.3) });
/** and in the screen: in the dark corner of the picture above the skin. Px from the corner of the screen */
export function countIn(g: Geo, main: View, side: Side): At {
  const b = inner(g.sheet.lay[6]!(main, 'move').scan, g.slim), big = main === 'scan', f = big ? 0.2 : g.slim ? 0.38 : 0.2, k = big ? (g.slim ? 0.62 : 0.84) : g.slim ? 0.42 : 0.54, /* a narrow pane has its plain name in a second row (viewer.css) */ row = !big && g.slim ? 20 : 0;
  return { x: (b[0] + b[2] * (side === 'R' ? f : 1 - f)) * g.z, y: (b[1] + row + (b[3] - row) * (big ? 0.25 : g.slim ? 0.2 : 0.275)) * g.z, k: k * g.z };
}
/** it goes with the drum into the screen */
export const countAt = (g: Geo, w: Way): At => { const a = countOn(g), b = countIn(g, 'scan', 'R'); return { x: mix(a.x, g.ax + b.x, w.go), y: mix(a.y, g.ay + b.y, w.go), k: mix(a.k, b.k, w.go) }; };
/** the name of the lying drum in the picture, and where its line ends. Px from the corner of the screen */
export function sideName(g: Geo) { const n = g.scan, two = g.slim || g.z < 0.79; return { two, x: n[0] - g.ax + n[2] * (two ? 0.55 : 0.57), y: n[1] - g.ay + n[3] * (two ? 0.6 : 0.66), cx: n[0] - g.ax + n[2] * 0.6, cy: n[1] - g.ay + n[3] * skin(0.6) + 5 }; }
/** the same name while the drum is still on its way: always just below it */
export function sideAt(g: Geo, w: Way): Pt { const d = drumAt(g, w), e = drumAt(g, way(1)), n = sideName(g), low = d.S * (Math.cos(d.tilt) + 0.3 * Math.abs(Math.sin(d.roll))) + 30; return [d.x + g.ax + n.x - e.x, Math.min(g.phone ? g.low - 74 : g.H - 70, d.y + mix(low, g.ay + n.y - e.y, w.skin))]; }
/** the handle on the scale: its place, its turn and its size */
export function handleAt(g: Geo, w: Way, tone: number) { const f = share(tone), p = bow(g, w.bow, f); return { x: p[0], y: p[1], turn: Math.atan2(p[2], -p[3]), size: mix(BIG, g.z, w.bow) }; }
/** a label outside of the scale at this tone: its middle, for a label of this size. At the ends it stays above the horizon, below it stands the small print */
export function labelAt(g: Geo, tone: number, w: number, h: number): Pt { const a = Math.PI * (1 - share(tone)), c = Math.cos(a), s = Math.sin(a), d = g.R + 32 + (Math.abs(c) * w) / 2 + (s * h) / 2; return [g.cx + c * d, Math.min(g.cy - s * d, g.cy - 22)]; }
/** the tone under a point of the glass, seen from the middle of the drum. Below the horizon it stays at the nearer end */
export function toneAt(g: Geo, x: number, y: number) { const X = x - g.cx, Y = g.cy - y; return 1 + (Y <= 0 ? (X < 0 ? 0 : 1) : 1 - Math.atan2(Y, X) / Math.PI) * (TONES - 1); }
/** the tip of the hammer, while the drum swings */
export const tipAt = (g: Geo, swing: number): Pt => { const s = push(swing); return [g.cx + TIP[0] * g.S, g.cy + (TIP[1] + s.shift[1] * TIP_GIVES) * g.S]; };
/** the loose end of the golden line before anybody has connected it: a small ring, on the way to the hammer */
export function ringAt(g: Geo, tone: number): { from: Pt; ring: Pt; to: Pt } {
  const to = tipAt(g, 0); if (g.phone) return { from: [to[0], g.low], ring: [to[0], g.low - 9], to };
  const p = bow(g, 0, share(tone)), l = Math.hypot(to[0] - p[0], to[1] - p[1]); return { from: [p[0], p[1]], ring: both([p[0], p[1]], to, Math.min(0.4, 40 / l)), to };
}

/* ── drawing ───────────────────────────────────────────────────────────── */
interface Pen { clear: () => void; set: (id: string, d: Float32Array, n: number, loose?: boolean) => void; draw: (id: string, o: { m: M; color: [number, number, number]; alpha?: number; p?: number; thick?: number; least?: number; shift?: [number, number]; spread?: number; over?: boolean; from?: number; to?: number }) => void }
export interface Scene {
  T: number; /** what the scale shows, may lie between two tones */ tone: number;
  /** 0..1: scale and golden line draw themselves */ born: number; /** the drum has been handed over to this pen */ drum: boolean;
  /** 0..1: the drum is called by its name */ named: number; /** where the wave on the golden line is */ ph: number; /** 0..1: how far the gap is closed */ link: number; /** seconds since that began */ since: number; /** where the drum is in its swing, -1..1 */ swing: number;
}
const INK: [number, number, number] = [243 / 255, 239 / 255, 230 / 255], GOLD: [number, number, number] = [244 / 255, 184 / 255, 28 / 255], PX: M = [1, 0, 0, 1, 0, 0];
const HIGH = Float32Array.from({ length: TONES }, (_, i) => moves(i / (TONES - 1), HEALTHY));
/** the 320 sounds as one long wave, from low to high. That is how the scale looks before anybody knows what each of them moves */
export const HUM = (() => { let p = 0; return Float32Array.from({ length: TONES }, (_, i) => { p += 1 / (46 * (9 / 46) ** (i / (TONES - 1))); return 0.5 - 0.5 * Math.cos(2 * Math.PI * p); }); })();
/** one wave of the sound on the golden line, in px: long for a low one, short for a high one */
const wave = (tone: number) => 118 * (15 / 118) ** share(tone);
/** the golden line as the sound that runs along it, from a to b */
const ripple = (q: Loose, a: Pt, b: Pt, amp: number, tone: number, ph: number, w: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, k = (2 * Math.PI) / wave(tone), n = Math.ceil(l / Math.min(4, wave(tone) / 7)); q.move(a[0], a[1], w);
  for (let i = 1; i <= n; i++) { const u = (l * i) / n, o = amp * Math.sin(k * (u - l) - ph) * smooth(0, 40, u) * smooth(l, l - 34, u); q.line(a[0] + x * u - y * o, a[1] + y * u + x * o); } return q;
};
/** how far a tick has risen: from the handle to both sides, 0.6 s in all */
export const risen = (i: number, tone: number, since: number) => smooth(0, 0.28, since - 0.32 * (Math.abs(i + 1 - tone) / Math.max(tone, TONES - tone)));
const trace = (q: Loose, p: Pt[], w: number, upto = 1) => {
  if (upto <= 0) return; let left = Infinity; if (upto < 1) { left = 0; for (let i = 1; i < p.length; i++) left += Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]); left *= upto; }
  q.move(p[0]![0], p[0]![1], w); for (let i = 1; i < p.length && left > 0; i++) { const a = p[i - 1]!, b = p[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, left / (l || 1)); q.line(mix(a[0], b[0], k), mix(a[1], b[1], k)); left -= l; }
};
/** the golden line from the left edge of the window along the scale to the handle. It comes in as sound: `amp` = how far its wave swings */
export function goldAlong(g: Geo, w: Way, tone: number, amp = 0, ph = 0): Pt[] {
  const f = share(tone), off = w.up * (g.strip[1] - g.gap), a = bow(g, w.bow, 0), top = a[1] - off, y = Math.max(top, mix(g.low, g.gap, w.bow)), r = clamp(y - top, 0, 36), p: Pt[] = [], n = Math.max(2, Math.round(f * 90)), end = a[0] - r;
  if (amp > 0.2) { const l = wave(tone), d = Math.min(4, l / 7); for (let x = -12; x < end - d; x += d) p.push([x, y + amp * Math.sin((2 * Math.PI * (x - end)) / l - ph) * smooth(end, end - 70, x)]); } else p.push([-12, y]); p.push([end, y]);
  for (let i = 1; i <= 6 && r > 0.5; i++) { const t = i / 6; p.push([a[0] - r * (1 - t) ** 2, y - r * t ** 2]); }
  for (let i = 0; i <= n; i++) { const b = bow(g, w.bow, (f * i) / n); p.push([b[0], b[1] - off]); } const e = bow(g, w.bow, f); if (off > 30 * g.z) p.push([e[0], e[1] - 30 * g.z]); return p;
}
export function paintStage(L: Pen, g: Geo, s: Scene, q: { ink: Loose; gold: Loose; fine: Loose }) {
  const w = way(s.T), d = drumAt(g, w), pen = Math.max(0.62, Math.min(1.5, d.S / 190)), rest = s.T <= WHEN.lie; L.clear();
  /* the drum: it swings while it is seen from the front, and lies down without swinging */
  if (s.drum && w.ink > 0.004) { if (rest) L.draw('drum', { m: [d.S, 0, 0, d.S, d.x, d.y], color: INK, thick: pen / d.S, least: 0.36, ...push(s.swing) }); else { const l = lie(d.S, d.x, d.y, d.tilt, d.roll, d.deep); L.draw('side', { m: l.m, shift: l.shift, color: INK, thick: pen / d.S, least: 0.36, alpha: mix(1, 0.6, w.side) * w.ink }); } }
  const ink = q.ink.clear(), fine = q.fine.clear(), gold = q.gold.clear();
  if (!g.phone && s.T < WHEN.live + 0.1) {
    /* the 320 sounds: one long wave from low to high, as long as nobody has connected them */
    const n = Math.floor(TONES * clamp(s.born * 1.15)); for (let i = 0; i < n; i++) { const p = bow(g, w.bow, mix(i / (TONES - 1), (i + 0.5) / TONES, w.bow)), up = s.since > 0 ? risen(i, s.tone, s.since) : 0, h = mix(mix(2.5 + HUM[i]! * 9, 3 + HIGH[i]! * 17, up), (3 + HIGH[i]! * 20) * 0.88 * g.z, w.bow); ink.move(p[0] - p[2] * h, p[1] - p[3] * h, 1).line(p[0] + p[2] * h, p[1] + p[3] * h); }
    if (ink.n) { L.set('ticks', ink.data, ink.n, true); L.draw('ticks', { m: PX, color: INK, alpha: 0.72 }); }
    trace(gold, goldAlong(g, w, s.tone, 13 * w.near * s.named, s.ph), mix(4, 3, w.bow), s.born);
  }
  if (w.near > 0.01 && s.born >= 1) {
    /* the name of the drum */
    fine.move(g.spot[0], g.spot[1], 1).line(g.phone ? g.name[0] + 30 : g.name[0] - 9, g.phone ? g.name[1] - 26 : g.name[1]); const cut = fine.n; fine.dot(g.spot[0], g.spot[1], 4.4);
    if (s.link < 1) { const { ring, to } = ringAt(g, s.tone), gap = g.phone ? 46 : 12, l = Math.hypot(to[0] - ring[0], to[1] - ring[1]), x = (to[0] - ring[0]) / l, y = (to[1] - ring[1]) / l; for (let a = gap; a < l - 6; a += 9) fine.move(ring[0] + x * a, ring[1] + y * a, 1.3).line(ring[0] + x * Math.min(l - 6, a + 2.6), ring[1] + y * Math.min(l - 6, a + 2.6)); }
    L.set('fine', fine.data, fine.n, true); L.draw('fine', { m: PX, color: INK, alpha: 0.62 * w.near * s.named * (1 - s.link), to: cut, over: true }); L.draw('fine', { m: PX, color: INK, alpha: 0.9 * w.near * s.named * (1 - s.link), from: cut, to: cut + 1, over: true }); L.draw('fine', { m: PX, color: INK, alpha: 0.9 * w.near, from: cut + 1, over: true });
  }
  /* the loose end, and what becomes of it: it reaches the hammer, and then runs along the edge of the skin */
  if (s.born >= 1 && w.skin < 1.01 && s.T < WHEN.live + 0.1) {
    const r = ringAt(g, s.tone), tip = rest ? tipAt(g, s.swing) : onSkin(d.S, d.x, d.y, d.tilt, d.roll, d.deep, UX, UY);
    if (w.edge < 1) { const a = both(r.from, tip, w.edge); if (s.link >= 1) ripple(gold, a, tip, 6.5 * w.near, s.tone, s.ph, 4).dot(tip[0], tip[1], 9); else { const e = both(r.ring, r.to, s.link), k = 6.5 * (1 - s.link), l = Math.hypot(r.ring[0] - r.from[0], r.ring[1] - r.from[1]) || 1, on = s.link > 0 ? e : both(r.from, r.ring, Math.max(0, 1 - 6.5 / l)); gold.move(r.from[0], r.from[1], 4).line(on[0], on[1]); if (k > 0.5) for (let i = 0; i <= 18; i++) { const u = (i / 18) * 2 * Math.PI, X = r.ring[0] + Math.cos(u) * k, Y = r.ring[1] + Math.sin(u) * k; if (i) gold.line(X, Y); else gold.move(X, Y, 2.6); } } }
    if (w.edge > 0) { const thin = mix(4, 1.6 * g.z, w.skin), [sx, sy, sw, sh] = g.scan; let open = false; for (let i = 0; i <= 90; i++) { const u = -1 + (2 * i) / 90; if (Math.abs(u - UX) > w.edge * 1.06) { open = false; continue; } const a = onSkin(d.S, d.x, d.y, d.tilt, d.roll, d.deep, u, UY * (1 - u * u)), x = X0 + ((X1 - X0) * (u + 1)) / 2, b: Pt = [sx + x * sw, sy + skin(x) * sh], p = both(a, b, w.skin); if (open) gold.line(p[0], p[1]); else gold.move(p[0], p[1], thin); open = true; } }
  }
  if (gold.n) { L.set('gold', gold.data, gold.n, true); L.draw('gold', { m: PX, color: GOLD, over: true }); }
}
export const swingOf = (tone: number) => moves(share(tone), HEALTHY);
export { SWING };
