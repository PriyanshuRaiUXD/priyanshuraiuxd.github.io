import { memo, type CSSProperties } from 'react';
import { DAY, MIDNIGHT, TODAY, type Pay } from './data';

/* The payments of the day as coins, the strangest on top. They stand on the desk
   of the bank and, in tries 2 and 3, to the right of the phone. */
/** where the axis stands, one point, one coin, the height of 70 points, the size of a coin, and from the axis to the first one */
export interface Plan { m: number; k: number; dx: number; base: number; r: number; gap?: number }
export const lineY = (g: Plan, n: number) => g.base - (n - TODAY) * g.k, coinY = (g: Plan, s: number) => lineY(g, s + 0.5);
/** the place of every coin in its row: honest ones from the axis on, a crook at the end until one knows it */
const PLACE = (() => { const n: Record<number, number> = {}, at = new Map<number, number>(); for (const c of [false, true]) for (const p of [...DAY].reverse()) if (p.crook === c) at.set(p.id, (n[p.s] = (n[p.s] ?? -1) + 1)); return at; })();
export const CROOKS = DAY.filter((p) => p.crook);
export const coinX = (g: Plan, p: Pay, late: boolean) => (p.crook && late ? g.m - 1 : g.m + (g.gap ?? 18) + PLACE.get(p.id)! * g.dx);

export const Coins = memo(function Coins({ g, late, small = 0, fall }: { g: Plan; late: boolean; /** pale: Send stays big, however strange it is */ small?: number; /** they fall in the order of their time */ fall?: boolean }) {
  return <g className="n-coins" data-late={late ? '' : undefined} data-fall={fall ? '' : undefined}>{DAY.map((p) => { const red = p.crook && late;
    return <g key={p.id} data-red={red ? '' : undefined} data-low={p.eur < small ? '' : undefined} style={{ transform: `translate(${coinX(g, p, late)}px,${coinY(g, p.s)}px)`, '--d': p.t / MIDNIGHT, '--n': p.crook ? CROOKS.indexOf(p) : 0 } as CSSProperties}><circle r={g.r + (red ? 0.8 : 0)} /><circle r={g.r * 0.4} /></g>; })}</g>;
});
