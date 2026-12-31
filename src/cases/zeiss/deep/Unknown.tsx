import { useMemo, useRef } from 'react';
import { usePhone } from '../../../phone/when';
import { calmMotion, useLoop, useVisible } from '../../../ui/kit';
import { HEALTHY, level, moves, nano } from '../ear';
import { band, GOLD, heard, lineOf } from '../panes';
import { Own } from '../Own';
import { HAMMER, skin } from '../scan';
import './deep.css';

/* What nobody knows about this screen, and how one would find out. The plate is made like the ones
   in old books on optics: version 6, an eye in section, and the light between them. The eye wanders
   over all four views for the same time each: where a doctor looks was never measured, so the
   drawing must not say it either. */
type P = readonly [number, number];
interface R4 { x: number; y: number; w: number; h: number }
/** where everything lies. Wide: the screen, and the eye beside it. Phone: the screen as it is on the phone, and the eye below it, looking up. Nothing is cut off at an edge. turn = how far the eye is turned (it is drawn looking to the left) */
interface Plan { view: string; pic: R4; mv: R4; hr: R4; ph: R4; eye: P; er: number; turn: number }
const WIDE: Plan = { view: '0 28 748 304', pic: { x: 12, y: 82, w: 330, h: 196 }, mv: { x: 350, y: 82, w: 160, h: 61 }, hr: { x: 350, y: 149.500, w: 160, h: 61 }, ph: { x: 350, y: 217, w: 160, h: 61 }, eye: [656, 147], er: 66, turn: 0 };
const TALL: Plan = { view: '0 0 350 416', pic: { x: 9, y: 9, w: 332, h: 150 }, mv: { x: 9, y: 167, w: 106, h: 60 }, hr: { x: 122, y: 167, w: 106, h: 60 }, ph: { x: 235, y: 167, w: 106, h: 60 }, eye: [118, 342], er: 54, turn: 90 };
const line = (a: P, b: P) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const mix = (a: P, b: P, u: number): P => { const e = u * u * (3 - 2 * u); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; };
function places({ pic: PIC, mv: MV, hr: HR, ph: PH, eye: EYE, er: ER, turn }: Plan) {
  const mv = (f: number): P => [MV.x + 8 + f * (MV.w - 16), MV.y + MV.h - 4 - level(nano(f, HEALTHY)) * (MV.h - 8)], hr = (f: number): P => [HR.x + 14 + f * (HR.w - 28), HR.y + 12 + heard(250 * 32 ** f, false) * 0.62], pic = (f: number): P => [PIC.x + f * PIC.w, PIC.y + skin(f) * PIC.h];
  /* the eye is computed looking to the left, and everything that goes to it is turned with it */
  const on = (r: number, deg: number): P => [EYE[0] + r * Math.cos((deg * Math.PI) / 180), EYE[1] + r * Math.sin((deg * Math.PI) / 180)], c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), by = (a: P, k: number): P => [EYE[0] + (a[0] - EYE[0]) * c - (a[1] - EYE[1]) * s * k, EYE[1] + (a[0] - EYE[0]) * s * k + (a[1] - EYE[1]) * c];
  const lens: P = [EYE[0] - ER + 7, EYE[1]], pupil = by(lens, 1);
  /** where the light from a point lands: upside down on the back of the eye */
  const lands = (p: P): P => { const a = by(p, -1), k = (lens[1] - a[1]) / (lens[0] - a[0]), dx = lens[0] - EYE[0], A = 1 + k * k, C = dx * dx - (ER - 5) ** 2, t = (-dx + Math.sqrt(dx * dx - A * C)) / A; return by([lens[0] + t, lens[1] + k * t], 1); };
  /** once around the photo, along the inside of its rim */
  const eardrum = (u: number): P => [PH.x + PH.w / 2 + 15 * Math.cos(u * 2 * Math.PI - Math.PI / 2), PH.y + PH.h / 2 + 15 * Math.sin(u * 2 * Math.PI - Math.PI / 2)], scan = (u: number) => pic(0.12 + 0.7 * u);
  /** where the look rests: for the same time on each of the four views */
  const EACH = 2.6, GO = 0.5, look: [number, (u: number) => P][] = [[EACH, scan], [GO, (u) => mix(scan(1), mv(0), u)], [EACH, mv], [GO, (u) => mix(mv(1), hr(0), u)], [EACH, hr], [GO, (u) => mix(hr(1), eardrum(0), u)], [EACH, eardrum], [GO, (u) => mix(eardrum(1), scan(0), u)]];
  return { mv, hr, pic, eardrum, on, lens, pupil, lands, look, lap: look.reduce((n, x) => n + x[0], 0) };
}

