import { Hand, type How } from '../studigo/pen';
import { rgb, type Lines, type M } from '../../ui/lines';

/* The hand for the grey button: the same pen and eraser as everywhere, with the ink of this project.
   One hand per line engine, because the engines are shared by all drawings of the page. */
export { clamp, mix, mul, ONE, sheet, smooth, turn } from '../studigo/pen';
export type { Sheet } from '../studigo/pen';
export type P = [number, number];
export const INK = rgb('#1b1f24'), GOLD = '#f4b81c';

export class Pen extends Hand {
  override part(s: Parameters<Hand['part']>[0], n: string | readonly string[], m: M, how: How = {}) { super.part(s, n, m, { color: INK, ...how }); }
}
const pens = new WeakMap<Lines, Pen>();
export const penOf = (L: Lines) => { let p = pens.get(L); if (!p) pens.set(L, (p = new Pen(L))); return p; };
/** a flat list of numbers as points */
export const points = (v: readonly number[]): P[] => { const out: P[] = []; for (let i = 0; i < v.length; i += 2) out.push([v[i]!, v[i + 1]!]); return out; };
