import { useEffect, useRef, useState } from 'react';
import type { Band } from '../../board/core/types';
import { Unfold, useStrip, Who } from '../../phone/parts';
import { cam, clamp, mix, smooth, type Pt, type Room } from '../../phone/strip';
import { calmMotion, forget, keep, useKept } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { drawFace, face, Gaze, GOLD, INK, line, Posed, put, sheet, Way, type Sheet } from './pen';
import type { Face } from './pose';
import { KEY, SAMPLE, write, type Signed } from './sign';
import { H, LAID, laid, named, SIGN_X, SIGN_Y, slipOf } from './slip';
import { splitInvoice } from './world';
import './phone.css';

/* FOUR EYES ON THE PHONE. A pair of eyes over the whole width looks down at an
   approval slip. The golden line of the strip is the line to sign on. One tap
   signs, and the line shows where the signature leads: under the new account. */
let kit: { eyes: Sheet; slip: Sheet; f: Face } | null = null, started: Promise<void> | null = null;
const begin = () => (started ??= Promise.all([sheet('eyes-a-far'), sheet('invoice', splitInvoice), face('a-far')]).then(([eyes, slip, f]) => { kit = { eyes, slip, f }; }, () => {}));
if (typeof window !== 'undefined') void begin();
/** the slip in px of a 390 px wide window: where it lies, and the account on the bill above it */
const F = 0.965, LEFT = 14, TOP = 96, Y1 = TOP + SIGN_Y * F, X0 = LEFT + SIGN_X * F, X1 = X0 + 294 * F, END = TOP + H * F, ACC = 0.8, Y2 = 60;
const even = (p: Pt[], n = 90): Pt[] => { const w = new Way(p); return Array.from({ length: n + 1 }, (_, i) => w.at(i / n)); };

