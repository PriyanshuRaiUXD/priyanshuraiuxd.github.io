import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { loadPlate, prepare, type Plate } from '../../../ui/ink';
import { calmMotion, useDrag, useLoop, useSticky, useVisible } from '../../../ui/kit';
import { Lines, Loose, pieces, rgb, type M } from '../../../ui/lines';
import A from '../anatomy.json';
import { HEALTHY, hertz, moves, TONES } from '../ear';
import { toneNow, turn, useToneWhile } from '../tone';
import { beat, first as wallFirst } from './Wall';
import { Scale } from '../../../phone/Scale';
import { usePhone } from '../../../phone/when';

/* How hearing works, drawn once and then moved. The ear in section draws
   itself as soon as the loop is open, small at first, and comes closer while
   the visitor scrolls. The golden line comes in as sound, and everything inside
   does what it does in a head: the eardrum bends, hammer and anvil turn around
   one axis, the stirrup pushes, a wave runs through the cochlea to the place of
   the tone. Then fluid comes in, and at the end the camera flies into the
   eardrum: its edge is the first line of the next part. */
type P2 = [number, number];
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ── the geometry of the plate, in its own units ───────────────────────── */
const D = A.drum, IN = D.inward as P2, AL = D.along as P2, DC = D.centre as P2, UMBO = D.umbo as P2, HALF = D.half;
const PIVOT: P2 = [603, 318], ARM = UMBO[1] - PIVOT[1];
const EDGE = A.drum.edge as P2[];
/* from the footplate of the stirrup through the hall into the snail, with the direction across at every point */
const SNAIL = ([[680, 373, 7], [686, 368, 10], [693, 364, 13], [700, 361.5, 16], ...A.snail] as [number, number, number][]).map((q, i, l) => { const a = l[Math.max(0, i - 2)]!, b = l[Math.min(l.length - 1, i + 2)]!, tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty) || 1; return [q[0], q[1], q[2], -ty / n, tx / n] as const; });
const MOVING = ['drum', 'malleus', 'incus', 'stapes'], GROUND = ['bone', 'skin'], INK = rgb('#f3efe6'), GOLD = rgb('#f4b81c');
/** where a level cuts through the middle ear: from x to x, in pairs */
const across = (y: number) => { const r: number[] = []; for (let i = 0; i < A.cavity.length; i++) { const a = A.cavity[i]!, b = A.cavity[(i + 1) % A.cavity.length]!; if (a[1]! > y !== b[1]! > y) r.push(a[0]! + ((b[0]! - a[0]!) * (y - a[1]!)) / (b[1]! - a[1]!)); } return r.sort((m, n) => m - n); };
/** the way of the sound: straight in from the left, then along the middle of the canal; half = half the width of the canal there */
const MID = (A.roof as P2[]).map((r, i) => { const f = A.floor[i] as P2; return [(r[0] + f[0]) / 2, (r[1] + f[1]) / 2, Math.hypot(r[0] - f[0], r[1] - f[1]) / 2] as const; });
const WAY: { x: number; y: number; nx: number; ny: number; half: number; s: number }[] = [];
{
  const raw: [number, number, number][] = []; for (let x = -900; x < 372; x += 12) raw.push([x, mix(MID[0]![1] + 2, MID[0]![1], smooth(200, 372, x)), mix(96, MID[0]![2], smooth(60, 372, x))]);
  for (let i = 0; i < MID.length - 1; i++) for (let k = 0; k < 3; k++) { const a = MID[i]!, b = MID[i + 1]!, t = k / 3; raw.push([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]); }
  let s = 0; raw.forEach((p, i) => { const q = raw[Math.max(0, i - 1)]!, n = raw[Math.min(raw.length - 1, i + 1)]!, dx = n[0] - q[0], dy = n[1] - q[1], l = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(p[0] - q[0], p[1] - q[1]); WAY.push({ x: p[0], y: p[1], nx: -dy / l, ny: dx / l, half: p[2], s }); });
}
const LONG = WAY[WAY.length - 1]!.s;
const wayAt = (s: number) => { let a = 0, b = WAY.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (WAY[m]!.s <= s) a = m; else b = m; } const p = WAY[a]!, q = WAY[b]!, k = clamp((s - p.s) / (q.s - p.s || 1)); return { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), nx: mix(p.nx, q.nx, k), ny: mix(p.ny, q.ny, k), half: mix(p.half, q.half, k), s }; };
/** how much a point of the eardrum moves: the rim holds it, the middle gives way */
const gives = (x: number, y: number) => { const e = ((x - DC[0]) * AL[0] + (y - DC[1]) * AL[1]) / HALF; return Math.max(0, 1 - e * e) ** 0.85; };
/** the place of a tone in the snail, 0 = entrance, 1 = tip (Greenwood) */
const place = (f: number) => 1 - Math.log10(hertz(1 + f * (TONES - 1)) / 165.4 + 0.88) / 2.1;

