import type { M } from '../../ui/lines';
import { Loose } from '../../ui/lines';
import type { P } from './pen';

/* The approval slip of the phone: the same words and the same golden line as
   on the plate, but one below the other, so that ticks and signature are in
   sight together and every word is large enough. In px of a window of 390. */
export const W = 349, H = 398, SIGN_Y = 356, SIGN_X = 28.5;
/** scale, then the point of the plate that goes to the point of the slip */
export const LAID: [name: string, s: number, x: number, y: number, X: number, Y: number][] = [['clip', 1.02, 94, 700, 20, -22], ['title', 1.06, 150, 786, 66, 44], ['by', 1.14, 150, 808, 66, 68], ['sum', 1.16, 540, 786, 24, 122], ['list', 1.16, 80, 834, 24, 152], ['ticks', 1.16, 80, 834, 24, 152], ['news', 1.16, 80, 834, 24, 152], ['sign', 1.14, 402, 956, 28, 378]];
/** the matrix of a part, when the slip itself lies at x, y with scale k */
export const laid = ([, s, x, y, X, Y]: (typeof LAID)[0], k: number, ox: number, oy: number): M => [s * k, 0, 0, s * k, ox + (X - s * x) * k, oy + (Y - s * y) * k];
/** where a signature lies on it: units of the plate to the slip */
export const named = (k: number, ox: number, oy: number): M => { const s = (294 / 290) * k; return [s, 0, 0, s, ox + SIGN_X * k - s * 402, oy + SIGN_Y * k - s * 938]; };
/** edge, two rows of waves, two rules, a shadow */
export const slipOf = () => {
  const l = new Loose(), way = (q: P[], w: number) => q.forEach(([x, y], i) => { if (i) l.line(x, y); else l.move(x, y, w); });
  way([[0, 0], [W, 0], [W, H], [0, H], [0, 0]], 1.5); way([[24, 82], [W - 24, 82]], 0.9); way([[24, 138], [W - 24, 138]], 0.9); for (let i = 1; i < 6; i++) way([[2 + i * 1.5, H + i * 1.5], [W + i * 1.5, H + i * 1.5], [W + i * 1.5, 2 + i * 1.5]], 0.8);
  for (const y of [9, H - 9]) for (let j = 0; j < 3; j++) way(Array.from({ length: 226 }, (_, i): P => [6 + i * 1.5, y + 2.6 * Math.sin(i * 0.72 + (j * 2 * Math.PI) / 3)]), 0.6); return l;
};
