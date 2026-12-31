import { bend, blob, box, car, chair, cos, disc, door, each, hill, limb, mix, oval, pane, person, PI, plant, rbox, rnd, Sheet, shelf, side, sin, soft, swivel, TAU, town, tree, under, walks, walls, wood, type Box, type P } from '../studigo/plan';

/* THE END: four plans, one inside the other. The golden line is the way of one
   value: out of the screen, to the person, out of the door, along the pipe. */
/** the strainer every ten minutes from two o'clock on (plant.json) */
const BAR = [0.079, 0.092, 0.11, 0.13, 0.158, 0.195, 0.248, 0.321, 0.433, 0.606, 0.886];
const bar = (u: number) => { const k = Math.min(BAR.length - 1.001, Math.max(0, u * (BAR.length - 1))), i = Math.floor(k); return mix(BAR[i]!, BAR[i + 1]!, k - i) - 0.08; };

/* ── 1 the desk, 30 cm ─────────────────────────────────────────────────── */
const K1 = 1700;
function hand(s: Sheet, x: number, y: number, a: number, m: 1 | -1) {
  s.at(x, y, a, () => {
    /* four fingers on the keys, then the thumb, the back of the hand and the sleeve */
    ([[-46, -52, -58, -118, -56, -158], [-16, -60, -18, -134, -16, -178], [14, -58, 18, -126, 22, -168], [42, -46, 52, -98, 58, -134]] as const).forEach(([a0, b0, a1, b1, a2, b2], i) => { const q: P[] = [[a0, b0], [a1, b1], [a2, b2]]; s.body(2, limb(q, i === 3 ? [16, 13.5, 11] : [18, 15.5, 12.5], 6), () => { s.line(1, soft([[a2 - 8, b2 - 1], [a2 - 7.5, b2 - 12], [a2, b2 - 15], [a2 + 7.5, b2 - 12], [a2 + 8, b2 - 1]], false)); for (const k of [-3, 3]) s.line(1, soft([[a1 - 10, b1 + k], [a1, b1 + k - 2.5], [a1 + 10, b1 + k]], false, 3)); }, 1.6); });
    s.body(2, limb([[-52, 40], [-86, -4], [-94, -52]], [22, 17, 13], 7), () => s.line(1, soft([[-101, -46], [-101, -58], [-94, -63], [-87, -58], [-87, -46]], false)), 1.6);
    s.body(3, soft([[-64, 10], [-62, -34], [-46, -62], [-14, -72], [18, -70], [46, -56], [60, -22], [58, 26], [44, 70], [40, 118], [-40, 118], [-46, 66]]), () => { ([[-44, -46, -26, 30], [-15, -56, -10, 34], [14, -54, 8, 34], [40, -40, 24, 30]] as const).forEach(([p, q, u, v]) => { s.line(1, soft([[p, q], [(p + u) / 2 + 2, (q + v) / 2], [u, v]], false)); s.line(1, oval(p + 1, q - 4, 9, 5, 12, PI, TAU)); }); s.line(0, soft([[-36, 84], [0, 78], [34, 84]], false)); }, 1.6);
    s.body(3, [[-50, 112], [50, 112], [64, 330], [-64, 330]], () => { for (const k of [118, 126]) s.line(1, soft([[-50, k], [0, k - 5], [50, k]], false)); each(5, (i) => s.line(1, soft([[-48 + i * 22, 150 + i * 8], [-40 + i * 22, 210], [-52 + i * 24, 300]], false))); });
  }, m);
}
function drawDesk() {
  const s = new Sheet(1, 0, 0, [-6, -6, 1206, 666], 2.4), SX = 318, SY = 34, SW = 572, SH = 330;
  hand(s, 470, 572, 0.1, 1); hand(s, 742, 572, -0.1, -1);
  /* the screen, set into the desk, with its 23 rows. One of them runs out of it */
  const gy = SY + 40 + 10 * 11.4, X = (u: number) => SX + 22 + u * (SW - 44) * 0.8, gold: P[] = [[-6, gy], [X(0), gy]]; for (let i = 0; i <= 60; i++) gold.push([X(i / 60), gy - bar(i / 60) * 66]); s.top(6, gold, 3); s.line(6, [[300, gy - 7], [289, gy], [300, gy + 7]]);
  s.body(4, rbox(SX, SY, SW, SH, 16, 8), () => { s.line(1, rbox(SX + 8, SY + 8, SW - 16, SH - 16, 10, 8), true); each(23, (i) => { if (i === 10) return; const y = SY + 40 + i * 11.4; s.line(1, Array.from({ length: 80 }, (_, k): P => { const u = k / 79; return [X(u), y + (i === 1 ? 6 * sin(k * 0.37) + 4 * sin(k * 0.83 + 1) : i === 9 ? bar(u) * 62 : 0.5 * sin(k * 1.7 + i * 2))]; })); }); const mx = X(1) + 16; s.body(2, oval(mx, SY + 26, 10, 10, 26), () => each(4, (i) => s.line(0, [[mx - 7, SY + 20 + i * 3.4], [mx + 1 + i, SY + 19 + i * 3.6]]))); }, 3);
  s.shade(rbox(SX, SY, SW, SH, 16), 14);
  /* the keyboard */
  s.body(3, rbox(296, 404, 616, 172, 12, 6), () => { each(5, (r) => { const n = [15, 14, 13, 12, 8][r]!, y = 416 + r * 30; let x = 308; each(n, (i) => { const w = r === 4 ? (i === 3 ? 228 : 48) : i === n - 1 ? 900 - x : 34 + (i === 0 ? r * 8 : 0); s.body(1, rbox(x, y, w, 24, 4, 3), undefined, 0.8); x += w + 5.4; }); }); }); s.shade(rbox(296, 404, 616, 172, 12), 10);
  /* a cup, and a notebook with a pen */
  s.body(3, oval(1062, 118, 72, 72, 80), () => { s.line(1, oval(1062, 118, 66, 66, 70)); s.line(2, oval(1064, 120, 54, 54, 60)); each(8, (i) => s.line(1, oval(1064, 120, 50 - i * 5.4, 50 - i * 5.4, 50, 0.4 + i * 0.24, 3.4 + i * 0.16))); }, 2); s.body(3, limb([[1120, 160], [1158, 186], [1166, 220], [1130, 222], [1094, 188]], [10, 9, 8, 9, 10], 8), undefined, 2); s.shade(oval(1062, 118, 72, 72, 30), 60);
  s.at(1100, 446, 0.5, () => s.body(2, [[-6, -130], [6, -130], [7, 104], [2.5, 128], [0, 137], [-2.5, 128], [-7, 104]], () => { s.line(1, [[-2, -126], [-2, 102]]).line(1, [[3, -126], [3, 102]]).line(2, [[-7, 48], [7, 48]]); each(9, (i) => s.line(1, [[-6, 58 + i * 4.4], [6, 58 + i * 4.4]])); }));
  s.at(972, 296, 0.06, () => s.body(3, rbox(0, 0, 216, 316, 7), () => { each(15, (i) => { s.body(2, oval(-1, 16 + i * 20.4, 7, 3.4, 12), undefined, 0.8); }); each(12, (i) => { s.line(1, [[26, 44 + i * 21], [200, 44 + i * 21]]); if (i < 6) { let x = 32; for (let k = 0; x < 180 - rnd(i) * 70; k++) { const w = 12 + rnd(i * 9 + k) * 22; s.line(1, Array.from({ length: 6 }, (_, j): P => [x + (j * w) / 5, 39 + i * 21 - 4 * rnd(i + k * 3 + j)])); x += w + 7; } } }); })); s.shade([[972, 296], [1188, 309], [1169, 624], [953, 611]], 14);
  for (let y = 6, i = 0; y < 664; y += 10 + 8 * rnd(i), i++) { const a = -20 + 260 * rnd(i + 5), b = 1230 - 260 * rnd(i + 9); s.line(0, Array.from({ length: 30 }, (_, k): P => { const x = mix(a, b, k / 29); return [x, y + 2.4 * sin(x / 170 + i * 0.7) + 1.2 * sin(x / 57 + i * 2)]; })); }
  return s;
}

