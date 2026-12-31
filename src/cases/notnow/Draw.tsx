import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from 'react';
import { calm } from '../../ui/kit';
import { need, rehearse, theWay, type Pen } from './doll';

/* One canvas for one picture. It draws while it can be seen and something in it
   moves, then it stands still and costs nothing. */
export interface Shot { /** performance.now() */ now: number; dt: number; /** what can be seen, in units of the drawing */ x0: number; x1: number; y0: number; y1: number; /** seconds since it was first seen */ t: number }
export interface DrawHandle { again: () => void; el: () => HTMLCanvasElement | null; /** a place on the glass in units of the drawing */ at: (x: number, y: number) => [number, number] }
/** all pictures of the page that are not ready yet, in the order of the page */
const line: ((slow?: boolean) => Promise<void>)[] = [];
let moved = 0; if (typeof window !== 'undefined') for (const e of ['scroll', 'pointerdown', 'keydown']) window.addEventListener(e, () => { moved = performance.now(); }, { passive: true, capture: true });
/** nothing moves, nobody scrolls: only then something is made for later */
export const rested = async () => { while (performance.now() - moved < 450) await new Promise((r) => setTimeout(r, 120)); await calm(); };
/** the first window stands: now is the time for the others */
export const makeReady = async () => { for (const go of [...line]) await go(true); };
/** where the drawing stands on the canvas: size of a unit in px, left and upper edge. While the camera moves, `to` is the size it will have in the end: nothing is made anew on the way */
export type Place = (W: number, H: number) => [k: number, x: number, y: number, to?: number];
export const Draw = forwardRef<DrawHandle, {
  plates: readonly string[]; /** true = something moves, call again on the next frame */ paint: (g: Pen, s: Shot) => boolean | void; place: Place;
  alt?: string; className?: string; style?: CSSProperties; /** how much of it has to be seen before its time begins */ from?: number; portal?: string; /** it is there from the first moment: no time to make it ready */ first?: boolean; onPoint?: (x: number, y: number) => void;
}>(function Draw({ plates, paint, place, alt, className, style, from = 0.35, portal, first, onPoint }, ref) {
  const cv = useRef<HTMLCanvasElement>(null), f = useRef(paint), p = useRef(place); f.current = paint; p.current = place;
  const st = useRef({ ready: false, seen: false, early: false, begun: 0, id: 0, last: 0, m: [1, 0, 0] as ReturnType<Place> });
  const run = useRef((now: number) => {
    const s = st.current, c = cv.current; s.id = 0; if (!c || !s.ready || !(s.seen || s.early)) return; s.early = false; const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; const w = Math.round(W * d), h = Math.round(H * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d') as Pen, [k, x, y, to = k] = (s.m = p.current(W, H)), ox = Math.round(x * d), oy = Math.round(y * d); g.dpr = to * d; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k * d, 0, 0, k * d, ox, oy); g.imageSmoothingQuality = 'high'; g.globalAlpha = 1;
    const more = f.current(g, { now, dt: Math.min(0.05, s.last ? (now - s.last) / 1000 : 0), x0: -x / k, x1: (W - x) / k, y0: -y / k, y1: (H - y) / k, t: s.begun ? (now - s.begun) / 1000 : 0 }); s.last = more ? now : 0; if (more && s.seen) { moved = now; s.id = requestAnimationFrame(run.current); }
  });
  const again = () => { const s = st.current; if (!s.id) s.id = requestAnimationFrame(run.current); };
  useImperativeHandle(ref, () => ({ again, el: () => cv.current, at: (x, y) => { const b = cv.current!.getBoundingClientRect(), [k, ox, oy] = st.current.m; return [(x - b.left - ox) / k, (y - b.top - oy) / k]; } }));
  useEffect(() => {
    const c = cv.current!, s = st.current; let on = true;
    const io = new IntersectionObserver((l) => { const e = l.at(-1)!; s.seen = e.isIntersecting; if (e.isIntersecting && !s.begun && (e.intersectionRatio >= from || e.intersectionRect.height > innerHeight * 0.4)) s.begun = performance.now(); if (s.seen) again(); }, { threshold: [0, from, 0.6, 1] }); io.observe(c);
    /* The plates come when the visitor is one window away, or in the quiet after the first window, whichever is earlier. Everything a picture needs is made before it can be seen, piece by piece. Whoever is faster gets it at once */
    let begun = false, haste = false; const breathe = (slow: boolean) => (slow && !haste ? rested() : s.seen ? Promise.resolve() : calm()), make = async (slow: boolean) => {
      if (begun || !on) return; begun = true; if (first) await Promise.all([theWay(), ...plates.map((n) => need(n, true))]); else { await theWay(); for (const n of plates) { await breathe(slow); await need(n); } }
      if (!first && !s.seen) { await breathe(slow); const d = Math.min(2, devicePixelRatio || 1), [k] = p.current(c.clientWidth, c.clientHeight); for (const one of rehearse(k * d, (g) => { f.current(g, { now: performance.now(), dt: 0, x0: 0, x1: c.clientWidth / k, y0: 0, y1: c.clientHeight / k, t: 0 }); })) { if (!on) return; await breathe(slow); one(); } }
      if (!on) return; s.ready = true; if (!first && !s.seen) { await breathe(slow); s.early = true; } again();
    }, go = (slow = false) => make(slow).catch(() => { begun = false; });
    const soon = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; soon.disconnect(); haste = true; void go(); }, { rootMargin: '120% 0px' }); soon.observe(c); if (!first) line.push(go);
    const ro = new ResizeObserver(again); ro.observe(c); return () => { on = false; line.splice(line.indexOf(go) >>> 0, 1); io.disconnect(); soon.disconnect(); ro.disconnect(); cancelAnimationFrame(s.id); s.id = 0; };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(again);
  return <canvas ref={cv} className={className} style={style} data-portal={portal} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} onClick={onPoint && ((e) => { const b = e.currentTarget.getBoundingClientRect(), [k, x, y] = st.current.m; onPoint((e.clientX - b.left - x) / k, (e.clientY - b.top - y) / k); })} />;
});
