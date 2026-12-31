import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { calmMotion } from '../../../ui/kit';
import { ANS, ANSWERS, ASKS, customers, due, KINDS, MEND, NOW, num, row, SLOT, outlook, span, total, WEEKS, worst, YOURS } from './data';
import { Answer, Bars, Button, Chev, Estimate, Field, item, KindRow, lay, LEFT, RIGHT, Rove, Sign, Small, StepRow, Tap, Then, TICK, Week, type Lay } from './parts';
import { ask, byKey, choose, guess, mine, ofCust, ofMachine, pickCust, pickKind, pickMachine, pickStep, pickWeek, says, set, sign, undo, usePhase, useRun, useWay, write, type Fault, type State } from './state';

/* THE DESK of the company that built the machines. One engineer sees which step
   stops on every machine of a kind, and gives one answer for all of them. Four
   forms, by the width of the place it stands in: a phone, without the list,
   with the list, and as large as a monitor. */
type Form = 's' | 'm' | 'l' | 'xl';
export const formOf = (w: number): Form => (w < 920 ? 's' : w < 1120 ? 'm' : w < 1400 ? 'l' : 'xl');
/** row = height of a small row, px = height of one stop, most = the widest place for one bar */
const SIZE: Record<Form, { row: number; px: number; most: number }> = { s: { row: 48, px: 1.95, most: 15 }, m: { row: 32, px: 2.2, most: 15 }, l: { row: 32, px: 2.2, most: 15 }, xl: { row: 44, px: 3.1, most: 17 } };
const tallest = KINDS.map((k, i) => Math.max(...WEEKS.flatMap((w) => row(i, w, k.ask) as number[])));
const high = (kind: number, f: Form) => (f === 's' ? 114 : Math.max(86, Math.round(tallest[kind]! * SIZE[f].px + 4)));
/** the height at which the golden line comes in, always the same: under the step of the carton packer that asks */
export const DESK_LINE = { m: 400, l: 400, xl: 531 };