/* ── 2 the control room, 3 m. 3 the plant, 30 m ────────────────────────── */
const K2 = 150, K3 = 26, HOME: P = [3.6, 16.2], C: P = [4, 4.7], AT = -0.18, SEAT: P = [C[0] + sin(AT) * 2.36, C[1] - cos(AT) * 2.36], SCREEN: P = [C[0] + sin(AT) * 3.16, C[1] - cos(AT) * 3.16];
const HOLE2: Box = [(SCREEN[0] - 0.355) * K2, (SCREEN[1] - 0.12) * K2, (1200 / K1) * K2, 0], HOLE3: Box = [HOME[0] * K3, HOME[1] * K3, 8 * K3, 0];
const arcOf = (r: number, a: number, b: number, n = 40): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [C[0] + sin(t) * r, C[1] - cos(t) * r]; });
const WALL: Box[] = [[0.2, 0.25, 7.8, 0.5], [0.2, 0.25, 0.4, 4.35], [7.6, 0.25, 7.8, 4.35], [0.2, 4.15, 7.8, 4.35]], OPEN: Box[] = [[0.9, 0.25, 7.1, 0.5], [7.6, 2.9, 7.8, 3.85]];
function room(s: Sheet) {
  const f = s.k > 100; s.at(HOME[0], HOME[1], 0, () => {
    person(s, SEAT[0], SEAT[1], AT, { hair: 2, lean: 0.06, arms: [[[-0.2, 0.02], [-0.31, -0.18], [-0.12, -0.52]], [[0.2, 0.02], [0.32, -0.18], [0.13, -0.5]]] }); swivel(s, SEAT[0] - sin(AT) * 0.08, SEAT[1] + cos(AT) * 0.08, AT);
    /* on the desk: the four screens, one keyboard for each pair of hands, the cup, the notebook, the lamp */
    if (f) { s.at(SCREEN[0] + 0.01, SCREEN[1] + 0.02, AT, () => { s.body(2, rbox(-0.18, 0.12, 0.36, 0.1, 0.01), () => each(4, (i) => s.line(1, [[-0.17, 0.138 + i * 0.022], [0.17, 0.138 + i * 0.022]]))); s.body(3, rbox(-0.17, -0.1, 0.34, 0.19, 0.012), () => each(8, (i) => s.line(1, [[-0.155, -0.082 + i * 0.022], [0.09, -0.082 + i * 0.022]]))); s.body(2, oval(0.29, -0.04, 0.042, 0.042, 22), () => s.line(1, oval(0.29, -0.04, 0.03, 0.03, 18))); s.at(0.3, 0.12, 0.1, () => s.body(2, box(-0.06, -0.05, 0.13, 0.18), () => each(5, (i) => s.line(1, [[-0.04, -0.02 + i * 0.03], [0.05, -0.02 + i * 0.03]])))); }); }
    [-0.5, -0.17, 0.16, 0.49].forEach((a) => s.at(C[0] + sin(a) * 3.42, C[1] - cos(a) * 3.42, a, () => { s.body(f ? 3 : 1, rbox(-0.29, -0.025, 0.58, 0.05, 0.02), undefined, 1); if (f) { s.body(1, rbox(-0.12, -0.1, 0.24, 0.13, 0.03), undefined, 1); s.line(1, limb([[0, -0.1], [0.06, -0.16], [0, -0.2]], [0.008, 0.008, 0.008], 4), true); } }));
    if (f) { const L: P = [C[0] + sin(0.74) * 3.2, C[1] - cos(0.74) * 3.2]; s.body(2, limb([[L[0], L[1]], [L[0] - 0.14, L[1] - 0.05], [L[0] - 0.24, L[1] + 0.03]], [0.012, 0.012, 0.012])); s.body(2, oval(L[0], L[1], 0.075, 0.075, 24), () => s.line(1, oval(L[0], L[1], 0.05, 0.05, 20))); }
    s.body(f ? 4 : 2, [...arcOf(3.62, -0.86, 0.86), ...arcOf(2.78, 0.86, -0.86)], f ? () => { s.line(1, arcOf(3.56, -0.85, 0.85)); s.line(1, arcOf(2.84, -0.85, 0.85)); for (const a of [-0.34, 0, 0.34]) s.line(1, [arcOf(3.56, a, a, 1)[0]!, arcOf(2.84, a, a, 1)[0]!]); } : undefined);
    swivel(s, 5.25, 2.95, 0.9);
    /* a table with papers, a shelf, hooks with helmet and torch, a plant, the clock on the wall */
    shelf(s, [0.4, 3.9, -PI / 2], 1.9, 0.36); if (f) { s.body(2, box(5.6, 3.96, 1.2, 0.05)); each(4, (i) => s.line(2, [[5.75 + i * 0.3, 3.96], [5.75 + i * 0.3, 3.88]])); s.body(2, oval(5.78, 3.76, 0.15, 0.12, 30), () => { s.line(1, oval(5.78, 3.76, 0.11, 0.09, 24)); each(3, (i) => s.line(1, [[5.72 + i * 0.06, 3.68], [5.72 + i * 0.06, 3.84]])); }); s.body(2, rbox(6.32, 3.7, 0.06, 0.18, 0.02), () => s.line(1, [[6.32, 3.75], [6.38, 3.75]])); s.body(3, oval(1.45, 4.1, 0.17, 0.035, 26)); }
    plant(s, 0.85, 1.05, 0.34, 6); plant(s, 7.15, 1.05, 0.3, 13); door(s, 7.6, 2.92, [0, 1], [-1, 0], 0.9);
    each(4, (i) => pane(s, 0.9 + i * 1.55, 0.25, 1.55, 0.25)); walls(s, WALL, OPEN, f ? 4 : 2, f ? 6 : 0);
    if (f) { for (let y = 0.55, j = 0; y < 4.15; y += 0.6, j++) s.line(0, [[0.4, y], [7.6, y]]); for (let x = 0.4; x < 7.6; x += 0.6) s.line(0, [[x, 0.5], [x, 4.15]]); }
  });
}
const H = (x: number, y: number): P => [HOME[0] + x, HOME[1] + y];
function drawRoom() {
  const s = new Sheet(K2, HOME[0], HOME[1], [-330, -190, 1530, 850]);
  s.top(6, bend([H(SCREEN[0] + 0.02, SCREEN[1] + 0.06), H(SEAT[0] + 0.04, SEAT[1] - 0.18)], 0.1), 0.022); s.top(6, bend([H(SEAT[0] + 0.2, SEAT[1] + 0.34), H(SEAT[0] + 0.5, 3.4), H(7.2, 3.4), H(9.4, 3.4)], 0.3), 0.022);
  room(s); s.at(HOME[0], HOME[1], 0, () => { for (const [x, y, r, n] of [[1.4, -0.45, 0.5, 2], [3.1, -0.6, 0.42, 5], [6.4, -0.5, 0.5, 9]] as const) tree(s, x, y, r, n); each(26, (i) => s.line(0, [[-3, -1.6 + i * 0.26], [0.1, -1.9 + i * 0.26]])); });
  return s;
}