/* ── the camera: centre in plate units, zoom, roll in degrees ───────────── */
interface Cam { x: number; y: number; z: number; r: number }
const ROLL = -Math.atan2(AL[1], AL[0]);
const KEYS: [number, Cam | 'drum'][] = [
  [0.19, { x: 590, y: 385, z: 1, r: 0 }], [0.30, { x: 640, y: 380, z: 2.5, r: 0 }], [0.41, { x: 646, y: 380, z: 2.6, r: 0 }], [0.50, { x: 752, y: 382, z: 3.7, r: 0 }], [0.60, { x: 756, y: 382, z: 3.8, r: 0 }],
  [0.68, { x: 622, y: 381, z: 2.65, r: 0 }], [0.85, { x: 616, y: 382, z: 2.75, r: 0 }], [0.985, 'drum'],
];
/* on the phone only a part is in sight, and it is large: z = px per unit on a window 390 px wide. The camera goes along with the sound */
const KEYS_P: [number, Cam | 'drum'][] = [
  [0.03, { x: 262, y: 398, z: 1.12, r: 0 }], [0.17, { x: 505, y: 392, z: 1.5, r: 0 }], [0.22, { x: 520, y: 392, z: 1.6, r: 0 }], [0.30, { x: 628, y: 360, z: 2.15, r: 0 }], [0.41, { x: 632, y: 362, z: 2.25, r: 0 }], [0.50, { x: 752, y: 384, z: 2.25, r: 0 }], [0.60, { x: 754, y: 384, z: 2.35, r: 0 }],
  [0.68, { x: 626, y: 385, z: 1.72, r: 0 }], [0.85, { x: 620, y: 385, z: 1.8, r: 0 }], [0.985, 'drum'],
];
function camera(t: number, last: Cam, keys: typeof KEYS): Cam {
  let i = 0; while (i < keys.length - 1 && t > keys[i + 1]![0]) i++; const [t0, a0] = keys[i]!, nx = keys[i + 1], a = a0 === 'drum' ? last : a0; if (!nx || t <= t0) return a;
  const b = nx[1] === 'drum' ? last : nx[1], u = smooth(t0, nx[0], t), z = Math.exp(mix(Math.log(a.z), Math.log(b.z), u)), k = Math.abs(a.z - b.z) < 0.3 ? u : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z, r: mix(a.r, b.r, smooth(0.15, 1, u)) };
}

