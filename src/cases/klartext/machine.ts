import { loadPlate } from '../../ui/ink';
import { Loose, type M } from '../../ui/lines';
import { clamp, letters, mix, mul, push, sheet, to, upTo, wide, type Hand, type P, type Sheet } from './pen';

/* THE MACHINE, and everything it meets: the blade, the button with its bolt,
   the wheel of the months, key, switch and braille display, and one hand.
   World of the field: x along the text, y away from the reader, z up. */
export const AT: P = [150, 1185], EX: P = [0.97815, -0.15451], EY: P = [-0.20791, -0.72691], EZ = -0.66913;
export const LIFT = { case: 0, rail: 150, glass: 296, lid: 418, screws: 478, ring: 560, plates: 648 } as const;
export type Layer = keyof typeof LIFT;
export const IBAN = 'DE89 3704 0044 0532 0130 00', CUT = 22;
/** where a piece stands. Behind the 22nd there is a gap: that is where the blade stands, also in the closed machine */
export const SLOT = (i: number) => 30 + 31 * i + (i >= CUT ? 18 : 0);
/** a point of the world on the plate; k = how far the machine is taken apart */
export const W3 = (x: number, y: number, z: number, k = 0, layer: Layer = 'glass'): P => [AT[0] + EX[0] * x + EY[0] * y, AT[1] + EX[1] * x + EY[1] * y + EZ * z - LIFT[layer] * k - (layer === 'plates' ? 52 : 0)];

/* ── what has been loaded ──────────────────────────────────────────────── */
export type Name = 'field' | 'gate' | 'button' | 'hand' | 'month' | 'ways' | 'mini';
type Out = Record<string, P[][]>;
export const S = {} as Record<Name, Sheet>, O = {} as Record<Name, Out>; let places: Promise<void> | null = null;
const readPlaces = () => (places ??= (loadPlate('/board/plates/klartext-places.json') as unknown as Promise<Record<string, { out?: Out }>>).then((p) => { for (const [n, v] of Object.entries(p)) if (v.out) O[n as Name] = v.out; }).catch((e) => { places = null; throw e; }));
/* the raised pins, letter by letter: i, b, a, n */
const pins = (p: string, x: number) => (p === 'pinsup' ? `up${x < 945 ? 0 : x < 1000 ? 1 : x < 1060 ? 2 : 3}` : p);
export const need = async (...n: Name[]) => { await Promise.all([readPlaces(), letters(), ...n.map(async (k) => { S[k] = await sheet(k, k === 'ways' ? pins : undefined); })]); for (const k of n) O[k] ??= {}; };
export const have = (...n: Name[]) => n.every((k) => S[k] && O[k] !== undefined);

/** pens get relatively thinner the closer the camera comes */
export const pen = (z: number) => (z > 1 ? z ** -0.45 : 1);
/** a flat place in the world as a matrix: x to the right, y down */
const flat = (at: P, ex: P = EX, ey: P = EY): M => [ex[0], ex[1], -ey[0], -ey[1], at[0], at[1]];