/** the plant from above; the same things as in the engraving, in the same order from left to right */
const TOWER: P = [8.2, 7.4], SA: P = [13.1, 8.3], SB: P = [15.2, 8.3], PA: P = [18, 9], PB: P = [20.6, 9], REACTOR: P = [31.4, 7.4], TANK: P = [26.6, 8.6], RACK = 11.6;
function drawPlant() {
  const s = new Sheet(K3, 0, 0, undefined, 1.5), ring = (p: P, r: number, pen: 1 | 2 | 3 = 1) => s.line(pen, oval(p[0], p[1], r, r, 48));
  const way = bend([H(7.7, 3.4), [14.2, HOME[1] + 3.4], [14.2, 10], [SA[0], 10], SA], 0.7), pipe = bend([SA, [SA[0] + 0.9, SA[1]], [SA[0] + 0.9, 9.6], [23.6, 9.6], [23.6, RACK], [29.2, RACK], [29.2, REACTOR[1]], REACTOR], 0.5); s.body(6, oval(SA[0], SA[1], 0.24, 0.24, 20), undefined, 1.2); s.top(6, way, 0.12); s.top(6, pipe, 0.12);
  walks(s, 14.75, 15.3, -0.05, 2);
  /* the cooling tower: rings, the fan, its basin */
  s.body(3, oval(TOWER[0], TOWER[1], 1.7, 1.7, 64), () => { ring(TOWER, 0.24, 2); ring(TOWER, 1.55); each(6, (i) => s.at(TOWER[0], TOWER[1], (i / 6) * TAU, () => s.body(2, soft([[-0.06, -0.24], [-0.22, -0.8], [-0.26, -1.46], [0.12, -1.48], [0.16, -0.8], [0.06, -0.24]]), () => s.line(1, [[-0.02, -0.3], [-0.06, -1.42]]), 0.8))); }); s.body(2, oval(TOWER[0], TOWER[1], 2.5, 2.5, 72), () => { ring(TOWER, 1.9); ring(TOWER, 2.2); each(48, (i) => { const a = (i / 48) * TAU; s.line(1, [[TOWER[0] + cos(a) * 1.9, TOWER[1] + sin(a) * 1.9], [TOWER[0] + cos(a) * 2.45, TOWER[1] + sin(a) * 2.45]]); }); });
  /* two strainers, two pumps with their motors */
  for (const p of [SA, SB]) { s.body(2, oval(p[0], p[1], 0.62, 0.62, 36), () => { ring(p, 0.5); ring(p, 0.2); each(10, (i) => s.line(2, oval(p[0] + cos(i * 0.628) * 0.56, p[1] + sin(i * 0.628) * 0.56, 0.03, 0.03, 6))); }); }
  for (const p of [PA, PB]) { s.body(2, oval(p[0], p[1], 0.46, 0.46, 30), () => ring(p, 0.2)); s.body(2, rbox(p[0] + 0.5, p[1] - 0.32, 1.15, 0.64, 0.08), () => each(9, (i) => s.line(1, [[p[0] + 0.62 + i * 0.11, p[1] - 0.3], [p[0] + 0.62 + i * 0.11, p[1] + 0.3]]))); s.body(1, box(p[0] - 0.62, p[1] - 0.55, 2.5, 1.1)); }
  /* reactor with stirrer and jacket, condenser, feed tank */
  s.body(3, oval(REACTOR[0], REACTOR[1], 1.24, 1.24, 60), () => { s.at(REACTOR[0], REACTOR[1], 0.5, () => { s.body(2, rbox(-0.28, -0.28, 0.56, 0.56, 0.1), () => s.line(1, oval(0, 0, 0.16, 0.16, 16))); }); ring(REACTOR, 1.1); ring(REACTOR, 0.7); each(20, (i) => s.line(2, oval(REACTOR[0] + cos(i * 0.314) * 1.17, REACTOR[1] + sin(i * 0.314) * 1.17, 0.03, 0.03, 6))); }); s.body(2, oval(REACTOR[0], REACTOR[1], 1.6, 1.6, 64), () => ring(REACTOR, 1.42));
  s.body(2, rbox(33.2, 5, 3.2, 0.95, 0.4), () => { each(5, (i) => s.line(1, [[33.5 + i * 0.52, 5], [33.5 + i * 0.52, 5.95]])); s.line(2, [[33.55, 5], [33.55, 5.95]]).line(2, [[36.05, 5], [36.05, 5.95]]); }); s.body(2, oval(TANK[0], TANK[1], 0.95, 0.95, 44), () => { ring(TANK, 0.8); ring(TANK, 0.3); s.line(1, [[TANK[0] - 0.8, TANK[1]], [TANK[0] + 0.8, TANK[1]]]); });
  /* the pipe rack from above is a ladder */
  s.body(2, box(10.6, RACK - 0.55, 27.6, 1.1), () => { for (const y of [-0.34, -0.12, 0.12, 0.34]) for (const d of [-0.05, 0.05]) s.line(1, [[10.6, RACK + y + d], [38.2, RACK + y + d]]); each(15, (i) => s.line(1, box(11 + i * 1.88, RACK - 0.55, 0.16, 1.1), true)); });
  /* pipes of the plant, thin */
  for (const q of [[[10.7, 7.9], [12.5, 7.9]], [[12.5, 7.9], [12.5, 6.9], [15.2, 6.9], [15.2, 7.7]], [[33, 7.4], [38, 7.4], [38, 11.2]], [[31.4, 5.8], [31.4, 5.4], [33.2, 5.4]], [[27.6, 8.6], [29.8, 8.6]]] as P[][]) { const b = bend(q, 0.25); s.top(1, b, 0.1); s.line(1, side(b, () => 0.1)); s.line(1, side(b, () => -0.1)); }
  /* the product cooler stands behind a wall, with the product store */
  s.body(2, rbox(38.9, 15.4, 3.4, 1.15, 0.5), () => each(6, (i) => s.line(1, [[39.3 + i * 0.5, 15.4], [39.3 + i * 0.5, 16.55]]))); each(6, (i) => { const x = 33.6 + (i % 3) * 1.7, y = 18.3 + Math.floor(i / 3) * 1.8; s.body(2, oval(x, y, 0.7, 0.7, 30), () => s.line(1, oval(x, y, 0.56, 0.56, 26))); }); walls(s, [[31.8, 14, 43.6, 14.28], [31.8, 14, 32.08, 21.6], [43.32, 14, 43.6, 21.6], [31.8, 21.32, 43.6, 21.6]], [[36.4, 21.32, 39.2, 21.6], [31.8, 15.6, 32.08, 16.9]], 3, 2.8);
  room(s); s.at(HOME[0], HOME[1], 0, () => s.hide(box(0.2, 0.25, 7.6, 4.1)));
  /* its fence, its road, its cars and its trees */
  s.shade(oval(TOWER[0], TOWER[1], 2.5, 2.5, 40), 5, 3.4); s.shade(oval(REACTOR[0], REACTOR[1], 1.6, 1.6, 40), 3.4, 3.4); s.shade(box(31.8, 14, 11.8, 7.6), 3, 3.4); s.shade(box(HOME[0] + 0.2, HOME[1] + 0.25, 7.6, 4.1), 3, 3.4); s.shade(oval(TANK[0], TANK[1], 0.95, 0.95, 30), 2.4, 3.4);
  car(s, 17.8, 18.3, 0); car(s, 20.5, 18.3, PI); car(s, 28.6, 22.9, PI / 2); each(6, (i) => s.line(1, [[16.6 + i * 2.6, 16.4], [16.6 + i * 2.6, 20.4]]));
  const pad = (x: number, y: number, w: number, h: number) => { s.line(1, rbox(x, y, w, h, 0.4), true); s.hatch(box(x, y, w, h), 11, PI / 4); }; pad(11.9, 6.1, 10.8, 4.6); pad(24.9, 3.9, 13.6, 6.6);
  for (const y of [21.6, 24.3]) s.line(2, [[-14, y], [60, y]]); each(30, (i) => s.line(1, [[-13 + i * 2.4, 22.95], [-11.8 + i * 2.4, 22.95]])); s.line(2, rbox(1.4, 2.1, 43.6, 19.2, 0.6), true); each(42, (i) => { const x = 2 + i * 1.03; s.line(1, [[x, 1.95], [x, 2.25]]); });
  ([[1, 0.6, 1.2], [5.6, 0.2, 1.5], [12.4, 0.7, 1.1], [18.2, 0, 1.6], [24.6, 0.6, 1.2], [31, 0.1, 1.5], [38.2, 0.5, 1.3], [44.6, 0.2, 1.5], [-2, 7, 1.7], [-3, 14, 1.5], [47.6, 8, 1.6], [48.6, 16, 1.8], [-1.6, 19, 1.3], [16, 14.4, 0.7], [18.6, 14.4, 0.7], [21.2, 14.4, 0.7], [23.8, 14.4, 0.7]] as [number, number, number][]).forEach(([x, y, r], i) => tree(s, x, y, r, i * 5 + 2)); chair(s, 14.9, 20.2, 0.4); disc(s, 13.2, 20.1, 0.34);
  return s;
}

