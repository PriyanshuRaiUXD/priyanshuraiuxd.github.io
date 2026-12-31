import './ink.css';
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { calmMotion } from './kit';
import { inkInto } from './lines';

/* Drawings that draw themselves. A plate is a file full of pen strokes in the
   order somebody would draw them (format: ../../../draw/FORMAT.md). About forty
   pens work at the same time. The graphics chip draws them (lines.ts); where
   there is none, canvas 2D adds the few new pieces of line on every frame. */

export interface PlateLabel { id: string; x: number; y: number; tx: number; ty: number; a: 'l' | 'r'; t: string; p?: string; at: number }
export interface PlateFile { w: number; h: number; g: string[]; s: number[][]; l?: PlateLabel[] }
export interface Stroke { pen: number; g: number; p: Float32Array; t0: number; t1: number; u: number }
export interface Plate { w: number; h: number; g: string[]; l: PlateLabel[]; s: Stroke[] }
export const PEN = [0.5, 0.75, 1.15, 1.7];
const PENS_AT_ONCE = 40;

export function prepare(f: PlateFile): Plate {
  const s: Stroke[] = [], len: number[] = []; let total = 0;
  for (const r of f.s) {
    const q: number[] = [r[2]! / 10, r[3]! / 10]; let x = r[2]!, y = r[3]!;
    for (let j = 4; j < r.length; j += 2) { x += r[j]!; y += r[j + 1]!; q.push(x / 10, y / 10); }
    /* the points are connected by a curve, cut into short straight pieces */
    const out: number[] = [q[0]!, q[1]!], n = q.length / 2, at = (i: number) => [q[i * 2]!, q[i * 2 + 1]!] as const;
    if (n < 3) out.push(...q.slice(2)); else {
      let a = at(0); for (let i = 1; i < n - 1; i++) { const c = at(i), e = at(i + 1), b = i === n - 2 ? e : ([(c[0] + e[0]) / 2, (c[1] + e[1]) / 2] as const), k = Math.max(1, Math.min(10, Math.round((Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1])) / 5))); for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; out.push(v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]); } a = b; }
    }
    let l = 0; for (let i = 2; i < out.length; i += 2) l += Math.hypot(out[i]! - out[i - 2]!, out[i + 1]! - out[i - 1]!);
    len.push(l + 6); total += l + 6; s.push({ pen: r[0]!, g: r[1]!, p: new Float32Array(out), t0: 0, t1: 0, u: 0 });
  }
  let c = 0; s.forEach((k, i) => { k.t0 = (c / total) * 0.93; k.t1 = Math.min(1, k.t0 + Math.max(0.012, Math.min(0.07, (len[i]! / total) * PENS_AT_ONCE))); c += len[i]!; });
  return { w: f.w, h: f.h, g: f.g, l: f.l ?? [], s };
}
/** forty pens draw what is new since the last call, up to p = 0..1. Every stroke remembers how far it is. */
export function penTo(g: CanvasRenderingContext2D, strokes: Stroke[], p: number, least = 0.4, thick = 1) {
  const path = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], used = [false, false, false, false]; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const k of strokes) {
    if (k.t0 >= p) break; if (k.u >= 1) continue;
    const u = Math.min(1, (p - k.t0) / (k.t1 - k.t0)), n = k.p.length / 2 - 1, a = k.u * n, b = u * n, d = path[k.pen]!, X = (v: number) => { const i = Math.min(n - 1, Math.floor(v)), f = v - i; return [k.p[i * 2]! + (k.p[i * 2 + 2]! - k.p[i * 2]!) * f, k.p[i * 2 + 1]! + (k.p[i * 2 + 3]! - k.p[i * 2 + 1]!) * f] as const; };
    const A = X(a), B = X(b); d.moveTo(A[0], A[1]); for (let i = Math.floor(a) + 1; i <= Math.floor(b) && i <= n; i++) d.lineTo(k.p[i * 2]!, k.p[i * 2 + 1]!); d.lineTo(B[0], B[1]); k.u = u; used[k.pen] = true;
  }
  path.forEach((d, i) => { if (used[i]) { g.lineWidth = Math.max(PEN[i]! * thick, least); g.stroke(d); } });
}
const files = new Map<string, Promise<PlateFile>>();
export const loadPlate = (src: string) => { let p = files.get(src); if (!p) files.set(src, (p = fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.json() as Promise<PlateFile>; }))); return p; };

