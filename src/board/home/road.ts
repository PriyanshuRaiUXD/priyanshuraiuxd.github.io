import type { Pt, Way } from '../core/types';

/* The shape of the whole site: a question mark, 1 unit = 1 css px on a
   1440 x 810 artboard. The screens sit on its centre line, in story order.
   Its size belongs to four screens (start, two projects, me): from far away
   their names can still be read. With seven or more, R = 2600 gives them room. */
const R = 1800, FROM = 203, TO = -47, STEM_X = 0, STEM_TOP = 2350, STEM_END = 3310, BOW = 790;
const line: Pt[] = [];
{
  const rad = (d: number) => (d * Math.PI) / 180;
  for (let i = 0; i <= 260; i++) { const a = rad(FROM + ((TO - FROM) * i) / 260); line.push({ x: R * Math.cos(a), y: -R * Math.sin(a) }); }
  const p0 = line[line.length - 1]!, a = rad(TO), t = { x: Math.sin(a), y: Math.cos(a) };
  const p1 = { x: p0.x + t.x * BOW, y: p0.y + t.y * BOW }, p2 = { x: STEM_X, y: STEM_TOP - BOW }, p3 = { x: STEM_X, y: STEM_TOP };
  for (let i = 1; i <= 90; i++) {
    const u = i / 90, v = 1 - u;
    line.push({ x: v ** 3 * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u ** 3 * p3.x, y: v ** 3 * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u ** 3 * p3.y });
  }
  for (let i = 1; i <= 30; i++) line.push({ x: STEM_X, y: STEM_TOP + ((STEM_END - STEM_TOP) * i) / 30 });
}
const len: number[] = [0];
for (let i = 1; i < line.length; i++) len.push(len[i - 1]! + Math.hypot(line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y));
export const LENGTH = len[len.length - 1]!;
/** a point on the centre line, by distance from its start */
export function on(s: number): Pt {
  if (s <= 0) return line[0]!;
  if (s >= LENGTH) return line[line.length - 1]!;
  let a = 0, b = len.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (len[m]! <= s) a = m; else b = m; }
  const k = (s - len[a]!) / (len[b]! - len[a]!), p = line[a]!, q = line[b]!;
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
}
export const DOT: Pt = { x: STEM_X, y: 4350 };
/* wide enough that a narrow window never comes closer than 0.16: from nearer by, the line is not a question mark any more (engine.ts, `fan`) */
export const BOX = { x0: -4500, x1: 4500, y0: -R - 460, y1: DOT.y + 740 };
/** n screens along the question mark, the last one just above the end of the stem. On a slope they stand further
    apart than above or beside each other, so that from far away no two cards touch */
export function spread(n: number): number[] {
  const end = LENGTH - 600, walk = (k: number) => { const s = [0]; let a = on(0); for (let d = 0; s.length < n && d < LENGTH * 3; d += 10) { const b = d <= LENGTH ? on(d) : { x: a.x, y: DOT.y + d }; if (Math.max(Math.abs(b.x - a.x) / 1600, Math.abs(b.y - a.y) / 1520) >= k) { s.push(d); a = b; } } return s; };
  let lo = 0, hi = 9; for (let i = 0; i < 24; i++) { const k = (lo + hi) / 2, s = walk(k); if (s.length < n || s[n - 1]! > end) hi = k; else lo = k; }
  const s = walk(lo), f = end / s[n - 1]!; return s.map((v) => v * f);
}

/** the golden line crosses every screen from edge to edge; it turns around on every climb and fall, and goes straight on along the top */
export function ways(pos: Pt[]): ((y: number) => Way[])[] {
  let right = true;
  return pos.map((p, i) => {
    if (i) { const dx = p.x - pos[i - 1]!.x, dy = p.y - pos[i - 1]!.y; right = Math.abs(dx) > 1.6 * Math.abs(dy) ? dx > 0 : !right; }
    const d = right ? 1 : -1, a = right ? 0 : 180, last = i === pos.length - 1;
    const out = i ? 735 : 1000;      /* the first screen stands alone: there the line reaches the edges of very wide windows, too */
    return (y: number): Way[] => [[-out * d, y, a], [out * d, y, a], ...(last ? [[900 * d, y + 190, right ? 95 : 85], [420 * d, 560, right ? 172 : 8], [0, 900, 90]] as Way[] : [])];
  });
}