/* ── words ─────────────────────────────────────────────────────────────── */
const STEP = [0, 0.235, 0.445, 0.635, 0.858];
/** the way through this part is short: four sentences in the first four fifths, then the flight. The drawing keeps its own clock */
const clock = (t: number) => (t < 0.8 ? (t / 0.8) * 0.85 : 0.85 + ((t - 0.8) / 0.2) * 0.15);
interface Tag { x: number; y: number; dx: number; dy: number; a?: 'r'; t: string; in: [number, number] }
/** a point on the line that shows how far the eardrum went before the fluid came */
const BEFORE = { x: EDGE[Math.round(EDGE.length * 0.3)]![0] - IN[0] * 6, y: EDGE[Math.round(EDGE.length * 0.3)]![1] - IN[1] * 6 };
const TAGS: Tag[] = [
  { x: 500, y: 423, dx: 0, dy: 118, t: 'ear canal', in: [0.03, 0.2] },
  { x: 580, y: 374, dx: -40, dy: -200, a: 'r', t: 'eardrum', in: [0.05, 0.2] },
  { x: 806, y: 420, dx: 130, dy: 40, t: 'cochlea', in: [0.07, 0.2] },
  { x: 571, y: 368, dx: -130, dy: -44, a: 'r', t: 'eardrum', in: [0.29, 0.44] },
  { x: 583, y: 298, dx: -160, dy: 6, a: 'r', t: 'hammer', in: [0.30, 0.44] },
  { x: 618, y: 330, dx: 190, dy: -128, t: 'anvil', in: [0.31, 0.44] },
  { x: 664, y: 386, dx: 96, dy: 118, t: 'stirrup', in: [0.32, 0.44] },
  { x: 757, y: 440, dx: 190, dy: 24, t: '8 kHz', in: [0.48, 0.62] },
  { x: 740, y: 392, dx: 330, dy: -120, t: '250 Hz', in: [0.49, 0.62] },
  { ...BEFORE, dx: -150, dy: -70, a: 'r', t: 'without fluid', in: [0.74, 0.85] },
];
const TAGS_P: Tag[] = [
  { x: 480, y: 423, dx: -60, dy: 62, t: 'ear canal', in: [0.1, 0.225] },
  { x: 580, y: 374, dx: -40, dy: -96, a: 'r', t: 'eardrum', in: [0.12, 0.225] },
  { x: 583, y: 296, dx: -40, dy: 24, a: 'r', t: 'hammer', in: [0.30, 0.44] },
  { x: 645, y: 322, dx: 46, dy: -20, t: 'anvil', in: [0.31, 0.44] },
  { x: 664, y: 386, dx: 30, dy: 74, t: 'stirrup', in: [0.32, 0.44] },
  { x: 740, y: 440, dx: -70, dy: 34, a: 'r', t: '8 kHz', in: [0.48, 0.62] },
  { x: 740, y: 392, dx: -110, dy: -96, a: 'r', t: '250 Hz', in: [0.49, 0.62] },
  { ...BEFORE, dx: -34, dy: -64, a: 'r', t: 'without fluid', in: [0.74, 0.85] },
];
const rule = (v: number) => 4 + moves((v - 1) / (TONES - 1), HEALTHY) * 26;

