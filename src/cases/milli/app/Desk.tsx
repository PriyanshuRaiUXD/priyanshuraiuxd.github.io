import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Milli } from '../../../brand/logos';
import { dayOf, familyOf, first, homeOf, HOMES, KIDS, mlOf, monthOf, n1, SIZES, STRENGTHS, type Id } from './data';
import { Act, Bottle, Device, Entry, geo, Line, Marks, Pick, Ruler, Syringe, Tab, Tick, useBox, useGlide, useLag, Waits, walk } from './parts';
import { deskClock, look, room, urgent, useAt, useRoom, waiting, type Look, type Room, type State, type Stop } from './state';

/* THE DESK OF THE PHARMACY, by day, light. On the left who waits and why, in the
   middle the order, on the right the syringe under the golden line. Nothing is
   grey: what stops an order says so in its own row, and can be repaired there. */
const WHY: Record<Stop, string> = { old: 'Weight is old', two: 'Needs two syringes', strength: 'New strength', mix: 'Mix it first', grown: 'The line has ended', light: 'The line has ended', meet: 'The lines don’t meet' };
const whyOf = (s: State, id: Id) => { const l = look(s, id); return l.c.open === 'call' ? 'Is calling' : l.stop && WHY[l.stop]; };

/** height of the golden line on the desk, px from its top. The page puts both screens so that the line is one */
export const deskLine = (w: number, h: number) => { if (w >= 620) return 58 + (h - 58) * 0.398; const u = w / 390; return 170 * u + 0.375 * (h - 303 * u); };

