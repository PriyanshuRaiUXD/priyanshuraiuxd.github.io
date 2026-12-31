import { basin, bend, box, car, chair, desk, disc, door, each, floor, hypot, limb, max, min, mix, oval, pane, person, PI, plant, rbox, rnd, sin, cos, shelf, Sheet, side, soft, swivel, TAU, tree, under, walks, walls, wc, wood, type Box, type P, type Pen } from './draft';

/* THE END OF THE CASE: four plans, one inside the other. The screen with one
   question, the desk with the telephone, a floor with two rooms, and a town
   that looks back. Measured in metres and computed; nothing is filled. */
export { PENS, type Box } from './draft';

/** a coiled cord from a to b */
const coil = (a: P, b: P, sag: number, turns: number, r: number): P[] => { const n = turns * 14, dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), nx = -dy / l, ny = dx / l; return Array.from({ length: n + 1 }, (_, i): P => { const u = i / n, e = min(1, u * 9, (1 - u) * 9), w = u * turns * TAU, s = sag * sin(PI * u), o = sin(w) * r * e + s, v = cos(w) * r * 0.62 * e; return [a[0] + dx * u + nx * o + (dx / l) * v, a[1] + dy * u + ny * o + (dy / l) * v]; }); };
/** a line of writing: a few strokes as long as words */
const words = (s: Sheet, x: number, y: number, w: number, seed: number, pen: Pen = 1, gap = 5) => { let u = x, k = seed; while (u < x + w) { const l = min(x + w - u, 10 + 26 * rnd(k++)); if (l > 4) s.line(pen, [[u, y], [u + l, y]]); u += l + gap; } };

/* ── 1 the screen, 30 cm ───────────────────────────────────────────────── */
function drawScreen() {
  const s = new Sheet(1, 0, 0);
  /* the pointer on the one button that asks a person to do something */
  s.body(3, [[1018, 500], [1018, 536], [1026, 529], [1032, 543], [1039, 540], [1033, 526], [1044, 526]], undefined, 1.6);
  s.line(6, bend([[366, 379], [1068, 379], [1068, 452]], 18)); s.body(3, rbox(782, 453, 316, 64, 8));
  /* a receiver in the button */
  s.body(2, soft([[804, 474], [812, 469], [820, 474], [820, 482], [824, 488], [832, 488], [840, 492], [840, 500], [832, 505], [820, 500], [808, 488]]), undefined, 1);
  /* the bills of the day: nearly all of them are the same as always */
  each(13, (i) => { const y = 92 + i * 42, on = i === 4; if (on) { s.line(3, [[330, y - 8], [26, y - 8]]).line(3, [[26, y + 34], [330, y + 34]]).line(3, [[26, y - 8], [26, y + 34]]); s.line(3, [[330, y - 8], [330, y + 34]]); } words(s, 66, y + 8, 90 + 70 * rnd(i + 3), i * 11 + 5, 2); words(s, 66, y + 20, 60 + 40 * rnd(i + 9), i * 7 + 50); s.line(2, [[316 - 34 - 22 * rnd(i + 20), y + 8], [316, y + 8]]); if (!on) { s.line(2, [[40, y + 13], [44, y + 18], [53, y + 7]]); if (i !== 3) s.line(0, [[36, y + 34], [320, y + 34]]); } else s.line(3, oval(46, y + 13, 5, 5, 18)); });
  s.line(1, [[330, 72], [330, 252]]).line(1, [[330, 294], [330, 640]]);
  /* what the machine checked: one folded line */
  s.line(1, [[366, 152], [1098, 152]]).line(1, [[366, 200], [1098, 200]]).line(2, [[370, 171], [376, 177], [370, 183]]);
  /* 41 payments since 2019, every one to the old account, and now this one */
  const X = (i: number) => 368 + i * 16.1, Y = 604; s.line(2, [[366, Y], [X(41) - 22, Y]]).line(1, [[X(41) - 18, Y], [X(41) - 12, Y]]).line(1, [[X(41) - 8, Y], [X(41) - 2, Y]]);
  each(41, (i) => { const h = 6 + 20 * rnd(i * 3 + 7) + (i % 6 === 2 ? 9 : 0); s.line(2, [[X(i), Y], [X(i), Y - h]]); s.line(0, [[X(i) + 2.4, Y], [X(i) + 2.4, Y - h + 2]]).line(0, [[X(i) + 4.4, Y], [X(i) + 4.4, Y - h + 4]]); }); s.line(3, oval(X(41) + 8, Y, 6.5, 6.5, 22)); each(8, (i) => s.line(1, [[X(i * 5.6), Y + 4], [X(i * 5.6), Y + 9]]));
  s.line(1, [[366, 546], [1098, 546]]).line(2, [[20, 72], [1180, 72]]); each(3, (i) => s.line(1, oval(44 + i * 17, 44, 5, 5, 16)));
  s.line(4, rbox(20, 16, 1160, 628, 9), true); each(4, (i) => s.line(0, [[24 + i * 2, 647 + i * 2.4], [1182 + i * 2, 647 + i * 2.4], [1182 + i * 2.4, 24]]));
  return s;
}

