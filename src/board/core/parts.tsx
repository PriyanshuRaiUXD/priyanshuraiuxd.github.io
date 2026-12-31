import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import type { BoardApi, World } from './types';

/* Everything a screen of the BOARD is made of (level 1). Shared small things
   (buttons, grips, loops, memory) come from ui/kit, drawings from ui/ink. */

export const BoardCtx = createContext<BoardApi | null>(null);
export const StopCtx = createContext(0);
/** opens a project; the pressed element is where the drawing starts to fly */
export const OpenCtx = createContext<(slug: string, from?: Element | null) => void>(() => {});

export const useBoard = () => useContext(BoardCtx)!;
export const useOpen = () => useContext(OpenCtx);
export const useView = () => { const e = useBoard(); return useSyncExternalStore(e.subscribe, e.snapshot); };
/** the beat while this screen is on stage; 99 once it is behind us, -1 before */
export function useHere() {
  const e = useBoard(), i = useContext(StopCtx);
  return useSyncExternalStore(e.subscribe, () => { const v = e.view; return v.stop === i ? v.beat : v.stop > i ? 99 : -1; });
}
/** true while the camera stands still at this screen: only then run loops and timers */
export function useAt() {
  const e = useBoard(), i = useContext(StopCtx);
  return useSyncExternalStore(e.subscribe, () => e.view.stop === i && e.view.arrived);
}
/** true from the moment this screen comes into view: start to draw */
export function useNear() {
  const e = useBoard(), i = useContext(StopCtx), now = useSyncExternalStore(e.subscribe, () => e.view.stop === i), [ever, set] = useState(false);
  useEffect(() => { if (now) set(true); }, [now]); return ever;
}
/** the golden line becomes something on this screen: bend((x) => height), x from -720 to 720; bend(null) = straight */
export function useLine() { const e = useBoard(), i = useContext(StopCtx); return useCallback((f: ((x: number) => number) | null) => e.bend(i, f), [e, i]); }
/** a stepper that follows the scroll on the desktop and its own buttons on the phone */
export function useSteps(count: number): [number, (k: number) => void] {
  const e = useBoard(), i = useContext(StopCtx), here = useHere(), [own, setOwn] = useState(0);
  const set = useCallback((k: number) => { if (e.mode === 'camera') e.go(i, k); else setOwn(k); }, [e, i]);
  return [e.mode === 'camera' ? Math.max(0, Math.min(count - 1, here)) : own, set];
}
/** f gets 0..1 while the visitor scrolls through this screen */
export function useProgress(f: (t: number) => void) {
  const e = useBoard(), i = useContext(StopCtx), g = useRef(f); g.current = f;
  useEffect(() => e.onHold(i, (t) => g.current(t)), [e, i]);
}
/* ── placing ──────────────────────────────────────────────────────────── */
export type Placed = { 'data-at': string; style: CSSProperties };
/** <div {...at(88, 120, 700)}>: left, top, width, height in artboard px, turn in degrees.
    On the phone the same element simply stands in the page, in reading order. */
export const at = (x: number, y: number, w?: number, h?: number, r?: number, more?: CSSProperties): Placed => ({
  'data-at': '',
  style: { '--x': x, '--y': y, ...(w === undefined ? {} : { '--w': w }), ...(h === undefined ? {} : { '--h': h }), ...(r === undefined ? {} : { '--r': `${r}deg` }), ...more } as CSSProperties,
});

/* ── words ────────────────────────────────────────────────────────────── */
/** logo and name, small and exact, with one quiet line below. The only way a project shows who it is. */
export function Lockup({ w, line, size = 'm', className = '', ...p }: { w: Pick<World, 'name' | 'Logo'>; line?: ReactNode; size?: 's' | 'm' | 'l'; className?: string } & Partial<Placed>) {
  return <div className={`k-lock ${className}`} data-size={size} {...p}><i aria-hidden="true"><w.Logo /></i><p><b>{w.name}</b>{line && <small>{line}</small>}</p></div>;
}

/* ── the way in ───────────────────────────────────────────────────────── */
/** the way into a project, always at the same place */
export function Into({ slug, children = 'See the whole project', ...p }: { slug: string; children?: ReactNode } & Partial<Placed>) {
  const open = useOpen();
  return <button type="button" className="k-btn b-into" {...p} onClick={(v) => open(slug, v.currentTarget.closest('[data-stop]')?.querySelector(`[data-portal="${slug}"]`))}>{children}</button>;
}
