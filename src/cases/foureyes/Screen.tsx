import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Btn, Seg } from '../../ui/kit';
import { Src } from './sources';
import { NEW, OLD } from './world';

/* The screen itself, as a working prototype. Everything a machine can check is
   one grey line. The room belongs to the one question a person can find out:
   is this new account really theirs? */
export type State = 'same' | 'new' | 'calling' | 'hold' | 'confirmed' | 'stopped' | 'released';
const STATES: [State, string, string][] = [['same', 'Same as always', 'Nothing to ask.'], ['new', 'New', 'Asks for a call.'], ['calling', 'Calling', 'Who said what?'], ['hold', 'Not reached', 'Waits, keeps its place.'], ['confirmed', 'Confirmed', 'Needs somebody else.'], ['stopped', 'Not theirs', 'Blocked, then who to tell.'], ['released', 'Released', 'Who asked whom.']];
const four = (s: string) => s.match(/.{1,4}/g)!;
/** an account number in groups of four; signs that differ from the other one are bold */
const Num = ({ of, than }: { of: string; than?: string }) => <span className="fe-num" aria-label={four(of).join(' ')}>{four(of).map((g, i) => <span key={i} aria-hidden="true">{[...g].map((c, j) => (than && than[i * 4 + j] !== c ? <b key={j}>{c}</b> : c))}</span>)}</span>;
type Who = 'caller' | 'other';

export function Screen() {
  const [state, setState] = useState<State>('new'), [name, setName] = useState(''), [who, setWho] = useState<Who>('caller'), [more, setMore] = useState(false), [held, setHeld] = useState(false), [ask, setAsk] = useState(false), box = useRef<HTMLDivElement>(null), moved = useRef(false);
  const go = (s: State, byHand = true) => { moved.current = byHand; setState(s); if (s === 'new' || s === 'calling' || s === 'confirmed') setWho('caller'); if (s === 'released') setWho('other'); setHeld(false); setAsk(false); };
  /** the screen writes down no witness that nobody has named */
  const yes = () => { if (name.trim()) { go('confirmed'); return; } setAsk(true); box.current?.querySelector('input')?.focus({ preventScroll: true }); };
  /** from the row of seven: the later states need a name, so an example is filled in and can be seen */
  const jump = (s: State) => { if ((s === 'confirmed' || s === 'released') && !name.trim()) setName('Ms Sample'); go(s, false); };
  /* after a press the reader stands at the new sentence, not nowhere */
  useEffect(() => { if (moved.current) box.current?.querySelector<HTMLElement>('[data-now]')?.focus({ preventScroll: true }); }, [state]);
  const spoke = name.trim(), now = (t: ReactNode) => <p className="fe-now" data-now="" tabIndex={-1}>{t}</p>;
  const both = <dl className="fe-two"><div><dt>On file since 2019</dt><dd><Num of={OLD} than={NEW} /></dd></div><div data-new=""><dt>On this bill</dt><dd><Num of={NEW} than={OLD} /></dd></div></dl>;
  const body: Record<State, ReactNode> = {
    same: <><dl className="fe-two"><div><dt>On file, and on this bill</dt><dd><Num of={OLD} /></dd></div></dl>{now('Paid 41 times to this account.')}<p className="fe-quiet">Nothing to find out here. It goes into the normal release with the other bills.</p></>,
    new: <>{both}{now('This account is new. Do not use a phone number from the bill or the mail.')}<div className="fe-act"><Btn onClick={() => go('calling')}>Call 030 23125 019</Btn><span className="fe-quiet">on file since 2019</span><button type="button" className="k-link fe-hold" onClick={() => { go('hold'); setHeld(true); }}>Put on hold</button></div></>,
    calling: <>{both}{now('Calling 030 23125 019. Who did you speak to?')}<div className="fe-act"><label className="fe-field"><span className="k-hide">Name of the person you spoke to</span><input value={name} placeholder="Name" autoComplete="off" maxLength={40} aria-invalid={ask || undefined} aria-describedby={ask ? 'fe-ask' : undefined} onChange={(e) => { setName(e.target.value); setAsk(false); }} onKeyDown={(e) => { if (e.key === 'Enter') yes(); }} /></label><Btn quiet onClick={yes}>Yes, it’s their account</Btn><Btn quiet onClick={() => go('stopped')}>No, it isn’t</Btn><button type="button" className="k-link fe-hold" onClick={() => go('hold')}>Nobody answers</button></div><p id="fe-ask" className="fe-ask" role="status">{ask && 'Write down who you spoke to first.'}</p></>,
    hold: <>{both}{now('On hold until tomorrow, 10:00. The supplier keeps its place in the list.')}<div className="fe-act"><Btn onClick={() => go('calling')}>Call again</Btn><span className="fe-quiet">{held ? 'You put it on hold.' : 'Nobody answered.'} The bill is not due before 26 December.</span></div></>,
    confirmed: <>{both}{now(<>Confirmed by {spoke} of Muster Papier by phone, 14:12, on the number on file since 2019.</>)}<div className="fe-act"><Btn disabled={who === 'caller'} onClick={() => go('released')} aria-describedby="fe-why">Release 17,564.40 EUR</Btn><span id="fe-why" className="fe-quiet">{who === 'caller' ? 'You made the call. Somebody else has to release it.' : 'You did not make the call, so you can release it.'}</span></div></>,
    stopped: <>{both}{now('Stopped. Payment and new account are blocked.')}<dl className="fe-record"><div><dt>Who to tell</dt><dd>The bank, the supplier and the police</dd></div><div><dt>Keep</dt><dd>The bill and the mail it came with</dd></div></dl></>,
    released: <>{both}{now('Released by a second person, 14:31.')}<dl className="fe-record"><div><dt>Called by</dt><dd>Ms Example, 14:12</dd></div><div><dt>Spoke to</dt><dd>{spoke}</dd></div><div><dt>Number</dt><dd>030 23125 019, on file since 2019</dd></div></dl></>,
  };
  return (
    <section id="screen" data-part="The screen" className="c-sec fe-screen">
      <h2 className="k-h c-h">The screen asks: is this account really theirs?</h2>
      <div className="c-lead"><p>The same bill, the same thief. What the machine can check is one grey line. The rest belongs to the question this page can’t answer. You already know where the problem is, so trying it doesn’t show that the screen works.</p></div>
      <div className="fe-desk">
        <div className="fe-app" role="group" aria-label="Prototype of the approval screen">
          <header><b>Muster Papier GmbH</b><span>Bill 2026-1187, to pay by 26 December</span><strong className="k-num">17,564.40 EUR</strong></header>
          <div className="fe-row fe-machine"><button type="button" aria-expanded={more} onClick={() => setMore(!more)}><i data-open={more ? '' : undefined} aria-hidden="true" />Order, amount, tax and double payment: checked by the machine</button>{more && <ul><li>Order 4711: 12 pallets ordered, 12 delivered.</li><li>Net, tax and sum are right.</li><li>No bill with this number was paid before.</li></ul>}</div>
          <div className="fe-row fe-account" data-state={state}><h3>Account</h3><div ref={box} key={state} className="fe-body">{body[state]}</div></div>
          <footer><Seg label="Who is looking at the screen" value={who} onChange={setWho} options={[['caller', 'Ms Example'], ['other', 'Her colleague']] as const} /><span className="fe-quiet">People, bill and accounts are made up.</span><button type="button" className="k-link" onClick={() => { setName(''); go('new'); }}>Start again</button></footer>
        </div>
        <aside className="fe-tokens" aria-label="What the screen is made of">
          <h3>Made of very little</h3>
          <ul className="fe-inks"><li><i style={{ background: '#12382b' }} />Ink</li><li><i style={{ background: '#56796a' }} />Second ink</li><li><i style={{ background: '#dde7d9' }} />Ground</li><li><i style={{ background: '#f4b81c' }} />Gold, only where a person has to ask</li></ul>
          <p className="fe-sizes"><span style={{ fontSize: 24 }}>24</span><span style={{ fontSize: 17 }}>17</span><span style={{ fontSize: 15 }}>15</span><small>type sizes</small></p>
        </aside>
      </div>
      <div className="fe-states">
        <h3>One line, seven states</h3>
        <ol>{STATES.map(([k, t, p]) => <li key={k}><button type="button" aria-pressed={state === k} onClick={() => jump(k)}><Small of={k} /><b>{t}</b><span>{p}</span></button></li>)}</ol>
      </div>
      <div className="fe-known">
        <div><h3>What already exists</h3><p>Since October 2025, banks in the euro area <Src of="law">compare name and account number</Src> before a transfer. Here the bank would probably have shown a warning. Nobody has tested that. Companies may switch the check off when they send many payments as one package: in January 2026, 80% of the normal (not instant) euro payment files that companies sent to <Src of="bank">Deutsche Bank</Src> through EBICS, a data link for companies, came without it. That counts files, not money.</p></div>
        <div><h3>Why a call</h3><p>In a <Src of="survey">US survey of 465 finance people</Src>, 63% called ringing the payee on a known number very effective against e-mail fraud. For a senior manager’s signature above a set amount it was 52%. That is opinion, not proof.</p></div>
      </div>
    </section>
  );
}

