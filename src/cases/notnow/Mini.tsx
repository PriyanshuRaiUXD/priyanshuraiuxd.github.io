import { useEffect, useRef } from 'react';
import { loadPlate, prepare, type PlateFile } from '../../ui/ink';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { nameOf, onto, pieces, rgb } from '../../ui/lines';
import './mini.css';

/** the small drawing on the first screen and on the map: somebody rolls a coin over the big blue button. 240 x 240, the button stands on the line */
type File = PlateFile & { z: number; f: Record<string, number[][]>; c: Record<string, number[][]> };
type Got = { data: Float32Array; n: number; part: Record<string, [from: number, to: number, start: number, end: number]>; face: Record<string, Path2D> };
const BLUE = '#2b54d6', PARTS = ['shade', 'button', 'person'] as const, WHEN = { shade: [0.9, 1.3], button: [0, 0.8], person: [0.35, 1.3] } as const;
const part = (a: number, b: number, t: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
let asked: Promise<Got> | undefined;
/** outlines are written like strokes: tenths of a unit, the first point, then the differences */
const area = (list: number[][]) => { const p = new Path2D(); for (const o of list) { let x = 0, y = 0; for (let i = 0; i < o.length; i += 2) { x += o[i]! / 10; y += o[i + 1]! / 10; if (i) p.lineTo(x, y); else p.moveTo(x, y); } p.closePath(); } return p; };
const load = () => (asked ??= loadPlate('/board/plates/notnow-mini.json').then((d) => {
  const f = d as File, P = prepare(f); for (const s of P.s) for (let i = 0; i < s.p.length; i++) s.p[i]! /= f.z;
  const q = pieces(P.s), got: Got = { data: q.data, n: q.n, part: {}, face: { button: area(f.f.button!), word: area(f.f.word!), person: area(f.c.person!) } };
  P.g.forEach((name, i) => { const r = q.part.get(i), s = P.s.filter((k) => k.g === i); if (r) got.part[name] = [r[0], r[1], s[0]!.t0, Math.max(...s.map((k) => k.t1))]; }); return got;
}));

export function Mini({ done = true }: { done?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.3), st = useRef({ t: 0, got: null as Got | null, key: '' });
  useEffect(() => { let go = true; void load().then((g) => { if (go) st.current.got = g; }).catch(() => { asked = undefined; }); return () => { go = false; }; }, []);
  useLoop(on && done, (_, dt) => {
    const s = st.current, c = cv.current!, P = s.got; if (!P) return; s.t = calmMotion() ? 9 : Math.min(9, s.t + dt); const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), key = `${W}:${Math.min(s.t, 1.4).toFixed(3)}`; if (!W || key === s.key) return; s.key = key;
    if (c.width !== W) { c.width = W; c.height = W; } const g = c.getContext('2d')!, k = W / 240, color = rgb(getComputedStyle(c).color), u = (n: keyof typeof WHEN) => part(WHEN[n][0], WHEN[n][1], s.t);
    /* the blue runs in behind the pen. Where the person stands and where the letters are there is none, so any ground will do */
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, 240 * part(0.1, 0.75, s.t), 240); g.clip(); g.fillStyle = BLUE; g.fill(P.face.button!, 'evenodd'); g.globalCompositeOperation = 'destination-out'; g.fill(P.face.word!, 'evenodd'); if (s.t > 0.3) g.fill(P.face.person!, 'evenodd'); g.restore();
    onto(g, (L) => { const id = nameOf(P), e = k / d, thick = e < 0.7 ? 1.55 : d < 1.5 ? 1.3 : 1.15; if (!L.has(id)) L.set(id, P.data, P.n); for (const n of PARTS) { const [from, to, a, b] = P.part[n]!; const v = u(n); if (v > 0) L.draw(id, { m: [e, 0, 0, e, 0, 0], color, from, to, thick, least: 0.5, p: v >= 1 ? 2 : a + (b - a) * v }); } });
  });
  return <div ref={see} className="nn-mini"><canvas ref={cv} aria-hidden="true" /></div>;
}
