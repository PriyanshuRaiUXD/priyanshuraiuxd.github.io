import { useEffect, useRef, useState } from 'react';
import { at, Into, Lockup, useBoard, useHere, useLine, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { Btn, keep } from '../../ui/kit';
import type { M } from '../../ui/lines';
import { BUTTON, LIFT } from './machine';
import { mix, smooth } from './pen';
import { Press, WORDS, type Step } from './press';
import { useSheet } from './stage';
import './board.css';

/* The finger on "Send request". It does not go down, and it does not say why.
   Look inside: a blade cuts the number after 22 characters. Take it out. */
const SHUT = [0.98, 176, -540] as const, OPEN = [0.7, 311, -92] as const, LINE = 230, PARK = [0.95, 1296 - 846 * 0.95, 330 - 836 * 0.95] as const;
export default function KlartextBoard() {
  const e = useBoard(), near = useNear(), place = useHere(), here = place >= 0 && place < 99, bend = useLine(), w = worldOf('klartext')!, cv = useRef<HTMLCanvasElement>(null), [step, setStep] = useState<Step>(0), act = useRef(new Press()), now = useRef(step), key = useRef(''); now.current = step;
  const wake = useSheet(cv, ['field', 'button', 'hand'], near, (h, W, _, dt) => {
    const a = W / 1440, m = ([z, x, y]: readonly [number, number, number]): M => [z * a, 0, 0, z * a, x * a, y * a], live = act.current.tick(now.current, dt, e.reduced), [A, B] = act.current.draw(h, now.current, { shut: m(SHUT), open: m(OPEN), park: m(PARK), button: BUTTON.offset, z: 0.66 * a }, a);
    /* the golden line of the board climbs onto the glass, or lies along the open rail, and falls back */
    const x0 = A[0] / a - 720, y0 = 405 + LINE - A[1] / a, x1 = B[0] / a - 720, y1 = 405 + LINE - B[1] / a, id = `${here}${x0.toFixed(1)}${y1.toFixed(1)}`;
    if (id !== key.current) { key.current = id; bend(here ? (x) => (x < x0 ? y0 * smooth(x0 - 210, x0, x) : x > x1 ? y1 * (1 - smooth(x1, Math.min(712, x1 + 250), x)) : mix(y0, y1, (x - x0) / (x1 - x0))) : null); } return live;
  }, e.S);
  useEffect(() => { wake(); }, [step, here, wake]);
  const press = () => { if (step === 2) return; act.current.again(); if (step < 2) setStep(step === 0 ? 1 : 2); wake(); }, out = () => { setStep(3); keep('klartext.blade', 'out'); }, again = () => { act.current.again(); setStep(0); };
  return (
    <>
      <canvas ref={cv} data-portal="klartext" className="kt-b-c" role="img" aria-label="A finger on a button that says Send request. Behind it a text field, built like a machine, with a bank number of metal letters in it." {...at(0, 0, 1440, 810)} />
      <Lockup w={w} line="Concept, 2026, not tested" {...at(88, 88)} />
      <div className="kt-b-t" {...at(320, 118, 800)}><h2 className="k-h b-q">{WORDS[step]![0]}</h2><p className="b-p" aria-live="polite">{WORDS[step]![1]}</p>{step > 0 && <p className="kt-b-b">{step === 1 ? <Btn size="s" quiet onClick={() => setStep(2)}>Look inside</Btn> : step === 2 ? <Btn size="s" onClick={out}>Take it out</Btn> : <Btn size="s" quiet onClick={again}>Again</Btn>}</p>}</div>
      {step !== 2 && <button type="button" className="kt-b-cap" aria-label="Send request" onClick={press} {...at(338, 512, 318, 124)} />}
      {step === 2 && <button type="button" className="kt-b-gate" aria-label="The blade. Take it out" onClick={out} {...at(OPEN[1] + 846 * OPEN[0] - 30, OPEN[2] + (836 + LIFT.rail * 0.48) * OPEN[0] - 68, 60, 136)} />}
      <Into slug="klartext" {...at(88, 700)} />
      <p className="kt-own" {...at(1112, 716, 240)}>A drawing of one text field.</p>
    </>
  );
}