export interface InkHandle { /** how much of the drawing exists, 0..1 */ set: (p: number) => void; plate: () => Plate | null; repaint: () => void }
export interface InkProps {
  src: string | PlateFile; alt: string; className?: string; style?: CSSProperties; portal?: string;
  /** starts to draw when this turns true; left out = when it comes into view */
  on?: boolean;
  /** time for the whole drawing; 0 = the parent moves it with `set` */
  ms?: number;
  /** show the labels of the file */
  labels?: boolean;
  /** parts of the file that somebody else draws because they move */
  without?: string[];
  onDone?: () => void;
}
export const Ink = forwardRef<InkHandle, InkProps>(function Ink({ src, alt, className = '', style, portal, on, ms = 2600, labels, without, onDone }, ref) {
  const cv = useRef<HTMLCanvasElement>(null), wrap = useRef<HTMLDivElement>(null), st = useRef({ plate: null as Plate | null, p: 0, want: 0, k: 1, busy: false });
  const [file, setFile] = useState<PlateFile | null>(typeof src === 'string' ? null : src), [shown, setShown] = useState(0), [seen, setSeen] = useState(false);
  useEffect(() => { if (typeof src !== 'string') { setFile(src); return; } let go = true; void loadPlate(src).then((f) => { if (go) setFile(f); }).catch(() => {}); return () => { go = false; }; }, [src]);

  const paint = (p: number) => {
    const s = st.current, c = cv.current, P = s.plate; if (!c || !P || !c.width) return; if (inkInto(c, P, p, getComputedStyle(c).color)) { s.p = p; return; } const g = c.getContext('2d')!;
    if (p < s.p - 1e-4) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); for (const k of P.s) k.u = 0; }
    s.p = p; g.setTransform(s.k, 0, 0, s.k, 0, 0); g.strokeStyle = getComputedStyle(c).color; penTo(g, P.s, p, 0.42 / (s.k / Math.min(2, devicePixelRatio || 1)));
  };
  const size = () => {
    const c = cv.current, s = st.current; if (!c || !s.plate) return; const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth; if (!w) return;
    const px = Math.round(w * d); if (c.width !== px) { c.width = px; c.height = Math.round((px * s.plate.h) / s.plate.w); s.k = px / s.plate.w; const p = s.p; s.p = 0; for (const k of s.plate.s) k.u = 0; paint(p); }
  };
  useImperativeHandle(ref, () => ({ set: (p) => { st.current.want = p; paint(Math.max(0, Math.min(1, p))); setShown((v) => { const n = Math.round(p * 50) / 50; return v === n ? v : n; }); }, plate: () => st.current.plate, repaint: () => { const p = st.current.p; st.current.p = 2; paint(p); } }));
  useLayoutEffect(() => {
    if (!file) return; const f = without?.length ? { ...file, s: file.s.filter((r) => !without.includes(file.g[r[1]!]!)) } : file;
    st.current.plate = prepare(f); st.current.p = 0; if (cv.current) cv.current.width = 0; size(); if (st.current.want) paint(st.current.want);
    const ro = new ResizeObserver(size); ro.observe(cv.current!); return () => ro.disconnect();
  }, [file]);                                                       // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = wrap.current; if (!el || on !== undefined) return; const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) setSeen(true); }, { threshold: 0.25 }); io.observe(el); return () => io.disconnect(); }, [on]);
  const run = on ?? seen;
  useEffect(() => {
    if (!run || !ms || !file) return; if (calmMotion()) { paint(1); setShown(1); onDone?.(); return; }
    let id = 0, t0 = 0; const step = (t: number) => { if (!t0) t0 = t; const u = Math.min(1, (t - t0) / ms), p = u < 1 ? 1 - (1 - u) ** 1.7 : 1; paint(p); setShown((v) => { const n = Math.floor(p * 25) / 25; return v === n ? v : n; }); if (u < 1) id = requestAnimationFrame(step); else onDone?.(); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [run, ms, file]);                                              // eslint-disable-line react-hooks/exhaustive-deps
  const w = file?.w ?? 1200, h = file?.h ?? 760, L = labels ? file?.l ?? [] : [];
  return (
    <div ref={wrap} className={`ink ${className}`} style={style} data-portal={portal}>
      <canvas ref={cv} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} style={{ aspectRatio: `${w} / ${h}` }} />
      {L.length > 0 && <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">{L.map((l) => <path key={l.id} d={`M${l.x} ${l.y}L${l.a === 'r' ? l.tx + 8 : l.tx - 8} ${l.ty}`} pathLength={1} data-on={shown >= l.at ? '' : undefined} />)}</svg>}
      {L.length > 0 && <ol className="ink-l">{L.map((l, i) => <li key={l.id} data-a={l.a} data-on={shown >= l.at ? '' : undefined} style={{ '--x': l.tx / w, '--y': l.ty / h, '--px': l.x / w, '--py': l.y / h } as CSSProperties}><i>{i + 1}</i><b>{l.t}</b>{l.p && <span>{l.p}</span>}</li>)}</ol>}
    </div>
  );
});
