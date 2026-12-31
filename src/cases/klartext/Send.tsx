import { useEffect, useRef, useState } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion } from '../../ui/kit';
import { Form, railOf, Thread, type FormHandle } from './Form';
import { B3, BUTTON, button, capShape, EZ, hand, need, TOUCH } from './machine';
import { curve, line, look, mix, push as shift, smooth, to, upTo, type Cam, type Hand, type P } from './pen';
import { camOf, Runner, Say, useStage, type Now } from './stage';

/* PRESS SEND. The finger presses and nothing happens. The cap comes off: a bolt.
   It is pulled out, the cap goes down, and the golden line that starts at its
   contacts runs out of the drawing into a real form, which answers. */
const STEP = [0, 0.26, 0.56, 0.74], REST = [0.1, 0.42, 0.735, 1];
const cam = (n: Pick<Now, 'phone' | 'H' | 'S'>, open: number): Cam => (n.phone ? look(B3(152, -73, 20), [188, 240 + (n.H / n.S - 240) * 0.44], 0.98) : { x: 70, y: 74 - 110 * (1 - open), z: 1.62 });
/** the cap on its plate with room for the ring: x, y, width, height */
const BOX = [94, 119, 320, 132] as const;
export function Send() {
  const phone = usePhone(), cap = useRef<HTMLButtonElement>(null), [shape, setShape] = useState<[string, string]>(['', '']), [step, setStep] = useState(0), [mute, setMute] = useState(false), form = useRef<FormHandle>(null), below = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false), [tries, setTries] = useState(0), r = useRef({ dip: new Runner(1), down: new Runner(), keys: new Runner() }), keyed = useRef(false);
  const free = step >= 2;
  const { sec, see, canvas } = useStage({
    plates: ['button', 'hand'], rest: REST, onStep: (t) => { let k = 0; STEP.forEach((s, i) => { if (t >= s) k = i; }); setStep(k); },
    alive: (n) => `${r.current.dip.to(1, n.dt, 0.4, 1, n.calm).toFixed(3)}${r.current.down.to(0, n.dt, 1, 0.5, n.calm).toFixed(3)}${r.current.keys.to(keyed.current ? 1 : 0, n.dt, 0.45, 0.45, n.calm).toFixed(3)}`,
    draw: (h: Hand, n: Now) => {
      const { t, S, H, phone: ph } = n, open = smooth(0.27, 0.38, t) * (1 - smooth(0.62, 0.7, t)), m = camOf(n, cam(n, open)), q = r.current, bolt = 1 - smooth(0.55, 0.63, t), pale = mix(0.42, 1, smooth(0.6, 0.7, t)), touch = to(m, TOUCH);
      /* how hard the finger presses: at the locked cap only the finger gives */
      const try1 = Math.sin(Math.PI * line(0.06, 0.2, t)), press = t > 0.72 ? smooth(0.755, 0.79, t) * (1 - smooth(0.9, 0.96, t)) : 0, dip = Math.sin(Math.PI * q.dip.v), aside = Math.max(smooth(0.25, 0.34, t) * (1 - smooth(0.66, 0.735, t)), /* whoever comes with the keyboard needs no finger, and the ring stays free */ smooth(0, 1, q.keys.v)), leave = smooth(0.91, 0.995, t), come = n.into < 1 ? (1 - n.into) * 120 : 0, deep = 9 * Math.max(press, q.down.v);
      button(h, m, { open, bolt, press: deep, cap: pale });
      /* the real button lies exactly on the drawn cap, wherever that is now */
      const el = cap.current; if (el) { const q = shift(m, BOX[0], BOX[1] + BUTTON.lift * (1 - open) - EZ * deep); el.style.transform = `translate(${q[4].toFixed(1)}px,${q[5].toFixed(1)}px)`; const w = `${(BOX[2] * m[0]).toFixed(1)}px`; if (el.style.width !== w) { el.style.width = w; el.style.height = `${(BOX[3] * m[0]).toFixed(1)}px`; } }
      /* what starts at the contacts: only when they touch */
      const g = line(0.775, 0.9, t); if (g > 0) { const end = below.current ? railOf(below.current) : 60, a = to(m, B3(152, -73, 8)), b = to(m, B3(60, -118, 8)), q2 = curve([a, to(m, B3(90, -73, 8)), b, [mix(b[0], end, 0.12), b[1] + 60 * S], [end, mix(b[1], H, 0.3)], [end, H - 40], [end, H + 6]]); h.gold(upTo(q2, smooth(0, 1, g)), 3.6 * Math.max(0.85, Math.min(1.1, S))); button(h, m, { open, bolt, press: deep, cap: pale }); }
      hand(h, [touch[0] + (aside * 225 + come + dip * 2 + leave * 900) * S, touch[1] + (aside * 100 + leave * 330 + come * 0.7 + try1 * 5 + dip * 5) * S + deep * 0.67 * m[0]], (ph ? 0.62 : 1.2) * S);
    },
  });
  useEffect(() => { void need('button').then(() => { const d = (q: P[]) => `M${q.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`; setShape([d(capShape()), d(capShape(3.4))]); }).catch(() => {}); }, []);
  /* the answer shows when the line has arrived, also when nobody pressed */
  useEffect(() => { const el = below.current!, io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; io.disconnect(); setSeen(true); }, { rootMargin: '0px 0px -52% 0px' }); io.observe(el); return () => io.disconnect(); }, []);
  const push = () => { if (!free) { r.current.dip.v = 0; setMute(true); return; } r.current.down.v = 1; setSeen(true); window.setTimeout(() => form.current?.send(), calmMotion() ? 0 : 260); };
  return (
    <section id="send" data-part="Press Send" className="kt-send">
      <div ref={sec as React.RefObject<HTMLDivElement | null>} id="send-s" className="kt-send-s"><div ref={see} className="kt-stage">
        <canvas ref={canvas} role="img" aria-label="A button that says Send request, drawn as an engraving, and a finger that presses it. When the cap is lifted, a bolt lies under it." />
        <Say step={step} list={[
          { at: 800, h: 'You press Send. Nothing happens.', p: mute ? <b>Nothing. That is the whole problem.</b> : 'Some forms keep the button grey until everything is right.' }, { at: 800, h: 'A grey button has a bolt inside.', p: <>{mute && <b>Nothing. </b>}It doesn’t move, and it doesn’t say why. On a real page the Tab key jumps over it. I left it reachable here, so that you can try.</> },
          { at: 800, h: 'So mine is never locked.', p: 'You may always press it, also too early.' }, { at: 800, h: 'Press it. Two answers are still wrong.', p: 'The contacts touch, and the golden line runs to the form below.' },
        ]} />
        <button ref={cap} type="button" className="kt-cap" aria-label="Send request" aria-describedby="kt-mute" onClick={push} onFocus={(e) => { keyed.current = e.currentTarget.matches(':focus-visible'); }} onBlur={() => { keyed.current = false; }}><svg viewBox={BOX.join(' ')} aria-hidden="true"><path d={shape[0]} /><path d={shape[1]} /></svg></button>
        <p id="kt-mute" className="k-hide" aria-live="polite">{!free && mute ? 'Nothing. That is the whole problem.' : ''}</p>
      </div></div>
      <div ref={below} id="send-form" className="kt-form">
        <Thread go={tries} seen={seen} />
        <header><h2 className="k-h c-h">Now the form answers.</h2><p>The tab says it. The list names it. Each line of the list leads to its field.</p></header>
        <Form ref={form} wait={!seen} onAnswer={() => setTries((k) => k + 1)} />
        <aside><h3>When does it check?</h3><p>I check when you press Send, not while you are still typing. Studies disagree on this, and I followed GOV.UK, the design rules of the British government.</p></aside>
      </div>
    </section>
  );
}
