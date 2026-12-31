import { useRef } from 'react';
import { calmMotion, useVisible } from '../../ui/kit';
import { usePhone } from '../../phone/when';
import { FIRST, GI } from './data';
import { clamp, line, smooth } from './pen';
import { air, fit, got, plantIn } from './scene';
import { usePaint } from './use';

/* The first picture: a person at night, four screens, and a window with a plant
   behind it. The golden line comes first, the person last. Then the first 98
   minutes of that night pass in the window, and nothing has rung yet. */
const AT: Record<string, [number, number]> = { frame: [0.12, 0.4], wall: [0.2, 0.75], clock: [0.55, 0.7], gear: [0.55, 0.75], mullion: [0.3, 0.45], screens: [0.42, 0.62], desk: [0.5, 0.8], things: [0.7, 0.85], lamp: [0.62, 0.85], person: [0.64, 1], chair: [0.7, 1] };
const LIFT = 118;
export function CoverArt() {
  const phone = usePhone(), cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.05), st = useRef({ t: 0 });
  usePaint(cv, on, (_, dt) => { const s = st.current; if (calmMotion()) s.t = 9; else if (got.room) s.t = Math.min(9, s.t + Math.min(dt, 0.034)); return s.t.toFixed(3); }, (sc, W, H) => {
    const t = st.current.t, p = clamp(t / 2.6), z = phone ? Math.max((0.62 * W) / 390, H / 740) : Math.max(W / 1440, H / 900), room = { z, x: phone ? W * 0.5 - 600 * z : (W - 1440 * z) / 2, y: phone ? 6 : -LIFT * z }, v = plantIn(room), now = (FIRST - 6) * smooth(1.4, 5.8, t), f = fit(W, H), ka = air(f, 0);
    sc.rows(v, ka, { s: Math.max(20, now), a: 0.55 * line(0.3, 0.6, p) }); sc.mask(v); sc.plant(v, { a: 0.78, u: line(0.14, 0.82, p), t }); sc.room(v, { s: now, a: 1, u: (g) => line(...(AT[g] ?? [0.3, 0.9]), p) });
    /* it comes in from the left, runs through the wall and stays as one reading of the plant */
    const y = sc.place(v, ka).y(GI), x = sc.place(v, ka).x(Math.max(20, now)), a = smooth(0, 0.42, p) * x, b = smooth(1.9, 3.4, t) * (room.x + 170 * z); if (p < 1 || b < room.x + 169 * z) sc.h.gold([[b, y], [Math.max(b, a), y]], 3.2); sc.rows(v, ka, { s: Math.max(20, now), ink: 0, gold: line(0.38, 0.42, p), goldPx: 3.2 });
    sc.h.erase([[0, -1], [W, -1], [W, 40], [0, 40]], undefined, [1, 1, 0, 0]);
  });
  return <div ref={see} className="ls-cover" data-portal="leitstand"><canvas ref={cv} role="img" aria-label="A person sits at night in front of four screens. Behind the window stands a chemical plant with a cooling tower and a reactor." /></div>;
}
