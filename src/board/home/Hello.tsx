import { useEffect, useState, type CSSProperties } from 'react';
import { at, Lockup, useBoard, useOpen } from '../core/parts';
import { THESIS } from '../../data/profile';
import { plain, WORLDS } from '../core/worlds';

/* The first screen answers within five seconds: who, what, which projects. The
   golden line runs in once and every project is drawn as it passes. Two
   projects share the whole width: each large drawing stands on the line, and
   right beside it, on the same line, its question and what the thing is. In a
   small window the letters keep their size, so the drawing gives them room. */
const LINE_MS = 1500, LEFT = 88, RIGHT = 1352, GAP = 56, BIG = 340, FLOOR = 640;      /* FLOOR = where the line runs: its place in scene.ts + 405 */
export function Hello() {
  const e = useBoard(), open = useOpen(), [go, setGo] = useState(() => e.intro >= 1);
  useEffect(() => {
    setGo(true);
    if (e.intro >= 1) { e.wake(); return; } if (e.reduced || window.scrollY > 40) { e.intro = 1; e.wake(); return; }
    let id = 0; const t0 = performance.now() + 250;
    const run = (t: number) => { const u = Math.min(1, Math.max(0, (t - t0) / LINE_MS)); e.intro = u < 1 ? (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2) : 1; e.wake(); if (u < 1) id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run); return () => { cancelAnimationFrame(id); e.intro = 1; };
  }, [e]);
  const step = (RIGHT - LEFT + GAP) / WORLDS.length;
  return (
    <>
      <h1 className="k-h b-hello-h" {...at(LEFT, 84, 1264)}>Priyanshu Rai, UX designer</h1>
      <p className="b-hello-s" {...at(LEFT, 154, 1264)}>I make difficult software easy to use.</p>
      <p className="b-p b-hello-p" {...at(LEFT, 198, 1264)}>I spent six months at ZEISS on a screen for ear doctors. Now I finish my master’s in Siegen.<br />I’m looking for a UX role in Germany: up to 20 hours a week now, full-time from June 2027.</p>
      {WORLDS.map((w, i) => (
        <button type="button" key={w.id} className="b-door" {...at(LEFT + i * step, FLOOR + 3 - BIG, step - GAP, BIG, undefined, { '--big': `min(${BIG}px, 638px - 16.5 * var(--type, 13px))` } as CSSProperties)} onClick={(v) => open(w.slug, v.currentTarget.querySelector('canvas'))}>
          <i className="b-door-p"><Late ms={go ? 300 + (i / WORLDS.length) * LINE_MS : -1}>{(on) => <w.Mini done={on} />}</Late></i>
          <span className="k-h">{w.question}</span><small className="b-door-w">{plain(w)}</small><Lockup w={w} line={w.field} size="s" /><span className="k-btn" data-size="s">View the project</span>
        </button>
      ))}
      <p className="b-p b-hello-t" {...at(LEFT, FLOOR + 28, 1264)}>{THESIS}</p>
    </>
  );
}
/** a drawing starts when the line has reached it */
function Late({ ms, children }: { ms: number; children: (on: boolean) => React.ReactNode }) {
  const [on, set] = useState(false); useEffect(() => { if (ms < 0) return; const t = window.setTimeout(() => set(true), ms); return () => window.clearTimeout(t); }, [ms]); return children(on);
}