export function Desk({ at, onAt }: { at?: string; onAt?: (name: string) => void }) {
  const s = useWay(at, onAt), root = useRef<HTMLDivElement>(null), [W, setW] = useState(0), form = formOf(W || 1180), slim = form === 's', z = SIZE[form];
  useLayoutEffect(() => { const el = root.current!, f = () => setW(el.offsetWidth); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  const k = KINDS[s.kind]!, w = s.work[s.kind]!, asks = s.step === k.ask, own = s.kind === YOURS.kind;
  /* the letter of the visitor: on its way, landing, there */
  const phase = usePhase(s.left), landing = s.left > 0 && phase < 7, here = mine(s) === null || (landing && phase < 6) ? null : 1, part = useRun(here ? 1 : 0, 330, landing), share = here ? part : null, shown = landing ? null : here, v = row(s.kind, s.week, s.step, shown), sums = (step: number) => total(s.kind, s.week, step, share);
  const [open, setOpen] = useState<'list' | 'weeks' | 'steps' | 'stops' | null>(null), [look, setLook] = useState<number | null>(null), /** the week under the pointer */ [peek, setPeek] = useState(0); useEffect(() => { setOpen(null); setLook(null); }, [s.kind, s.week, s.step, slim]);
  /* where things stand: the golden line and the blocks are hung on them */
  const field = useRef<HTMLDivElement>(null), dot = useRef<HTMLElement>(null), right = useRef<HTMLElement>(null), [g, setG] = useState({ x: 0, y: 0, w: 0, r: 0, cx: 0, cy: 0, h: 0 });
  useLayoutEffect(() => {
    const to = (el: HTMLElement | null) => { let x = 0, y = 0; for (let e = el; e && e !== root.current; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; } return [x, y] as const; };
    const a = field.current, d = dot.current; if (!a) return; const [x, y] = to(a), [cx, cy] = to(d), n = { x, y: y + a.offsetHeight, w: a.offsetWidth, r: to(right.current)[0], cx: d ? cx + d.offsetWidth / 2 : 0, cy: d ? cy + d.offsetHeight / 2 : 0, h: root.current!.offsetHeight };
    if ((Object.keys(n) as (keyof typeof n)[]).some((q) => n[q] !== g[q])) setG(n);
  });
  const l = lay(g.w, k.machines, z.most), mids = l.x.map((x) => x + l.b / 2), big = high(s.kind, form), low = form === 'xl' ? 54 : 44, tall = slim || asks ? big : low, chosen = look ?? s.machine, sec = k.sec[s.step - 1]!, n = sums(s.step), [sN, sS] = asks && w.answer ? outlook(w.answer, n, sec, w.answer === 'slot' ? w.slot : w.mend) : [n, sec], left = asks && w.answer === 'mend' ? 1 / w.mend : undefined;
  const hit = v.filter((x) => x).length, every = customers(s.kind), cust = every.filter((c) => v.some((x, i) => x && k.machines[i]![0] === c)).length;
  const where = `On ${hit === k.machines.length ? 'all ' : ''}${hit} machine${hit === 1 ? '' : 's'}, at ${cust === every.length ? 'all ' : ''}${cust} customer${cust === 1 ? '' : 's'}.`;
  const dim = useCallback((i: number) => (chosen !== null ? i !== chosen : !!s.cust && k.machines[i]![0] !== s.cust), [chosen, s.cust, k]);
  const flip = (o: typeof open) => setOpen((q) => (q === o ? null : o)), text = chosen !== null ? ofMachine(s, chosen) : s.cust ? ofCust(s, s.cust) : peek || s.week !== NOW ? `Week ${peek || s.week}: most stops at step ${worst(s.kind, peek || s.week)}` : '';
  /* everything that chooses among several, written once for all forms */
  const order = [...KINDS.keys()].sort((a, b) => +!!s.work[a]!.signed - +!!s.work[b]!.signed), quiet = order.filter((i) => !s.work[i]!.signed), done = order.filter((i) => s.work[i]!.signed);
  const kinds = <Rove className="s4-kinds" label="Kinds of machines" n={order.length} at={order.indexOf(s.kind)} pick={(i) => pickKind(order[i]!)}>{([['No answer yet', quiet], ['Answered', done]] as const).map(([t, list]) => <section key={t}><h4>{t}</h4>{!list.length && <p>No machine waits for an answer.</p>}{list.map((i) => { const q = KINDS[i]!, a = s.work[i]!; return <KindRow key={i} name={q.name} stops={num(total(i, s.week, q.ask, share))} fault={`Step ${q.ask}, ${q.fault}`} state={a.signed ? `There from week ${due(a.answer!, i, a.signed)}` : a.answer ? 'Draft' : q.waits ? `Waits ${q.waits} weeks` : 'New this week'} cur={i === s.kind} {...item(i === s.kind)} onClick={() => { pickKind(i); setOpen(null); }} />; })}</section>)}</Rove>;
  const weeks = <Rove className="s4-weeks" label="Twelve weeks" n={WEEKS.length} at={WEEKS.indexOf(s.week)} pick={(i) => pickWeek(WEEKS[i]!)}>{WEEKS.map((q) => <Week key={q} week={q} n={k.steps.length} on={worst(s.kind, q)} stops={num(total(s.kind, q, k.ask, share))} cur={q === s.week} long={slim} {...item(q === s.week)} onPointerEnter={() => setPeek(q)} onPointerLeave={() => setPeek(0)} onClick={() => { pickWeek(q); setPeek(0); setOpen(null); }} />)}</Rove>;
  const line = (i: number) => <StepRow key={i} i={i} name={k.steps[i - 1]!} stops={num(sums(i))} each={`${k.sec[i - 1]} s`} all={span(sums(i) * k.sec[i - 1]!)} {...item(slim && i === s.step)} onClick={() => { pickStep(i); setOpen(null); }} bars={slim ? null : <Bars l={l} v={row(s.kind, s.week, i, shown)} w={g.w} h={i === k.ask ? big : 18} px={z.px} dim={chosen !== null || s.cust ? dim : undefined} />} tall={slim || i !== k.ask ? undefined : big + 8} />;
  const bars = <Field className="s4-big-f" pts={mids} at={s.machine} pick={pickMachine} over={setLook} label={`Machines, step ${s.step}`} text={(i) => { const x = v[i]; return `Customer ${k.machines[i]![0]}, machine ${k.machines[i]!.slice(1)}, ${x === null ? 'its letter stayed in the factory' : `${x} stops`}`; }}><div ref={field} style={{ height: tall }}><Bars big l={l} v={v} w={g.w} h={tall} px={z.px} dim={dim} pick={s.machine} share={left} wide={landing && phase > 0 && phase < 6 && own ? YOURS.machine : undefined} tip={own && shown && s.week === NOW && asks ? [YOURS.machine, YOURS.jams] : null} /></div></Field>;
  const table = <table className="k-hide"><caption>Step {s.step}, {k.steps[s.step - 1]}, week {s.week}</caption><thead><tr><th>Machine</th><th>Stops</th><th>Seconds each</th></tr></thead><tbody>{k.machines.map((m, i) => <tr key={m}><td>{m}</td><td>{v[i] ?? 'letter kept'}</td><td>{asks ? k.secEach[i] : sec}</td></tr>)}</tbody></table>;
  const stops = <button type="button" className="s4-why" aria-expanded={open === 'stops'} onClick={() => flip('stops')}>Stops</button>, meaning = open === 'stops' && <p className="s4-mean">A stop counts when the machine was packing, stopped by itself, and somebody started it again. Cleaning and setting up don’t count.</p>;
  const fig = <><em className="s4-n"><Then was={num(n)} now={num(sN)} /></em><em><Then was={`${sec} s`} now={`${sS} s`} /></em><em><Then was={span(n * sec)} now={span(sN * sS)} /></em></>;
  const letter = s.machine === null ? '' : k.machines[s.machine]![0]!, more = letter && (s.asked.includes(`${s.kind}${letter}`) ? <span>Asked. Customer {letter} reads it on Monday.</span> : <Button empty onClick={ask}>Ask for a crushed box</Button>);
  const shut = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; if (open) { const b = root.current!.querySelector<HTMLElement>('[aria-expanded="true"]'); setOpen(null); b?.focus({ preventScroll: true }); } else if (s.cust) pickCust(null); };
  const bad = s.fault?.at === 'table';
  return (
    <div ref={root} className="s4 s4-d" onKeyDown={shut} data-landing={landing ? phase : undefined} style={{ '--row': `${z.row}px` } as CSSProperties}><div className="s4-d-in">
      {(form === 'l' || form === 'xl') && <nav className="s4-l" aria-label="Kinds of machines">{kinds}</nav>}
      <header className="s4-bar"><Sign /><b className="s4-name">Step 4</b>
        {(slim || form === 'm') && <button type="button" className="s4-pop" aria-expanded={open === 'list'} onClick={() => flip('list')}>{k.name}<Chev /></button>}
        {slim ? <button type="button" className="s4-pop" aria-expanded={open === 'weeks'} onClick={() => flip('weeks')}>Week {s.week}<Chev /></button>
          : <div className="s4-week"><Tap d={LEFT} aria-label="One week back" pale={s.week === WEEKS[0]} onClick={() => pickWeek(s.week - 1)} /><b>Week {s.week}</b><Tap d={RIGHT} aria-label="One week on" pale={s.week === NOW} onClick={() => pickWeek(s.week + 1)} /></div>}
        <small>Machines and numbers are invented.</small>
        {open === 'list' && <div className="s4-over">{kinds}</div>}{open === 'weeks' && <div className="s4-over"><h4>Twelve weeks</h4>{weeks}</div>}
      </header>
      <div className="s4-m">
        <h3>Step {s.step}: {asks ? k.fault : k.steps[s.step - 1]!.replace(/^./, (c) => c.toLowerCase())}</h3>
        {bad ? <Blank f={s.fault!} n={k.steps.length} /> : <>
          <p>{where}</p>
          {slim ? <>
            {bars}
            <div className="s4-under"><p>{text || 'One bar is one machine'}</p>{more || (!s.cust && <button type="button" className="s4-pop" aria-expanded={open === 'steps'} onClick={() => flip('steps')}>{k.steps.length - 1} other steps<Chev /></button>)}</div>
            <div className="s4-sum">{fig}{stops}<span>Each</span><span>In all</span>{meaning}</div>
            {open === 'steps' && <div className="s4-over"><Rove label="Steps" n={k.steps.length} at={s.step - 1} pick={(i) => pickStep(i + 1)}>{k.steps.map((_, i) => line(i + 1))}</Rove><Button empty onClick={() => setOpen(null)}>Close</Button></div>}
          </> : <>
            <div className="s4-heads"><span>Customer</span><Heads l={l} cust={s.cust} />{stops}<span>Each</span><span>In all</span>{meaning}</div>
            <Rove className="s4-steps" label="Steps" n={k.steps.length} at={s.step - 1} pick={(i) => pickStep(i + 1)}>{k.steps.map((t, i) => (i + 1 === s.step
              ? <div key={i + 1} className="s4-big" data-low={asks ? undefined : ''} style={{ height: tall }}><div className="s4-big-l"><button type="button" aria-current="step" {...item(true)}><b>{i + 1}</b><span>{t}</span></button>{asks && <small>One bar is<br />one machine</small>}</div>{bars}{fig}</div> : line(i + 1)))}</Rove>
            <div className="s4-one-m"><p>{text}</p>{more}</div>
            <div className="s4-twelve"><h4>Twelve weeks</h4>{weeks}</div>
          </>}{table}</>}
      </div>
      <aside ref={right} className="s4-r" aria-label="Your answer"><Right s={s} asks={asks} n={n} slim={slim} dot={dot} ready={!landing} /></aside>
      {g.w > 0 && !bad && <Line form={form} g={g} top={form === 's' || (own && asks) ? g.y : DESK_LINE[form]} on={asks && !!w.answer && g.cx > 0} />}
      {landing && g.w > 0 && own && <Landing phase={phase} x={g.x + l.x[YOURS.machine]!} y={g.y} b={l.b} px={z.px} slim={slim} t0={s.left} from={g.h} />}
      <p className="k-hide" role="status">{s.say}</p>
    </div></div>
  );
}

/** the customers over their bars: press one and the others step back */
function Heads({ l, cust }: { l: Lay; cust: string | null }) {
  return <Rove className="s4-who" label="Customers" n={l.who.length} at={l.who.findIndex((q) => q[0] === cust)} pick={(i) => pickCust(l.who[i]![0])}>{l.who.map(([c, a, b], i) => { const c0 = (a + b) / 2, half = (q?: [string, number, number]) => q && (c0 + (q[1] + q[2]) / 2) / 2, lo = half(l.who[i - 1]) ?? a, hi = half(l.who[i + 1]) ?? b; return <button key={c} type="button" aria-pressed={cust === c} aria-label={`Customer ${c}`} {...item(cust === c, cust ? cust === c : !i)} style={{ left: lo, width: hi - lo, textIndent: 2 * c0 - lo - hi }} onClick={() => pickCust(cust === c ? null : c)}>{c}</button>; })}</Rove>;
}

/** the right side: three answers, what the machine will say, one signature */
function Right({ s, asks, n, slim, dot, ready }: { s: State; asks: boolean; n: number; slim: boolean; dot: RefObject<HTMLElement | null>; ready: boolean }) {
  const k = KINDS[s.kind]!, A = ANSWERS[s.kind]!, w = s.work[s.kind]!, [pick, setPick] = useState(false), box = useRef<HTMLDivElement>(null), said = says(s.kind, w), sec = k.sec[k.ask - 1]!, at = w.answer ? ANS.indexOf(w.answer) : -1; useEffect(() => setPick(false), [w.answer, w.signed, s.kind]);
  /* the keyboard follows the letter */
  useEffect(() => { if (s.focus !== 'answers' || !ready || s.side !== 'desk') return; box.current?.querySelector<HTMLElement>(s.miss === 'reason' ? 'textarea' : '[data-item][tabindex="0"]')?.focus({ preventScroll: true }); set({ focus: null }); }, [s.focus, s.miss, s.side, ready]);
  if (!asks) return <><h4>Your answer</h4><p className="s4-quiet">It asks from {ASKS} stops a week on. This week: {n}.</p><Button empty onClick={() => pickStep(k.ask)}>Back to step {k.ask}</Button></>;
  const few = slim && !!w.answer && !pick, top = Math.min(SLOT.high, sec - 1), text = <p>{w.answer === 'leave' && s.miss === 'reason' ? <b role="alert">The factories need a reason.</b> : w.answer && A[w.answer][1]}</p>;
  const tail = w.answer === 'leave' ? <textarea rows={2} maxLength={60} aria-label="Your reason, at most 60 letters" aria-invalid={s.miss === 'reason'} readOnly={!!w.signed} value={w.reason} onChange={(e) => write(e.target.value.replace(/\n/g, ' '))} />
    : w.answer === 'slot' ? (w.signed ? <p>Each stop: <b>{w.slot} s</b></p> : <Estimate key="slot" label="Each stop:" unit={`${w.slot} s`} low={w.slot <= SLOT.low} high={w.slot >= top} step={guess} names={['One second less', 'One second more']} />)
    : w.signed ? <p>Stops that stay: <b>1 of {w.mend}</b></p> : <Estimate key="mend" label="Stops that stay:" unit={`1 of ${w.mend}`} low={w.mend === MEND.choices[0]} high={w.mend === MEND.choices.at(-1)} step={guess} names={['Fewer stops stay', 'More stops stay']} />;
  return (
    <>
      <h4>Your answer{s.miss === 'answer' && <b role="alert">Choose an answer first.</b>}</h4>
      <div ref={box}><Rove className="s4-as" role="radiogroup" label="Your answer" n={ANS.length} at={at} pick={(i) => { if (!w.signed) choose(ANS[i]!); }}>{ANS.map((a, i) => (few && i !== at ? null : <Answer key={a} title={A[a][0]} on={i === at} signed={w.signed ? i === at : undefined} dot={i === at ? (dot as RefObject<HTMLElement>) : undefined} {...item(i === at, at < 0 ? !i : i === at)} onClick={() => { if (w.signed) return; if (few) setPick(true); else if (i === at) setPick(false); else choose(a); }}
        note={few && !w.signed ? <small>{i + 1} of {ANS.length}<Chev /></small> : undefined}>{!pick && <>{text}{tail}</>}</Answer>))}</Rove></div>
      {!slim && <><h4 className="s4-will">The machine will say</h4><Small n={k.steps.length} on={k.ask} how={!said ? 'none' : w.signed ? 'signed' : 'draft'} week={w.answer ? due(w.answer, s.kind, w.signed ?? NOW) : null} say={said?.[0] ?? (k.waits ? `Sent ${k.waits} weeks ago. No answer yet.` : 'Sent. No answer yet.')} more={said?.[1]} /></>}
      <div className="s4-go">{s.fault?.at === 'sign' && <p role="alert">{s.fault.text}</p>}
        {w.signed ? <><b className="s4-done"><Chev d={TICK} />Signed</b><Button empty onClick={undo}>Take it back</Button></> : <Button empty={!w.answer} onClick={(e) => sign(byKey(e))}>{(s.fault?.at === 'sign' && s.fault.button) || 'Sign and send'}</Button>}</div>
    </>
  );
}

/** nothing to show in the table: why, and what one can do. Without words it is still loading */
const Blank = ({ f, n }: { f: Fault; n: number }) => (f.text ? <div className="s4-blank"><p>{f.text}</p><Button empty onClick={() => set({ fault: null, ...f.then })}>{f.button}</Button></div> : <div className="s4-load" role="img" aria-label="Loading">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>);

/** a line with round corners through these points */
type Pt = [number, number];
const route = (p: Pt[], r = 10) => p.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const a = p[i - 1]!, b = p[i + 1]; if (!b) return `${d}L${x} ${y}`; const k = (q: Pt) => { const L = Math.hypot(q[0] - x, q[1] - y), t = Math.min(r, L / 2) / (L || 1); return `${(x + (q[0] - x) * t).toFixed(1)} ${(y + (q[1] - y) * t).toFixed(1)}`; }; return `${d}L${k(a)}Q${x} ${y} ${k(b)}`; }, '');
/** THE GOLDEN LINE: in from the machine, under the step that asks, into the answer. Without an answer it ends open */
function Line({ form, g, top, on }: { form: Form; g: { x: number; y: number; w: number; r: number; cx: number; cy: number; h: number }; top: number; on: boolean }) {
  const slim = form === 's', y = useRun(g.y + 3, 220), cy = useRun(on ? g.cy : g.y + 3, 300), e = 9, gut = form === 'm' ? 12 : Math.max(10, g.x - 138), end = g.r - 12, p: Pt[] = [[-6, top + 3]];
  if (Math.abs(top + 3 - y) > 1) p.push([gut, top + 3], [gut, y]);
  p.push([end, y]); if (on) { if (Math.abs(cy - y) > 1) p.push([end, cy]); p.push([g.cx, cy]); }
  const d = slim ? `M${e} ${g.h + 8}V${(y + 12).toFixed(1)}Q${e} ${y.toFixed(1)} ${e + 12} ${y.toFixed(1)}H${g.x * 2 + g.w}${on ? `M${e} ${g.cy}H${g.cx}` : ''}` : route(p);
  return <svg className="s4-line" aria-hidden="true"><path className="u" d={d} /><path d={d} />{!on && !slim && <circle cx={end} cy={y} r="5.500" />}</svg>;
}
/** the three stops of the visitor arrive: along the line, up the side of their bar, onto it */
function Landing({ phase, x, y, b, px, slim, t0, from }: { phase: number; x: number; y: number; b: number; px: number; slim: boolean; t0: number; from: number }) {
  const n = YOURS.jams, all = (row(YOURS.kind, NOW, KINDS[YOURS.kind]!.ask) as number[])[YOURS.machine]!, low = (all - n) * px, fit = phase >= 6, wide = 28, bh = 14, off = (wide - b) / 2, since = useRef(performance.now() - t0), landed = Math.max(0, Math.min(n, phase - 1)), clear = Math.max(...(row(YOURS.kind, NOW, KINDS[YOURS.kind]!.ask) as number[]).slice(YOURS.machine + 1, YOURS.machine + 6)) * px + 2;
  return (
    <div className="s4-land" data-fit={fit ? '' : undefined} data-slim={slim ? '' : undefined} aria-hidden="true" style={{ transform: `translate(${x - off}px, ${y}px)`, '--b': `${b}px`, '--w': `${wide}px`, '--fx': `${-(x - off)}px`, '--fy': `${from - y}px`, '--since': `${calmMotion() ? -5000 : -Math.round(since.current)}ms` } as CSSProperties}>
      <i className="s4-land-b" style={{ height: phase < 1 ? 0 : low }} />
      {Array.from({ length: n }, (_, i) => { const down = phase >= 2 + i; return <i key={i} className="s4-land-in" style={{ '--i': i + 1 } as CSSProperties}><i className="s4-land-y" style={{ transform: `translateY(${down ? -(low + (fit ? px : bh) * (i + 1)) : bh / 2 + 3}px)` }}><b style={{ transform: `translateX(${down ? 0 : -(wide + 6) * (i - landed + 1) - 4}px)`, height: fit ? px : bh }} /></i></i>; })}
      {phase >= 1 && !fit && <em style={{ bottom: clear }}>{all - n + landed}</em>}
    </div>
  );
}