const any = (i: number) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
function plate(G: Plan, tall: boolean) {
  const { pic: PIC, mv: MV, hr: HR, ph: PH, eye: EYE, er: ER } = G, { mv, hr, pic, eardrum, on, lens: PUPIL, pupil, lands } = places(G);
  let bars = '', echo = '', rays = '', inner = '', wall = '', lens = '', ticks = '', drum = '', grid = '';
  for (let i = 0; i <= 92; i++) { const f = 0.09 + (0.745 * i) / 92, [x, y] = pic(f), n = any(i), m = any(i + 200), q = any(i + 400); bars += `M${x.toFixed(1)} ${(y - 2.6).toFixed(1)}V${(y + 2.6).toFixed(1)}`; if (n > 0.2) echo += `M${x.toFixed(1)} ${(y + 5.5 + n * 2).toFixed(1)}v${(1.4 + 2 * m).toFixed(1)}`; if (m > 0.4) echo += `M${x.toFixed(1)} ${(y + 10.5 + q * 3).toFixed(1)}v${(1 + 1.6 * n).toFixed(1)}`; if (q > 0.62) echo += `M${x.toFixed(1)} ${(y + 16 + m * 5).toFixed(1)}v1.300`; if (Math.abs(f - HAMMER) < 0.035) bars += `M${x.toFixed(1)} ${(y + 3).toFixed(1)}v${(15 * Math.exp(-(((f - HAMMER) / 0.022) ** 2))).toFixed(1)}`; echo += n > 0.22 ? `M${x.toFixed(1)} ${(PIC.y + PIC.h * 0.93 - Math.sin(f * 3.4) * 7).toFixed(1)}v2.200` : ''; }
  for (let i = 0; i < 16; i++) { const l = PIC.x + 2 + i * 1.75, r = PIC.x + PIC.w * 0.845 + i * 3.1; bars += `M${l} ${PIC.y + 16 + i * 7.6}v7`; if (r < PIC.x + PIC.w - 2) bars += `M${r} ${PIC.y + 25 + i * 6.2}v7`; for (let j = 1; j < 6; j++) if (any(i * 7 + j) > 0.12 + j * 0.09) { const y = PIC.y + 16 + i * 7.6 + 4 + j * 7; if (y < PIC.y + PIC.h - 4) echo += `M${l} ${y}v2.400`; if (r < PIC.x + PIC.w - 2) echo += `M${r} ${PIC.y + 28 + i * 6.2 + j * 7}v2.400`; } }
  /* as many rays from each of the four views */
  for (let i = 0; i <= 6; i++) for (const [k, a] of [pic(0.12 + (0.7 * i) / 6), mv(i / 6), hr(i / 6), eardrum(i / 7)].entries()) { /* on the phone the small views lie between picture and eye: the light passes behind them */ const cut = (y: number): P => [a[0] + ((pupil[0] - a[0]) * (y - a[1])) / (pupil[1] - a[1]), y]; rays += tall && !k ? line(a, cut(PIC.y + PIC.h)) + line(cut(MV.y + MV.h), pupil) : line(a, pupil); inner += line(pupil, lands(a)); }
  for (let a = -148; a <= 148; a += 3.2) wall += line(on(ER - 3, a), on(ER + 1.5, a)); for (let a = -92; a <= 92; a += 2.3) wall += line(on(ER - 9 + Math.sin(a * 3) * 1.2, a), on(ER - 4, a));
  for (let i = -5; i <= 5; i++) lens += `M${PUPIL[0] + 6 + i * 0.5} ${EYE[1] - 16 * (ER / 66)}q${i * 2.1} ${16 * (ER / 66)} 0 ${32 * (ER / 66)}`;
  for (let i = 0; i < 104; i++) { const x = 130 + i * 3.62, m = 1.5 + moves(i / 103, HEALTHY) * 8; ticks += `M${x.toFixed(1)} ${(303 - m).toFixed(1)}v${(2 * m).toFixed(1)}`; }
  const [cx, cy] = [PH.x + PH.w / 2, PH.y + PH.h / 2]; for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * Math.PI, u = [cx + 2, cy + 6], r = i % 2 ? 10 : 6; drum += `M${(u[0]! + Math.cos(a) * r).toFixed(1)} ${(u[1]! + Math.sin(a) * r * 0.8).toFixed(1)}L${(cx + Math.cos(a) * 23).toFixed(1)} ${(cy + Math.sin(a) * 23).toFixed(1)}`; }
  for (let i = 0; i < 6; i++) grid += `M${hr(i / 5)[0].toFixed(1)} ${HR.y + 6}V${HR.y + HR.h - 6}`; for (let i = 0; i < 5; i++) grid += `M${HR.x + 6} ${HR.y + 6 + i * 12.25}H${HR.x + HR.w - 6}`;
  const X = (f: number) => mv(f)[0], Y = (v: number) => MV.y + MV.h - 4 - v * (MV.h - 8);
  return { bars, echo, rays, inner, wall, lens, ticks, drum, grid, grey: band(X, Y, MV.w - 16, 2.6), curve: lineOf(HEALTHY, X, Y), test: [0, 0.2, 0.4, 0.6, 0.8, 1].map(hr) };
}
/** what an expert asks: which measurements the simulated ears follow */
const FACTS = [['Normal eardrum', '56 people, mean and 1 SD'], ['Fluid', 'donated ears'], ['Hearing with fluid', 'the 35 worse of 82 children’s ears'], ['Movement', 'peak to peak at 100 dB SPL']] as const;

