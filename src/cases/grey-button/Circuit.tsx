import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { calmMotion } from '../../ui/kit';
import { paint, rgb, type M } from '../../ui/lines';
import type { Geo } from './geo';
import { clamp, mul, penOf, points, sheet, turn, type P, type Sheet } from './pen';
import './board.css';

/* THE CIRCUIT. A button is the end of a wire: the current comes in, runs through two knife switches and
   reaches the button only when both levers are down. The golden line is the current.

   <Circuit geo={WIDE} closed={[0, 1]} press={0} drawn={1} />     the wide scene (1440 x 312), WIDE from './geo.wide'
   <Circuit geo={TALL} ... />                                   the phone: the wire runs down (390 x 780), from './geo.tall'
   <Circuit geo={MINI} ... />                                   one lever and the button (240 x 240), from './geo.mini'

   closed   how far each lever is down, 0 = up, 1 = in its jaw
            The papers follow by themselves: when the first lever is down, the work report gets its signature; when the
            second is down, the tick at OPEN on the purchase request goes
   press    how far the button is pressed, 0..1. It only passes current when both levers are down
   drawn    how much of the drawing exists, 0..1
   cap      what stands on the cap of the button (the real <button>); it goes down with the cap
   children anything else, placed with `spot(geo, x, y)` in units of the plate
   view     a camera, for a stage that has not the shape of the plate (the page of the project): the canvas fills its box,
            the point (x, y) of the plate lies at (ox, oy) of the box, and one unit of the plate is z px. The wire then comes
            from far away and goes on beyond the edge of the plate
   grow     how much of single parts is drawn (0..1), where the page wants another order than the plate
   head     the drawing ends softly above this height (px from the top), so that words can stand there. The current stays

   The drawing comes from draw/grey/scene.py: plates public/board/plates/grey-*.json and the numbers in geo.ts. */
/** a place of the plate as css, for words and buttons that lie over the drawing */
export const spot = (g: Geo, x: number, y: number, w?: number, h?: number): CSSProperties => ({ position: 'absolute', left: `${(x / g.w) * 100}%`, top: `${(y / g.h) * 100}%`, ...(w === undefined ? {} : { width: `${(w / g.w) * 100}%` }), ...(h === undefined ? {} : { height: `${(h / g.h) * 100}%` }) });

const STATIC = ['cable', 'van', 'sw1', 'desk', 'sw2', 'house'], SPEED = 1150, /* how far the wire goes on beyond the plate for the camera, and half the width of the cable (both in units of the plate) */ FAR = 6000, TUBE = 3.6, /** what changes on the papers, one per switch: its part of the plate, the thing it lies on, and whether it is there while the lever is down */ PAPERS = [['signed', 'van', true], ['tick', 'desk', false]] as const, EVERY = ['cable', 'van', 'sw1', 'jaw1', 'lever1', 'desk', 'sw2', 'jaw2', 'lever2', 'house', 'spring', 'plunger'];
/** the way of the current as one line, and where each of its pieces ends */
const ways = new Map<Geo, { q: P[]; s: number[]; ends: number[] }>();
function wayOf(g: Geo) {
  let w = ways.get(g); if (w) return w; const q: P[] = [], s: number[] = [], ends: number[] = []; let l = 0;
  for (const piece of g.gold) { for (const p of points(piece)) { const a = q[q.length - 1]; if (a) l += Math.hypot(p[0] - a[0], p[1] - a[1]); q.push(p); s.push(l); } ends.push(l); }
  ways.set(g, (w = { q, s, ends })); return w;
}
export interface View { x: number; y: number; z: number; /** where in the box that point lies, 0..1. The middle if left out */ ox?: number; oy?: number }
export interface CircuitProps { /** which layout: WIDE, TALL or MINI */ geo: Geo; closed: [number, number]; press: number; drawn: number; view?: View; grow?: Record<string, number>; head?: number; cap?: ReactNode; children?: ReactNode; className?: string; alt?: string; /** px of the golden line */ line?: number; /** a ring runs out from the end of the current whenever this number changes */ ping?: number; /** called when the current arrives somewhere: 0 = the first hinge ... 3 = through the button */ onReach?: (piece: number) => void; /** the board lets the drawing fly into the project from here */ portal?: string }

