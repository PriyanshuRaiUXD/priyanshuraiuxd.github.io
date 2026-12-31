import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from 'react';
import { calmMotion } from '../../ui/kit';
import { nameOf, paint, rgb } from '../../ui/lines';
import { chain, lying, push, type Run } from './drum';
import './ear.css';

/* the numbers stand in sound.ts, here is what draws them */
export * from './sound';

/* ── the eardrum, drawn ────────────────────────────────────────────────── */
const plates = new Map<string, Run[]>(), asked = new Map<string, Promise<Run[]>>(), chains = new WeakMap<Run[], ReturnType<typeof chain>>(), sides = new WeakMap<Run[], ReturnType<typeof chain>>(), key = (q: number, cut: number) => `${q}/${cut}`;
let pencil: ((g: CanvasRenderingContext2D, runs: Run[], o: import('./engraving').Look) => void) | null = null;
const here = async (q: number, cut: number) => { const m = await import('./engraving'); pencil = m.drawDrum; return m.engrave(q, cut); };
/** the lines of a drawing, always computed beside the page, so that no frame waits. Where that is not possible: here */
export const warm = (q: number, cut = 0) => {
  let p = asked.get(key(q, cut)); if (p) return p;
  p = new Promise<Run[]>((ok) => {
    let w: Worker; try { w = new Worker(new URL('./engrave.worker.ts', import.meta.url), { type: 'module' }); } catch { ok(here(q, cut)); return; }
    w.onmessage = (e: MessageEvent<[Run[], ReturnType<typeof chain>, ReturnType<typeof chain> | null]>) => { chains.set(e.data[0], e.data[1]); if (e.data[2]) sides.set(e.data[0], e.data[2]); w.terminate(); ok(e.data[0]); }; w.onerror = () => { w.terminate(); ok(here(q, cut)); }; w.postMessage([q, cut]);
  }).then((r) => { plates.set(key(q, cut), r); return r; });
  asked.set(key(q, cut), p); return p;
};
/** the same lines for a pen of one's own: as they stand, and lying (their depth in the place of the swing) */
export const linesOf = (runs: Run[]) => ({ up: chains.get(runs) ?? chain(runs), side: sides.get(runs) ?? lying(runs) });

export interface DrumHandle { /** p from -1 (pressed in) to 1 (out) */ show: (p: number) => void }
/** an engraved eardrum. It draws itself when `on` turns true, and swings with `show`.
    Unmirrored it is a right ear, as the doctor sees it. */
export const Drum = forwardRef<DrumHandle, { mirror?: boolean; alt: string; className?: string; style?: CSSProperties; portal?: string; on?: boolean; ms?: number; /** half the width of the drum as a share of the box */ unit?: number; q?: number; /** see `engrave` */ cut?: number; /** it is there completely */ onDone?: () => void }>(function Drum({ mirror, alt, className = '', style, portal, on = true, ms = 1700, unit = 0.315, q = 1, cut = 0, onDone }, ref) {
  const cv = useRef<HTMLCanvasElement>(null), st = useRef({ p: 0, done: 0, key: '' }), mine = key(q, cut);
  const draw = () => {
    const c = cv.current, s = st.current; if (!c || !s.done) return; const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); s.key = ''; }
    const now = `${s.p.toFixed(3)}:${s.done.toFixed(3)}`; if (now === s.key) return; s.key = now;
    const P = plates.get(mine); if (!P) { void warm(q, cut).then(() => { st.current.key = ''; draw(); }); return; }
    const S = w * unit, ink = getComputedStyle(c).color, pen = Math.max(0.62, Math.min(1.5, S / 190));
    if (paint(c, (L) => { const id = nameOf(P); if (!L.has(id)) { const k = chains.get(P) ?? chain(P); L.set(id, k.d, k.n); } L.draw(id, { m: [mirror ? -S : S, 0, 0, S, w / 2, h / 2], color: rgb(ink), p: s.done, thick: pen / S, least: 0.36, ...push(s.p) }); })) return;
    const g = c.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    if (!pencil) { void import('./engraving').then((m) => { pencil = m.drawDrum; st.current.key = ''; draw(); }); return; }
    pencil(g, P, { size: S, x: w / 2, y: h / 2, swing: s.p, done: s.done, mirror, ink, pen });
  };
  useImperativeHandle(ref, () => ({ show: (p) => { st.current.p = p; draw(); } }));
  useEffect(() => { const ro = new ResizeObserver(() => { st.current.key = ''; draw(); }); ro.observe(cv.current!); return () => ro.disconnect(); });
  useEffect(() => {
    if (!on || st.current.done >= 1) return; if (calmMotion() || !ms) { st.current.done = 1; draw(); onDone?.(); return; }
    /* the pen starts when its lines are there */
    let id = 0, t0 = 0, go = true; const run = (t: number) => { if (!t0) t0 = t; const u = Math.min(1, (t - t0) / ms); st.current.done = Math.max(0.001, 1 - (1 - u) ** 1.8); draw(); if (u < 1) id = requestAnimationFrame(run); else onDone?.(); };
    void warm(q, cut).then(() => { if (go) id = requestAnimationFrame(run); }); return () => { go = false; cancelAnimationFrame(id); };
  }, [on]);                                                         // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={cv} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`z-drum ${className}`} style={style} data-portal={portal} />;
});