export default function Unknown() {
  const phone = usePhone(), G = phone ? TALL : WIDE, { pic: PIC, mv: MV, hr: HR, ph: PH, eye: EYE, er: ER } = G, { mv, on, lens: PUPIL, pupil, lands, look, lap } = useMemo(() => places(G), [G]);
  const d = useMemo(() => plate(G, phone), [G, phone]), [see, now] = useVisible<HTMLElement>(0.3), ray = useRef<SVGPathElement>(null), dot = useRef<SVGCircleElement>(null), hit = useRef<SVGCircleElement>(null), bar = useRef<SVGPathElement>(null);
  const put = (a: P) => { const b = lands(a); ray.current?.setAttribute('d', `${line(a, pupil)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`); dot.current?.setAttribute('transform', `translate(${a[0].toFixed(1)} ${a[1].toFixed(1)})`); hit.current?.setAttribute('transform', `translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})`); };
  useLoop(now && !calmMotion(), (t) => { let r = t % lap, i = 0; while (i < look.length - 1 && r > look[i]![0]) r -= look[i++]![0]; const u = Math.min(1, r / look[i]![0]), a = look[i]![1](u); put(a); if (i === 2 || i === 4) bar.current?.setAttribute('d', `M${(130 + u * 373).toFixed(1)} 289v28`); });
  const a0 = mv(0.35), b0 = lands(a0);
  return (
    <section id="unknown" data-part="How to measure it" className="c-sec z-said">
      <div><h2 className="k-h c-h" data-size="m">What I don’t know.</h2>
        <p className="c-lead">Where does a doctor look first? How long does it take until the reading is right? Nobody measured it, for version 6 or for version 7.</p>
        <p className="z-small">What doctors said about the charts is from my memory. I have no exact words and no number.</p></div>
      <figure ref={see}><svg viewBox={G.view} role="img" aria-label="A drawing: an eye wanders over version 6 of the screen, over the picture, the two charts and the photo, for the same time each" fill="none" stroke="currentColor" strokeWidth="1">
        {phone ? <rect x="1" y="1" width="348" height="234" rx="8" strokeWidth="1.4" /> : <><rect x="1" y="52" width="520" height="276" rx="8" strokeWidth="1.4" /><path d="M12 67h9v7h-9zM28 71h46M394 71h50M456 71h54" strokeWidth="1.4" opacity="0.6" />
          <circle cx="28" cy="303" r="11" /><path d="M25 297.500l8.500 5.500l-8.500 5.500z" fill="currentColor" /><path d="M50 300h42M50 308h26" strokeWidth="1.4" opacity="0.6" /><path d={d.ticks} opacity="0.62" /><path ref={bar} d="M260.500 289v28" stroke={GOLD} strokeWidth="1.8" /></>}
        {[PIC, MV, HR, PH].map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx="3" opacity="0.55" />)}
        <path d={d.echo} opacity="0.5" /><path d={d.bars} strokeWidth="1.3" /><path d={d.drum} strokeWidth="0.7" opacity="0.75" /><circle cx={PH.x + PH.w / 2} cy={PH.y + PH.h / 2} r="24.500" /><path d={`M${PH.x + PH.w / 2 + 2} ${PH.y + PH.h / 2 + 6}l8 -21`} strokeWidth="2.6" strokeLinecap="round" />
        <path d={d.grey} opacity="0.32" /><path d={d.grid} opacity="0.2" />
        <path d={d.rays} strokeWidth="0.6" opacity="0.34" /><path d={d.inner} strokeWidth="0.6" opacity="0.4" />
        <g><path d={d.curve} strokeWidth="1.8" /><path d={`M${d.test.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`} strokeWidth="1.4" />{d.test.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.6" fill="#171512" strokeWidth="1.3" />)}</g>
        {/* the eye, cut open */}
        <g transform={`rotate(${G.turn} ${EYE[0]} ${EYE[1]})`}><path d={d.wall} strokeWidth="0.8" opacity="0.8" /><path d={`M${on(ER + 2, -148).join(' ')}A${ER + 2} ${ER + 2} 0 1 1 ${on(ER + 2, 148).join(' ')}`} strokeWidth="1.5" /><path d={`M${on(ER - 4, -146).join(' ')}A${ER - 4} ${ER - 4} 0 1 1 ${on(ER - 4, 146).join(' ')}`} />
          <path d={`M${on(ER + 2, -148).join(' ')}Q${EYE[0] - ER - 21} ${EYE[1]} ${on(ER + 2, 148).join(' ')}`} strokeWidth="1.5" /><path d={`M${on(ER - 3, -147).join(' ')}Q${EYE[0] - ER - 14} ${EYE[1]} ${on(ER - 3, 147).join(' ')}`} opacity="0.6" />
          <path d={`M${on(ER - 4, -146).join(' ')}L${PUPIL[0]} ${EYE[1] - 9}M${on(ER - 4, 146).join(' ')}L${PUPIL[0]} ${EYE[1] + 9}`} strokeWidth="3" /><path d={d.lens} strokeWidth="0.7" opacity="0.8" />
          <path d={`M${on(ER + 1, 12).join(' ')}q12 4 18 14M${on(ER + 1, 27).join(' ')}q8 5 12 13`} strokeWidth="1.4" /><path d={`M${on(ER, 16).join(' ')}q11 5 16 13M${on(ER, 20).join(' ')}q10 5 14 13M${on(ER, 24).join(' ')}q8 4 13 12`} strokeWidth="0.7" /></g>
        <path ref={ray} d={`${line(a0, pupil)}L${b0.join(' ')}`} stroke={GOLD} strokeWidth="1.7" /><circle ref={dot} r="4.500" fill={GOLD} stroke="none" transform={`translate(${a0.join(' ')})`} /><circle ref={hit} r="3" fill={GOLD} stroke="none" transform={`translate(${b0.join(' ')})`} />
        <g className="z-said-t">{phone ? <><text x="54" y="44">here first?</text><path d="M175 231V262H190" opacity="0.7" /><text x="198" y="268">or here?</text></> : <><path d="M216 139V47" opacity="0.7" /><text x="216" y="42" textAnchor="middle">here first?</text><path d="M430 79V47" opacity="0.7" /><text x="430" y="42" textAnchor="middle">or here?</text></>}</g>
      </svg><figcaption><Own>The eye only wanders.</Own></figcaption></figure>
      <div className="z-plan-b"><h3 className="k-h">How I would find out if version 7 is better</h3>
        <dl className="z-plan">
          <div><dt>Who</dt><dd>Doctors who did not do the exam themselves. That is the hard case.</dd></div>
          <div><dt>How</dt><dd>The same ears for everybody. Half start with version 6, the other half with version 7.</dd></div>
          <div><dt>What counts</dt><dd>The time to a correct reading. A wrong one counts as none, however fast it was.</dd></div>
        </dl>
        <ul className="z-facts" aria-label="What the simulated ears follow">{FACTS.map(([what, from]) => <li key={what}><b>{what}:</b> {from}</li>)}</ul>
        <p className="z-small">Colleagues from optometry tried every version, too. In the same six months I also designed a platform for joining a live stream from a microscope. It isn’t shown here.</p></div>
    </section>
  );
}