/* ── 4 the valley, 30 km. Four places where values move slowly ─────────── */
const K4 = 2.5, HOLE4: Box = [556, 300, (1200 / K3) * K4, 0];
const RIVER = soft([[-340, 470], [-180, 440], [-20, 402], [140, 418], [290, 452], [420, 448], [530, 420], [640, 424], [760, 458], [880, 450], [980, 396], [1090, 372], [1240, 392], [1400, 356], [1540, 350]], false, 9);
const ROADS: [P[], number][] = [[[[-340, 250], [-120, 262], [80, 268], [250, 290], [420, 270], [560, 286], [700, 276], [860, 258], [1010, 270], [1190, 250], [1380, 262], [1540, 240]], 2.6], [[[640, -120], [630, 20], [668, 130], [660, 230], [690, 300], [700, 420], [668, 520], [700, 620], [690, 780]], 2.6], [[[250, 290], [210, 390], [236, 540], [190, 660], [210, 780]], 1.6], [[[1010, 270], [1060, 380], [1050, 520], [1120, 640], [1110, 780]], 1.6], [[[420, 270], [400, 150], [440, 40], [410, -100]], 1.6], [[[860, 258], [900, 150], [870, 40], [900, -100]], 1.6]];
/** a small sky of five rows, and one golden one */
const strip = (s: Sheet, x: number, y: number, w: number, up: number) => { const g = Array.from({ length: 41 }, (_, i): P => [x + (i / 40) * w, y - up * bar(i / 40) * 26]); s.top(6, g, 2.4); s.body(2, rbox(x - 8, y - 26, w + 16, 46, 5), () => each(5, (i) => { if (i !== 3) s.line(1, [[x, y - 18 + i * 7.6], [x + w, y - 18 + i * 7.6]]); }), 3); };
function drawValley() {
  const s = new Sheet(1, 0, 0, [-330, -110, 1530, 780], 1.6), house = (x: number, y: number, w: number, h: number, a = 0, pen: 1 | 2 = 2) => s.at(x, y, a, () => s.body(pen, box(-w / 2, -h / 2, w, h), () => { s.line(1, [[-w / 2, 0], [w / 2, 0]]); s.hatch(box(-w / 2, 0, w, h / 2), 2.4); }, 1.4));
  /* the plant itself */
  s.scale(HOLE4[0], HOLE4[1], K4, () => { for (const [p, r] of [[TOWER, 2.5], [TOWER, 1.6], [SA, 0.6], [SB, 0.6], [REACTOR, 1.6], [REACTOR, 1], [TANK, 0.95]] as const) s.line(p === TOWER || p === REACTOR ? 2 : 1, oval(p[0], p[1], r, r, 26)); s.body(1, box(10.6, RACK - 0.55, 27.6, 1.1), () => each(14, (i) => s.line(1, [[12 + i * 1.88, RACK - 0.5], [12 + i * 1.88, RACK + 0.5]])), 0.6); s.body(2, box(31.8, 14, 11.8, 7.6), undefined, 0.6); s.body(2, box(HOME[0] + 0.2, HOME[1] + 0.25, 7.6, 4.1), undefined, 0.6); s.line(1, box(33.2, 5, 3.2, 0.95), true); const lot = rbox(1.4, 2.1, 43.6, 19.2, 0.6); s.line(1, lot, true).hide(lot, 3); });
  strip(s, 740, 356, 92, 1); s.line(1, [[672, 336], [728, 344]]);
  /* a waterworks: round basins beside the river */
  strip(s, 270, 356, 80, 0); [[150, 356], [186, 338], [180, 376], [218, 362]].forEach(([x, y], i) => { const r = i === 3 ? 13 : 16; s.body(2, oval(x!, y!, r, r, 34), () => { s.line(1, oval(x!, y!, r - 3, r - 3, 30)); s.line(1, [[x!, y!], [x! + cos(i + 0.6) * (r - 3), y! + sin(i + 0.6) * (r - 3)]]); s.line(1, oval(x!, y!, 2.4, 2.4, 8)); }, 1.6); }); house(152, 322, 26, 12, 0.1);
  /* a dairy: long halls and four tanks */
  strip(s, 1040, 118, 80, 0); house(930, 96, 60, 20, 0.12); house(938, 122, 60, 20, 0.12); house(990, 142, 26, 16, 0.12); each(4, (i) => { const x = 980 + i * 11, y = 98 + i * 1.3; s.body(2, oval(x, y, 4.6, 4.6, 16), undefined, 0.8); });
  /* a heating station: its chimney throws a long shadow */
  strip(s, 520, 598, 80, 0); house(420, 586, 48, 26, -0.08); house(456, 606, 24, 18, -0.08); s.body(2, oval(388, 578, 6.5, 6.5, 20), () => s.line(1, oval(388, 578, 3.6, 3.6, 14)), 1); s.hatch([[391, 584], [395, 574], [470, 640], [462, 648]], 2.6, 0.72); each(3, (i) => s.body(1, oval(412 + i * 17, 624, 6, 6, 18), undefined, 0.8));
  const wide = (t: number) => 9 + 6 * t; for (const [r, w] of ROADS) { const q = soft(r, false, 12); for (const m of [-w, w]) s.line(1, side(q, () => m)); under(s, q, () => w, 0.5); }
  for (const m of [-1, 1]) { s.line(2, side(RIVER, (t) => m * wide(t))); for (const k of [0.66, 0.32]) s.line(0, side(RIVER, (t) => m * k * wide(t))); } under(s, RIVER, wide, 2.5);
  town(s, 566, 214, 62, 0.05, 9); town(s, 60, 300, 56, 0.12, 44); town(s, 1080, 262, 56, -0.12, 81); town(s, 760, 560, 58, 0.2, 132); town(s, 300, 120, 44, -0.3, 170); town(s, -150, 300, 50, 0, 200); town(s, 1010, 560, 44, 0.1, 230);
  hill(s, 150, 130, 96, 68, 8, 2.2); hill(s, 1180, 520, 116, 80, 9, 4.6); hill(s, 60, 590, 104, 70, 7, 1.1); hill(s, 1290, 150, 100, 66, 7, 3.4); hill(s, -170, 90, 100, 70, 7, 5); hill(s, 780, 100, 84, 56, 7, 1.7);
  wood(s, 500, 76, 80, 44, 15); wood(s, 320, 560, 62, 44, 27); wood(s, 560, 680, 100, 36, 38); wood(s, 900, 350, 66, 34, 49); wood(s, 1300, 420, 80, 50, 63); wood(s, 850, 650, 84, 34, 78); wood(s, 1420, 640, 90, 60, 90); s.line(0, blob(980, 480, 40, 22, 5), true);
  const G = (i: number, j: number): P => { const x = -340 + i * 82 + 30 * (rnd(i * 17 + j * 53) - 0.5), y = -30 + j * 62 + 26 * (rnd(i * 23 + j * 13 + 5) - 0.5); return [x + 16 * sin(y / 90), y + 22 * sin(x / 170)]; }, L = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  s.crumb = 10; each(23, (i) => each(12, (j) => { const k = i * 19 + j * 97, v = [G(i, j), G(i + 1, j), G(i + 1, j + 1), G(i, j + 1)], [a, b, c, d] = (rnd(k) > 0.5 ? [v[1], v[2], v[3], v[0]] : v) as [P, P, P, P], n = 1 + Math.floor(rnd(k + 1) * 3), rest = rnd(k + 9) < 0.42; each(n, (m) => { const kind = rnd(k + m * 3 + 2), f = [L(a, b, m / n), L(a, b, (m + 1) / n), L(d, c, (m + 1) / n), L(d, c, m / n)] as [P, P, P, P], o = L(f[0], f[2], 0.5), h = f.map((p) => L(p, o, 2.2 / Math.hypot(p[0] - o[0], p[1] - o[1]))) as [P, P, P, P]; if (!rest && kind > 0.24) s.hatch(h, kind < 0.6 ? 6.4 : kind < 0.88 ? 4.8 : 3.6, Math.atan2(h[3][1] - h[0][1], h[3][0] - h[0][0])); }); }));
  return s;
}
export const HOLES = [HOLE2, HOLE3, HOLE4] as const, DRAW = [drawDesk, drawRoom, drawPlant, drawValley] as const;
