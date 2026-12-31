import { calm } from '../../ui/kit';
import { clamp, curve, mix, smooth, Way, type P } from './pen';

/* THE NIGHT AS NUMBERS. Everything here comes out of one small simulation
   (research/leitstand/plant.json, packed by draw/leitstand/data.py): 23 readings
   from two o'clock on, 53 alarms, and the places in the drawing. */
export type Tag = string;
export type Alarm = [s: number, tag: Tag, text: string, priority: 1 | 2 | 3, kind: 'c' | 'n', over: number | null, why: string];
interface File { s: number[]; order: Tag[]; name: Record<Tag, string>; unit: Record<Tag, string>; start: Record<Tag, number>; limit: Record<Tag, (number | null)[]>; dev: Record<Tag, number[]>; dev2: Record<Tag, number[]>; pdi: [number, number][]; alarms: Alarm[]; cross: Record<string, number>; covered: number[]; temp: Record<string, [number, number][]>; events: Record<string, [number, string][]> }
type Q = [P, P, P, P];
interface Places { lamps: Record<Tag, P>; flow: Record<string, P[]>; golden: P[]; covered: [number, number][][]; stir: { top: P }; room: { screens: Q[]; clock: { c: P; r: number }; person: P[] }; basket: { threads: [number, P[]][]; dial: { c: P; marks: Record<string, P> } }; walker: { foot: P; plant: P; torch: P; outline: P[] }; wheel_cooler: P }
export interface Night extends File, Omit<Places, 'covered'> { /** what the plant hides, as boxes */ boxes: Float32Array; ways: Record<string, Way>; thread: { band: number; way: Way }[]; /** the 42 alarms of the event */ event: Alarm[] }

/* the hours that matter, in seconds after two */
export const END = 7200, CLEAN = 4378, FIRST = 5916, HOT = 6636, STOPPED = 6133, SWAP = 4682, /** no flow any more: from here the zero of the strainer says nothing */ DARK = 6138, SINCE = 523, GOLDEN = 'PDI-101', SALT = 'AI-110', ROWS = 23, GI = 10;
let file: Promise<Night> | null = null; export let night: Night | null = null;
export const loadNight = () => (file ??= Promise.all(['night', 'places'].map((n) => fetch(`/board/plates/leitstand-${n}.json`).then((r) => r.json()))).then(async (got) => {
  await calm(); const [a, b] = got as [File, Places]; const box: number[] = [], { covered: hid, ...rest } = b;
  /* the way through the second sieve, the clean one that waits beside the first */
  b.flow.supplyB = [...b.flow.supply!.slice(0, 2), ...b.flow.spare!, ...b.flow.supply!.slice(10)];
  /* six units of air around everything, and nothing shows below the edge of the raster */
  hid.forEach((c, i) => { for (const [u, v] of c) box.push(i * 4 - 0.3, u - 6, i * 4 + 4.3, v > 396 ? 470 : v + 6); });
  return (night = { ...a, ...rest, boxes: new Float32Array(box), ways: Object.fromEntries(Object.entries(b.flow).map(([k, q]) => [k, new Way(q)])), thread: b.basket.threads.map(([band, q]) => ({ band, way: new Way(curve(q, 8)) })), event: a.alarms.filter((x) => x[0] >= FIRST && x[0] <= HOT) });
}));

const spot = (s: number[], v: number) => { let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m]! <= v) a = m; else b = m; } return [a, clamp((v - s[a]!) / (s[b]! - s[a]!))] as const; };
/** how far a reading has left its row at a second: 1 = its first alarm limit */
export const devAt = (n: Night, tag: Tag, s: number, second = false) => { const [i, k] = spot(n.s, s), d = (second ? n.dev2 : n.dev)[tag]!; return mix(d[i]!, d[i + 1]!, k) / 100; };
export const coveredAt = (n: Night, s: number) => { const [i, k] = spot(n.s, s); return mix(n.covered[i]!, n.covered[i + 1]!, k); };
/** the rule of the whole screen: a row that has gone a third of the way to its limit gets strong. 0 = thin, 1 = strong */
export const strong = (n: Night, tag: Tag, s: number, second = false) => { let m = 0; for (let q = 0; q <= 240; q += 48) if (s >= q) m = Math.max(m, Math.abs(devAt(n, tag, s - q, second))); return smooth(0.25, 0.325, m); };
/** the reading itself */
export function value(n: Night, tag: Tag, s: number, second = false) {
  const v = n.start[tag]!, L = [n.limit[tag]![1], n.limit[tag]![2]].filter((x): x is number => x !== null), up = L.find((x) => x > v) ?? 2 * v - L[0]!, dn = L.find((x) => x < v) ?? 2 * v - L[0]!, d = devAt(n, tag, s, second); return d >= 0 ? v + d * (up - v) : v + d * (v - dn);
}
export const said = (n: Night, tag: Tag, s: number, second = false) => { const u = n.unit[tag]!, v = value(n, tag, s, second), k = u === 'bar' ? 2 : /°C|mm|\/h|A$/.test(u) && Math.abs(v) < 100 && !/m³/.test(u) ? 1 : 0; return `${(Math.abs(v) < 0.5 * 10 ** -k ? 0 : v).toFixed(k)} ${u}`; };
export const clock = (s: number, sec = false) => { const v = Math.floor(s + 0.001), p = (x: number) => String(x).padStart(2, '0'); return `${p(2 + Math.floor(v / 3600))}:${p(Math.floor(v / 60) % 60)}${sec ? `:${p(v % 60)}` : ''}`; };
/** what an alarm says, without the code of the plant */
const PLAIN: Record<Tag, string> = { 'PI-102': 'too little pressure before the pumps', 'PDI-101': 'the sieve costs too much pressure', 'VI-103A': 'pump A shakes', 'VI-103B': 'pump B shakes', 'P-101A': 'pump A stopped', 'P-101': 'no pump left', 'II-103A': 'pump A stands still', 'II-103B': 'pump B stands still', 'PI-104': 'too little pressure in the water pipe', 'FI-105': 'too little cooling water', 'FI-208': 'too little water in the condenser', 'FI-204': 'too little water around the reactor', 'FI-301': 'too little water in the product cooler', 'TI-207': 'the gas is too warm', 'TI-301': 'the product is too warm', 'LI-101': 'the basin of the tower is too full', 'TI-205': 'the water around the reactor is too warm', 'TI-210': 'the seal of the stirrer is too warm', 'LI-203': 'the feed tank runs low', 'TIC-204': 'the reactor is 2 degrees too warm', 'TI-204': 'the reactor is too warm', 'AI-110': 'too much salt in the tower water', 'LI-302': 'the waste water pit is full' };
export const plain = (a: Alarm) => (a[1] === 'P-101B' ? (/START/.test(a[2]) ? 'pump B starts' : 'pump B stopped') : PLAIN[a[1]] ?? a[2].toLowerCase());
/** what is ringing at a second, one entry per place */
export function ringing(n: Night, s: number, list = n.alarms) { const on = new Map<Tag, number>(); for (const a of list) if (a[0] <= s && (a[5] === null || s < a[5])) on.set(a[1], a[0]); return on; }
/** water runs while a pump runs: 1 = as it should */
export const flowAt = (s: number) => 1 - smooth(6102, 6106, s) * (1 - smooth(6108, 6113, s)) - smooth(6132, 6138, s);