/* ── the field ─────────────────────────────────────────────────────────── */
export interface Sort { c: string; /** world x of its left side */ x: number; down?: number; a?: number }
export const sorts = (s: string): Sort[] => [...s].slice(0, 27).map((c, i) => ({ c, x: SLOT(i) }));
export interface Machine {
  /** 0 closed, 1 as in the plate */ k?: number; /** focus ring, 0 down, 1 up */ ring?: number; /** the third plate, 0 hidden, 1 out */ err?: number; errText?: string;
  status?: number; statusText?: string; tick?: number; /** the long name plate instead of the short one */ name?: string; hintText?: string;
  row?: readonly Sort[]; gate?: number; gateUp?: number; /** on a small screen the blade is drawn larger, from its foot */ gateZ?: number; lost?: number; lostUp?: number; /** a second glass */ locked?: number; edge?: number; none?: readonly string[]; only?: readonly string[];
  /** how much of a part is drawn, how loud it is, and how far it is lifted out of the row */ grow?: (part: string) => number; tone?: (part: string) => number; up?: (part: string) => number; a?: number;
}
const full = () => 1, zero = () => 0;
export function machine(h: Hand, m: M, o: Machine = {}) {
  const { k = 0, ring = 0, err = 0, status = 0, row = [], gate = 0, gateUp = 0, gateZ = 1, lost = 0, lostUp = 0, locked = 0, edge = 1, none = [], only, grow = full, tone = full, up = zero, a = 1 } = o, F = S.field, X = O.field, Z = Math.hypot(m[0], m[1]), th = pen(Z), dn = (l: Layer) => LIFT[l] * (1 - k);
  const go = (n: string, dy: number, dx = 0, wipe = true, loud = 1, thick = 1) => { if (none.includes(n) || (only && !only.includes(n))) return; const u = grow(n), q = push(m, dx, dy); if (u <= 0) return; if (wipe) h.erase(X[n], q, clamp(u * 3) * loud); h.part(F, n, q, { a: a * loud * tone(n), u, thick: th * thick }); };
  const shadow = clamp(1 - k / 0.03); if (shadow > 0) go('shadow', 0, 0, false, shadow * 0.9);
  /* names. As long as there is no error, they stand one row nearer, and the third plate waits behind the machine */
  const back = 58 * (1 - k) * (1 - err), px = -EY[0] * back, py = dn('plates') - EY[1] * back, word = (t: string, x: number, y: number, size: number, w: number, u: number, dy = 0) => h.text(t, mul(push(m, px, py - LIFT.plates - 52 + dy), flat([AT[0] + EX[0] * x + EY[0] * y, AT[1] + EX[1] * x + EY[1] * y + EZ * 13.2])), size, w * th, { a, u });
  go('arms', py, px);
  if (o.name) { go('labelwide', py - up('label'), px); word(o.name, 56, 275, 21, 1.7, grow('labeltext'), -up('label')); } else { go('label', py - up('label'), px); go('labeltext', py - up('label'), px, false); }
  if (status > 0) { h.erase(X.status, push(m, px, py), clamp(status * 3)); h.part(F, 'status', push(m, px, py), { a, u: status, thick: th }); const t = o.tick ?? 0; if (o.statusText) word(o.statusText, t > 0 ? 288 : 262, 277, 17, 1.15, status); if (t > 0) { const q = push(m, px, py), T = (x: number, y: number): P => to(q, [AT[0] + EX[0] * x + EY[0] * y, AT[1] + EX[1] * x + EY[1] * y + EZ * 13 - LIFT.plates - 52]), A = T(258, 285), B = T(266, 278), C = T(281, 296); h.run(t < 0.4 ? [A, [mix(A[0], B[0], t / 0.4), mix(A[1], B[1], t / 0.4)]] : [A, B, [mix(B[0], C[0], (t - 0.4) / 0.6), mix(B[1], C[1], (t - 0.4) / 0.6)]], 2.4 * Z * th); } }
  go('hint', py - up('hint'), px); if (o.hintText) word(o.hintText, 56, 217.75, 18.5, 1.15, grow('hinttext')); else go('hinttext', py - up('hint'), px, false);
  if (err > 0 || k > 0) { go('error', py - up('error'), px); if (o.errText) word(o.errText, 56, 159.75, 18.5, 1.15, grow('errortext'), -up('error')); else go('errortext', py - up('error'), px, false); }
  const rd = dn('ring') + (1 - ring) * 52 * (1 - k) - up('ring'), heavy = 1 + 0.55 * ring * (1 - k);
  go('ringback', rd, 0, true, 1, heavy); go('case', 0);
  if (lost > 0) { h.erase(X.lost, push(m, 0, -lostUp), lost); h.part(F, 'lost', push(m, 0, -lostUp), { a: a * lost * tone('lost'), thick: th }); }
  const rl = dn('rail'); go('rail', rl);
  const sort = ({ c, x, down = 0, a: v = 1 }: Sort) => {
    if (v < 0.01) return; const d = x - SLOT(0), low = c === ' ', n = low ? 'space' : `type${1 + ((Math.round(d / 31) * 7 + 70) % 3)}`, q = push(m, EX[0] * d, EX[1] * d + rl - EZ * down); if (only && !only.includes('row')) return; const u = grow('row'); if (u <= 0) return;
    h.erase(X[n], q, v); h.part(F, n, q, { a: a * v * tone('row'), u, thick: th }); if (low) return; const w = wide(c, 27);
    h.text(c, mul(push(m, 0, -EZ * down - LIFT.rail * k), flat(W0(x + 15.3 - w / 2, 71.5, 62))), 27, 2.5, { a: a * v * tone('row'), u });
  };
  const list = [...row].sort((p, q) => q.x - p.x), wall = SLOT(CUT) - 12; for (const s of list) if (s.x >= wall) sort(s);
  if (gate > 0) small(h, larger(push(m, 0, rl - gateUp), gateZ), gate * a, tone('gate'), th);
  for (const s of list) if (s.x < wall) sort(s);
  go('glass', dn('glass'), 0, false); if (locked > 0) h.part(F, 'glass', push(m, 0, dn('glass') + 7 * EZ * locked), { a: a * locked, thick: th * 1.5 });
  go('lid', dn('lid') - up('lid'), 0, true, 1, edge); if (k > 0.02) go('shanks', dn('screws'), 0, false, clamp(k * 6)); go('heads', dn('screws') - up('lid')); go('ringfront', rd, 0, true, 1, heavy);
}
const W0 = (x: number, y: number, z: number): P => [AT[0] + EX[0] * x + EY[0] * y, AT[1] + EX[1] * x + EY[1] * y + EZ * z];
/** the same place, drawn k times as large from the foot of the gate */
export const larger = (m: M, k: number): M => (k === 1 ? m : mul(m, [k, 0, 0, k, 846 * (1 - k), 905 * (1 - k)]));
/** the small gate as it stands in the row */
export function small(h: Hand, m: M, a = 1, loud = 1, th = 1) { for (const n of ['gateback', 'blade', 'gate']) { h.erase(O.field[n], m, a); h.part(S.field, n, m, { a: a * loud, thick: th }); } }
/** one closed line around these shapes, d units outside of them */
export function around(shapes: readonly (readonly P[])[], d: number): P[] {
  const s = shapes.flat().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (v: P[]) => { const h: P[] = []; for (const p of v) { while (h.length > 1) { const a = h[h.length - 2]!, b = h[h.length - 1]!; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; }, q = [...half(s), ...half([...s].reverse())], cx = q.reduce((a, p) => a + p[0], 0) / q.length, cy = q.reduce((a, p) => a + p[1], 0) / q.length;
  const wide = q.map((p): P => { const l = Math.hypot(p[0] - cx, p[1] - cy) || 1; return [p[0] + ((p[0] - cx) / l) * d, p[1] + ((p[1] - cy) / l) * d]; }); return [...wide, wide[0]!];
}
/** the same around the small gate, for the moment it is found */
let ring: P[] | null = null;
export const aroundGate = (): P[] => (ring ??= around(O.field.gate!.concat(O.field.gateback!), 6));
/** which part of the opened machine lies under this point of the plate. Front first */
export const PARTS = ['label', 'hint', 'error', 'ring', 'lid', 'row', 'gate', 'glass', 'case'] as const; export type PartName = (typeof PARTS)[number];
export const SHAPES: Record<PartName, readonly string[]> = { label: ['label'], hint: ['hint'], error: ['error'], ring: ['ringfront', 'ringback'], lid: ['lid'], row: ['rail'], gate: ['gate', 'gateback'], glass: ['glass'], case: ['case'] };

/* ── the blade, large ──────────────────────────────────────────────────── */
const G = { at: [520, 640] as P, ex: [2.046, 1.195] as P, ey: [2.1941, -1.1143] as P, ez: -2.516, wheel: [4, -46, 26] as const, fall: 47 };
const turned = (o: P, ex: P, ey: P, a: number, up = 0): M => { const c = Math.cos(a), s = Math.sin(a), d = ex[0] * ey[1] - ey[0] * ex[1], i = [ey[1] / d, -ex[1] / d, -ey[0] / d, ex[0] / d] as const, p: P = [ex[0] * c + ey[0] * s, ex[1] * c + ey[1] * s], q: P = [ey[0] * c - ex[0] * s, ey[1] * c - ex[1] * s], A = p[0] * i[0] + q[0] * i[1], B = p[1] * i[0] + q[1] * i[1], C = p[0] * i[2] + q[0] * i[3], D = p[1] * i[2] + q[1] * i[3]; return [A, B, C, D, o[0] - A * o[0] - C * o[1], o[1] - B * o[0] - D * o[1] + up]; };
export const gatePoint = (x: number, y: number, z: number): P => [G.at[0] + G.ex[0] * x + G.ey[0] * y, G.at[1] + G.ex[1] * x + G.ey[1] * y + G.ez * z];
/** at = how many pitches the line still has to go, fall 0..1, drop = the five in front fall down */
export function blade(h: Hand, m: M, o: { at?: number; fall?: number; u?: number; a?: number; drop?: number }) {
  const { at = 0, fall = 0, u = 1, a = 1, drop = 0 } = o, P0 = S.gate, X = O.gate, Z = Math.hypot(m[0], m[1]), th = pen(Z);
  const go = (n: string, q: M = m, v = a, p = u) => { h.erase(X[n], q, v * clamp(p * 3)); h.part(P0, n, q, { a: v, u: p, thick: th }); };
  const sort = (c: string, i: number) => {
    const j = i - CUT + at, x = j * 31 - (j < 0 ? 18 * clamp(-j) : 0); if (x < -430 || x > 162) return; const d = i >= CUT ? drop * drop * 620 * (1 + 0.16 * (i - CUT)) : 0, v = a * clamp((162 - x) / 31) * (d > 560 ? 0 : 1), q = push(m, G.ex[0] * x, G.ex[1] * x + d), n = c === ' ' ? 'space' : 'type'; if (v < 0.01) return; const p = clamp(u * 1.4 - 0.2); if (p <= 0) return;
    h.erase(X[n], q, v); h.part(P0, n, q, { a: v, u: p, thick: th }); if (c === ' ') return; const w = wide(c, 27); h.text(c, mul(push(m, 0, d), flat(gatePoint(10.2 + x + 14.3 - w / 2, 9.5, 28), G.ex, G.ey)), 27, 3, { a: v, u: p });
  };
  go('rail'); go('back'); [...IBAN].forEach((c, i) => { if (i - CUT + at < 0) sort(c, i); }); go('blade', push(m, 0, -G.ez * G.fall * fall)); [...IBAN].forEach((c, i) => { if (i - CUT + at >= 0) sort(c, i); });
  go('front'); go('spring'); go('lever'); const c = gatePoint(...G.wheel), q = mul(m, turned(c, G.ex, G.ey, -(at * 2 * Math.PI) / 22)); go('wheel', q); const w = wide('22', 15); h.text('22', mul(q, flat(gatePoint(G.wheel[0] - w / 2, G.wheel[1] - 7.5, G.wheel[2]), G.ex, G.ey)), 15, 2.1, { a, u });
}

/* ── the button and the hand ───────────────────────────────────────────── */
export const BUTTON = { offset: [60, 885] as P, lift: 128, at: [90, 300] as P }, TIP: P = [96, 70];
/** a point of the button (in its own world) on its plate */
export const B3 = (x: number, y: number, z: number): P => [BUTTON.at[0] + EX[0] * x + EY[0] * y, BUTTON.at[1] + EX[1] * x + EY[1] * y + EZ * z];
export const TOUCH = B3(266, -75, 38);
/** what the cap covers on its plate, and one line `d` units outside of it: this is what can be pressed, and where the focus ring runs */
export const capShape = (d = 0): P[] => { const q = O.button?.cap?.[0]; if (!q || !d) return q ?? []; const n = q.length; let area = 0; q.forEach((p, i) => { const b = q[(i + 1) % n]!; area += p[0] * b[1] - b[0] * p[1]; }); const s = Math.sign(area), side = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(s * (b[1] - a[1])) / l, (-s * (b[0] - a[0])) / l]; }; return q.map((p, i): P => { const u = side(q[(i + n - 1) % n]!, p), v = side(p, q[(i + 1) % n]!), k = d / Math.max(0.5, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]; }); };
/** open 0..1: the cap is lifted off. press in units. bolt 1 = in its place, 0 = pulled out */
export function button(h: Hand, m: M, o: { open?: number; press?: number; bolt?: number; u?: number; a?: number; /** how loud the cap is: a locked one is pale */ cap?: number }) {
  const { open = 0, press = 0, bolt = 1, u = 1, a = 1 } = o, P0 = S.button, X = O.button, th = pen(Math.hypot(m[0], m[1])), go = (n: string, q: M, v = a) => { h.erase(X[n], q, clamp(u * 3) * v); h.part(P0, n, q, { a: v, u, thick: th }); };
  h.part(P0, 'shadow', m, { a: 0.9 * a, u, thick: th }); go('base', m); go('coil', m);
  const pale = o.cap ?? 1; if (open > 0.02 && bolt > 0) go('bolt', push(m, EX[0] * 330 * (1 - bolt), EX[1] * 330 * (1 - bolt)), a * clamp(bolt * 4)); { const q = push(m, 0, BUTTON.lift * (1 - open) - EZ * press); h.erase(X.cap, q, clamp(u * 3)); h.part(P0, 'cap', q, { a: a * pale, u, thick: th }); }
}
/** tip = where the finger touches, in px */
export function hand(h: Hand, tip: P, z: number, { a = 1, u = 1 }: { a?: number; u?: number } = {}) {
  const m: M = [z, 0, 0, z, tip[0] - TIP[0] * z, tip[1] - TIP[1] * z]; h.erase(O.hand.hand, m, clamp(u * 3) * a); for (const n of ['hand', 'nail', 'cuff', 'sleeve']) h.part(S.hand, n, m, { a, u });
}

