import { useRef, useSyncExternalStore } from 'react';
import { TONES } from './sound';

/* ONE sound for the whole page. What the visitor turned in the first window is
   what every screen further down shows, until the last one. The page does
   itself what it talks about. On the page it has one name, too: sound 1 to 320. */
/** where the control stands when the page opens */
export const FIRST = 200;
let tone = FIRST, hand = 0; const who = new Set<() => void>(), hear = (f: () => void) => { who.add(f); return () => { who.delete(f); }; };
export const toneNow = () => tone;
/** the page itself moves the sound */
export const setTone = (t: number) => { const n = Math.max(1, Math.min(TONES, Math.round(t))); if (n === tone || !Number.isFinite(n)) return; tone = n; who.forEach((f) => f()); };
/** a hand moves the sound */
export const turn = (t: number) => { hand++; setTone(t); };
/** how often a hand has moved it: 0 = nobody has touched it yet */
export const turned = () => hand;
/** without React, for what has to follow the hand in the same moment */
export const onTone = hear;
export const useTone = () => useSyncExternalStore(hear, toneNow);
/** the same for a part that can be far away: it stops listening while nobody sees it, and has the right sound as soon as somebody does */
export const useToneWhile = (on: boolean) => { const last = useRef(tone); return useSyncExternalStore(hear, () => (on ? (last.current = tone) : last.current)); };
/** the page has been opened again: everything as it was found */
export const fresh = () => { tone = FIRST; hand = 0; };
