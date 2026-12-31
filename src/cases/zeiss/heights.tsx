import { useEffect, useState, type ReactNode } from 'react';
import type { Height } from '../kit';
import { Own } from './Own';
import { HOLE2, HOLE3, PENS, plan, type Box } from './plans';

/* The three plans of plans.ts as svg, one lying inside the other. The last one
   is the answer: one room for the exam, another one for whoever reads. */
const INK = '#f3efe6', TEXT = 'var(--text)';
let beside: ((i: number) => Promise<string[]>) | null = null;
export const setBeside = (f: typeof beside) => { beside = f; };
const made = new Map<number, string[]>(), later = (f: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 5000 }) : window.setTimeout(f, 400));
/** the paths are computed once, in a quiet moment after the page has opened. tone = how loud the hatching is */
function Plate({ of, tone = 0.55, children }: { of: number; tone?: number; children?: ReactNode }) {
  const [d, set] = useState(() => made.get(of)); useEffect(() => { if (d) return; let on = true; const here = () => later(() => { if (!on) return; if (!made.has(of)) made.set(of, plan(of)); set(made.get(of)); }); if (beside) beside(of).then((x) => { made.set(of, x); if (on) set(x); }, here); else here(); return () => { on = false; }; }, [d, of]);
  return <svg viewBox="0 0 1200 660" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={{ color: INK }}>{d?.map((p, i) => p && <path key={i} d={p} strokeWidth={PENS[i]} opacity={i ? undefined : tone} stroke={i > 4 ? 'var(--gold)' : undefined} />)}{children && <g fill="currentColor" stroke="none" fontFamily={TEXT} fontSize="16" fontWeight="480">{children}</g>}</svg>;
}
const at = (h: Box): [number, number, number] => [h[0], h[1], h[2]];

export const HEIGHTS: Height[] = [
  { far: '30 cm', line: <>Four views on one screen. The price: the small ones only remind you.<Own /></>, draw: <Plate of={0}><text x="60" y="41">ENT viewer</text><text x="93" y="595" fontSize="20">sound 142</text></Plate> },
  { hole: at(HOLE2), far: '3 m', line: 'The patient is still in the room. Whoever reads can ask.', draw: <Plate of={1}><text x="629" y="427" textAnchor="middle">1.01</text><text x="655" y="646">3 m</text></Plate> },
  { hole: at(HOLE3), far: '30 m', line: 'Later it may be read in another room. So the screen says which ear, which sound.', draw: <Plate of={2}><text x="128" y="231">1.01</text><text x="1006" y="231">1.08</text><text x="370" y="632">10 m</text></Plate> },
];
