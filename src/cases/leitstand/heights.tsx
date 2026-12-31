import { useSyncExternalStore, type ReactNode } from 'react';
import type { Height } from '../kit';
import { PENS, type Box } from '../studigo/plan';
import { DRAW, HOLES } from './plans';

/* The end of the page. The lines are computed once, in a worker. */
const made: (string[] | undefined)[] = [], ears = new Set<() => void>(); let asked = false;
const got = (i: number, d: string[]) => { made[i] = d; ears.forEach((f) => f()); };
function ask() {
  if (asked || typeof window === 'undefined') return; asked = true; const slow = () => DRAW.forEach((f, i) => window.setTimeout(() => got(i, f().d), 60 * i));
  try { const w = new Worker(new URL('./plans.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = (e: MessageEvent<[number, string[]]>) => got(...e.data); w.onerror = () => { if (!made.length) slow(); }; w.postMessage(0); } catch { slow(); }
}
const hear = (f: () => void) => { ears.add(f); ask(); return () => { ears.delete(f); }; };
/** tone = how loud the hatching is */
function Plate({ of, tone = 0.5, children }: { of: number; tone?: number; children?: ReactNode }) {
  const d = useSyncExternalStore(hear, () => made[of]);
  return <svg viewBox="0 0 1200 660" data-drawn={d ? '' : undefined} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#e4ecea' }}>{d?.map((p, i) => p && <path key={i} d={p} strokeWidth={PENS[i]} opacity={i ? undefined : tone} stroke={i > 4 ? 'var(--gold)' : undefined} />)}{children && <g fill="currentColor" stroke="none" fontFamily="var(--text)" fontSize="16" fontWeight="500">{children}</g>}</svg>;
}
const at = (h: Box): [number, number, number] => [h[0], h[1], h[2]];
export const HEIGHTS: Height[] = [
  { far: '30 cm', line: 'One row per reading. The price: you have to look before it rings.', draw: <Plate of={0} /> },
  { hole: at(HOLES[0]), far: '3 m', line: 'The suggestion comes last, with its doubt. The person may say no.', draw: <Plate of={1} /> },
  { hole: at(HOLES[1]), far: '30 m', line: 'First good limits and automatic stops. A screen comes after them.', draw: <Plate of={2} tone={0.42} /> },
  { hole: at(HOLES[2]), far: '30 km', line: 'It holds where values move slowly. If nobody acts earlier, I was wrong.', draw: <Plate of={3} tone={0.34} /> },
];
