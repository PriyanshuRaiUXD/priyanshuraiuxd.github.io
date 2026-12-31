import { useSyncExternalStore } from 'react';

/* Who gets the strip: every window narrower than 600 px, a touch device that is
   held upright and is narrower than 820 px, and a phone held sideways (LOW). A
   small desktop window with a mouse keeps the real board. scripts/postbuild.mjs
   reads ASK. */
const ASK = '(max-width: 599.98px), (max-width: 819.98px) and (orientation: portrait) and (pointer: coarse), (max-height: 499.98px) and (orientation: landscape) and (pointer: coarse)';
/* held sideways: the strip lies on the left, the way to its parts beside it. The inside of a project has room for its wide layout then */
const LOW = '(min-width: 600px) and (max-height: 499.98px) and (orientation: landscape) and (pointer: coarse)';
const on = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
const listen = (f: () => void) => { const m = [ASK, LOW].map((q) => matchMedia(q)); m.forEach((x) => x.addEventListener('change', f)); return () => m.forEach((x) => x.removeEventListener('change', f)); };
/** the strip instead of the board */
export const isStrip = () => on(ASK);
export const useIsStrip = () => useSyncExternalStore(listen, isStrip);
/** a phone held sideways */
export const isLow = () => on(LOW);
export const useLow = () => useSyncExternalStore(listen, isLow);
/** one column, made for the thumb: pages and projects on a phone that is held upright */
export const isPhone = () => on(ASK) && !on(LOW);
export const usePhone = () => useSyncExternalStore(listen, isPhone);
/** while a project unfolds only its first screen is built, the rest follows part by part once it lies flat */
export const opening = { now: false };
