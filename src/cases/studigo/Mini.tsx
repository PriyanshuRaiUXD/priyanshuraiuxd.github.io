import { useEffect, useId, useRef } from 'react';
import { FRONTS, KNOT, LINE } from './out.js';
import './out.css';

/** a front of the square as plain svg. Its clip paths get names of their own, so that two of them on one page do not share any */
export const Front = ({ of, x, y, k, id }: { of: keyof typeof FRONTS; x: number; y: number; k: number; id: string }) => <g className="sm" transform={`translate(${x} ${y}) scale(${k})`} dangerouslySetInnerHTML={{ __html: FRONTS[of].replace(/"u(\d+)"/g, `"${id}$1"`).replace(/#u(\d+)\)/g, `#${id}$1)`) }} />;
/** the small drawing on the first screen and on the map, 240 x 240: the golden thread is a knot between two doors. With `done` it is one straight line */
export function BoxMini({ done = true }: { done?: boolean }) {
  const id = useId().replace(/[^a-z0-9]/gi, ''), th = useRef<SVGGElement>(null);
  /* where a browser can lead one path into another, the knot is pulled straight; everywhere else it simply is straight */
  useEffect(() => { th.current?.querySelectorAll('path').forEach((p) => { p.setAttribute('d', done ? LINE : KNOT); p.style.setProperty('d', `path("${done ? LINE : KNOT}")`); }); }, [done]);
  return (
    <div className="sgo sgo-mini" data-on={done ? '' : undefined}>
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <path className="c" d="M0 216H240" /><Front of="hall" x={5} y={216} k={0.3} id={`${id}h`} /><Front of="bank" x={133} y={216} k={0.3} id={`${id}b`} />
        <g ref={th} className="sgo-th"><path d={KNOT} /><path d={KNOT} /><path d={KNOT} /></g>
      </svg>
    </div>
  );
}
