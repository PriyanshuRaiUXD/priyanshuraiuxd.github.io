import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BOOKED, euro, initials, MIDNIGHT, short, weekday } from './data';
import { Clock, Eyes, Pair, Quiet, Ring, Sum, type PairState } from './parts';
import { atDesk, booked, ends, join, left, off, other, reason, shown, sleepy, strung, told, useApp, useMoment, useStore, view, wakes, type Device, type End, type View } from './state';
import { date, PAID, PILE, SCREENS, tied } from './tries';

/* The bank app. All screens lie on top of each other and only one can be seen,
   because the pair of buttons and the eyes belong to all of them: the button
   that was pressed becomes the bed of the payment, in the morning the bed becomes
   yes and no, and in try 4 the big button becomes the track of the golden ring. */
const PAIR: Record<View, PairState> = { pay: 'pay', bed: 'bed', asks: 'morning', sent: 'away', back: 'away', account: 'away', offline: 'offline', short: 'short', call: 'call', theirs: 'back', taken: 'away', strung: 'string', still: 'still', home: 'away' };
const Battery = () => <svg viewBox="0 0 25 13" aria-hidden="true"><rect x=".6" y=".6" width="20.800" height="11.800" rx="3.400" fill="none" stroke="currentColor" strokeWidth="1.200" /><rect x="2.400" y="2.400" width="14" height="8.200" rx="1.800" fill="currentColor" /><path d="M23 4.400v4.200" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" /></svg>;
/** one serif line, an amount, one sentence: all screens after the money has gone */
const Say = ({ top, ask, sum, under, children }: { top?: string; ask?: string; sum?: string; under?: string; children?: ReactNode }) => <div className="n-end">{children}{top && <p className="n-over">{top}</p>}{ask && <p className="n-ask k-h">{ask}</p>}{sum && <Sum>{sum}</Sum>}{under && <p>{under}</p>}</div>;

/** from the lower edge of the phone to the middle of its big button, where the golden line ends (the same steps as in app.css) */
export function lineUp(w: number, h: number) { const u = Math.min(1.1, w / 390), a = w / h; return a > 1.2 ? 56 + 42 * u : a > 0.6 ? Math.max(50, 70 * u) + 72 * u : Math.max(50, 74 * u) + 78 * u; }

export function Phone({ edge, ...device }: Device & { /** on a phone: the golden line comes along the edge of the screen into the big button, from the right, in tries 3 and 4 from the left, where the hand is */ edge?: boolean }) {
  useMoment(device); const s = useApp(); return strung(s) ? <Far /> : <Mine edge={edge} />;
}

