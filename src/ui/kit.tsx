import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode, type RefObject } from 'react';

/* Small shared pieces for the board and for the projects. One rule for
   everything that can be pressed, no exceptions:
   solid = press · six dots = drag · underline = another place · flat = read. */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { size?: 'l' | 'm' | 's'; quiet?: boolean };
/** solid = press. Black on a light ground, white on a dark one, by itself. `quiet` = the second choice beside it. */
export const Btn = ({ size = 'm', quiet, className = '', ...p }: BtnProps) => <button type="button" className={`k-btn ${className}`} data-size={size} data-quiet={quiet ? '' : undefined} {...p} />;
/** six dots = you can drag this */
export const Grip = ({ className = '' }: { className?: string }) => <i className={`k-grip ${className}`} aria-hidden="true" />;
/** one of a few */
export function Seg<T extends string>({ value, options, onChange, label, className = '' }: { value: T; options: readonly (readonly [T, ReactNode])[]; onChange: (v: T) => void; label: string; className?: string }) {
  return <div className={`k-seg ${className}`} role="group" aria-label={label}>{options.map(([k, t]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}</div>;
}
/** a hard word with its plain meaning right beside it, always visible */
export const Term = ({ children, is }: { children: ReactNode; is: ReactNode }) => <span className="k-term"><b>{children}</b><small>{is}</small></span>;

/** a stroke of a marker, drawn when `on` */
export function Stroke({ d, on, tint = 'red', width = 9, delay = 0, box, className = '', style }: { d: string | string[]; on: boolean; tint?: 'red' | 'green' | 'ink' | 'yellow'; width?: number; delay?: number; box: [number, number]; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`k-stroke ${className}`} data-on={on ? '' : undefined} data-tint={tint} viewBox={`0 0 ${box[0]} ${box[1]}`} aria-hidden="true" style={style}>
      {(Array.isArray(d) ? d : [d]).map((v, k) => (
        <g key={k}>
          <path d={v} pathLength={1} strokeWidth={width} style={{ transitionDelay: on ? `${delay + k * 170}ms` : '0ms' }} />
          <path d={v} pathLength={1} strokeWidth={width * 0.55} transform="translate(1.6 1.4)" style={{ transitionDelay: on ? `${delay + k * 170}ms` : '0ms' }} />
        </g>
      ))}
    </svg>
  );
}

/* ── time and sight ───────────────────────────────────────────────────── */
export const calmMotion = () => typeof matchMedia === 'function' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off');

/** run `f` on every frame while `on` */
export function useLoop(on: boolean, f: (t: number, dt: number) => void) {
  const g = useRef(f); g.current = f;
  useEffect(() => {
    if (!on) return; let id = 0, last = performance.now(); const t0 = last;
    const run = (n: number) => { g.current((n - t0) / 1000, Math.max(0, Math.min(0.05, (n - last) / 1000))); last = n; id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run); return () => cancelAnimationFrame(id);
  }, [on]);
}
/** true while at least `share` of the element (or of the window) is visible: run loops and timers only then */
export function useVisible<T extends Element>(share = 0.35): [RefObject<T | null>, boolean, boolean] {
  const ref = useRef<T>(null), [now, setNow] = useState(false), [ever, setEver] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((l) => { const e = l.at(-1)!, v = e.intersectionRatio >= share || e.intersectionRect.height > innerHeight * share; setNow(v); if (v) setEver(true); }, { threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.75, 1] });
    io.observe(el); return () => io.disconnect();
  }, [share]);
  return [ref, now, ever];
}
/** progress 0..1 of a tall section whose inside is sticky; `into` = how far it has come into the window before that */
export function useSticky<T extends HTMLElement>(f: (t: number, into: number) => void): RefObject<T | null> {
  const ref = useRef<T>(null), g = useRef(f); g.current = f;
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return; let id = 0, last = -1;
    const run = () => { id = 0; const b = el.getBoundingClientRect(), t = Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))), into = Math.max(0, Math.min(1, 1 - b.top / innerHeight)), key = t + into; if (key !== last) { last = key; g.current(t, into); } };
    const on = () => { if (!id) id = requestAnimationFrame(run); };
    run(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return ref;
}
/** wait for a quiet moment: a picture handed to the graphics chip in the middle of a move would be felt */
export const calm = () => new Promise<void>((r) => { const w = window as Window & { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number }; if (w.requestIdleCallback) w.requestIdleCallback(() => r(), { timeout: 400 }); else window.setTimeout(r, 40); });
export async function warmUp(srcs: string[]) { for (const s of srcs) { await calm(); const im = new Image(); im.src = s; try { await im.decode(); } catch { /* it will simply load later */ } } }

/* ── what the visitor did stays for this visit, on the board and inside ──── */
const mem = new Map<string, unknown>(), say = (key: string) => window.dispatchEvent(new CustomEvent('pr:keep', { detail: key }));
export function keep<T>(key: string, v: T): T { mem.set(key, v); try { sessionStorage.setItem(`pr.${key}`, JSON.stringify(v)); } catch { /* private window */ } say(key); return v; }
export function kept<T>(key: string): T | undefined {
  if (mem.has(key)) return mem.get(key) as T;
  try { const s = sessionStorage.getItem(`pr.${key}`); if (s) { const p = JSON.parse(s) as T; mem.set(key, p); return p; } } catch { /* private window */ }
  return undefined;
}
export function forget(key: string) { mem.delete(key); try { sessionStorage.removeItem(`pr.${key}`); } catch { /* private window */ } say(key); }
export function useKept<T>(key: string): T | undefined {
  const [v, set] = useState(() => kept<T>(key));
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent).detail === key) set(kept<T>(key)); }; window.addEventListener('pr:keep', f); return () => window.removeEventListener('pr:keep', f); }, [key]);
  return v;
}

/** follow the hand along a box: f gets 0..1 across and 0..1 down. Works with mouse, finger and pen. */
export function useDrag<T extends HTMLElement>(f: (x: number, y: number, first: boolean) => void) {
  const g = useRef(f); g.current = f;
  const run = useCallback((e: React.PointerEvent<T>) => {
    const el = e.currentTarget;
    if (e.type === 'pointerdown') { if (e.button) return; el.setPointerCapture(e.pointerId); } else if (!el.hasPointerCapture(e.pointerId)) return;
    const b = el.getBoundingClientRect(); g.current(Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)), e.type === 'pointerdown');
  }, []);
  return { onPointerDown: run, onPointerMove: run };
}
