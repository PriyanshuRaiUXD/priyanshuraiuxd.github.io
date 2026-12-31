import { useEffect, useRef, useState } from 'react';
import { at, Into, Lockup, useAt, useBoard, useLine, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { Btn, useLoop } from '../../ui/kit';
import { Drum, HEALTHY, moves, STUCK, TONES, type DrumHandle } from './ear';
import { Own } from './Own';
import './board.css';

/* The dark examination room. Two engraved eardrums, one golden line. The
   visitor guesses, the sounds run through both ears, and the line becomes what
   the machine measures: how far each eardrum moves. As a doctor sees a
   patient, the right ear stands on the left. */
const SECONDS = 4.8, ILL = 1, EARS = [HEALTHY, STUCK] as const, SIDE = ['Right ear', 'Left ear'] as const, CX = [-222, 222] as const, HALF = 186, HIGH = 98;
const smooth = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const rise = (f: number) => (x: number) => {
  for (let i = 0; i < 2; i++) { const u = (x - CX[i]! + HALF) / (2 * HALF); if (u > 0 && u < 1) return moves(u, EARS[i]!) * HIGH * smooth(Math.min(u, 1 - u) / 0.09) * smooth((f - u) / 0.02); }
  return 0;
};

export default function EntBoard() {
  const e = useBoard(), here = useAt(), near = useNear(), bend = useLine(), w = worldOf('zeiss')!, [pick, setPick] = useState<number | null>(null), [done, setDone] = useState(false);
  const drums = [useRef<DrumHandle>(null), useRef<DrumHandle>(null)], num = useRef<HTMLElement>(null), t = useRef(0), ph = useRef(0);
  const test = (i: number) => { setPick(i); setDone(false); t.current = 0; ph.current = 0; if (e.reduced) { bend(rise(1.1)); drums.forEach((d, k) => d.current?.show(moves(0.42, EARS[k]!))); setDone(true); } };
  useLoop(pick !== null && !done && here, (_, dt) => {
    t.current += dt; const f = Math.min(1, t.current / SECONDS); ph.current += dt * (7 + 13 * f); bend(rise(f * 1.03));
    drums.forEach((d, i) => d.current?.show(Math.sin(ph.current) * moves(f, EARS[i]!) * 1.25)); if (num.current) num.current.textContent = String(Math.max(1, Math.round(f * TONES)));
    if (f >= 1) { setDone(true); drums.forEach((d) => d.current?.show(0)); }
  });
  useEffect(() => { if (done) bend(rise(1.1)); }, [done, bend]);
  return (
    <>
      <Lockup w={w} line="UX internship, Munich, 2024" className="z-lock-b" {...at(88, 88)} />
      <div className="z-top" {...at(320, 118, 800)}>
        <h2 className="k-h b-q">{pick === null ? w.question : !done ? 'One ear has a problem. Which one?' : pick === ILL ? 'Yes, the left one.' : 'It was the left one.'}</h2>
        <p className="b-p">{pick === null ? 'Try it: one of these ears has a problem. Which one? In a photo they look the same.' : !done ? <>Playing 320 sounds into both ears. <b ref={num} className="k-num">1</b></> : 'There is fluid behind it. A photo can look normal, so the doctor has to see the eardrum move.'}</p>
      </div>
      {SIDE.map((s, i) => (
        <div key={s} className="z-ear" {...at(i ? 742 : 298, 208, 400)}>
          <Drum ref={drums[i]} mirror={i === 1} on={near} alt={`${s}, an engraving of the eardrum`} portal={i ? undefined : 'zeiss'} />
          {pick === null && <Btn quiet onClick={() => test(i)}>{s}</Btn>}
        </div>
      ))}
      {SIDE.map((s, i) => <p key={s} className="z-cap" data-on={pick !== null ? '' : undefined} {...at(i ? 756 : 312, 682, 372)}><small>low</small><span>{done ? (i === ILL ? 'Left ear: hardly moves' : 'Right ear: swings') : s}</span><small>high</small></p>)}
      <Into slug="zeiss" {...at(88, 700)} />
      <Own className="z-own-b" {...at(952, 702, 400)}>Movement drawn much larger.</Own>
    </>
  );
}
