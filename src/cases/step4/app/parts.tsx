import { useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import './app.css';

/* The parts of both screens. None of them knows the state: they get what they
   show and say what was pressed. `is` holds a part in one state for the page
   that shows them all: "over", "down", "focus". */
export type Is = 'over' | 'down' | 'focus';
const deg = Math.PI / 180, f2 = (v: number) => v.toFixed(2), dots = (l: (string | false | undefined)[]) => l.filter(Boolean).join(' ');

/* ── the ring: one part for each step of the machine, step 1 on top ───────── */
const arc = (n: number, i: number, r: number, half: number) => { const m = -90 + (i * 360) / n, a = (m - half) * deg, b = (m + half) * deg; return `M${f2(50 + r * Math.cos(a))} ${f2(50 + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f2(50 + r * Math.cos(b))} ${f2(50 + r * Math.sin(b))}`; };
export function Ring({ n = 6, on, how = 'fill', w = 16.3, thin = w, children }: { n?: number; /** the step it is about */ on?: number; how?: 'fill' | 'line' | 'rest' | 'run'; w?: number; /** the other parts */ thin?: number; children?: ReactNode }) {
  const r = 50 - w / 2, half = (180 / n) * 0.75, trim = (1.7 / r) / deg;
  return (
    <svg className="s4-ring" data-how={how} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => i + 1 === on && how !== 'run'
        ? <g key={i} className={how === 'rest' ? 's4-ring-was' : 's4-ring-on'}><path d={arc(n, i, r, half)} strokeWidth={w} />{how !== 'fill' && <path className="s4-ring-in" d={arc(n, i, r, half - trim)} strokeWidth={w - 3.4} />}</g>
        : <path key={i} d={arc(n, i, r, half)} strokeWidth={thin} style={how === 'run' ? { animationDelay: `${(i * 1.2) / n}s` } : undefined} />)}
      {children !== undefined && <text x="50" y="50" dy=".355em" textAnchor="middle">{children}</text>}
    </svg>
  );
}
/** the sign of the software */
export const Sign = () => <span className="s4-sign"><Ring on={4} w={14} /></span>;
export const Chev = ({ d = 'M2 4.500 7 9.500l5-5' }: { d?: string }) => <svg className="s4-ico" viewBox="0 0 14 14" aria-hidden="true"><path d={d} /></svg>;
export const LEFT = 'M9 2 4 7l5 5', RIGHT = 'M5 2l5 5-5 5', TICK = 'M2 7.500l3.500 3.500L12 3.500', MINUS = 'M2 7h10', PLUS = 'M2 7h10M7 2v10';

