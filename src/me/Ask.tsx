import { useState } from 'react';

/* The six questions of the first week, one at a time, each with the project
   it comes from. The visitor turns them over. */
export const ASK: [string, string][] = [
  ['Which screen do you have to explain every time?', 'In 2023 I worked in support for CRM software.'],
  ['Can I watch somebody use it before I touch it?', 'At ZEISS, doctors were interviewed about each of the six prototypes.'],
  ['What did people do before this existed?', 'Before I linked them, picture and chart had to be matched by eye.'],
  ['How would we notice that I’m wrong?', 'For the grey button I would count the days until the bill goes out, and the calls to IT.'],
  ['Who has never been asked?', 'In 44 of 90 public cases of a blocked button, somebody else had to act.'],
  ['What would you throw out if nobody was looking?', 'Five of my six layouts for ZEISS were dropped.'],
];
export function Ask({ as: H = 'h3', className = '' }: { as?: 'h2' | 'h3'; className?: string }) {
  const [i, set] = useState(0), n = ASK.length, turn = (d: number) => set((v) => (v + d + n) % n);
  return (
    <div className={`me-ask ${className}`} role="group" aria-label="What I would ask in my first week with you">
      <H className="me-ask-t">What I would ask in my first week with you</H>
      <div className="me-ask-q" aria-live="polite" aria-atomic="true"><div key={i}><p className="k-h">{ASK[i]![0]}</p><p className="me-soft">{ASK[i]![1]}</p></div></div>
      <div className="me-ask-b">
        <button type="button" aria-label="Question before" onClick={() => turn(-1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4.500 6.500 10 12 15.500" /></svg></button>
        <span className="me-dots" aria-hidden="true">{ASK.map((_, k) => <i key={k} data-on={k === i ? '' : undefined} />)}</span>
        <button type="button" aria-label="Next question" onClick={() => turn(1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4.500 13.500 10 8 15.500" /></svg></button>
        <span className="k-hide">{`Question ${i + 1} of ${n}`}</span>
      </div>
    </div>
  );
}
