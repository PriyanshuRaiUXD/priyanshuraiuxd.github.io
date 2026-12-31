import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { worldOf } from '../../board/core/worlds';
import { embedOf, FIGMA, type FigmaProto } from '../../data/figma';
import { useFigma } from './wait';
import './here.css';

/* A real screen where it is explained. The working one stands in the page. As
   soon as the project has a Figma file in the list (data/figma.ts) and `at` is
   one of its starting points, one quiet line under the screen opens exactly
   this screen of the prototype, on the same glass: the golden line runs around
   it while Figma loads, then the working screen makes room. Without a link this
   is only the screen. `data-screen`: what is read in here belongs to the app. */
export function Here({ slug, at, children, round = 0, className = '', style, demo }: {
  slug: string; /** name of the starting point in the list */ at: string; children: ReactNode;
  /** how round the corners of the glass are, as a share of its width */ round?: number; className?: string; style?: CSSProperties; /** lab only */ demo?: FigmaProto;
}) {
  const p = demo ?? FIGMA[slug], start = p?.at?.[at];
  return <div className={`f-here ${className}`} style={style} data-screen={at}>{p && (start || demo) ? <Both {...{ slug, round, proto: { ...p, start } }}>{children}</Both> : children}</div>;
}

function Both({ slug, proto, round, children }: { slug: string; proto: FigmaProto & { start?: string }; round: number; children: ReactNode }) {
  const w = worldOf(slug)!, { state, run, frame, ask, leave } = useFigma(embedOf(proto, proto.start), proto.client), box = useRef<HTMLDivElement>(null), [s, setS] = useState<[number, number]>([0, 0]), id = useId(), [px, py] = proto.pad ?? [48, 48], on = state === 'live';
  useLayoutEffect(() => { const fit = () => setS([box.current!.offsetWidth, box.current!.offsetHeight]); fit(); const ro = new ResizeObserver(fit); ro.observe(box.current!); return () => ro.disconnect(); }, []);
  return (
    <>
      <div ref={box} className="f-here-g" data-state={state} style={{ borderRadius: s[0] * round }}>
        <div className="f-here-own" inert={on}>{children}</div>
        {run > 0 && <div className="f-here-f" style={{ background: w.ground }}><iframe key={run} ref={frame} id={id} title={`This screen of ${w.name} as a Figma prototype. The arrow keys turn the screens, Tab leaves it.`} allow="fullscreen" style={{ left: -px, top: -py, width: `calc(100% + ${2 * px}px)`, height: `calc(100% + ${2 * py}px)` }} /></div>}
        <svg className="f-here-r" width={s[0]} height={s[1]} aria-hidden="true"><rect x="-2" y="-2" width={s[0] + 4} height={s[1] + 4} rx={s[0] * round + 2} pathLength={1} /></svg>
      </div>
      <p className="f-here-p">{state === 'slow' ? <><span>Figma is not answering right now.</span><button type="button" className="k-link" onClick={ask}>Ask again</button></> : on ? <button type="button" className="k-link" onClick={leave}>Back to the page</button> : state === 'asking' ? <span>It is coming</span> : <button type="button" className="k-link" onClick={ask}>Open this screen in Figma</button>}</p>
      <p className="k-hide" role="status">{state === 'asking' ? 'The Figma prototype is loading.' : on ? 'The Figma prototype is ready.' : ''}</p>
    </>
  );
}
