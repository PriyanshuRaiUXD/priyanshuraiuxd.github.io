import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePhone } from '../../phone/when';
import { Btn, calmMotion, keep, kept, Seg } from '../../ui/kit';
import type { M } from '../../ui/lines';
import { checkIban, EXAMPLE, plain } from './check';
import { Field } from './Kit';
import { aroundGate, AT, blade as drawBlade, CUT, EX, EY, EZ, gatePoint, IBAN, larger, LIFT, machine, need, O, PARTS, S, SHAPES, SLOT, small, W3, type PartName, type Sort } from './machine';
import { blend, clamp, curve, fly, inside, inv, line, look, mix, mul, push, smooth, to, type Cam, type Hand, type Key, type P } from './pen';
import { camOf, goTo, Runner, Say, spot, useStage, type Line, type Now } from './stage';

/* ONE FIELD. A flat box lays itself down and is a machine. The visitor's number
   goes in, five characters are missing, the machine comes apart, and between
   the good parts stands a blade. It is taken out, and the same number fits. */
const STEP = [0, 0.08, 0.17, 0.27, 0.35, 0.549, 0.64, 0.71, 0.77, 0.86], REST = [0.02, 0.165, 0.262, 0.32, 0.47, 0.6, 0.675, 0.745, 0.803, 1], RAW = [...IBAN];
export type Blade = 'in' | 'found' | 'out';
export const BLADE = 'klartext.blade';
/* cameras: the desktop shows the whole machine, the phone its right half, larger than the window */
const D = { shut: { x: 78, y: -678, z: 1.1 }, open: { x: 360, y: 78, z: 0.6 }, tail: { x: 150, y: -626, z: 1 } } as const, GATE: P = [846, 836], REST_: P = W3(800, 60, 10, 0, 'case');
const cams = (n: Now): { shut: Cam; open: Cam; near: Cam; tail: Cam; case: Cam; blade: Cam; park: P; parkZ: number; flat: { x: number; y: number; w: number; h: number } } => {
  if (!n.phone) return { ...D, ...(n.H < 500 ? { tail: { x: 180, y: -566, z: 0.94 } } : n.H < 700 ? { tail: { x: 246, y: -470, z: 0.85 } } : {}), near: look(GATE, [560, 470], 2.6), case: look(REST_, [720, 480], 2), blade: { x: 80, y: 40, z: 0.92 }, park: [1322, 330], parkZ: 1, flat: { x: 260, y: 406, w: 920, h: 72 } };
  const H = n.H / n.S, mid = 230 + (H - 230) * 0.42, z = Math.min(0.35, (H - 212 - 236) / 1180); return { shut: look(W3(742, 90, 50), [198, mid], 1.02), open: { x: 195 - 584 * z, y: 206 - 50 * z, z }, near: look(GATE, [200, mid], 1.9), tail: look(W3(742, 90, 50), [198, 330], 0.96), case: look(REST_, [200, mid], 1.05), blade: look(gatePoint(-20, 20, 40), [205, mid + 10], 0.56), park: [H < 700 ? mix(336, 470, smooth(0.8262, 0.862, n.t)) : 336, mix(H - 96, 486, smooth(0.826, 0.862, n.t))], parkZ: 0.75, flat: { x: 24, y: mid - 30, w: 342, h: 60 } };
};
/** the row of pieces: on its way in (0..1), and without its spaces (0..1) */
const row = (chars: readonly string[], way: number, bare = 0): Sort[] => { let j = 0; const d = (1 - way) * 930, sink = clamp(bare * 2.4), close = smooth(0.35, 1, bare); return chars.map((c, i) => { const low = c === ' ', x = mix(SLOT(i), low ? SLOT(i) : SLOT(j), close) + d; if (!low) j++; return { c, x, down: low ? 17 * sink : 0, a: clamp((890 - x) / 24) * (low ? 1 - sink : 1) }; }); };
const unit = (q: readonly P[], m: M) => q.map((p) => to(m, p));
/** the plane of the names, seen from straight above: this is how the words stand before they lie down */
const upright = (x: number, y: number, wx: number, wy: number, s: number): M => mul([s, 0, 0, -s, x - wx * s, y + wy * s], inv([EX[0], EX[1], EY[0], EY[1], AT[0], AT[1] + EZ * 13.2 - LIFT.plates - 52]));
const BOX: P[] = [[1, 0, 0, 0], [1, 1, 1, 0], [0, 1, 1, 1], [0, 0, 0, 1]].flatMap(([cx, cy], k) => Array.from({ length: 7 }, (_, i): P => { const a = ((k * 90 - 90 + i * 15) * Math.PI) / 180, r = 6; return [cx ? 920 - r + Math.cos(a) * r : r + Math.cos(a) * r, cy ? 72 - r + Math.sin(a) * r : r + Math.sin(a) * r]; }));

