import { useState, type ReactNode } from 'react';
import { ANSWERS, KINDS, NOW, num, row, total, WEEKS, worst, YOURS } from './data';
import { PANEL, PanelView, type PanelState } from './panel';
import { Answer, Bars, Button, Estimate, KindRow, lay, LEFT, Note, PanelButton, PLUS, Ring, Small, StepRow, Tap, Then, Week, type Is } from './parts';
import { edit, go, now, set, WAY, type Fault, type Moment, type State } from './state';
import './parts-page.css';

/* Every part in every state, all of it the real thing. The page takes single
   sheets out of it for a loop, the Figma file is drawn after it. */
/* The frames beside the way, by the names they have in the plan and in Figma: which moment they start from, and what is different there */
const wrong = (f: Omit<Fault, 'at'>, at: Fault['at'] = 'table') => () => ({ fault: { at, ...f } }), FRAMES: Record<string, [Moment, () => Partial<State>]> = {
  'step4-p-lines': [WAY[0], () => ({ view: 'lines' })], 'step4-p-kept': [WAY[0], () => ({ letter: 'kept' })], 'step4-p-sent': [WAY[1], () => ({ side: 'panel' })],
  'step4-3b-rail': [WAY[1], () => ({ work: edit({ answer: 'mend' }, 0) })], 'step4-3c-leave': [WAY[1], () => ({ work: edit({ answer: 'leave' }, 0) })],
  'step4-d-machine': [WAY[1], () => ({ machine: YOURS.machine })], 'step4-d-filler': [WAY[1], () => ({ kind: 1, step: KINDS[1]!.ask })], 'step4-d-kept': [WAY[1], () => ({ letter: 'kept' })],
  'step4-x-empty': [WAY[1], () => ({ kind: 2, step: KINDS[2]!.ask, work: now().work.map((w, i) => (i > 1 ? w : { ...w, answer: 'slot', signed: NOW })) })],
  'step4-x-loading': [WAY[1], wrong({})], 'step4-x-week': [WAY[1], wrong({ text: `Week ${NOW} didn’t load. Your draft is safe.`, button: 'Try again' })],
  'step4-x-none': [WAY[1], wrong({ text: `No letters this week. Week ${NOW - 1} is the last one.`, button: `Show week ${NOW - 1}`, then: { week: NOW - 1 } })],
  'step4-x-unsent': [WAY[2], wrong({ text: 'Not sent. Nothing has changed at the machines.', button: 'Try again' }, 'sign')], 'step4-x-other': [WAY[2], wrong({ text: 'Answered two minutes ago by a colleague.', button: 'Read the answer' }, 'sign')],
};
export const FRAME_NAMES = [...WAY, ...Object.keys(FRAMES)];
/** shows one of them on both screens */
export function frame(name: string) { const x = FRAMES[name]; go(x ? x[0] : name, true); if (x) set(x[1]()); }

export const PANEL_NAMES: Record<PanelState, string> = { packing: 'Packing', stopped: 'Stopped', counted: 'Started again', letter: 'The letter', lines: 'Every line of it', sent: 'Sent', waiting: 'No answer yet', kept: 'Kept here', answer: 'The answer', how: 'How it works', offline: 'No connection', locked: 'Nobody signed in' };
const IS: [string, Is | undefined][] = [['Rest', undefined], ['Pointer over it', 'over'], ['Keyboard', 'focus'], ['Pressed', 'down']];
const One = ({ name, w, children }: { name: string; w?: number | string; children: ReactNode }) => <figure className="s4-x1" style={{ width: w }}><figcaption>{name}</figcaption>{children}</figure>;
const Sheet = ({ title, children, side }: { title: string; children: ReactNode; side?: boolean }) => <section className="s4-x" data-side={side ? '' : undefined} data-part-sheet={title}><h2>{title}</h2><div>{children}</div></section>;
const COLOURS: [string, string][] = [['ink', '#171A14'], ['paper', '#FCFDF9'], ['side', '#E7EDDC'], ['line', '#C3CDB4'], ['bars', '#4C5E42'], ['quiet', '#3F4739'], ['panel', '#1E261B'], ['on the panel', '#F3F6EC'], ['ring', '#BECAAE'], ['gold', '#F4B81C']];