/* ── the building: 0, 0 is the upper left corner of drawing 3 ──────────── */
const K2 = 300, V2: P = [14.1, 4.52], K3 = 26, HER: P = [16.1, 4.86], HIM: P = [30.7, 20.5], SCREEN = 0.62;
export const HOLE2: Box = [(HER[0] - SCREEN / 2 - V2[0]) * K2, (HER[1] + 0.07 - V2[1]) * K2, SCREEN * K2, 0], HOLE3: Box = [V2[0] * K3, V2[1] * K3, (1200 / K2) * K3, 0];
const OUT = 2.7, IN = 23.1, PHONE: P = [16.99, 5.16];
const SOLID: Box[] = [[4, 4.4, 42, 4.76], [4, 20.6, 42, 20.96], [4, 4.4, 4.36, 20.96], [41.64, 4.4, 42, 20.96], [4.36, 10.2, 41.64, 10.34], [4.36, 13, 41.64, 13.14], ...[9.2, 13.4, 19.6, 24, 30.4, 35.4].map((x): Box => [x, 4.76, x + 0.14, 10.2]), ...[8.6, 12.4, 22.2, 27.2, 34].map((x): Box => [x, 13.14, x + 0.14, 20.6]), [8.74, 16.6, 12.4, 16.74]];
const NW: P[] = [[5.2, 2.8], [10.2, 2.4], [14.9, 2.5], [18, 1.2], [20.4, 2.8], [25, 2], [27.8, 2], [31.4, 3], [36.4, 4]], SW: P[] = [[5, 2.8], [9.6, 2], [13.4, 3.4], [17.8, 3.4], [23.2, 3], [28.3, 2], [31.3, 2], [35, 2.6], [38.4, 2.4]], ND: [number, boolean][] = [[8, true], [12.2, true], [18.3, true], [22.8, true], [24.6, false], [34.2, true], [36, false]], SD: [number, boolean][] = [[7.4, true], [9.2, false], [13.1, false], [20.8, true], [25.8, true], [28, false], [34.7, false]];
const HOLES: Box[] = [...NW.map(([x, w]): Box => [x, 4.4, x + w, 4.76]), ...SW.map(([x, w]): Box => [x, 20.6, x + w, 20.96]), ...ND.map(([x]): Box => [x, 10.2, x + 0.9, 10.34]), ...SD.map(([x]): Box => [x, 13, x + 0.9, 13.14]), [4, 10.9, 4.36, 12.4], [41.64, 10.9, 42, 12.4], [9.6, 16.6, 10.5, 16.74]];
function building(s: Sheet) {
  const f = s.k > 100; for (const [x, r] of ND) door(s, r ? x + 0.9 : x, 10.2, [r ? -1 : 1, 0], [0, -1]); for (const [x, r] of SD) door(s, r ? x + 0.9 : x, 13.14, [r ? -1 : 1, 0], [0, 1]);
  for (const [x, w] of NW) pane(s, x, 4.4, w, 0.36); for (const [x, w] of SW) pane(s, x, 20.6, w, 0.36); pane(s, 4, 10.9, 1.5, 0.36, true); pane(s, 41.64, 10.9, 1.5, 0.36, true);
  walls(s, SOLID.slice(0, 4), HOLES, 4, f ? 7 : 3.1); walls(s, SOLID.slice(4), HOLES, f ? 3 : 2, 0);
}
/** the telephone line out of her room, in metres */
const LINE_OUT: P[] = [[PHONE[0] + 0.04, PHONE[1] - 0.1], [PHONE[0] + 0.04, OUT], [52, OUT]], LINE_IN: P[] = [[52, IN], [HIM[0] - 0.95, IN], [HIM[0] - 0.95, 20.1]];