export function Hear() {
  const phone = usePhone(), tagsNow = phone ? TAGS_P : TAGS, ph = useRef(phone); ph.current = phone;
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement | null>(null), tags = useRef<HTMLOListElement>(null), gl = useRef<Lines | null>(null), knob = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0), [near, setNear] = useState(false), [loud, setLoud] = useState(false), [see, on] = useVisible<HTMLDivElement>(0.02), tone = useToneWhile(on), f = (tone - 1) / (TONES - 1);
  const st = useRef({ t: 0, want: 0, into: 0, wantInto: 0, pen: 0, ph: 0, W: 0, H: 0, d: 1, S: 1, yc: 0, plate: null as Plate | null, part: new Map<string, [number, number]>(), air: new Loose(), fluid: new Loose(), gold: new Loose(), drawn: 0 });
  const sound = useRef<{ ac: AudioContext; osc: OscillatorNode; g: GainNode } | null>(null);
  const sec = useSticky<HTMLElement>((t, into) => { const s = st.current, c = clock(t); s.want = c; s.wantInto = into; let k = 0; STEP.forEach((v, i) => { if (c >= v) k = i; }); setStep(k); setNear(into > 0.66); stage.current!.dataset.cut = t >= 1 ? 'out' : ''; });

  /* the plate goes to the graphics chip once; after that only numbers change */
  useEffect(() => { let go = true; gl.current = Lines.on(canvas.current!); void loadPlate('/board/plates/ear.json').then((file) => {
    const g = gl.current; if (!go || !g) return; const s = st.current, P = prepare(file), q = pieces(P.s, gives); g.set('ear', q.data, q.n); s.part = new Map([...q.part].map(([i, r]) => [P.g[i]!, r])); s.plate = P; }).catch(() => {}); return () => { go = false; gl.current?.end(); }; }, []);
  const size = () => {
    const s = st.current, el = stage.current!, W = el.clientWidth, H = el.clientHeight; if (W === s.W && H === s.H) return; s.W = W; s.H = H; s.d = Math.min(2, devicePixelRatio || 1); gl.current!.size(W, H, s.d);
    if (ph.current) { s.S = W / 390; s.yc = (56 + 200 + H - 146) / 2; return; }
    const top = Math.min(236, H * 0.31), room = H - top - 26; s.yc = top + room / 2; s.S = Math.min(room / 556, (W * 0.94) / 1090);
  };

  useLoop(on, (_, dt) => {
    const s = st.current, L = gl.current; if (!s.plate || !L) return; size(); const calm = calmMotion(), k = calm ? 1 : 1 - Math.exp(-dt * 8); s.t += (s.want - s.t) * k; s.into += (s.wantInto - s.into) * k; if (Math.abs(s.want - s.t) < 1e-4) s.t = s.want;
    const { t, W, H, S } = s, goal = wallFirst(W, H), last: Cam = { x: DC[0], y: DC[1], z: goal.half / (HALF * S), r: ROLL };
    /* the loop has just been opened: the whole ear fits into what one sees of the window, and grows with it */
    const full = smooth(0.5, 1, s.into), seen = H * s.into, c0 = camera(t, last, ph.current ? KEYS_P : KEYS), c = full < 1 ? { ...c0, z: c0.z * mix(clamp((seen - 20) / (ph.current ? 520 * c0.z * S : 556 * S), 0.3, 1), 1, full) } : c0, yc = mix(mix(seen / 2 + 6, s.yc, full), goal.y, smooth(0.86, 0.98, t));
    if (s.into > 0.04) s.pen = calm ? 1 : Math.min(1, s.pen + dt / 1.7); const p = 1 - (1 - s.pen) ** 1.7, close = smooth(1.5, 2.3, c.z), out = 1 - smooth(0.90, 0.965, t);
    const fl = smooth(0.665, 0.79, t), came = smooth(0.17, 0.235, t), tone = (toneNow() - 1) / (TONES - 1), slow = mix(4.4 + tone * 8.5, 5.2, smooth(0.86, 0.96, t)); if (t > 0.86) s.ph = beat.ph; s.ph += dt * slow * (calm ? 0 : 1); if (t > 0.02) beat.ph = s.ph;
    /* low and middle tones move the eardrum far, high ones hardly; fluid takes a tenth of it and less */
    const loudness = (0.24 + 0.82 * moves(tone, HEALTHY)) * mix(1, 0.06, fl), amp = 8.2 * loudness * smooth(0.225, 0.27, t), swing = calm ? amp * 0.8 : Math.sin(s.ph) * amp;
    const Z = S * c.z, cos = Math.cos(c.r), sin = Math.sin(c.r), px = 1 / Z, thick = c.z ** -0.55;
    /** the camera; `turn` around a point and a push come before it, for the parts that move */
    const cam = (turn = 0, o: P2 = [0, 0], push: P2 = [0, 0]): M => { const a = Z * Math.cos(c.r + turn), b = Z * Math.sin(c.r + turn), ox = o[0] + push[0] - c.x, oy = o[1] + push[1] - c.y; return [a, b, -b, a, W / 2 + Z * (ox * cos - oy * sin) - (a * o[0] - b * o[1]), yc + Z * (ox * sin + oy * cos) - (b * o[0] + a * o[1])]; };
    const at = (x: number, y: number): P2 => { const X = (x - c.x) * Z, Y = (y - c.y) * Z; return [W / 2 + X * cos - Y * sin, yc + X * sin + Y * cos]; };
    const m = cam(), draw = (n: string, M2: M, alpha: number, shift?: P2) => { const r = s.part.get(n); if (r && alpha > 0.004) L.draw('ear', { m: M2, color: INK, p, thick, from: r[0], to: r[1], alpha, shift }); };
    L.clear(); for (const n of s.part.keys()) if (!MOVING.includes(n)) draw(n, m, out * (GROUND.includes(n) ? mix(0.5, 0.38, close) : 1));
    /* the eardrum gives way where its place allows it, hammer and anvil turn around one axis, the stirrup slides and tips a little */
    const dx = IN[0] * swing, dy = IN[1] * swing, turn = -dx / ARM, mx = -turn * (377 - PIVOT[1]), my = turn * (641 - PIVOT[0]);
    draw('drum', m, 1 - smooth(0.93, 0.985, t), [dx, dy]); draw('malleus', cam(turn, PIVOT), out); draw('incus', cam(turn, PIVOT), out); draw('stapes', cam(-my * 0.012, [676, 375], [mx, my * 0.45]), out);

    /* fluid: fine waves of ink that rise in the middle ear */
    if (fl > 0.002 && out > 0.01) {
      const q = s.fluid.clear(), level = mix(481, 283, fl), run = (y: number, w: number, f: (x: number) => number) => { const r = across(y); for (let i = 0; i + 1 < r.length; i += 2) { const a = r[i]! + 0.8, b = r[i + 1]! - 0.8, n = Math.max(1, Math.round((b - a) / 3.4)); for (let k = 0; k <= n; k++) { const x = mix(a, b, k / n); if (k) q.line(x, y + f(x)); else q.move(x, y + f(x), w); } } };
      for (let y = 478, j = 0; y > level; y -= 3.3, j++) run(y, 0.62, (x) => 0.55 * Math.sin(x * 0.17 + j * 1.9 + s.ph * 0.16) + 0.35 * Math.sin(x * 0.07 - s.ph * 0.1 + j));
      const low = q.n; run(level, 1.5, (x) => 0.9 * Math.sin(x * 0.12 + s.ph * 0.35) * (1 - fl * 0.6)); L.set('fluid', q.data, q.n, true); L.draw('fluid', { m, color: INK, thick, alpha: 0.62 * out, to: low }); L.draw('fluid', { m, color: INK, thick, alpha: out, from: low });
    }
    /* sound: air pushed together and pulled apart, and the golden line that says how much */
    const front = mix(-60, LONG + 6, came), wl = mix(104, 34, tone), K = (2 * Math.PI) / wl, gone = out * (1 - smooth(0.86, 0.9, t)), gold = s.gold.clear();
    if (front > 0 && gone > 0.01) {
      const q = s.air.clear(); for (let u = 620; u < Math.min(front, LONG - 5); u += 7.5) { const e = wayAt(u + 2.9 * Math.sin(K * u - s.ph)); if (e.x > 128 && e.x < 392) continue; const h = e.half * 0.9, bow = 0.08 * h; for (let i = 0; i <= 8; i++) { const v = i / 4 - 1, X = e.x + e.nx * h * v + bow * (1 - v * v), Y = e.y + e.ny * h * v; if (i) q.line(X, Y); else q.move(X, Y, 0.55); } }
      L.set('air', q.data, q.n, true); L.draw('air', { m, color: INK, thick, alpha: 0.34 * gone });
      const w = 2.6 * mix(1, 1.25, close); for (let u = 0; u <= front; u += 2.5) { const e = wayAt(u), y = Math.sin(K * u - s.ph) * Math.min(e.half * 0.62, 30) * smooth(LONG, LONG - 34, u) * smooth(front + 1, front - 60, u), X = e.x + e.nx * y, Y = e.y + e.ny * y; if (u) gold.line(X, Y); else gold.move(X, Y, w); }
      if (came >= 1) gold.line(UMBO[0] + dx * 0.98 - 1.2, UMBO[1] + dy * 0.98); L.set('gold', gold.data, gold.n, true); L.draw('gold', { m, color: GOLD, thick: px, alpha: gone, over: true });
    }
    /* the snail: a wave that grows until it reaches the place of its tone, and ends there */
    const deep = smooth(0.27, 0.33, t) * out * (1 - smooth(0.86, 0.9, t));
    if (deep > 0.01) {
      const q = gold.clear(), n = SNAIL.length, pk = Math.max(16, place(tone) * (n - 1)), force = loudness * 1.1, end = Math.min(n - 1, pk + 12);
      for (let i = 0; i <= end; i += 0.5) { const a = SNAIL[Math.floor(i)]!, b = SNAIL[Math.min(n - 1, Math.ceil(i))]!, h = i % 1, u = i / pk, env = u <= 1 ? 0.2 + 0.8 * u ** 2 : Math.exp(-(((i - pk) / 4) ** 2)), o = Math.sin(2 * Math.PI * (5 * u + 2 * u ** 5) - s.ph) * env * smooth(0, 9, i) * force * mix(a[2], b[2], h) * 0.62, X = mix(a[0], b[0], h) + mix(a[3], b[3], h) * o, Y = mix(a[1], b[1], h) + mix(a[4], b[4], h) * o; if (i) q.line(X, Y); else q.move(X, Y, 2.5); }
      L.set('snail', q.data, q.n, true); L.draw('snail', { m, color: GOLD, thick: px, alpha: deep, over: true });
    }
    /* how far it went before the fluid came: two dashed lines that it no longer reaches */
    const was = smooth(0.7, 0.76, t) * out * (1 - smooth(0.85, 0.88, t)); if (was > 0.01) { const q = gold.clear(), far = 8.2 * (0.24 + 0.82 * moves(tone, HEALTHY)); for (const way of [-1, 1]) for (let i = 1; i < EDGE.length; i++) { if (i % 4 > 1) continue; const a = EDGE[i - 1]!, b = EDGE[i]!, A2 = gives(a[0], a[1]) * far * way, B2 = gives(b[0], b[1]) * far * way; q.move(a[0] + IN[0] * A2, a[1] + IN[1] * A2, 1.6).line(b[0] + IN[0] * B2, b[1] + IN[1] * B2); } L.set('was', q.data, q.n, true); L.draw('was', { m, color: GOLD, thick: px, alpha: 0.85 * was, over: true }); }
    /* the edge of the eardrum turns into the golden line of the next part */
    const lit = smooth(0.855, 0.93, t); if (lit > 0) { const q = gold.clear(), n = EDGE.length, mid = (n - 1) / 2, r = mid * lit, flat = smooth(0.95, 1, t), rot = Math.sin(s.ph) * goal.swing * flat; let first = true; for (let i = 0; i < n; i++) { if (Math.abs(i - mid) > r) continue; const e = EDGE[i]!, w = gives(e[0], e[1]), u = (i / (n - 1)) * 2 - 1, h = 1 - u * u, off = HALF * (0.17 * (h - 0.5) - rot * h ** 1.4), x = mix(e[0] + dx * w, DC[0] + AL[0] * u * HALF + IN[0] * off, flat), y = mix(e[1] + dy * w, DC[1] + AL[1] * u * HALF + IN[1] * off, flat); if (first) { q.move(x, y, mix(2.6, 3.8, smooth(0.93, 1, t))); first = false; } else q.line(x, y); } L.set('edge', q.data, q.n, true); L.draw('edge', { m, color: GOLD, thick: px, over: true }); }

    /* names stay readable at every size: they are words of the page, only their place moves */
    tags.current!.childNodes.forEach((el, i) => {
      const q = (ph.current ? TAGS_P : TAGS)[i]; if (!q) return; const a = Math.min(smooth(q.in[0], q.in[0] + 0.02, t), 1 - smooth(q.in[1] - 0.015, q.in[1], t)), li = el as HTMLElement; li.style.opacity = a.toFixed(2); if (a < 0.01) return; const [X, Y] = at(q.x, q.y), wide = ph.current ? li.offsetWidth : 0, x = ph.current ? (q.a === 'r' ? clamp(X + q.dx, wide + 24, W - 14) : clamp(X + q.dx, 24, W - wide - 4)) : X + q.dx, y = ph.current ? Math.max(278, Y + q.dy) : Y + q.dy; li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${q.a === 'r' ? '-100%' : '0'}, -0.66em)`;
      const l = s.air.clear().move(X, Y, 1).line(x + (q.a === 'r' ? 8 : -8), y).dot(X, Y, 4.4); L.set('tag', l.data, l.n, true); L.draw('tag', { m: [1, 0, 0, 1, 0, 0], color: INK, alpha: 0.6 * a, to: 1, over: true }); L.draw('tag', { m: [1, 0, 0, 1, 0, 0], color: INK, alpha: a, from: 1, over: true });
    });
    /* what the visitor hears is what this ear would let through */
    const o = sound.current; if (o) { const T = o.ac.currentTime; o.osc.frequency.setTargetAtTime(hertz(1 + tone * (TONES - 1)), T, 0.03); o.g.gain.setTargetAtTime(loud && on ? 0.075 * 10 ** (-30 * fl / 20) : 0, T, 0.06); }
  });
  useEffect(() => () => { void sound.current?.ac.close(); sound.current = null; }, []);
  useEffect(() => { const o = sound.current; if (o && !on) o.g.gain.setTargetAtTime(0, o.ac.currentTime, 0.05); }, [on]);
  const hear = () => { if (!('AudioContext' in window)) return; const v = !loud; setLoud(v); if (v && !sound.current) { const ac = new AudioContext(), osc = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; osc.connect(g).connect(ac.destination); osc.start(); sound.current = { ac, osc, g }; } void sound.current?.ac.resume(); };
  const tune = (v: number) => turn(1 + clamp(v) * (TONES - 1)), drag = useDrag<HTMLDivElement>((x) => tune(x)), key = (e: KeyboardEvent) => { const q = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key]; if (q) { e.preventDefault(); tune((toneNow() - 1) / (TONES - 1) + q); } };
  const T: [ReactNode, ReactNode][] = [
    [<>This is how you hear.</>, <>Sound is air that moves. The ear canal leads it to the eardrum.</>],
    [<>The air pushes the eardrum, and the eardrum pushes three bones.</>, <>They pass the movement on, from air into fluid.</>],
    [<>A coiled tube sorts the sounds.</>, <>High ones end near its entrance, low ones near the tip.</>],
    [<>With fluid behind it, the eardrum hardly moves.</>, <>Behind the eardrum there should be air. After a cold it can be fluid. The person hears less.</>],
  ], tuned = step >= 1 && step <= 3;
  return (
    <section ref={sec} id="hear" data-part="How you hear" className="z-hear">
      <div ref={(n) => { stage.current = n; see.current = n; }} className="z-stage" data-near={near ? '' : undefined}>
        <div className="z-words">{T.map(([h, q], i) => <div key={i} data-on={near && i === step ? '' : undefined} aria-hidden={i !== step}><h2 className="k-h c-h" data-size="m">{h}</h2><p>{q}</p></div>)}</div>
        <div className="z-hear-c" role="img" aria-label="A right ear in section, drawn as an engraving. Sound comes in from the left, moves the eardrum, the three small bones and a wave in the cochlea. Then fluid fills the middle ear and the movement almost stops."><canvas ref={canvas} /></div>
        <ol ref={tags} className="z-tags" aria-hidden="true">{tagsNow.map((q, i) => <li key={i} data-a={q.a}><b>{q.t}</b></li>)}</ol>
        <small className="z-big" data-on={tuned ? '' : undefined}>movement strongly enlarged</small>
        {phone ? <div className="z-tune-p" data-on={tuned ? '' : undefined} inert={!tuned}><Scale value={tone} count={TONES} onChange={turn} high={rule} label="Sound" text={`sound ${tone} of ${TONES}`} side={<button type="button" className="z-hearit" aria-pressed={loud} aria-label={loud ? 'Sound off' : 'Let me hear it'} onClick={hear}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />{loud ? <path d="M15 9a4.200 4.200 0 0 1 0 6M17.500 6.500a7.800 7.800 0 0 1 0 11" /> : <path d="M15.500 9.500l5 5m0-5l-5 5" />}</svg></button>}><b>sound {tone}</b><small>{tone < 60 ? 'low' : tone > 230 ? 'high' : 'turn the scale'}</small></Scale></div> : <div className="z-tune" data-on={tuned ? '' : undefined}>
          <span>low</span><div ref={knob} className="z-tune-l" role="slider" tabIndex={tuned ? 0 : -1} aria-label="Sound" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f * 100)} aria-valuetext={`sound ${tone} of ${TONES}`} onKeyDown={key} data-drag-me="" {...drag} style={{ '--f': f } as CSSProperties}><i /></div><span>high</span><b className="k-num">sound {tone}</b>
          <button type="button" className="k-btn" data-size="s" data-quiet="" aria-pressed={loud} onClick={hear}>{loud ? 'Sound off' : 'Let me hear it'}</button>
        </div>}
      </div>
    </section>
  );
}
