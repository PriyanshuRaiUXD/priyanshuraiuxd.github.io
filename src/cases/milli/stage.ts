import { drawCup, drawTable, plate, type Eye, type Pen, type Sight } from './pen';
import { drawPhone, drawSyringe, level } from './syringe';
import { climb, disc, lensAt, lensGap, lensGold, syr, syrLook, T0 } from './move';
import { at, bottleGold, bottleLook, clamp, drop, DROP, eye, FALL, falling, FLOOR, GOLD, height, INK, levelIn, LINE, mix, NIGHT, opening, PLACES, rIn, SHINE, soft, step, thread } from './fluid';

/* THE BEDSIDE TABLE. One scene for the first three parts: the pour, the cup from
   the side, cup and syringe beside each other. Everything stands in the measures
   of the plates, `fit` says how they lie in this window: the bottle at the left
   edge, the table at the lower one. Times and places: draw/milli/STORY.md, 3. */
const WIDE = { W: 1440, H: 810, phone: [836, 280, 0.993], syr: [963.7, 1088.3], off: [0, 0.5], table: 'table', wood: 1440, half: { x: 846, k: 6.18 }, lens: 1, gap: [56, 24], places: PLACES.wide, /** where one holds: x, y, width, height */ hold: [380, 480, 240, 280] };
const SLIM: typeof WIDE = { W: 390, H: 844, phone: [212, 314, 0.993], syr: [339.7, 464.3], off: [-392, 34.5], table: 'table-s', wood: 520, half: { x: 290, k: 4.3 }, lens: 84 / 128, gap: [4, 2], places: PLACES.phone, hold: [0, 480, 212, 364] };

export interface Geo { W: number; H: number; phone: boolean; G: typeof WIDE; /** px for one unit, and where 0, 0 of the plates lies */ k: number; x: number; y: number; /** width of the window in units */ w: number; /** the later pictures stand in the middle: so far to the right */ ex: number; /** the wood is so many times wider */ wood: number; /** and the phone moves with its shadow */ dx: number; pour: Eye; side: Eye; half: Eye; /** lip of the bottle */ lip: [number, number]; /** middle of the lens */ lens: [number, number]; syr: ReturnType<typeof syr> | null }
export function fit(W: number, H: number, phone: boolean, /** lower edge of the words, px */ top: number, /** the lower edge is covered so far (the bar in a narrow window) */ foot = 0): Geo {
  const G = phone ? SLIM : WIDE, k = phone ? Math.min(W / G.W, Math.max((0.72 * W) / G.W, (H - top - 4) / 536)) : Math.min(W / 1200, (H - foot) / G.H, (H - foot - top + 10) / 536), y0 = H - foot - G.H * k, line = (468 + G.off[1]!) * k + y0, y = y0 + Math.floor(line) + 0.5 - line;
  const w = W / k, ex = (w - G.W) / 2, { pour, side, half } = G.places, wood = Math.max(1, (w - pour.x) / (G.wood - pour.x)), move = (e: Eye): Eye => ({ ...e, x: e.x + ex }), s = move(side), b = plate('bottle')?.x.lip ?? [492.3, 482.4], n = plate('syringe')?.x, l = plate('lens')?.x;
  return { W, H, phone, G, k, x: 0, y, w, ex, wood, dx: 512 * (wood - 1), pour, side: s, half: move(half), lip: [b[0] + 3.5 + G.off[0]!, b[1] + 12 + G.off[1]!], lens: (l ? lensAt(s, l) : [748 + ex, 584]) as [number, number], syr: n ? syr(n, { x: G.half.x + ex, y: half.y - G.half.k * (0.6 + T0 + 5 * n.mm), k: G.half.k }) : null };
}
/** a place of the plates on the glass */
export const px = (g: Geo, x: number, y: number): [number, number] => [g.x + g.k * x, g.y + g.k * y];
/** height of the golden line in the cup from the side */
export const sideLevel = (g: Geo, ml: number): number => at(g.side, 0, 0, height(ml))[1]!;

