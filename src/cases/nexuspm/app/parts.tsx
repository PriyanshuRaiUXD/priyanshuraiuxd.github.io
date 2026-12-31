import { memo, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { cap, date, NAMES, short, type Desk } from './data';
import { say as told, type Bar } from './tries';

/* Every part of the tool, once. lab/nexuspm-app.html?show=parts shows all of them in all their states, Figma is built from it. `data-look` only holds a state still for the lab.
   --w = one day, as wide as the place allows. Gold is the line and its handle, nothing else. */
const px = (n: number) => `${Math.round(n * 10) / 10}px`;
/** a number stays with its word */
export const nb = (t: string) => t.replace(/(\d) (?=[a-z])/gi, '$1\u00a0');
/** an attribute that is there or not */
export const is = (c: unknown) => (c ? '' : undefined);
/** the size of the place something stands in */
export function useSize(): [Ref<HTMLDivElement> & { current: HTMLDivElement | null }, number, number] {
  const ref = useRef<HTMLDivElement>(null), [[w, h], set] = useState([0, 0]);
  useLayoutEffect(() => { const el = ref.current!, ro = new ResizeObserver(() => set([el.clientWidth, el.clientHeight])); set([el.clientWidth, el.clientHeight]); ro.observe(el); return () => ro.disconnect(); }, []);
  return [ref, w!, h!];
}

/* ── buttons ───────────────────────────────────────────────────────────── */
/** ink = the one thing to do now, line = one of several equal answers, text = quiet */
export const Press = ({ kind = 'ink', ...p }: ComponentProps<'button'> & { kind?: 'ink' | 'line' | 'text' }) => <button className="np-btn" data-kind={kind} {...p} />;
export const DayBtn = ({ day, on, ...p }: { day: number; on?: boolean } & ComponentProps<'button'>) => <button className="np-day" aria-pressed={!!on} {...p}>{short(day)}</button>;
export const Icon = ({ d }: { d: string }) => <svg className="np-i" viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;
export const ICON = { back: 'M7.500 3.500 3.500 7.500l4 4M3.500 7.500H12a4.500 4.500 0 0 1 0 9H8', up: 'M4.500 12.500 10 7l5.500 5.500', down: 'M4.500 7.500 10 13l5.500-5.500', less: 'M4.500 10h11', more: 'M4.500 10h11M10 4.500v11', grip: 'M4 7.500h12M4 12.500h12', shut: 'M5 5l10 10M15 5 5 15' };

/* ── a desk ────────────────────────────────────────────────────────────── */
/** the projects of one person as bars. `named`: which bars carry their name. A part that is cut off by "not before", by a call or by days away keeps its own bar */
export const Bars = memo(function Bars({ blocks, pick, from = 0, named, edge, dash, dates, away, start, lanes, w = 99, strict }: { blocks: Bar[]; /** px of a day: a name that has no room stays away, unless it stands in the way */ w?: number; pick?: string; from?: number; named?: (p: string) => boolean; /** these stand in the way */ edge?: (p: string) => boolean; /** these have changed their place */ dash?: (p: string) => boolean; dates?: boolean; away?: [number, number][]; /** can't start before */ start?: number; /** nobody has said the order yet: one above the other */ lanes?: boolean; /** no name without room, not even in the way */ strict?: boolean }) {
  const left: Record<string, number> = {}, keys = [...blocks].reverse().map(([p]) => `${p}${(left[p] = (left[p] ?? 0) + 1)}`).reverse(), at = (d: number) => `calc(var(--w) * ${d - from})`, room = (p: string, a: number, b: number) => (b - Math.max(from, a - 1)) * w > p.length * 8 + (strict ? 13 : 14);
  return (
    <>
      {blocks.map(([p, a, b, knows], i) => b > from && <i key={keys[i]} className="np-bar" data-p={p} data-on={is(p === pick)} data-last={is(p === pick && !blocks.slice(i + 1).some((x) => x[0] === p))} data-edge={is(edge?.(p))} data-dash={is(dash?.(p))} data-named={is(named?.(p) && ((edge?.(p) && !strict) || room(p, knows ?? a, b)))} data-short={is(!room(p, knows ?? a, b))}
        style={{ left: at(Math.max(from, a - 1)), width: `calc(var(--w) * ${b - Math.max(from, a - 1)} - var(--cut, 3px))`, ...(lanes ? { left: 0, width: `calc(var(--w) * ${b - a + 1} - 3px)`, top: `calc(3px + (100% - 6px) * ${i / blocks.length})`, bottom: `calc(3px + (100% - 6px) * ${(blocks.length - 1 - i) / blocks.length} + 1px)` } : {}) }}>{knows && <u style={{ width: `calc(var(--w) * ${knows - a} - 1px)` }} />}<span>{p}{dates && <small>{b - a + 1} {b === a ? 'day' : 'days'}{(b - a + 1) * w > 180 && `, ${date(a, false)} to ${date(b, false)}`}</small>}</span></i>)}
      {away?.map(([a, b]) => b > from && <i key={a} className="np-away" style={{ left: at(Math.max(from, a - 1)), width: `calc(var(--w) * ${b - Math.max(from, a - 1)} - 3px)` }} />)}
      {start && start - 1 > from && <i className="np-start" style={{ left: at(start - 1) }} />}
    </>
  );
});
export interface RowProps { name: string; label: string; blocks: Bar[]; pick?: string; from?: number; y: number; h: number; size: 'big' | 'open' | 'list' | 'thin'; late?: boolean; changed?: string[]; said?: string; /** px: where it stands, otherwise in the margin. Below zero: under the row, so far from the right edge */ sayAt?: number; away?: [number, number][]; start?: number; lanes?: boolean; w?: number; under?: boolean; strict?: boolean; /** more bars that carry their name */ also?: string[]; /** the golden tab lies on it */ grip?: boolean; off?: boolean; tab?: boolean; look?: string; onOpen?: (name: string) => void }
/** the whole row is the button. Pointing at it names every bar, pressing it opens the phone of this person */
export const Row = memo(function Row({ name, label, blocks, pick, from = 0, y, h, size, late, changed, said, sayAt, away, start, lanes, w, under, strict, also, grip, off, tab, look, onOpen }: RowProps) {
  const k = blocks.findIndex((x) => x[0] === pick), way = (p: string) => !!late && blocks.findIndex((x) => x[0] === p) < k, dash = (p: string) => !!changed?.includes(p), all = size === 'open' || size === 'list' || !!lanes;
  return (
    <div className="np-row" data-row={name} data-size={size} data-late={is(late)} data-off={is(off)} data-grip={is(grip)} data-look={look} style={{ transform: `translateY(${px(y)})`, height: px(h) }}>
      {size !== 'thin' && (onOpen ? <button className="np-name" tabIndex={tab ? 0 : -1} aria-label={label} onClick={() => onOpen(name)}>{name}{under && said && <small>{said}</small>}</button> : <span className="np-name" role="img" aria-label={label}>{name}</span>)}
      <div className="np-bars" aria-hidden="true"><Bars blocks={blocks} w={w} pick={pick} from={from} dates={size === 'open'} named={size === 'thin' ? undefined : (p) => all || p === pick || way(p) || dash(p) || !!also?.includes(p)} edge={way} dash={dash} away={away} start={start} lanes={lanes} strict={strict} /></div>
      {!under && said && size !== 'thin' && <span className="np-said" style={sayAt === undefined ? undefined : sayAt < 0 ? { left: 'auto', right: -sayAt, top: 'calc(100% + 12px)', width: 'auto' } : { left: sayAt, width: 'auto' }}>{said}</span>}
    </div>
  );
});

/* ── the line ──────────────────────────────────────────────────────────── */
/** its way: `x0` where it begins, then one place for the level of the projects and one for every desk. Small steps are soft like a rope, large ones have round corners.
    `flip` lies it down, for the pieces that explain it */
export function route(x0: number, y0: number, xs: number[], ys: number[], foot: number, flip = false, r = 9) {
  const P = (x: number, y: number) => (flip ? `${y.toFixed(1)} ${x.toFixed(1)}` : `${x.toFixed(1)} ${y.toFixed(1)}`); let d = `M${P(x0, y0)}`, x = xs[0]!;
  const turn = (a: number, b: number, y: number, head: boolean) => { const g = Math.abs(b - a), s = Math.sign(b - a); if (g < 0.3) return; if (g <= 2 * r) { d += head ? `Q${P(b, y)} ${P(b, y + r)}` : `L${P(a, y - r)}C${P(a, y)} ${P(b, y)} ${P(b, y + r)}`; return; } d += head ? `L${P(b - s * r, y)}Q${P(b, y)} ${P(b, y + r)}` : `L${P(a, y - r)}Q${P(a, y)} ${P(a + s * r, y)}L${P(b - s * r, y)}Q${P(b, y)} ${P(b, y + r)}`; };
  turn(x0, x, y0, true); for (let i = 1; i < xs.length; i++) { turn(x, xs[i]!, ys[i - 1]!, false); x = xs[i]!; } return `${d}L${P(x, foot)}`;
}
export type LineState = 'promised' | 'late' | 'held' | 'stuck' | 'asked' | 'between' | 'open' | 'straight' | 'careful';
/** the golden line itself. `d` can be left out: then whoever holds it writes the way into [data-d] on every frame */
export const Line = ({ state, d, dots, old, gap: [cut, hole] = [0.5, 0], ref }: { state: LineState; d?: string; /** where it would be, or could be */ dots?: string; /** where it was before the hand came */ old?: string; /** where a piece of it is missing, and how much, as shares of its length */ gap?: [number, number]; ref?: Ref<SVGGElement> }) => (
  <g ref={ref} className="np-line" data-state={state}>
    {old && <path className="np-l-old" d={old} />}
    {dots && <><path className="np-l-dots np-l-ink" d={dots} /><path className="np-l-dots" d={dots} /></>}
    <g className="np-l-dash"><path data-d className="np-l-ink" d={d} /><path data-d d={d} /></g>
    {state !== 'promised' && <g className="np-l-all" style={{ strokeDasharray: `${cut} ${hole} ${1 - cut - hole} 1` }}><path data-d className="np-l-ink" pathLength={1} d={d} /><path data-d pathLength={1} d={d} /></g>}
  </g>
);
export const LINES: [LineState, string][] = [['promised', 'The day somebody was told.'], ['late', 'Until try 4 it bent out at every late desk.'], ['held', 'Desks change while you pull.'], ['stuck', 'Further isn’t possible, and it says why.'], ['asked', 'Dashed until everybody has answered.'], ['between', 'Somebody hasn’t said their order.'], ['open', 'The name of a project is missing.'], ['straight', 'Agreed.'], ['careful', 'Behind the work, as far as its plans were wrong.']];
/** a piece of 300 px, drawn by the line of the tool. `late` bends round two desks that end later */
export function Piece({ state, w = 300 }: { state: LineState; w?: number }) {
  const cut = [0.2, 0.42, 0.64, 0.84].map((f) => f * w), base = 58, way = (a: number, b: number, c = base) => route(base, 5, [base, a, b, c, base], cut, w - 5, true), straight = route(base, 5, [base], [], w - 5, true), bent = way(16, 34), xs = { late: bent, held: way(34, 34), stuck: way(66, 72, 63), careful: route(base, 5, [16], [], w - 5, true) } as Partial<Record<LineState, string>>;
  return <svg className="np-piece" width={w} height="84" viewBox={`0 0 ${w} 84`} aria-hidden="true"><Line state={state} d={xs[state] ?? straight} old={state === 'held' ? bent : undefined} dots={state === 'promised' || state === 'late' || state === 'held' || state === 'careful' ? straight : state === 'between' ? way(16, 16) : undefined} gap={state === 'open' ? [0.32, 0.36] : undefined} />
    {(state === 'late' || state === 'held' || state === 'stuck') && <Tab x={state === 'stuck' ? (cut[1]! + cut[2]!) / 2 : (cut[0]! + cut[1]!) / 2} y={state === 'late' ? 16 : state === 'held' ? 34 : 70} />}</svg>;
}
const Tab = ({ x, y }: { x: number; y: number }) => <rect className="np-tab" x={x - 25} y={y - 14} width="50" height="28" rx="9" />;
/** the tab one pulls */
export const Handle = ({ word, ref, ...p }: { /** beside it */ word?: ReactNode; ref?: Ref<HTMLDivElement> } & React.HTMLAttributes<HTMLDivElement> & Record<`aria-${string}`, unknown>) => <div ref={ref} className="np-grab" style={{ touchAction: 'pan-y' }} {...p}><i />{word && <b aria-hidden="true">{word}</b>}</div>;

/* ── the projects on their days ────────────────────────────────────────── */
/** "Perseus, 4 working days late": the name first */
const Named = ({ t }: { t: string }) => { const [name, ...rest] = t.split(/(?=,| waits)/); return <span><b>{name}</b>{rest.join('')}</span>; };
/** a project that is not done on its day: from the promised day to the day it is done, its name before it */
export const Bracket = ({ x1, x2, y, label, dash, gold, slim, bare, onPick }: { x1: number; x2: number; y: number; label: string; /** still waiting for an answer */ dash?: boolean; /** it is the chosen one: the line itself is its bracket */ gold?: boolean; slim?: boolean; /** without its name: then the bracket itself is the button */ bare?: boolean; onPick?: () => void }) => {
  const at = { right: `calc(100% - ${px(x1 - (slim ? 10 : 12))})` };
  return <div className="np-late" data-gold={is(gold)} data-dash={is(dash)} style={{ transform: `translateY(${px(y)})` }}>
    {gold || !onPick ? <span style={at}><Named t={label} /></span> : <button style={bare ? { left: px(x1), width: px(Math.max(30, x2 - x1)), height: 20 } : at} aria-label={label} onClick={onPick}>{!bare && <Named t={label} />}</button>}
    {!gold && <i style={{ left: px(x1), width: px(Math.max(0, x2 - x1)) }} />}
  </div>;
};

/* ── the sentence with the gap ─────────────────────────────────────────── */
/** takes only the names of the projects that can't both keep their promise, or on Monday the one whose lead sits in front of it */
export function Gap({ names, price, label, look, near, onWrite, onWrong }: { /** the buttons stand somewhere else */ near?: ReactNode; names: string[]; price: (p: string) => string; label?: string; look?: 'filled' | 'wrong'; onWrite?: (p: string) => void; onWrong?: (text: string) => void }) {
  const [v, set] = useState(look === 'filled' ? names.at(-1)! : look === 'wrong' ? 'OK' : ''), longest = names.reduce((a, b) => (b.length > a.length ? b : a)), box = useRef<HTMLInputElement>(null);
  const type = (t: string, more: boolean) => { onWrong?.(''); const hit = names.filter((n) => n.toLowerCase().startsWith(t.toLowerCase())); if (more && t && hit.length === 1) { set(hit[0]!); requestAnimationFrame(() => box.current?.setSelectionRange(t.length, 99)); } else set(t); };
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { set(''); onWrong?.(''); e.stopPropagation(); } if (e.key !== 'Enter' || !v.trim()) return; const n = names.find((x) => x.toLowerCase() === v.trim().toLowerCase()); if (n) onWrite?.(n); else { onWrong?.(!NAMES.includes(cap(v.trim())) ? `${v.trim()} isn’t a project.` : names[1] ? `${cap(v.trim())} isn’t one of the two.` : told.only(cap(v.trim()))); box.current?.select(); } };
  return (
    <>
      <p className="np-big np-gap"><label><span aria-hidden="true">{longest}</span><input ref={box} value={v} aria-label={label ?? `Which project waits${names[1] ? `, ${names.join(' or ')}` : ''}?`} autoComplete="off" spellCheck={false} data-look={look === 'wrong' ? 'focus' : undefined} onChange={(e) => type(e.target.value, (e.nativeEvent as InputEvent).inputType?.startsWith('insert') ?? false)} onKeyDown={key} /></label> waits.</p>{near}
      <div className="np-two">{names.map((n) => <Press key={n} onClick={() => onWrite?.(n)}><Named t={price(n)} /></Press>)}</div>
    </>
  );
}

