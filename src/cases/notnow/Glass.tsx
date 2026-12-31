import type { ReactNode } from 'react';
import { got, put, type Pen } from './doll';
import { Draw } from './Draw';

/** the engraved phone around the glass, k = 1 is a glass of 289 x 625.5. It stands with the corner of its glass at 0, 0 */
const plate = ['frame'] as const, lines = (g: Pen, k: number, ...names: string[]) => { const d = g.dpr, t = g.getTransform(); g.scale(k, k); g.dpr = d * k; for (const n of names) put(g, got('frame'), n, { cover: false }); g.dpr = d; g.setTransform(t); };
export function Glass({ k, children, round = 38 }: { k: number; children: ReactNode; round?: number }) {
  const place = () => [1, 0, 0] as [number, number, number];
  return (
    <div className="nng" style={{ left: -24 * k, top: -20 * k, width: 372 * k, height: 692 * k }}><Draw plates={plate} from={0} place={place} paint={(g) => lines(g, k, 'wall')} />
      <div className="nng-in" style={{ left: 24 * k, top: 20 * k, width: 289 * k, height: 625.5 * k, borderRadius: round * k }}>{children}</div>
      <Draw plates={plate} from={0} place={place} paint={(g) => lines(g, k, 'side', 'bezel')} /></div>
  );
}
