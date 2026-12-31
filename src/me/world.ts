import { loadPlate, prepare, type Plate } from '../ui/ink';
import { Lines, pieces } from '../ui/lines';

/* The way from Pune to today as one drawing. Seven plates stand side by side
   in one world (units of the plates, the street lies at y = 640), and the
   golden line is one path through all of them. */
export type P2 = [number, number];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Name = 'pune' | 'sky' | 'plane' | 'siegen' | 'bridge' | 'munich' | 'now';
/** where a plate lies: x, y of its corner and how large. The room of today is 2.47 times as large, so that the tower in its window lies exactly on the tower of the town */
const R = 7.4 / 3;
export const AT: Record<Name, [number, number, number]> = { pune: [0, 0, 1], sky: [1400, -30, 1], plane: [0, 0, 1], siegen: [2500, -52, 1], bridge: [4090, 0, 1], munich: [5570, -10, 1], now: [2500 + 352 - 242 * R, -52 + 466 - 412 * R, R] };
/** a place on the half-timbered house, in its own metres, as in draw/me/siegen.py */
export const house = (x: number, y: number): P2 => inWorld('siegen', [742 + x * 31, 692 - y * 31]);
export const inWorld = (n: Name, p: P2): P2 => { const [x, y, k] = AT[n]; return [x + p[0] * k, y + p[1] * k]; };

interface Extra { L?: P2[]; R?: P2[]; crown?: P2; boxes?: P2[]; cross?: [P2, P2, P2, P2][]; wins?: [number, number, number, number][]; winsP?: [number, number, number, number][]; ridge?: P2[]; hidden?: [number, number][]; screen?: [number, number, number, number]; crown2?: P2 }
export interface World { x: Partial<Record<Name, Extra>>; way: Way | null; plate: Partial<Record<Name, Plate>>; part: Partial<Record<Name, Map<string, [number, number]>>> }

/** a path with its length at every point, and the lengths where something happens */
export interface Way { p: P2[]; s: number[]; at: Record<'pole' | 'crown' | 'left' | 'right' | 'deck' | 'ridge' | 'end', number>; hide: [number, number][] }

/** a curve through points, for the parts of the way that no plate knows */
function through(p: P2[], step = 8): P2[] {
  const out: P2[] = [p[0]!];
  for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(p.length - 1, i + 2)]!, n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 1; j <= n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); out.push([f(0), f(1)]); } }
  return out;
}
/** the golden way: a cable in Pune, a flight, the crown of the church, one beam of a house, a bridge, the Alps */
export function buildWay(x: World['x']): Way {
  const p: P2[] = [], at = {} as Way['at'], put = (q: P2[]) => { for (const v of q) { const l = p[p.length - 1]; if (!l || Math.hypot(v[0] - l[0], v[1] - l[1]) > 0.4) p.push(v); } }, mark: [keyof Way['at'], number][] = [], here = (k: keyof Way['at']) => mark.push([k, p.length - 1]);
  const L = x.pune!.L!, Rr = x.pune!.R!.filter((v) => v[0] < 1180), c = inWorld('siegen', x.siegen!.crown!), e = Rr[Rr.length - 1]!;
  put(L); here('pole'); put(Rr); put(through([Rr[Rr.length - 2]!, e, [1420, 84], [1720, 30], [2060, 6], [2420, 0], [2700, 10], [c[0] - 26, c[1] - 12], [c[0], c[1]]]).slice(1)); here('crown');
  /* down the hill to the ridge of the house, along its roof, and then the beam on which the name is written */
  const top = house(5.5, 11.95), eave = house(-0.5, 7.24), l = house(0, 6.3), r = house(11, 6.3), side = house(13.7, 7.3);
  put(through([[c[0] - 10, c[1] - 1], [c[0], c[1]], [c[0] + 84, c[1] + 66], [c[0] + 250, c[1] + 128], [top[0] - 120, top[1] - 34], top, [top[0] + 20, top[1] + 10]]).slice(2, -3)); put([top, eave, [l[0] - 3, l[1] - 8], l]); here('left'); put([r]); here('right');
  const by = 330, b0: P2 = inWorld('bridge', [-196, by]), b1: P2 = inWorld('bridge', [1196, by]); put([r, side]); put(through([r, side, [side[0] + 96, side[1] - 34], [b0[0] - 60, b0[1] + 3], b0, [b0[0] + 40, b0[1]]]).slice(12)); put([b1]); here('deck');
  const rd = x.munich!.ridge!.map((v) => inWorld('munich', v)); put(through([[b1[0] - 40, b1[1]], b1, [b1[0] + 50, b1[1] + 22], rd[0]!, rd[1]!]).slice(5, -2)); here('ridge'); put(rd); here('end');
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1])); mark.forEach(([k, i]) => { at[k] = s[i]!; });
  /* where a tower stands in front of the mountains, the line passes behind it */
  const from = mark.find((m) => m[0] === 'ridge')![1], sAt = (X: number) => { let i = from; while (i < p.length - 1 && p[i]![0] < X) i++; return s[i]!; }, hide = (x.munich!.hidden ?? []).map(([a, b]) => [sAt(a + AT.munich[0]), sAt(b + AT.munich[0])] as [number, number]);
  return { p, s, at, hide };
}
/** the point at a length of the way, and its direction */
export function onWay(w: Way, s: number): [number, number, number] { let a = 0, b = w.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (w.s[m]! <= s) a = m; else b = m; } const p = w.p[a]!, q = w.p[b]!, k = clamp((s - w.s[a]!) / (w.s[b]! - w.s[a]! || 1)); return [mix(p[0], q[0], k), mix(p[1], q[1], k), Math.atan2(q[1] - p[1], q[0] - p[0])]; }

