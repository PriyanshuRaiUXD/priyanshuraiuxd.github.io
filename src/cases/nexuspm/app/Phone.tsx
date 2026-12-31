import { useEffect, useRef, useState } from 'react';
import { NexusPm } from '../../../brand/logos';
import { blocks, date, days_, done, endOn, PROJECTS, say, team, weekday, type Rule } from './data';
import { askOf, away, card, change, dateOf, longer, notBefore, order, phone, reply, useAt, useTry, type Press as Do, type State, type Store } from './state';
import { say4, type Version } from './tries';
import { DayBtn, ICON, Icon, nb, Order, Press, Weeks } from './parts';
import './app.css';

/* THE PHONE of the person who is asked. One question at a time, and always what an
   answer would do before it is sent. On Friday the same phone asks everybody for
   their own order. It fills the place it stands in, 300 or 390 px wide. */
const range = (r?: Rule): [number, number] | undefined => (Array.isArray(r?.away) ? r.away : undefined);

export interface PhoneProps { /** as for the large screen. Only the finished tool brings up a phone */ version?: Version; at?: string; onAt?: (name: string) => void; store?: Store; /** whose phone, for a loop that shows one */ who?: string}
export function Phone({ version, at, onAt, store: given, who: fixed }: PhoneProps) {
  const [way, store, live] = useTry(version, given), last = useRef<State>(live), title = useRef<HTMLHeadingElement>(null), [text, setText] = useState(''), [open, setOpen] = useState<string | null>(null), [days2, setDays] = useState<number[]>([]);
  if (live.who || fixed) last.current = live; const S = last.current, who = S.who ?? fixed, up = !!live.who || !!fixed;
  useAt(way, at, onAt);
  /* a hand has opened it: the reading starts at the headline. Scrolling never moves the focus */
  const kind = S.card; useEffect(() => { setText(''); setDays([]); setOpen(null); if (live.who && (kind !== 'ask' || askOf(live, live.who)?.hand)) { /* it may still be on its way up, and then it can't be focused yet */ let t = 0; const f = (k: number) => { title.current?.focus({ preventScroll: true }); if (k && document.activeElement !== title.current) t = window.setTimeout(f, 30, k - 1); }; f(12); return () => clearTimeout(t); } }, [live.who, kind]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!who) return <div className="np np-phone" />;
  const a = askOf(S, who), p = a?.p ?? '', desk = S.desks[who]!, r = S.rules[who], press = (f: Do) => store.press(f), look = (c: State['card'], d: number | null = null) => () => store.look(card(c, d));
  const h = (t: string) => <h3 ref={title} tabIndex={-1} className="np-ask">{t}</h3>, end = done(S.desks, S.rules);
  const trial = (k: number) => ({ ...S.rules, [who]: { ...r, before: { ...r?.before, [p]: k } } }), on = (q: string, e = end) => dateOf(S, q, e[q]!), /** what a first day would do, before anything is sent */ would = (k: number) => { const e = done(S.desks, trial(k)); return (on(p, e) > on(p) ? say4.moves : say4.still)(p, on(p, e)); }, line = p ? on(p) : 0;
  let body;
  if (a && kind === 'ask') { const i = desk.findIndex((x) => x[0] === p), behind = desk.slice(i + 1).filter(([q]) => a.old[who]!.findIndex((x) => x[0] === q) < a.old[who]!.findIndex((x) => x[0] === p)).map((x) => x[0]);
    body = <>{h(i || !behind[0] ? `Can ${p} come before ${behind[0] ?? 'the rest'}?` : say.question(p))}<p>{nb(say4.wish(p, team(S.desks, p).length, on(p)))}</p>
      <Weeks pick={p} line={line} list={[['Now', blocks(a.old[who]!, r)], ['Then', blocks(desk, r)]]} say={`Now ${p} is done on ${date(endOn(a.old[who]!, p, r))}, then on ${date(endOn(desk, p, r))}.`} />
      <p>{behind.map((q) => (end[q]! <= S.day[q]! ? say4.same(q) : say4.moves(q, on(q)))).join(' ')}</p>
      <div className="np-answers"><Press onClick={() => press(reply(who, 'yes'))}>Yes</Press><Press kind="line" onClick={look('days')}>Not before ...</Press><Press kind="line" onClick={look('why')}>No, because ...</Press></div><p className="np-small">No answer by noon means your order stays.</p></>;
  } else if (a && kind === 'days') { const k = S.draft; body = <>{h(`When can ${p} start?`)}
      <Weeks pick={p} line={line} list={[['', blocks(desk, k ? trial(k)[who] : r), k ?? undefined]]} say={k ? would(k) : ''} />
      <div className="np-daysix" role="group" aria-label="First possible day">{[2, 3, 4, 5, 6, 7].map((d) => <DayBtn key={d} day={S.from + d} on={k === S.from + d} onClick={look('days', S.from + d)} />)}</div>
      <p className="np-would" aria-live="polite">{k ? nb(would(k)) : 'Pick the first day that works.'}</p>
      <div className="np-answers"><Press disabled={!k} onClick={() => press(reply(who, 'yes', { before: k! }))}>{k ? `Answer: from ${weekday(k)}` : 'Answer'}</Press><Press kind="text" onClick={look('ask')}>Another answer</Press></div></>;
  } else if (a && kind === 'why') { const other = desk.find((x) => x[0] !== p)?.[0], list = [['drawings', 'I’m waiting for drawings'], ...(other ? [['wait', `${other} can’t wait`]] : []), ['person', 'I’m not the right person']] as [string, string][], picked = list.some((x) => x[0] === text);
    body = <>{h('What stands in the way?')}<div className="np-answers" role="group" aria-label="Reasons">{list.map(([k, t]) => <Press key={k} kind="line" aria-pressed={text === k} onClick={() => setText(k)}>{t}</Press>)}<label className="np-field">Something else<input value={picked ? '' : text} maxLength={60} onChange={(e) => setText(e.target.value)} /></label></div>
      <div className="np-answers"><Press disabled={!text.trim()} onClick={() => press(reply(who, 'no', { why: text.trim() }))}>Answer: no</Press><Press kind="text" onClick={look('ask')}>Another answer</Press></div></>;
  } else if (kind === 'thanks') { const b = Object.values(S.res).find((x) => x.who.includes(who)), q = b?.p ?? '', yes = b?.said[who] === 'yes', k = r?.before?.[q], i = desk.findIndex((x) => x[0] === q), then = desk[i + 1]?.[0], lead = PROJECTS[q]?.[1];
    body = b && <>{h(yes ? `${q} comes ${i ? `before ${then ?? 'the rest'}` : 'first'}${k ? ` from ${weekday(k)}` : ''}.` : 'Your order stays.')}{yes && then && <p>If somebody asks why {then} comes later: {lead} asked for it.</p>}<Weeks pick={q} list={[['', blocks(desk, r), k]]} say="Your three weeks" /><div className="np-answers"><Press kind="line" onClick={() => press(change(who))}>Change my answer</Press><Press kind="text" onClick={look('week')}>My order for Monday</Press></div></>;
  } else if (kind === 'away') { const [f, t = f] = days2, ok = f !== undefined; body = <>{h('Which days are you away?')}<p>Press the first day and the last one.</p>
      <div className="np-daysix" data-ten="" role="group" aria-label="Days away">{Array.from({ length: 10 }, (_, j) => S.from + j + 1).map((d) => <DayBtn key={d} day={d} on={ok && d >= f && d <= t!} onClick={() => setDays((l) => (l.length === 1 && d >= l[0]! ? [l[0]!, d] : [d]))} />)}</div>
      <div className="np-answers"><Press disabled={!ok} onClick={() => { press(away(who, [f!, t!])); store.look(card('week')); }}>{ok ? (f === t ? `Away on ${weekday(f)}` : `Away ${weekday(f)} to ${weekday(t!)}`) : 'Away'}</Press><Press kind="text" onClick={look('week')}>Back to my order</Press></div></>;
  } else { const gone = range(r); body = <>{h('What comes first on Monday?')}<p className="np-small">{`${who}’s own order`}</p>
      <Order desk={desk} open={open} onOpen={(q) => setOpen((o) => (o === q ? null : q))} onOrder={(l) => press(order(who, l))}>{(q) => { const n = desk.find((x) => x[0] === q)![1], b = r?.before?.[q]; return <div className="np-more"><p>Takes longer<span><button className="np-arrow" aria-label={`${q}, one day less`} disabled={n < 2} onClick={() => press(longer(who, q, -1))}><Icon d={ICON.less} /></button><output>{days_(n) === 'a week' ? '5 days' : `${n} day${n > 1 ? 's' : ''}`}</output><button className="np-arrow" aria-label={`${q}, one day more`} onClick={() => press(longer(who, q, 1))}><Icon d={ICON.more} /></button></span></p>
        <p>Not before ...</p><div className="np-daysix">{[2, 3, 4, 5, 6, 7].map((d) => <DayBtn key={d} day={S.from + d} on={b === S.from + d} onClick={() => press(notBefore(who, q, b === S.from + d ? 0 : S.from + d))} />)}</div></div>; }}</Order>
      <div className="np-answers">{!fixed && <Press onClick={() => store.look(phone(null))}>Keep this order</Press>}{gone ? <Press kind="text" onClick={() => press(away(who))}>{`I’m back, not away ${weekday(gone[0])} to ${weekday(gone[1])}`}</Press> : <Press kind="text" onClick={look('away')}>I’m away</Press>}</div></>; }
  return (
    <div className="np np-phone" inert={!up} role="group" aria-label={`${who}’s phone`}>
      <div className="np-phead"><i aria-hidden="true"><NexusPm /></i>{!fixed && <button className="np-arrow" aria-label={`Put ${who}’s phone away`} onClick={() => store.look(phone(null))}><Icon d={ICON.down} /></button>}</div>
      <div className="np-card" key={`${who}${kind}`} data-kind={kind}>{body}</div>
    </div>
  );
}
