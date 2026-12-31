import { useEffect, useRef, type ReactNode } from 'react';
import { calmMotion } from '../../../ui/kit';
import { after, due, FIRST, KINDS, LAST, NOW, row, WEEKS, YOURS, type Ans } from './data';
import { Chev, PanelButton, Ring } from './parts';
import { byKey, keep, now, says, send, set, show, usePhase, useWay, type Work } from './state';

/* THE PANEL at the machine, worked with gloves and read from one and a half
   metres: one thing at a time. Everything on it is a share of its own width
   (1280 x 800 on the machine); below 480 px it is a sheet for a thumb, and in a
   box lower than 120 px one strip. */
export const PANEL = ['packing', 'stopped', 'counted', 'letter', 'lines', 'sent', 'waiting', 'kept', 'answer', 'how', 'offline', 'locked'] as const;
export type PanelState = (typeof PANEL)[number];
/** where the golden line runs through it, as a share of its height: the middle of step 4 on the ring */
export const PANEL_LINE = 531 / 800;

/* three drawings that need no language: the rod in its clip, the rod in the slot, the door shut with its switch closed */
const HOW: [ReactNode, string][] = [
  [<><path d="M40 12h160v136H40z" className="q" /><path d="M76 92v26h26V92M138 92v26h26V92" /><path className="g" d="M54 42h126a7 7 0 0 1 0 14H54z" /><path d="M89 68v12M151 68v12" /></>, 'Take the rod.'],
  [<><path d="M96 10v52M96 90v56M112 10v52M112 90v56M96 62h16M96 90h16" /><path className="g" d="M14 69h134v14H14z" /><path d="M154 52l44-10 14 52-46 12zM154 52l22 22 22-32M176 74l-10 32" /><path className="q" d="M130 134h96" /></>, 'Push it through the slot.'],
  [<><path d="M60 12h104v134H60zM74 26h76v106H74z" /><path d="M164 58h26v44h-26" className="q" /><path className="g" d="M150 66h26v10h-26zM150 84h26v10h-26z" /><path d="M176 58h22v44h-22z" /></>, 'The door stays shut.'],
];

export interface PanelViewProps {
  state: PanelState; kind?: number; machine?: number; work?: Work; week?: number; waits?: number; box?: number; slot?: boolean; /** what it would say, on the phone */ draft?: [string, string?] | null; sealed?: boolean; /** three blocks leave the ring */ leaving?: boolean;
  on?: (what: 'send' | 'keep' | 'lines' | 'back' | 'how' | 'try' | 'sign', key: boolean) => void; children?: ReactNode;
}
export function PanelView({ state: st, kind = 0, machine = YOURS.machine, work, week = NOW, waits = 2, box = 1204, slot, draft, sealed, leaving, on, children }: PanelViewProps) {
  const k = KINDS[kind]!, n = k.steps.length, s = k.ask, own = row(kind, NOW, s)[machine]!, sec = k.secEach[machine]!, w: Work = work ?? { answer: 'slot', slot: 12, mend: 10, reason: '', signed: NOW }, said = says(kind, w) ?? ['Sent. No answer yet.'], b = (what: Parameters<NonNullable<typeof on>>[0], t: string, second?: boolean) => <PanelButton key={t} empty={second} onClick={(e) => on?.(what, byKey(e))}>{t}</PanelButton>;
  type Say = [head: string, lines: string[], buttons: ReactNode[], left?: ReactNode, right?: string];
  const T: Record<PanelState, () => Say> = {
    packing: () => ['Packing', [`Box ${box.toLocaleString('en')}`], []],
    stopped: () => [`Step ${s} has stopped.`, slot ? ['Take the rod. The door stays shut.'] : ['Open the door. Take the box out.', 'Then press Start.'], []],
    counted: () => ['Counted. Nobody has to report it.', [], []],
    letter: () => [`Step ${s} stopped ${own} times.`, [`${sec} seconds each.`, 'Only this goes to the maker.', 'No names, no shifts, no times of day.'], [b('send', 'Send it'), b('keep', 'Keep it here', true)], <button type="button" className="s4-p-weeks" aria-label={`Weeks ${FIRST} to ${NOW}: read every line of the letter`} onClick={() => on?.('lines', false)}>Weeks {FIRST} to {NOW}<Chev /></button>, 'Shift lead'],
    lines: () => ['', [], [b('back', 'Back')], `Weeks ${FIRST} to ${NOW}`, 'Shift lead'],
    sent: () => ['Sent. No answer yet.', [], [b('lines', 'Read it again', true)], week === NOW ? undefined : `Week ${week}`],
    waiting: () => [`Sent ${waits} weeks ago. No answer yet.`, [], [b('lines', 'Read it again', true)]],
    kept: () => ['It stays here.', ['You can still send it until Sunday.'], [b('send', 'Send it after all')], `Week ${NOW}`, 'Shift lead'],
    answer: () => [said[0]!, said[1] ? [said[1]] : [], w.answer === 'slot' ? [b('how', 'Show me how')] : [], `Week ${week}`, 'From the maker'],
    how: () => ['', [], [b('back', 'Got it')], `Week ${week}`, 'From the maker'],
    offline: () => ['No connection.', ['It goes on counting. The letter leaves when the line is back.'], [b('try', 'Try now', true)]],
    locked: () => ['The shift lead can send this.', [], [b('sign', 'Sign in')], `Weeks ${FIRST} to ${NOW}`],
  };
  const [head, lines, buttons, left, right] = T[st]!(), gold = st === 'stopped' || st === 'letter' || st === 'answer', open = st === 'sent' || st === 'counted' || st === 'waiting';
  return (
    <div className="s4 s4-p"><div className="s4-p-in" data-state={st}>
      <header><span>{left}</span><span>{right}</span></header>
      {st === 'lines' ? <Lines kind={kind} machine={machine} /> : st === 'how' ? <ol className="s4-p-how">{HOW.map(([d, t]) => <li key={t}><svg viewBox="0 0 240 160" aria-hidden="true">{d}</svg><p>{t}</p></li>)}</ol>
        : <><div className="s4-p-ring"><Ring n={n} on={s} how={st === 'packing' ? 'run' : gold ? 'fill' : open ? 'line' : 'rest'}>{st === 'packing' ? undefined : s}</Ring></div><div className="s4-p-say"><h3 tabIndex={-1}>{head}</h3>{lines.map((l) => <p key={l}>{l}</p>)}</div></>}
      <footer>{buttons}</footer>
      {(gold || open) && st !== 'counted' && <i className="s4-p-way" data-in={st === 'answer' ? undefined : ''} data-out={st === 'letter' || st === 'stopped' ? undefined : ''} aria-hidden="true" />}
      {leaving && <i className="s4-p-blocks" aria-hidden="true"><b /><b /><b /></i>}
      <div className="s4-p-strip" data-draft={draft && !sealed ? '' : undefined}><Ring n={n} on={s} how={draft || gold ? 'fill' : open ? 'line' : 'rest'} /><b>{draft ? draft[0] : head}</b></div>
      {children}
    </div></div>
  );
}
/** everything the letter says: twelve weeks, every step, and how long one stop takes */
function Lines({ kind, machine }: { kind: number; machine: number }) {
  const k = KINDS[kind]!;
  return (
    <div className="s4-p-lines"><table><caption className="k-hide">Stops of this machine, step by step and week by week</caption>
      <thead><tr><th scope="col">Step</th>{WEEKS.map((w) => <th key={w} scope="col"><span className="k-hide">Week </span>{w}</th>)}<th scope="col">Each</th></tr></thead>
      <tbody>{k.steps.map((t, i) => <tr key={t} data-on={i + 1 === k.ask ? '' : undefined}><th scope="row">{i + 1}<span> {t}</span></th>{WEEKS.map((w) => { const v = row(kind, w, i + 1)[machine]!; return <td key={w} data-no={v ? undefined : ''}>{v}</td>; })}<td>{i + 1 === k.ask ? k.secEach[machine] : k.sec[i]} s</td></tr>)}</tbody></table>
      <p>This is everything the letter says.</p></div>
  );
}

