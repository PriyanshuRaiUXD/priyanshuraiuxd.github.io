import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { calmMotion, useSticky } from '../ui/kit';
import './tries.css';

/* THE TRIES. Every project here was built several times. The golden line runs
   through all of its versions: where one of them broke, the line has a knot,
   where one holds, the line runs straight. A number under each of them opens
   that version again, like taking an old model from the shelf.
   The parts, the same on all pages: `Knots`, the line with the numbers (`Way` =
   with the line on both sides of it), and
   `useTries`, which keeps the scrolling, the hand and the version together. */

/* ── the knot ─────────────────────────────────────────────────────────────
   A real overhand knot, the simplest one there is: the line crosses itself three
   times, over and under in turn. HALF is its left half up to the middle of the
   upper arch, the right half is the same in a mirror. Where the line passes under
   itself it has a gap, so it needs no colour behind it. `k` = how far it is tied. */
const HALF: readonly (readonly [number, number])[] = [[-30, 0], [-22, 0], [-14, 1], [-7, 3.2], [0, 6.4], [8.4, 11.4], [15.6, 10], [18.2, 2.6], [15.6, -6], [8.8, -11.6], [0, -13.2]];
const ROAD = [...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [-x, y] as const)], FINE = 9, GAP = 4.6;
/** the whole curve, FINE steps from point to point */
const CURVE = (() => { const o: [number, number][] = [], P = (i: number) => ROAD[Math.max(0, Math.min(ROAD.length - 1, i))]!; for (let i = 0; i < ROAD.length - 1; i++) for (let j = 0; j < FINE; j++) { const u = j / FINE, q = [0, 1].map((c) => { const [a, b, d, e] = [P(i - 1)[c]!, P(i)[c]!, P(i + 1)[c]!, P(i + 2)[c]!]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }); o.push(q as [number, number]); } o.push([30, 0]); return o; })();
/* the line meets itself at the steps 13 and 114, 36 and 144, 65 and 166. Over, under, over, under, over, under: */
const UNDER = [36, 114, 166];
export function knot(w: number, k: number, loose = 0): string[] {
  const s = 1 + loose * 0.75, n = CURVE.length - 1, pts = CURVE.map(([x, y], i) => { const far = Math.min(1, Math.min(i, n - i) / (FINE * 2)), z = 1 + (s - 1) * far, line = -30 + (60 * i) / n; return [line + (x * z - line) * k, y * z * k] as const; });
  const out: string[] = [], add = (l: string[]) => { if (l.length > 1) out.push(`M${l.join('L')}`); }; let run = [`${-w / 2} 0`];
  pts.forEach(([x, y], i) => { if (k > 0.3 && UNDER.some((c) => Math.abs(i - c) < FINE * 1.6 && Math.hypot(x - pts[c]![0], y - pts[c]![1]) < GAP * k)) { add(run); run = []; } else run.push(`${x.toFixed(2)} ${y.toFixed(2)}`); }); run.push(`${w / 2} 0`); add(run);
  return out;
}

/** one piece of the line, with or without a knot in it. It ties and unties itself: loops first, then it is pulled tight. */
function Piece({ tied, w }: { tied: boolean; w: number }) {
  const g = useRef<SVGGElement>(null), was = useRef<{ w: number; k: number } | null>(null);
  useEffect(() => {
    const draw = (k: number, loose: number) => { const d = k ? knot(w, k, loose) : [`M${-w / 2} 0H${w / 2}`], e = g.current; if (!e) return; while (e.children.length < d.length) e.append(document.createElementNS('http://www.w3.org/2000/svg', 'path')); [...e.children].forEach((c, i) => c.setAttribute('d', d[i] ?? '')); };
    const to = tied ? 1 : 0, from = was.current?.k ?? to; was.current = { w, k: to }; if (from === to || calmMotion()) { draw(to, 0); return; }
    let id = 0; const t0 = performance.now(), ms = tied ? 760 : 380;
    const run = (now: number) => { const u = Math.min(1, (now - t0) / ms); if (!tied) draw(u < 1 ? (1 - u) ** 2 : 0, u * 0.8); else { const a = Math.min(1, u / 0.55), p = Math.max(0, (u - 0.45) / 0.55); draw(1 - (1 - a) ** 3, (1 - p) ** 2 * a - Math.sin(p * Math.PI) * 0.16); } if (u < 1) id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run); return () => { cancelAnimationFrame(id); draw(to, 0); };
  }, [tied, w]);
  return <g ref={g} />;
}