/* ── buttons ──────────────────────────────────────────────────────────────── */
type Bt = ButtonHTMLAttributes<HTMLButtonElement> & { is?: Is; /** the second choice, or: nothing to send yet */ empty?: boolean; /** on its way: the word stays, a line fills under it, a second press does nothing */ waiting?: boolean; ref?: Ref<HTMLButtonElement> };
const Bt = ({ is, empty, waiting, className, onClick, children, ...p }: Bt) => <button type="button" className={className} data-is={is} data-empty={empty ? '' : undefined} data-waiting={waiting ? '' : undefined} aria-busy={waiting || undefined} onClick={waiting ? undefined : onClick} {...p}><span>{children}</span></button>;
/** on the panel at the machine: 25 millimetres high, for gloves */
export const PanelButton = (p: Bt) => <Bt className="s4-pb" {...p} />;
/** on the desk */
export const Button = (p: Bt) => <Bt className="s4-b" {...p} />;
/** a small square one with a sign in it */
export const Tap = ({ d, pale, is, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { d: string; pale?: boolean; is?: Is }) => <button type="button" className="s4-tap" data-is={is} aria-disabled={pale || undefined} {...p}><Chev d={d} /></button>;

/** where an arrow key leads: right and down are on, left and up are back, Home and End */
const step = (e: KeyboardEvent, at: number, n: number, round: boolean): number | null => { const k = e.key, d = /^Arrow(Right|Down)$/.test(k) ? 1 : /^Arrow(Left|Up)$/.test(k) ? -1 : 0, to = k === 'Home' ? 0 : k === 'End' ? n - 1 : !d ? null : at < 0 ? (d < 0 ? n - 1 : 0) : at + d; if (to === null) return to; e.preventDefault(); return round ? (to + n) % n : Math.max(0, Math.min(n - 1, to)); };

/* ── one of several, one stop for the Tab key: the arrows choose, the focus follows ── */
export function Rove({ n, at, pick, className, role = 'group', label, children }: { n: number; /** which one, -1 = none yet */ at: number; pick: (i: number) => void; className?: string; role?: string; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), moved = useRef(-1e9);
  useLayoutEffect(() => { if (performance.now() - moved.current > 400) return; moved.current = -1e9; box.current?.querySelector<HTMLElement>('[data-cur]')?.focus({ preventScroll: true }); }, [at]);
  const key = (e: KeyboardEvent) => {
    if (!(e.target as Element).closest('[data-item]')) return; const to = step(e, at, n, true);
    if (to !== null && to !== at) { moved.current = performance.now(); pick(to); }
  };
  return <div ref={box} className={className} role={role} aria-label={label} onKeyDown={key} onClick={(e) => { if ((e.target as Element).closest('[data-item]')) moved.current = performance.now(); }}>{children}</div>;
}
/** what every member of such a group carries */
export const item = (cur: boolean, first = cur) => ({ 'data-item': '', 'data-cur': cur ? '' : undefined, tabIndex: first ? 0 : -1 });

/* ── bars: one for each machine, all in the same scale ────────────────────── */
export interface Lay { b: number; x: number[]; /** where each customer stands */ who: [string, number, number][] }
/** whole pixels only, so that all bars are equally wide and sharp */
export function lay(w: number, machines: string[], most = 15): Lay {
  const n = machines.length, g = new Set(machines.map((m) => m[0])).size - 1, p = Math.max(4, Math.min(most, Math.floor((w - g * 3 + 3) / n))), gap = p > 10 ? 3 : 2, more = Math.max(2, Math.min(9, Math.floor((w - n * p + gap) / Math.max(1, g)))), who: [string, number, number][] = []; let x = n < 20 ? 10 : 0;
  const xs = machines.map((m, i) => { if (i && m[0] !== machines[i - 1]![0]) x += more; const at = x; x += p; const l = who.at(-1); if (l?.[0] === m[0]) l[2] = at + p - gap; else who.push([m[0]!, at, at + p - gap]); return at; });
  return { b: p - gap, x: xs, who };
}
export function Bars({ l, v, h, px, big, dim, pick, share, tip, wide, w }: { l: Lay; /** null = its letter stayed in the factory */ v: (number | null)[]; h: number; /** height of one stop */ px: number; w: number; big?: boolean; dim?: (i: number) => boolean; /** the chosen machine */ pick?: number | null; /** what is left of them after a change, 0 to 1 */ share?: number; /** the visitor's own: machine, stops */ tip?: [number, number] | null; /** makes room around one of them */ wide?: number }) {
  return (
    <svg className="s4-bars" data-big={big ? '' : undefined} width={w} height={h} aria-hidden="true">
      {v.map((n, i) => { const x = l.x[i]!, H = (n ?? 0) * px, k = dim?.(i) ? '' : undefined, style = wide === undefined ? undefined : { transform: `translateX(${Math.sign(i - wide) * 12}px)` };
        if (n === null) return big && <rect key={i} className="s4-gap" data-dim={k} x={x + 0.75} y={h - 34} width={l.b - 1.5} height={33} />;
        if (!n) return <path key={i} className="s4-none" data-dim={k} style={style} d={`M${x} ${h - 0.5}h${l.b}`} />;
        return <g key={i} data-dim={k} style={style}>{share !== undefined && <rect className="s4-was" x={x + 0.6} width={l.b - 1.2} y={h - H + 0.6} height={H - 0.6} />}<rect className="s4-one" x={x} width={l.b} style={{ y: h - H * (share ?? 1), height: H * (share ?? 1) }} />
          {tip && tip[0] === i && share === undefined && <rect className="s4-tip" x={x + 0.6} width={l.b - 1.2} y={h - H + 0.6} height={tip[1] * px - 0.6} />}</g>; })}
      {pick !== null && pick !== undefined && <path className="s4-here" d={`M${l.x[pick]! + l.b / 2} ${h + 7}l5.500 7.500h-11z`} />}
    </svg>
  );
}
/** a whole row is one field, the nearest one counts: bars are too narrow to hit. Works with the mouse, with a finger pulled along it, and with the arrow keys */
export function Field({ pts, at, pick, over, label, text, children, className, is }: { /** the middle of each one */ pts: number[]; at: number | null; pick: (i: number | null) => void; over?: (i: number | null) => void; label: string; text: (i: number) => string; children: ReactNode; className?: string; is?: Is }) {
  const down = useRef<{ i: number; was: boolean; far: boolean } | null>(null), n = pts.length;
  const near = (e: PointerEvent<HTMLElement>) => { const el = e.currentTarget, b = el.getBoundingClientRect(), x = ((e.clientX - b.left) * el.offsetWidth) / (b.width || 1); let k = 0; pts.forEach((p, i) => { if (Math.abs(p - x) < Math.abs(pts[k]! - x)) k = i; }); return k; };
  return (
    <div className={dots(['s4-field', className])} role="slider" tabIndex={0} data-is={is} aria-label={label} aria-valuemin={1} aria-valuemax={n} aria-valuenow={(at ?? 0) + 1} aria-valuetext={at === null ? 'None chosen' : text(at)}
      onKeyDown={(e) => { const to = step(e, at ?? -1, n, false); if (to !== null) pick(to); else if (e.key === 'Escape' && at !== null) { e.stopPropagation(); pick(null); } }}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); over?.(null); const i = near(e); down.current = { i, was: i === at, far: false }; if (i !== at) pick(i); }}
      onPointerMove={(e) => { const d = down.current, i = near(e); if (d) { if (i !== d.i) { d.i = i; d.far = true; pick(i); } } else if (e.pointerType === 'mouse') over?.(i); }}
      onPointerUp={() => { const d = down.current; down.current = null; if (d?.was && !d.far) pick(null); }} onPointerCancel={() => { down.current = null; }} onPointerLeave={() => over?.(null)}>{children}</div>
  );
}

