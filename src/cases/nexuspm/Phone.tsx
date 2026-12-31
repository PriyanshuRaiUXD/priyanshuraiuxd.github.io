import { useState } from 'react';
import { Unfold, useStrip, Who } from '../../phone/parts';
import type { Pt, Room } from '../../phone/strip';
import { forget, keep, useVisible } from '../../ui/kit';
import { DECK, HOLE, STRIP } from './out.js';
import { ORDER, STORY } from './story';
import './out.css';

/* THE BRIDGE ON THE PHONE. The golden line comes down the strip, comes in again from the left as the walkway of the
   bridge, and ends at the hole: there it falls into the river and goes on below. Press a day, and the crane reaches
   in with an empty hook. Where the piece is one sees inside. */
const HIGH = 370, ASK = STORY[0]!, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], WEEKS = ['this week', 'in two weeks', 'in three weeks'];
export default function BridgeStrip() {
  const [art, , seen] = useVisible<HTMLDivElement>(0.3), [day, setDay] = useState(0);
  useStrip({
    line: (r: Room): Pt[] => { const a = r.box(art.current), x = r.rail; if (!a.h) return [[x, 0], [x, r.h]]; const u = r.u, y = a.y + 4 * u, d = a.y + (DECK - 1.5) * u, h = HOLE[0] * u + 3, f = a.y + (DECK + 124) * u; return [[x, 0], [x, y - 40], [x, y - 14], [x - 3, y], [x - 34, y], [0, y], [-10, y], [-14, y + 4], [-14, y + 40], [-14, d - 40], [-14, d - 4], [-10, d], [0, d], [h - 40, d], [h - 9, d], [h, d + 8], [h, d + 40], [h, f - 40], [h, f - 10], [h + 9, f], [h + 40, f], [x - 60, f], [x - 22, f], [x, f + 3], [x, f + 40], [x, r.h]]; },
  });
  const order = (d: number) => { setDay(d); keep(ORDER, d); };
  return (
    <div className="nxo nxo-ph">
      <div className="nxo-ph-q"><Who line={ASK.own} /><h2 className="k-h p-h">{ASK.h}</h2><p className="p-p" aria-live="polite">{day ? STORY[1]!.h : ASK.t}</p></div>
      <div ref={art} className="nxo-ph-a" data-on={seen ? '' : undefined} data-here={day ? '' : undefined} style={{ height: `calc(${HIGH} * var(--u))` }} role="img" aria-label={day ? 'Both ends of a bridge with a hole between them. A crane reaches in over the hole, and nothing hangs on its hook.' : 'Both ends of a bridge, drawn as an engraving. The piece between them is missing.'}><svg viewBox={`0 0 390 ${HIGH}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: STRIP }} /></div>
      <div className="nxo-ph-d" role="group" aria-label={ASK.s![0]}>
        <b>{ASK.s![0]}: {ASK.s![1]}</b>
        {Array.from({ length: 15 }, (_, k) => <button key={k} type="button" className="nxo-day" data-on={day === k + 1 ? '' : undefined} aria-label={`${ASK.s![0]} for ${DAYS[k % 5]}, ${WEEKS[Math.floor(k / 5)]}`} aria-pressed={day === k + 1} onClick={() => (day === k + 1 ? (setDay(0), forget(ORDER)) : order(k + 1))}>{'MTWTF'[k % 5]}</button>)}
      </div>
      <Unfold quiet={!day}>{day ? 'Where is the piece?' : undefined}</Unfold>
    </div>
  );
}
