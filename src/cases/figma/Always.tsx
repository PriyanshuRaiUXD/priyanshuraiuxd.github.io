import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { worldOf } from '../../board/core/worlds';
import { embedOf, FIGMA, type FigmaProto } from '../../data/figma';
import { Btn } from '../../ui/kit';
import { useFigma } from './wait';
import './try.css';
import './always.css';

/* The final prototype, one press away at any moment. A button stays in sight while
   the page scrolls below it. It opens the Figma prototype large, and Close (or
   Escape) leads back to exactly the same place. Once loaded, the prototype stays
   as it was left. The page shell (cases/kit.tsx) puts it on every project; without
   a link in data/figma.ts there is no button. Nothing is asked from Figma before
   the press. Where the page shows the prototype itself, the button makes room. */
export function Always({ slug, demo }: { slug: string; /** lab only */ demo?: FigmaProto }) { const p = demo ?? FIGMA[slug]; return p ? <Button key={p.link} slug={slug} p={p} still={demo?.still} /> : null; }

function Button({ slug, p, still = `/figma/${slug}.webp` }: { slug: string; p: FigmaProto; still?: string }) {
  const w = worldOf(slug)!, { state, run, frame, ask } = useFigma(embedOf(p, p.final ? p.ids?.[p.final] : undefined), p.client, undefined, p.home), box = useRef<HTMLDialogElement>(null), me = useRef<HTMLDivElement>(null), [away, setAway] = useState(false), [pw, ph] = p.size, [px, py] = p.pad ?? [48, 48], live = state === 'live';
  useEffect(() => { const page = me.current!.closest('.c-case') ?? document, on = new Set<Element>(), io = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) on.add(e.target); else on.delete(e.target); setAway(on.size > 0); }, { rootMargin: '-45% 0px' });
    /* the parts of a page arrive one after the other */
    const look = () => page.querySelectorAll('.f-try, .f-stage:has(.f-use)').forEach((e) => io.observe(e)); look(); const mo = new MutationObserver(look); mo.observe(page, { childList: true, subtree: true }); return () => { io.disconnect(); mo.disconnect(); }; }, []);
  const open = () => { box.current!.showModal(); if (!live && state !== 'asking') ask(); };
  return (
    <div ref={me} className="f-always" data-kind={p.kind} data-state={state} data-tone={w.tone} data-away={away ? '' : undefined} inert={away} style={{ '--pw': pw, '--ph': ph, '--line': w.ink } as CSSProperties}>
      <Btn className="f-go" aria-label={`Use the prototype of ${w.name}`} onClick={open}>
        <svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true">{p.kind === 'phone' ? <path d="M6 1.500H14A2 2 0 0 1 16 3.500V18.500A2 2 0 0 1 14 20.500H6A2 2 0 0 1 4 18.500V3.500A2 2 0 0 1 6 1.500ZM8.500 17.500H11.500" /> : <path d="M2.500 3H17.500A1.500 1.500 0 0 1 19 4.500V14.500A1.500 1.500 0 0 1 17.500 16H2.500A1.500 1.500 0 0 1 1 14.500V4.500A1.500 1.500 0 0 1 2.500 3ZM6 20H14M10 16V20" />}</svg>Use the prototype</Btn>
      <dialog ref={box} className="f-box" aria-label={`Prototype of ${w.name}`}>
        <p className="f-bar"><b>{w.name}</b>{p.whole && <a className="k-link f-whole" href={p.whole} target="_blank" rel="noreferrer">Ask for the whole project file</a>}<button type="button" onClick={() => box.current!.close()}>Close</button><i aria-hidden="true" /></p>
        <div className="f-glass">
          {run > 0 && <iframe key={run} ref={frame} title={`Prototype of ${w.name} in Figma. The arrow keys turn the screens, Tab leaves it.`} allow="fullscreen" style={{ left: -px, top: -py, width: `calc(100% + ${2 * px}px)`, height: `calc(100% + ${2 * py}px)` }} />}
          <img src={still} alt="" width={pw} height={ph} loading="lazy" decoding="async" data-off={live ? '' : undefined} />
          {state === 'slow' && <div className="f-say f-slow"><p>Figma is not answering right now.</p><p><button type="button" className="k-link" onClick={ask}>Ask again</button><a className="k-link" href={p.link} target="_blank" rel="noreferrer">Open it in Figma</a></p></div>}
        </div>
      </dialog>
      <p className="k-hide" role="status">{state === 'asking' ? 'The prototype is loading.' : live ? 'The prototype is ready.' : ''}</p>
    </div>
  );
}
