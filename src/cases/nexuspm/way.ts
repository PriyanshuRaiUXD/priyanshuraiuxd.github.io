import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { calmMotion, useSticky } from '../../ui/kit';

/* THE WAY THROUGH A STAGE. A tall part with a stage that stands still, and moments on the way through it. Which
   moment is shown follows from the place on the page. Whoever scrolls on sees the next moment happen, and the one
   before stands for a while first. Whoever is faster than that (two moments ahead, or past one, the first one too, in less than FAST)
   gets the moment of this place at once, finished, with its words: the stage never tells an old one. The same for
   whoever scrolls back, jumps or arrives from below. When the page rests, the next moment begins after REST at the latest. A press (`go`) puts the page at the place of its moment; the stage
   stands still, so nobody sees the page move. `stops` and `stands` are constants outside the component. */
const FAST = 420, REST = 380;
export function useWay(stops: readonly number[], stands: readonly number[], each?: (t: number, into: number) => void): {
  sec: RefObject<HTMLElement | null>; i: number; /** did the visitor walk into this moment (then it happens), or is it simply there */ played: RefObject<boolean>; go: (k: number, play?: boolean) => void;
} {
  const [i, setI] = useState(0), now = useRef(0), to = useRef(0), since = useRef(0), wait = useRef(0), last = useRef(0), played = useRef(false), moved = useRef(0), passed = useRef(-1e9), stood = useRef(false);
  const gap = Math.min(...stops.slice(1).map((u, j) => u - stops[j]!), 1) * 0.9;
  const set = useCallback((k: number, play: boolean) => { if (k === now.current) return; played.current = play && !calmMotion(); now.current = k; since.current = performance.now(); setI(k); }, []);
  const walk = useCallback(() => { window.clearTimeout(wait.current); if (to.current <= now.current) { set(to.current, false); return; } if (to.current > now.current + 1) { set(to.current, false); return; } const t = performance.now(), left = calmMotion() ? 0 : Math.min(stands[now.current]! - (t - since.current), REST - (t - moved.current)); if (left > 0) { wait.current = window.setTimeout(walk, left); return; } set(to.current, true); }, [set, stands]);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const sec = useSticky<HTMLElement>((t, into) => {
    each?.(t, into); const n = performance.now(); moved.current = n; if ((into > 0.98) !== stood.current) { stood.current = !stood.current; passed.current = n; } let k = 0; stops.forEach((u, j) => { if (t >= u) k = j; }); const far = Math.abs(t - last.current) > gap; last.current = t;
    /* a finger that trembles on the edge of two moments doesn't make them flicker */
    if (k < now.current && t > stops[now.current]! - 0.012) return;
    if (far) { window.clearTimeout(wait.current); to.current = k; set(k, false); } else if (k !== to.current) { const fast = n - passed.current < FAST; passed.current = n; to.current = k; if (fast) { window.clearTimeout(wait.current); set(k, false); } else walk(); }
  });
  const go = useCallback((k: number, play = true) => { const s = sec.current, u = stops[k]; if (!s || u === undefined) return; window.clearTimeout(wait.current); const next = k === now.current + 1; to.current = k; set(k, play && next); const h = s.offsetHeight - innerHeight; last.current = u; window.scrollTo({ top: s.getBoundingClientRect().top + scrollY + h * u + (u ? 2 : 0), behavior: 'instant' }); }, [stops, sec, set]);
  return { sec, i, played, go };
}
