import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { calmMotion, useLoop } from '../../ui/kit';
import { Lines, paint } from '../../ui/lines';
import { loadNight, night, ringing, type Night } from './data';
import { clamp } from './pen';
import { fetchAll, got, Scene } from './scene';

/** two large stages never hand their plates to the graphics chip at the same moment */
let line: Promise<unknown> = Promise.resolve();
/** a large canvas with a scene of its own. Ask for it at the beginning of every frame */
export function useScene(cv: RefObject<HTMLCanvasElement | null>) {
  const s = useRef<Scene | null>(null), was = useRef('');
  useEffect(() => { let go = true; const L = Lines.on(cv.current!); void fetchAll(); void loadNight().then((n) => { if (!go || !L) return; s.current = new Scene(L, n); const mine = s.current; line = line.then(() => (go ? mine.warm(() => go) : undefined)).catch(() => {}); }).catch(() => {}); return () => { go = false; s.current = null; L?.end(); }; }, [cv]);
  return (): { sc: Scene; W: number; H: number; fresh: boolean } | null => { const c = cv.current, sc = s.current; if (!c || !sc) return null; const W = c.clientWidth, H = c.clientHeight, k = `${W}x${H}`, fresh = k !== was.current; was.current = k; sc.L.size(W, H, Math.min(2, devicePixelRatio || 1)); sc.h.begin(W, H); return { sc, W, H, fresh }; };
}
/** a smaller drawing: it shares its pen with all the others, and is made again only when something in it has changed.
    `step` moves things on and says what it would look like, `draw` draws it */
const scenes = new WeakMap<Lines, Scene>();
export function usePaint(cv: RefObject<HTMLCanvasElement | null>, on: boolean, step: (n: Night, dt: number, T: number) => string, draw: (sc: Scene, W: number, H: number) => void) {
  const was = useRef(''); useEffect(() => { void fetchAll(); }, []);
  useLoop(on, (T, dt) => { const c = cv.current; if (!c || !night) return; const k = step(night, dt, T), d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, key = `${k}|${W}x${H}|${Object.keys(got).length}`; if (key === was.current || !W) return; was.current = key; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } paint(c, (L, w, h) => { let s = scenes.get(L); if (!s) scenes.set(L, (s = new Scene(L, night!))); s.h.begin(w, h); draw(s, w, h); }); });
}
/** alarms light up in 160 ms, and no lamp starts again within a third of a second */
export class Lamps {
  lit = new Map<string, number>(); /** the newest one, and since when its word stands there */ word: string | null = null; private said = -9; private since = new Map<string, number>(); private last = new Map<string, number>();
  step(n: Night, s: number, now: number, dt: number, only?: (tag: string) => boolean) {
    const on = ringing(n, s), calm = calmMotion(); for (const [tag, t] of on) { if (only && !only(tag)) continue; if (this.since.get(tag) !== t) { if (now - (this.last.get(tag) ?? -9) > 0.36) { this.lit.set(tag, calm ? 1 : 0.02); this.last.set(tag, now); } this.since.set(tag, t); if (now - this.said > 0.45) { this.word = tag; this.said = now; } } this.lit.set(tag, calm ? 1 : Math.min(1, (this.lit.get(tag) ?? 0.02) + dt / 0.16)); }
    for (const [tag, g] of this.lit) if (!on.has(tag) || (only && !only(tag))) { const v = calm ? 0 : g - dt / 0.12; if (v <= 0) { this.lit.delete(tag); this.since.delete(tag); } else this.lit.set(tag, clamp(v)); } return this.lit;
  }
}
/** the words of a stage: one text at a time */
export const Words = ({ step, all, className = '' }: { step: number; all: [ReactNode, ReactNode][]; className?: string }) => <div className={`ls-words ${className}`}>{all.map(([a, b], i) => <div key={i} data-on={i === step ? '' : undefined} aria-hidden={i !== step}><h2 className="k-h c-h">{a}</h2><p>{b}</p></div>)}</div>;
/** expert word, plain meaning */
export const tag = (e: HTMLElement, a: number, x: number, y: number, right = false) => { e.style.opacity = a.toFixed(2); if (a > 0.01) e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${right ? '-100%' : '0'},-0.7em)`; };
export const goTo = (el: HTMLElement, t: number) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * t, behavior: calmMotion() ? 'instant' : 'smooth' });
/** a source, right where it is needed */
export const Src = ({ to, children }: { to: string; children: ReactNode }) => <a className="ls-src" href={to} target="_blank" rel="noreferrer">{children}</a>;
/** the page scrolls through a part by itself, for whoever has asked for it. Any touch stops it */
export function useRun(sec: RefObject<HTMLElement | null>, on: boolean, stop: () => void, from: number, to: number, seconds: number) {
  const end = useRef(stop); end.current = stop;
  useEffect(() => {
    if (!on) return; const el = sec.current!, top = el.getBoundingClientRect().top + scrollY, all = el.offsetHeight - innerHeight, t0 = performance.now(), a = clamp((scrollY - top) / all, from, to - 0.01); let id = 0; const halt = () => end.current();
    const run = (now: number) => { const u = a + (Math.max(0, now - t0) / 1000 / seconds) * (to - from); window.scrollTo({ top: top + all * Math.min(to, u), behavior: 'instant' }); if (u >= to) halt(); else id = requestAnimationFrame(run); }; id = requestAnimationFrame(run);
    /* the button that started it stops it, too: its own key press must not do it twice */
    const stop = (e: Event) => { if (!(e.target instanceof Element && e.target.closest('.ls-run, .ls-set') && (e.type === 'touchstart' || (e instanceof KeyboardEvent && /^(Enter| )$/.test(e.key))))) halt(); }, ev = ['wheel', 'touchstart', 'keydown'] as const; ev.forEach((x) => window.addEventListener(x, stop, { passive: true })); return () => { cancelAnimationFrame(id); ev.forEach((x) => window.removeEventListener(x, stop)); };
  }, [on, sec, from, to, seconds]);
}
