import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { calmMotion } from '../../../ui/kit';
import { hm, LOW, TOP } from './data';

/* The parts. Blue is for what can be pressed and is big, red only for crooks and
   what they asked for, gold only for the line, its handles and the finger.
   Every part in every state: Sheet.tsx. */
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** as large as the box it stands in */
export function useBox<T extends HTMLElement>(): [RefObject<T | null>, number, number] {
  const ref = useRef<T>(null), [b, set] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => { const e = ref.current!, f = () => set((o) => (o[0] === e.clientWidth && o[1] === e.clientHeight ? o : [e.clientWidth, e.clientHeight])); f(); const ro = new ResizeObserver(f); ro.observe(e); return () => ro.disconnect(); }, []);
  return [ref, b[0], b[1]];
}
/** a number on its way: `put` gets every step, `ease` says how, and it starts again from where it is */
function useRun(to: number, ms: number, ease: (u: number) => number, whole?: boolean): number {
  const [v, set] = useState(to), at = useRef(to);
  useEffect(() => {
    const from = at.current, put = (n: number) => { at.current = n; set(n); }; if (from === to) return; if (!ms || calmMotion()) { put(to); return; }
    let id = 0; const t0 = performance.now(), step = (t: number) => { const u = Math.min(1, Math.max(0, (t - t0) / ms)), n = from + (to - from) * ease(u); put(u === 1 ? to : whole ? Math.round(n) : n); if (u < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [to, ms]);                                                     // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}
/** a number that glides to its next place, and can turn round on the way */
export const useGlide = (to: number, ms: number, slow?: boolean) => useRun(to, ms, slow ? (u) => u * u * (3 - 2 * u) : (u) => 1 - (1 - u) ** 3);
/** the clock runs when time passes, otherwise it is where it is. In the tries the day stands beside it, and when many days pass only the day runs */
export function Clock({ time, ms, day }: { time: number; ms: number; day?: (minutes: number) => string }) {
  const was = useRef(time), far = useRef(false); if (was.current !== time) { far.current = Math.abs(time - was.current) >= 1440; was.current = time; }
  const now = useRun(time, ms, (u) => u * u * (3 - 2 * u), true); return <><time className="n-clock">{hm(far.current ? time : now)}</time>{day && <span>{day(now)}</span>}</>;
}

/** the payment itself: closed eyes = it sleeps, open = it asks */
export const Eyes = ({ open, className, style }: { open?: boolean; className?: string; style?: CSSProperties }) => (
  <svg className={cx('n-eyes', className)} style={style} data-open={open ? '' : undefined} viewBox="0 0 44 30" aria-hidden="true"><rect width="44" height="30" rx="15" /><path d="M10.500 13.500a4.400 4.400 0 0 0 8.800 0M24.700 13.500a4.400 4.400 0 0 0 8.800 0" /><path d="M14.900 12.200v4.800M29.100 12.200v4.800" /></svg>
);
const PRINT = 'M11 37C8.500 32 7.500 27.500 7.500 23.500a16.500 16.500 0 0 1 33 0c0 3.500-.4 7-1.300 10.500M16.300 41c-2.700-6-3.800-11.500-3.800-17.500a11.500 11.500 0 0 1 23 0c0 5.500-.7 10.500-2.300 15.500M22 43.500c-3-6.500-4.500-13-4.500-20a6.500 6.500 0 0 1 13 0c0 6.500-.9 12.500-3 18.500M24 23.500c0 6.500 1 12 3 17M12 9.500A20 20 0 0 1 36 9.500';
/** the finger is read: gold rises in 600 ms, and with it the money goes out */
export const Print = ({ on }: { on: boolean }) => <svg className="n-print" data-on={on ? '' : undefined} viewBox="0 0 48 48" aria-hidden="true"><path d={PRINT} /><path d={PRINT} /></svg>;

/** a small second choice: the same ink as every word, underlined */
export const Quiet = ({ className, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" className={cx('n-quiet', className)} {...p} />;
/** who gets the money: a dashed ring = new, a closed one = known */
export const Ring = ({ children, known }: { children: ReactNode; known?: boolean }) => <i className="n-ring" data-known={known ? '' : undefined} aria-hidden="true">{children}</i>;
/** money, large: the sign is smaller than the number */
export const Sum = ({ children }: { children: string }) => <p className="n-sum k-h">{children.slice(0, -2)}<i>{children.slice(-1)}</i></p>;
export function Seg<T extends string | number | boolean>({ value, options, onChange, label }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; label: string }) {
  return <div className="n-seg" role="group" aria-label={label}>{options.map(([k, t]) => <button type="button" key={t} aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}</div>;
}
/** the golden button that leads the night on. It sits on the line */
export const Gold = ({ className, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" className={cx('nn n-gold', className)} {...p} />;

/* ── the pair ────────────────────────────────────────────────────────────
   Always the same two elements: a waits or takes back, b goes on. Only their
   places change: big, small, left and right half, bed (a has become the place
   where the payment sleeps), string (a is the track with the golden ring) or
   away. Everything glides between them and can turn round halfway. */
export type PairState = 'wait' | 'pay' | 'call' | 'morning' | 'offline' | 'short' | 'bed' | 'away' | /** try 3: it sleeps at the other end */ 'back' | /** try 4: it hangs on a string */ 'string' | /** pulled */ 'still' | /** the other end, on a string */ 'hold' | /** the same, the string is off */ 'give' | /** the other end waits */ 'held';
export type Lang = 'en' | 'de';
type Slot = 'big' | 'small' | 'left' | 'right' | 'bed' | 'away' | 'string';
const SLOTS: Record<PairState, [Slot, Slot]> = { wait: ['big', 'small'], pay: ['small', 'big'], call: ['big', 'small'], morning: ['right', 'left'], offline: ['small', 'big'], short: ['big', 'small'], bed: ['bed', 'away'], away: ['away', 'away'], back: ['big', 'small'], string: ['string', 'small'], still: ['away', 'small'], hold: ['big', 'small'], give: ['small', 'big'], held: ['away', 'small'] };
/** [a, line below it, b, what stands before and behind b while it is small]. The dates below `string` and `hold` come from outside (`when`) */
const WORDS: Record<Lang, Record<'pair' | Exclude<PairState, 'wait' | 'pay' | 'bed' | 'away'>, [string, string, string, string?, string?]>> = {
  en: { pair: ['Not now', 'ask me tomorrow at 8:00', 'Send', '', ' anyway'], call: ['Hang up', '', 'Go on without hanging up'], morning: ['No, take it back', '', 'Yes, send it'], offline: ['Not now', '', 'Try again'], short: ['Ask again tomorrow', '', 'No, take it back'], back: ['Take it back', '', 'Done'], string: ['Pull it back', '', 'Done'], still: ['Pull it back', '', 'Let it go'], hold: ['Not now', '', 'Give it back'], give: ['Give it back', '', 'Send'], held: ['Not now', '', 'Give it back'] },
  de: { pair: ['Jetzt nicht', 'morgen um 8:00 fragen', 'senden', 'Trotzdem ', ''], call: ['Auflegen', '', 'Weiter, ohne aufzulegen'], morning: ['Nein, zurückholen', '', 'Ja, senden'], offline: ['Jetzt nicht', '', 'Noch einmal versuchen'], short: ['Morgen wieder fragen', '', 'Nein, zurückholen'], back: ['Zurückholen', '', 'Fertig'], string: ['Zurückziehen', '', 'Fertig'], still: ['Zurückziehen', '', 'Loslassen'], hold: ['Jetzt nicht', '', 'Zurückgeben'], give: ['Zurückgeben', '', 'Senden'], held: ['Jetzt nicht', '', 'Zurückgeben'] },
};
/** the first 40 px the ring runs free and the string gets tight. Then the hand resists: the ring moves half as far as the finger. `pull` = 0 to 1 = 150 px of the finger */
export const FULL = 150, FREE = 40, ring = (pull: number) => { const f = pull * FULL; return f < FREE ? f : FREE + (f - FREE) / 2; };
export function Pair({ state, lang = 'en', press, print = false, onPress, still, when, pull = 0, side = 'right', onPull }: { state: PairState; lang?: Lang; press?: 'a' | 'b' | null; print?: boolean; onPress?: (b: 'a' | 'b') => void; /** shown only, not to be pressed */ still?: boolean; /** "until 4 February", below the big one */ when?: string; pull?: number; /** where the string comes in */ side?: 'left' | 'right'; /** the ring is moved, `done` = let go */ onPull?: (pull: number, done?: boolean) => void }) {
  const last = useRef<keyof (typeof WORDS)['en']>('pair'), key = state === 'wait' || state === 'pay' ? 'pair' : state === 'bed' || state === 'away' ? last.current : state; last.current = key;
  const [A, B] = SLOTS[state], w = WORDS[lang][key], under = when ?? w[1], out = (x: Slot) => x === 'bed' || x === 'away', long = (t: string) => (t.length > 13 ? '' : undefined);
  const tie = A === 'string', from = useRef<{ x: number; k: number; far: number; on: boolean } | null>(null), way = (e: PointerEvent) => { const f = from.current!, d = (f.x - e.clientX) / f.k; f.far = Math.max(f.far, Math.abs(d)); return Math.max(0, Math.min(1, (side === 'right' ? d : -d) / FULL)); };
  const down = (e: PointerEvent<HTMLElement>) => { if (!tie || e.button) return; const t = e.currentTarget; t.setPointerCapture(e.pointerId); from.current = { x: e.clientX, k: t.getBoundingClientRect().width / (t.offsetWidth || 1), far: 0, on: true }; };
  const move = (e: PointerEvent<HTMLElement>) => { const f = from.current; if (!f?.on || !tie) return; const n = way(e); if (n === 1) f.on = false; onPull?.(n, n === 1); };
  const up = (e: PointerEvent<HTMLElement>) => { const f = from.current; if (!f?.on) return; f.on = false; const n = e.type === 'pointercancel' ? 0 : way(e); if (f.far > 4) onPull?.(n, true); };
  /* a press on the ring does the whole pull, a drag that has ended is no press */
  const go = (b: 'a' | 'b') => () => { const far = b === 'a' ? from.current?.far ?? 0 : 0; from.current = null; if (!print && far <= 4) onPress?.(b); };
  return (
    <div className="nn n-pairbox"><div className="n-pair" data-print={print ? '' : undefined} data-side={side} role="group" aria-label={lang === 'de' ? 'Zwei Knöpfe' : 'Two buttons'} lang={lang} inert={still || undefined}>
      <button type="button" data-b="a" data-slot={A} data-long={long(w[0])} data-down={press === 'a' ? '' : undefined} inert={out(A)} onClick={go('a')} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ '--tug': ring(pull), '--pale': tie ? 1 - Math.min(1, ring(pull) / 80) : undefined } as CSSProperties}><b key={w[0]}>{w[0]}</b>{under && <small>{under}</small>}{(state === 'string' || state === 'still') && <i className="n-pull" aria-hidden="true" />}</button>
      <button type="button" data-b="b" data-slot={B} data-long={long(w[2])} data-down={press === 'b' ? '' : undefined} inert={out(B)} onClick={go('b')}><b key={w[2]}>{w[3] !== undefined ? <><i>{w[3]}</i><span>{w[2]}</span><i>{w[4]}</i></> : w[2]}</b></button>
      <Print on={print} />
    </div></div>
  );
}

/** the golden handle. It can be pulled, or moved with the keys */
export function Handle({ value, text, y, x, step, off, hint, wide, low = LOW, label = 'Not now is the big button', onPull }: { value: number; /** what happens from the line on */ label?: string; /** how far down it goes */ low?: number; text: string; x: number; y: number; /** pixels for one step */ step: number; off?: boolean; hint?: string; wide?: boolean; onPull: (n: number) => void }) {
  const from = useRef<[number, number] | null>(null), [held, hold] = useState(false);
  const down = (e: PointerEvent<HTMLElement>) => { if (off || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientY, value]; hold(true); };
  const move = (e: PointerEvent<HTMLElement>) => { const f = from.current; if (!f) return; const k = e.currentTarget.getBoundingClientRect().height / (e.currentTarget.offsetHeight || 1); onPull(f[1] + (f[0] - e.clientY) / (step * k)); };
  const up = () => { from.current = null; hold(false); };
  const keys = (e: KeyboardEvent) => { const n = ({ ArrowUp: value + 1, ArrowRight: value + 1, ArrowDown: value - 1, ArrowLeft: value - 1, PageUp: value + 5, PageDown: value - 5, Home: TOP, End: low } as Record<string, number>)[e.key]; if (n === undefined) return; e.preventDefault(); if (!off) onPull(n); };
  return (
    <div className="n-handle" style={{ transform: `translate(${x}px,${y}px)` }} data-held={held ? '' : undefined} data-wide={wide ? '' : undefined}>
      {hint && <span className="n-hint" aria-hidden="true">{hint}</span>}
      <div role="slider" tabIndex={0} aria-label={`The line: from which number on ${label}`} aria-orientation="vertical" aria-valuemin={low} aria-valuemax={TOP} aria-valuenow={value} aria-valuetext={text} aria-disabled={off || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}>
        <svg viewBox="0 0 16 58" aria-hidden="true"><path d="M3 7l5-5 5 5M3 51l5 5 5-5" /></svg>{value}
      </div>
    </div>
  );
}
