import { useEffect, useRef, useState } from 'react';
import { at, Into, Lockup, useAt, useLine, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { need, theWay } from './doll';
import { Draw, type DrawHandle } from './Draw';
import { rise, UP, Usual, wideLine } from './usual';
import { CROOK } from './words';
import './board.css';

/* On the board: the usual button of a bank app, and how easy it is. The visitor
   presses, and one more coin rolls into the sleeve. The answer waits inside. */
export default function NotNowBoard() {
  const w = worldOf('notnow')!, near = useNear(), here = useAt(), bend = useLine(), cv = useRef<DrawHandle>(null), row = useRef<Usual | null>(null), t0 = useRef(0), [done, setDone] = useState(false);
  useEffect(() => { if (!near) return; let on = true; void Promise.all([theWay(), need('phone')]).then(() => { if (on) bend(rise()); }).catch(() => {}); return () => { on = false; }; }, [near, bend]);
  useEffect(() => { cv.current?.again(); }, [here]);
  const press = () => { row.current?.press(performance.now()); cv.current?.again(); setDone(true); };
  return (
    <>
      <Draw ref={cv} className="nnb-cv" plates={['phone', 'folk', 'hand']} from={0} first portal="notnow" place={(W) => [W / 1900, (80 * W) / 1900, (-UP * W) / 1900]} paint={(g, s) => { const q = (row.current ??= new Usual(false, wideLine(rise()), 845, 62, 14)); t0.current ||= s.now; return q.draw(g, s.now, { hand: (s.now - t0.current) / 500 }) || s.now - t0.current < 900; }} />
      <Lockup w={w} line={w.field} {...at(88, 88)} />
      <div className="nnb-top" {...at(320, 118, 800)}><h2 className="k-h b-q">{w.question}</h2><p className="b-p" aria-live="polite">{done ? `One press, and the ${CROOK} has it.` : 'This is the usual button. Press it.'}</p></div>
      <button type="button" className="nnb-press" aria-label="The usual button: pay" onClick={press} {...at(576, 532, 288, 188)} />
      <Into slug="notnow" {...at(88, 700)} />
    </>
  );
}
