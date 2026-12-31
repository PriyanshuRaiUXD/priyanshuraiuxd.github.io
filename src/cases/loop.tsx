import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type PointerEvent as Ptr, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { calm, calmMotion } from '../ui/kit';
import './loop.css';

/* THE SHORT WAY AND ITS LOOPS. The golden line is the way through a project and
   runs straight. Whatever goes deeper hangs on it as a small loop of the same
   line, with a question and the time it costs. Pull the loop (or press it) and
   the line makes a detour: down along the edge of the deeper part, and on from
   its end. Let go, and it is straight again. What the eye is on never moves.
   The page is not longer by a closed loop than by one line, and what is inside
   is not even loaded before somebody comes near. */

const Y = 2, REST = 48, HALF = 14, TURN = 26, PULL = 46;
/** the line with its loop: comes in, falls, crosses itself, goes on. `L` = how far the loop hangs down, `dx` = how far the hand has pulled it aside */
const string = (x0: number, W: number, cx: number, L: number, dx = 0) => {
  const w = HALF * Math.min(1, Math.sqrt(REST / Math.max(12, L))), b = cx + dx, m = cx + dx * 0.5, n = (v: number) => v.toFixed(1);
  return `M${n(x0)} ${Y}H${n(cx - 40)}C${n(cx - 16)} ${Y} ${n(m + w)} ${n(L * 0.2)} ${n(m + w + dx * 0.2)} ${n(L * 0.62)}C${n(b + w)} ${n(L * 0.92)} ${n(b + w * 0.55)} ${n(L)} ${n(b)} ${n(L)}C${n(b - w * 0.55)} ${n(L)} ${n(b - w)} ${n(L * 0.92)} ${n(m - w + dx * 0.2)} ${n(L * 0.62)}C${n(m - w)} ${n(L * 0.2)} ${n(cx + 16)} ${Y} ${n(cx + 40)} ${Y}H${n(W)}`;
};
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

/* ── who is open: for the bar at the top, for addresses with a # and for the way back ── */
interface Knot { id: string; parts: string[]; open: (then?: () => void) => void; shut: () => void }
const all = new Map<string, Knot>();
export const letGo = (id: string) => all.get(id)?.shut();
/** the loop that lies under the middle of the window */
export function loopHere(): string | null { for (const e of document.querySelectorAll<HTMLElement>('.c-loop-deep')) { const b = e.getBoundingClientRect(); if (b.top < innerHeight * 0.45 && b.bottom > innerHeight * 0.55) return e.dataset.loop!; } return null; }
/** go to a part by its name, even if it lies in a closed loop */
export function goTo(part: string, how: ScrollBehavior = 'instant') {
  /* whatever changes its height when somebody passes by does it now, before the way is measured */
  window.dispatchEvent(new CustomEvent('pr:go', { detail: part }));
  const to = () => document.getElementById(part)?.scrollIntoView({ behavior: how }); if (document.getElementById(part)) { to(); return true; }
  for (const k of all.values()) if (k.parts.includes(part) || k.id === part) { k.open(() => { let n = 0; const wait = () => { if (document.getElementById(part) || n++ > 60) to(); else requestAnimationFrame(wait); }; wait(); }); return true; }
  return false;
}
/** the address asks for a part (/case/zeiss#tries): wait until it is there, unless the visitor has already begun to scroll */
export function useAsked(ready: boolean) {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1)); if (!ready || !id || id === 'top') return; let on = true, n = 0; const stop = () => { on = false; };
    ['wheel', 'touchstart', 'keydown'].forEach((k) => window.addEventListener(k, stop, { once: true, passive: true })); const t = window.setInterval(() => { if (!on || n++ > 40 || goTo(id)) window.clearInterval(t); }, 100);
    return () => { on = false; window.clearInterval(t); ['wheel', 'touchstart', 'keydown'].forEach((k) => window.removeEventListener(k, stop)); };
  }, [ready]);
}
interface Mem { loops?: string[]; y?: number }
const past = (): Mem => (history.state as Mem | null) ?? {};
const note = (id: string, on: boolean) => { try { const l = (past().loops ?? []).filter((x) => x !== id); history.replaceState({ ...past(), loops: on ? [...l, id] : l }, ''); } catch { /* too many changes: the next one counts */ } };

