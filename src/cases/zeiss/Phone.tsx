import { useEffect, useRef, useState } from 'react';
import { plain } from '../../board/core/worlds';
import { Say, Unfold, useStrip, useWorld, Who } from '../../phone/parts';
import type { Band } from '../../board/core/types';
import { cam, clamp, mix, mul, smooth, type Pt, type Room } from '../../phone/strip';
import { loadPlate, prepare, type Plate } from '../../ui/ink';
import { calmMotion } from '../../ui/kit';
import { pieces, rgb, type M } from '../../ui/lines';
import A from './anatomy.json';
import { HEALTHY, moves, STUCK, TONES, warm } from './ear';
import { chain, push, type Run } from './drum';
import { Own } from './Own';
import './phone.css';

/* THE EAR ON THE PHONE. The plate of the ear in section, turned by 90 degrees:
   the canal runs down, the way the thumb runs. The golden line falls in as
   sound, moves the eardrum, goes over the three bones into the snail, out
   along the nerve, and becomes what the machine measures. */
const DARK = '#12110f', LIGHT = '#f3efe6', INK = '#17181b', Z = 1.25, SKIN = 399;
/** plate units to units of a 390 px wide window; 0 = where the skin ends and the head begins */
const X = (py: number) => 195 - (py - 405) * Z, Y = (px: number) => (px - SKIN) * Z;
/* the eardrum and the bones, as in Hear.tsx */
const D = A.drum, IN = D.inward as Pt, UMBO = D.umbo as Pt, PIVOT: Pt = [603, 318], ARM = UMBO[1] - PIVOT[1];
const gives = (x: number, y: number) => { const e = ((x - D.centre[0]!) * D.along[0]! + (y - D.centre[1]!) * D.along[1]!) / D.half; return Math.max(0, 1 - e * e) ** 0.85; };
const SNAIL = ([[680, 373, 7], [686, 368, 10], [693, 364, 13], [700, 361.5, 16], ...A.snail] as [number, number, number][]).map((q, i, l) => { const a = l[Math.max(0, i - 2)]!, b = l[Math.min(l.length - 1, i + 2)]!, tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty) || 1; return [q[0], q[1], q[2], -ty / n, tx / n] as const; });
const INSIDE = ['skin', 'bone', 'canal', 'cavity', 'tube', 'cochlea', 'semicircular', 'nerve'], FADE: Record<string, number> = { bone: 0.5, skin: 0.7 };
const EDGE: Pt[] = ([[360, 171], [372, 194], [384, 225], [391, 258], [396, 294], [396, 329], [401, 348], [401, 355], [399, 372], [396, 414], [393, 454], [395, 480], [399, 520], [399, 549], [395, 578], [385, 603], [373, 622], [357, 635]] as Pt[]).map(([x, y]) => [X(y), Y(x)]);
/** the head begins here: the paper turns dark along the skin */
const HEAD = `M400 ${EDGE[0]![1].toFixed(1)}${EDGE.map(([a, b]) => `L${a.toFixed(1)} ${b.toFixed(1)}`).join('')}V20H400Z`;

/* ── the ear, taken apart once. Every stroke gets its time from how deep it lies, so the drawing grows downwards ── */
const DEEP: Pt = [115, 960], Q = 1.6, SECONDS = 4.8, ILL = 1, EARS = [HEALTHY, STUCK] as const, SIDE = ['Right ear', 'Left ear'] as const;
let ear: { P: Plate; data: Float32Array; n: number; part: Map<string, [number, number]> } | null = null, drum: Run[] | null = null, started: Promise<void> | null = null;
const begin = () => (started ??= Promise.all([
  loadPlate('/board/plates/ear.json').then((f) => {
    const P = prepare(f), all = DEEP[1] - DEEP[0]; for (const k of P.s) { let a = 1e9, b = -1e9; for (let i = 0; i < k.p.length; i += 2) { a = Math.min(a, k.p[i]!); b = Math.max(b, k.p[i]!); } k.t0 = clamp((a - DEEP[0]) / all, 0, 0.94); k.t1 = Math.min(1, k.t0 + 0.02 + 0.8 * ((b - a) / all)); }
    const q = pieces(P.s, gives); ear = { P, data: q.data, n: q.n, part: new Map([...q.part].map(([i, r]) => [P.g[i]!, r])) };
  }),
  warm(Q).then((r) => { drum = r; }),
]).then(() => {}, () => {}));
if (typeof window !== 'undefined') void begin();

const rise = (u: number, i: number, f: number) => moves(clamp(u), EARS[i]!) * 150 * smooth(0, 0.1, Math.min(u, 1 - u)) * smooth(0, 0.02, f * 1.03 - u);