/* ── the wheel of the months ───────────────────────────────────────────── */
const C = { at: [690, 470] as P, ex: [0.9613, -0.2285] as P, ey: [-0.2756, -0.7969] as P, ez: -0.5592, star: [118, 28], row: [148, 74, 0, -74, -148] };
export const month3 = (x: number, y: number, z: number): P => [C.at[0] + C.ex[0] * x + C.ey[0] * y, C.at[1] + C.ex[1] * x + C.ey[1] * y + C.ez * z];
const STAR: P[][] = [Array.from({ length: 241 }, (_, i): P => { const q = (i / 240) * 2 * Math.PI, d = ((q * 180) / Math.PI / 30 + 0.5) % 1, r = C.star[0]! * (0.7 + 0.3 * (1 - Math.abs(d - 0.5) * 2) ** 1.15); return month3(r * Math.cos(-q), r * Math.sin(-q), C.star[1]!); })];
export const TILES = ['3', '03', 'Mar', 'March', 'März'] as const;
export function calendar(h: Hand, m: M, o: { month: number; words: readonly string[]; pushed: readonly number[]; /** how much of each rod is there */ rod: readonly number[]; slide: number; hop: number; tone?: (row: number) => number; u?: number }) {
  const { month, words, pushed, rod, slide, hop, tone = full, u = 1 } = o, P0 = S.month, X = O.month, th = pen(Math.hypot(m[0], m[1])), a = ((month - 1) * Math.PI) / 6, G2 = (f: number, t: number) => clamp((u - f) / (t - f));
  const go = (n: string, q: M = m, p = 1, v = 1) => { h.erase(X[n], q, clamp(p * 3) * v); h.part(P0, n, q, { u: p, thick: th, a: v }); }, spin = (z: number, d = 0) => mul(m, turned(month3(0, 0, z), C.ex, C.ey, a, C.ez * d)), just = (n: string, q: M, p: number) => h.part(P0, n, q, { u: p, thick: th });
  go('base', m, G2(0, 0.4)); const bar = () => go('slide', push(m, C.ex[0] * slide, C.ex[1] * slide), G2(0.5, 0.7));
  const tile = (t: string, i: number) => { const r = C.row[i]! - 148, s = pushed[i]!, q = push(m, C.ey[0] * r + C.ex[0] * s, C.ey[1] * r + C.ex[1] * s), p = G2(0.55 + i * 0.05, 0.75 + i * 0.05); if (p <= 0) return; go('lever', q, p); if (rod[i]! < 1) h.erase([rodShape], q, 1 - rod[i]!); const w = wide(t, 25), k = Math.min(1, 92 / Math.max(1, w)), x = -593 - (w * k) / 2, y = 148 - 12.5 * k; h.text(t, mul(q, flat(month3(x, y, 22), C.ex, C.ey)), 25 * k, 2.5 * Math.max(0.7, k), { u: p, a: tone(i) }); }; words.forEach((t, i) => { if (rod[i]! < 1) tile(t, i); }); bar(); words.forEach((t, i) => { if (rod[i]! >= 1) tile(t, i); });
  just('star', spin(28, -6), G2(0.3, 0.55)); h.erase(STAR, spin(28), G2(0.3, 0.4)); just('star', spin(28), G2(0.3, 0.55)); go('hub', m, G2(0.45, 0.55)); go('jumper', hop ? mul(m, turned(JUMP, [1, 0], [0, 1], (-hop * 5 * Math.PI) / 180)) : m, G2(0.45, 0.6));
  go('rim', m, G2(0.1, 0.5)); just('grain', m, G2(0.2, 0.7)); just('teeth', spin(26), G2(0.3, 0.7)); just('names', spin(26), G2(0.4, 1)); go('index', m, G2(0.8, 0.9));
}
/** the rod between a tile and the slide */
const rodShape: P[] = [month3(-538, 160, 28), month3(-424, 160, 34), month3(-424, 136, 4), month3(-535, 136, 6)], JUMP: P = month3(-175, 40, 30);
export const INDEX: P = month3(390, 0, 38);

