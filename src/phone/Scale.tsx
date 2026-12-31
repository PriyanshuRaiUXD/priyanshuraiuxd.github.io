import { useEffect, useLayoutEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import './scale.css';

/* THE SCALE UNDER THE THUMB: the one control of the phone. A long ruler runs
   below a golden needle that stands still. It is a real scroll box, so it has
   the swing of the phone itself, and the page still scrolls up and down on it.
   How high its ticks are says what waits there. */
export function Scale({ value, count, onChange, high, gap = 3, every = 2, label, text, children, side, className = '' }: {
  /** 1 to count */ value: number; count: number; onChange: (v: number) => void;
  /** half the height of a tick in px (4 to 30), for a value */ high: (v: number) => number;
  /** px between two values, and a tick at every n-th */ gap?: number; every?: number;
  label: string; /** what a screen reader says for the value */ text: string; /** what stands above the needle */ children: ReactNode; /** one small button beside it */ side?: ReactNode; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null), said = useRef(value), hand = useRef<{ x: number; s: number } | null>(null), long = (count - 1) * gap;
  const d = useMemo(() => { let s = ''; for (let v = 1; v <= count; v += every) { const h = high(v); s += `M${((v - 1) * gap).toFixed(1)} ${(32 - h).toFixed(1)}V${(32 + h).toFixed(1)}`; } return s; }, [count, every, gap, high]);
  const to = (v: number) => { const n = Math.max(1, Math.min(count, Math.round(v))); box.current!.scrollLeft = (n - 1) * gap; if (n !== said.current) { said.current = n; onChange(n); } };
  /* somebody else changed the value: the ruler follows */
  useLayoutEffect(() => { if (value !== said.current || !box.current!.dataset.set) { box.current!.dataset.set = '1'; said.current = value; box.current!.scrollLeft = (value - 1) * gap; } }, [value, gap]);
  useEffect(() => { const el = box.current!, f = () => { const v = Math.max(1, Math.min(count, 1 + Math.round(el.scrollLeft / gap))); if (v !== said.current) { said.current = v; onChange(v); } }; el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f); }, [count, gap, onChange]);
  const key = (e: KeyboardEvent) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 20, PageDown: -20 }[e.key]; if (k) { e.preventDefault(); to(said.current + k); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); to(e.key === 'Home' ? 1 : count); } };
  /* fingers scroll it by themselves, a mouse drags it */
  const mouse = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse') return; const el = e.currentTarget; if (e.type === 'pointerdown') { el.setPointerCapture(e.pointerId); hand.current = { x: e.clientX, s: el.scrollLeft }; } else if (e.type === 'pointermove') { if (hand.current) el.scrollLeft = hand.current.s - (e.clientX - hand.current.x); } else hand.current = null; };
  return (
    <div className={`p-scale ${className}`}>
      <div className="p-scale-v">{children}</div>{side && <div className="p-scale-x">{side}</div>}
      <div className="p-scale-r"><div ref={box} className="p-scale-b" role="slider" tabIndex={0} aria-label={label} aria-orientation="horizontal" aria-valuemin={1} aria-valuemax={count} aria-valuenow={value} aria-valuetext={text} onKeyDown={key} onPointerDown={mouse} onPointerMove={mouse} onPointerUp={mouse} onPointerCancel={mouse}><svg width={long} height={64} aria-hidden="true"><path d={d} /></svg></div><i data-needle="" aria-hidden="true" /></div>
    </div>
  );
}
