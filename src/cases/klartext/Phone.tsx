import { useEffect, useRef, useState } from 'react';
import type { Band } from '../../board/core/types';
import { Unfold, useStrip, Who } from '../../phone/parts';
import { Btn, keep } from '../../ui/kit';
import type { M } from '../../ui/lines';
import { need, W3 } from './machine';
import { Hand, look, mix, to, type P } from './pen';
import { Press, WORDS, type Step } from './press';
import './phone.css';

/* THE FIELD ON THE PHONE: its right half, larger than the window, and the
   finger on its button. The golden line comes down, runs under the number, and
   goes back out below. */
const SHUT = look(W3(742, 90, 50), [176, 172], 0.92), OPEN = look([800, 912], [170, 238], 0.68), PARK = look([846, 836], [298, 40], 0.7), BTN: P = [612, 798], HIGH = 440;
let got = false; const m = (c: { x: number; y: number; z: number }, u: number, y: number): M => [c.z * u, 0, 0, c.z * u, c.x * u, c.y * u + y];
export default function KlartextStrip() {
  const [step, setStep] = useState<Step>(0), art = useRef<HTMLDivElement>(null), hand = useRef<Hand | null>(null), act = useRef(new Press()), now = useRef(step), begun = useRef(false); now.current = step;
  const row = (u: number, y: number): [P, P] => { const k = act.current.open, o = k * 0.52, A = m(SHUT, u, y), B = m(OPEN, u, y), M0 = A.map((v, i) => mix(v, B[i]!, k)) as M, e = (x: number): P => { const a = to(M0, W3(x, 40, 85, o)), b = to(M0, W3(x, 58, 34, o, 'rail')); return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }; return [e(300), e(890)]; };
  const strip = useStrip({
    line: (r) => { const a = r.box(art.current), u = r.u, R = r.rail; if (!a.h) return [[R, 0], [R, r.h]]; const [l, e] = row(u, a.y), k = (l[1] - e[1]) / (l[0] - e[0]), y = e[1], low = a.y + a.h - 8; return [[R, 0], [R, y - 74], [R, y - 34], [R - 6, y - 6], e, [-14, e[1] + k * (-14 - e[0])], [-26, e[1] + 90], [-26, low - 40], [-20, low], [30, low], [R - 60, low], [R - 14, low], [R, low + 16], [R, Math.max(low + 60, r.h - 8)], [R, r.h]]; },
    draw: (s) => {
      const a = s.box(art.current); if (!got || s.bottom + 300 < a.y || s.top > a.y + a.h + 300) return false; if (!begun.current) { if (!s.calm && s.reach < a.y - 90) return true; begun.current = true; } if (hand.current?.L !== s.L) hand.current = new Hand(s.L); const h = hand.current, c = s.L.canvas, was = act.current.open; h.W = s.W; h.H = c.height / (c.width / s.W);
      const live = act.current.tick(now.current, s.dt, s.calm), M1 = (q: typeof SHUT) => s.m(m(q, s.u, a.y)); s.cut(a.y - 30 * s.u, a.y + a.h - 6, () => { act.current.draw(h, now.current, { shut: M1(SHUT), open: M1(OPEN), park: M1(PARK), button: BTN, z: 0.6 * s.u }, s.u); }); if (act.current.open !== was) strip.measure(); return live;
    },
  });
  useEffect(() => { void need('field', 'button', 'hand').then(() => { got = true; strip.again(); }).catch(() => {}); }, [strip]);
  const go = (n: Step) => { act.current.again(); setStep(n); if (n === 3) keep('klartext.blade', 'out'); strip.again(); };
  return (
    <div className="kt-ph">
      <div className="kt-ph-q"><Who line="Concept, 2026, not tested" /><h2 className="k-h p-h">{WORDS[step]![0]}</h2><p className="p-p" aria-live="polite">{WORDS[step]![1]}</p></div>
      <div ref={art} className="kt-ph-a" role="group" aria-label="A text field, drawn as a machine with a row of metal letters, and a finger on the button Send request." style={{ height: `calc(${HIGH} * var(--u))` }}>
        {step !== 2 ? <button type="button" className="kt-ph-cap" aria-label="Send request" onClick={() => go(step === 0 ? 1 : step === 1 ? 2 : 3)} /> : <button type="button" className="kt-ph-gate" aria-label="The blade. Take it out" onClick={() => go(3)} />}</div>
      <div className="kt-ph-b">{step === 1 ? <Btn quiet onClick={() => go(2)}>Look inside</Btn> : step === 2 ? <Btn onClick={() => go(3)}>Take it out</Btn> : step === 3 ? <Btn quiet onClick={() => go(0)}>Again</Btn> : null}<Unfold quiet={step < 3} /></div>
      <p className="p-soft">A drawing of one text field. The number is an example.</p>
    </div>
  );
}
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/klartext-mini.json', c: [150, 105], at: [195, 88], z: 0.75 };
