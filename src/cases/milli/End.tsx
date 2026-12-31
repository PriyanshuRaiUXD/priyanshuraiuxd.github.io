import { useEffect, useRef, useState } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion } from '../../ui/kit';
import { Here } from '../figma/Here';
import { look, createRoom, useRoom } from './app/state';
import { n1 } from './app/data';
import { byKey, useArt, useRun } from './art';
import { sheet, sprung, syr, syrLook } from './move';
import { plate, type Pen, type Sight } from './pen';
import { GOLD, HOME, NIGHT, soft } from './fluid';
import { drawSyringe, level } from './syringe';

/* WOULD YOU GIVE THIS? The middle of the phone once more, 1.5 times as large, in
   a room of its own: the line of the pharmacy at 5, the real syringe at 4. Whoever
   says "They don't" breaks the golden line of the whole page. Whoever says "The
   lines meet" gets what the app always does, and one moment later sees the hole. */
interface Shown { /** ms since the line broke */ gap: number; /** ms since the syrup leaves */ run: number }
const EMPTY = 600, WIDE = { x: 427, y: 0, w: 585, h: 330, z: 1.5, line: 153.5 }, SLIM = { x: 0, y: 0, w: 390, h: 220, z: 1, line: 102.5 };
/** left end and right end stand still beside the syringes */
const BESIDE = 184;
function paint(p: Pen, W: number, H: number, phone: boolean, s: Shown) {
  const G = phone ? SLIM : WIDE, k = phone ? W / 390 : H / 330, x0 = phone ? 0 : (W / k - G.w) / 2, z = G.z, y = G.line, n = plate('syringe').x, kk = 5.5 * z, own = 4, ml = 48.2 * z, w = W / k; p.view(k);
  p.free((l) => sheet(l, x0, 0, G.w, G.h, phone ? 0 : 26), HOME, true, true);
  const left = 5 * (1 - soft(s.run / EMPTY)), a = syr(n, { x: x0 + 148 * z, y, k: kk }), b = syr(n, { x: x0 + 298 * z, y: y + ml, k: kk, on: own }), yr = y + ml * (5 - own); p.ink('syringe', 'ghost', syrLook(syr(n, { x: x0 + 298 * z, y, k: kk })) as Sight);
  const f = drawSyringe(p, a, left, { ground: HOME }), g = drawSyringe(p, b, Math.min(own, left), { ground: HOME }), mid = x0 + 223 * z, back = BESIDE * (phone ? 0.56 : 1);
  p.free((l) => { if (s.gap) { sprung(l, -5, mid, y, s.gap, back); sprung(l, w + 5, mid, yr, s.gap, back); } else { level(-5, mid, y)(l); level(mid, w + 5, yr)(l); } }, GOLD, true); f(); g();
  /* the phone goes on above and below, here it is cut off */
  p.free((l) => { sheet(l, -10, -120, w + 20, 120); sheet(l, -10, G.h, w + 20, 120); }, NIGHT, true, true);
}
const HEAD = { ask: 'Would you give this?', no: 'The lines don’t meet, so nobody gives anything.', yes: 'The phone believed you, and the line was wrong.' }, TEXT = { ask: 'No parent has tried it yet. In the test one line is wrong on purpose, and whoever gives it proves me wrong.', no: 'It was last year’s syringe, and the pharmacy sees that, too.', yes: 'That is the hole this test is looking for.' };

export function End() { const phone = usePhone(); return <Strip key={String(phone)} phone={phone} />; }
function Strip({ phone }: { phone: boolean }) {
  const [own] = useState(() => { const r = createRoom(); r.go('milli-6-wrong'); return r; }), s = useRoom(own), l = look(s), st = useRef<Shown>({ gap: 0, run: 0 }), sec = useRef<HTMLElement>(null), hand = useRef(false), [run] = useRun();
  const [cv, draw] = useArt(['syringe'], (p, W, H) => paint(p, W, H, phone, st.current)), now = s.at === 'milli-6-no' ? 'no' : s.at === 'milli-6-yes' ? 'yes' : 'ask', [told, setTold] = useState<'ask' | 'no' | 'yes'>('ask');
  useEffect(() => {
    const both = now === 'no', wait = both ? 0 : EMPTY + 400; if (now === 'ask') { st.current = { gap: 0, run: 0 }; setTold('ask'); draw(); return; }
    if (calmMotion()) { st.current = { gap: 900, run: 900 }; setTold(now); draw(); return; } if (both) setTold('no'); let said = both;
    run((ms) => { st.current = { gap: Math.max(0, ms - wait), run: Math.min(ms, EMPTY) }; if (!said && ms > wait) { said = true; setTold(now); } draw(); return ms > wait + 700; });
  }, [now, draw, run]);
  const answer = (yes: boolean) => { hand.current = true; own.go('milli-6-wrong'); if (yes) own.home.meet(); else own.home.dont(); };
  /* whoever only scrolls sees "They don't" */
  useEffect(() => { let id = 0, was = false; const see = () => { id = 0; if (hand.current || byKey(sec.current)) return; const b = cv.current!.getBoundingClientRect(), on = b.top + b.height / 2 < innerHeight * (phone ? 0.28 : 0.37); if (on === was) return; was = on; if (on) own.home.dont(); else own.go('milli-6-wrong'); }, f = () => { if (!id) id = requestAnimationFrame(see); }; see(); window.addEventListener('scroll', f, { passive: true }); return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', f); }; }, [cv, own, phone]);
  return (
    <section ref={sec} id="end" data-part="Not tried yet" className="m-end">
      <h2 className="k-h c-h" data-size="m" key={told}>{HEAD[told]}</h2>
      <Here slug="milli" at={`milli-6-${now === 'ask' ? 'wrong' : now}${phone ? '-phone' : ''}`} className="m-strip">
        <div className="m-strip-in"><canvas ref={cv} role="img" aria-label={told === 'ask' ? 'The phone at home. On the left the filled syringe with the line of the pharmacy at 5 millilitres. On the right the real syringe, its line stands at 4.' : 'Both ends of the golden line have sprung back, the gap stays open.'} />
          <p className="m-ml">{now === 'yes' ? <>Given,{phone ? <br /> : ' '}{l.c.given?.at}</> : now === 'no' ? '' : `${n1(l.ml)} ml`}</p>
          {now === 'no' && <p className="m-row"><b>Mia K., 3</b><span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1.500h6L14.500 5v6L11 14.500H5L1.500 11V5zM8 4.500v4M8 11v.4" /></svg>The lines don’t meet</span></p>}</div>
        <p className="m-answers" role="group" aria-label="Your answer"><button type="button" aria-pressed={now === 'yes'} onClick={() => answer(true)}>The lines meet</button><button type="button" aria-pressed={now === 'no'} onClick={() => answer(false)}>They don’t</button></p>
      </Here>
      <p className="m-end-t" key={`t${told}`}>{TEXT[told]}</p><p className="k-hide" role="status">{told === 'ask' ? '' : `${HEAD[told]} ${TEXT[told]}`}</p>
    </section>
  );
}
