import { useEffect, useState, type ReactNode } from 'react';
import type { Height } from '../kit';
import { FIELD1, HOLES4, PENS, plan, type Box } from './plans';

/* The four plans of plans.ts as svg, one lying inside the other. */
let beside: ((i: number) => Promise<string[]>) | null = null;
export const setBeside = (f: typeof beside) => { beside = f; };
const made = new Map<number, string[]>(), later = (f: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 5000 }) : window.setTimeout(f, 400));
/** tone = how loud the hatching is */
function Plate({ of, tone = 0.5, children }: { of: number; tone?: number; children?: ReactNode }) {
  const [d, set] = useState(() => made.get(of)); useEffect(() => { if (d) return; let on = true; const here = () => later(() => { if (!on) return; if (!made.has(of)) made.set(of, plan(of)); set(made.get(of)); }); if (beside) beside(of).then((x) => { made.set(of, x); if (on) set(x); }, here); else here(); return () => { on = false; }; }, [d, of]);
  return <svg viewBox="0 0 1200 660" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#14130f' }}>{d?.map((p, i) => p && <path key={i} d={p} strokeWidth={PENS[i]} opacity={i ? undefined : tone} stroke={i > 4 ? 'var(--gold)' : undefined} />)}{children && <g fill="currentColor" stroke="none" fontFamily="var(--text)" fontSize="16" fontWeight="500">{children}</g>}</svg>;
}
const at = (h: Box): [number, number, number] => [h[0], h[1], h[2]], X = FIELD1[0] * 2600, Y = FIELD1[1] * 2600;

export const HEIGHTS: Height[] = [
  { far: '30 cm', line: 'The field takes what you have. The price: the computer has to tidy up.', draw: <Plate of={0}><text x={X} y={Y - 34} fontSize="25" fontWeight="640">IBAN</text><text x={X} y={Y - 11} fontSize="17">A German IBAN has 22 characters. Spaces are fine.</text><text x={X + 14} y={Y + 32} fontSize="23">DE89 3704 0044 0532 0130 00</text><text x={X + 22} y={Y + 181} fontSize="19" fontWeight="600">Send request</text></Plate> },
  { hole: at(HOLES4[0]), far: '3 m', line: 'At home nobody sits beside you. So the field has to explain itself.', draw: <Plate of={1} /> },
  { hole: at(HOLES4[1]), far: '30 m', line: 'Whoever writes the rule must hear the phone when it fails.', draw: <Plate of={2} /> },
  { hole: at(HOLES4[2]), far: '30 km', line: 'It holds for every form. If no more people finish, the idea falls.', draw: <Plate of={3} tone={0.36} /> },
];
