import { memo, useEffect, useMemo, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { Coins, coinX, coinY, CROOKS, lineY, type Plan } from './Coins';
import { ALL, DAY, euro, many, SMALL, TODAY, TOP, waits, type Pay } from './data';
import { Handle, Quiet, Seg, useBox, useGlide } from './parts';
import { ofDay } from '../bench';
import { atDesk, low, reason, rule, sleepy, spoken, strung, tally, today, useApp, useMoment, useStore, type Device, type State } from './state';
import { DESK, NOW_AT } from './tries';

/* The desk of the bank's fraud team. One golden line runs through the chart,
   the list and, outside, into the button of the customer. Whoever pulls it sees
   at once for whom Not now is the big button: crooks and honest payments side
   by side, never as one score. Nobody can stop a payment here.
   In try 4 the same line lies at 40, and every payment above it hangs on a
   thread down to the line, as long as it has points above it. */
export const ROW = 44, /** from the line to the lower edge */ BELOW = 207;

/** where everything stands, from the size of the desk alone. `tied` = the desk of try 4, it goes down to 40 */
export function plan(w: number, h: number, y?: number, tied?: boolean) {
  const slim = w < 620;
  if (slim) { const top = 92, foot = h - ROW - 2, k = (foot - top) / (tied ? 57.5 : 42.5); return { slim, m: 48, cx: w - 40, top, k, dx: tied ? Math.min(8.4, (w - 150) / 28) : Math.min(11, (w - 150) / 11), base: top + 6 + (TOP - TODAY) * k, y: 0, lx: 0, foot, r: tied ? 2.9 : 3.5 }; }
  const line = y ?? h - BELOW, cx = w < 900 ? 316 : 372, m = w < 900 ? 48 : 56, k = tied ? Math.min(9.4, (h - 108) / 56) : Math.min(9.6, (line - 172) / 26.5);
  return { slim, m, cx, top: 48, k, dx: tied ? Math.min(9.4, (cx - m - 60) / 28) : 11, base: tied ? h - 28 - 30 * k : line, y: line, lx: cx + 68, foot: h, r: tied ? Math.min(4.2, k * 0.45) : 4.2 };
}
/** 40 to 54 points: 233 more payments, all honest, one row each. They have no name on any screen */
const UNDER = Array.from({ length: 55 - NOW_AT }, (_, i) => [NOW_AT + i, ofDay(NOW_AT + i).honest - ofDay(NOW_AT + i + 1).honest] as const);
const dots = (r: number, x: (i: number) => number, n: number) => Array.from({ length: n }, (_, i) => `M${x(i) - r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('');
const Row40 = memo(function Row40({ g, s, n }: { g: Plan; s: number; n: number }) { const x = (i: number) => g.m + (g.gap ?? 18) + i * g.dx; return <g style={{ transform: `translate(0,${coinY(g, s)}px)` }}><path d={dots(g.r, x, n) + dots(g.r * 0.4, x, n)} /></g>; });
/** one thread for every column of coins, from the strangest one down to the line. Its length is the number of days */
const threads = (g: Plan, late: boolean, line: number, y: number) => { const top = new Map<number, number>(); for (const p of DAY) if (p.s >= line) { const x = coinX(g, p, late); top.set(x, Math.max(top.get(x) ?? 0, p.s)); } for (const [s, n] of UNDER) if (s >= line) for (let i = 0; i < n; i++) { const x = g.m + 18 + i * g.dx; if (!top.has(x)) top.set(x, s); } return [...top].map(([x, s]) => { const from = coinY(g, s) + g.r; return from < y ? `M${x.toFixed(1)} ${from.toFixed(1)}V${y.toFixed(1)}` : ''; }).join(''); };

export function Desk({ at, onAt, version, lineAt }: Device & { /** how far the line lies below the upper edge; otherwise 207 px above the lower one */ lineAt?: number }) {
  useMoment({ at, onAt, version }, true);
  const a = useStore(), s = useApp(), tied = strung(s), here = atDesk(s) && version !== 1, [box, w, h] = useBox<HTMLDivElement>(), g = useMemo(() => plan(w, h, lineAt, tied), [w, h, lineAt, tied]), deep = useRef(TODAY);
  const by = !s.open && tied, moved = s.line !== TODAY, ly = useGlide(lineY(g, s.line), !by ? 120 : moved ? 900 : 0, by), at70 = lineY(g, TODAY), line = tied ? Math.round(TODAY + (g.base - ly) / g.k) : s.line, c = tally({ ...s, line }), press = (e: MouseEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), k = b.width / (e.currentTarget.offsetWidth || 1), x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k + g.top;
    const near = !g.slim && DAY.map((p) => [Math.hypot(coinX(g, p, s.late) - x, coinY(g, p.s) - y), p] as const).sort((p, q) => p[0] - q[0])[0];
    if (near && near[0] < 8) a.choose(near[1]); else { a.touch(); a.pull(TODAY + (g.base - y) / g.k); }
  };
  /* the line: straight through the chart, round the corner, straight through the list. Always the same points, so that it never jumps */
  const d = ly - g.y, r = Math.min(12, Math.abs(d) / 2), q = Math.sign(d) * r, mid = g.cx + 40, path = g.slim ? `M0 ${ly}H${w - 19}${sleepy(s) ? `Q${w - 7} ${ly} ${w - 7} ${ly + 12}V${h}` : `H${w}`}` : `M0 ${ly}H${mid - r}Q${mid} ${ly} ${mid} ${ly - q}V${g.y + q}Q${mid} ${g.y} ${mid + r} ${g.y}H${w}`, pick = coinY(g, s.pick.s), px = coinX(g, s.pick, s.late), end = g.cx - (g.slim ? 42 : 36);
  deep.current = tied ? Math.min(deep.current, line) : TODAY; const near = Math.abs(s.line - TODAY) > 3;
  return (
    <div ref={box} className="nn n-desk" data-tied={tied ? '' : undefined} data-slim={g.slim ? '' : undefined} data-open={s.open ? '' : undefined} data-late={s.late ? '' : undefined} data-tight={w < 1000 ? '' : undefined} data-small={w < 880 && !g.slim ? '' : undefined} role="group" aria-label="The desk of the bank">
      <div className="n-slab" data-in={here ? '' : undefined} inert={!here}>{w > 0 && <>
        <svg className="n-night" width={w} height={h} aria-hidden="true"><path d={g.slim ? `M0 ${g.top - 8}H${w}V${ly}H0Z` : `${path}V${g.top}H0Z`} /></svg>
        {!g.slim && <header className="n-head"><b>Payments to new names</b><time dateTime="2026-12-17" data-n="">17 December 2026</time>{s.stale && <span role="status">Last loaded 17 December, 21:40.</span>}{version === 4 && s.open && <Which />}</header>}
        <Sums s={s} c={c} style={g.slim ? undefined : { left: g.lx }} />
        <div className="n-chart" role="img" aria-label={`${DAY.length} payments as coins, the strangest on top. ${spoken(s)}`} style={{ top: g.top, height: g.foot - g.top, width: g.slim ? w : g.cx + 40 }} onClick={press} />
        <svg className="n-plot" width={w} height={h} aria-hidden="true">
          <path className="n-axis" d={`M${g.m + 8.5} ${lineY(g, 96)}V${Math.min(g.foot, lineY(g, 54.500))}`} />
          <text x={g.slim ? 16 : g.m - 1} y={lineY(g, TOP) - (g.slim ? -4 : 8)}>strange</text>{(tied ? [90, 70, 50] : [90, 70, 60]).map((n) => Math.abs(n - s.line) > 1 && <text key={n} data-n="" x={g.m - 14} y={coinY(g, n) + 5} textAnchor="end">{n}</text>)}
          {tied && <path className="n-threads" d={threads(g, s.late, line, ly)} />}<Coins g={g} late={s.late} small={s.small} />{tied && <g className="n-coins n-under">{UNDER.map(([p, n]) => p >= deep.current && <Row40 key={p} g={g} s={p} n={n} />)}</g>}
          {s.other && <circle className="n-ringed" r="8.500" style={{ transform: `translate(${px}px,${pick}px)`, '--n': s.at === 'line' && !s.open && s.pick.crook ? CROOKS.indexOf(s.pick) : 0 } as CSSProperties} />}
          {s.open && !g.slim && !tied && <text x={g.m - 1} y={g.foot - 14}>and {many(ALL - DAY.length)} less strange</text>}
          {moved && (!tied || s.open) && <><path className="n-dots" d={`M${g.m + 14} ${at70}H${near ? end : end - 104}`} />{s.open && near && <text x={end} y={at70 + (s.line < TODAY ? -7 : 18)} textAnchor="end">{tied ? DESK.asks : `today’s line, ${TODAY}`}</text>}</>}
          {!tied && <><text className="n-side" x={end} y={ly - 14} textAnchor="end">{s.open && !g.slim ? `${many(c.big)} ` : ''}Not now</text><text className="n-side" x={end} y={ly + 28} textAnchor="end">{s.open && !g.slim ? `${many(ALL - c.big)} ` : ''}Send</text></>}
          <path className="n-gold-line" d={path} />
        </svg>
        <Handle value={line} low={low(s)} label={tied ? 'a payment hangs on a string' : undefined} text={spoken(s)} x={g.cx} y={ly} step={g.k} wide={g.slim} off={s.stale} hint={!s.open && (tied || !moved) && !s.stale ? 'Pull the line' : undefined} onPull={a.pull} />
        {!g.slim && s.open && !s.stale && <div className="n-known"><Known /></div>}
        {g.slim ? <p className="n-one"><i>{s.pick.s}</i><span>{s.did[s.pick.id] ?? (tied ? DESK.days(s.pick.s, line) : reason(s.pick))}</span>{s.pick.crook && s.late && <b>crook</b>}</p> : <Rows s={{ ...s, line }} up={tied && !s.open ? 1 : s.open ? Math.max(5, Math.floor((g.y - 205) / ROW)) : 3} down={tied && !s.open ? 0 : s.open ? Math.max(w < 1000 ? 2 : 3, Math.floor((h - g.y - (w < 1000 ? 119 : 75)) / ROW)) : 2} style={{ left: g.lx, top: g.y }} />}
        {!g.slim && s.open && <footer className="n-foot" style={{ left: g.lx }}>{tied ? <span>{DESK.rest(s.line)}</span> : <Leave />}<Try /></footer>}
      </>}</div>
    </div>
  );
}

/** two numbers side by side, never one score. On the day nobody knows them apart */
function Sums({ s, c, style }: { s: State; c: ReturnType<typeof tally>; style?: CSSProperties }) {
  const apart = s.late;
  return <div className="n-sums" style={style} data-apart={apart ? '' : undefined}><h3>{strung(s) ? DESK.head : 'Not now was big for'}</h3>
    {apart ? <><p><b>{c.crooks}</b><span><i data-red="" />of {c.allCrooks} crooks</span></p><p><b>{many(c.honest)}</b><span><i />of {many(ALL - c.allCrooks)} honest payments</span></p></> : <p><b>{many(c.big)}</b><span><i />{c.big === 1 ? 'payment' : 'payments'}</span></p>}
    {strung(s) ? <small className="n-need" data-on={c.honest === tally(s).honest ? '' : undefined}>{DESK.need(s.line)}</small> : s.open && apart && <small data-red="">{euro(c.asked)} asked for by these crooks</small>}</div>;
}
/** strangest on top, first everybody with a big Not now, then everybody else */
const sorted = (s: State) => { const big = DAY.filter((p) => waits(p, s)); return [[...big, ...DAY.filter((p) => !waits(p, s))], big.length] as const; };
const Row = ({ p, s, picked }: { p: Pay; s: State; picked?: boolean }) => <><i>{p.s}</i><b data-red={p.crook && s.late ? '' : undefined}>{p.to}{p.crook && s.late && <span className="n-hide">, crook</span>}</b><span>{euro(p.eur)}</span>{(s.open || picked) && <em data-did={s.did[p.id] ? '' : undefined}>{s.did[p.id] ?? (strung(s) ? DESK.days(p.s, s.line) : reason(p))}</em>}</>;

/** the rows next to the line. The list rolls, the line stays, and no row ever stands on it. The picked one is always there, also when it is far away */
export function Rows({ s, up, down, style, high = ROW, gold }: { s: State; up: number; down: number; style?: CSSProperties; /** height of a row */ high?: number; gold?: boolean }) {
  const a = useStore(), [all, cut] = sorted(s), at = all.indexOf(s.pick), old = useRef<{ ids: number[]; cut: number }>({ ids: [], cut }), list = useRef<HTMLDivElement>(null);
  const place = (i: number) => (i < cut ? Math.max(-up, i - cut) : Math.min(down - 1, i - cut)), near = all.filter((_, i) => i >= cut - up && i < cut + down);
  if (at >= 0 && at < cut - up) near[0] = s.pick; else if (at >= cut + down) near[near.length - 1] = s.pick;
  const ids = near.map((p) => p.id), before = old.current, roll = Math.max(-6, Math.min(6, cut - before.cut)), rows = [...near, ...DAY.filter((p) => before.ids.includes(p.id) && !ids.includes(p.id))];
  useEffect(() => { old.current = { ids, cut }; });
  const keys = (e: KeyboardEvent) => { const n = ({ ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1, PageDown: at + 5, PageUp: at - 5 } as Record<string, number>)[e.key]; if (n === undefined) return; e.preventDefault(); a.choose(all[Math.max(0, Math.min(all.length - 1, n))]!); };
  return (
    <div className="n-list" data-gold={gold ? '' : undefined} style={{ ...style, '--up': up, '--down': down, '--row': `${high}px` } as CSSProperties}>
      {s.open && <p className="n-cols" aria-hidden="true"><b>Near the line</b><span>Amount</span><em>{strung(s) ? 'On a string for' : 'Why the AI finds it strange'}</em></p>}
      <div ref={list} className="n-rows-in" role="listbox" tabIndex={0} aria-label="Payments near the line, strangest on top" aria-activedescendant={at < 0 ? undefined : `n-p${s.pick.id}`} onKeyDown={keys}>
        {!cut && <p className="n-none">{strung(s) ? 'Nobody is on a string.' : 'Nobody is asked to wait.'}</p>}
        {rows.map((p) => { const i = all.indexOf(p), here = ids.includes(p.id), far = here && p === s.pick && (i < cut - up || i >= cut + down), y = here ? place(i) : i < cut ? Math.max(-up - 3, i - cut) : Math.min(down + 2, i - cut);
          return <div key={p.id} id={here ? `n-p${p.id}` : undefined} className="n-row" role={here ? 'option' : 'presentation'} aria-hidden={here ? undefined : true} aria-selected={here ? p === s.pick : undefined} data-pick={p === s.pick ? '' : undefined} data-far={far ? (i < cut ? 'up' : 'down') : undefined} style={{ transform: `translateY(${y * high}px)`, '--from': `${(y - roll) * high}px` } as CSSProperties} onClick={() => a.choose(p)}><Row p={p} s={s} picked={p === s.pick} /></div>; })}
      </div>
    </div>
  );
}
/** on the day everybody looks the same */
export const Which = () => { const a = useStore(), s = useApp(); return <Seg label="Which try" value={strung(s) ? 4 : 2} onChange={a.turn} options={[[2, 'Try 2'], [4, 'Try 4']] as const} />; };
const Known = () => { const a = useStore(), s = useApp(); return <Seg label="What the bank knows" value={s.late} onChange={(late) => a.set({ late })} options={[[false, 'On the day'], [true, 'A week later']]} />; };
const Leave = () => { const a = useStore(), s = useApp(); return <div className="n-leave"><span>Send stays big below</span><Seg label="Send stays big below" value={s.small} onChange={a.allow} options={SMALL.map((n) => [n, `${n} €`] as const)} /></div>; };
/** the only decision that can be taken here, and it changes nothing for a customer yet */
export function Try() {
  const a = useStore(), s = useApp(), t = s.trial;
  if (s.mara !== null) return <p className="n-try">Mara tries {s.mara} until 30 December.</p>;
  if (t) return <p className="n-try" role="status"><span>{rule(...t)} runs along for 14 days. A colleague decides then.</span><Quiet onClick={() => a.tryIt(false)}>Stop it</Quiet></p>;
  const now = today(s), same = s.line === now && !s.small; return <button type="button" className="n-go" disabled={same || s.stale} onClick={() => a.tryIt(true)}>{same ? `${now} is in use` : `Try ${rule(s.line, s.small)} beside ${now}`}</button>;
}
/** on a phone the rest of the desk stands below the stage: the rows, the second rule, what one knew on the day, and the decision */
export function More({ version }: { version?: number }) { const s = useApp(), tied = strung(s); return <div className="nn n-below">{version === 4 && <Which />}<Rows s={{ ...s, open: true }} up={4} down={tied ? 0 : 4} high={52} gold />{tied ? <span>{DESK.rest(s.line)}</span> : <Leave />}<Known /><Try /></div>; }