export function Desk({ at, onAt, ask, own = room, line }: { at?: string; onAt?: (name: string) => void; /** the golden ring round the next thing to press */ ask?: boolean | string; /** another state than the one of the page */ own?: Room; /** the page wants the line at this height */ line?: number }) {
  const s = useRoom(own), [box, W, H] = useBox<HTMLDivElement>(), slim = W < 620, l = look(s), d = own.desk, kin = homeOf(s.who), [sum, setSum] = useState(false), [list, setList] = useState(false), [when, setWhen] = useState(false); useAt(own, s, at, onAt);
  useEffect(() => { setSum(false); setWhen(false); }, [s.who, l.stop]);
  /* pressed while something stops it: go to the row that says why */
  useEffect(() => { if (s.hint) box.current?.querySelector<HTMLElement>('[data-row][data-stop]')?.focus(); }, [s.hint]);   // eslint-disable-line react-hooks/exhaustive-deps
  const homes = [...HOMES].sort((a, b) => +b.some((i) => urgent(s, i)) - +a.some((i) => urgent(s, i))), n = s.empty ? 0 : waiting(s), y = line ?? deskLine(W, H), count = n ? `${n} waiting` : 'Nobody is waiting';
  const other = STRENGTHS.find((b) => b !== l.c.bottle)!, ended = l.stop === 'grown' || l.stop === 'light', next = kin.find((id) => id !== s.who && !s.c[id].seen && !s.c[id].setAt), old = l.k.old, fine = l.set, asked = l.c.wait === 'doctor';
  const waits = <div className="mi-list" role="listbox" aria-label="Who is waiting" onKeyDown={walk} style={{ height: homes.length * (slim ? 74 : 70) }}>{HOMES.map((h) => { const id = h.find((i) => i === s.who) ?? h[0]!, why = h.map((i) => whyOf(s, i)).find(Boolean), all = h.every((i) => look(s, i).set); return <div key={h[0]} style={{ translate: `0 ${homes.indexOf(h) * (slim ? 74 : 70)}px` }}><Waits name={h.length > 1 ? familyOf(h) : `${KIDS[h[0]!].name}, ${KIDS[h[0]!].age}`} on={h.includes(s.who)} why={why} set={all} sizes={h.map((i) => look(s, i)).filter((q) => q.size).map((q) => ({ size: q.size!, ml: q.ml }))} onClick={() => { d.choose(id); }} /></div>; })}</div>;
  const invented = <p className="mi-inv">Invented people, medicine and amounts</p>;
  return (
    <Device {...{ box, w: W }} name="desk" say={s.said} next=".mi-foot button" data-slim={slim ? '' : undefined} data-low={H < 590 ? '' : undefined} data-night={s.day || l.c.setAt ? '' : undefined} label="Milli, the desk of the pharmacy" style={{ '--line': `${y}px` } as CSSProperties}>
      <header className="mi-bar"><i><Milli /></i><b>Milli</b>{!s.net && <span className="mi-net">No connection. The line goes out later.</span>}{slim && <button type="button" className="mi-count" aria-expanded={list} onClick={() => setList(!list)}>{count}</button>}<Clock t={deskClock(s)} /></header>
      {!slim && <nav className="mi-queue"><h3>{count}</h3>{!s.empty && waits}{invented}</nav>}
      {slim && list && <nav className="mi-queue mi-over" onClick={(e) => { if ((e.target as HTMLElement).closest('.mi-waits')) setList(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setList(false); }}>{waits}</nav>}
      {s.empty ? <p className="mi-nobody k-h">Nobody is waiting.</p> : <>
        <div className="mi-order">
          <h2 className="k-h">{kin.length > 1 ? familyOf(kin) : `${l.k.name}, ${l.k.age} year${l.k.age > 1 ? 's' : ''}`}</h2>
          {kin.length > 1 && <div className="mi-kin" role="radiogroup" aria-label="Which child" onKeyDown={walk}>{kin.map((id) => <Pick key={id} on={id === s.who} onClick={() => d.choose(id)}>{first(id)}, {KIDS[id].age}</Pick>)}</div>}
          <Entry id="order" name="Order" busy={asked} note={asked ? 'The doctor has been asked' : l.c.news === 'new' ? 'New order' : l.c.news === 'same' ? 'The doctor confirms it' : null}><strong>{l.c.mg} mg</strong></Entry>
          <Entry id="bottle" name="Bottle" hit={s.hint} why={l.stop === 'strength' ? `${old![0]} mg in ${monthOf(old![1])}. ${l.k.he ? 'His' : 'Her'} old syringe is still at home.` : l.stop === 'mix' ? 'Powder. Fill water up to the line.' : null} act={l.stop === 'strength' ? <Act kind="small" onClick={d.strength}>End the old line</Act> : l.stop === 'mix' ? <Act kind="small" onClick={d.mix}>It is mixed</Act> : null}>
            <div className="mi-picks" role="radiogroup" aria-label="Bottle" onKeyDown={walk}>{STRENGTHS.map((b) => <Pick key={b} on={b === l.c.bottle} means={`${+n1(mlOf(l.c.mg, b))} ml`} onClick={() => d.bottle(b)}>{b} mg in 1 ml</Pick>)}</div></Entry>
          <Entry id="syringe" name="Syringe" hit={s.hint} why={l.stop === 'two' ? `${+n1(l.ml)} ml. No syringe holds that.` : l.stop === 'meet' ? 'At home they hold another one.' : null} act={l.stop === 'meet' ? <Act kind="small" onClick={d.syringe}>Hand out a new one</Act> : null}>
            <div className="mi-sizes" role="radiogroup" aria-label="Syringe" onKeyDown={walk}>{SIZES.map((z) => { const no = !l.fit || z < l.fit; return <button key={z} type="button" role="radio" data-w="" aria-checked={z === l.size} aria-disabled={no || undefined} tabIndex={z === l.size ? 0 : -1} aria-label={`${z} ml${no ? ', too small' : ''}`} onClick={() => { if (!no) d.size(z); }}>{z}{z === (l.size ?? 10) ? ' ml' : ''}</button>; })}</div></Entry>
          <Entry id="weight" name="Weight" hit={s.hint} busy={l.c.wait === 'weight'} why={l.stop === 'old' ? 'Older than three months' : ended ? WHY.grown : null} act={l.stop === 'old' ? <Act kind="small" onClick={d.weight}>Ask for a new weight</Act> : null}>
            <button type="button" className="mi-when" aria-expanded={when || l.stop === 'old'} aria-label={`Weight, ${n1(l.known)} kilograms. When was that?`} onClick={() => setWhen(!when)}><Ruler from={l.band[0]} to={l.band[1]} kg={l.known} loose={l.stop === 'old'} />{(when || l.stop === 'old') && <span className="mi-date">{l.c.home !== null ? 'Tonight, at home' : l.c.day === l.today ? 'today' : dayOf(l.c.day)}</span>}</button></Entry>
        </div>
        {!l.stop && <div className="mi-tabs"><Tab ml={l.ml} open={sum} aria-label={`${n1(l.ml)} millilitres. Show the sum`} onClick={() => setSum(!sum)} onKeyDown={(e) => { if (e.key === 'Escape') setSum(false); }} />{sum && <dl className="mi-sum"><dt>Order</dt><dd>{l.c.mg} mg</dd><dt>divided by</dt><dd>{l.c.bottle} mg in 1 ml</dd><dt>makes</dt><dd>{n1(l.ml)} ml</dd></dl>}</div>}
        <div className="mi-foot">{fine ? <><p className="mi-set"><Tick />Set, {l.c.setAt}</p><Act kind="quiet" onClick={d.undo}>Take it back</Act></> : <>{!ended && <Act ask={s.who === 'mia' && !l.stop && ask} data-next="" onClick={d.set}>{next && !l.stop ? `Next: ${first(next)}` : kin.length > 1 ? 'Set both lines' : 'Set the line'}</Act>}<Act kind={ended ? 'solid' : 'quiet'} aria-disabled={asked || undefined} onClick={d.doctor}>Ask the doctor</Act></>}{slim && invented}</div>
        {W > 0 && <Hung {...{ s, l, W, H, y, slim }} />}
      </>}
    </Device>
  );
}
/** hours that run to their new time */
export function Clock({ t }: { t: string }) {
  const [h, m] = t.split(':').map(Number), to = h! * 60 + m!, was = useRef(to), day = useRef(0); if (was.current !== to) { if (to < was.current) day.current += 1440; was.current = to; }
  const v = Math.round(useGlide(to + day.current, 420)) % 1440; return <time dateTime={t}>{String(Math.floor(v / 60)).padStart(2, '0')}:{String(v % 60).padStart(2, '0')}</time>;
}
/** the right part: the syringe of this order, moved under the line until its mark meets it */
function Hung({ s, l, W, H, y, slim }: { s: State; l: Look; W: number; H: number; y: number; slim: boolean }) {
  const w = slim ? W / 2 : Math.max(300, Math.min(430, W * 0.41)), size = l.size ?? 10, big = slim ? (H - y - 130) / 60 : (H - y - 14) / 60, g = geo(size), k = Math.min(size === 10 ? big * 0.83 : big, slim ? 4.8 : 6.4, Math.max(size === 10 ? 3.6 : 4.4, (y - 62) / (g.len - 11 - Math.min(l.ml, 10) * g.mm + 6))), X = slim ? w * 0.66 : w * 0.57, ml = useGlide(Math.min(l.ml, 10)), on = !l.stop, run = useGlide(l.set ? w : slim ? 40 : 60, 500), mixing = l.stop === 'mix', wet = useGlide(mixing ? 0 : 1, 500), powder = useLag(!!l.k.powder && !l.c.mixed, (a) => (a ? 700 : 0));
  const pair = l.stop === 'meet', top = Math.min(9, (y - 58) / k - (g.len - 11 - ml * g.mm) - 5), out = Math.max(2, top), x = pair ? w * (slim ? 0.27 : 0.33) : X, z2 = slim ? 0.68 : 0.86;
  return (
    <div className="mi-hung" style={{ width: w }}><svg width={w} height={H} aria-hidden="true"><g transform={`translate(0 ${y})`}>
      {powder ? <g key="b" className="mi-in-x"><Bottle x={X} z={Math.min(1, (H - y - 40) / 262, (w - X - 6) / 58)} full={wet} /><Line x0={slim ? 0 : 24} x1={X + 82} dash edge /></g>
        : <><g key={`${s.who}${size}`} className="mi-in-x"><Syringe size={size} k={pair ? k * z2 : k} hang={ml} fill={on || pair ? ml : 0} out={out} x={x} /></g>
          {on && <>{run < w - 1 && <Line x0={Math.max(run, slim ? 40 : 60)} x1={w} dash edge />}{run > 61 && <Line x0={slim ? 40 : 60} x1={run} edge />}</>}
          {pair && <g className="mi-in-x"><Line x0={8} x1={x + 68 * z2} edge /><Syringe size={5} k={k * z2} hang={l.ml} fill={l.c.own} out={3} x={w * 0.75} /><g transform={`translate(0 ${F(l.ml - l.c.own, k * z2)})`}><Line x0={w * 0.75 - 68 * z2} x1={w} edge /></g><Marks size={5} k={k * z2} hang={l.ml} x={w * 0.75} /></g>}
          <g key={`m${s.who}${size}`} className="mi-in-x"><Marks size={size} k={pair ? k * z2 : k} hang={ml} x={x} /></g></>}
    </g></svg>{l.c.given && <p className="mi-gave"><Tick />Given, {l.c.given.at}</p>}</div>
  );
}
const F = (ml: number, k: number) => (ml * geo(5).mm * k).toFixed(1);
