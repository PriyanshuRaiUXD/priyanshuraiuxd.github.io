import { useEffect, useState } from 'react';
import { at, Into, Lockup, useBoard, useNear } from '../../board/core/parts';
import { plain, worldOf } from '../../board/core/worlds';
import { useLoop } from '../../ui/kit';
import { OFFICE_WIDE as G } from './geo.office';
import { ALT, GreyKey, Office } from './Office';
import './board.css';

/* THE GREY BUTTON ON THE BOARD. An office on the golden line: a screen, an empty chair, a bill of 1,840 euros. The line runs along
   the floor, up behind the chair and into the button, and there it ends. Whoever presses the button sits in that chair: it gives a
   hair, and nothing comes. The answer is not here. It begins in the project. */
const W = 1440, FLOOR = G.to[1]!;                              /* FLOOR = where the golden line comes in, in units of the plate */
export default function GreyBoard() {
  const e = useBoard(), near = useNear(), w = worldOf('grey-button')!, [presses, setPresses] = useState(0), [drawn, setDrawn] = useState(e.reduced ? 1 : 0), top = 405 + (w.line ?? 0) - FLOOR;
  useEffect(() => { if (near && e.reduced) setDrawn(1); }, [near, e]);
  useLoop(near && drawn < 1, (_, dt) => setDrawn((v) => Math.min(1, v + dt / 1.9)));
  return (
    <>
      {/* the line of the board ends here: on this screen the drawing continues it, because it turns off into the button */}
      <i className="gw-under" aria-hidden="true" {...at(0, top + FLOOR - 9, W, 18)} />
      <Lockup w={w} line={w.field} {...at(88, 88)} />
      <div className="gw-top" {...at(320, 88, 800)}><h2 className="k-h b-q">{w.question}</h2><p className="b-p">{plain(w)}</p></div>
      <div {...at(0, top, W, G.h)}>
        <Office geo={G} drawn={drawn} portal="grey-button" line={3} alt={ALT}><GreyKey presses={presses} onPress={() => setPresses((n) => n + 1)} /></Office>
      </div>
      {/* the words stand on the line, right before the button */}
      <p className="gw-hint" data-on={drawn >= 1 || presses > 0 ? '' : undefined} {...at(G.screen[0]! + G.screen[2]!, top + G.key[1]! + G.key[3]! / 2 - 78, 318, 68)} role="status">{presses ? 'Still grey. What would you do now?' : 'Press it.'}</p>
      <Into slug="grey-button" {...at(88, 700)} />
    </>
  );
}
