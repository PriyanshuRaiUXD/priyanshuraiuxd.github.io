import { useEffect, useState } from 'react';
import { calmMotion, useLoop } from '../../ui/kit';
import { OFFICE_MINI } from './geo.office';
import { Office } from './Office';

/** the small drawing on the first screen and on the map, 240 x 240: the screen of the office with its grey button. It stands on
    the golden line, and the line turns into the button and ends there. With `done` it draws itself. */
export function Mini({ done = true }: { done?: boolean }) {
  const [u, setU] = useState(() => (done && calmMotion() ? 1 : 0));
  useEffect(() => { if (done && calmMotion()) setU(1); }, [done]);
  useLoop(done && u < 1, (_, dt) => setU((v) => Math.min(1, v + dt / 1.5)));
  return <div className="gw-mini"><Office geo={OFFICE_MINI} drawn={u} line={3}><i className="of-face" aria-hidden="true">Send bill</i></Office></div>;
}