/** a letter tray, a cup, folders: what lies on her desk */
function onDesk(s: Sheet) {
  const [x, y] = HER;
  /* the receiver at her ear, and the cord */
  s.at(x + 0.125, y + 0.985, 0.32, () => { s.body(3, rbox(-0.036, -0.125, 0.072, 0.25, 0.034), () => { s.line(1, [[-0.02, -0.06], [-0.02, 0.06]]); s.line(1, [[0.02, -0.06], [0.02, 0.06]]); for (const m of [-1, 1]) s.line(1, oval(0, m * 0.09, 0.022, 0.022, 14)); }, 1.8); });
  s.top(6, coil([PHONE[0] - 0.02, PHONE[1] + 0.12], [x + 0.1, y + 1.095], -0.17, 24, 0.021), 0.012);
  person(s, x, y + 1.02, 0, { hair: 1, lean: 0.03, arms: [[[-0.2, 0.02], [-0.33, -0.19], [-0.13, -0.42]], [[0.2, 0.02], [0.4, -0.05], [0.2, -0.12]]] }); swivel(s, x, y + 1.08, 0);
  /* the telephone */
  s.at(PHONE[0], PHONE[1], 0.12, () => { s.body(3, rbox(-0.11, -0.11, 0.22, 0.23, 0.02), () => { each(12, (i) => s.line(1, rbox(-0.045 + (i % 3) * 0.045, -0.02 + floor(i / 3) * 0.03, 0.032, 0.02, 0.004, 1), true)); s.line(2, rbox(-0.09, -0.092, 0.06, 0.044, 0.01), true).line(2, rbox(0.03, -0.092, 0.06, 0.044, 0.01), true); s.line(1, rbox(-0.09, -0.015, 0.03, 0.09, 0.004, 1), true); }, 1.8).shade(rbox(-0.11, -0.11, 0.22, 0.23, 0.02), 0.1, 3.4); });
  s.line(6, bend([[x + 0.31, y + 0.3], [x + 0.56, y + 0.3], [PHONE[0] - 0.11, PHONE[1] + 0.03]], 0.04).slice(0, 14));
  /* the screen, folded flat into the plan: old number, new number, one button */
  const w = SCREEN, X = x - w / 2, Y = y + 0.07, c = w / 1200, q = (a: number, b: number): P => [X + a * c, Y + b * c]; s.line(6, [q(366, 379), q(1056, 379), q(1068, 391), q(1068, 452)]).line(2, rbox(...q(782, 453), 316 * c, 64 * c, 0.004), true); for (const b of [290, 356]) s.line(2, [q(366, b), q(800, b)]); each(12, (i) => s.line(1, [q(66, 100 + i * 42), q(190 + 90 * rnd(i), 100 + i * 42)])); s.line(1, [q(330, 72), q(330, 640)]).line(1, [q(20, 72), q(1180, 72)]).line(1, [q(366, 604), q(1100, 604)]); each(30, (i) => s.line(1, [q(370 + i * 24, 604), q(370 + i * 24, 590 - 14 * rnd(i))]));
  s.body(3, rbox(X, Y, w, w * 0.55, 0.008), undefined, 1.8); s.body(3, soft([[X, Y + 0.352], [x, Y + 0.36], [X + w, Y + 0.352], [X + w, Y + 0.366], [x + 0.09, Y + 0.386], [x - 0.09, Y + 0.386], [X, Y + 0.366]]), undefined, 1.4).body(2, rbox(x - 0.12, Y + 0.37, 0.24, 0.06, 0.02));
  /* keyboard and mouse */
  s.at(x - 0.03, y + 0.555, 0, () => s.body(2, rbox(-0.22, -0.06, 0.43, 0.125, 0.012), () => { each(4, (r) => each(14, (i) => s.line(1, rbox(-0.21 + i * 0.0292, -0.05 + r * 0.028, 0.022, 0.02, 0.003, 1), true))); }).shade(rbox(-0.22, -0.06, 0.43, 0.125, 0.012), 0.03, 3.4));
  s.body(2, soft([[x + 0.3, y + 0.5], [x + 0.332, y + 0.53], [x + 0.332, y + 0.59], [x + 0.3, y + 0.615], [x + 0.268, y + 0.59], [x + 0.268, y + 0.53]]), () => s.line(1, [[x + 0.3, y + 0.5], [x + 0.3, y + 0.54]]));
  /* a cup */
  s.at(x - 0.66, y + 0.5, 0.5, () => { s.body(2, limb([[0.045, 0], [0.085, 0.01], [0.06, 0.035]], [0.009, 0.009, 0.009]), undefined, 1.2); s.body(3, oval(0, 0, 0.05, 0.05, 30), () => { s.line(1, oval(0, 0, 0.042, 0.042, 28)); s.hatch(oval(0.004, 0.004, 0.036, 0.036, 24), 2.4); }); s.body(2, oval(0, 0, 0.09, 0.09, 36), () => s.line(1, oval(0, 0, 0.066, 0.066, 30))); s.shade(oval(0, 0, 0.09, 0.09, 30), 0.05, 3.2); });
  /* the printed bill, upside down in the tray */
  s.at(x - 1.05, y + 0.33, PI + 0.05, () => { s.body(2, box(-0.105, -0.148, 0.21, 0.297), () => { s.line(2, [[-0.085, -0.12], [0.0, -0.12]]).line(1, [[-0.085, -0.105], [-0.03, -0.105]]); each(6, (i) => s.line(1, [[-0.085, -0.05 + i * 0.016], [0.085 - 0.05 * rnd(i), -0.05 + i * 0.016]])); s.line(2, [[-0.085, 0.066], [0.05, 0.066]]).line(1, rbox(-0.095, 0.082, 0.19, 0.055, 0.004, 1), true).line(2, [[0.02, 0.122], [0.08, 0.122]]); s.line(1, [[-0.105, -0.05], [0.105, -0.05]]).line(1, [[-0.105, 0.05], [0.105, 0.05]]); }, 1.6); });
  s.at(x - 1.05, y + 0.33, 0, () => { s.body(2, rbox(-0.13, -0.175, 0.26, 0.35, 0.01), undefined, 1.4); s.shade(box(-0.13, -0.175, 0.26, 0.35), 0.08, 3.4); });
  /* folders, one on top of the other */
  each(4, (i) => s.at(x + 1.24, y + 0.34 + i * 0.012, 0.08 - i * 0.075, () => { s.body(i ? 2 : 3, [[-0.12, -0.16], [0.03, -0.16], [0.045, -0.18], [0.115, -0.18], [0.12, -0.16], [0.12, 0.165], [-0.12, 0.165]], i ? undefined : () => { s.line(1, rbox(-0.075, -0.05, 0.15, 0.06, 0.004, 1), true).line(1, [[-0.06, -0.03], [0.05, -0.03]]).line(1, [[-0.06, -0.012], [0.02, -0.012]]); }, 1.4); if (i === 3) s.shade(box(-0.12, -0.16, 0.24, 0.325), 0.12, 3.4); }));
  /* pen and note with a name on it */
  s.at(x - 0.52, y + 0.2, -0.5, () => s.body(2, rbox(-0.004, -0.07, 0.009, 0.14, 0.004, 1))); s.at(x - 0.52, y + 0.2, 0.12, () => { s.body(2, box(-0.05, -0.05, 0.1, 0.1), () => { s.line(1, [[-0.035, -0.022], [0.02, -0.022]]).line(1, [[-0.035, 0], [0.034, 0]]).line(1, [[-0.035, 0.02], [0.005, 0.02]]); }); s.shade(box(-0.05, -0.05, 0.1, 0.1), 0.012, 3); });
  /* the desk */
  const D = box(x - 1.3, y + 0.03, 2.72, 0.76); s.body(3, D, () => { each(9, (i) => { const v = y + 0.1 + i * 0.077; s.line(0, soft(Array.from({ length: 9 }, (_, k): P => [x - 1.3 + k * 0.34, v + 0.012 * sin(k * 1.3 + i * 2.1)]), false, 4)); }); }); s.shade(D, 0.74, 4.2);
}
function drawRoom() {
  const s = new Sheet(K2, V2[0], V2[1], [-300, -240, 1500, 900]);
  s.top(6, LINE_OUT.slice(0, 2), 0.01); onDesk(s); plant(s, 14.42, 6.2, 0.36, 5); s.shade(oval(14.42, 6.2, 0.2, 0.2), 0.6, 4);
  /* a second chair for whoever comes in, a cabinet with the files */
  s.at(17.62, 6.42, 2.5, () => chair(s, 0, 0, 0)); s.at(18.36, 4.86, 0, () => { s.body(3, box(-0.36, 0.02, 0.9, 0.46), () => { s.line(1, [[0.09, 0.02], [0.09, 0.48]]); each(5, (i) => s.body(2, box(-0.32 + i * 0.075, 0.07, 0.06, 0.32), () => s.line(1, box(-0.31 + i * 0.075, 0.12, 0.04, 0.1), true))); }); s.shade(box(-0.36, 0.02, 0.9, 0.46), 0.8, 4); });
  building(s);
  /* boards */
  each(20, (i) => { const v = 4.76 + i * 0.148; s.line(0, [[13, v], [20, v]]); each(5, (k) => { const u = 13 + ((i * 0.83 + k * 1.7) % 7); s.line(0, [[u, v], [u, v + 0.148]]); }); });
  return s;
}

