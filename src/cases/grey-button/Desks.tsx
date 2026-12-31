import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { paint, rgb, type M } from '../../ui/lines';
import type { DesksGeo } from './geo.desks';
import { clamp, penOf, points, sheet, type P, type Sheet } from './pen';

/* THE THREE PLACES in one drawing: the office with the screen, the technician's van, the desk in purchasing.
   The golden line leaves the grey button on the screen, runs under everything and stops at the two papers
   the bill waited for: the work report whose field for the signature is empty, and the purchase request with
   the stamp OPEN.

   <Desks geo={DESKS_WIDE} cam={{ z, x, y }} grow={{ office: 1, ... }} gold={2} rings={[1, 1]} />

   cam    a point of the plate lies at  plate * z + (x, y)  in the box of the canvas (css px)
   grow   how much of each part is drawn, 0..1: office, glass (what the monitor shows), car, van, table, desk
   gold   how far the golden line has come: 0..1 on its way to the work report, 1..2 on to the purchase request
   rings  how much of the ring around each paper is drawn, 0..1

   The drawing comes from draw/grey/desks.py: plates public/board/plates/grey-desks-*.json and geo.desks.ts. */

export interface Cam { z: number; x: number; y: number }
export interface DesksProps { geo: DesksGeo; cam: Cam; grow?: Partial<Record<Part, number>>; gold?: number; rings?: [number, number]; alt?: string }
/** the parts of the plate in the order they lie */
const PARTS = ['office', 'glass', 'car', 'van', 'table', 'desk'] as const;
type Part = (typeof PARTS)[number];
/** the stamp OPEN belongs to the request it stands on */
const WITH: Partial<Record<Part, string[]>> = { desk: ['desk', 'stamp'] };

/** the way of the golden line as points, and how long each of its two pieces is */
const ways = new Map<DesksGeo, { q: P[]; s: number[] }[]>();
function waysOf(g: DesksGeo) {
  let w = ways.get(g); if (w) return w;
  w = g.gold.map((piece) => { const q = points(piece), s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1])); return { q, s }; });
  ways.set(g, w); return w;
}
/** the first part of a way, up to the share u of its length */
function upTo({ q, s }: { q: P[]; s: number[] }, u: number): P[] {
  const d = clamp(u) * s[s.length - 1]!, out: P[] = [];
  for (let i = 0; i < q.length; i++) {
    if (s[i]! <= d) { out.push(q[i]!); continue; }
    const a = q[i - 1]!, b = q[i]!, t = (d - s[i - 1]!) / Math.max(1e-6, s[i]! - s[i - 1]!); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break;
  }
  return out;
}

export function Desks({ geo: g, cam, grow, gold = 2, rings = [1, 1], alt }: DesksProps) {
  const cv = useRef<HTMLCanvasElement>(null), now = useRef({ cam, grow, gold, rings }), st = useRef({ s: null as Sheet | null, key: '' }); now.current = { cam, grow, gold, rings };
  const draw = useCallback(() => {
    const c = cv.current, s = st.current, v = now.current; if (!c) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W || !H) return;
    const key = `${W}:${H}:${s.s ? 1 : 0}:${v.cam.z},${v.cam.x},${v.cam.y}:${PARTS.map((n) => v.grow?.[n] ?? 1).join()}:${v.gold}:${v.rings.join()}`; if (key === s.key) return; s.key = key;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const ink = rgb(getComputedStyle(c).color);
    paint(c, (L, w, h) => {
      const p = penOf(L), { z, x, y } = v.cam, m: M = [z, 0, 0, z, x, y], S = s.s; p.begin(w, h);
      /* close to the screen the lines would be as thick as beams: the pen stays nearly as fine as it is from far away */
      const thick = z > 1 ? z ** -0.82 : 1;
      if (S) for (const n of PARTS) { const u = clamp(v.grow?.[n] ?? 1); if (u > 0) p.part(S, WITH[n] ?? n, m, { u, color: ink, thick, least: 0.5 }); }
      /* the golden line: to the first paper, a ring around it, on to the second paper, a ring */
      const at = (q: P[]): P[] => q.map(([a, b]) => [a * z + x, b * z + y]), wide = Math.max(2.4, Math.min(4, 3 * Math.min(1.2, z))), [one, two] = waysOf(g);
      if (v.gold > 0 && one) p.gold(at(upTo(one, v.gold)), wide);
      if (v.gold > 1 && two) p.gold(at(upTo(two, v.gold - 1)), wide);
      g.rings.forEach(([cx, cy, r], i) => {
        const u = clamp(v.rings[i] ?? 0); if (u <= 0) return; const o: P[] = [], n = Math.max(2, Math.round(48 * u));
        /* it starts where the line arrives and closes around the paper */
        const way = [one, two][i], end = way?.q[way.q.length - 1], from = end ? Math.atan2(end[1] - cy!, end[0] - cx!) : Math.PI / 2;
        for (let k = 0; k <= n; k++) { const a = from + (k / 48) * Math.PI * 2; o.push([(cx! + r! * Math.cos(a)) * z + x, (cy! + r! * Math.sin(a)) * z + y]); }
        p.gold(o, wide);
      });
    });
  }, [g]);
  useLayoutEffect(() => { draw(); });
  useEffect(() => { let go = true; void sheet(`grey-desks-${g.name}`).then((s) => { if (go) { st.current.s = s; st.current.key = ''; draw(); } }).catch(() => {}); return () => { go = false; }; }, [g, draw]);
  useEffect(() => { const c = cv.current!, ro = new ResizeObserver(() => draw()); ro.observe(c); return () => ro.disconnect(); }, [draw]);
  return <canvas ref={cv} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} />;
}