/** the account line, very small: numbers are lines, what a person has to do is gold */
function Small({ of }: { of: State }) {
  const old = <path d="M10 18h74" opacity=".5" />, neu = <path d="M10 30h74" strokeWidth="2.6" />, pill = (x: number, y: number, w: number, on = true) => <rect x={x} y={y} width={w} height="14" rx="7" fill={on ? 'currentColor' : 'none'} />;
  return (
    <svg viewBox="0 0 150 86" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <rect x=".7" y=".7" width="148.600" height="84.600" rx="5" opacity=".34" />
      {of === 'same' && <><path d="M10 40h92" /><path d="M10 50h44" opacity=".5" /></>}
      {of !== 'same' && <>{old}{neu}</>}
      {of === 'new' && <><path d="M10 36h122q6 0 6 6v13" stroke="var(--gold)" strokeWidth="2.4" />{pill(84, 58, 56)}<path d="M10 48h52" opacity=".5" /></>}
      {of === 'calling' && <><path d="M10 45h60" />{pill(10, 58, 40, false)}{pill(56, 58, 38, false)}{pill(100, 58, 38, false)}</>}
      {of === 'hold' && <><path d="M10 45h90" />{pill(10, 58, 34)}<circle cx="128" cy="24" r="10" /><path d="M128 18v6l4 3" /></>}
      {of === 'confirmed' && <><path d="M10 45h104" />{pill(10, 58, 60, false)}<path d="M78 65h44" opacity=".5" /></>}
      {of === 'stopped' && <><path d="M6 36 88 12" strokeWidth="2" /><path d="M10 48h52M18 58h70M18 66h60M18 74h64M10 58h1M10 66h1M10 74h1" /></>}
      {of === 'released' && <><path d="M10 46h110M10 55h92M10 64h100" opacity=".7" /><path d="m118 24 5 5 10-12" strokeWidth="2.4" /></>}
    </svg>
  );
}
