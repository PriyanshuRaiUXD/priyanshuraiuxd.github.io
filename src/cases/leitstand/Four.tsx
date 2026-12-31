import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { calm, calmMotion, useLoop } from '../../ui/kit';
import { paint, type M } from '../../ui/lines';
import { GOLD, INK, line, mix, sheet, type Sheet } from './pen';

/* THE SAME TWO SIEVES IN THE FINISHED PLANT. The old sheet lies on the plant of this page: when both valves are in,
   the plant draws itself left and right of the paper, its pipes run on behind it, and its four valves are golden.
   Where there is no room beside the sheet, both sieves stand below the sentence, from one edge of the window to the other. */
const LEFT = 326, CUT = 523.5, RIGHT = 721, LOW = 770, HIGH = 440, TALL = LOW - HIGH, ROOM = 186, FADE = 30;
/** seconds: when the basket is clean again, and how long the plant takes */
const WAIT = 2, LONG = 2;
/** which part of that time belongs to which part of the plant: pipes, pots, and the valves last */
const WHEN: Record<string, [number, number]> = { cws: [0, 0.6], strainerA: [0.16, 0.74], strainerB: [0.26, 0.84], valveA: [0.62, 0.9], valveB: [0.7, 1] };

export function Four({ show, on, ready, paper }: { show: boolean; on: boolean; ready: boolean; paper: RefObject<HTMLElement | null> }) {
  const [at, setAt] = useState({ x: 0, y: 0, w: 0, h: 0, side: 0, all: 0 }), [done, setDone] = useState(false), cv = useRef<(HTMLCanvasElement | null)[]>([]), st = useRef({ s: null as Sheet | null, t: 0, p: -1, n: 0 }), beside = at.side >= ROOM, z = beside ? Math.min(at.h / TALL, at.side / (CUT - LEFT)) : Math.min(1.1, at.all / (RIGHT - LEFT));
  /* where the paper lies, and how much room there is on both sides of it */
  useLayoutEffect(() => {
    const el = paper.current!, f = () => { const x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight, all = el.parentElement!.clientWidth, side = Math.min(x, all - x - w); setAt((o) => (o.x === x && o.y === y && o.w === w && o.h === h && o.all === all ? o : { x, y, w, h, side, all })); };
    f(); const ro = new ResizeObserver(f); ro.observe(el); ro.observe(el.parentElement!); return () => ro.disconnect();
  }, [paper]);
  /** only = this side of the paper, for a frame in which the other one rests */
  const ink = (p: number, only?: number) => {
    const s = st.current.s, d = Math.min(2, devicePixelRatio || 1); if (!s) return;
    cv.current.forEach((c, i) => {
      if (!c || (only !== undefined && beside && i !== only)) return; const W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W || !H) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      paint(c, (L, w, h) => {
        if (!L.has(s.name)) L.set(s.name, s.data, s.n); const m: M = [z, 0, 0, z, (beside ? (i ? 0 : w) : w / 2) - CUT * z, h - LOW * z], thick = z > 1 ? z ** -0.5 : 1;
        for (const [n, r] of s.part) { const u = line(...(WHEN[n] ?? [0.05, 0.7]), p), gold = n.startsWith('valve'); if (n !== 'pdi' && u > 0) L.draw(s.name, { m, p: u < 1 ? mix(r.a, r.b, u) : 1e6, from: r.from, to: r.to, color: gold ? GOLD : INK, alpha: gold ? 1 : n === 'horizon' ? 0.4 : 0.8, over: gold, thick: gold ? thick * 1.15 : thick, least: gold ? 0.8 : 0.6 }); }
      });
      /* it begins softly at the top */
      const g = c.getContext('2d')!, f = g.createLinearGradient(0, 0, 0, FADE * d); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, 0, W, FADE * d); g.globalCompositeOperation = 'source-over';
    });
  };
  /* the plate goes to the graphics chip in a quiet moment, long before it is needed */
  useEffect(() => { if (!ready) return; let go = true; void sheet('leitstand-west').then(async (s) => { await calm(); if (!go) return; st.current.s = s; ink(0.02); }).catch(() => {}); return () => { go = false; }; }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (show) { st.current.t = calmMotion() ? 99 : -WAIT; st.current.p = -1; } setDone(false); }, [show]);
  useEffect(() => { if (show && done) ink(1); }, [at]);               // eslint-disable-line react-hooks/exhaustive-deps
  useLoop(show && !done && (on || !beside), (_, dt) => { const s = st.current; s.t += dt; if (!s.s) return; const p = Math.max(0, Math.min(1, s.t / LONG)); if (p === s.p) return; s.p = p; if (p === 0) { ink(0); return; } ink(1 - (1 - p) ** 1.5, p < 1 ? s.n++ % 2 : undefined); if (p === 1) setDone(true); });
  const text = 'The plant on this page has all four valves.', x = (590 - CUT) * z, top = at.y;
  if (!beside) return show ? <div className="ls-f-four" data-on=""><canvas ref={(e) => { cv.current = [e]; }} style={{ height: TALL * z }} aria-hidden="true" /><p className="c-small">{text}</p></div> : null;
  return (
    <div className="ls-f-four" data-beside="" data-on={show ? '' : undefined} aria-hidden={!show}>
      <canvas ref={(e) => { cv.current[0] = e; }} style={{ left: at.x - at.side, top, width: at.side, height: at.h }} aria-hidden="true" /><canvas ref={(e) => { cv.current[1] = e; }} style={{ left: at.x + at.w, top, width: at.side, height: at.h }} aria-hidden="true" />
      <p className="c-small" style={{ left: at.x + at.w + x, top: top + at.h - (LOW - 486) * z, width: Math.min(150 * z, at.side - x - 20) }}>{text}</p>
    </div>
  );
}
