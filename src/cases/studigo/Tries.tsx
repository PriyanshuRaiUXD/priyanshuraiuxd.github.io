import type { CSSProperties } from 'react';
import { askedScenes, enter, gone, Shots } from './Asked';
import { corner, even, front, hows, lay, paint, part, ROW, SET, shots, tangle, warm, world, type P2, type Place, type Scene } from './acts';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { STORY } from './story';

/* THE TRIES OF 2026. This part takes over the square with the knot. Somebody pulls: the knot opens into one straight
   line, the doors come onto it one after the other, and the list draws itself row by row. Then the camera goes to the
   first door: a paper is handed out and no button fits. Then the months: three months back from the last day land on
   tomorrow, and the office changes its place. The day becomes a leaf of the calendar. Then the thread runs on to the
   bank, the blind comes down while the list ticks "Done", and the last version asks. */
const LIST = STORY.slice(8, 15), MINE = ['ws', 'ww', 'wt', 'g02', 'g02p', 't7', 't3', 'r7', 'qc', 'nc'] as const;
interface Both { scenes: Scene[]; from: (Pose | null)[]; ways: P2[][]; p: Pose[] }
const circle = (x: number, y: number, rx: number, ry: number): P2[] => Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (0.82 + (2 * i) / 40); return [x + rx * Math.cos(a), y + ry * Math.sin(a)] as const; });
function make(ph: boolean): Both {
  const L = lay(ph), w = !ph, R = ROW(L), away = gone(ph), W = L.W;
  /* b-do: the list, and the three doors on one line */
  const q = w ? { k: 0.62, xs: [712, 968, 1224], y: 690, sw: 40 } : { k: 0.335, xs: [66, 195, 324], y: 806, sw: 22 }, ly = q.y + 26 * q.k, list = w ? 'g02' : 'g02p', lp: Place = w ? [236, 262, 0.62] : [14, 210, 0.9];
  const line: Scene = { hall: front(q.xs[0]!, q.y, q.k), bank: front(q.xs[1]!, q.y, q.k), office: front(q.xs[2]!, q.y, q.k) };
  /* b-wrong: the counter, the two rows of buttons */
  const c = w ? { x: 150, y: 640, w: 440, u: 0.9 } : { x: 46, y: 440, w: 298, u: 0.62 }, tk = w ? 1.4 : 0.918, tx = w ? 780 : 16, ya = w ? 330 : 604, yb = w ? 560 : 738, ring: [number, number, number, number] = w ? [1053, 613.2, 100, 47] : [195, 772.9, 68, 33];
  /* b-order: the months */
  const T = w ? { a: 238, b: 1196, y: 412, d: 40, sc: 74, vw: 158, r: 12, up: 104, lk: 1.5 } : { a: 60, b: 290, y: 424, d: 22, sc: 40, vw: 66, r: 8, up: 112, lk: 1 }, g = T.a + T.d, W3 = (T.b - g) / 3;
  const arc: P2[] = Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [T.b - 4 - (T.b - g - 14) * u, T.y - 16 - T.up * 4 * u * (1 - u) * (1 + 0.25 * (u - 0.5))] as const; }), e = arc[14]!, f = arc[13]!, dl = Math.hypot(e[0] - f[0], e[1] - f[1]), hl = T.r * 2.3, tip: P2 = [e[0] + ((e[0] - f[0]) / dl) * 3, e[1] + ((e[1] - f[1]) / dl) * 3];
  const row = (i: number, o?: Place[4]) => front(R.xs[i]!, R.y, R.k, o);
  /* today: a leaf of the calendar between two doors */
  const D = w ? { k: 0.5, hx: 250, ox: 1190, y: 690, lx: 480, ly: 300, lw: 480, lh: 400, sw: 150, ew: 170 } : { k: 0.34, hx: 66, ox: 324, y: 800, lx: 60, ly: 250, lw: 270, lh: 330, sw: 96, ew: 110 }, a: P2 = w ? [D.lx + 50, D.ly + 100] : [D.lx + 22, D.ly + 62], b: P2 = w ? [D.lx + D.lw - D.ew - 46, D.ly + 190] : [D.lx + D.lw - D.ew - 20, D.ly + 190], dh: P2 = [D.hx, D.y - 50 * D.k], dof: P2 = [D.ox, D.y];
  /* c-do: the row with its tick, the bank and your hand with both papers · d-do: the question and what comes after "no" */
  const B = w ? { x: 920, y: 640, px: 1250, py: 586, pk: 0.8, pw: 98, r: [84, 372, 2.3] as Place } : { x: 60, y: 690, px: 300, py: 660, pk: 0.6, pw: 76, r: [22, 212, 1.15] as Place }, hold: Scene = { fan: [B.px, B.py, (B.pw * 1.06) / 150, 10], pass: [B.px, B.py, B.pw / 110, -7], bpass: [0, 0, 1, 0, { p: 0 }], hand: [B.px, B.py, B.pk] };
  const dk = w ? 1.56 : 0.95, qx = w ? 96 : 23, qy = w ? 266 : 216, nx = w ? 804 : 23, ny = w ? 284 : 530, ry = qy + 54 * dk + 8, press: P2 = [qx + 80 * dk, ry + 190 * dk], no: P2 = [qx + 220 * dk, ry + 178 * dk], dot: P2 = [nx + 26 * dk, ny + 54 * dk + 8 + 18 * dk];
  const off = w ? 2600 : 900, left = (pl: Place): Place => [pl[0] - off, pl[1], pl[2], pl[3], pl[4]], stay = { way: 0, wp: 0 };
  const today: Scene = { hall: front(D.hx, D.y, D.k), office: front(D.ox, D.y, D.k), gt: 1, cal: [D.lx, D.ly], gd: 1, day: [D.lx + D.lw / 2, D.ly + D.lh / 2, 6], sh: [a[0], a[1], D.sw / 150], env: [b[0], b[1], D.ew / 170] };
  const scenes: Scene[] = [
    { ...askedScenes(ph)[4]!, ...stay },
    { ...line, ...away, cor: 0, pv: 0, bg: 1, pa: [(q.xs[0]! + q.xs[1]!) / 2 - q.sw / 2, ly - q.sw * 1.1, q.sw / 40], pb: [(q.xs[1]! + q.xs[2]!) / 2 - q.sw / 2, ly - q.sw * 1.1, q.sw / 40], [list]: lp, wt: [w ? 507 : 43, L.H + 80, 0.3, 0, { p: 0 }], ww: [w ? 658 : 148, L.H + 80, 0.3, 0, { p: 0 }], ws: [w ? 808 : 254, L.H + 80, 0.3, 0, { p: 0 }], way: 1, wp: 1, wth: w ? 4.6 : 3.6, ...(ph ? { p0: 200, p1: 830 } : null) },
    { ...line, ...away, cor: 0, pv: 0, cam: 1, di: 0, rm: 1, cl2: 0, [list]: left(lp), t7: [tx, ya, tk], t3: [tx, yb, tk], ab: 1, take: [c.x + c.w * 0.74, c.y - 8, 0.62 * c.u], way: 3, wp: 1, wz: 1, wth: 4, ...(ph ? { p0: 187, p1: 812 } : null) },
    { hall: row(0), office: row(1), bank: row(2), ghost: row(3, { a: 0.28 }), ...away, cor: 0, pv: 0, rm: 1, rx: -off, cl2: 0, rg: 1, oa: 1, take: [c.x + c.w + 1500, c.y + 700, 0.62 * c.u], t7: [tx + 195 * tk, ya + 40 * tk, 0.02, 0, { p: 0 }], t3: [tx + 195 * tk, yb + 40 * tk, 0.02, 0, { p: 0 }],
      tl: [0, 0], m0: [g + W3 * 0.5, T.y, T.lk], m1: [g + W3 * 1.5, T.y, T.lk], m2: [g + W3 * 2.5, T.y, T.lk], visa: [T.b + T.r + 12, T.y - T.vw * 0.35, T.vw / 158, 0, { w: 158 / T.vw }], suit0: [T.a - T.sc * 0.92, T.y + T.sc * 0.74, T.sc / 150, 0, { w: 150 / T.sc }], day: [g, T.y, T.r / 12, 0, { w: 12 / T.r }], tx: 1, tv: 1, way: 6, wp: 1, wth: w ? 6 : 4.4, hd: 1, ...(ph ? { p0: 296, p1: 772 } : null) },
    { ...today, ...away, cor: 0, pv: 0, rm: 1, rx: -off, cl2: 0, take: [c.x + c.w + 1500, c.y + 700, 0.62 * c.u], /* the months go with their paper */ m0: [g + W3 * 0.5, T.y, T.lk, 0, { a: 0, p: 0 }], m1: [g + W3 * 1.5, T.y, T.lk, 0, { a: 0, p: 0 }], m2: [g + W3 * 2.5, T.y, T.lk, 0, { a: 0, p: 0 }], way: 7, wp: 1, wth: w ? 4.6 : 3.8, ...(ph ? { p0: 240, p1: 802 } : null) },
    { hall: left(today.hall as Place), office: left(today.office as Place), cal: left(today.cal as Place), gd: 1, day: left(today.day as Place), sh: left(today.sh as Place), env: left(today.env as Place), suit: away.suit!, ...hold, cor: 1, pv: 0, sb: [B.x, B.y], bl: 1, tick: 1, r7: B.r, way: 8, wp: 1, wth: w ? 4.6 : 3.8, ...(ph ? { p0: 188, p1: 780 } : null) },
    { ...away, cor: 0, pv: 0, sb: [B.x + (w ? 1800 : 800), B.y], bl: 1, tick: 0, fan: [B.px, B.py + 1000, (B.pw * 1.06) / 150, 10], qc: [qx, qy, dk], nc: [nx, ny, dk], press: [press[0], press[1], w ? 0.8 : 0.56], way: 9, wp: 1, wz: 1, wth: w ? 4.6 : 3.8, ...(ph ? { p0: 206, p1: 786 } : null) },
  ];
  const p = part(scenes), sw0 = w ? 124 : 84;
  const ways: P2[][] = [
    tangle(L, p[0]!, 1, [p[0]!.kx!, p[0]!.ky!], p[0]!.kr!, 1, 1),
    [[q.xs[0]! - 170 * q.k - 30, ly - 4 * q.k], [q.xs[0]! - 110 * q.k, ly], [q.xs[0]!, ly], [q.xs[1]!, ly], [q.xs[2]!, ly], [q.xs[2]! + 60 * q.k, ly]],
    /* round the stamp of the paper that is held out · round "I got a paper" · a small loop on the last day */
    circle(c.x + c.w * 0.34 - sw0 * 0.1 + sw0 * 0.68, c.y - (w ? 60 : 38) + sw0 * 0.09 - sw0 * 1.38 * 0.2, sw0 * 0.22, sw0 * 0.22), circle(...ring), circle(ring[0], ring[1], T.r * 0.95, T.r * 0.95), circle(T.b, T.y, T.r * 0.95, T.r * 0.95),
    [...arc.slice(0, 14), [tip[0] - ((e[0] - f[0]) / dl) * hl * 0.8, tip[1] - ((e[1] - f[1]) / dl) * hl * 0.8]],
    w ? [dh, [D.hx + 60, D.y - 4], [a[0] + D.sw * 0.3, a[1] + D.sw * 1.5], [a[0] + D.sw * 0.68, a[1] + D.sw * 1.1], [b[0] + D.ew * 0.2, b[1] + D.ew * 0.3], [b[0] + D.ew, b[1] + D.ew * 0.64], [D.ox - 50, D.y - 6], dof] : [dh, [dh[0] + 26, dh[1] - 110], [a[0] + D.sw * 0.4, a[1] + D.sw * 1.45], [a[0] + D.sw * 0.68, a[1] + D.sw * 1.1], [b[0] + D.ew * 0.2, b[1] + D.ew * 0.3], [b[0] + D.ew * 0.9, b[1] + D.ew * 0.66], [dof[0] - 4, dof[1] - 130], dof],
    w ? [[-30, 790], [260, 796], [640, 788], [B.x - 22, 794]] : [[-30, 828], [10, 826], [B.x - 16, 822]],
    w ? [no, [no[0] + 90, no[1] + 14], [nx - 130, dot[1] + 90], [nx - 60, dot[1] + 6], [nx - 2, dot[1]]] : [no, [no[0] + 70, no[1] + 6], [no[0] + 92, no[1] + 40], [no[0] + 60, ny - 26], [no[0] + 40, ny - 2]],
  ].map((l) => even(l as P2[]));
  const from: (Pose | null)[] = [null,
    /* the thread is the knot still · the list stands there, hidden */ enter({ wp: 1, [list]: [lp[0], lp[1], lp[2], 0, { p: 0 }], [`${list}:b`]: w ? 784 : 440 }),
    /* the row of buttons where it is in the list · your hand outside */ enter({ t7: w ? [236, 262 + 765 * 0.62, 0.62] : [94, 600, 0.45], t3: [tx, ya, tk, 0, { p: 0 }], take: [c.x + c.w + 500, c.y + 620, 0.62 * c.u] }),
    /* the doors wait unseen in the row, the office in the fourth place · suitcase and months above their places */ enter({ hall: row(0, { p: 0 }), bank: row(2, { p: 0 }), office: row(3, { p: 0 }), suit0: [T.a - T.sc * 0.92, T.y + T.sc * 0.74 - 70, T.sc / 150, 0, { w: 150 / T.sc, p: 0 }], m0: [g + W3 * 0.5, T.y - 96, T.lk, 0, { a: 0 }], m1: [g + W3 * 1.5, T.y - 96, T.lk, 0, { a: 0 }], m2: [g + W3 * 2.5, T.y - 96, T.lk, 0, { a: 0 }], tx: 0, tv: 0, hd: 0 }),
    /* paper and envelope above the leaf */ enter({ sh: [a[0], a[1] - 130, D.sw / 150, -14, { a: 0 }], env: [b[0], b[1] - 130, D.ew / 170, 10, { a: 0 }] }),
    /* the bank outside on the right, your hand below, the row outside on the left and not ticked yet */ enter({ sb: [B.x + (w ? 1800 : 800), B.y], fan: [B.px, B.py + 1000, (B.pw * 1.06) / 150, 10], pass: [B.px, B.py + 1000, B.pw / 110, -7], hand: [B.px, B.py + 1000, B.pk], r7: [B.r[0] - (w ? 2000 : 800), B.r[1], B.r[2]], tick: 0, bl: 0 }),
    /* the question card waits behind the row: only the row shows · the finger outside · the next card hidden */ enter({ qc: [qx, qy, dk, 0, { p: 0 }], 'qc:t': 54 + 8 / dk, 'qc:b': 120, nc: [nx, ny, dk, 0, { p: 0 }], 'nc:b': 250, press: [press[0] - (w ? 900 : 420), press[1] + 760, w ? 0.8 : 0.56] }),
  ];
  /* the row of c-do ends where the same row stands in the card of the question */
  (scenes[6] as Scene).r7 = [qx, ry - 4 * dk, dk, 0, { p: 0 }]; const p2 = part(scenes);
  return { scenes, from, ways, p: p2 };
}
const memo = new Map<string, Both>();
const all = (ph: boolean) => { const key = `${ph}${world.order.join('')}`; let m = memo.get(key); if (!m) memo.set(key, (m = make(ph))); return m; };
export const triesScenes = (ph: boolean) => all(ph).scenes, triesWays = (ph: boolean) => all(ph).ways;
const io = (u: number) => { const v = u < 0 ? 0 : u > 1 ? 1 : u; return v * v * (3 - 2 * v); }, lin = (t: number, a: number, d: number) => Math.max(0, Math.min(1, (t - a) / d));
const HOWS: How[] = [{},
  /* somebody pulls: the knot opens into one line · the doors come onto it one after the other · the two papers · (the list: fx) */
  { tg: [0, 1], way: [100, 1000], wth: [100, 1000], pv: [0, 300, 'l'], tree: [0, 300, 'l'], lamp1: [0, 300, 'l'], lamp2: [0, 300, 'l'], house: [0, 300, 'l'], suit: [0, 500, 'i'], pass: [0, 500, 'i'], hand: [0, 500, 'i'], 'bpass.p': [0, 200, 'l'], wt: [0, 450, 'i'], ww: [50, 450, 'i'], ws: [100, 450, 'i'], hall: [250, 650], bank: [500, 650], office: [750, 650], bg: [250, 500, 'l'], pa: [1250, 300, 'l'], pb: [1400, 300, 'l'], g02: [450, 1], g02p: [880, 1], 'g02:b': [0, 1], 'g02p:b': [0, 1] },
  /* the line is taken in · the camera goes to the first door, the row of buttons leaves the list and becomes large · a paper is held out, your hand · nothing · the arrow, the row of today, (the ring: fx) */
  { bg: [0, 250, 'l'], pa: [0, 250, 'l'], pb: [0, 250, 'l'], g02: [150, 550, 'i'], g02p: [150, 550, 'i'], t7: [150, 950], cam: [250, 1050], cl2: [1350, 500, 'o'], take: [1500, 500, 'o'], ab: [2400, 350, 'l'], t3: [2750, 450], wth: [0, 1] },
  /* the room goes · the suitcase puts itself down · the line runs to the visa · three months fall onto it · (the arc: fx) tomorrow · the doors in a row · the office changes its place */
  { rx: [0, 400, 'i'], take: [0, 350, 'i'], t7: [0, 300, 'i'], t3: [0, 300, 'i'], ab: [0, 150, 'l'], cam: [420, 1], wth: [1750, 600], suit0: [350, 400, 'o'], tl: [700, 450, 'l'], visa: [1050, 350, 'l'], tv: [1350, 1], m0: [1250, 380, 'i'], m1: [1370, 380, 'i'], m2: [1490, 380, 'i'], 'm0.a': [1250, 90, 'l'], 'm1.a': [1370, 90, 'l'], 'm2.a': [1490, 90, 'l'], day: [2350, 1], tx: [2350, 1], hd: [2350, 1], rg: [2450, 300, 'l'], 'hall.p': [2500, 400, 'l'], 'bank.p': [2600, 400, 'l'], 'office.p': [2700, 400, 'l'], 'office.x': [3250, 700], ghost: [3250, 1], oa: [3250, 700, 'l'] },
  /* the months go · the golden day grows and becomes the leaf · the arc becomes the thread from door to door · paper and envelope land */
  { tl: [0, 300, 'l'], m0: [0, 300, 'l'], m1: [0, 300, 'l'], m2: [0, 300, 'l'], visa: [0, 300, 'l'], suit0: [0, 300, 'l'], tx: [0, 1], tv: [0, 1], hd: [0, 1], ghost: [0, 200, 'l'], oa: [0, 200, 'l'], rg: [0, 250, 'l'], bank: [0, 300, 'l'], hall: [200, 800], office: [200, 800], gt: [600, 500, 'l'], day: [0, 450], gd: [300, 500, 'l'], cal: [750, 450, 'l'], way: [350, 900], wth: [350, 900], sh: [1250, 450, 'o'], env: [1450, 450, 'o'], 'sh.a': [1250, 90, 'l'], 'env.a': [1450, 90, 'l'] },
  /* the thread runs on to the bank, the picture goes with it · your hand with both papers · the row of the list · the blind comes down and the tick appears */
  { hall: [100, 750], office: [100, 750], cal: [100, 750], day: [100, 750], sh: [100, 750], env: [100, 750], gt: [0, 300, 'l'], way: [100, 850], sb: [150, 900, 'o'], fan: [700, 650, 'o'], pass: [700, 650, 'o'], hand: [700, 650, 'o'], cor: [850, 1], r7: [450, 750, 'o'], bl: [1800, 450, 'i'], tick: [2250, 1] },
  /* the tick turns back · the bank goes, the row becomes the card: the question above it, the answers below · the finger · (the thread: fx) the next card */
  { tick: [0, 1], cor: [0, 1], sb: [0, 650, 'i'], fan: [0, 550, 'i'], pass: [0, 550, 'i'], hand: [0, 550, 'i'], r7: [150, 650], 'r7.p': [800, 1], 'qc.p': [800, 1], 'qc:t': [950, 400, 'o'], 'qc:b': [1400, 400, 'o'], press: [1750, 650, 'o'], 'nc.p': [3250, 1], 'nc:b': [3300, 500, 'o'] },
];
const SAY = [0, 1500, 1700, 1100, 1300, 1300, 1500], LEN = 348, STOPS = [0, 12, 70, 128, 186, 244, 302].map((v) => v / LEN), STANDS = [0, 1300, 1400, 1400, 1300, 1300, 1300];
const act: Act = {
  veil: true, pose: (i, ph) => all(ph).p[Math.max(0, i)]!, from: (i, ph) => all(ph).from[i] ?? null, how: (i, ph) => hows(all(ph).p[Math.max(0, i - 1)]!, HOWS[i] ?? {}, SET, all(ph).from[i]), say: (i) => SAY[i] ?? 0,
  /* what is no way from one number to another: a thread that is taken in and laid again, a list that shows a row whenever a door has arrived, the office that is lifted over the bank */
  fx: (i, t, s, ph) => {
    if (i === 1) { const n = ph ? 'g02p:b' : 'g02:b', [a, b, c] = ph ? [440, 285, 125] : [784, 559, 399]; s[n] = t < 900 ? a : t < 1150 ? a + (b - a) * io((t - 900) / 220) : t < 1400 ? b + (c - b) * io((t - 1150) / 220) : c * (1 - io((t - 1400) / 300));
      /* the office and the bank change places: the office goes over the bank */ const u = lin(t, 750, 650); if (u > 0 && u < 1) s['office.y'] = s['office.y']! - Math.sin(Math.PI * u) * (ph ? 150 : 210) * (1 - 0.4 * u); }
    /* the line gathers round the stamp of the paper while the camera goes in, and later goes over to the button that fits */
    if (i === 2) { s.way = t < 300 ? 1 : t < 1500 ? 1 + io((t - 300) / 1200) : t < 3150 ? 2 : 2 + io((t - 3150) / 700); s.wz = t < 300 ? 0 : 1; }
    /* the ring leaves the button, waits as a small loop on the last day, and goes back from there as the arc */
    if (i === 3) { s.way = t < 320 ? 3 + io(t / 320) : t < 1050 ? 4 + io((t - 320) / 730) : t < 1750 ? 5 : 5 + io((t - 1750) / 600); s.wz = t < 1050 ? 1 : 0; const u = lin(t, 3250, 700); s['office.y'] = ROW(lay(ph)).y - Math.sin(Math.PI * u) * (ph ? 40 : 70); }
    /* the thread stays on the floor until the finger presses, then it rises into the way from the button to the next card */
    if (i === 6) { s.way = t < 2650 ? 8 : 8 + io((t - 2650) / 700); s.wz = t < 2650 ? 0 : 1; }
  },
  paint: (g, s, V, ph) => paint(g, s, V, ph, all(ph).ways),
  dom: (s, el) => { shots(s, el, MINE); corner(s, el); for (const k of ['tx', 'tv']) { const e = el(k); if (e) e.style.visibility = s[k]! > 0.5 ? 'visible' : 'hidden'; } },
  warm: () => warm('a', 'c'),
};

export function Tries() {
  const { sec, box, cv, pic, said, phone } = useStage(act, STOPS, STANDS), say = STORY[11]!.s!;
  return (
    <section ref={sec} id="tries" data-part="Four tries" className="n-st sg sg-veil" style={{ '--len': LEN } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} key={phone ? 'p' : 'w'} className="n-pic"><i data-k="here" hidden /><Shots names={MINE.filter((n) => (phone ? n !== 'g02' : n !== 'g02p'))} /><b data-k="tx" className="sg-say" data-screen="months">{say[0]}</b><b data-k="tv" className="sg-say sg-say-end" data-screen="months">{say[1]}</b></div>
        <canvas ref={cv} role="img" aria-label="Three doors on one golden line. A counter where a paper is handed out. A line of three months from a suitcase to a visa, with a golden arc back to the second day. A leaf of a calendar with a paper and an envelope. A bank with its blind down." />
        <Words list={LIST} said={said} mute={0} />
      </div>
    </section>
  );
}