export interface Scene {
  /** ms since the drawings are there */ open: number; /** 0..1: the bottle leaves, the eye sinks, the lens, the syringe comes */ leave: number; sink: number; lens: number; half: number;
  /** ml in the cup and in the syringe */ ml: number; pull: number; /** degrees the bottle is tipped back */ tip: number;
  /** ms since the press, up to the floor */ press: number; pours: boolean; flow: number; /** how far the upper end of the thread has fallen */ cut: number; /** 0..1: the drop that waits, and its one breath */ drop: number; swell: number;
  /** on the board the golden line goes on past the lip: the bottle tips so that its syrup stays at that height */ keep?: boolean;
}
export function paintStage(p: Pen, g: Geo, s: Scene) {
  const { G } = g, c = (s.half > 0 ? eye(g.side, g.half, s.half) : eye(g.pour, g.side, s.sink)) as Eye, O = s.open < 900 ? opening(s.open) : null, [ox, oy] = G.off as [number, number], y5 = 468 + oy, [lx, ly] = g.lip, right = g.w + 5; p.view(g.k, g.x, g.y);
  drawTable(p, G.table, c, { grown: O?.table, wide: g.wood });
  const by = [ox - 620 * s.leave ** 2, oy - 150 * s.leave ** 2 + (s.keep && s.tip ? 468 - levelIn(plate('bottle').x, s.tip) : 0)], floor = at(c, 0, 0, s.ml > 0 ? height(s.ml) : FLOOR)[1]!, bow = s.half > 0.3, y0 = at(c, 0, 0, height(s.ml))[1]!;
  if (s.pours || (s.press > 0 && s.press < FALL)) p.free((l) => { if (s.pours) thread(l, [lx, ly - 12 + s.cut], floor, s.flow); else falling(l, [lx, ly - 12], s.press, floor); }, GOLD, false, !s.pours);
  /* the syringe draws itself behind the line that climbs into it */
  const S = g.syr, ml5 = s.pull * step(0.3, 1, s.half); let marks: (() => void) | null = null; if (S && s.half > 0) marks = drawSyringe(p, S, ml5, { p: step(0.08, 0.5, s.half) });
  /* the uppermost half millilitre, in both the same amount: solid gold */
  const same = clamp((s.half - 0.8) / 0.2); if (S && same > 0) p.free((l) => { const w = S.n.ri * S.k * same - 1, r = rIn(height(5)) * c.k * same - 1, a = Math.round(S.Y(ml5)) + 0.5, b = S.Y(Math.max(0, ml5 - 0.5)), d = at(c, 0, 0, height(4.5))[1]!; for (let y = a; y < b; y++) l.move(S.x - w, y, 1.7).line(S.x + w, y); for (let y = y0; y < d; y++) l.move(c.x - r, y, 1.7).line(c.x + r, y); });
  drawCup(p, c, s.ml, { each: G.places.each, dz: G.places.dz, near: G.places.near, x1: right, reach: s.half > 0 ? 1 : step(0.55, 1, s.sink), bend: bow, hit: s.pours ? lx : null }, { grown: O?.cup, line: () => { if (bow && S) p.free((l) => climb(l, c.x + 14 * c.k, y0, g.half.x + 17 * g.half.k + G.gap[0]!, S.x - S.n.wing * S.k - G.gap[1]!, S.Y(ml5), right), GOLD, true); } }); marks?.();
  if (s.leave < 1 && s.half <= 0) {
    const b = plate('bottle').x; if (!O || O.bottle > 0.5) p.free((l) => bottleGold(l, b, s.tip, by, { what: 'body' })); for (const q of plate('bottle').g) p.ink('bottle', q, bottleLook(s.tip, by), { p: O?.bottle });
    if (O && O.line < 1) p.free(level(-5, mix(-5, lx - 30, O.line), y5, LINE), GOLD, true); else p.free((l) => bottleGold(l, b, s.tip, by, { what: 'line', over: s.tip < 0.8 }), GOLD, true);
    const d = O ? O.drop : s.drop; if (d > 0.05 && s.leave <= 0) {
      const [x, y, z] = p.free((l) => drop(l, [lx, ly], { swell: s.swell, r: DROP.r * mix(0.2, 1, d), long: mix(26, DROP.long, d) }), GOLD, true, true) as [number, number, number], k = { m: [z, 0, 0, z, x - 40 * z, y - 40 * z], thick: 1.1 }, word = O ? O.word : step(0.7, 1, s.drop);
      p.ink('bits', 'shade', k, { color: NIGHT, over: true, p: word }); p.ink('bits', 'word', k, { color: NIGHT, over: true, p: word, thick: 0.95 }); p.ink('bits', 'light', k, { color: SHINE, over: true, thick: 1.2, p: word });
    }
  }
  if (s.sink < 0.5 && s.half <= 0 && plate('phone') && plate('syringe')) {
    const dy = 620 * step(0, 0.5, s.sink), [x, y, k] = G.phone as [number, number, number], X = x + g.dx, close = drawPhone(p, X, y + dy, k, g.H / g.k + 200, { lit: !O || O.phone > 0.6, grown: O?.phone }), n = plate('syringe').x, own = syr(n, { x: G.syr[0]! + g.dx, y: y5 + dy, k: 4.8 }), other = syr(n, { x: G.syr[1]! + g.dx, y: y5 + dy, k: 4.8 });
    const ahead = drawSyringe(p, own, 5, { ground: '#1b2744', p: O?.syringe, wet: !O || O.syringe > 0.7 }); p.ink('syringe', 'ghost', syrLook(other) as Sight, { p: O?.syringe }); close(); if (!O || O.line > 0.6) p.free(level(mix(right, X + 13, O ? clamp((O.line - 0.6) / 0.4) : 1), right, y5 + dy, LINE), GOLD, true); ahead();
  }
  if (s.lens > 0 && s.half <= 0 && plate('lens')) {
    const n = plate('lens').x, z = G.lens, m = g.lens, k = { m: [z, 0, 0, z, m[0] - 150 * z, m[1] - 150 * z], thick: 1 / z }; p.free((l) => disc(l, m[0], m[1], 139 * z * soft(s.lens)), NIGHT, true, true);
    if (s.lens >= 1) { p.free((l) => lensGold(l, n, s.ml, m, z)); if (s.ml < 5.05) p.free((l) => lensGap(l, n, m, z), INK); } p.ink('lens', 'wall', k, { p: s.lens }); p.ink('lens', 'rim', k, { p: s.lens });
  }
}