/* ── 3 the floor, 30 m ─────────────────────────────────────────────────── */
const TREES: P[] = [[1.3, 1.6], [7.4, 1.2], [11.4, 1.4], [21.6, 1.1], [27.2, 1.3], [33.6, 1], [40.3, 1.3], [44.8, 5.4], [45.4, 9.6], [44.6, 15.6], [1.4, 8.2], [1.6, 14.8], [0.9, 19.4], [-2.8, 5], [-3.4, 11.6], [-2.4, 17], [48.6, 7.4], [49, 13.4], [48.4, 18.6]];
function drawFloor() {
  const s = new Sheet(K3, 0, 0);
  s.top(6, bend(LINE_OUT, 0.7), 0.12); s.top(6, bend(LINE_IN, 0.7), 0.12);
  /* she calls, he releases */
  const her = { hair: 1, arms: [[[-0.2, 0.02], [-0.33, -0.19], [-0.13, -0.42]], [[0.2, 0.02], [0.4, -0.05], [0.2, -0.12]]] as [P[], P[]] };
  s.body(5, box(PHONE[0] - 0.12, PHONE[1] - 0.12, 0.24, 0.26), undefined, 0.6); s.body(1, box(HER[0] + 1.1, HER[1] + 0.2, 0.26, 0.34)); s.body(1, box(HER[0] - 1.16, HER[1] + 0.2, 0.26, 0.34)); desk(s, [HER[0], HER[1] - 0.06], her, 2.5); desk(s, [HIM[0], HIM[1] + 0.06, PI], { hair: 2 }, 2.2);
  shelf(s, [13.62, 9.9, -PI / 2], 3.4); plant(s, 19.1, 5.4, 0.5, 4); chair(s, 17.7, 7.6, 2.4); shelf(s, [33.96, 14, PI / 2], 4.4); plant(s, 27.9, 20, 0.5, 9); chair(s, 29.4, 17.4, 0.6);
  /* a meeting that has nothing to do with it */
  { const m: P = [21.8, 7.4]; for (const [dx, dy, a, h] of [[-1.35, -0.8, PI / 2, 0], [-1.35, 0.5, PI / 2, 2], [1.35, -0.8, -PI / 2, 3], [1.35, 0.5, -PI / 2, 0], [0, 1.9, 0, 1]] as const) { person(s, m[0] + dx, m[1] + dy, a, { hair: h }); chair(s, m[0] + dx * 1.08, m[1] + dy, a); } each(4, (i) => s.at(m[0] + (i % 2 ? 0.34 : -0.34), m[1] - 0.8 + floor(i / 2) * 1.1, 0.2 * i, () => s.body(1, box(-0.11, -0.15, 0.22, 0.3)))); s.body(2, rbox(m[0] - 0.85, m[1] - 1.5, 1.7, 2.9, 0.3)); }
  /* the other rooms */
  for (const [x, h] of [[6.2, 0], [8, 3]] as const) desk(s, [x, 4.76], { hair: h }, 1.5); shelf(s, [4.36, 9.9, -PI / 2], 3.6); desk(s, [11.3, 4.76], { hair: 0 }, 1.8); plant(s, 9.9, 9.6, 0.42, 3); shelf(s, [13.4, 6.6, PI / 2], 2.6);
  for (const x of [25.7, 28.4]) desk(s, [x, 4.76], x > 26 ? { hair: 2 } : undefined, 1.7); for (const x of [25.9, 28.5]) desk(s, [x, 10.2, PI], { hair: x > 26 ? 1 : 0 }, 1.6); each(6, (i) => shelf(s, [31.2 + i * 0.72, 9.1, -PI / 2], 3.4, 0.4)); for (const x of [37, 39.4]) desk(s, [x, 4.76], { hair: 1 }, 1.7); desk(s, [41.64, 8.4, PI / 2], { hair: 0 }, 1.6);
  for (const x of [5.4, 7.2]) desk(s, [x, 20.6, PI], { hair: x > 6 ? 1 : 0 }, 1.5); shelf(s, [8.6, 14, PI / 2], 4);
  /* water, kitchen */
  for (const x of [9.5, 10.6, 11.7]) { wc(s, [x, 20.6, PI]); s.line(2, [[x - 0.55, 20.6], [x - 0.55, 19]]); } for (const x of [9.6, 10.6, 11.6]) basin(s, [x, 16.74]); s.body(2, box(8.74, 13.14, 0.6, 3.4), () => { s.line(1, rbox(8.82, 14, 0.42, 0.6, 0.06, 2), true); for (const y of [15.1, 15.5]) for (const x of [8.95, 9.15]) s.line(1, oval(x, y, 0.08, 0.08, 10)); }); disc(s, 11.3, 15, 0.42, 2); chair(s, 10.6, 15, PI / 2); chair(s, 11.3, 15.8, 0);
  /* the large room: people in fours */
  for (const [x, y] of [[14.7, 16.2], [18.3, 16.2]] as const) each(4, (i) => desk(s, [x + (i % 2) * 1.65, y + (i < 2 ? 0 : 0), i < 2 ? PI : 0], rnd(i + x) > 0.3 ? { hair: floor(rnd(i * 3 + x) * 4) } : undefined, 1.55)); plant(s, 13.2, 19.9, 0.5, 7); plant(s, 21.6, 14.2, 0.5, 2); shelf(s, [13.4, 20.6, PI], 0.1); each(3, (i) => chair(s, 15 + i * 2.4, 19.6, PI));
  /* stairs and lift */
  s.line(2, box(22.9, 14, 1.5, 5), true); each(16, (i) => s.line(1, [[22.9, 14.3 + i * 0.3], [24.4, 14.3 + i * 0.3]])); s.line(2, [[23.65, 18.7], [23.65, 14.5]]).line(2, [[23.45, 14.8], [23.65, 14.5], [23.85, 14.8]]); s.body(2, box(25.1, 14.4, 1.7, 1.7), () => s.line(1, [[25.1, 14.4], [26.8, 16.1]]).line(1, [[26.8, 14.4], [25.1, 16.1]]));
  for (const x of [35.9, 38.6]) desk(s, [x, 20.6, PI], x > 37 ? { hair: 3 } : undefined, 1.7); s.body(2, rbox(37.4, 15, 1.9, 1.1, 0.5), undefined, 1); for (const [x, y, a] of [[36.9, 15.5, PI / 2], [39.8, 15.5, -PI / 2], [38.3, 14.5, PI], [38.3, 16.6, 0]] as const) chair(s, x, y, a);
  walks(s, 14.6, 11.4, 1.4, 1); walks(s, 32.4, 12, -1.5, 2); walks(s, 23.6, 11.2, 1.7, 3); plant(s, 4.9, 10.75, 0.3, 6);
  building(s);
  /* outside */
  TREES.forEach(([x, y], i) => tree(s, x, y, 1.2 + 0.6 * rnd(i + 4), i + 2)); s.hide(box(4, 4.4, 38, 16.56), 0); const drop: P[] = [[42, 5.2], [42.8, 6], [42.8, 21.76], [4.8, 21.76], [4, 20.96], [42, 20.96]]; s.hatch(drop, 3.2);
  for (const [x, a] of [[8.4, 0], [14, PI], [37.4, 0]] as const) car(s, x, 25.6, a + PI / 2); s.line(2, [[-20, 24.2], [70, 24.2]]).line(1, [[-20, 24.36], [70, 24.36]]); each(40, (i) => s.line(1, [[-18 + i * 2.2, 27.4], [-17 + i * 2.2, 27.4]]));
  return s;
}

