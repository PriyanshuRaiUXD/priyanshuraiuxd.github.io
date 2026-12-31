import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { calmMotion } from '../../../ui/kit';
import { n1, SYRINGES, type Size } from './data';
import './app.css';

/* THE PARTS OF MILLI. Both screens are made of these and of nothing else, and
   Sheet.tsx shows every one of them in every state. One rule of form: the golden
   line stands still, the syringe moves under it. All sizes of the syringe are
   real millimetres times `k` (px per mm); 0 is the height of the line. */
export const F = (v: number) => v.toFixed(1);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, bell = (u: number, c: number, w: number) => Math.exp(-(((u - c) / w) ** 2)), odd = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };

/* ── movement ──────────────────────────────────────────────────────────── */
export const settle = (t: number) => 1 - (1 - t) ** 3, swing = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
/** a number that goes to its new value instead of jumping */
export function useGlide(to: number, ms = 420, ease = settle) {
  const [v, set] = useState(to), q = useRef({ v: to, id: 0 });
  useLayoutEffect(() => {
    const m = q.current, from = m.v; if (from === to) return; if (calmMotion() || !ms) { m.v = to; set(to); return; } let t0 = 0;
    const run = (t: number) => { t0 ||= t; const p = Math.min(1, (t - t0) / ms); m.v = p < 1 ? from + (to - from) * ease(p) : to; set(m.v); if (p < 1) m.id = requestAnimationFrame(run); }; m.id = requestAnimationFrame(run); return () => cancelAnimationFrame(m.id);
  }, [to]);                                                          // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}
/** follows `v`, `ms` later. `lag` says for which change one waits */
export function useLag<T>(v: T, ms: (was: T, now: T) => number): T {
  const [w, set] = useState(v); useEffect(() => { if (w === v) return; const t = calmMotion() ? 0 : ms(w, v); if (!t) { set(v); return; } const id = setTimeout(() => set(v), t); return () => clearTimeout(id); }, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return w;
}
/** the place decides the size, never the window */
export function useBox<T extends HTMLElement>(): [RefObject<T | null>, number, number] {
  const ref = useRef<T>(null), [s, set] = useState([0, 0] as [number, number]);
  useLayoutEffect(() => { const el = ref.current!, f = () => set((o) => (o[0] === el.clientWidth && o[1] === el.clientHeight ? o : [el.clientWidth, el.clientHeight])); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  return [ref, s[0], s[1]];
}
/** one device: its size, its voice, and the place of the keyboard. A thing that disappears hands its place on to `next` */
export function Device({ box, name, label, say, next, w, style, children, ...p }: HTMLAttributes<HTMLElement> & { box: RefObject<HTMLDivElement | null>; name: 'desk' | 'home'; label: string; say: { by: string; t: string }; next: string; w: number }) {
  const on = useRef(false); useEffect(() => { if (on.current && document.activeElement === document.body) box.current!.querySelector<HTMLElement>(next)?.focus({ preventScroll: true }); });
  return <section ref={box} className={`mi mi-${name}`} data-tone={name === 'desk' ? 'light' : 'dark'} aria-label={label} style={{ visibility: w ? undefined : 'hidden', ...style }} onFocus={() => { on.current = true; }} onBlur={(e) => { if (e.relatedTarget) on.current = false; }} {...p}>{children}<p className="k-hide" role="status">{say.by === name ? say.t : ''}</p></section>;
}
/** a group is one stop for the Tab key, the arrows walk inside it */
export const walk = (e: KeyboardEvent<HTMLElement>) => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, Home: -99, End: 99 }[e.key]; if (!d) return; e.preventDefault();
  const l = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-w]:not([aria-disabled])')], i = l.indexOf(document.activeElement as HTMLElement), n = l[Math.abs(d) > 1 ? (d < 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length]; n?.focus(); n?.click();
};

/** figures in a drawing keep to the smallest type, too */
const type = (px: number) => ({ fontSize: `max(var(--least), ${F(px)}px)` });

/* ── the syringe ───────────────────────────────────────────────────────── */
const TIP = 11;                                                      // mm: the syrup begins here above the end of the tip
export const geo = (n: Size) => { const [i, o, step] = SYRINGES[n], ri = i / 2, ro = o / 2, mm = 1000 / (Math.PI * ri * ri); return { ri, ro, mm, step, len: TIP + n * mm * 1.16 + 9, wing: ro + 4.6, rod: ri * 0.74, seal: 1.02 * ri }; };
const PEN = [0.5, 0.75, 1.15, 1.7];
/** upright lines whose strength follows the light, sorted into four pens */
const rule = (w: number, pitch: number, light: (u: number) => number, line: (x: number, b: number, i: number) => string) => { const d = ['', '', '', ''], n = Math.round((2 * w) / pitch); for (let i = 0; i <= n; i++) { const x = -w + (2 * w * i) / n, b = light(x / w); if (b > 0.13) d[b > 0.8 ? 3 : b > 0.55 ? 2 : b > 0.3 ? 1 : 0] += line(x, b, i); } return d; };
const Pens = ({ d }: { d: string[] }) => <>{d.map((p, i) => p && <path key={i} d={p} strokeWidth={PEN[i]} />)}</>;
const side = (n: Size): [number, number][] => { const r = geo(n).ro; return [[0, 1.75], [0.4, 1.95], [7.2, 2.35], [7.7, 2.4 + r * 0.12], [8.2, r * 0.62], [9.6, r * 0.93], [10.4, r]]; };
/** a flat plate seen from the side */
const Plate = ({ w, y, h, k }: { w: number; y: number; h: number; k: number }) => <g><rect className="mi-solid" x={-w * k} y={y - h * k} width={2 * w * k} height={h * k} rx={0.75 * k} strokeWidth="1.2" /><path d={`M${F(-w * k + 4)} ${F(y - (h * k) / 2)}H${F(w * k - 4)}`} strokeWidth={h * k - 3.4} strokeDasharray="1.1 1.7" opacity="0.9" transform={`skewX(-32)`} style={{ transformOrigin: `0px ${y - (h * k) / 2}px` }} /></g>;
/** the outline, closed: the place where the real one is held, and the body of the real one */
const outline = (n: Size, k: number, out: number) => {
  const g = geo(n), h = g.len, th = g.ri * 1.45, o = 2.1 + out, r: [number, number][] = [...side(n), [h, g.ro], [h, g.wing], [h + 2.1, g.wing], [h + 2.1, g.rod], [h + o, g.rod], [h + o, th], [h + o + 1.9, th]], p = [...r.map(([t, x]) => [x, t]), ...r.reverse().map(([t, x]) => [-x, t])];
  return `M${p.map(([x, t]) => `${F(x! * k)} ${F(-t! * k)}`).join('L')}Z`;
};
export interface SyringeProps { size: Size; k: number; /** the ml that hangs on the golden line */ hang: number; /** the ml in it */ fill: number; /** how far the thumb plate is seen above the wings, mm */ out?: number; x?: number; /** only its outline */ ghost?: boolean; /** the real one, plastic that lies on the glass */ real?: boolean; style?: CSSProperties }
const real = (n: Size, ml: number) => ml * geo(n).mm + 9;
function Drawn({ size, k, hang, fill, out = 8, x = 0, ghost, real: solid, style }: SyringeProps) {
  const g = geo(size), up = k * (TIP + hang * g.mm), R = g.ro * k, ri = g.ri * k;
  /* what never changes: barrel and tip, clear plastic, bright where it turns away, with one long light */
  const still = useMemo(() => {
    const top = -g.len * k, floor = -11.4 * k, s = side(size), at = (t: number) => { const i = s.findIndex((q) => q[0] >= t), a = s[Math.max(0, i - 1)]!, b = s[i]!; return a[1] + ((b[1] - a[1]) * (t - a[0])) / Math.max(0.01, b[0] - a[0]); };
    const body = rule(ri, 2.2, (u) => smooth(0.82, 0.99, Math.abs(u)) * 0.9 + 0.95 * bell(u, -0.64, 0.075) + 0.36 * bell(u, -0.45, 0.04) + 0.42 * bell(u, 0.7, 0.05), (v, b, i) => { const a = floor - odd(i) * 14 * (1.2 - b), z = top + 4 + odd(i + 9) * 26 * (1.3 - b), m = a + (z - a) * (0.35 + 0.3 * odd(i + 5)); return b > 0.7 ? `M${F(v)} ${F(a)}V${F(z)}` : `M${F(v)} ${F(a)}V${F(m)}M${F(v)} ${F(m - 5)}V${F(z)}`; });
    const cone = rule(R, 2.2, (u) => 0.24 + 0.8 * smooth(0.3, 1, Math.abs(u + 0.14)), (v) => { let t = 0.3; while (t < 10.4 && at(t) * k < Math.abs(v) + 0.8) t += 0.2; return t < 10 ? `M${F(v)} ${F(-t * k)}V${F(-10.5 * k)}` : ''; });
    const edge = (sg: number) => `M${s.map(([t, r]) => `${F(sg * r * k)} ${F(-t * k)}`).join('L')}V${F(top)}`;
    return <g><path d={edge(-1)} strokeWidth="1.2" /><path d={edge(1)} strokeWidth="1.8" /><path d={`M${F(-1.75 * k)} 0H${F(1.75 * k)}M${F(-ri)} ${F(floor)}V${F(top)}M${F(ri)} ${F(floor)}V${F(top)}M${F(-ri)} ${F(floor)}H${F(ri)}`} strokeWidth="0.8" /><Pens d={body} /><Pens d={cone} /></g>;
  }, [size, k]);                                                     // eslint-disable-line react-hooks/exhaustive-deps
  const shape = useMemo(() => outline(size, k, out), [size, k, out]);
  if (ghost) return <g transform={`translate(${F(x)} ${F(up)})`} className="mi-ghost" style={style}><path d={shape} strokeWidth="1.5" strokeDasharray="7 5" /></g>;
  /* what moves: the rubber stands at the amount, the rod above it. Where there is no room for the whole rod it is broken with two waves, nobody can read a wrong length from it */
  const s0 = -k * (TIP + fill * g.mm), s1 = s0 - g.seal * k, wing = -k * g.len, shown = Math.min(out, real(size, fill)), top = wing - k * (2.1 + shown), rod = g.rod * k, cut = shown < real(size, fill) - 0.5 && shown > 4, mid = wing - k * (2.1 + shown * 0.5), wave = (v: number) => 0.55 * k * Math.sin((v / rod) * 2.6), gap = 0.72 * k;
  const bar = (v: number) => `M${F(v)} ${F(s1)}V${F(wing)}M${F(v)} ${F(wing - 2.1 * k)}V${F(cut ? mid + gap + wave(v) : top)}${cut ? `M${F(v)} ${F(mid - gap + wave(v))}V${F(top)}` : ''}`, waves = cut ? [-1, 1].map((sg) => `M${Array.from({ length: 13 }, (_, i) => { const v = -rod + (rod * i) / 6; return `${F(v)} ${F(mid - sg * gap + wave(v))}`; }).join('L')}`).join('') : '';
  const syrup = (w: number, a: number, b: number, dx = 0) => b < a - 1 && <path d={`M${F(dx)} ${F(a)}V${F(b)}`} strokeWidth={w} />, low = Math.max(s0, -11.4 * k), full = fill > 0.02;
  return (
    <g transform={`translate(${F(x)} ${F(up)})`} className="mi-syr" style={style}>
      {solid && <path d={shape} className="mi-body" />}
      {full && <g className="mi-syrup"><path className="mi-wash" d={`M0 ${F(-11.4 * k)}V${F(s0)}`} strokeWidth={2 * ri - 2} />{syrup(0.3 * ri, low === s0 ? s0 : -11.4 * k, s0, -0.83 * ri)}{syrup(1.54 * ri, -11.4 * k, s0, 0.2 * ri)}{syrup(3 * k, -0.8 * k, -8 * k)}{syrup(1.1 * R, -8.2 * k, -9.6 * k)}{syrup(1.62 * R, -9.6 * k, -11.4 * k)}</g>}
      <Pens d={rule(rod, 2.3, (v) => 0.62 * smooth(-0.62, -1, v) + bell(v, -0.02, 0.07) + 0.46 * smooth(0.1, 0.3, v) + 0.34 * smooth(0.66, 1, v), bar)} />
      <path d={`${bar(-rod)}${bar(rod)}${waves}`} strokeWidth="1.2" />
      <rect className="mi-solid" x={-ri * 0.97} y={s1} width={ri * 1.94} height={s0 - s1} rx="1.5" strokeWidth="1.2" /><path d={`M0 ${F(s0 - 1.5)}V${F(s1 + 1.5)}`} strokeWidth={ri * 1.86} strokeDasharray="1.3 1.2" /><path className="mi-rib" d={`M${F(-ri * 0.9)} ${F(s0 - g.seal * k * 0.3)}H${F(ri * 0.9)}M${F(-ri * 0.9)} ${F(s0 - g.seal * k * 0.76)}H${F(ri * 0.9)}`} strokeWidth="2" />
      {still}
      <Plate w={g.ri * 1.45} y={top} h={1.9} k={k} /><Plate w={g.wing} y={wing} h={2.1} k={k} />
    </g>
  );
}
/** only what has changed is computed again: while one syringe moves, the others stand still */
export const Syringe = memo(Drawn);
/** the figures stand in front of the golden line, so the 5 keeps its place */
export const Marks = memo(function Marks({ size, k, hang, x = 0, style }: { size: Size; k: number; hang: number; x?: number; style?: CSSProperties }) {
  const g = geo(size), up = k * (TIP + hang * g.mm), R = g.ro * k, n = Math.round(size / g.step), big = (i: number) => (size > 5 ? i % 2 === 0 : size < 3 ? i % 5 === 0 : Number.isInteger(i * g.step)), y = (i: number) => -k * (TIP + i * g.step * g.mm), l = Array.from({ length: n + 1 }, (_, i) => i);
  return <g transform={`translate(${F(x)} ${F(up)})`} className="mi-marks" style={style}><path d={l.filter((i) => !big(i)).map((i) => `M${F(-0.34 * R)} ${F(y(i))}H${F(-0.06 * R)}`).join('')} strokeWidth="1" /><path d={l.filter(big).map((i) => `M${F(-0.34 * R)} ${F(y(i))}H${F(0.14 * R)}`).join('')} strokeWidth="1.6" />{l.filter((i) => i && big(i)).map((i) => <text key={i} x={0.27 * R} y={y(i)} dy="0.35em" style={type(3 * k)}>{+n1(i * g.step)}</text>)}</g>;
});
/** the same on its side, for the list: how full it will be, true inside its barrel */
export const Small = ({ size, ml, short }: { size: Size; ml: number; short?: boolean }) => { const l = short ? 60 : 104; return <svg className="mi-small" viewBox={`0 0 ${l + 22} 16`} width={l + 22} height="16" aria-hidden="true"><path d={`M1 6.2h6l4-3.7h${l}v11H11L7 9.800H1zM${11 + l} .8v14.4`} /><path className="mi-in" d={`M11.700 3.200h${F(l * 0.84 * (ml / size))}v9.600h-${F(l * 0.84 * (ml / size))}z`} /></svg>; };

/* ── the golden line ───────────────────────────────────────────────────── */
/** `edge` = a hair of dark ink above and below, on paper gold alone is too pale */
export const Line = ({ x0, x1, y = 0, dash, edge }: { x0: number; x1: number; y?: number; dash?: boolean; edge?: boolean }) => (x1 - x0 > 1 ? <g className="mi-line" strokeDasharray={dash ? '11 8' : undefined}>{edge && <path className="mi-edge" d={`M${F(x0)} ${F(y)}H${F(x1)}`} />}<path d={`M${F(x0)} ${F(y)}H${F(x1)}`} /></g> : null);

/* ── a bottle with powder: the line shows how much water ───────────────── */
export function Bottle({ x, z, full }: { x: number; z: number; full: number }) {
  const w = 58 * z, h = 250 * z, sh = 34 * z, n = 21 * z, hatch = rule(w, 2.6, (u) => smooth(0.7, 0.99, Math.abs(u)) + 0.8 * bell(u, -0.62, 0.08), (v, _, i) => `M${F(v)} ${F(h - 5 - odd(i) * 12)}V${F(odd(i + 3) * 30)}`);
  return <g transform={`translate(${F(x)} 0)`} className="mi-syr"><g className="mi-syrup">{full > 0.01 && <><path className="mi-wash" d={`M0 ${F(h - 3)}V${F(h - 3 - (h - 3) * full)}`} strokeWidth={2 * w - 6} /><path d={`M0 ${F(h - 3)}V${F(h - 3 - (h - 3) * full)}`} strokeWidth={2 * w - 8} /></>}</g>
    {full < 0.99 && <path className="mi-dust" style={{ opacity: 1 - full }} d={[1, 0.86, 0.72, 0.58, 0.44, 0.3, 0.16].map((q) => `M${F(5 - w)} ${F(h - 4)}Q${F(-w * 0.6)} ${F(h - 60 * z * q)} 0 ${F(h - 66 * z * q)}T${F(w - 5)} ${F(h - 4)}`).join('')} strokeWidth="1.3" strokeDasharray="5 2 2 2" />}
    <path strokeWidth="1.7" d={`M${-w} ${F(h - 8)}q0 8 8 8H${F(w - 8)}q8 0 8 -8V0C${w} ${F(-sh)} ${n} ${F(-sh * 0.9)} ${n} ${F(-sh * 1.8)}V${F(-sh * 2.3)}H${-n}V${F(-sh * 1.8)}C${-n} ${F(-sh * 0.9)} ${-w} ${F(-sh)} ${-w} 0Z`} /><Pens d={hatch} /><rect className="mi-solid" x={-n - 6} y={-sh * 2.3 - 27 * z} width={2 * n + 12} height={27 * z} rx="3" strokeWidth="1.4" /><path d={`M${F(-n - 2)} ${F(-sh * 2.3 - 13.5 * z)}H${F(n + 2)}`} strokeWidth={21 * z} strokeDasharray="1.2 2.6" /></g>;
}

/* ── the bathroom scale, seen by whoever stands on it ──────────────────── */
export const turn = (kg: number) => -150 + 2.5 * clamp(kg, 0, 120);
export const Scale = memo(function Scale({ cx, cy, z, kg }: { cx: number; cy: number; z: number; kg: number }) {
  const a = useGlide(turn(kg), 700, swing), R = 86 * z, p = (deg: number, r: number) => { const t = (deg * Math.PI) / 180; return `${F(r * Math.sin(t))} ${F(-r * Math.cos(t))}`; };
  const still = useMemo(() => { const ring = (r: number, w: number, every: number, pen: string) => <path d={`M${p(-150, R - r)}A${F(R - r)} ${F(R - r)} 0 1 1 ${p(150, R - r)}`} pathLength="600" strokeWidth={w} strokeDasharray={`${pen} ${every - +pen}`} strokeDashoffset={+pen / 2} />, W = 146 * z, T = -110 * z, B = 196 * z;
    return <g><rect x={-W} y={T} width={2 * W} height={B - T} rx={34 * z} strokeWidth="1.9" /><path d={`M${F(-W + 22 * z)} ${F(B + 4)}H${F(W - 22 * z)}`} strokeWidth="5" strokeDasharray="1 1.8" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = (110 + i * 11.4) * z, w = W - (i === 6 ? 30 : 18) * z; return <path key={i} d={`M${F(-w)} ${F(y)}H${F(w)}M${F(1.5 - w)} ${F(y)}H${F(w * 0.2 * odd(i))}`} strokeWidth={6.4 * z} strokeDasharray="0.8 2.2" />; })}
      <circle className="mi-solid" r={R + 8 * z} strokeWidth="1.5" /><circle r={R} strokeWidth="1.1" />{ring(6 * z, 6 * z, 10, '1.1')}{ring(9 * z, 12 * z, 50, '2.4')}</g>; }, [z]);
  return <g className="mi-syr mi-scale" transform={`translate(${F(cx)} ${F(cy)})`}>{still}{[0, 20, 40, 60, 80, 100, 120].map((v) => { const [x, y] = p(turn(v), R - 28 * z).split(' '); return <text key={v} x={x} y={y} dy="0.35em" textAnchor="middle" style={type(14 * z)}>{v}</text>; })}<text className="mi-unit" y={40 * z} textAnchor="middle" style={type(14 * z)}>kg</text><g transform={`rotate(${F(a)})`}><path className="mi-needle" d={`M0 ${F(15 * z)}V${F(-R + 13 * z)}`} /></g><circle className="mi-hub" r={6 * z} /></g>;
});

