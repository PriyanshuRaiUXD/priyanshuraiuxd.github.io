import { useCallback, useEffect, useRef, useState } from 'react';
import { usePhone } from '../../phone/when';
import { Btn, calmMotion } from '../../ui/kit';
import { byKey, useArt, useRun } from './art';
import { syr } from './move';
import { plate, type Pen } from './pen';
import { GOLD, soft } from './fluid';
import { drawSyringe, level } from './syringe';

/* NO NUMBERS. What the first version of the project looked like, very large: a
   syringe with nothing on it but the golden line. Nobody can see that it stands
   at 4. Then the marks come back, from the bottom up. */
const BACK = 450;
function paint(p: Pen, W: number, H: number, phone: boolean, marks: number) {
  const k = phone ? W / 390 : Math.max(0.8, Math.min(1.5, H / 608)), x = phone ? 274 : W / 2 / k, half = Math.round(H / 2) + 0.5, y = half / k, S = syr(plate('syringe-l').x, { x, y, k: phone ? 14 : 16, on: 4 }); p.view(k);
  const after = drawSyringe(p, S, 4, { plate: 'syringe-l', marks, still: true, y1: y + (phone ? 266 : 292), gap: 4, w: 1.4, thick: phone ? 1.05 : 1.15 }); p.free(level(-5, W / k + 5, y), GOLD, true); after();
}
export function Numbers() { const phone = usePhone(); return <Large key={String(phone)} phone={phone} />; }
function Large({ phone }: { phone: boolean }) {
  const sec = useRef<HTMLElement>(null), marks = useRef(0), [back, setBack] = useState(false), hand = useRef(false), [run] = useRun(), [cv, draw] = useArt(['syringe-l'], (p, W, H) => paint(p, W, H, phone, marks.current));
  const put = useCallback((on: boolean) => { setBack(on); const from = marks.current, to = +on; if (calmMotion()) { marks.current = to; draw(); return; } run((ms) => { const u = Math.min(1, ms / BACK); marks.current = from + (to - from) * soft(u); draw(); return u >= 1; }); }, [draw, run]);
  /* whoever only scrolls: the numbers come back when half of this has gone by, and scrolling back takes them away again */
  useEffect(() => { let id = 0, was = false; const look = () => { id = 0; if (hand.current || byKey(sec.current)) return; const b = sec.current!.getBoundingClientRect(), on = b.top + b.height / 2 < innerHeight * 0.42; if (on !== was) { was = on; put(on); } }, on = () => { if (!id) id = requestAnimationFrame(look); }; look(); window.addEventListener('scroll', on, { passive: true }); return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on); }; }, [put]);
  return (
    <section ref={sec} id="numbers" data-part="No numbers" className="m-numbers">
      <canvas ref={cv} className="m-full" role="img" aria-label={back ? 'The large syringe with its marks. The golden line stands at 4.' : 'A very large syringe without marks or numbers. A golden line runs through it.'} />
      <h2 className="k-h c-h" data-size="m" aria-live="polite"><span data-on={back ? undefined : ''}>Without numbers, nobody can see what is wrong here.</span><span data-on={back ? '' : undefined}>The line stands at 4, so the numbers came back.</span></h2>
      <div className="m-numbers-t"><div data-on={back ? undefined : ''} inert={back}><p>The first version of Milli looked like this.</p><Btn onClick={() => { const key = byKey(sec.current); hand.current = true; put(true); if (key) window.setTimeout(() => sec.current?.querySelector('a')?.focus({ preventScroll: true }), 60); }}>Put the numbers back</Btn></div>
        <div data-on={back ? '' : undefined} inert={!back}><p>A US pharmacy didn’t set the dose on a seizure syringe. The parents knew what to check and saw it in time.</p><a className="k-link" href="https://www.pharmacytimes.com/view/dispensing-alert-dial-set-and-lock-that-dose" target="_blank" rel="noreferrer">Pharmacy Times, 2015</a></div></div>
    </section>
  );
}
