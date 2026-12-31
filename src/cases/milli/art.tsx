import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { calm } from '../../ui/kit';
import { Lines, onto } from '../../ui/lines';
import { bring, Pen } from './pen';

/** a drawing in the page. Its plates are fetched when it is one window away. `own` = it moves large, so it gets a pen of its own; everything else shares one. Returns the canvas, `draw` (paint it once more) and whether it is there */
export function useArt(names: string[], f: (p: Pen, W: number, H: number) => void, own = false): [RefObject<HTMLCanvasElement | null>, () => void, boolean] {
  const cv = useRef<HTMLCanvasElement>(null), g = useRef(f), st = useRef({ pen: null as Pen | null, on: false }), [ready, setReady] = useState(false); g.current = f;
  const draw = useCallback(() => {
    const c = cv.current, s = st.current; if (!c || !s.on) return; const W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; if (s.pen) { g.current(s.pen.begin(W, H), W, H); return; }
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); if (x) onto(x, (L) => g.current(new Pen(L), W, H), 'copy');
  }, []);
  useEffect(() => {
    const c = cv.current!, s = st.current; let go = true;
    const io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; io.disconnect(); void (async () => { try { await bring(names); } catch { return; } await calm(); if (!go) return; if (own) { const L = Lines.on(c); if (L) s.pen = new Pen(L); } s.on = true; draw(); setReady(true); })(); }, { rootMargin: '110% 0px' }); io.observe(c);
    const ro = new ResizeObserver(draw); ro.observe(c); return () => { go = false; io.disconnect(); ro.disconnect(); s.pen?.L.end(); s.pen = null; s.on = false; };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps
  return [cv, draw, ready];
}
/** `f` gets the ms since it began, on every frame, until it says true. Returns start and stop */
export function useRun(): [(f: (ms: number) => boolean | void) => void, () => void] {
  const id = useRef(0), stop = useCallback(() => cancelAnimationFrame(id.current), []); useEffect(() => stop, [stop]);
  return [useCallback((f) => { cancelAnimationFrame(id.current); let t0 = 0; const run = (n: number) => { t0 ||= n; if (!f(n - t0)) id.current = requestAnimationFrame(run); }; id.current = requestAnimationFrame(run); }, []), stop];
}
/** somebody is in here with the keyboard. The browser scrolls to whatever gets the focus, and that is no scrolling the page may answer: the hand leads */
export const byKey = (e: Element | null) => { const a = document.activeElement; return !!a && a !== e && !!e?.contains(a) && a.matches(':focus-visible'); };