/* ── the phones ────────────────────────────────────────────────────────── */
/** her weeks, small, with the golden line on the date that is asked for */
export const Weeks = ({ list, pick, line = 0, say, n = Math.max(15, line + 1) }: { /** so many days */ n?: number; list: [string, Bar[], number?][]; pick?: string; line?: number; say: string }) => <div className="np-weeks" role="img" aria-label={say} style={{ '--n': n } as Vars}>{list.map(([t, b, start]) => <div key={t}>{t && <span>{t}</span>}<div><Bars blocks={b} w={255 / n} pick={pick} named={() => true} start={start} /></div></div>)}{line > 0 && <i className="np-weeks-l" style={{ left: `calc(100% * ${line / n})` }} />}</div>;
/** one project of my own order: pulled by its grip or moved with the arrows */
export function Order({ desk, look, onOrder, onOpen, open, children }: { desk: Desk; look?: 'held'; onOrder?: (d: Desk) => void; open?: string | null; onOpen?: (p: string) => void; children?: (p: string) => ReactNode }) {
  const from = useRef<{ y: number; p: string } | null>(null), [held, setHeld] = useState<[string, number] | null>(look ? [desk[0]![0], 14] : null), step = 66;
  const move = (i: number, j: number) => { if (j < 0 || j >= desk.length) return; const l = [...desk]; l.splice(j, 0, l.splice(i, 1)[0]!); onOrder?.(l); };
  const drag = (e: PointerEvent<HTMLElement>, p: string) => { if (e.type === 'pointerdown') { e.currentTarget.setPointerCapture(e.pointerId); from.current = { y: e.clientY, p }; setHeld([p, 0]); return; } const f = from.current; if (!f) return; if (e.type !== 'pointermove') { from.current = null; setHeld(null); return; } const i = desk.findIndex((x) => x[0] === p), dy = e.clientY - f.y, j = i + (dy > step / 2 ? 1 : dy < -step / 2 ? -1 : 0); if (j !== i && desk[j]) { f.y += (j - i) * step; move(i, j); } setHeld([p, e.clientY - f.y]); };
  return <ol className="np-order">{desk.map(([p, d], i) => <li key={p} data-held={is(held?.[0] === p)} style={held?.[0] === p ? { transform: `translateY(${held[1]}px)` } : undefined}><div>
    <span className="np-hold" aria-hidden="true" onPointerDown={(e) => drag(e, p)} onPointerMove={(e) => drag(e, p)} onPointerUp={(e) => drag(e, p)} onPointerCancel={(e) => drag(e, p)}><Icon d={ICON.grip} /></span>
    <button className="np-what" aria-expanded={open === p} onClick={() => onOpen?.(p)}><b>{p}</b><small>{d} {d === 1 ? 'day' : 'days'}</small></button>
    <button className="np-arrow" aria-label={`${p}, one place earlier`} disabled={!i} onClick={() => move(i, i - 1)}><Icon d={ICON.up} /></button><button className="np-arrow" aria-label={`${p}, one place later`} disabled={i === desk.length - 1} onClick={() => move(i, i + 1)}><Icon d={ICON.down} /></button></div>{open === p && children?.(p)}</li>)}</ol>;
}

