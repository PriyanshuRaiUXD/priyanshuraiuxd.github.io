import { useRef } from 'react';
import { THESIS } from '../data/profile';
import { Link } from '../lib/router';
import { useStrip } from '../phone/parts';
import { cam, clamp, GOLD, type Pt, type Room } from '../phone/strip';
import { loadPlate, prepare } from '../ui/ink';
import { pieces, rgb } from '../ui/lines';
import { Ask } from './Ask';
import { CROWN } from './world';
import './board.css';

/* The piece of the strip about the person. Three drawings hang on the golden
   line one below the other, and it swings through each of them: a cable in
   Pune, the crown in Siegen, the mountains and two domes in Munich. */
type Town = 'pune' | 'siegen' | 'munich';
interface X { L?: Pt[]; crown?: Pt; ridge?: Pt[]; tips?: Pt[] }
/** which point of the plate stands in the middle of the window, how large, and how high its picture is */
const VIEW: Record<Town, { c: Pt; z: number; h: number }> = { pune: { c: [500, 440], z: 0.53, h: 300 }, siegen: { c: [470, 408], z: 0.5, h: 330 }, munich: { c: [742, 424], z: 0.5, h: 290 } };
const got: Partial<Record<Town, { q: ReturnType<typeof pieces>; x: X }>> = {};
const TOWNS: [Town, string, string][] = [['pune', 'Pune', 'I studied computer science. While I was still a student I began to work as a freelance UX designer.'], ['siegen', 'Siegen, 2023', 'A master’s in Human‑Computer Interaction.'], ['munich', 'Munich, 2024', 'Six months as a UX intern at ZEISS. Six prototypes, and interviews with doctors after each.']];
const INK = rgb('#17181b');

export function Me() {
  const pics = useRef<Partial<Record<Town, HTMLElement | null>>>({}), asked = useRef(false);
  const place = (r: Room, n: Town) => { const b = r.box(pics.current[n] ?? null), v = VIEW[n], u = r.u; return { b, m: cam(v.c, [r.W / 2, b.y + b.h / 2], v.z * u), at: (p: Pt): Pt => [r.W / 2 + (p[0] - v.c[0]) * v.z * u, b.y + b.h / 2 + (p[1] - v.c[1]) * v.z * u] }; };
  const strip = useStrip({
    line: (r) => {
      const p: Pt[] = [[r.rail, 0]], a = place(r, 'pune'), s = place(r, 'siegen'), m = place(r, 'munich'), W = r.W;
      /* the cable, from the right to the left */
      const L = (got.pune?.x.L ?? [[0, 210], [400, 270], [763, 198]]).map(a.at).filter((v) => v[0] > 26 && v[0] < W - 60).reverse(), e = L[L.length - 1]!; p.push([r.rail, L[0]![1] - 60], [r.rail - 4, L[0]![1] - 14], ...L, [14, e[1] + 10], [12, e[1] + 44], [12, a.b.y + a.b.h + 30]);
      /* down the left edge, over the roofs to the crown, and down on the right */
      const c = s.at(got.siegen?.x.crown ?? [352, 111]); p.push([12, c[1] - 74], [20, c[1] - 40], [c[0] - 40, c[1] - 14], [c[0] - 6, c[1] - 2], [c[0] + 30, c[1] + 10], [c[0] + 110, c[1] + 40], [r.rail - 10, c[1] + 60], [r.rail, c[1] + 110], [r.rail, s.b.y + s.b.h + 20]);
      /* the mountains, over both domes, and out on the left */
      const R = (got.munich?.x.ridge ?? [[500, 290], [752, 240], [1100, 330]]).filter((v) => v[0] > 720).map(m.at).filter((v) => v[0] < W - 20).reverse(), t = (got.munich?.x.tips ?? [[548, 187], [652, 187]]).map(m.at), y0 = R[0]?.[1] ?? 0; p.push([r.rail, y0 - 50], [r.rail - 4, y0 - 12], ...R, [t[1]![0] + 14, t[1]![1] + 12], [t[1]![0], t[1]![1]], [t[1]![0] - 14, t[1]![1] + 10], [t[0]![0] + 14, t[0]![1] + 10], [t[0]![0], t[0]![1]], [t[0]![0] - 24, t[0]![1] + 20], [16, t[0]![1] + 60], [12, t[0]![1] + 110], [12, m.b.y + m.b.h + 26], [12, m.b.y + m.b.h + 128], [24, m.b.y + m.b.h + 158], [W / 2, m.b.y + m.b.h + 164], [r.rail - 14, m.b.y + m.b.h + 172], [r.rail, m.b.y + m.b.h + 210], [r.rail, r.h]); return p;
    },
    draw: (s) => {
      if (!asked.current && s.bottom > -1.2 * s.H) { asked.current = true; for (const n of ['pune', 'siegen', 'munich'] as Town[]) void loadPlate(`/board/plates/me-${n}.json`).then((f) => { got[n] = { q: pieces(prepare(f).s), x: (f as unknown as { x: X }).x }; strip.measure(); strip.again(); }).catch(() => {}); }
      for (const n of ['pune', 'siegen', 'munich'] as Town[]) {
        const g = got[n]; if (!g) continue; const id = `me-${n}`; if (!s.L.has(id)) s.L.set(id, g.q.data, g.q.n); const { b, m, at } = place(s, n); if (b.y > s.bottom + 200 || b.y + b.h < s.top - 200) continue;
        const p = s.calm ? 1 : clamp((s.reach - b.y + 40) / (b.h * 0.9)); s.cut(b.y - 30 * s.u, b.y + b.h, () => s.L.draw(id, { m: s.m(m), color: INK, p, thick: 1.25, least: 0.45 }));
        if (n === 'siegen' && g.x.crown && p > 0.12) { const c = at(g.x.crown); CROWN.forEach((l) => s.pen(l.map((v) => [c[0] + v[0] * 11, c[1] + 1 + v[1] * 11] as Pt), { ink: GOLD, w: 2.2 })); }
      }
    },
  });
  return (
    <div className="p-me">
      <p className="p-soft p-next">{THESIS}</p>
      <h2 className="k-h p-h">So who is asking?</h2>
      <p className="p-lead">In 2023 I was the user myself.</p>
      <p className="p-p">I had just moved from Pune to Siegen and had to find my way through German paperwork myself. When something stops you and doesn’t say why, you remember it.</p>
      <ol className="p-towns">{TOWNS.map(([n, a, b], i) => <li key={n} data-side={i === 1 ? 'r' : 'l'}><div ref={(e) => { pics.current[n] = e; }} aria-hidden="true" style={{ height: `calc(${VIEW[n].h} * var(--u))` }} /><p><b>{a}</b><span>{b}</span></p></li>)}</ol>
      <p className="p-p p-today"><b>Siegen, today</b>I’m looking for a UX role in Germany: up to 20 hours a week now, full-time from June 2027. I work in English. My German is at A1, and I’m learning.</p>
      <p className="p-links"><Link className="k-link" href="/about">More about me</Link><Link className="k-link" href="/cv">My CV</Link></p>
      <Ask className="p-ask" />
    </div>
  );
}