/* what every part is for, and what the page says when it is pressed */
const NAMES: { k: PartName; t: string; p: string; y: number; at: P }[] = [
  { k: 'label', t: 'label', p: 'says what the box wants', y: 176, at: W3(178, 285, 13, 1, 'plates') }, { k: 'hint', t: 'hint', p: 'says how, before you type', y: 232, at: W3(640, 226, 13, 1, 'plates') }, { k: 'error', t: 'error', p: 'says what to do now', y: 288, at: W3(804, 168, 13, 1, 'plates') },
  { k: 'ring', t: 'focus ring', p: 'shows where you are', y: 352, at: W3(927, 90, 78, 1, 'ring') }, { k: 'lid', t: 'frame', p: 'the box itself', y: 430, at: W3(916, 60, 70, 1, 'lid') }, { k: 'row', t: 'value', p: 'what you wrote', y: 570, at: W3(890, 85, 62, 1, 'rail') },
];
const TOLD: Record<PartName, { p: ReactNode; small?: string }> = {
  gate: { p: <b>Yes. That is a blade.</b> },
  label: { p: 'This one belongs here, and it is often missing. In 2026, 51% of the top million home pages had a form field without a label.', small: 'Checked by a machine, home pages only. WebAIM Million, February 2026.' },
  hint: { p: 'Needed. In a study with 166 people, stating the format before typing led to fewer errors.', small: 'Online study, 2010. Only its summary was read.' },
  error: { p: 'The right place, but words that don’t help. In a study with 303 people, messages next to the field worked better than messages at the top or bottom.', small: 'Online study, 2012. Only its summary was read.' },
  ring: { p: 'Needed, if you use a keyboard. It shows which field is listening.' },
  lid: { p: 'This one belongs here. Look between the letters.' }, row: { p: 'This one belongs here. Look between the letters.' }, glass: { p: 'This one belongs here. Look between the letters.' }, case: { p: 'This one belongs here. Look between the letters.' },
};
const LOOSE = { label: 14, hint: 14, error: 14, lid: 14, ring: 26, gate: 30 } as Partial<Record<PartName, number>>;

