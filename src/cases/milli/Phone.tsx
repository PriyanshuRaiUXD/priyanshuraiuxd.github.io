import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Band } from '../../board/core/types';
import { Unfold, useStrip, useWorld, Who } from '../../phone/parts';
import { forget, keep } from '../../ui/kit';
import { bottleGold, bottleLook, curve, DROP, drop, FALL, falling, GOLD, height, levelIn, NIGHT, PLACES, SHINE, step, thread, at, FLOOR } from './fluid';
import { bring, drawCup, Pen, plate, type Eye } from './pen';
import { Pourer, POURED } from './pourer';
import './phone.css';

/* THE BOTTLE ON THE PHONE. The golden line comes down the strip, runs across as
   the syrup in the bottle, and comes back below as the floor the cup stands on.
   Hold the drop, let go. How much it was one sees inside, from the side. */
const Z = 1.3, LIP = 150, TOP = 146, X0 = LIP - 495.8 * Z, Y0 = TOP - 468 * Z, BOTTOM = 749.3 * Z + Y0, HIGH = 612;
let there = false; const begin = () => bring(['cup', 'bottle', 'bits']).then(() => { there = true; });

export default function MilliStrip() {
  const w = useWorld(), art = useRef<HTMLDivElement>(null), hand = useRef(new Pourer()).current, st = useRef({ p: 0, t: 0 }), [done, setDone] = useState(false);
  const strip = useStrip({
    line: (r) => { const a = r.box(art.current); if (!a.h) return [[r.rail, 0], [r.rail, r.h]]; const u = r.u, y = a.y + TOP * u, f = a.y + (BOTTOM + 20) * u, x = r.rail; return [[x, 0], [x, y - 40], [x, y - 14], [x - 3, y], [x - 34, y], [0, y], [-10, y], [-14, y + 4], [-14, y + 40], [-14, f - 40], [-14, f - 4], [-10, f], [0, f], [x - 60, f], [x - 22, f], [x, f + 3], [x, f + 40], [x, r.h]]; },
    draw: (s) => {
      const a = s.box(art.current), q = st.current; if (!there || s.bottom + 260 < a.y || s.top > a.y + a.h + 200) return false; const now = performance.now(); let alive = hand.tick(s.dt * 1000, now, s.calm); if (hand.done !== done) { setDone(hand.done); if (hand.done) keep(POURED, hand.ml); }
      if (s.calm) q.p = 1; else if (q.p < 1) { if (s.reach > a.y - 40) q.p = Math.min(1, q.p + s.dt / 0.9); alive = true; }
      const S = hand.scene(now, s.calm), p = new Pen(s.L), b = plate('bottle'), up = s.m([1, 0, 0, 1, 0, 0])[5], k = Z * s.u, c = PLACES.phone.pour, eye: Eye = { ...c, x: 500, y: 749.3 }, by: [number, number] = [0, S.tip ? 468 - levelIn(b.x, S.tip) : 0], [lx, ly] = [b.x.lip[0] + 3.5, b.x.lip[1] + 12], floor = at(eye, 0, 0, S.ml > 0 ? height(S.ml) : FLOOR)[1]!; p.view(k, X0 * s.u, a.y + Y0 * s.u + up);
      if (S.pours) p.free((l) => thread(l, [lx, ly - 12 + S.cut], floor)); else if (S.press > 0 && S.press < FALL) p.free((l) => falling(l, [lx, ly - 12], S.press, floor));
      drawCup(p, eye, S.ml, { hit: S.pours ? lx : null }, { grown: step(0.2, 1, q.p) }); if (q.p > 0.5) p.free((l) => bottleGold(l, b.x, S.tip, by, { what: 'body' })); for (const g of b.g) p.ink('bottle', g, bottleLook(S.tip, by), { p: q.p });
      /* the line itself goes straight on. At the lip it lets a drop go */
      const d = S.drop * step(0.7, 1, q.p); if (S.tip < 0.8 && q.p > 0.7) p.free((l) => curve(l, [[lx - 30, 468], [lx - 12, 468.6], [lx - 4, 472], [lx + 0.1, ly - 15], [lx + 0.7, ly - 8], [lx, ly]], 3 / Z), GOLD, true);
      if (d > 0.05) { const [x, y, z] = p.free((l) => drop(l, [lx, ly], { r: DROP.r * d, long: 26 + (DROP.long - 26) * d }), GOLD, true, true) as [number, number, number], m = { m: [z, 0, 0, z, x - 40 * z, y - 40 * z], thick: 1.1 }, o = step(0.8, 1, d); p.ink('bits', 'shade', m, { color: NIGHT, over: true, p: o }); p.ink('bits', 'word', m, { color: NIGHT, over: true, p: o, thick: 0.95 }); p.ink('bits', 'light', m, { color: SHINE, over: true, thick: 1.2, p: o }); }
      return alive;
    },
  });
  useEffect(() => { forget(POURED); void begin().then(() => strip.again()).catch(() => {}); }, [strip]);
  const press = (e: PointerEvent) => { if (e.button) return; if (e.type === 'pointerdown') { e.currentTarget.setPointerCapture(e.pointerId); if (hand.done) { hand.empty(); setDone(false); } hand.press(performance.now()); } else hand.let(); strip.again(); };
  return (
    <div className="m-ph">
      <div className="m-ph-q"><Who line={w.field} /><h2 className="k-h p-h">{done ? 'Is that 5\u00a0ml?' : w.question.replace('5 ml', '5\u00a0ml')}</h2><p className="p-p" aria-live="polite">{done ? 'From up here it is hard to say.' : 'I designed an app that checks the dose. Hold the drop, and let go when it looks right.'}</p></div>
      <div ref={art} className="m-ph-a" style={{ height: `calc(${HIGH} * var(--u))` }} role="img" aria-label="The neck of a tipped bottle of syrup with a drop at its lip, and a small plastic cup below it.">
        <button type="button" className="m-ph-h" aria-label="Hold to pour, let go at 5 millilitres" onPointerDown={press} onPointerUp={press} onPointerCancel={press} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (hand.hold) hand.let(); else hand.press(performance.now()); strip.again(); } }} onKeyUp={(e) => { if (e.key === ' ') { hand.let(); strip.again(); } }} onBlur={() => { hand.let(); strip.again(); }} /></div>
      <Unfold quiet={!done}>{done ? 'Look from the side' : undefined}</Unfold>
    </div>
  );
}
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/milli-bottle.json', c: [300, 420], at: [214, 92], z: 0.86 };