/* ── a step in one line ───────────────────────────────────────────────────── */
export const StepRow = ({ i, name, bars, stops, each, all, tall, is, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { i: number; name: string; bars: ReactNode; stops: ReactNode; each: ReactNode; all: ReactNode; /** the step that asks is as high as its bars, whether it is chosen or not */ tall?: number; is?: Is }) => <button type="button" className="s4-row" data-is={is} data-tall={tall ? '' : undefined} style={tall ? { height: tall } : undefined} aria-label={`Step ${i}, ${name}: ${stops} stops, ${each} each, ${all} in all`} {...p}><b>{i}</b><span>{name}{tall && <small>One bar is<br />one machine</small>}</span>{bars}<em>{stops}</em><em>{each}</em><em>{all}</em></button>;
/** a figure, and what it would be with the answer: the old one struck out */
export const Then = ({ was, now }: { was: string; now?: string }) => (now && now !== was ? <><s>{was}</s><b>{now}</b></> : <b>{was}</b>);

/* ── the answer of the maker ──────────────────────────────────────────────── */
export function Answer({ title, on, signed, is, note, onClick, dot, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { title: string; on?: boolean; /** true = this one, false = another one */ signed?: boolean; is?: Is; note?: ReactNode; /** the golden line ends here */ dot?: Ref<HTMLElement>; children?: ReactNode }) {
  return (
    <div className="s4-a" data-on={on ? '' : undefined} data-signed={signed === undefined ? undefined : signed ? 'this' : 'other'} data-is={is}>
      <button type="button" role="radio" aria-checked={!!on} aria-disabled={signed !== undefined || undefined} data-is={is} onClick={onClick} {...p}><i ref={dot}>{signed && <Chev d={TICK} />}</i><span>{title}</span>{note}</button>
      {on && children && <div className="s4-a-d">{children}</div>}
    </div>
  );
}
/** a figure one can move up and down. At its end it says why */
export function Estimate({ label, unit = '', step, low, high, names, is }: { label: string; unit?: string; step: (d: 1 | -1) => string | null; low?: boolean; high?: boolean; names: [string, string]; is?: Is }) {
  const [why, setWhy] = useState<string | null>(null), b = (d: 1 | -1) => <Tap d={d < 0 ? MINUS : PLUS} pale={d < 0 ? low : high} aria-label={names[d < 0 ? 0 : 1]} is={d < 0 ? is : undefined} onClick={() => setWhy(step(d))} />;
  return <div className="s4-est">{b(-1)}<span>{why ?? <>{label} <b>{unit}</b></>}</span>{b(1)}</div>;
}

/* ── small ones ───────────────────────────────────────────────────────────── */
/** what the machine will say, small on the desk. draft = not signed yet */
export const Small = ({ n, on, say, more, week, how }: { n: number; on: number; say: string; more?: string; week?: number | null; how: 'none' | 'draft' | 'signed' }) => <div className="s4-small" data-how={how}><Ring n={n} on={on} how={how === 'none' ? 'line' : 'fill'} /><p>{week && <small>Week {week}</small>}<b>{say}</b>{more && <span>{more}</span>}</p></div>;
/** one week as one round of the machine: the worst step is black */
export const Week = ({ week, n, on, stops, cur, is, long, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { week: number; n: number; on: number; stops: string; cur?: boolean; is?: Is; long?: boolean }) => <button type="button" className="s4-w" data-is={is} aria-pressed={!!cur} aria-label={`Week ${week}: ${stops} stops at the step that asks, most at step ${on}`} {...p}>{long && <small>Week {week}</small>}<Ring n={n} on={on} w={21} thin={14} /><span>{stops}</span></button>;
/** one kind of machine in the list */
export const KindRow = ({ name, stops, fault, state, cur, is, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { name: string; stops: string; fault: string; state: string; cur?: boolean; is?: Is }) => <button type="button" className="s4-k" data-is={is} aria-current={cur || undefined} {...p}><b>{name}</b><em>{stops}</em><span>{fault}</span><small>{state}</small></button>;
/** the third screen: a note that stays in the factory, for its own safety officer */
export const Note = ({ machine, step = 4, read, onClick }: { machine: string; step?: number; read?: boolean; onClick?: () => void }) => <button type="button" className="s4 s4-note" data-read={read ? '' : undefined} onClick={onClick}><small><Ring on={step} how="line" w={19} />Only for you</small><b>Machine {machine}: step {step} was cleared, but the door never opened.</b><span>Please look at the switch. The maker doesn’t see this.</span></button>;