function Mine({ edge }: { edge?: boolean }) {
  const a = useStore(), s = useApp(), q = s.stop ? s.shot : null, v = view(s), p = shown(s), who = short(p.to), sum = euro(p.eur), wait = sleepy(s), root = useRef<HTMLDivElement>(null), was = useRef(v), mine = !s.other, side = edge && s.version > 2 ? 'left' : 'right';
  /* the button somebody pressed is gone: whoever uses the keys goes on from here, not from the start of the page */
  useLayoutEffect(() => { if (was.current !== v && (s.lead || root.current!.contains(document.activeElement))) { root.current!.focus({ preventScroll: true }); if (s.lead) a.set({ lead: false }); } was.current = v; }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  /* a screen that fades out keeps what it said: the next customer has nothing to do with it */
  const said = useRef<Partial<Record<View, ReactNode>>>({}), screen = (name: View, body: ReactNode) => { if (v === name || !(name in said.current)) said.current[name] = body; return <section className="n-scr" data-scr={name} data-bare={PAIR[name] === 'away' ? '' : undefined} data-on={v === name ? '' : undefined} inert={v !== name}>{said.current[name]}</section>; };
  const ring = <Ring known={!!p.known || (s.how === 'sent' && mine) || !!q}>{initials(p.to)}</Ring>, forgot = q?.you === 'forgotten' ? SCREENS.forgotten : null, pile = s.version === 1 && q?.day === PAID, older = !s.older && (forgot || s.version !== 1 || v !== 'bed') && <button type="button" className="n-more" aria-label={v === 'bed' ? 'Older bookings' : 'The account'} onClick={() => a.set({ older: true })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6" /></svg></button>;
  return (
    <div className="nn n-phone" role="group" aria-label="The bank app">
      <div ref={root} className="n-in" tabIndex={-1} data-view={v} data-edge={edge && q ? side : undefined}>
        <header className="n-bar" data-n=""><Clock time={s.time} ms={s.ms} day={q ? (m) => date(PAID + Math.floor(m / MIDNIGHT)) : undefined} />{!q && <Battery />}</header>
        {screen('pay', <><h3 className="n-hide">New payment</h3>
          <div className="n-who" key={`${p.id} ${p.eur}`}><Ring known={!!p.known}>{initials(p.to)}</Ring><b>{p.to}</b><small>{p.before ?? (p.known ? `You have paid her ${p.known} times` : 'new for you')}</small><Sum>{sum}</Sum>{(!mine || (q && p.crook)) && <small className="n-what">{p.what}</small>}</div>
          {mine && !q && <dl className="n-rows"><div><dt>To</dt><dd>{p.iban}</dd></div><div>{p.today ? <><dt>To this name today</dt><dd>{euro(p.today[0])}, in {p.today[1]} parts</dd></> : <><dt>For</dt><dd>{p.what}</dd></>}</div></dl>}
          <div className="n-talk" data-on={wait ? '' : undefined} inert={!wait}><p>Sleep on it. The money stays with you. <Quiet aria-expanded={s.why} onClick={() => a.set({ why: !s.why })}>Why?</Quiet></p><p className="n-why" data-on={s.why ? '' : undefined} inert={!s.why}><span>{s.version === 1 ? 'You have never paid this name.' : reason(p, true)}</span></p></div></>)}
        {screen('bed', <>
          <div className="n-top">{mine ? <Sum>{forgot?.sum ?? euro(left(s))}</Sum> : ring}</div><h3>{forgot?.top ?? `Asleep until ${wakes(s)}`}</h3>
          {s.version === 1 && <div className="n-pile" data-on={pile ? '' : undefined} aria-hidden="true">{PILE.map((n) => <p key={n}><Eyes />{euro(n)}</p>)}</div>}
          <div className="n-card"><b>{p.to}</b><b>{sum}</b><div><Quiet onClick={a.back}>Take it back</Quiet><Quiet onClick={a.send}>Send anyway</Quiet></div></div>
          {mine && <>{older}<Older on={s.older} /></>}</>)}
        {screen('asks', <><p className="n-ask k-h">Still want to pay {who}?</p><Sum>{sum}</Sum></>)}
        {screen('sent', <Say ask="Sent" sum={sum} under={mine && s.how !== 'once' && s.shot.day > PAID && !p.known && wait ? `You know ${who} now.` : undefined}>{ring}</Say>)}
        {screen('back', <Say ask="Taken back. Nothing was sent." sum={mine ? euro(left(s)) : undefined} />)}
        {q && s.version > 2 && <>{screen('theirs', <Say {...pick('theirs')} />)}{screen('taken', <Say {...pick('taken')} />)}{screen('strung', <Say {...pick('strung')} />)}{screen('still', <Say {...pick('still')} />)}{screen('home', <Say {...pick('home')} />)}</>}
        {screen('account', <><div className="n-top"><Sum>{euro(left(s))}</Sum></div><Older on rows={booked(s)} /></>)}
        {screen('offline', <p className="n-ask k-h">No connection. Nothing was sent.</p>)}
        {screen('short', <p className="n-ask k-h">{euro(s.money)} are in the account. {sum} can’t go out today.</p>)}
        {screen('call', <p className="n-ask k-h">You are on a call. Is somebody telling you to pay?</p>)}
        {v === 'account' && q ? <Back label="Back to the payment" onClick={a.undo} /> : (v === 'sent' || v === 'back' || v === 'taken' || v === 'home') && (mine ? !atDesk(s) && older : <Back label={`Back to the payment to ${who}`} onClick={a.undo} />)}
        <Eyes open={v === 'asks'} />
        <Pair state={v === 'pay' && wait ? 'wait' : PAIR[v]} press={s.press} print={s.print} onPress={a.act} when={v === 'strung' ? SCREENS.strung.a[1] : undefined} pull={s.pull} side={side} onPull={a.tug} />{v === 'asks' && !s.print && <Quiet className="n-again" onClick={a.again}>Ask again tomorrow</Quiet>}
        <i className="n-tail" data-on={(q ? edge && (ends(s) || q.string === 'tight') : atDesk(s) && wait && (v === 'pay' || v === 'bed')) ? '' : undefined} data-side={side} aria-hidden="true" />
      </div>
      <p className="n-hide" role="status">{told(s)}</p>
    </div>
  );
}
const pick = (k: 'theirs' | 'taken' | 'strung' | 'still' | 'home') => { const { ask, sum, under } = SCREENS[k] as { ask: string; sum?: string; under?: string }; return { ask, sum, under }; };
const Back = ({ label, onClick }: { label: string; onClick: () => void }) => <button type="button" className="n-more" data-back="" aria-label={label} onClick={onClick}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 6l-6 6 6 6" /></svg></button>;

function Older({ on, rows = [] }: { on?: boolean; /** what the visitor has sent: days after 17 December, to, for, euros */ rows?: ReturnType<typeof booked> }) {
  const days = [...new Set(rows.map((r) => r[0]))].map((n) => [`${weekday(n)}, ${17 + n} December`, rows.filter((r) => r[0] === n).map(([, to, how, eur]) => [to, how, eur] as const)] as const);
  return <div className="n-older" data-on={on ? '' : undefined} inert={!on}>{[...days, ...BOOKED].map(([day, l]) => <div key={day}><h3>{day}</h3><ul>{l.map(([to, how, eur], i) => <li key={i}><b>{to}</b><b>{eur < 0 ? `+ ${euro(-eur)}` : euro(eur)}</b><small>{how}</small></li>)}</ul></div>)}</div>;
}

/* ── the other end ───────────────────────────────────────────────────────
   The same app in the hand of whoever is paid. Nothing sleeps there: the money
   is there, only its way out to a new name is tied. */
export interface Other { k: End; name: string; sum: string; /** the last day of the string */ day: string; time?: string; press?: 'a' | 'b' | null; onPress?: (b: 'a' | 'b') => void; /** one sees only the lower part of the phone */ low?: boolean; face?: ReactNode }
const THEIRS: Record<End, PairState> = { face: 'away', hold: 'hold', send: 'give', got: 'away', free: 'away', held: 'held', gave: 'away', sent: 'away' };
/** Silas, 19, short hair and a hood. The same head on the card and in the oval */
const Head = () => <svg viewBox="0 0 60 70" aria-hidden="true"><path d="M8 70c1-12 7-17 14-19v-7c-4-4-6-9-6-16 0-10 6-17 14-17s14 7 14 17c0 7-2 12-6 16v7c7 2 13 7 14 19M16 27c1-4 3-6 5-9 4 3 13 4 19 2 2 2 4 4 4 8M17 22c-2-12 7-17 14-16 8 0 14 6 12 17M22 46c5 5 11 5 16 0M14 52c4 7 27 7 32 0M27 57v9M33 57v9M29.500 29v7h2.500M26 40c2.500 1.600 5.500 1.600 8 0" /><path strokeWidth="2.600" d="M24 29v1.600M36 29v1.600" /><path strokeWidth=".7" d="M21 9l4 7M25 7l4 9M29 6l4 10M34 7l3 9M38 9l2 8M40 32h2M39 35h3M38 38h3M36 41h3M44 58l5 6M41 60l5 7M47 57l4 5M12 60l3 6M9 63l3 6" /></svg>;
export function Other({ k, name, sum, day, time, press, onPress, low, face = <Head /> }: Other) {
  const who = short(name), H = SCREENS.hold, words = k === 'got' ? { top: name, ask: SCREENS.got.ask, sum, under: tied(day) } : k === 'free' ? { top: name, ask: SCREENS.free.ask, sum } : k === 'gave' ? { ask: 'Given back.', sum } : k === 'sent' ? { ask: 'Sent', sum } : k === 'face' ? { ask: SCREENS.face.ask, sum: SCREENS.face.sum } : { top: `${who} pays`, ask: H.ask, sum, under: k === 'held' ? `Asleep until ${day}` : undefined };
  return (
    <div className="nn n-phone n-his" data-low={low ? '' : undefined} role="group" aria-label={`The phone of ${who}`}>
      <div className="n-in" data-view={k}>
        {!low && time && <header className="n-bar" data-n=""><time>{time}</time><Battery /></header>}
        <section className="n-scr" data-bare={THEIRS[k] === 'away' ? '' : undefined} data-on="" key={k === 'held' ? 'hold' : k}><Say {...words}>{k === 'held' && <Eyes />}</Say>{k === 'face' && <div className="n-face" aria-hidden="true">{face}{face}</div>}</section>
        <Pair state={THEIRS[k]} press={press} onPress={onPress} when={k === 'hold' ? `from ${day}` : undefined} />
      </div>
      <p className="n-hide" role="status">{join(words)}</p>
    </div>
  );
}
/** beside the desk of try 4: the payment that was picked there, seen by whoever got it */
function Far() { const a = useStore(), s = useApp(), p = s.pick; return <Other k={other(s)} name={p.to} sum={euro(p.eur)} day={off(s)} time="8:00" press={s.press} onPress={a.act} key={p.id} />; }