export default function FourEyesStrip() {
  const signed = useKept<Signed>(KEY), eyes = useRef<HTMLDivElement>(null), slip = useRef<HTMLButtonElement>(null), [told, setTold] = useState(!!signed);
  const st = useRef({ p: 0, s: 0, run: signed ? 9 : 0, on: !!signed, gaze: new Gaze(0, 24), posed: new Posed(), ink: new Loose(), read: 0 });
  const strip = useStrip({
    line: (r: Room) => {
      const b = r.box(slip.current), u = r.u; if (!b.h) return [[r.rail, 0], [r.rail, r.h]]; const at = (x: number, y: number): Pt => [x * u, b.y + y * u], R = r.rail, e = smooth(0.7, 1.7, st.current.run);
      /* before: along the line to sign on, out over the edge of the slip and back under it */
      const y = at(0, Y1)[1], y2 = at(0, Y2)[1], a = (): Pt[] => [[R, 0], [R, y - 40], [R - 3, y - 8], [R - 14, y], at(X1, Y1), at(X0, Y1), at(22, Y1), at(8, Y1 + 6), at(6, Y1 + 26), at(9, END + 6), at(30, END + 13), [R - 60, at(0, END + 13)[1]], [R - 14, at(0, END + 20)[1]], [R, at(0, END + 62)[1]], [R, r.h]];
      /* after: first under the new account, then down the left edge and through the signature */
      const z = (): Pt[] => [[R, 0], [R, y2 - 40], [R - 3, y2 - 8], [R - 14, y2], at(336, Y2), at(18, Y2), at(9, Y2 + 3), at(6, Y2 + 14), at(6, Y2 + 40), at(6, Y1 - 40), at(8, Y1 - 6), at(20, Y1), at(X0, Y1), at(X1, Y1), [R - 14, y], [R - 3, y + 10], [R, y + 46], [R, r.h]];
      if (e <= 0) return a(); if (e >= 1) return z(); const p = even(a()), q = even(z()); return p.map((v, i): Pt => [mix(v[0], q[i]![0], e), mix(v[1], q[i]![1], e)]);
    },
    draw: (s) => {
      if (!kit) return; const q = st.current, { L, u } = s, e = s.box(eyes.current), b = s.box(slip.current), lit = s.top < b.y + b.h && s.bottom > e.y; let alive = false; if (s.bottom + s.H < e.y) return;
      /* the pen draws what it has passed */
      const go = (want: number, now: number) => (s.calm ? 1 : Math.min(want, now + s.dt / 1.5)); q.p = go(line(e.y - 40, e.y + e.h * 0.8, s.reach), q.p); q.s = go(line(b.y - 60, b.y + b.h * 0.7, s.reach), q.s); if (q.p < 1 || q.s < 1) alive = lit;
      if (q.on && q.run < 9) { const was = q.run; q.run = s.calm ? 9 : q.run + s.dt; if (was < 1.75 && q.run >= 1.75) { strip.measure(); setTold(true); } alive = q.run < 2; }
      /* she reads the slip from left to right; when it is signed she looks at you */
      const up = q.on && q.run > 1.7; if (lit && !s.calm) { q.read += s.dt; alive = true; } q.gaze.step(s.dt, up ? 0 : -9 + (Math.floor(q.read / 0.62) % 4) * 6, up ? 1 : 24, 'jump', s.calm, q.p >= 1); q.posed.set(kit.f, q.gaze.look, q.gaze.shut);
      const k = (e.h / 508) * 1.02; drawFace(L, 'foureyes-face', kit.eyes, q.posed, s.m(cam([600, 254], [s.W / 2, e.y + e.h / 2], k)), { p: q.p, thick: 1.35 });
      const p = q.s, hit = q.on ? smooth(1.2, 1.7, q.run) : 0, x = LEFT * u, y = b.y + TOP * u, kk = F * u, acc = s.m([ACC * u, 0, 0, ACC * u, (16 - 123.6 * ACC) * u, b.y + (Y2 - 8 - 662 * ACC) * u]);
      put(L, kit.slip, 'bank', s.m([u, 0, 0, u, (16 - 71.5) * u, b.y + (20 - 618) * u]), { u: line(0, 0.2, p) }); for (let i = 0; i < 22; i++) put(L, kit.slip, `d${i}`, acc, { u: line(0.1 + i * 0.01, 0.16 + i * 0.01, p), thick: 1.2 + 0.7 * hit });
      if (p > 0.2) { if (!L.has('foureyes-slip')) { const f = slipOf(); L.set('foureyes-slip', f.data, f.n); } L.draw('foureyes-slip', { m: s.m([kk, 0, 0, kk, x, y]), color: INK, alpha: smooth(0.2, 0.4, p), thick: 1 / kk }); }
      LAID.forEach((l, i) => put(L, kit!.slip, l[0], s.m(laid(l, kk, x, y)), { u: l[0] === 'ticks' ? line(0.84, 1, p) : line(0.26 + i * 0.07, 0.5 + i * 0.07, p), thick: l[0] === 'ticks' ? 1.7 : 1.15 }));
      if (q.on) { const m = s.m(named(kk, x, y)), l = write(q.ink.clear(), signed?.s ?? SAMPLE, 2.8 / (F * u), s.calm ? 1 : clamp(q.run / 0.8)); if (l.n) { L.set('foureyes-name', l.data, l.n, true); L.draw('foureyes-name', { m, color: GOLD, over: true }); } }
      return alive;
    },
  });
  useEffect(() => { void begin().then(() => strip.again()); }, [strip]);
  useEffect(() => { const q = st.current; if (signed && !q.on) { q.on = true; q.run = calmMotion() ? 9 : 0; if (calmMotion()) setTold(true); } else if (!signed && q.on) { q.on = false; q.run = 0; setTold(false); } strip.measure(); strip.again(); }, [signed, strip]);
  return (
    <div className="fe-ph">
      <div className="fe-ph-q"><Who line="Concept, 2026. Not tested." /><h2 className="k-h p-h">Who really looked?</h2><p className="p-p">An AI prepared this payment. A person has to sign it. You, for example.</p></div>
      <div ref={eyes} className="fe-ph-eyes" role="img" aria-label="A pair of eyes, engraved like the portrait on a banknote, looking down at an approval slip." />
      <button ref={slip} type="button" className="fe-ph-slip" aria-label={signed ? 'Take it back. An approval slip with your signature.' : 'An approval slip. Three ticks: supplier known since 2019, amount matches the order, not paid before. Below them, without a tick: bank details updated. Tap to sign.'} onClick={() => { if (signed) { forget(KEY); return; } keep<Signed>(KEY, { by: 'button', s: SAMPLE }); }}><span>{signed ? 'Take it back' : 'Tap to sign'}</span></button>
      <div className="fe-ph-a" aria-live="polite"><h3 className="k-h p-h">{told ? 'You just signed for a thief.' : 'Three ticks. Please sign.'}</h3><p className="p-p">{told ? 'Not your fault: the old account number isn’t on this page. Would a second person have seen it?' : 'The supplier is known, the amount is right, nothing was paid twice.'}</p></div>
      <Unfold quiet={!told} />
      <p className="p-soft">A made-up invoice. No real company. The signature stays in this window.</p>
    </div>
  );
}
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/foureyes-eyes-a-far.json', c: [640, 262], at: [214, 88], z: 0.42 };