/** The golden line with all versions of a project. It fills the width it gets; the line runs 24 px below its upper edge (`--t-y`), from edge to edge, so that the page can put it exactly on its own line. */
export function Knots({ names, at, tied, onAt, label = 'All tries', className = '', style }: {
  /** what each version was, in three or four words: read aloud, never printed here */ names: readonly string[];
  /** the version that is shown, from 1 */ at: number;
  /** how many of them have broken so far */ tied: number;
  onAt: (n: number) => void; label?: string; className?: string; style?: CSSProperties;
}) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(64), n = names.length;
  useEffect(() => { const e = box.current!, f = () => setW(e.clientWidth / n); f(); const ro = new ResizeObserver(f); ro.observe(e); return () => ro.disconnect(); }, [n]);
  return (
    <div ref={box} className={`t-row ${className}`} role="group" aria-label={label} style={{ '--n': n, ...style } as CSSProperties}>
      {names.map((name, i) => <button key={i} type="button" aria-current={at === i + 1 ? 'step' : undefined} aria-label={`Try ${i + 1}: ${name}`} onClick={() => onAt(i + 1)}>
        <svg width={w} height="48" viewBox={`${-w / 2} -24 ${w} 48`} aria-hidden="true"><Piece tied={tied > i} w={w + 1} /></svg><b>{i + 1}</b>
      </button>)}
    </div>
  );
}

/** the same row, with the line running on to both edges of what it stands in */
export const Way = ({ className = '', ...p }: Parameters<typeof Knots>[0]) => <div className={`t-way ${className}`}><i aria-hidden="true" /><Knots {...p} /><i aria-hidden="true" /></div>;

/* ── the scrolling, the hand and the version ─────────────────────────────── */
export interface Stop { /** where on the way through the section it begins, 0 to 1 */ u: number; /** the version, from 1 */ n: number; /** in this moment it breaks: the knot is tied */ broke?: boolean }
/** The section is tall, its stage stands still. Which moment is shown follows from the place on the page and from nothing else. So a press on a number (`pick`) or anything the visitor does in the prototype (`go`) moves the page to the place of that moment, and because the stage stands still nobody sees the page move. Whoever scrolls on goes on from there, there is never a dead stretch. `stops` is a constant outside the component. */
export function useTries(stops: readonly Stop[], each?: (t: number, into: number) => void, /** how long every moment stands at least, in ms, when somebody scrolls fast */ stand = 900): {
  sec: RefObject<HTMLElement | null>; /** which stop */ i: number; /** the version */ at: number; /** has it broken in this moment */ broke: boolean; /** for `Knots` */ tied: number; go: (i: number) => void; pick: (n: number) => void;
} {
  const [i, setI] = useState(0), [far, setFar] = useState(0), now = useRef(0), to = useRef(0), since = useRef(0), wait = useRef(0);
  const set = useCallback((k: number) => { if (k === now.current) return; now.current = k; since.current = performance.now(); setI(k); setFar((f) => Math.max(f, k)); }, []);
  /* nobody misses a version: whoever scrolls over several of them sees one after the other, each for a moment, until the stage has caught up */
  const walk = useCallback(() => { window.clearTimeout(wait.current); if (to.current <= now.current) { set(to.current); return; } const left = calmMotion() ? 0 : stand - (performance.now() - since.current); if (left > 0) { wait.current = window.setTimeout(walk, left); return; } set(now.current + 1); if (to.current > now.current) walk(); }, [set, stand]);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const sec = useSticky<HTMLElement>((t, into) => {
    each?.(t, into); let k = 0; stops.forEach((s, j) => { if (t >= s.u) k = j; });
    /* a finger that trembles on the edge of two moments doesn't make them flicker */
    if (k < now.current && t > stops[now.current]!.u - 0.012) return; if (k !== to.current || k !== now.current) { to.current = k; walk(); }
  });
  const go = useCallback((k: number) => { const s = sec.current, u = stops[k]?.u; if (!s || u === undefined) return; window.clearTimeout(wait.current); to.current = k; set(k); const h = s.offsetHeight - innerHeight; window.scrollTo({ top: s.getBoundingClientRect().top + scrollY + h * u + (u ? 2 : 0), behavior: 'instant' }); }, [stops, sec, set]);
  const pick = useCallback((n: number) => go(Math.max(0, stops.findIndex((s) => s.n === n))), [go, stops]);
  const tied = useMemo(() => new Set(stops.slice(0, far + 1).filter((s) => s.broke).map((s) => s.n)).size, [stops, far]);
  return { sec, i, at: stops[i]!.n, broke: !!stops[i]!.broke, tied, go, pick };
}
