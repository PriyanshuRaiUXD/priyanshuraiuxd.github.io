import { useEffect, useState, type ReactNode } from 'react';
import type { Height } from '../kit';
import { HOLE2, HOLE3, HOLE4, PENS, plan, type Box } from './plans';

/* The four plans as svg, one lying inside the other. */
let beside: ((i: number) => Promise<string[]>) | null = null;
export const setBeside = (f: typeof beside) => { beside = f; };
const made = new Map<number, string[]>();
function Plate({ of, tone = 0.55, children }: { of: number; tone?: number; children?: ReactNode }) {
  const [d, set] = useState(() => made.get(of)); useEffect(() => { if (d) return; let on = true; const here = () => window.setTimeout(() => { if (!on) return; if (!made.has(of)) made.set(of, plan(of)); set(made.get(of)); }, 300); if (beside) beside(of).then((x) => { made.set(of, x); if (on) set(x); }, here); else here(); return () => { on = false; }; }, [d, of]);
  return <svg viewBox="0 0 1200 660" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#12382b' }}>{d?.map((p, i) => p && <path key={i} d={p} strokeWidth={PENS[i]} opacity={i ? undefined : tone} stroke={i > 4 ? 'var(--gold)' : undefined} />)}{children && <g fill="currentColor" stroke="none" fontFamily="var(--text)" fontSize="16" fontWeight="500">{children}</g>}</svg>;
}
const at = (h: Box): [number, number, number] => [h[0], h[1], h[2]], num = { 'data-num': '', fontSize: 38, fontWeight: 420, style: { fontVariantNumeric: 'tabular-nums' } } as const, bold = { fontWeight: 700 } as const;
export const HEIGHTS: Height[] = [
  { far: '30 cm', line: 'All this screen asks for is one phone call.', draw: <Plate of={0} tone={0.7}>
    <text x="366" y="122" fontSize="27" fontWeight="600">Muster Papier GmbH</text><text x="1098" y="122" fontSize="27" fontWeight="600" textAnchor="end">17,564.40 EUR</text><text x="390" y="183" fontSize="17">Order, amount, tax and double payment: checked by the machine</text>
    <text x="366" y="226">On file since 2019</text><text x="366" y="267" {...num}>DE00 <tspan {...bold}>1234 5678</tspan> 0<tspan {...bold}>123 4</tspan>5<tspan {...bold}>67 89</tspan></text><text x="366" y="310">On this bill</text><text x="366" y="354" {...num}>DE00 <tspan {...bold}>8765 4321</tspan> 0<tspan {...bold}>987 6</tspan>5<tspan {...bold}>43 21</tspan></text>
    <text x="366" y="424" fontSize="19" fontWeight="600">This account is new.</text><text x="854" y="493" fontSize="22" fontWeight="600">Call 030 23125 019</text><text className="fe-callp" data-num="" x="948" y="500" fontSize="40" fontWeight="600" textAnchor="middle">Call</text><text x="366" y="634">41 payments since 2019, all to the old number</text><text x="1060" y="634" textAnchor="end">now</text></Plate> },
  { hole: at(HOLE2), far: '3 m', line: 'Let the computer check what it can. Ask people about the rest.', draw: <Plate of={1} /> },
  { hole: at(HOLE3), far: '30 m', line: 'Two checks need two sources, not two people at one screen.', draw: <Plate of={2}><text x="420" y="62" textAnchor="end">she calls</text><text x="762" y="622" textAnchor="end">he releases</text></Plate> },
  { hole: at(HOLE4), far: '3 km', line: 'An AI prepares, a person signs. If just as many thieves get paid, this idea was wrong.', draw: <Plate of={3} tone={0.5}><text x="224" y="286" textAnchor="middle">company</text><text x="929" y="264" textAnchor="middle">supplier</text><text x="1086" y="606" textAnchor="middle">the thief</text></Plate> },
];
