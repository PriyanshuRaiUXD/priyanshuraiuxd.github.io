import { loadPlate, prepare } from '../../ui/ink';
import { Loose, pieces, rgb, type Lines, type M } from '../../ui/lines';
import { CUP_MARKS, cupGive, cupGold, cupLook, cupParts, GOLD, HALO, INK, NIGHT, parts, tableLook } from './fluid';

/* THE HAND THAT DRAWS. A plate is cut into its parts once (every part can then
   grow and move by itself) and drawn by the lines of ui/lines.ts. Whoever draws
   thinks in the measures of the plates (1440 x 810, on the phone 390 x 844);
   `view` says where that lies in the window. */
type Give = (x: number, y: number) => number;
interface Cut { /** the numbers of the thing */ x: any; g: string[]; part: Record<string, { d: Float32Array; n: number }> }
/** how far a point of a plate stands towards the viewer. Syringes bring theirs along (syringe.ts) */
export const GIVE: Record<string, (x: any) => (part: string) => Give> = { cup: () => cupGive };
const got = new Map<string, Cut>(), asked = new Map<string, Promise<void>>();
export const plate = (n: string) => got.get(n)!;
export const bring = (names: string[]) => Promise.all(names.map((n) => { let p = asked.get(n); if (!p) asked.set(n, (p = loadPlate(`/board/plates/milli-${n}.json`).then((f) => {
  const all = parts(f), x = (f as unknown as { x: unknown }).x, give = GIVE[n]?.(x), part: Cut['part'] = {}; for (const g of f.g) { const q = pieces(prepare(all[g]).s, give?.(g)); part[g] = { d: q.data, n: q.n }; } got.set(n, { x, g: f.g, part });
}, (e) => { asked.delete(n); throw e; }))); return p; }));

export interface Sight { m: number[]; shift?: number[]; spread?: number; thick?: number }
interface How { color?: string; p?: number; over?: boolean; thick?: number; alpha?: number }
/** pens keep their thickness; on an ordinary screen the lines of the syrup are a little stronger */
const PEN = 1.12; export const WET = typeof devicePixelRatio === 'number' && devicePixelRatio < 1.5 ? 1.45 : 1.15;
const colours = new Map<string, [number, number, number]>(), colour = (c: string) => { let v = colours.get(c); if (!v) colours.set(c, (v = rgb(c))); return v; }, loose = new Loose();
export class Pen {
  private nr = 0; private k = 1; private x = 0; private y = 0; private t = 1;
  constructor(readonly L: Lines) {}
  /** a new picture on a canvas of its own */
  begin(W: number, H: number) { this.L.size(W, H, Math.min(2, devicePixelRatio || 1)); this.L.clear(); this.nr = 0; return this; }
  /** k = px for one unit, (x, y) = where 0, 0 of the drawing stands. Smaller drawings keep a little more of their line */
  view(k: number, x = 0, y = 0) { this.k = k; this.x = x; this.y = y; this.t = k < 1 ? k ** -0.5 : k ** -0.2; return this; }
  private at(m: number[]): M { const k = this.k; return [k * m[0]!, k * m[1]!, k * m[2]!, k * m[3]!, k * m[4]! + this.x, k * m[5]! + this.y]; }
  /** one part of a plate */
  ink(n: string, part: string, look: Sight, { color = INK, p = 1, over, thick = 1, alpha }: How = {}) {
    const q = got.get(n)?.part[part]; if (p <= 0 || !q) return; const id = `milli-${n}.${part}`; if (!this.L.has(id)) this.L.set(id, q.d, q.n);
    this.L.draw(id, { m: this.at(look.m), shift: look.shift as [number, number] | undefined, spread: look.spread, thick: (look.thick ?? 1) * thick * PEN * (thick >= HALO ? 1 : this.t), color: colour(color), p: p >= 1 ? 2 : p, over, alpha });
  }
  /** lines that are new on every picture. `area` = something that covers (a cover, a drop): they are as large as they are drawn, lines keep a little more of their weight */
  free<T>(fill: (l: Loose) => T, color = GOLD, over = false, area = false): T { const l = loose.clear(), id = `milli-free${this.nr++}`, r = fill(l); if (l.n) { this.L.set(id, l.data, l.n, true); this.L.draw(id, { m: this.at([1, 0, 0, 1, 0, 0]), color: colour(color), over, thick: area ? 1 : this.t, least: 0.1 }); } return r; }
}

/** where the eye stands (fluid.ts) */
export interface Eye { k: number; x: number; y: number; e: number }
/** the cup and everything golden in it. The golden line runs through the plastic, the figures stand in front of it */
export function drawCup(p: Pen, c: Eye, ml: number, o: object, { grown = 1, line }: { grown?: number; /** more of the line, at the same depth */ line?: () => void } = {}) {
  const k = cupLook(c), P = cupParts(c) as Record<string, number>, wet = ml > 0; if (wet) p.free((l) => cupGold(l, c, ml, { ...o, what: 'body' }));
  for (const g in P) p.ink('cup', g, k, { p: P[g]! * grown }); if (wet) p.free((l) => cupGold(l, c, ml, { ...o, what: 'line' }), GOLD, true); line?.();
  for (const g of CUP_MARKS) { if (wet && g !== 'marks') p.ink('cup', g, k, { color: NIGHT, over: true, thick: HALO }); p.ink('cup', g, k, { p: grown }); }
}
/** `wide` = so many times wider than it was drawn: in a wide window the wood goes on to its edge */
export function drawTable(p: Pen, n: string, c: Eye, { grown = 1, wide = 1 } = {}) {
  const x = plate(n).x, k = tableLook(x, c), far = (l: Sight): Sight => ({ m: [l.m[0]! * wide, 0, 0, l.m[3]!, c.x - x.cup[0] * l.m[0]! * wide, l.m[5]!], thick: l.thick! / wide }), top = far(k.top), front = far(k.front), P = k.p as Record<string, number>;
  for (const g of ['back', 'g1', 'g2', 'g3', 'g4', 'joint']) p.ink(n, g, top, { p: P[g]! * grown }); for (const g of ['lip', 'face1', 'face2']) p.ink(n, g, front, { p: P[g]! * grown });
}
