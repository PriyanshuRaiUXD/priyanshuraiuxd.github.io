import type { M } from '../../ui/lines';
import { SIGN_X, SIGN_Y, W as SLIP_W } from './slip';
import { curve, mix, smooth, Way, type P, type Split } from './pen';

/* The world of the main stage in units of the banknote, 1400 x 566: where every
   plate lies, where the camera stands, and the way of the one golden line.
   Two arrangements: WIDE is the note, TALL is made for a phone. */
export type At = [k: number, x: number, y: number];
export type Cam = [x: number, y: number, z: number];
export interface World {
  tall: boolean; b: At; invoice: At; card: At; phone: At; left: At; right: At;
  /** the woman: beside him, on him, and back with a telephone to look at */
  a: [At, At, At]; lookA: [P, P, P]; lookB: P;
  keys: [t: number, c: Cam][]; ways: Way[];
}
const curveOf = (q: P[], step = 0.5) => new Way(curve(q, step));
const I = (x: number, y: number): P => [826 + 0.26 * x, 262 + 0.26 * y];
export const SIGN: P[] = [I(402, 938), I(692, 938)];
const LOOP: P[] = [I(692, 938), I(728, 937), I(768, 922), I(790, 880), I(794, 820), I(778, 750), I(735, 700), I(660, 676), I(600, 671.6), I(530, 671)], UNDER: P[] = [I(530, 671), I(120, 671)];

export const WIDE: World = {
  tall: false, b: [0.54, 722, 4], invoice: [0.26, 826, 262], card: [0.27, 614, 376.6], phone: [0.36, 318, 300], left: [0.285, 51, 312], right: [0.285, 1121, 312],
  a: [[0.54, 30, 4], [0.54, 722, 4], [0.54, 30, 4]], lookA: [[24, 20], [-10, 24], [7, 24]], lookB: [-10, 24],
  keys: [[0, [927, 360, 2.9]], [0.03, [927, 360, 2.9]], [0.068, [927, 396, 2.9]], [0.106, [926, 484.500, 6]], [0.218, [926, 484.500, 6]], [0.254, [962.2, 505.9, 88]], [0.268, [962.2, 505.9, 88]], [0.304, [972.6, 505.9, 88]], [0.342, [922, 452, 4.7]], [0.452, [922, 452, 4.7]], [0.492, [700, 283, 1]], [0.566, [700, 283, 1]], [0.61, [1035, 284, 1.05]], [0.674, [1035, 284, 1.05]], [0.708, [806, 425, 3.3]], [0.782, [806, 425, 3.3]], [0.816, [560, 388, 2.2]], [0.89, [560, 388, 2.2]], [0.93, [700, 283, 1]]],
  ways: [new Way(SIGN), curveOf(LOOP), new Way(UNDER), curveOf([I(120, 671), I(60, 671.5), [822, 436.6], [800, 436.6], [774.92, 436.54]]), new Way([[774.92, 436.54], [628.04, 436.54]]), curveOf([[628.04, 436.54], [612, 436.8], [590, 439.5], [559.92, 451.2]])],
};
/* phone: she sits above him, the telephone between them, and the line runs up along the left edge */
const ROW = 304 + 0.25 * 222;
/** the slip of the phone in the world: its golden line lies on the golden line, one px on a window of 390 = 1 / 3.9 */
export const SLIP = { k: 1 / 3.9, x: 930.5 - SIGN_X / 3.9, y: 505.9 - SIGN_Y / 3.9 }, MID = SLIP.x + SLIP_W / 7.8;
export const TALL: World = {
  tall: true, b: [0.54, 722, 4], invoice: [0.26, 826, 262], card: [0.25, 832, 304], phone: [0.36, 775, -205], left: [0.285, 1121, -200], right: [0.285, 1121, 312],
  a: [[0.54, 722, -238], [0.54, 722, 4], [0.54, 722, -452]], lookA: [[-8, 25], [-10, 24], [-9, 24]], lookB: [-10, 24],
  keys: [[0, [929, 382, 1.78]], [0.06, [929, 392, 1.78]], [0.1, [MID, 495.8, 3.9]], [0.218, [MID, 495.8, 3.9]], [0.254, [959, 505.9, 36]], [0.264, [959, 505.9, 36]], [0.316, [975, 505.9, 36]], [0.35, [937.5, 456, 1.95]], [0.452, [937.5, 456, 1.95]], [0.492, [1046, 160, 0.635]], [0.566, [1046, 160, 0.635]], [0.61, [1046, 268, 0.66]], [0.674, [1046, 268, 0.66]], [0.708, [904, 392, 2.02]], [0.782, [904, 392, 2.02]], [0.816, [912, -84, 1.36]], [0.89, [912, -84, 1.36]], [0.93, [1046, 42, 0.58]]],
  ways: [new Way(SIGN), curveOf(LOOP), new Way(UNDER), curveOf([I(120, 671), [838, 436.5], [822, 436.5], [816, 428], [816, 408], [816, ROW + 14], [817, ROW + 3], [828, ROW], [845, ROW]]), new Way([[845, ROW], [981, ROW]]), curveOf([[816, ROW + 14], [816, 330], [815, 296], [796, 276], [756, 262], [738, 236], [737, 190], [737, 20], [737, -20], [748, -52], [786, -62], [826.3, -61.97]])],
};