type Part = ComponentType<Record<never, never>>;
export function Loop({ id, ask, time, load, parts = [] }: {
  /** short name, also the address: /case/zeiss#loop-hear */ id: string;
  /** a question somebody curious would ask */ ask: ReactNode;
  /** what it costs, honestly: "40 seconds" */ time: string;
  /** the deeper part, fetched when the visitor comes near */ load: () => Promise<{ default: Part }>;
  /** ids of the parts inside, so that an address finds them */ parts?: string[];
}) {
  const [Deep, setDeep] = useState<Part | null>(null), [open, setOpen] = useState(false), [held, setHeld] = useState(false);
  const box = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), knot = useRef<HTMLElement>(null), line = useRef<SVGPathElement>(null), turn = useRef<SVGPathElement>(null), svg = useRef<SVGSVGElement>(null), way = useRef<HTMLElement>(null), edge = useRef<HTMLElement>(null), out = useRef<SVGPathElement>(null), deep = useRef<HTMLDivElement>(null);
  const at = useRef({ W: 0, cx: 0, x: 0, L: REST, v: 0, dx: 0, raf: 0 }), state = useRef({ open: false, busy: false }), hand = useRef<{ x: number; y: number; far: boolean } | null>(null);
  const name = `loop-${id}`, got = useRef<Promise<Part> | null>(null);

  const bring = useCallback(() => (got.current ??= load().then((m) => { setDeep(() => m.default); return m.default; }, (e) => { got.current = null; throw e; })), [load]);
  /* fetched in a quiet moment, one window before it can be pressed */
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { io.disconnect(); void calm().then(bring).catch(() => {}); } }, { rootMargin: '90% 0px' }); io.observe(box.current!); return () => io.disconnect(); }, [bring]);

  /* ── the line ── */
  const draw = useCallback(() => { const a = at.current; line.current?.setAttribute('d', string(a.x - TURN, a.W, a.cx, a.L, a.dx)); }, []);
  useLayoutEffect(() => {
    const fit = () => {
      const a = at.current, b = row.current!.getBoundingClientRect(), k = knot.current!.getBoundingClientRect(); a.W = b.width; a.cx = k.left - b.left + k.width / 2; a.x = edge.current!.getBoundingClientRect().left - b.left; if (way.current) way.current.style.top = `${Y + TURN - b.height}px`; 
      svg.current!.setAttribute('width', String(a.W)); turn.current!.setAttribute('d', `M0 ${Y}H${a.x - TURN}Q${a.x} ${Y} ${a.x} ${Y + TURN}`); svg.current!.querySelector('.c-loop-in')!.setAttribute('d', `M0 ${Y}H${a.x - TURN + 0.5}`); out.current?.setAttribute('d', `M${a.x} 0V8Q${a.x} ${8 + TURN} ${a.x + TURN} ${8 + TURN}H${a.W}`); draw();
    }; fit(); const ro = new ResizeObserver(fit); ro.observe(row.current!); ro.observe(btn.current!); return () => ro.disconnect();
  }, [draw, open]);
  /** the loop swings back to where it hangs, like a thread that somebody let go of */
  const swing = useCallback((from?: number, speed = 0) => {
    const a = at.current; cancelAnimationFrame(a.raf); if (from !== undefined) a.L = from; a.v = speed; if (calmMotion()) { a.L = REST; a.dx = 0; draw(); return; } let last = performance.now();
    const run = (now: number) => { let t = Math.min(0.032, (now - last) / 1000); last = now; for (; t > 0; t -= 0.008) { const s = Math.min(0.008, t); a.v += ((REST - a.L) * 420 - a.v * 17) * s; a.L += a.v * s; a.dx *= Math.exp(-16 * s); } draw(); if (Math.abs(a.L - REST) + Math.abs(a.v) * 0.02 + Math.abs(a.dx) > 0.15) a.raf = requestAnimationFrame(run); else { a.L = REST; a.dx = 0; draw(); } }; a.raf = requestAnimationFrame(run);
  }, [draw]);
  useEffect(() => () => cancelAnimationFrame(at.current.raf), []);

  /** what stands below this line and can be seen right now */
  const below = () => { const l: HTMLElement[] = []; for (let e = box.current!.nextElementSibling as HTMLElement | null; e; e = e.nextElementSibling as HTMLElement | null) { if (e.getBoundingClientRect().top > innerHeight) break; l.push(e); } return l; };
  const inside = () => [...(deep.current?.querySelector('.c-loop-c')?.children ?? [])].filter((e): e is HTMLElement => { const b = e.getBoundingClientRect(); return e instanceof HTMLElement && b.bottom > 0 && b.top < innerHeight; });
  const fade = (l: HTMLElement[], to: 0 | 1, ms: number, y: number, wait = 0) => Promise.all(l.map((e) => { const a = [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${y}px)` }]; return e.animate(to ? a.reverse() : a, { duration: ms, delay: wait, easing: to ? EASE : 'ease-in', fill: to ? 'backwards' : 'forwards' }).finished.catch(() => {}); }));
  /** the row stays exactly where it is on the glass */
  const keepAt = (y: number) => { const d = row.current!.getBoundingClientRect().top - y; if (Math.abs(d) > 0.5) window.scrollBy({ top: d, behavior: 'instant' }); };

  const pull = useCallback((then?: () => void) => {
    const s = state.current; if (s.open || s.busy) { if (s.open) then?.(); return; } s.busy = true; setHeld(true);
    void (async () => {
      const still = calmMotion() || !!then; try { await bring(); } catch { s.busy = false; setHeld(false); swing(); return; }
      const y = row.current!.getBoundingClientRect().top, gone = below(); if (!still) await fade(gone, 0, 150, 18);
      s.open = true; flushSync(() => { setOpen(true); setHeld(false); }); keepAt(y); note(name, true); gone.forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
      if (!still) {
        const l = line.current!, len = l.getTotalLength(), V = Math.max(0, innerHeight - y), H = way.current!.offsetHeight;
        l.style.visibility = 'visible'; void l.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len }], { duration: 420, easing: EASE }).finished.catch(() => {}).then(() => { l.style.visibility = ''; });
        way.current!.animate([{ transform: 'scaleY(0)' }, { transform: `scaleY(${Math.min(1, V / Math.max(1, H))})` }], { duration: 520, delay: 90, easing: EASE, fill: 'backwards' }); void fade(inside(), 1, 380, -14, 60);
      }
      s.busy = false; then?.();
    })();
  }, [bring, name, swing]);
  const shut = useCallback(() => {
    const s = state.current; if (!s.open || s.busy) return; s.busy = true;
    void (async () => {
      const still = calmMotion(), top = row.current!.getBoundingClientRect().top, seen = top > 50 && top < innerHeight - 90; if (!still) await fade(inside(), 0, 130, -10);
      s.open = false; flushSync(() => setOpen(false)); keepAt(seen ? top : Math.min(300, innerHeight * 0.34)); note(name, false); btn.current?.focus({ preventScroll: true });
      if (!still) { const l = line.current!, len = l.getTotalLength(); l.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: 460, easing: EASE }); swing(REST + 34, 260); void fade(below(), 1, 380, 14, 40); }
      s.busy = false;
    })();
  }, [name, swing]);

  useEffect(() => {
    const k: Knot = { id: name, parts, open: pull, shut }; all.set(name, k);
    /* back on this page: what was open is open again, and then the old place on the page exists again */
    const m = past(); if (m.loops?.includes(name) && !state.current.open) { const y = m.y ?? 0; pull(() => requestAnimationFrame(() => { if (Math.abs(scrollY - y) > 4) window.scrollTo(0, y); })); }
    return () => { if (all.get(name) === k) all.delete(name); };
  }, [name, pull, shut]);                                           // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the hand: pull it down, let it go. A finger scrolls instead, there it is a press ── */
  const down = (e: Ptr) => { if (open || e.pointerType === 'touch' || e.button) return; hand.current = { x: e.clientX, y: e.clientY, far: false }; cancelAnimationFrame(at.current.raf); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: Ptr) => { const h = hand.current; if (!h) return; const a = at.current, dy = e.clientY - h.y, dx = e.clientX - h.x; if (Math.hypot(dx, dy) > 5) h.far = true; a.L = REST + (dy > 0 ? 130 * (1 - Math.exp(-dy / 130)) : dy * 0.3); a.dx = 60 * Math.tanh(dx / 110); draw(); if (dy > PULL) { hand.current = null; tug.current = true; pull(); } };
  const tug = useRef(false), up = () => { const h = hand.current; if (!h) return; hand.current = null; tug.current = h.far; swing(); };
  const press = () => { if (tug.current) { tug.current = false; return; } if (state.current.open) shut(); else { if (!calmMotion()) { cancelAnimationFrame(at.current.raf); const a = at.current, t0 = performance.now(), L0 = a.L; const f = (n: number) => { const k = Math.min(1, (n - t0) / 150); a.L = L0 + 26 * (1 - (1 - k) ** 3); draw(); if (k < 1) a.raf = requestAnimationFrame(f); }; a.raf = requestAnimationFrame(f); } pull(); } };

  return (
    <section ref={box} id={name} className="c-loop" data-open={open ? '' : undefined} data-held={held ? '' : undefined}>
      <div ref={row} className="c-loop-row"><i ref={edge} className="c-loop-x" aria-hidden="true" />
        <svg ref={svg} className="c-loop-line" height="100" aria-hidden="true"><path className="c-loop-in" /><path ref={line} className="c-loop-s" /><path ref={turn} className="c-loop-t" /></svg>
        <button ref={btn} type="button" className="c-loop-b" aria-expanded={open} aria-controls={open ? `${name}-in` : undefined} onClick={press} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !open && !hand.current && !calmMotion()) swing(undefined, 150); }}>
          <i ref={knot} aria-hidden="true" /><span className="k-h">{ask}</span><small>{open ? 'Close' : `Open (${time})`}</small>
        </button>
      </div>
      {open && Deep && <div ref={deep} id={`${name}-in`} className="c-loop-deep" data-loop={name} role="region" aria-label={typeof ask === 'string' ? ask : undefined}>
        <i ref={way} className="c-loop-way" aria-hidden="true" />
        <div className="c-loop-c"><Deep /></div>
        <svg className="c-loop-out" height="40" aria-hidden="true"><path ref={out} /></svg>
      </div>}
    </section>
  );
}