/* ── the same in words ─────────────────────────────────────────────────── */
export function Table({ people, pick, onShut, onOpen }: { people: { name: string; desk: Desk; end: number; late: boolean }[]; pick: string; onShut?: () => void; onOpen?: (n: string) => void }) {
  const [told, tell] = useState(false), head = ['Person', 'First', 'Second', 'Third', 'Fourth', `${pick} done`], first = useRef<HTMLButtonElement>(null); useEffect(() => { if (onShut) first.current?.focus({ preventScroll: true }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const copy = async () => { try { await navigator.clipboard.writeText([head, ...people.map((x) => [x.name, ...[0, 1, 2, 3].map((i) => (x.desk[i] ? x.desk[i]!.join(' ') : '')), x.end ? date(x.end) : ''])].map((l) => l.join('\t')).join('\n')); tell(true); } catch { tell(false); } };
  return (
    <div className="np-table"><p><Press ref={first} kind="line" onClick={onShut}>Back to the line</Press><Press kind="text" onClick={copy}>{told ? 'Copied' : 'Copy'}</Press><span>Days are working days.</span></p>
      <div tabIndex={0} role="region" aria-label="The plan as a table"><table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{people.map((x) => <tr key={x.name} data-late={is(x.late)}><th scope="row">{onOpen ? <button onClick={() => onOpen(x.name)}>{x.name}</button> : x.name}</th>{[0, 1, 2, 3].map((i) => <td key={i} data-on={is(x.desk[i]?.[0] === pick)}>{x.desk[i] ? <>{x.desk[i]![0]} <span>{x.desk[i]![1]}</span></> : ''}</td>)}<td>{x.end ? date(x.end) : ''}</td></tr>)}</tbody></table></div></div>
  );
}
export type Vars = CSSProperties & Record<`--${string}`, string | number>;