/* ── 4 the town, 3 km ──────────────────────────────────────────────────── */
/* The company and the supplier are the two corners, the line that runs there and back is the edge of the lids, the old town is the iris */
const K4 = 1.43; export const HOLE4: Box = [222, 312, (1200 / K3) * K4, 0];
const C: P = [604, 318], SUP: P = [926, 306], THIEF: P = [1082, 566], A0: P = [HOLE4[0] + HOLE4[2], HOLE4[1] + OUT * K4], B0: P = [HOLE4[0] + HOLE4[2], HOLE4[1] + IN * K4];
/** the upper lid (up = 1) and the lower one; g = how far outside the edge */
const lid = (up: number, g: number, from = 0, to = 1): P[] => { const a = up > 0 ? A0 : B0, b: P = [SUP[0] - 26, SUP[1] + (up > 0 ? -5 : 9)], h = up > 0 ? 186 : 138, w = g * 1.5, n = max(2, floor((to - from) * 52)); return Array.from({ length: n + 1 }, (_, i): P => { const t = mix(from, to, i / n), v = max(0, sin(PI * t)) ** (0.92 - min(0.3, g * 0.0009)), x = mix(a[0] - w, b[0] + w, t), y = mix(a[1], b[1], t); return [x, y - up * (h + g * 0.94) * v + (up > 0 ? 8 * sin(PI * 2 * t) : 0)]; }); };
function house(s: Sheet, x: number, y: number, w: number, h: number, a: number) { s.at(x, y, a, () => { const q = box(-w / 2, -h / 2, w, h); s.body(2, q, () => { s.line(1, [[-w / 2, 0], [w / 2, 0]]); s.hatch(box(-w / 2, 0, w, h / 2), 2.2); }, 1).shade(q, 9, 2.6); }); }
function drawTown() {
  const s = new Sheet(1, 0, 0, [-330, -110, 1530, 780], 1.6);
  s.top(6, lid(1, 0), 3.4); s.top(6, lid(-1, 0), 3.4);
  /* the words of the page need quiet ground */
  for (const [x, y, w] of [[178, 268, 92], [890, 246, 78], [1044, 588, 84]] as const) s.hide(box(x, y, w, 24), 0);
  /* the company, as in the drawing before */
  s.scale(HOLE4[0], HOLE4[1], K4, () => { walls(s, SOLID.slice(0, 4), HOLES, 3); walls(s, SOLID.slice(4), HOLES, 1); TREES.forEach(([x, y], i) => s.line(1, oval(x, y, 1.3 + 0.4 * rnd(i), 1.3 + 0.4 * rnd(i), 10))); s.hide(rbox(-1, -1, 47.5, 27, 2), 3); });
  /* the supplier: halls with saw-tooth roofs */
  s.at(SUP[0] + 6, SUP[1] + 2, 0.06, () => { s.body(3, box(-26, -20, 52, 26), () => { each(6, (i) => { s.line(2, [[-26 + i * 8.7, -20], [-26 + i * 8.7, 6]]); s.hatch(box(-26 + i * 8.7, -20, 4.2, 26), 2.1); }); }, 1).shade(box(-26, -20, 52, 26), 10, 2.6); s.body(2, box(-26, 11, 24, 13), () => s.line(1, [[-26, 17.5], [-2, 17.5]])); s.body(2, box(6, 11, 14, 14), () => s.hatch(box(6, 11, 14, 14), 2.4)); s.hide(rbox(-34, -28, 70, 60, 6), 1); s.line(1, rbox(-34, -28, 70, 60, 6), true); });
  /* the thief: one house at the edge, no line, no road */
  house(s, THIEF[0], THIEF[1] - 6, 19, 13, -0.3); wood(s, THIEF[0] + 44, THIEF[1] - 34, 34, 26, 12); wood(s, THIEF[0] - 42, THIEF[1] + 4, 20, 15, 3);
  /* the iris: a round old town, streets from its middle to the wall */
  const R = 116, pupil = 40; { each(16, (i) => s.line(i % 3 ? 1 : 2, oval(C[0], C[1], pupil - 2.4 - i * 2.3, pupil - 2.4 - i * 2.3, 44, i < 11 ? 0.2 - 2.2 : 0, i < 11 ? TAU - 2.9 : TAU))); each(56, (i) => { const a = (i / 40) * TAU; if (cos(a + 2.4) > 0.8) return; s.line(0, [[C[0] + cos(a) * 9, C[1] + sin(a) * 9], [C[0] + cos(a) * (pupil - 3), C[1] + sin(a) * (pupil - 3)]]); }); each(26, (i) => { const a = (i / 26) * TAU; s.line(1, oval(C[0] + cos(a) * (pupil + 5), C[1] + sin(a) * (pupil + 5), 3, 3, 8)); }); s.line(2, oval(C[0], C[1], pupil, pupil, 60)); s.hide(oval(C[0], C[1], pupil + 8.5, pupil + 8.5, 60), 0.6); }
  const inLid = (x: number, y: number) => { const t = (x - A0[0]) / (SUP[0] - 26 - A0[0]); if (t <= 0 || t >= 1) return false; const v = sin(PI * t); return y > mix(A0[1], SUP[1], t) - 186 * v ** 0.92 + 9 && y < mix(B0[1], SUP[1], t) + 138 * v ** 0.92 - 9; };
  each(4, (j) => { const r0 = pupil + 13 + j * 16.6, r1 = r0 + 12.6, n = [22, 30, 38, 46][j]!; each(n, (i) => { const a0 = ((i + 0.07 + 0.05 * rnd(i + j * 50)) / n) * TAU, a1 = ((i + 0.9) / n) * TAU, q: P[] = [...[0, 0.5, 1].map((t): P => [C[0] + cos(mix(a0, a1, t)) * r1, C[1] + sin(mix(a0, a1, t)) * r1]), ...[1, 0.5, 0].map((t): P => [C[0] + cos(mix(a0, a1, t)) * r0, C[1] + sin(mix(a0, a1, t)) * r0])]; if (i % 11 === j || !q.every((p) => inLid(p[0], p[1]))) return; s.body(1, q, () => { if (rnd(i * 3 + j) > 0.28) s.hatch(q, 2.2, (a0 + a1) / 2); else { const m: P = [C[0] + cos((a0 + a1) / 2) * ((r0 + r1) / 2), C[1] + sin((a0 + a1) / 2) * ((r0 + r1) / 2)]; s.line(0, oval(m[0], m[1], 2.6, 2.6, 8)); } }, 0.5); }); });
  each(72, (i) => { const a = (i / 72) * TAU, p = (r: number): P => [C[0] + cos(a) * r, C[1] + sin(a) * r]; if (inLid(...p(R + 6))) s.line(1, [p(R + 1), p(R + 5)]); }); { let cur: P[] = []; for (const p of oval(C[0], C[1], R, R, 120)) { if (inLid(p[0], p[1])) cur.push(p); else { if (cur.length > 1) s.line(2, cur); cur = []; } } if (cur.length > 1) s.line(2, cur); }
  s.hide(oval(C[0], C[1], R + 7, R + 7, 80), 0.5);
  /* the white of the eye: single houses and gardens along quiet streets */
  each(520, (i) => { const x = 310 + 580 * rnd(i * 5 + 1), y = 160 + 300 * rnd(i * 7 + 3); if (hypot(x - C[0], y - C[1]) < R + 16 || !inLid(x - 9, y - 7) || !inLid(x + 9, y + 7)) return; const a = (x < C[0] ? -1 : 1) * (C[1] - y) * 0.004; s.at(x, y, a, () => { if (rnd(i + 90) > 0.3) s.body(1, box(-4.4, -2.8, 8.8, 5.6), () => { s.line(0, [[-4.4, 0], [4.4, 0]]); s.hatch(box(-4.4, 0, 8.8, 2.8), 1.7); }, 1.2); else s.body(1, oval(0, 0, 3.1, 3.1, 9), undefined, 1); }); });
  each(9, (i) => { const f = (i - 4) / 5; for (const m of [-1, 1]) { const q: P[] = []; for (let k = 0; k <= 30; k++) { const u = k / 30, x = C[0] + m * mix(R + 10, 292, u), y = C[1] + f * 116 * (1 - u * 0.94) + 2; if (inLid(x, y)) q.push([x, y]); } if (q.length > 2) s.line(0, soft(q, false, 2)); } });
  /* woods, a river, and fields that lie around the lids like folds */
  wood(s, 130, 150, 92, 46, 5); wood(s, 1020, 116, 100, 44, 21); wood(s, 410, 574, 96, 34, 33); wood(s, -90, 420, 110, 70, 60); wood(s, 1330, 320, 96, 90, 71); wood(s, 760, 40, 60, 26, 83); wood(s, 176, 470, 44, 22, 90); wood(s, 700, 606, 40, 20, 15);
  const RIVER = soft([[-340, 236], [-160, 262], [20, 246], [120, 330], [190, 420], [320, 500], [480, 528], [640, 520], [800, 500], [930, 440], [1040, 420], [1180, 460], [1360, 440], [1540, 470]], false, 9), wide = (t: number) => 7 + 5 * t; for (const m of [-1, 1]) { s.line(2, side(RIVER, (t) => m * wide(t))); s.line(0, side(RIVER, (t) => m * 0.45 * wide(t))); } under(s, RIVER, wide, 2.4);
  /* the one road through both corners */
  for (const [a, b, y0, y1] of [[-340, 216, 322, 330], [966, 1540, 314, 320]] as const) { const q = Array.from({ length: 41 }, (_, i): P => [mix(a, b, i / 40), mix(y0, y1, i / 40) + 5 * sin(i * 0.32)]); for (const m of [-3.4, 3.4]) s.line(1, side(q, () => m)); s.hide([...side(q, () => 9), ...side(q, () => -9).reverse()], 0); }
  for (const up of [1, -1]) each(38, (k) => { const g = 13 + k * 9.6, road = k % 9 === 4; if (road) { const q = lid(up, g, -0.02, 1.02); for (const m of [-2, 2]) s.line(1, side(q, () => m)); under(s, q, () => 2, 0.4); return; } let t = -0.05 + 0.06 * rnd(k + 5); let i = 0; while (t < 1.05) { const field = floor(k / 3), l = 0.05 + 0.13 * rnd(field * 13 + i * 7 + (up > 0 ? 0 : 400)), keep = rnd(field * 5 + i * 3 + (up > 0 ? 70 : 500)) > 0.27; if (keep) s.line(k % 3 ? 0 : 1, lid(up, g, max(-0.05, t), min(1.05, t + l - 0.012))); t += l; i++; } });
  return s;
}

const PLANS = [drawScreen, drawRoom, drawFloor, drawTown];
export const plan = (i: number) => PLANS[i]!().d;
