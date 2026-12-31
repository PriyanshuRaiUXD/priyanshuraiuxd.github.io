import { GIVE, plate, WET, type Pen, type Sight } from './pen';
import { BODY, rod, SCALE, sealBy, sheet, syr, syrGive, syrLook, syrup, thumbBy } from './move';
import { GOLD, HALO, HOME, INK, NIGHT } from './fluid';

/* A SYRINGE that is read: seen from the height of the golden line, so the line
   lies exactly on its mark. First syrup and body, then comes the golden line,
   then the marks: what `drawSyringe` gives back draws those. */
GIVE['syringe'] = GIVE['syringe-l'] = syrGive; GIVE['syringes'] = (x) => (g: string) => syrGive(x[g.split('.')[0]!])(g);

export type Syr = ReturnType<typeof syr>;
interface Kind { plate?: string; /** 'b.' = a part of the plate with all sizes */ pre?: string; ground?: string; marks?: number; p?: number; /** the plate has a rod that stands still */ still?: boolean; holes?: number[][]; y1?: number; thick?: number; wet?: boolean; gap?: number; w?: number; alpha?: number }
export function drawSyringe(p: Pen, S: Syr, ml: number, { plate: n = 'syringe', pre = '', ground = NIGHT, marks = 1, p: grown = 1, still, holes, y1, thick = 1, wet = true, gap = 3, w = WET, alpha }: Kind = {}) {
  const g = (q: string, o: object = {}) => p.ink(n, pre + q, syrLook(S, q === 'seal' ? sealBy(S, ml) : q === 'thumb' ? thumbBy(S, ml) : 0) as Sight, { p: grown, thick, alpha, ...o });
  if (wet && ml > 0.02) p.free((l) => syrup(l, S, ml, { holes, y1, gap, w }), GOLD, ground === HOME); if (still) g('rod'); else if (grown >= 1) p.free((l) => rod(l, S, ml), INK); else g('rod'); for (const q of BODY) g(q);
  return () => { const u = Math.min(marks, grown); if (u <= 0) return; for (const q of ['figures', 'five']) g(q, { color: ground, over: true, thick: HALO * thick, p: u }); for (const q of SCALE) g(q, { p: u }); };
}
/** the phone of the parents: first what covers the things behind it, then `then` in it, then its lines */
export function drawPhone(p: Pen, x: number, y: number, k: number, H: number, { lit = true, grown = 1 } = {}) {
  const B = plate('phone').x, w = B.box[2] * k, h = B.box[3] * k, b = B.band * k, r = B.radius * k, at = { m: [k, 0, 0, k, x - 6 * k, y - 6 * k], thick: 1 / k };
  p.free((l) => sheet(l, x, y, w + 6 * k, h, r, H + 6), NIGHT, true, true); if (lit) p.free((l) => sheet(l, x + b, y + b, w - 2 * b, h - 2 * b, r - b, H + 6), HOME, true, true);
  return () => { p.ink('phone', 'side', at, { p: grown }); p.ink('phone', 'phone', at, { p: grown }); };
}
export const level = (x0: number, x1: number, y: number, w = 5) => (l: { move: (x: number, y: number, w?: number) => { line: (x: number, y: number) => unknown } }) => { l.move(x0, y, w).line(x1, y); };
