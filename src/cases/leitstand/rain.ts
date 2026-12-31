import { INK, GOLD, clamp, mix } from './pen';
import { Loose } from '../../ui/lines';
import { DARK, devAt, END, press, points, SPLIT, strong, type Night } from './data';
import type { Scene } from './scene';

/* THE SKY ON THE PHONE. Time runs down, the way the thumb runs. Twelve rows
   hang like rain, right is the way to their limit, and the moon sinks. */
export const RAIN = ['PDI-101', 'PI-102', 'FI-105', 'PI-104', 'AI-110', 'VI-103A', 'TI-204', 'TI-205', 'TI-207', 'TI-301', 'FI-301', 'FI-204'];
/** these ring when they get too low */
const DOWN = new Set(['PI-102', 'FI-105', 'PI-104', 'FI-301', 'FI-204']);
interface Drops { data: Float32Array; n: number; row: { quiet: [number, number]; flood: [number, number] }[] }
const made: (Drops | undefined)[] = [];
/** x = share of the way to the limit, y = minutes */
function drops(n: Night, second: boolean): Drops {
  const old = made[+second]; if (old) return old; const all = RAIN.map((t) => points(n, n.order.indexOf(t), second)), N = all.reduce((a, q) => a + q.length - 1, 0), data = new Float32Array(N * 9), row: Drops['row'] = []; let o = 0;
  all.forEach((q, i) => { const k = (DOWN.has(RAIN[i]!) ? -1 : 1) * (RAIN[i] === 'AI-110' ? 0.55 : 1), from = o; let cut = o; for (let j = 1; j < q.length; j++) { const [a, u] = q[j - 1]!, [b, v] = q[j]!; if (b <= SPLIT) cut = o + 1; data.set([press(u) * k * 100, a / 60, press(v) * k * 100, b / 60, 1, a / END, (b - a) / END, 0, 0], o * 9); o++; } row.push({ quiet: [from, cut], flood: [cut, o] }); });
  return (made[+second] = { data, n: N, row });
}
/** made and handed over in a quiet moment, before it is needed */
export const ready = (sc: Scene, second: boolean) => { const id = second ? 'ls-rain2' : 'ls-rain', { L } = sc.h; if (!L.lost && !L.has(id)) { const D = drops(sc.n, second); L.set(id, D.data, D.n); sc.touch(id); } };
export interface Fall { /** second of the night, and where the moon stands */ s: number; y: number; /** px per minute, and for the flood */ min: number; wide?: number; /** first row, distance, width up to the limit */ x: number; gap: number; lim: number; a?: number; gold?: number; second?: boolean; row?: (i: number) => number; px?: number }
/** how far above the moon a second lies */
const above = (s: number, o: Fall) => { const w = o.wide ?? o.min, f = (q: number) => (Math.min(q, SPLIT) / 60) * o.min + (Math.max(0, q - SPLIT) / 60) * w; return f(o.s) - f(s); };
export const rainY = (s: number, o: Fall) => o.y - above(s, o);
export function rain(sc: Scene, o: Fall) {
  const { L } = sc.h, D = drops(sc.n, !!o.second), id = o.second ? 'ls-rain2' : 'ls-rain'; if (!L.has(id)) L.set(id, D.data, D.n); const p = clamp(o.s / END, 1e-6, 1), w = o.wide ?? o.min, k = o.lim / 100, y0 = rainY(0, o), y1 = rainY(SPLIT, o) - (SPLIT / 60) * w;
  const dash = !o.second && o.s > DARK; RAIN.forEach((g, i) => { if (!i) return; const b = (o.a ?? 0.62) * (o.row?.(i) ?? 1), u = strong(sc.n, g, o.s, o.second); one(i, mix(1.05, 2.2, u), mix(b, Math.min(1, b * 1.5), u), false); }); if (o.gold) one(0, o.px ?? 3.4, o.gold, true);
  function one(i: number, px: number, a: number, gold: boolean) { if (a < 0.01) return; const r = D.row[i]!, x = o.x + i * o.gap; for (const [q, m, y] of [[r.quiet, o.min, y0], [r.flood, w, y1]] as const) L.draw(id, { m: [k, 0, 0, m, x, y], color: gold ? GOLD : INK, alpha: a, p: gold && dash ? DARK / END : p, thick: px / k, from: q[0], to: q[1], over: gold }); if (gold && dash) { const l = loose.clear(), at = (y: number) => x + press(devAt(sc.n, RAIN[0]!, SPLIT + ((y - rainY(SPLIT, o)) / w) * 60)) * k * 100; for (let y2 = rainY(DARK, o) + 7; y2 < o.y; y2 += 14) l.move(at(y2), y2, px).line(at(y2 + 6), Math.min(o.y, y2 + 6)); sc.h.free(l, { color: GOLD, alpha: a, over: true }); } }
}
const loose = new Loose();
export { mix };
