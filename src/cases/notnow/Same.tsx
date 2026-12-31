import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { usePhone } from '../../phone/when';
import { useSticky } from '../../ui/kit';
import { lineUp, Phone } from './app/Phone';
import { atDesk, makeApp, OneApp, sentence, sleepy, strung } from './app/state';
import { LABEL } from './app/tries';
import { clamp } from './doll';
import { Glass } from './Glass';

/* SAME AI. The desk of the bank slides in, its line still at 70. Then the line
   runs down to 40 by itself, and every payment above it hangs on a thread. The
   phone beside it belongs to whoever is paid. The calmest window of the page,
   until somebody touches it: then the whole desk opens, with Try 2 in its head. */
const desk = () => import('./app/Desk'), Desk = lazy(() => desk().then((m) => ({ default: m.Desk }))), More = lazy(() => desk().then((m) => ({ default: m.More })));
const bank = makeApp({ version: 4 });
interface Geo { W: number; H: number; k: number; gx: number; gy: number; y: number; dt: number; dw: number }
/** `low` = where the words end */
function fit(W: number, H: number, phone: boolean, low: number): Geo {
  if (phone) return { W, H, k: 1, gx: 0, gy: H - 190, y: 0, dt: low + 4, dw: W };
  if (W <= 1080) H -= 66; /* there the way back stands at the lower edge */
  const k = clamp(Math.min((H - 40) / 770, W / 1440), 0.69, 1.34), gx = W - 338.5 * k, gy = Math.max(72, H - 720 * k), y = Math.round(gy + 625.5 * k - lineUp(289 * k, 625.5 * k)); return { W, H, k, gx, gy, y, dt: Math.round(low + 14), dw: gx - 41.5 * k };
}
export function Same() {
  const phone = usePhone(), s = useSyncExternalStore(bank.on, bank.get, bank.get), box = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null), [G, setG] = useState<Geo | null>(null), [near, setNear] = useState(false), [come, setCome] = useState(false), [ever, setEver] = useState(false), late = useLate(s.open ? sentence(s) : '', 400);
  const sec = useSticky<HTMLElement>((t, into) => { setNear(into > 0.9 && (into < 1 || t < 1 || phone)); if (into > 0.78) setCome(true); });
  useLayoutEffect(() => { const e = box.current!, f = () => { if (e.clientWidth) setG(fit(e.clientWidth, e.clientHeight, phone, words.current!.offsetTop + words.current!.offsetHeight)); }; f(); const ro = new ResizeObserver(f); ro.observe(e); void document.fonts?.ready.then(f); return () => ro.disconnect(); }, [phone]);
  /* the desk is fetched one window before it can be seen */
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { io.disconnect(); void desk().then(() => setEver(true)); } }, { rootMargin: '150% 0px' }); io.observe(box.current!); return () => io.disconnect(); }, []);
  const waits = !strung(s) && atDesk(s) && sleepy(s), runs = !strung(s) && !sleepy(s), at = come ? 'line' : undefined, px = (o: Record<string, number>): CSSProperties => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${v}px`]));
  return (
    <section ref={sec} id="desk" data-part="The app" className="nnc-sec">
      <div ref={box} className="nnc-stage" data-near={near ? '' : undefined}>
        <div ref={words} className="nnc-words"><h2 className="k-h">Same AI, but now its mistakes are cheap.</h2><p>{s.open ? sentence(s) : 'Ten times as many honest payments hang on a string now, and hardly anybody notices.'}</p><small>{LABEL}</small></div>
        {G && ever && <OneApp value={bank}><Suspense fallback={null}>
          <div className="nnc-desk" data-screen="desk" data-in={come ? '' : undefined} style={px({ left: 0, top: G.dt, width: G.dw, height: phone ? G.H - 190 - G.dt : G.H - G.dt })}><Desk version={4} at={at} lineAt={phone ? undefined : G.y - G.dt} /></div>
          {!phone && <i className="nnr-gold" data-off={come ? undefined : ''} style={{ left: G.dw - 12, width: runs ? G.W : G.gx - G.dw + 4 * G.k, top: G.y }} aria-hidden="true" />}
          <div className="nnc-phone" data-screen="phone" style={px(phone ? { left: 0, top: G.gy, width: G.W, height: 190 } : { left: G.gx, top: G.gy, width: 289 * G.k, height: 625.5 * G.k })}>{phone ? <Phone /> : <><Glass k={G.k}><Phone /></Glass>{waits && <i className="nnr-gold" style={{ left: -25 * G.k, width: 38 * G.k, top: G.y - G.gy }} aria-hidden="true" />}</>}</div>
        </Suspense></OneApp>}
        <p className="k-hide" aria-live="polite">{late}</p>
      </div>
      {phone && s.open && <OneApp value={bank}><Suspense fallback={null}><div data-screen="desk"><More version={4} /></div></Suspense></OneApp>}
    </section>
  );
}
/** what a screen reader hears: only when the hand rests */
function useLate(v: string, ms: number) { const [w, set] = useState(v); useEffect(() => { const id = window.setTimeout(() => set(v), ms); return () => window.clearTimeout(id); }, [v, ms]); return w; }