/** the weeks until an answer is there: 51, 52, 53, 1, 2, 3 */
const until = (a: Ans, kind: number) => { const to = due(a, kind), l = [NOW]; while (l.at(-1) !== to && l.length < LAST) l.push(after(l.at(-1)!, 1)); return l; };

/** the real one: it belongs to the machine of the visitor */
export function Panel({ at, onAt }: { at?: string; onAt?: (name: string) => void }) {
  const s = useWay(at, onAt), w = s.work[0]!, box = useRef<HTMLDivElement>(null), signed = !!w.signed && !!s.told, way = signed ? until(w.answer!, 0) : [NOW], cuts = way.slice(1).map((_, i) => Math.round(((i + 1) * 900) / (way.length - 1)));
  const p = usePhase(signed && way.length > 1 ? s.told : 0, cuts), still = calmMotion(), i = still ? way.length - 1 : p, there = signed && i >= way.length - 1, flying = usePhase(s.left, [900]) === 0 && !still;
  const st: PanelState = there ? (s.view === 'now' ? 'answer' : s.view) : s.view === 'lines' ? 'lines' : s.letter === 'open' ? 'letter' : s.letter === 'kept' && !signed ? 'kept' : 'sent';
  /* the keyboard follows the story: the message is the next thing */
  useEffect(() => { if (s.focus !== 'panel' || !there) return; box.current?.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true }); set({ focus: null }); }, [s.focus, there]);
  const [head, more] = says(0, w) ?? [];
  return (
    <div ref={box} className="s4-fill">
      <PanelView state={st} work={w} week={way[Math.min(i, way.length - 1)]} leaving={flying} sealed={!!w.signed} draft={w.answer && !signed && s.letter !== 'open' ? says(0, w) : null}
        on={(what, key) => { if (what === 'send') send(key); else if (what === 'keep') keep(key); else if (what === 'lines') show('lines', 'Every line of the letter.'); else if (what === 'how') show('how', 'Take the rod. Push it through the slot. The door stays shut.'); else if (what === 'back') show('now'); }}>
        <p className="k-hide" role="status">{there && now().view === 'now' ? `From the maker: ${head} ${more ?? ''}` : ''}</p>
      </PanelView>
    </div>
  );
}
