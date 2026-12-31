import { useEffect, useState } from 'react';
import type { Band } from '../../board/core/types';
import { plain } from '../../board/core/worlds';
import { Unfold, useStrip, useWorld, Who } from '../../phone/parts';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { OFFICE_TALL as G } from './geo.office';
import { ALT, GreyKey, Office } from './Office';
import './board.css';

/* THE GREY BUTTON ON THE PHONE. The golden line of the strip comes down at the right edge, turns into the button on the screen and
   ends there. The screen stands on a desk, in front of it an empty chair: the seat of whoever holds this phone. The button gives a
   hair under the thumb, and nothing comes. */
/** in the folded strip: the screen with its button, and the line that ends in it */
export const band: Band = { plate: '/board/plates/grey-office-tall.json', c: [166, 165], at: [258, 84], z: 0.68, only: ['foot', 'monitor', 'glass', 'key', 'desk'] };
/** where the golden line goes into the plate (units of the plate) */
const RAIL = G.to[0]!;
export default function GreyStrip() {
  const [see, , ever] = useVisible<HTMLDivElement>(0.12), w = useWorld(), [drawn, setDrawn] = useState(0), [presses, setPresses] = useState(0);
  useStrip({
    /* the rail of the strip and the rail of the plate can be a hair apart on a narrow phone: the line changes over above the drawing */
    line: (r) => { const a = r.box(see.current), x = RAIL * r.u; return a.h ? [[r.rail, 0], [r.rail, a.y - 60], [x, a.y - 14], [x, a.y + 1], [x, a.y + a.h], [r.rail, a.y + a.h + 40], [r.rail, r.h]] : [[r.rail, 0], [r.rail, r.h]]; },
    /* from the upper edge of the drawing on, the drawing continues it. It ends in the button and begins again with the next piece */
    gold: (r) => { const a = r.box(see.current); return [[0, a.h ? a.y + 1 : r.h]]; },
  });
  useEffect(() => { if (ever && calmMotion()) setDrawn(1); }, [ever]);
  useLoop(ever && drawn < 1, (_, dt) => setDrawn((v) => Math.min(1, v + dt / 1.9)));
  return (
    <div className="gw-ph">
      <div className="gw-ph-q"><Who line={w.field} /><h2 className="k-h p-h">{w.question}</h2><p className="p-p">{plain(w)}</p></div>
      <div ref={see} className="gw-ph-a"><Office geo={G} drawn={drawn} alt={ALT}><GreyKey presses={presses} onPress={() => setPresses((n) => n + 1)} /></Office></div>
      <div className="gw-ph-now" role="status"><h3 className="k-h p-h">{presses ? 'Still grey.' : 'Press the button.'}</h3>{presses > 0 && <p className="p-p">What would you do now?</p>}</div>
      <Unfold quiet={!presses} />
    </div>
  );
}
