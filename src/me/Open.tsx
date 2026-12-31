import type { ReactNode } from 'react';
import { useVisible } from '../ui/kit';

/* Three things that are not known yet. What is known is a firm line, what is
   missing is dashed. */
type Pt = [number, number];
const T = Math.PI * 2, C: Pt = [150, 90], P = (a: number, r: number): string => `${(C[0] + Math.sin(a) * r).toFixed(1)} ${(C[1] - Math.cos(a) * r).toFixed(1)}`;
/** an engraver's shade: straight strokes at one angle, cut to a shape */
function shade(q: Pt[], deg: number, gap: number, skip?: [number, number, number, number]): string {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), w = q.map(([x, y]): Pt => [x * c + y * s, -x * s + y * c]), lo = Math.min(...w.map((v) => v[1])), hi = Math.max(...w.map((v) => v[1])); let d = '';
  for (let v = lo + gap / 2; v < hi; v += gap) { const cut = w.flatMap((p, i) => { const n = w[(i + 1) % w.length]!; return (p[1] <= v) !== (n[1] <= v) ? [p[0] + ((v - p[1]) / (n[1] - p[1])) * (n[0] - p[0])] : []; }).sort((x, y) => x - y); for (let i = 0; i + 1 < cut.length; i += 2) { const n = 24, on = Array.from({ length: n + 1 }, (_, k) => { const u = cut[i]! + ((cut[i + 1]! - cut[i]!) * k) / n, x = u * c - v * s, y = u * s + v * c; return { x, y, ok: !skip || x < skip[0] || x > skip[2] || y < skip[1] || y > skip[3] }; }); let open = false; on.forEach((o, k) => { const last = on[k - 1]; if (o.ok && !open) { d += `M${o.x.toFixed(1)} ${o.y.toFixed(1)}`; open = true; } else if (open && (!o.ok || k === n)) { const e = o.ok ? o : last!; d += `L${e.x.toFixed(1)} ${e.y.toFixed(1)}`; open = false; } }); } }
  return d;
}
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const STAIRS = (
  <svg viewBox="0 0 300 176" aria-hidden="true"><path d="M14 162V112H98V162ZM14 112L28 98H112L98 112M112 98V148L98 162" /><path className="t" d={shade(box(16, 114, 80, 46), 58, 3, [40, 124, 72, 151]) + shade(box(16, 114, 80, 46), -32, 3.8, [40, 124, 72, 151]) + shade([[98, 112], [112, 98], [112, 148], [98, 162]], 90, 2.1) + shade([[14, 112], [28, 98], [112, 98], [98, 112]], 0, 4)} />
    <path className="d" d="M98 112V68H182V162H98M98 68L112 54H196V148L182 162M182 68L196 54M182 68V24H266V162H182M182 24L196 10H280V148L266 162M266 24L280 10" />
    <path className="g" d="M0 162H14M14 110H97" /><path className="g d" d="M98 108V66H181V22H264" /><text x="56" y="144">A1</text><text x="140" y="121">A2</text><text x="224" y="99">B1</text></svg>
);
const WATCH = (
  <svg viewBox="0 0 300 176" aria-hidden="true"><circle cx="150" cy="96" r="76" /><circle cx="150" cy="96" r="66" /><circle className="t" cx="150" cy="96" r="63.500" /><g transform="translate(0 6)"><path className="t" d={Array.from({ length: 300 }, (_, i) => { const a = (i / 300) * T, dark = 0.5 + 0.5 * Math.cos(a - 2.2), b = 67 + 8 * (1 - dark) * (0.6 + 0.4 * ((i * 7) % 5) / 5); return b < 73.5 ? `M${P(a, 75)}L${P(a, b)}` : ''; }).join('')} />
      <path d={Array.from({ length: 12 }, (_, i) => `M${P((i / 12) * T, 50)}L${P((i / 12) * T, 60)}`).join('')} strokeWidth={2.2} /><path className="t" d={Array.from({ length: 60 }, (_, i) => (i % 5 ? `M${P((i / 60) * T, 55)}L${P((i / 60) * T, 60)}` : '')).join('')} /><circle className="t" cx="150" cy="110" r="13" /><path className="t" d={Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * T; return `M${(150 + Math.sin(a) * 10).toFixed(1)} ${(110 - Math.cos(a) * 10).toFixed(1)}L${(150 + Math.sin(a) * 12.5).toFixed(1)} ${(110 - Math.cos(a) * 12.5).toFixed(1)}`; }).join('')} /></g>
    <path d="M143 20V13H157V20M137 13V2H163V13ZM199 38L206 30M202 26L211 34L214 30L205 22Z" /><path className="t" d={shade(box(138, 3, 24, 9), 90, 2.4)} /><path className="g d" d="M150 96L188 62" /><circle className="g" cx="150" cy="96" r="3.500" /></svg>
);
const CHAIR = (
  <svg viewBox="0 0 300 176" aria-hidden="true"><path d="M128 90H292V98H128ZM138 98V170H146V98M274 98V170H282V98M214 98V124H274M214 111H274M240 104H248M240 117H248M186 90L198 34H250L239 90ZM193 84L203 40H244L235 84ZM239 90H160L157 86H187" /><path className="t" d={shade(box(129, 91, 162, 6), 20, 3) + shade(box(139, 99, 6, 70), 90, 2) + shade(box(275, 99, 6, 70), 90, 2) + shade(box(214, 98, 60, 6), 62, 2.6) + shade([[250, 34], [256, 38], [246, 88], [239, 90]], 100, 2) + 'M250 34L256 38L246 89M8 170H292M30 174H96M150 174H210M120 172H136'} /><path className="g" d="M210 50L207.500 62" />
    <path className="d" d="M44 34C43 27 55 25 57 33L67 98H112C120 98 120 108 112 108H64C58 108 56 105 55 100ZM87 108V146M60 166L87 146L114 166M87 146V168" /><path className="d" d="M56 170a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M110 170a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" strokeDasharray="none" /></svg>
);
const LIST: [string, string, ReactNode][] = [
  ['German.', 'I’m at A1 and working towards B1. For now I work in English.', STAIRS],
  ['If the ENT viewer made reading faster.', 'The time to a correct reading was not measured. The project page says how I would do it.', WATCH],
  ['If the grey button helps.', 'It runs, but nobody who writes bills has sat down and used it yet. So it may be wrong.', CHAIR],
];
export function Open() {
  const [ref, , on] = useVisible<HTMLUListElement>(0.3);
  return (
    <>
      <h2 className="k-h c-h">What I don’t know yet</h2>
      <p className="me-soft me-open-s">What is dashed is still missing.</p>
      <ul ref={ref} className="me-open-g" data-on={on ? '' : undefined}>{LIST.map(([a, b, pic]) => <li key={a}>{pic}<h3>{a}</h3><p>{b}</p></li>)}</ul>
    </>
  );
}