export default function EntStrip() {
  const [pick, setPick] = useState<number | null>(null), [done, setDone] = useState(false), bands = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)], num = useRef<HTMLElement>(null);
  const st = useRef({ ph: 0, deep: 0, p: [0, 0], f: 0, run: false, beat: 0 });
  /** the swing of the air, and how far eardrum and hammer give way */
  const move = (r: Room) => { const s = r.calm ? 0.8 : Math.sin(st.current.ph), dx = IN[0] * s * 7, dy = IN[1] * s * 7; return { dx, dy, turn: -dx / ARM }; };
  const strip = useStrip({
    above: 424,
    line: (r) => {
      const u = r.u, q = st.current, ph = q.ph, { dx, dy, turn } = move(r), P = (px: number, py: number): Pt => [X(py) * u, Y(px) * u], top = -771, p: Pt[] = ([[-8, 372], [40, 372], [90, 373], [140, 380], [172, 398], [185, 424]] as Pt[]).map(([a, b]) => [a * u, (b + top) * u]);
      /* sound: a wave between the walls of the canal */
      const y0 = 446 + top, y1 = Y(594); for (let y = y0; y < y1; y += 4) { const px = SKIN + y / Z, c = X(mix(413, 392, smooth(376, 470, px))); p.push([(c + Math.sin(((y - y0) / 62) * 6.2832 - ph) * 30 * smooth(y0 - 10, y0 + 300, y) * (1 - smooth(y1 - 46, y1, y))) * u, y * u]); }
      /* over the bones: up the hammer, across, down the anvil, through the stirrup */
      const c = Math.cos(turn), s = Math.sin(turn), B = (px: number, py: number): Pt => { const a = px - PIVOT[0], b = py - PIVOT[1]; return P(PIVOT[0] + a * c - b * s, PIVOT[1] + a * s + b * c); };
      p.push(P(UMBO[0] + dx, UMBO[1] + dy), B(598, 372), B(596, 345), B(602, 322), B(616, 316), B(630, 328), B(640, 350), B(646, 372), P(664, 376));
      /* the snail: a wave that ends at the place of its tone */
      const n = SNAIL.length, pk = (n - 1) * 0.62; for (let j = 0; j < 2 * n - 1; j++) { const i = j / 2, a0 = SNAIL[Math.floor(i)]!, b0 = SNAIL[Math.ceil(i)]!, a = a0.map((v, l) => (v + b0[l]!) / 2), k = i / pk, env = k <= 1 ? 0.2 + 0.8 * k * k : Math.exp(-(((i - pk) / 4) ** 2)), o = Math.sin(2 * Math.PI * (5 * k + 2 * k ** 5) - ph) * env * smooth(0, 9, i) * a[2]! * 0.52; p.push(P(a[0]! + a[3]! * o, a[1]! + a[4]! * o)); }
      ([[748, 384], [790, 366], [830, 356], [868, 340], [905, 322]] as Pt[]).forEach(([a, b]) => p.push(P(a, b))); const e = Y(905); p.push([340 * u, (e + 50) * u], [r.rail - 3, (e + 95) * u], [r.rail, (e + 150) * u]);
      const b = bands.map((x) => r.box(x.current)); if (!b[0]!.h) { p.push([r.rail, r.h]); return p; }
      const lx = r.rail - 36 * u, a0 = b[0]!.y; p.push([r.rail, a0 - 110], [r.rail, a0 - 70], [r.rail - 5, a0 - 38], [lx, a0 - 8]);
      b.forEach((x, i) => { for (let k = 0; k <= 60; k++) { const v = k / 60; p.push([lx - rise(v, i, q.f) * u, x.y + 6 + v * (x.h - 12)]); } });
      const z = b[1]!.y + b[1]!.h; p.push([lx, z + 16], [r.rail - 6, z + 44], [r.rail, z + 76], [r.rail, r.h]); return p;
    },
    draw: (s) => {
      const q = st.current, { L, u } = s, lit = s.top < Y(960) * u && s.bottom > -400 * u; let alive = false;
      if (ear && s.top - s.H < Y(960) * u) {
        if (!L.has('ear')) L.set('ear', ear.data, ear.n);
        const want = clamp((s.reach / (Z * u) + SKIN + 50 - DEEP[0]) / (DEEP[1] - DEEP[0]), 0, 1.02); q.deep = s.calm ? 1.1 : q.deep + Math.max(0, want - q.deep) * (1 - Math.exp(-s.dt * 5)); if (q.deep < want - 0.002) alive = true;
        if (!s.calm && lit) { q.ph += s.dt * 5.2; alive = true; }
        const { dx, dy, turn } = move(s), m = s.m([0, Z * u, -Z * u, 0, (195 + 405 * Z) * u, -SKIN * Z * u]), T = (a: number, o: Pt, p: Pt): M => { const c = Math.cos(a), k = Math.sin(a); return mul(m, [c, k, -k, c, o[0] + p[0] - (c * o[0] - k * o[1]), o[1] + p[1] - (k * o[0] + c * o[1])]); };
        const put = (n: string, ink: string, M2 = m, shift?: Pt) => { const r = ear!.part.get(n); if (r) L.draw('ear', { m: M2, color: rgb(ink), p: q.deep, alpha: FADE[n] ?? 1, thick: (Z * u) ** -0.5, least: 0.42, from: r[0], to: r[1], shift }); };
        s.cut(-430 * u, 669 * u, () => {
          for (const n of INSIDE) put(n, LIGHT); put('drum', LIGHT, m, [dx, dy]); const h = T(turn, PIVOT, [0, 0]), my = turn * (641 - PIVOT[0]); put('malleus', LIGHT, h); put('incus', LIGHT, h); put('stapes', LIGHT, T(-my * 0.012, [676, 375], [-turn * (377 - PIVOT[1]), my * 0.45]));
          s.veil(548 * u, 655 * u, 700 * u);
        });
        put('pinna', INK);
        const lead = (a: Pt, b: Pt, at: number) => { const k = clamp((s.reach - at * u) / (60 * u)); if (k > 0) s.lead([a[0] * u, a[1] * u], [b[0] * u, b[1] * u], LIGHT, k); };
        lead([92, Y(585) + 10], [X(425), Y(588)], Y(588)); lead([106, Y(745) + 10], [X(440), Y(745)], Y(745));
      }
      /* two eardrums, larger than the phone */
      const b = bands.map((x) => s.box(x.current));
      if (drum && b[1]!.h && s.bottom + 300 > b[0]!.y) {
        if (!L.has('drum')) { const k = chain(drum); L.set('drum', k.d, k.n); }
        if (q.run) {
          q.f += s.dt / SECONDS; q.beat += s.dt * (7 + 13 * Math.min(1, q.f)); alive = true; if (num.current) num.current.textContent = String(Math.max(1, Math.round(Math.min(1, q.f) * TONES)));
          if (q.f >= 1.02) { q.f = 1.1; q.run = false; q.beat = 0; setDone(true); }
        }
        b.forEach((x, i) => {
          if (!s.calm) { if (s.reach > x.y - 20 && q.p[i]! < 1) { q.p[i] = Math.min(1, q.p[i]! + s.dt / 1.5); alive = true; } } else q.p[i] = 1;
          const S = 206 * u, swing = q.run ? Math.sin(q.beat) * moves(Math.min(1, q.f), EARS[i]!) * 1.25 : 0, p = 1 - (1 - q.p[i]!) ** 1.8;
          s.cut(x.y, x.y + x.h, () => { if (p > 0) L.draw('drum', { m: s.m(cam([0, 0], [138 * u, x.y + x.h / 2 - 4], S, 0, i === 1)), color: rgb(LIGHT), p, alpha: 0.86, thick: Math.max(0.62, Math.min(1.7, S / 190)) / S, least: 0.4, ...push(swing) }); const deep = i ? 148 : 74; s.veil(x.y + x.h - deep, x.y + x.h - (i ? 40 : 4), x.y + x.h); });
        });
        s.pen([[0, b[1]!.y - 2], [s.W, b[1]!.y - 2]], { ink: LIGHT, alpha: 0.35 });
      }
      return alive;
    },
  });
  useEffect(() => { void begin().then(() => strip.again()); }, [strip]);
  const test = (i: number) => { const q = st.current; setPick(i); setDone(false); q.f = 0; q.beat = 0; q.run = true; if (calmMotion()) { q.f = 1.1; q.run = false; setDone(true); } strip.again(); };
  return (
    <div className="z-ph">
      <svg className="p-ground z-ph-head" viewBox="0 -80 390 100" preserveAspectRatio="none" aria-hidden="true"><path d={HEAD} fill={DARK} /></svg>
      <div className="z-ph-ear" role="img" aria-label="A right ear in section, turned so that the ear canal runs down the page. Sound falls in, moves the eardrum and the three small bones, and a wave runs through the cochlea." />
      <Say x={24} y={Y(585)} ground={DARK}><b>eardrum</b></Say><Say x={24} y={Y(745)} ground={DARK}><b>cochlea</b><span>sorts the sounds</span></Say>
      <div className="z-ph-q"><Who line="UX internship, 2024" /><h2 className="k-h p-h">Which of 320 pictures is this?</h2><p className="p-p">{plain(useWorld())}</p></div>
      <div className="z-ph-t">
        <div className="z-ph-w" aria-live="polite"><h3 className="k-h p-h">{!done ? 'One ear has a problem. Which one?' : pick === ILL ? 'Yes, the left one.' : 'It was the left one.'}</h3>
          <p className="p-p">{pick === null ? <>In a photo they look the same. Tap one.<br />Both ears are simulated.</> : !done ? <span aria-hidden="true">Playing 320 sounds into both ears.<br /><b ref={num} className="k-num">1</b></span> : 'There is fluid behind it. A photo can look normal, so the doctor has to see the eardrum move.'}</p></div>
        {SIDE.map((n, i) => <div key={n} className="z-ph-b"><button ref={bands[i]} type="button" onClick={() => test(i)} aria-label={done ? `Play the sounds again. ${n}: ${i ? 'hardly moves' : 'swings'}` : n}><b>{n}</b>{done && <span>{i ? 'hardly moves' : 'swings'}</span>}</button>{i === 1 && <Unfold quiet={!done} />}</div>)}
      </div>
      <Own className="z-ph-own">Movement strongly enlarged.</Own>
    </div>
  );
}
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/ear.json', c: [690, 385], at: [240, 74], z: 1.15, r: 90, fade: { bone: 0.4 } };