/* ── how much room is left until the line ends ─────────────────────────── */
export function Ruler({ from, to, kg, loose }: { from: number; to: number; kg: number; /** the weight was not asked for lately */ loose?: boolean }) {
  const at = useGlide(clamp((kg - from) / (to - from), -0.16, 1.16), 500, swing), out = kg < from || kg >= to, x = `${(at * 100).toFixed(1)}%`, n = Math.round(to - from);
  return <div className="mi-ruler" role="img" aria-label={`${n1(kg)} kilograms. The order is good from ${from} to under ${to} kilograms.`} data-out={out ? '' : undefined} data-loose={loose ? '' : undefined}><b style={{ left: x, translate: `${-50 - clamp((at - 0.5) * 60, -30, 38)}% 0` }}>{n1(kg)} kg</b><svg width="100%" height="18" aria-hidden="true"><line className="mi-axis" x1="0" x2="100%" y1="9" y2="9" />{Array.from({ length: n + 1 }, (_, i) => <line key={i} x1={`${(100 * i) / n}%`} x2={`${(100 * i) / n}%`} y1={i % n ? 5 : 1} y2={i % n ? 13 : 17} />)}</svg><i style={{ left: x }} /><span>{from}</span><span>{to}</span></div>;
}

/* ── pressing ──────────────────────────────────────────────────────────── */
type B = ButtonHTMLAttributes<HTMLButtonElement> & { /** forces a state, for the sheet */ is?: string };
/** solid = the main thing, `quiet` = the other one, `answer` = both weigh the same */
export const Act = ({ kind = 'solid', is, ask, children, ...p }: B & { kind?: 'solid' | 'quiet' | 'answer' | 'small'; /** the golden ring: this is next */ ask?: boolean | string }) => <button type="button" className="mi-act" data-kind={kind} data-is={is} data-ask={ask ? '' : undefined} {...p}>{children}{typeof ask === 'string' && <em>{ask}</em>}</button>;
const SIGN = { less: 'M5 12H19', more: 'M5 12H19M12 5V19', back: 'M14.500 5.500 8 12l6.500 6.500' };
/** minus and plus: held, it goes on, and after a while faster. At a border it waits, so that one sees what has happened */
export function Step({ sign, go, is, ...p }: B & { sign: keyof typeof SIGN; go?: () => boolean | void }) {
  const t = useRef(0), stop = () => { clearTimeout(t.current); t.current = 0; }; useEffect(() => stop, []); const f = useRef(go); f.current = go;
  const down = () => { stop(); f.current?.(); let n = 0; const run = () => { const hold = f.current?.(); n++; t.current = window.setTimeout(run, hold ? 650 : n > 6 ? 45 : 110); }; t.current = window.setTimeout(run, 420); };
  return <button type="button" className="mi-step" data-is={is} onPointerDown={(e) => { if (go && !p.disabled && !e.button) down(); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={(e) => { if (go && !e.detail) go(); }} onContextMenu={(e) => e.preventDefault()} {...p}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SIGN[sign]} /></svg></button>;
}
/** one of a few, the word on the left, what it would mean on the right */
export const Pick = ({ on, is, children, means, ...p }: B & { on: boolean; means?: ReactNode }) => <button type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-w="" data-is={is} className="mi-pick" {...p}><span>{children}</span>{means && <small>{means}</small>}</button>;
/** the amount: where the line begins. Pressed, it shows the sum */
export const Tab = ({ ml, open, is, ...p }: B & { ml: number; open?: boolean }) => <button type="button" className="mi-tab" aria-expanded={open} data-is={is} {...p}>{n1(ml)} ml</button>;
/** the reason why something stops, always with its sign: never only the colour */
export const Why = ({ children }: { children: ReactNode }) => <span className="mi-why"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1.500h6L14.500 5v6L11 14.500H5L1.500 11V5zM8 4.500v4M8 11v.4" /></svg>{children}</span>;
export const Tick = () => <svg className="mi-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 8.500 6.300 12.300 13.500 4" /></svg>;
/** one home that waits: ready = a small syringe, stopped = the reason */
export const Waits = ({ name, on, why, sizes = [], set, is, ...p }: B & { name: ReactNode; on?: boolean; why?: ReactNode; sizes?: { size: Size; ml: number }[]; set?: boolean }) => <button type="button" role="option" aria-selected={!!on} tabIndex={on ? 0 : -1} data-w="" data-is={is} className="mi-waits" {...p}><b>{name}</b><span>{why ? <Why>{why}</Why> : sizes.map((q, i) => <Small key={i} {...q} short={sizes.length > 1} />)}</span>{set && !why && <><Tick /><i className="k-hide">Line set</i></>}</button>;
/** one line of the order. `why` = this is what stops it, `act` = this repairs it, both at the same place */
export const Entry = ({ name, why, note, act, busy, id, children, hit }: { name: string; why?: ReactNode; note?: ReactNode; act?: ReactNode; /** somebody was asked */ busy?: boolean; id?: string; children: ReactNode; /** counts up: look here */ hit?: number }) => <div className="mi-entry" data-row={id} data-stop={why ? '' : undefined} data-busy={busy ? '' : undefined} tabIndex={why ? -1 : undefined} role="group" aria-label={name}>{!!hit && why && <i key={hit} className="mi-hit" />}<h4>{name}</h4><div>{children}{note && <p className="mi-note">{note}</p>}{why && <p><Why>{why}</Why></p>}{act}</div></div>;
/** a weight that is typed. The first press writes tonight's weight by itself, from then on it is a field like any other */
export function Weigh({ label, value, onValue, write, ask, is, small }: { label: string; value: number | null; onValue: (kg: number) => void; /** what the first press writes */ write?: number; ask?: boolean | string; is?: string; small?: boolean }) {
  const [t, set] = useState(value === null ? '' : n1(value)), [free, setFree] = useState(false), v = +t.replace(',', '.'), good = v > 0, was = value === null ? '' : n1(value); useEffect(() => set(value === null ? '' : n1(value)), [value]);
  /* whatever is typed is answered; an empty field takes its number back */
  const send = () => { if (!good) set(was); else if (v !== value) onValue(v); }, press = () => { if (!t && write) { set(n1(write)); onValue(write); } else setFree(true); };
  return <label className="mi-weigh" data-small={small ? '' : undefined} data-ask={ask ? '' : undefined} data-is={is} data-bad={t && !good ? '' : undefined}><input inputMode="decimal" autoComplete="off" readOnly={!free && !t} value={t} style={small ? { width: `${Math.max(2, t.replace(/\D/g, '').length) + 0.5}ch` } : undefined} aria-label={label} aria-invalid={!!t && !good} onClick={press} onChange={(e) => set(e.target.value.replace(/[^\d.,]/g, '').slice(0, 5))} onBlur={send} onKeyDown={(e) => { if (e.key === 'Enter' || (e.key === ' ' && !t)) { e.preventDefault(); if (t) send(); else press(); } else if (/^\d$/.test(e.key) && !free && !t) { e.preventDefault(); setFree(true); set(e.key); } }} /><span>kg</span>{typeof ask === 'string' && <em>{ask}</em>}</label>;
}