/** loads one plate and hands it to the graphics chip */
export async function bring(n: Name, w: World, L: Lines) {
  const f = await loadPlate(`/board/plates/me-${n}.json`), P = prepare(f), q = pieces(P.s); if (L.lost) return; L.set(n, q.data, q.n); w.plate[n] = P; w.part[n] = new Map([...q.part].map(([i, r]) => [P.g[i]!, r])); w.x[n] = (f as unknown as { x?: Extra }).x ?? {};
  if (!w.way && w.x.pune && w.x.siegen && w.x.munich) w.way = buildWay(w.x);
}

/* letters of one pen stroke each, in a box of 1 x 1, for the row of small fields in the house */
export const LETTER: Record<string, P2[][]> = {
  P: [[[0.1, 1], [0.1, 0], [0.6, 0], [0.82, 0.12], [0.82, 0.4], [0.6, 0.53], [0.1, 0.53]]], R: [[[0.1, 1], [0.1, 0], [0.6, 0], [0.82, 0.12], [0.82, 0.38], [0.6, 0.5], [0.1, 0.5]], [[0.52, 0.5], [0.86, 1]]], I: [[[0.5, 0], [0.5, 1]]], Y: [[[0.08, 0], [0.5, 0.52], [0.92, 0]], [[0.5, 0.52], [0.5, 1]]],
  A: [[[0.05, 1], [0.5, 0], [0.95, 1]], [[0.21, 0.66], [0.79, 0.66]]], N: [[[0.12, 1], [0.12, 0], [0.88, 1], [0.88, 0]]], S: [[[0.86, 0.16], [0.66, 0.01], [0.34, 0.01], [0.14, 0.15], [0.16, 0.38], [0.5, 0.5], [0.84, 0.62], [0.87, 0.85], [0.66, 0.99], [0.32, 0.99], [0.1, 0.84]]], H: [[[0.12, 0], [0.12, 1]], [[0.88, 0], [0.88, 1]], [[0.12, 0.5], [0.88, 0.5]]], U: [[[0.12, 0], [0.12, 0.7], [0.3, 0.95], [0.5, 1], [0.7, 0.95], [0.88, 0.7], [0.88, 0]]],
};
/** a prince's crown, as it stands on the tower in Siegen: a ring, five bows, a ball. In a box from -1 to 1, foot at 0 */
export const CROWN: P2[][] = (() => {
  const ring = (y: number, r: number, h: number, a = 0, b = 2 * Math.PI, n = 26): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [Math.cos(t) * r, y + Math.sin(t) * h]; }), bow = (x: number): P2[] => Array.from({ length: 15 }, (_, i) => { const t = i / 14, u = 1 - t; return [u * u * x * 0.8 + 2 * u * t * x * 1.5 + t * t * 0, -(u * u * 0.22 + 2 * u * t * 1.15 + t * t * 1.12)]; });
  return [ring(-0.02, 0.8, 0.14), ring(-0.22, 0.82, 0.14, 0, Math.PI), bow(-1), bow(1), bow(-0.52), bow(0.52), [[0, -0.1], [0, -1.12]], ring(-1.24, 0.12, 0.12), [[0, -1.36], [0, -1.62]], [[-0.1, -1.5], [0.1, -1.5]]];
})();
