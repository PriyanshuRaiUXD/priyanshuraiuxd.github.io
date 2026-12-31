import { keep, useKept } from '../ui/kit';
import { ASK } from './Ask';

/* The six questions of the first week as what a German office would make of
   them: a form with boxes to tick. What is ticked goes into the email. */
export const useTicks = () => useKept<number[]>('ticks') ?? [];
export function Week() {
  const ticks = useTicks(), turn = (i: number) => keep('ticks', ticks.includes(i) ? ticks.filter((k) => k !== i) : [...ticks, i].sort());
  return (
    <fieldset className="me-week">
      <legend><h2 className="k-h c-h">What I would ask in my first week with you</h2></legend>
      <p className="me-soft"><b lang="de">Zutreffendes bitte ankreuzen.</b> Tick what is still open at your company, and it goes into your email below.</p>
      <ol>{ASK.map(([q, a], i) => (
        <li key={q}><label><input type="checkbox" checked={ticks.includes(i)} onChange={() => turn(i)} aria-describedby={`me-w${i}`} /><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M3 3H31V31H3Z" /><path pathLength={1} d="M6 7C13 13 21 21 29 28" /><path pathLength={1} d="M28 5C21 13 13 21 5 29" /></svg><span className="k-h">{q}</span></label><p id={`me-w${i}`} className="me-soft">{a}</p></li>))}</ol>
    </fieldset>
  );
}
/** the ticked questions as the last lines of the email */
export const tickedText = (t: number[]) => (t.length ? `\n\nStill open at our company:\n${t.map((i) => `- ${ASK[i]![0]}`).join('\n')}` : '');