/** between two places the camera flies: out of the close one, into the next */
export function camera(w: World, t: number): Cam {
  const K = w.keys; let i = 0; while (i < K.length - 1 && t > K[i + 1]![0]) i++; const [t0, a] = K[i]!, n = K[i + 1]; if (!n || t <= t0) return a; const [t1, b] = n;
  const u = smooth(t0, t1, t), z = Math.exp(mix(Math.log(a[2]), Math.log(b[2]), u)), k = Math.abs(Math.log(a[2] / b[2])) < 0.12 ? u : (1 / z - 1 / a[2]) / (1 / b[2] - 1 / a[2]);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), z];
}
/** plate at `p` under a camera whose middle lies at mx, my on the window */
export const under = (p: At, c: Cam, S: number, mx: number, my: number): M => { const Z = S * c[2]; return [p[0] * Z, 0, 0, p[0] * Z, mx + (p[1] - c[0]) * Z, my + (p[2] - c[1]) * Z]; };
export const between = (a: At, b: At, t: number): At => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/* ── the receiver, in units of the telephone ───────────────────────────── */
const HX = 349.2, HY = 160.6;
/** the receiver lifted by k: turned around its middle, then moved */
export function lifted(m: M, k: number): M {
  const a = (-13 * k * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), ex = HX + 22 * k - (c * HX - s * HY), ey = HY - 140 * k - (s * HX + c * HY);
  return [m[0] * c, m[0] * s, -m[0] * s, m[0] * c, m[4] + m[0] * ex, m[5] + m[0] * ey];
}
/** the cord: a coil from the socket on the left of the telephone to the receiver, lifted by k. s0 = it swings a little */
export function cord(k: number, swing = 0): P[] {
  const an = (-13 * k * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), dx = 128 - HX, dy = 262 - HY, a: P = [142.5, 397.3], e: P = [dx * c - dy * s + HX + 22 * k, dx * s + dy * c + HY - 140 * k];
  const way = new Way(curve([a, [a[0] - 34, a[1] + 22], [a[0] - 58 + swing, a[1] - 10], [(a[0] + e[0]) / 2 - 52 + swing * 1.4, (a[1] + e[1]) / 2 + 6], [e[0] - 26 + swing * 0.5, e[1] + 34], e], 2)), n = 17 * 22, out: P[] = [];
  let p = way.at(0); for (let i = 0; i <= n; i++) { const u = i / n, q = way.at(u), b = way.at(Math.min(1, u + 0.012)), f = i === n ? p : b, tx0 = f[0] - (i === n ? p[0] - 0.001 : q[0]), ty0 = f[1] - q[1], l = Math.hypot(tx0, ty0) || 1, tx = tx0 / l, ty = ty0 / l, w = 2 * Math.PI * 17 * u, env = smooth(0, 0.05, u) * smooth(1, 0.95, u), r = Math.sin(w) * 8.5 * env, g = Math.cos(w) * 4.6 * env; out.push([q[0] - ty * r + tx * g, q[1] + tx * r + ty * g]); p = q; }
  return out;
}

/* ── single digits and keys, cut out of the plates ─────────────────────── */
export const NEW = 'DE00876543210987654321', OLD = 'DE00123456780123456789';
/** the places where the two account numbers differ */
export const DIFFER = [...NEW].map((c, i) => (c === OLD[i] ? -1 : i)).filter((i) => i >= 0);
/** every sign of an account number becomes a part of its own: d0, d1, ... (four signs, a gap, four signs) */
const digits = (part: string, x0: number, top: number): Split => (p, x, y) => { if (p !== part || y < top) return p; const g = Math.floor((x - x0) / 74), i = Math.min(3, Math.floor((x - x0 - g * 74) / 16.45)); return `d${g * 4 + i}`; };
const iban = digits('iban', 122.8, 0);
/** the writing on the slip falls into its lines */
export const splitInvoice: Split = (p, x, y, l, r) => (p === 'bank' ? (y > 634 ? 'word' : p) : p !== 'agent' ? iban(p, x, y, l, r) : y > 822 && y < 824 ? 'rule' : y > 830 ? 'list' : x > 400 ? 'sum' : y < 795 ? 'title' : 'by');
export const AGENT = ['title', 'by', 'sum', 'rule', 'list'], splitCard = digits('old', 52.8, 258);
const KEYS = '123456789*0#';
export const splitPhone: Split = (p, x, y) => { if (p !== 'keys' || x < 384) return p; let best = 0, near = 1e9; for (let i = 0; i < 12; i++) { const c = i % 3, r = Math.floor(i / 3), d = (x - 415 - 53.7 * c - 13.4 * r) ** 2 + (y - 350 + 9 * c - 36 * r) ** 2; if (d < near) { near = d; best = i; } } return `k${KEYS[best]}`; };
export const DIAL = '03023125019';