/* ── key, braille display, and the switch that went out ────────────────── */
const V = { at: [40, 540] as P, ex: [0.9703, -0.1098] as P, ey: [-0.2419, -0.4405] as P, ez: -0.891 };
export const ways3 = (x: number, y: number, z: number): P => [V.at[0] + V.ex[0] * x + V.ey[0] * y, V.at[1] + V.ex[1] * x + V.ey[1] * y + V.ez * z];
export const CELLS: P[] = [[924.7, 363.2], [984.8, 356.4], [1045, 349.5], [1105.2, 342.7], [1165.3, 335.9], [1225.5, 329.1], [1285.6, 322.3], [1345.8, 315.5]];
/** which outlines belong to which letter */
const PIN = [[4, 6], [3], [2], [0, 1, 5]];
export function ways(h: Hand, m: M, o: { key: number; /** 0..4, letters that stand */ up: number; grow: (what: 'key' | 'braille') => number }) {
  const P0 = S.ways, X = O.ways, th = pen(Math.hypot(m[0], m[1])), go = (n: string, p: number, d = 0, q: M = push(m, 0, d)) => { if (p <= 0) return; h.erase(X[n], q, clamp(p * 3)); h.part(P0, n, q, { u: p, thick: th }); }, K = o.grow('key'), B = o.grow('braille'), t = o.key * 30 * 0.891, foot = 518;
  go('base', K); go('keyhouse', K); const s = 1 - (o.key * 30) / 74; go('keyspring', K, 0, mul(m, [1, 0, 0, s, 0, foot * (1 - s)])); go('keystem', K, t); go('keycap', K, t);
  go('brbox', B); for (const n of ['reeds', 'routing', 'pinsdown'] as const) go(n, B); PIN.forEach((q, i) => { const v = clamp(o.up - i); if (B > 0 && v > 0) { h.erase(q.map((j) => X.pinsup![j]!), push(m, 0, 7 * (1 - v)), v); h.part(P0, `up${i}`, push(m, 0, 7 * (1 - v)), { a: v, thick: th }); } });
}
/** the switch stands with its whole foot on the golden line: the drawing is pushed upright by the slope of that foot (a shear, so every upright stays upright). Its own world: 0,0 = the middle of the foot, y up is less */
export const SWITCH = { wide: 314, high: 135 } as const;
const STAND: M = mul([1, -V.ex[1] / V.ex[0], 0, 1, -153.3, 0], [1, 0, 0, 1, -507.4, -487.2]);
export const switchShape = (d: number): P[] => around([...O.ways.swbase!, ...O.ways.swcap!], d).slice(0, -1).map((p) => to(STAND, p));
/* its spring: a wire that lies once flat on the floor and then winds up in five even turns until it ends under the cap. All turns are one shape, used five times */
const COIL = { x: 560, y: 17, foot: 12, top: 85, R: 14, r: 2.35, n: 5 } as const, RISE = (COIL.top - COIL.foot - 2 * COIL.r) / COIL.n;
/** the wire from angle a to b (in half turns): the way of its middle, and its two edges, seen from its foot */
const wire = (a: number, b: number, rise: number, n = 48) => {
  const at = (t: number): P => { const x = COIL.R * Math.cos(Math.PI * t), y = COIL.R * Math.sin(Math.PI * t); return [V.ex[0] * x + V.ey[0] * y, V.ex[1] * x + V.ey[1] * y + V.ez * rise * (t / 2)]; };
  const side = (d: number) => Array.from({ length: n + 1 }, (_, i): P => { const t = a + ((b - a) * i) / n, p = at(t), u = at(t - 1e-3), v = at(t + 1e-3), l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [p[0] - ((v[1] - u[1]) / l) * d, p[1] + ((v[0] - u[0]) / l) * d]; }); return { over: side(-COIL.r), under: side(COIL.r), shade: side(COIL.r * 0.42), band: [...side(-COIL.r), ...side(COIL.r).reverse()] };
};
const FLAT = [wire(0, 1, 0), wire(0.96, 2.04, 0)] as const, TURN = [wire(0, 1, RISE), wire(0.96, 2.04, RISE)] as const, winding = new Loose();
/** `there` 0..1: it winds itself up, turn by turn, and every turn hides only what lies behind it. down = how far the cap has come */
function spring(h: Hand, m: M, there: number, down: number) {
  if (there <= 0) return; const th = pen(Math.hypot(m[0], m[1])), w = Math.hypot(m[0], m[1]) * th, o = push(m, ...ways3(COIL.x, COIL.y, COIL.foot + COIL.r)), less = -down / COIL.n, l = winding.clear();
  /* pressed, a turn rises less: half 0 lies behind, half 1 in front */ const set = (k: number, half: 0 | 1): M => (k ? mul(o, [1, ((half ? 1 : -1) * V.ez * less) / (4 * COIL.R), 0, 1, 0, V.ez * ((k - 1) * (RISE + less) + (half ? 0.75 : 0.25) * less)]) : o), turn = (k: number) => ({ at: there * (COIL.n + 1) - k, s: k ? TURN : FLAT, back: set(k, 0), m: set(k, 1) });
  const run = (q: readonly P[], u: number, n: M, thick: number) => { const v = upTo(q, u); if (v.length < 2) return; const a = to(n, v[0]!); l.move(a[0], a[1], thick * w); for (let i = 1; i < v.length; i++) { const p = to(n, v[i]!); l.line(p[0], p[1]); } }, all = Array.from({ length: COIL.n + 1 }, (_, k) => turn(k)).filter((t) => t.at > 0);
  for (const t of all) { const u = clamp(t.at * 2); h.erase([t.s[0].band], t.back, u); run(t.s[0].over, u, t.back, 0.6); run(t.s[0].under, u, t.back, 0.6); } h.free(l);
  l.clear(); for (const t of all) { const u = clamp(t.at * 2 - 1); if (u <= 0) continue; h.erase([t.s[1].band], t.m, u); run(t.s[1].over, u, t.m, 1.15); run(t.s[1].under, u, t.m, 1.15); run(t.s[1].shade.slice(16, 44), u, t.m, 0.5); } h.free(l);
}
/** `there` 0..1: first the base is drawn, then the spring, then the cap. The other way round it goes back into nothing, last stroke first. `press` 0..1: 9 units down, then the contacts touch, and the line that is sent out begins there */
export function bigSwitch(h: Hand, at: M, there: number, press: number) {
  const P0 = S.ways, X = O.ways, m = mul(at, STAND), th = pen(Math.hypot(m[0], m[1])), down = 9 * press, L = (a: number, b: number) => clamp((there - a) / (b - a)), go = (n: string, p: number, q: M = m) => { if (p <= 0) return; h.erase(X[n], q, clamp(p * 3)); h.part(P0, n, q, { u: p, thick: th }); };
  go('swbase', L(0, 0.55)); spring(h, m, L(0.5, 0.68), down); go('swcap', L(0.6, 1), push(m, 0, down * 0.891)); if (press > 0.7 && there >= 1) h.gold([to(m, ways3(618, -1, 42)), to(m, ways3(664, -1, 47))], 3 * Math.min(1.2, Math.hypot(m[0], m[1])), { alpha: clamp((press - 0.7) * 4) });
}