export default function PartsPage() {
  const k = KINDS[0]!, A = ANSWERS[0]!, w = 330, l = lay(w, k.machines), v = row(0, NOW, 4), B = (p: Partial<Parameters<typeof Bars>[0]>) => <Bars big l={l} v={v} w={w} h={118} px={2.2} {...p} />, [est, setEst] = useState(12);
  return (
    <div className="s4 s4-xs">
      <Sheet title="Ring">{([['Rest', 'rest', 4, 6], ['Filled: this step has stopped', 'fill', 4, 6], ['Outline: sent, no answer', 'line', 4, 6], ['Five steps', 'fill', 2, 5], ['Eight steps', 'fill', 7, 8]] as const).map(([t, how, on, n]) => <One key={t} name={t} w={150}><Ring n={n} on={on} how={how}>{on}</Ring></One>)}</Sheet>
      <Sheet title="Panel, all states">{PANEL.map((s) => <One key={s} name={PANEL_NAMES[s]} w={484}><div><PanelView state={s} week={s === 'answer' || s === 'how' ? 3 : NOW} /></div></One>)}</Sheet>
      <Sheet title="Button on the panel"><div className="s4-p-in s4-xp">{[...IS.filter((q) => q[1] !== 'over'), ['Waiting', 'wait'], ['Off', 'off']].map(([t, is]) => <One key={t} name={t!} w={236}><PanelButton is={is as Is} waiting={is === 'wait'}>Send it</PanelButton><PanelButton empty is={is as Is} waiting={is === 'wait'}>Keep it here</PanelButton></One>)}</div></Sheet>
      <Sheet title="Button on the desk" side>{IS.map(([t, is]) => <One key={t} name={t} w={180}><Button is={is}>Sign and send</Button><Button empty is={is}>Take it back</Button><Tap d={LEFT} is={is} aria-label="Back" /></One>)}<One name="Waiting" w={180}><Button waiting>Sign and send</Button></One><One name="End of the range" w={180}><Tap d={PLUS} pale aria-label="More" /></One></Sheet>
      <Sheet title="Answer" side>{IS.map(([t, is]) => <One key={t} name={t} w={296}><Answer title={A.slot[0]} is={is} /></One>)}<One name="Chosen" w={296}><Answer title={A.slot[0]} on><p>{A.slot[1]}</p><Estimate label="Each stop:" unit={`${est} s`} step={(d) => { setEst(est + d); return null; }} names={['Less', 'More']} /></Answer></One><One name="Signed" w={296}><Answer title={A.slot[0]} on signed><p>{A.slot[1]}</p></Answer></One><One name="Locked" w={296}><Answer title={A.mend[0]} signed={false} /></One></Sheet>
      <Sheet title="Bars: one bar is one machine"><One name="Rest" w={w}>{B({})}</One><One name="Chosen" w={w}>{B({ pick: 12, dim: (i) => i !== 12 })}</One><One name="One customer" w={w}>{B({ dim: (i) => k.machines[i]![0] !== 'C' })}</One><One name="The visitor’s own" w={w}>{B({ tip: [10, 3] })}</One><One name="With the new rail" w={w}>{B({ share: 0.1 })}</One><One name="A letter was kept" w={w}>{B({ v: v.map((n, i) => (i === 10 ? null : n)) })}</One></Sheet>
      <Sheet title="Row of a step">{IS.map(([t, is]) => <One key={t} name={t} w={520}><StepRow i={2} name="Open it" is={is} stops="29" each="35 s" all="17 min" bars={<Bars l={lay(200, k.machines)} v={row(0, NOW, 2)} w={200} h={18} px={2.2} />} /></One>)}<One name="A figure, and what it would be" w={150}><em><Then was="10 h 19 min" now="3 h 1 min" /></em></One></Sheet>
      <Sheet title="Kind of machine" side>{IS.map(([t, is]) => <One key={t} name={t} w={176}><KindRow name="Bottle filler" stops="212" fault="" state="" is={is} /></One>)}<One name="Chosen" w={176}><KindRow name="Carton packer" stops="906" fault="" state="" cur /></One></Sheet>
      <Sheet title="Week">{IS.map(([t, is]) => <One key={t} name={t} w={110}><Week week={44} n={6} on={4} stops="912" is={is} /></One>)}<One name="Chosen" w={110}><Week week={51} n={6} on={4} stops="906" cur /></One><One name="Another step was worse" w={150}><Week week={42} n={8} on={worst(1, WEEKS[2]!)} stops={num(total(1, 42, 7))} /></One></Sheet>
      <Sheet title="What the machine will say" side><One name="Nothing chosen" w={296}><Small n={6} on={4} how="none" say="Sent. No answer yet." /></One><One name="Draft" w={296}><Small n={6} on={4} how="draft" week={3} say={A.slot[2]} /></One><One name="Signed" w={296}><Small n={6} on={4} how="signed" week={51} say="Step 4 stays as it is." more={A.leave[2]} /></One></Sheet>
      <Sheet title="Note to the safety officer"><One name="New" w={350}><Note machine="C2" /></One><One name="Read" w={350}><Note machine="C2" read /></One></Sheet>
      <Sheet title="Colours">{COLOURS.map(([n, c]) => <One key={n} name={n} w={110}><i className="s4-xc" style={{ background: c }} />{c}</One>)}</Sheet>
    </div>
  );
}
