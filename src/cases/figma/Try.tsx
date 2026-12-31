import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { worldOf } from '../../board/core/worlds';
import { embedOf, FIGMA, type FigmaProto } from '../../data/figma';
import { usePhone } from '../../phone/when';
import { Btn } from '../../ui/kit';
import { Knots } from '../tries';
import { cable, shell } from './shell';
import { useFigma } from './wait';
import './try.css';

/* The Figma prototype of a project, inside the page. A drawn device with a still
   picture in it. Nothing is asked from Figma before somebody presses. Then the
   golden line runs once around the device while Figma loads behind the picture,
   and when it is there the picture is simply gone: it was the first screen. With
   `tries` in the list the row of all versions stands above it (cases/tries.tsx);
   their pictures are called <slug>-1.webp, <slug>-2.webp ... */

export function Try({ slug, title, lead, tasks = [], alt, still = `/figma/${slug}.webp`, demo }: {
  slug: string; title: ReactNode; lead?: ReactNode;
  /** at most three small things to do in it. Leave them out where the page has shown them already */ tasks?: ReactNode[];
  /** what the first screen shows */ alt: string; still?: string;
  /** lab only */ demo?: FigmaProto;
}) {
  const proto = demo ?? FIGMA[slug];
  return proto ? <Inner key={proto.link} {...{ slug, title, lead, tasks, alt, still, proto }} /> : null;
}

function Inner({ slug, title, lead, tasks, alt, still, proto }: { slug: string; title: ReactNode; lead?: ReactNode; tasks: ReactNode[]; alt: string; still: string; proto: FigmaProto }) {
  const w = worldOf(slug)!, all = proto.tries ?? [], [n, setN] = useState(all.length), src = embedOf(proto, all[n - 1]?.frame), phone = usePhone(), { state, run, frame, ask } = useFigma(src, proto.client), [large, setLarge] = useState(false);
  const sec = useRef<HTMLElement>(null), dev = useRef<HTMLDivElement>(null), box = useRef<HTMLDialogElement>(null), [at, setAt] = useState<{ W: number; H: number; w: number; h: number; x: number; y: number } | null>(null);
  const [pw, ph] = proto.size, [px, py] = proto.pad ?? [48, 48];

  /* where the device stands, for the drawing around it and the line that leads to it */
  useLayoutEffect(() => {
    const fit = () => { const s = sec.current!.getBoundingClientRect(), d = dev.current!.getBoundingClientRect(); setAt({ W: s.width, H: s.height, w: d.width, h: d.height, x: d.left - s.left, y: d.top - s.top }); }; fit();
    const ro = new ResizeObserver(fit); ro.observe(sec.current!); ro.observe(dev.current!); return () => ro.disconnect();
  }, []);

  /* a <dialog> that usually just lies in the page. Large, the browser itself keeps the focus inside, closes on Escape and gives the focus back. The frame is never taken out of the page, so nothing loads twice. */
  useLayoutEffect(() => { box.current!.setAttribute('open', ''); }, []);
  const grow = () => { const d = box.current!; if (d.matches(':modal')) return; d.removeAttribute('open'); d.showModal(); setLarge(true); };
  const shrink = () => { box.current!.setAttribute('open', ''); setLarge(false); };

  const start = () => { if (phone) grow(); if (state !== 'live') ask(); };

  /* an older version: the same device, another starting point. It asks Figma at once, because a number was pressed */
  const older = (k: number) => { if (k === n && state !== 'still') return; setN(k); if (phone) grow(); ask(); };

  if (!src) return null;
  const again = ask, covered = state !== 'live' || (phone && !large);
  return (
    <section ref={sec} id="use" data-part="Use it yourself" className="c-sec f-try" data-kind={proto.kind} data-state={state} style={{ '--pw': pw, '--ph': ph, '--line': w.ink } as CSSProperties}>
      <div className="f-words"><h2 className="k-h c-h" data-size="m">{title}</h2>{lead && <p className="c-lead">{lead}</p>}
        {all.length > 1 && <Knots names={all.map((t) => t.name)} at={n} tied={all.length - 1} onAt={older} label="All tries, in Figma" className="f-tries" />}
        <p className="f-press">{state === 'live' && !phone ? <><Btn quiet onClick={again}>Start again</Btn>{proto.kind !== 'phone' && <Btn quiet onClick={grow}>Make it large</Btn>}</> : <Btn size="l" disabled={state === 'asking' && !phone} onClick={start}>{state === 'asking' && !phone ? 'It is coming' : state === 'slow' ? 'Ask again' : run ? 'Go on' : 'Use the prototype'}</Btn>}</p>
      </div>

      {at && <svg className="f-cable" width={at.W} height={at.H} aria-hidden="true"><path d={cable(at)} /></svg>}
      <div ref={dev} className="f-dev">
        {at && <Shell w={at.w} h={at.h} kind={proto.kind} />}
        <dialog ref={box} className="f-box" aria-label={`Prototype of ${w.name}`} data-tone={w.tone} onClose={shrink}>
          <p className="f-bar"><b>{w.name}</b><button type="button" onClick={() => box.current!.close()}>Close</button><i aria-hidden="true" /></p>
          <div className="f-glass">
            {run > 0 && <iframe key={run} ref={frame} title={`Prototype of ${w.name} in Figma. The arrow keys turn the screens, Tab leaves it.`} allow="fullscreen" style={{ left: -px, top: -py, width: `calc(100% + ${2 * px}px)`, height: `calc(100% + ${2 * py}px)` }} />}
            <img src={all.length > 1 && n < all.length ? still.replace('.webp', `-${n}.webp`) : still} alt={state === 'live' ? '' : alt} width={pw} height={ph} loading="lazy" decoding="async" data-off={covered ? undefined : ''} />
            {/* the picture can be pressed too; the button beside it is the one for the keyboard */}
            {covered && state !== 'asking' && state !== 'slow' && <button type="button" className="f-pic" tabIndex={-1} aria-hidden="true" onClick={start} />}
            {state === 'slow' && <div className="f-say f-slow"><p>Figma is not answering right now.</p>{large && <p><button type="button" className="k-link" onClick={again}>Ask again</button><a className="k-link" href={proto.link} target="_blank" rel="noreferrer">Open it in Figma</a></p>}</div>}
          </div>
        </dialog>
      </div>

      <div className="f-tasks">
        {tasks.length > 0 && <><h3>Try this</h3><ol>{tasks.map((t, i) => <li key={i}>{t}</li>)}</ol></>}
        <p className="f-foot">
          {state !== 'live' && <span>It loads from Figma, in the USA, once you press.</span>}
          <a className="k-link" href={proto.link} target="_blank" rel="noreferrer">Open it in Figma</a>
        </p>
      </div>
      <p className="k-hide" role="status">{state === 'asking' ? 'The prototype is loading.' : state === 'live' ? 'The prototype is ready.' : ''}</p>
    </section>
  );
}

/** the drawn device. Its edge is ruled like an engraving, its outline is the way the golden line takes. */
function Shell({ w, h, kind }: { w: number; h: number; kind: FigmaProto['kind'] }) {
  const s = shell(w, h, kind);
  return <svg className="f-shell" width={s.W} height={s.H} style={{ left: -s.x, top: -s.y }} aria-hidden="true"><path className="f-rule" d={s.rule} /><path className="f-out" d={s.out} /><path className="f-in" d={s.inner} /><path className="f-ring" d={s.ring} pathLength={1} /></svg>;
}