/* ── the rows of the sky ───────────────────────────────────────────────── */
/** far beyond its limit a row is pressed together, or it would leave the window */
export const press = (d: number) => { const a = Math.abs(d); return a < 1.2 ? d : Math.sign(d) * (1.2 + 1.1 * Math.tanh((a - 1.2) / 1.6)); };
/** places in the units of the plant: 20 to the minute, 90 to the limit */
export const rowY = (i: number, d = 0) => -143.3 + 16.67 * i - press(d) * 90 * (i === 1 ? 0.55 : 1);
export const X = (s: number) => s / 3;
/** the flood gets an own piece of every row, so that it can be pulled wide */
export const SPLIT = 6060;
export interface Sky { data: Float32Array; n: number; /** pieces of a row before and after the split */ row: { quiet: [number, number]; flood: [number, number] }[] }
const cubic = (a: number, b: number, c: number, d: number, t: number) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const skies: (Sky | undefined)[] = [];
/** the points of one row, finer where the readings stand far apart */
export function points(n: Night, i: number, second = false): [number, number][] {
  let d = (second ? n.dev2 : n.dev)[n.order[i]!]!; /* the golden row is drawn large: before the pumps stop it is taken from the finer file */ if (i === GI && !second) d = d.map((v, k) => (n.s[k]! < 6060 ? (n.pdi[k]![1] - 0.083) * 122.4 : v)); const out: [number, number][] = [[0, d[0]! / 100]];
  for (let k = 0; k < n.s.length - 1; k++) { const s0 = n.s[k]!, s1 = n.s[k + 1]!, m = s1 - s0 > 20 ? (s0 < SPLIT && i !== 1 ? 2 : 4) : s1 - s0 > 4 ? 3 : 1; for (let j = 1; j <= m; j++) out.push([mix(s0, s1, j / m), cubic(d[Math.max(0, k - 1)]!, d[k]!, d[k + 1]!, d[Math.min(d.length - 1, k + 2)]!, j / m) / 100]); }
  return out;
}
export function sky(n: Night, second = false): Sky {
  const old = skies[+second]; if (old) return old; const all = n.order.map((_, i) => points(n, i, second)), N = all.reduce((a, q) => a + q.length - 1, 0), data = new Float32Array(N * 9), row: Sky['row'] = []; let o = 0;
  all.forEach((q, i) => { const from = o; let cut = o; for (let k = 1; k < q.length; k++) { const [a, u] = q[k - 1]!, [b, v] = q[k]!; if (b <= SPLIT) cut = o + 1; data.set([X(a), rowY(i, u), X(b), rowY(i, v), 1, a / END, (b - a) / END, 0, 0], o * 9); o++; } row.push({ quiet: [from, cut], flood: [cut, o] }); });
  return (skies[+second] = { data, n: N, row });
}
/** the last minutes are drawn wider than the quiet ones: u = 0 not at all, 1 fully. Returns where a second lies, and back */
export function lens(u: number) { const q = mix(1, 0.46, u), f = mix(1, 7.1, u), a = X(SPLIT), b = a * q; return { q, f, at: (s: number) => (s <= SPLIT ? X(s) * q : b + (X(s) - a) * f), back: (x: number) => clamp(x <= b ? (x / q) * 3 : (a + (x - b) / f) * 3, 0, END), shift: b - a * f }; }
