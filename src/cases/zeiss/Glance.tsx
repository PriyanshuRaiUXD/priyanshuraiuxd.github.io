import { Chapter, part } from '../kit';
import { WIDE } from './sheets';
import { openVersion } from './Versions';

/* ALL VERSIONS AT ONE GLANCE, before they are shown one by one: seven small plans of the screen, the charts golden, and below each
   what it was and what was still wrong with it. A press goes to that version. */
const LIST: readonly (readonly [string, string])[] = [
  ['Four boxes on paper', 'No clear place to look'], ['Charts big', 'Picture too small'], ['Picture big', 'Charts too small'], ['Charts behind tabs', 'Only one chart at a time'],
  ['One long page', 'Two parts hidden below'], ['All four in view', 'Only one ear at a time'], ['Both ears in one chart', 'Not tested yet'],
];
const K = 0.12, W = 1212 * K, H = 470 * K, X = 14, Y = 52, VIEWS = ['scan', 'photo', 'move', 'hear'] as const;
function Plan({ v }: { v: number }) {
  if (v === 7) return <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} aria-hidden="true"><circle cx="15" cy={H / 2} r="12" /><circle cx={W - 15} cy={H / 2} r="12" /><rect x="36" y="4" width={W - 72} height={H - 8} rx="3" data-chart="" /><path data-chart="" d={`M42 18q22 -7 44 2t${W - 130} 5M42 36q22 -5 44 1t${W - 130} 4`} /></svg>;
  const L = WIDE.lay[v]!('scan', 'move');
  return (
    <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} aria-hidden="true">
      {VIEWS.map((k) => { const [x, y, w, h, off] = L[k], top = (y - Y) * K, high = Math.min(h * K, H - top); return !off && high > 2 && <g key={k} data-chart={k === 'move' || k === 'hear' ? '' : undefined}><rect x={(x - X) * K} y={top} width={w * K} height={high} rx="2" strokeDasharray={v === 1 ? '4 2.6' : undefined} /></g>; })}
      {v === 4 && <path data-chart="" d={`M${820 * K} 4h13M${820 * K + 17} 4h13M${820 * K + 34} 4h13`} />}
    </svg>
  );
}
export function Glance() {
  return (
    <section id="glance" data-part={part(4)} className="c-sec z-glance">
      <Chapter n={4} />
      <h2 className="k-h c-h" data-size="m">Seven versions at a glance</h2>
      <ol>{LIST.map(([what, wrong], i) => <li key={what}><button type="button" onClick={() => (i < 6 ? openVersion(i + 1) : document.getElementById('seven')?.scrollIntoView({ behavior: 'smooth' }))}><Plan v={i + 1} /><span><b>{i + 1}. {what}</b><small>{wrong}</small></span></button></li>)}</ol>
    </section>
  );
}