export function One() {
  const phone = usePhone(), [step, setStep] = useState(0), [over, setOver] = useState<PartName | null>(null), [told, setTold] = useState<PartName | null>(null), [tail, setTail] = useState(false), [open, setOpen] = useState(false), [gone, setGone] = useState(false);
  const [mine, setMine] = useState<string | null>(null), [blade, setBlade] = useState<'in' | 'out'>('out'), [note, setNote] = useState<string | null>(null), [left, setLeft] = useState(false), box = useRef<HTMLInputElement>(null);
  const [pulled, setPulled] = useState(false), word = useRef<HTMLParagraphElement>(null), at = useRef({ over, told, mine, blade, left, pulled }); at.current = { over, told, mine, blade, left, pulled };
  const r = useRef({ up: Object.fromEntries(PARTS.map((k) => [k, new Runner()])) as Record<PartName, Runner>, dim: Object.fromEntries(PARTS.map((k) => [k, new Runner(1)])) as Record<PartName, Runner>, five: new Runner(1), pull: new Runner(), fall: new Runner(), shake: 0, way: new Runner(1), bare: new Runner(1), wait: 0, home: new Runner(1), chars: RAW as readonly string[], err: new Runner(), ok: new Runner(1) });
  const value = mine ?? (tail ? EXAMPLE : ''), wrong = mine !== null && left ? checkIban(mine) : null, fits = value !== '' && !checkIban(value);

  const alive = (n: Now) => {
    const q = r.current, { over: o, told: g, mine: v, blade: b, left: l } = at.current, { t, dt, calm } = n; let key = '';
    for (const k of PARTS) { key += q.up[k].to(g === k && t > 0.42 && t < 0.6 ? (LOOSE[k] ?? 0) : 0, dt * 90, 1, 1, calm).toFixed(1) + q.dim[k].to(o && o !== k && t > 0.42 && t < 0.56 ? 0.45 : 1, dt, 0.22, 0.12, calm).toFixed(2); }
    q.five.to(t > 0.29 && t < 0.86 ? 0 : 1, dt, 0.12, 0.12, calm); q.pull.to(at.current.pulled ? 1 : 0, dt, 0.6, 0.01, calm); const f = q.fall.v; q.fall.to(t > 0.652 ? 1 : 0, dt, 0.09, 0.2, calm); if (f < 1 && q.fall.v >= 1 && !calm) q.shake = 1; q.shake = Math.max(0, q.shake - dt / 0.22);
    if (v !== null) { const s = [...v].slice(0, 40); if (s.join('') !== q.chars.join('')) { q.chars = s; q.wait = 0; q.bare.v = 0; } q.way.to(1, dt, 0.7, 1, calm); if (q.way.v >= 1) q.wait += dt; q.bare.to(b === 'out' && q.wait > 0.45 ? 1 : 0, dt, 0.36, 0.01, calm); q.home.to(b === 'out' ? 1 : 0, dt, 0.5, 0.5, calm); const bad = l && !!checkIban(v); q.err.to(bad ? 1 : 0, dt, 0.4, 0.25, calm); q.ok.to(!bad && !checkIban(v) && q.bare.v >= 1 ? 1 : 0, dt, 0.3, 0.12, calm); }
    return `${key}${q.five.v.toFixed(2)}${q.pull.v.toFixed(3)}${q.fall.v.toFixed(2)}${q.shake.toFixed(2)}${v === null ? '' : `${v}:${[q.way, q.bare, q.home, q.err, q.ok].map((x) => x.v.toFixed(3)).join()}:${b}`}${n.blink && (t < 0.36 || t > 0.86) ? 'b' : ''}`;
  };

  const draw = (h: Hand, n: Now) => {
    const { t, S: k0, phone: ph } = n, big = ph && t > 0.35 ? 1 + 0.6 * smooth(0.36, 0.42, t) * (t < 0.77 ? 1 - smooth(0.545, 0.57, t) : 1) : 1, C = cams(n), q = r.current, own = at.current.mine, px = Math.max(0.8, Math.min(1.1, k0));
    /* 1 flat, 2 it lies down */
    const lie = smooth(0.082, 0.125, t), apart = smooth(0.352, 0.42, t) * (1 - smooth(0.826, 0.86, t)), keys: Key[] = [[0.35, C.shut], [0.425, C.open], [0.545, C.open], [0.572, C.near]];
    const cam = t < 0.6 ? fly(keys, t) : t < 0.79 ? fly([[0.772, C.case], [0.8, C.open]], t) : fly([[0.826, C.open], [0.862, C.tail]], t), m0 = camOf(n, cam), m = push(m0, 0, t > 0.6 && t < 0.73 ? ((1 - smooth(0.688, 0.709, t)) * 900 * k0) / m0[3] : 0);
    const seen = t < 0.6 ? 1 - smooth(0.551, 0.565, t) : 1;
    if (t < 0.166) {
      const f = C.flat, F = (p: P): P => [n.ox + (f.x + (p[0] * f.w) / 920) * k0, n.oy + (f.y + (p[1] * f.h) / 72) * k0], G = (p: P): P => to(m, W3(20 + (p[0] * 876) / 920, 37 + ((72 - p[1]) * 81) / 72, 85)), at_ = (p: P): P => { const a = F(p), b = G(p); return [mix(a[0], b[0], lie), mix(a[1], b[1], lie)]; };
      const g = (from: number, to_: number) => line(from, to_, t), grow = (p: string) => (p === 'case' || p === 'shadow' ? g(0.118, 0.138) : p === 'rail' ? g(0.124, 0.14) : p === 'glass' ? g(0.13, 0.146) : p === 'lid' || p === 'heads' ? g(0.132, 0.152) : p.startsWith('ring') ? g(0.142, 0.16) : p.endsWith('text') ? 0 : g(0.14, 0.158));
      if (t > 0.118) machine(h, m, { grow });
      const words = push(m, -EY[0] * 58, -EY[1] * 58 + LIFT.plates), s = ph ? 0.5 : 0.7, foot = to(camOf(n, { x: 0, y: 0, z: 1 }), [f.x, f.y]), U = (dy: number, wy: number) => upright(foot[0], foot[1] - dy * k0, 56, wy, s * k0);
      h.part(S.field, 'labeltext', blend(U(ph ? 36 : 50, 271.5), words, lie), { thick: 1.1 }); h.part(S.field, 'hinttext', blend(U(15, 217.75), words, lie), { thick: mix(1.5, 1, lie) });
      const gone = 1 - line(0.138, 0.152, t); if (gone > 0) h.run([...unitMap(BOX, at_), at_(BOX[0]!)], 1.5 * px, { alpha: gone });
      const y0 = mix(52, 69.3, lie), a = at_([4, y0]), b = at_([916, y0]), entry = goldIn(n, m, 0), start: P[] = [[-20, a[1]], [mix(-20, a[0], 0.3), a[1]], [mix(-20, a[0], 0.7), a[1]], [a[0], a[1]]]; h.gold([...curve(start.map((p, i): P => { const e = entry[i]!; return [mix(p[0], e[0], lie), mix(p[1], e[1], lie)]; })), b], 3.6 * px); if (n.blink) h.gold([at_([24, y0 - 1]), at_([24, mix(12, 24, lie)])], 3.2 * px); return;
    }
    /* 6 and 7: the large blade. It comes out of the small one, and in the end the eye follows the five that fall */
    if (t > 0.549 && t < 0.715) {
      const z = mix(0.5, 1, smooth(0.549, 0.583, t)), c = to(camOf(n, C.blade), gatePoint(-9, 23, 60)), M0 = camOf(n, C.blade), up = smooth(0.688, 0.709, t) * 900 * k0, jolt = Math.sin(q.shake * 9) * q.shake * 2.4, steps = 25 * (1 - line(0.572, 0.638, t)), whole = Math.floor(steps), at_ = whole + smooth(0.25, 0.85, steps - whole);
      drawBlade(h, [M0[0] * z, 0, 0, M0[3] * z, c[0] + (M0[4] - c[0]) * z, c[1] + (M0[5] - c[1]) * z - up + jolt], { at: at_, fall: q.fall.v, u: line(0.549, 0.58, t), drop: line(0.678, 0.694, t) }); if (t > 0.57 && t < 0.69) return;
    }
    if (t >= 0.6 && t < 0.69) return;
    /* 3, 4, 5: the number goes in, five are missing, everything comes apart. 8, 9: the rest of it, and the way back */
    const open = apart > 0.02, tailEnd = t >= 0.86, only = t > 0.6 && t < 0.772 ? ['case', 'lost', 'shadow'] : undefined, g8 = line(0.772, 0.8, t), out = own === null || t < 0.8 ? Math.max(smooth(0.806, 0.834, t), t < 0.86 ? smooth(0, 1, q.pull.v) : 0) : t < 0.84 ? 1 : q.home.v, landing = t < 0.73 && t > 0.6 ? (1 - line(0.7, 0.716, t) ** 2) * 420 + 12 * Math.sin(line(0.716, 0.728, t) * Math.PI) : 0;
    let pieces: Sort[] = [], ring = smooth(0.17, 0.185, t), err = 0, ok = 0, count = 0;
    if (t < 0.6) { pieces = row(RAW, smooth(0.178, 0.255, t)); pieces.forEach((s, i) => { if (i >= CUT) s.a = (s.a ?? 1) * q.five.v; }); count = t < 0.29 ? 27 * line(0.24, 0.25, t) : CUT; err = line(0.288, 0.306, t); }
    else if (!tailEnd) { const away = smooth(0.806, 0.84, t); pieces = row(RAW.slice(0, CUT), 1).map((s) => ({ ...s, x: s.x + 920 * away, a: clamp((890 - s.x - 920 * away) / 24) })); ring = 1; }
    else if (own === null) { pieces = row(RAW, smooth(0.864, 0.9, t), line(0.914, 0.95, t)); count = mix(27, 22, smooth(0.93, 0.95, t)) * line(0.89, 0.9, t); ok = line(0.955, 0.975, t); ring = 1; }
    else { pieces = row(q.chars, smooth(0, 1, q.way.v), smooth(0, 1, q.bare.v)); const bare = q.chars.filter((c) => c !== ' ').length; count = mix(q.chars.length, bare, q.bare.v) * line(0.9, 1, q.way.v); err = q.err.v; ok = q.ok.v; ring = 1; }
    if (open && !only) for (const [x, y] of [[24, 18], [892, 18]] as P[]) { const a = to(m, W3(x, y, 88, apart, 'screws')), b = to(m, W3(x, 24, 30, apart, 'case')), N = Math.round((b[1] - a[1]) / 7); for (let i = 0; i < N; i += 2) h.run([[a[0], mix(a[1], b[1], i / N)], [a[0], mix(a[1], b[1], (i + 1) / N)]], 0.8, { alpha: 0.6 * seen }); }
    /* the gate on its way out: it stands behind the closed machine or beside the open one */
    const gateIn = out <= 0, G0 = larger(push(m, 0, LIFT.rail * (1 - apart)), t > 0.77 ? big : 1), P1 = camOf(n, look(GATE, C.park, C.parkZ)), G1 = blend(G0, P1, out), lift = Math.sin(Math.PI * out) * 120 * k0, Gm: M = [G1[0], 0, 0, G1[3], G1[4], G1[5] - lift], taken = t >= 0.772 && out > 0; if (taken && !open) small(h, Gm, clamp(out * 5), 1, 1);
    const bad = own !== null && err > 0 ? checkIban(own) : null;
    machine(h, m, {
      k: apart, ring, row: pieces, err: t < 0.6 ? err : apart > 0 ? 0 : err, errText: t < 0.86 ? 'Invalid IBAN.' : bad ? short(bad) : undefined, status: ok, statusText: ok > 0 ? (own === null || plain(own).startsWith('DE') ? '22 of 22' : `${plain(own).length} characters`) : undefined, tick: line(0.3, 1, ok), gate: open && gateIn && !only ? clamp(apart * 5) * (t > 0.77 ? g8 : 1) : 0, gateUp: q.up.gate.v, gateZ: big, lost: apart > 0.02 && !(t > 0.6 && t < 0.7) ? 1 : 0, lostUp: landing, a: seen, only: only as string[] | undefined,
      grow: t > 0.77 && t < 0.802 ? (p) => (p === 'case' || p === 'lost' || p === 'shadow' ? 1 : g8) : undefined, up: (p) => q.up[p.startsWith('ring') ? 'ring' : (p as PartName)]?.v ?? 0, tone: (p) => { const k = p.startsWith('ring') ? 'ring' : p.startsWith('label') || p === 'arms' ? 'label' : p.startsWith('hint') ? 'hint' : p.startsWith('error') ? 'error' : p === 'heads' || p === 'shanks' ? 'lid' : p === 'rail' ? 'row' : p === 'lost' ? 'case' : p; return q.dim[k as PartName]?.v ?? 1; },
    });
    if (taken && open) small(h, Gm, 1);
    /* its name in the code stands beside it, goes with it, and is struck out on the way */
    const tag = word.current; if (tag) { const from: P = ph ? [n.ox + 226 * k0, n.oy + (C.open.y + 1200 * C.open.z + 10) * k0] : [n.ox + 1024 * k0, n.oy + (78 + 852 * 0.6) * k0], end: P = ph ? [n.ox + 318 * k0, G1[5] + 836 * G1[3] + 62 * k0] : [P1[4] + 846 * P1[0], P1[5] + 836 * P1[3] + 88 * k0], u = smooth(0.1, 0.9, out), w = tag.offsetWidth, x = Math.min(mix(from[0], end[0] - w / 2, u), n.W - w - 16), y = mix(from[1], end[1], u); tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; tag.toggleAttribute('data-out', out > 0.55); if (!ph && t > 0.78 && t < 0.86 && out < 0.1) { const g = to(G0, [872, 846]); h.run([g, [x - 12, y + 10]], 1, { alpha: g8 * (1 - out * 10) }); h.run([g, g], 5.5, { alpha: g8 * (1 - out * 10) }); } }
    if (only) return;
    /* the one that does not belong here, found: a golden outline */
    if (at.current.told === 'gate' && t < 0.57 && t > 0.42) { const g = larger(push(m, 0, LIFT.rail * (1 - apart) - q.up.gate.v), big); h.gold(unit(aroundGate(), g), 3 * px, { alpha: seen }); }
    /* the golden line: on the glass, and when the machine is open, on the rail */
    const inn = goldIn(n, m, apart), kk = apart, a = mixP(to(m, W3(24, 40, 85, kk)), to(m, W3(28, 58, 34, kk, 'rail')), kk), b = mixP(to(m, W3(890, 40, 85, kk)), to(m, W3(890, 58, 34, kk, 'rail')), kk), fade = seen * (t > 0.77 && t < 0.8 ? g8 : 1); h.gold([...curve([...inn.slice(0, 3), a]), b], 3.6 * px, { alpha: fade });
    if (!open && n.blink) { const x = count < 0.5 ? 26 : Math.min(888, mix(SLOT(Math.max(0, Math.ceil(count) - 1)) + 33, SLOT(Math.max(0, Math.floor(count) - 1)) + 33, Math.ceil(count) - count)); h.gold([to(m, W3(x, 41, 85)), to(m, W3(x, 90, 85))], 3.2 * px); }
    /* leaders to the six names */
    const lead = Math.min(line(0.42, 0.45, t), 1 - line(0.545, 0.556, t)); if (lead > 0 && !ph) NAMES.forEach((s, i) => { const u = clamp(lead * 3 - i * 0.34); if (u <= 0) return; const p = to(m, [s.at[0], s.at[1] - q.up[s.k].v]), e: P = [n.ox + 1122 * k0, n.oy + s.y * k0], v = q.dim[s.k].v; h.run([p, [mix(p[0], e[0], u), mix(p[1], e[1], u)]], 1, { alpha: 0.6 * v }); h.run([p, p], 5.5, { alpha: v }); });
  };

  const { sec, see, canvas, now } = useStage({ plates: ['field'], draw, alive, rest: REST, onStep: (t) => { let k = 0; STEP.forEach((s, i) => { if (t >= s) k = i; }); setStep(k); setTail(t > 0.885); setOpen(t > 0.412 && t < 0.549); setGone(t > 0.782); place.current = t; if (t < 0.4 || t > 0.6) setTold(null); if (t < 0.765 || t > 0.87) setPulled(false); if (t > 0.84 && kept<Blade>(BLADE) !== 'out') keep<Blade>(BLADE, 'out'); }, warm: () => { void need('gate', 'button', 'hand'); } });
  const find = (x: number, y: number): PartName | null => { const b = canvas.current!.getBoundingClientRect(), p = to(inv(camOf(now, cams(now).open)), [x - b.left, y - b.top]); const near = (s: string, d = 0) => (O.field?.[s] ?? []).some((q) => inside(q, p[0], p[1] + d)); if (near('gate') || near('gateback') || (Math.abs(p[0] - 846) < (phone ? 74 : 26) && p[1] > (phone ? 730 : 752) && p[1] < 916)) return 'gate'; for (const k of PARTS) if (SHAPES[k].some((s) => near(s))) return k; return null; };
  const place = useRef(0), stop = useRef(() => {}); useEffect(() => () => stop.current(), []);
  /** the page goes on by itself after a press, but only if the visitor does not move it first */
  const onward = useCallback((to_: number, wait: number, from: number, till: number) => { stop.current(); const ways = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const, id = window.setTimeout(() => { end(); if (place.current > from && place.current < till) goTo(sec.current, to_, calmMotion()); }, calmMotion() ? 0 : wait), end = () => { window.clearTimeout(id); ways.forEach((w) => window.removeEventListener(w, end)); stop.current = () => {}; }; stop.current = end; ways.forEach((w) => window.addEventListener(w, end, { passive: true })); }, [sec]);
  const press = useCallback((k: PartName) => { setTold(k); if (k === 'gate') { keep<Blade>(BLADE, 'found'); onward(0.605, 900, 0.42, 0.56); } }, [onward]);
  const pull = () => { if (pulled) return; setPulled(true); keep<Blade>(BLADE, 'out'); onward(1, 1000, 0.765, 0.86); };
  const touch = step === 4 && open, grip = step === 8 && gone && !pulled;

  /* the real field below the machine. The browser itself cuts, exactly as it does on a bad page */
  const paste = () => { const el = box.current; setLeft(false); setNote(null); r.current.way.v = 0; r.current.bare.v = 0; r.current.wait = 0; let done = false; if (el) { el.focus({ preventScroll: true }); el.select(); try { done = document.execCommand('insertText', false, EXAMPLE); } catch { /* an old browser */ } if (phone) el.blur(); } if (!done || !el) setMine(blade === 'in' ? EXAMPLE.slice(0, 22) : EXAMPLE); else setMine(el.value); };
  useEffect(() => { if (mine === null) return; if (blade === 'in' && mine.length === 22 && mine === EXAMPLE.slice(0, 22)) setNote('The browser kept 22 characters and dropped five: four digits and a space. It said nothing.'); else setNote(null); }, [mine, blade]);
  const turn = (v: 'in' | 'out') => { if (mine === null) setMine(value || EXAMPLE); setBlade(v); setLeft(false); keep<Blade>(BLADE, v); if (v === 'in') { r.current.bare.v = 0; } };
  const list: Line[] = [
    { h: 'This is a text field.', p: 'A name, a box, and a line where you write.' }, { h: 'Inside, it is a machine.', p: 'Every part has a job. Let’s use it before we open it.' }, { h: 'You paste your bank number.', p: 'It is right. You copied it from your bank, with the spaces.' }, { h: 'The form says no.', p: 'You check every digit. You find nothing.' },
    { at: 88, h: 'One part does not belong in here.', p: told ? TOLD[told].p : 'Which one? Press it.', small: told ? TOLD[told].small : undefined }, { at: 860, h: 'It counts to 22.', p: 'The rule is well meant: a German IBAN has 22 characters.' }, { at: 860, h: 'Then it cuts.', p: 'With its spaces, your number has 27. The last five don’t get in, and nobody tells you.' },
    { h: 'Here is the rest of your number.', p: 'Your number was right. The form was wrong, not you.', small: 'In the browser these five characters are simply gone. The box is my picture for it.' }, { at: 88, h: 'Take the blade out.', p: 'In the code it is one word.', act: <Btn size="s" onClick={pull}>Take it out</Btn> }, blade === 'in' ? { h: 'With the blade, the same number is wrong.', p: 'The form keeps 22 characters, and four of them are spaces.' } : mine !== null && !fits ? { h: 'Without the blade, spaces are fine.', p: 'When you leave the field, it says what is wrong.' } : { h: 'Without the blade, it simply works.', p: `The form takes the spaces out itself. ${mine === null ? 22 : plain(mine).length} are left, and the number fits.` },
  ];
  return (
    <section ref={sec} id="field" data-part="One field" className="kt-one">
      <div ref={see} className="kt-stage" data-step={step}>
        <canvas ref={canvas} role="img" aria-label="A text field, drawn as a machine: name plate, hint, error plate, focus ring, frame, glass, and a row of 27 metal letters that spell a bank number. Between the 22nd and the 23rd letter stands a blade." data-hit={(touch && over) || (grip && over === 'gate') ? '' : undefined} onPointerMove={(e) => { if ((touch || grip) && e.pointerType === 'mouse') setOver(find(e.clientX, e.clientY)); }} onPointerLeave={() => setOver(null)} onClick={(e) => { if (!touch && !grip) return; const k = find(e.clientX, e.clientY); if (grip) { if (k === 'gate') pull(); } else if (k) press(k); }} />
        <Say list={list} step={step} />
        <div className="k-hide" aria-live="polite">{touch && told ? <>{TOLD[told].p} {TOLD[told].small}</> : null}</div>
        {/* never out of reach of the Tab key: the page comes to whatever gets the focus */}
        <ul className="kt-names" data-on={touch ? '' : undefined} onFocus={() => { if (place.current < 0.42 || place.current > 0.549) goTo(sec.current, 0.47, calmMotion()); }}>
          {NAMES.map((s) => <li key={s.k} style={phone ? undefined : spot(1130, s.y)}><button type="button" data-dim={over && over !== s.k ? '' : undefined} aria-pressed={told === s.k} onClick={() => press(s.k)} onPointerEnter={() => setOver(s.k)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(s.k)} onBlur={() => setOver(null)}><b>{s.t}</b><span>{s.p}</span></button></li>)}
          <li className={phone ? 'k-hide' : 'kt-gate'} style={phone ? undefined : spot(360 + 846 * 0.6, 78 + 836 * 0.6)}><button type="button" aria-label="a part without a name" onClick={() => press('gate')} onFocus={() => setOver('gate')} onBlur={() => setOver(null)}></button></li>
        </ul>
        <p ref={word} className="kt-word" data-on={gone && (blade === 'out' || step === 8) ? '' : undefined} aria-hidden="true"><code>maxlength="22"</code></p>
        <div className="kt-real" data-on={step === 9 ? '' : undefined} onFocus={() => { if (place.current < 0.86) goTo(sec.current, 1, calmMotion()); }}>
          <Field id="kt-iban" className="kt-real-f" label="IBAN" hint="A German IBAN has 22 characters. Spaces are fine." box={box} value={value} maxLength={blade === 'in' ? 22 : undefined} spellCheck={false} autoCapitalize="characters" autoComplete="off" onChange={(v) => { setMine(v); if (left && !checkIban(v)) setLeft(false); }} onBlur={() => { if (mine !== null && mine !== '') setLeft(true); }} error={wrong} good={fits && !wrong ? `IBAN fits, ${plain(value).length} characters` : undefined} busy={note} />
          <div className="kt-real-b"><Btn size="s" onClick={paste}>{phone ? 'Paste it' : 'Paste the number'}</Btn><Seg label="The blade" value={blade} options={[['out', 'blade out'], ['in', 'blade in']] as const} onChange={turn} /><small>This is an example number. Please don’t type your own. Nothing is sent or stored.</small></div>
        </div>
      </div>
    </section>
  );
}
const unitMap = (q: readonly P[], f: (p: P) => P) => q.map(f), mixP = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
/** a message cut to the length of the plate */
const short = (s: string) => (s.length > 64 ? s.slice(0, s.indexOf('.') + 1) : s);
/** how the golden line comes in from the left edge of the window: a climb onto the glass, or straight along the rail */
export function goldIn(n: Now, m: M, k: number): P[] {
  const S0 = n.S, l = to(m, W3(-60, 40, 90, k)), e = to(m, W3(0, 40, 90, k)), a = to(m, W3(24, 40, 85, k)), shut: P[] = [[Math.min(-20, l[0] - 260 * S0), l[1] + 40 * S0], [l[0] - 240 * S0, l[1] + 40 * S0], [l[0] - 90 * S0, l[1] + 16 * S0], mixP(e, a, 0.6)], r = [-1300, -700, -200, 28].map((x) => to(m, W3(x, 58, 34, k, 'rail'))); return shut.map((p, i) => mixP(p, r[i]!, k));
}