export function Circuit({ geo: g, closed, press, drawn, view, grow, head, cap, children, className = '', alt, line, ping = 0, onReach, portal }: CircuitProps) {
  const cv = useRef<HTMLCanvasElement>(null), now = useRef({ closed, press, drawn, line, view, grow, head }), st = useRef({ s: null as Sheet | null, gold: 0, ring: 1, at: -1, key: '', /** how far each paper has followed its lever, 0..1 */ paper: closed.map((c): number => (c >= 0.999 ? 1 : 0)) }), reach = useRef(onReach); now.current = { closed, press, drawn, line, view, grow, head }; reach.current = onReach;
  /** how far the current may run: to the first lever that is not down, and through the button only while it is pressed */
  const goal = useCallback(() => { const w = wayOf(g), c = now.current, n = g.sw.length; let k = 0; while (k < n && c.closed[k]! >= 0.999) k++; const piece = k === n && c.press >= 0.999 ? w.ends.length - 1 : k; return { piece, len: w.ends[piece]! * clamp(c.drawn * 2.2 + 0.08) }; }, [g]);
  const draw = useCallback(() => {
    const c = cv.current, s = st.current, v = now.current; if (!c) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W || !H) return;
    const cam = v.view, key = `${W}:${H}:${v.closed.join()}:${v.press}:${v.drawn}:${s.gold.toFixed(1)}:${s.ring.toFixed(3)}:${s.s ? 1 : 0}:${cam ? `${cam.x},${cam.y},${cam.z},${cam.ox},${cam.oy}` : ''}:${v.grow ? Object.values(v.grow).join() : ''}:${v.head ?? ''}:${s.paper.join()}`; if (key === s.key) return; s.key = key; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const ink = rgb(getComputedStyle(c).color);
    paint(c, (L, w, h) => {
      const p = penOf(L), k = cam ? cam.z : w / g.w, dx = cam ? w * (cam.ox ?? 0.5) - cam.x * k : 0, dy = cam ? h * (cam.oy ?? 0.5) - cam.y * k : 0, m: M = [k, 0, 0, k, dx, dy], S = s.s; p.begin(w, h);
      if (S) {
        /* every part has its time in the plate: the drawing grows from left to right, as the current runs */
        let all = 0; for (const n of EVERY) all = Math.max(all, S.part.get(n)?.b ?? 0); const T = v.drawn * all, u = (n: string) => { const r = S.part.get(n), own = v.grow?.[n] ?? v.grow?.[PAPERS.find(([q]) => q === n)?.[1] ?? '']; return !r ? 0 : own !== undefined ? clamp(own) : v.drawn >= 1 ? 1 : clamp((T - r.a) / Math.max(1e-6, r.b - r.a)); }, put = (n: string, mm: M = m, much = 1) => { const x = u(n) * much; if (x > 0) p.part(S, n, mm, { u: x, color: ink, least: 0.5 }); };
        for (const n of STATIC) put(n);
        PAPERS.forEach(([n, , down], i) => put(n, m, down ? s.paper[i]! : 1 - s.paper[i]!));
        const down = g.travel * clamp(v.press), sy = (g.spring[1]! - down) / g.spring[1]!; put('spring', mul(m, [1, 0, 0, sy, 0, g.spring[0]! * (1 - sy)])); put('plunger', mul(m, [1, 0, 0, 1, 0, down]));
        g.sw.forEach((sw, i) => {
          /* the lever lies in front of what is behind it, and behind the jaw it falls into */
          const a = sw.turn * (g.open * Math.PI / 180) * clamp(v.closed[i]!), R = mul(m, turn(a, sw.pivot[0]!, sw.pivot[1]!)); if (u(`lever${i + 1}`) > 0.02) p.erase(points(sw.lever), R); put(`lever${i + 1}`, R);
          if (v.closed[i]! > 0.6) p.erase(points(sw.jaw), m); put(`jaw${i + 1}`);
        });
      }
      if (v.head && v.head > 1) p.head(v.head, 36);
      /* the current */
      const way = wayOf(g), q: P[] = []; for (let i = 0; i < way.q.length; i++) { if (way.s[i]! <= s.gold) q.push([way.q[i]![0] * k + dx, way.q[i]![1] * k + dy]); else { const a = way.q[i - 1], b = way.q[i]!; if (a) { const t = (s.gold - way.s[i - 1]!) / Math.max(1e-6, way.s[i]! - way.s[i - 1]!); q.push([(a[0] + (b[0] - a[0]) * t) * k + dx, (a[1] + (b[1] - a[1]) * t) * k + dy]); } break; } }
      const wide = v.line ?? Math.max(2, 3 * Math.min(1, k));
      if (cam && q.length) {
        /* the camera can see past the edge of the plate: the current comes from far away, and the cable goes on where the plate ends */
        const n = way.q.length, far = (a: P, b: P, len: number): P => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] + ((a[0] - b[0]) / l) * len) * k + dx, (a[1] + ((a[1] - b[1]) / l) * len) * k + dy]; };
        q.unshift(far(way.q[0]!, way.q[1]!, FAR)); const e = way.q[n - 1]!, d = way.q[n - 2]!, l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, nx = (-(e[1] - d[1]) / l) * TUBE * g.k, ny = ((e[0] - d[0]) / l) * TUBE * g.k;
        if (v.drawn >= 1 || (v.grow?.cable ?? 0) >= 1) for (const sgn of [1, -1]) p.run([[(e[0] + nx * sgn) * k + dx, (e[1] + ny * sgn) * k + dy], far([e[0] + nx * sgn, e[1] + ny * sgn], [d[0] + nx * sgn, d[1] + ny * sgn], FAR)], Math.max(0.5, 0.75 * k), { color: ink });
        if (s.gold >= way.ends[way.ends.length - 1]! - 0.5) q.push(far(e, d, FAR));
      }
      if (q.length > 1) p.gold(q, wide);
      if (s.ring < 1 && q.length) { const e = q[q.length - 1]!, r = (5 + 22 * s.ring) * Math.max(0.7, Math.min(1, k)), o: P[] = []; for (let i = 0; i <= 40; i++) o.push([e[0] + r * Math.cos(i * 0.15708), e[1] + r * Math.sin(i * 0.15708)]); p.gold(o, wide * 0.8, { alpha: (1 - s.ring) ** 1.5 }); }
    });
  }, [g]);
  /* the current runs to its goal and falls back at once when a lever goes up. true = it is still on its way */
  const step = useCallback((dt: number) => {
    const s = st.current, to = goal(); let moving = false;
    if (calmMotion()) { s.gold = to.len; s.ring = 1; } else { if (s.gold < to.len) { s.gold = Math.min(to.len, s.gold + dt * SPEED * Math.max(0.35, g.k)); moving = true; } else if (s.gold > to.len) { s.gold = Math.max(to.len, s.gold - dt * SPEED * 4); moving = true; } if (s.ring < 1) { s.ring = Math.min(1, s.ring + dt / 0.9); moving = true; } }
    let writing = false; now.current.closed.forEach((c, i) => { const want = c >= 0.999 ? 1 : 0, is = s.paper[i]!; if (is === want) return; s.paper[i] = calmMotion() ? want : want ? Math.min(1, is + dt / 0.55) : Math.max(0, is - dt / 0.3); writing ||= s.paper[i] !== want; });
    if (moving) s.at = -1; else if (s.at !== to.piece && now.current.drawn >= 1) { s.at = to.piece; reach.current?.(to.piece); }
    draw(); return moving || writing;
  }, [g, goal, draw]);
  /* frames are only asked for while something moves */
  const raf = useRef(0), last = useRef(0), tick = useRef<(n: number) => void>(() => {});
  tick.current = (n) => { const dt = Math.min(0.05, Math.max(0, (n - last.current) / 1000)); last.current = n; raf.current = step(dt) ? requestAnimationFrame((t) => tick.current(t)) : 0; };
  const kick = useCallback(() => { if (!raf.current) { last.current = performance.now(); raf.current = requestAnimationFrame((t) => tick.current(t)); } }, []);
  useLayoutEffect(() => { if (step(0)) kick(); });
  useEffect(() => () => { cancelAnimationFrame(raf.current); raf.current = 0; }, []);
  useEffect(() => { let go = true; void sheet(`grey-${g.name}`).then((s) => { if (go) { st.current.s = s; draw(); } }).catch(() => {}); return () => { go = false; }; }, [g, draw]);
  useEffect(() => { if (ping && !calmMotion()) { st.current.ring = 0; kick(); } }, [ping, kick]);
  useEffect(() => { const c = cv.current!, ro = new ResizeObserver(() => draw()); ro.observe(c); return () => ro.disconnect(); }, [draw]);
  const [x, y, w, h] = g.cap as [number, number, number, number];
  /* what lies over the drawing. With a camera it lies on a sheet of the size of the plate, and the sheet moves with the camera */
  const over = <>{cap && <div className="gw-cap" style={{ ...spot(g, x, y, w, h), transform: `translateY(${((g.travel * clamp(press)) / h) * 100}%)`, pointerEvents: 'auto' }}>{cap}</div>}{children}</>;
  return (
    <div className={`gw-c ${className}`} data-lay={g.name} style={view ? { height: '100%' } : { aspectRatio: `${g.w} / ${g.h}` }}>
      <canvas ref={cv} data-portal={view ? undefined : portal} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} />
      {view ? <div data-portal={portal} style={{ position: 'absolute', left: `${(view.ox ?? 0.5) * 100}%`, top: `${(view.oy ?? 0.5) * 100}%`, width: g.w, height: g.h, transformOrigin: '0 0', transform: `scale(${view.z}) translate(${-view.x}px, ${-view.y}px)`, pointerEvents: 'none' }}>{over}</div> : over}
    </div>
  );
}
