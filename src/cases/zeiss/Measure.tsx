import { usePhone } from '../../phone/when';
import { useKept } from '../../ui/kit';
import { useBox } from './panes';

/* The honest end of the story: whether version 7 is better, nobody has measured.
   Two rows, one for each version, and time runs to the right. Both are open.
   Whoever found the ear at once further up is the one dot in it. */
const ROW = 58, TOP = 6;
function Rows({ w, you, second, phone }: { w: number; you?: number; /** pressed the wrong ear first */ second?: boolean; phone?: boolean }) {
  const l = phone ? 84 : 98, r = w - 26, most = Math.max(10, (you ?? 0) * 1.35), x = you === undefined ? 0 : l + ((r - l) * you) / most, low = TOP + 2 * ROW + 4, y = (i: number) => TOP + ROW * (i + 0.5), /* its words stay between the axis and the question mark */ words = Math.max(l + 10, Math.min(x + 16, r - 40 - (phone ? 136 : 300)));
  return (
    <svg width={w} height={low + 34} role="img" aria-label={`An empty chart: the seconds to a right reading with version 6 and with version 7. Nobody has measured either${you === undefined ? '' : `. One dot for version 7: ${you.toFixed(1)} seconds, that is you`}.`}>
      <g fill="none" stroke="currentColor"><path d={`M${l} ${TOP}V${low}H${r}m-7 -5l7 5l-7 5`} strokeWidth="1.4" />{[0, 1].map((i) => <path key={i} d={`M${l + 10} ${y(i)}H${r - 34}`} strokeWidth="1.2" strokeDasharray="2 8" opacity="0.7" />)}</g>
      <g className="z-m-t">{[0, 1].map((i) => <g key={i}><text x={l - 14} y={y(i) + 6} textAnchor="end">Version {6 + i}</text><text x={r - 14} y={y(i) + 13} textAnchor="middle" className="z-m-q">?</text></g>)}<text x={l} y={low + 25}>seconds to a right reading</text>
        {you !== undefined && <g className="z-m-you"><circle cx={x} cy={y(1)} r="7" fill="var(--gold)" /><text x={words} y={y(1) - 13}>You: {you.toFixed(1)} seconds{second ? ', second try' : ''}.{!phone && ' Doctors are missing.'}</text></g>}</g>
    </svg>
  );
}
export function Measure() {
  const phone = usePhone(), you = useKept<number>('zeiss.mine'), second = useKept<boolean>('zeiss.second'), [box, w] = useBox<HTMLDivElement>();
  return (
    <section id="measure" data-part="Not measured" className="c-sec z-measure">
      <div><h2 className="k-h c-h" data-size="m">Is version 7 better? Nobody has measured it.</h2><p>At ZEISS I built six prototypes in six months, with six internal test rounds and interviews with doctors. I have no number for speed or mistakes from any of them.</p></div>
      <div ref={box} className="z-m-box">{w > 0 && <Rows w={w} you={you} second={second} phone={phone} />}</div>
    </section>
  );
}
