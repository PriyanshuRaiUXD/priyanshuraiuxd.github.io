import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { worldOf } from '../../board/core/worlds';
import { embedOf, FIGMA, type FigmaProto } from '../../data/figma';
import { usePhone } from '../../phone/when';
import { Btn } from '../../ui/kit';
import { shell } from './shell';
import { useFigma } from './wait';
import './try.css';
import './stage.css';

/* THE STAGE. Everything on a page that behaves like the product stands here, and it
   is the Figma prototype. For whoever only scrolls, the drawn device shows a
   picture of the right screen for every moment, so the whole story is there at
   once and nothing is asked from Figma. "Use it" loads Figma, once for the whole
   page: the golden line runs around the device until it is there, then the
   pictures are gone. From then on page and prototype lead each other. A press on
   a number, or scrolling on, opens the screen of that moment in Figma. And when
   somebody runs into a fault inside Figma, the page goes to that moment and the
   line ties its knot.
   For that Figma wants an app id (`client`, data/figma.ts). Without one a screen can
   only be opened by loading it: then a new moment brings its picture back, and
   one press opens it. If Figma doesn't answer, the pictures stay. */
export interface Shot { /** name of the frame in the file: `ids` in data/figma.ts knows its address */ frame: string; /** the same screen as a picture */ src: string; /** what one sees on it */ alt: string }

export function Stage({ slug, shots, at, onAt, kind = 'phone', size = [390, 844], className = '', style, demo }: {
  slug: string; /** one for each moment, in the order of `useTries`. The same screen may come twice */ shots: readonly Shot[];
  /** the moment that is shown */ at: number; /** somebody has reached the screen of another moment inside Figma */ onAt?: (i: number) => void;
  /** the device, as long as there is no file yet */ kind?: FigmaProto['kind']; size?: readonly [number, number]; className?: string; style?: CSSProperties; /** lab only */ demo?: FigmaProto;
}) {
  const p = demo ?? FIGMA[slug], w = worldOf(slug)!, phone = usePhone(), shot = shots[at]!, [pw, ph] = p?.size ?? size, [px, py] = p?.pad ?? [48, 48], k = p?.kind ?? kind, ids = p?.ids;
  /** which screen Figma opens with. It only changes when somebody presses */ const [first, setFirst] = useState(shot.frame), box = useRef<HTMLDialogElement>(null), dev = useRef<HTMLDivElement>(null), [large, setLarge] = useState(false), [seen, setSeen] = useState<string | null>(null), [s, setS] = useState<[number, number]>([0, 0]);
  /* what Figma shows, and what the page has asked for: while Figma is on its way there, its answers are only echoes */
  const shows = useRef<string | null>(null), wants = useRef<{ id: string; until: number } | null>(null), now = useRef(at); now.current = at;
  const heard = useCallback((id: string) => {
    shows.current = id; const q = wants.current; if (q) { if (id === q.id) wants.current = null; if (performance.now() < q.until) return; wants.current = null; }
    if (ids?.[shots[now.current]!.frame] === id) return;
    /* the next moment with this screen, else the nearest one before */
    const all = shots.map((x, i) => (ids?.[x.frame] === id ? i : -1)).filter((i) => i >= 0), i = all.find((x) => x > now.current) ?? all[all.length - 1]; if (i !== undefined) onAt?.(i);
  }, [ids, shots, onAt]);
  const { state, run, frame, ask, tell } = useFigma(p ? embedOf(p, ids?.[first]) : null, p?.client, heard, p?.home), live = state === 'live', steer = !!p?.client;

  useLayoutEffect(() => { const e = dev.current!, f = () => setS([e.offsetWidth, e.offsetHeight]); f(); const ro = new ResizeObserver(f); ro.observe(e); return () => ro.disconnect(); }, []);
  /* the pictures of the neighbours come first, so that no moment ever begins empty */
  useEffect(() => { for (const x of [shots[at + 1], shots[at + 2], shots[at - 1]]) if (x) new Image().src = x.src; }, [at, shots]);
  /* Figma is there: it opens the screen of the moment */
  useEffect(() => { if (!live || !steer) return; const id = ids?.[shots[at]!.frame]; if (!id || id === shows.current) return; wants.current = { id, until: performance.now() + 1500 }; tell({ type: 'NAVIGATE_TO_FRAME_AND_CLOSE_OVERLAYS', data: { nodeId: id } }); }, [at, live, steer, ids, shots, tell]);

  /* a <dialog> that usually just lies in the page. Large, the browser keeps the focus inside and closes on Escape. The frame never leaves the page, so nothing loads twice */
  useLayoutEffect(() => { box.current!.setAttribute('open', ''); }, []);
  const grow = () => { const d = box.current!; if (d.matches(':modal')) return; d.removeAttribute('open'); d.showModal(); setLarge(true); }, shrink = () => { box.current!.setAttribute('open', ''); setLarge(false); };
  /** without an app id: which moment is loaded */ const stale = live && !steer && seen !== null && seen !== shot.frame;
  useEffect(() => { if (live && !steer) setSeen((q) => q ?? first); }, [live, steer, first]);
  const start = () => { if (phone) grow(); if (live && !stale) return; setFirst(shot.frame); setSeen(shot.frame); shows.current = null; ask(); };
  const covered = !live || stale || (phone && !large), can = !!p && (!ids || !!ids[shot.frame]);
  return (
    <div className={`f-stage ${className}`} data-kind={k} data-state={state} data-tone={w.tone} style={{ '--pw': pw, '--ph': ph, '--line': w.ink, ...style } as CSSProperties}>
      <div ref={dev} className="f-dev">
        {s[0] > 0 && <Device w={s[0]} h={s[1]} kind={k} />}
        <dialog ref={box} className="f-box" aria-label={`Prototype of ${w.name}`} onClose={shrink}>
          <p className="f-bar"><b>{w.name}</b><button type="button" onClick={() => box.current!.close()}>Close</button><i aria-hidden="true" /></p>
          <div className="f-glass" data-screen={shot.frame}>
            {run > 0 && <iframe key={run} ref={frame} title={`Prototype of ${w.name} in Figma. The arrow keys turn the screens, Tab leaves it.`} allow="fullscreen" style={{ left: -px, top: -py, width: `calc(100% + ${2 * px}px)`, height: `calc(100% + ${2 * py}px)` }} />}
            <Pictures shot={shot} off={!covered} size={[pw, ph]} />
            {can && covered && state !== 'asking' && state !== 'slow' && <button type="button" className="f-pic" tabIndex={-1} aria-hidden="true" onClick={start} />}
          </div>
        </dialog>
      </div>
      {p && <p className="f-use">
        {state === 'slow' ? <><span>Figma is not answering right now.</span><button type="button" className="k-link" onClick={start}>Ask again</button><a className="k-link" href={p.link} target="_blank" rel="noreferrer">Open it in Figma</a></>
          : live && !stale ? <>{phone && !large && <Btn onClick={grow}>Go on</Btn>}<span>This is the real prototype, in Figma.</span></>
          : <><Btn disabled={!can || state === 'asking'} onClick={start}>{state === 'asking' ? 'It is coming' : stale ? 'Use this one' : 'Use it'}</Btn>{!live && <span>It loads from Figma, in the USA, once you press.</span>}</>}
      </p>}
      <p className="k-hide" role="status">{state === 'asking' ? 'The Figma prototype is loading.' : live ? 'The Figma prototype is ready.' : ''}</p>
    </div>
  );
}

/** the picture of this moment, and for a blink the one before it below, so that nothing flashes */
function Pictures({ shot, off, size: [w, h] }: { shot: Shot; off: boolean; size: readonly [number, number] }) {
  const [last, setLast] = useState<Shot | null>(null), was = useRef(shot);
  useEffect(() => { if (was.current.src === shot.src) return; setLast(was.current); was.current = shot; const id = window.setTimeout(() => setLast(null), 320); return () => window.clearTimeout(id); }, [shot]);
  return <>{last && !off && <img src={last.src} alt="" width={w} height={h} />}<img key={shot.src} className="f-now" src={shot.src} alt={off ? '' : shot.alt} width={w} height={h} decoding="async" data-off={off ? '' : undefined} /></>;
}

function Device({ w, h, kind }: { w: number; h: number; kind: FigmaProto['kind'] }) {
  const d = shell(w, h, kind); return <svg className="f-shell" width={d.W} height={d.H} style={{ left: -d.x, top: -d.y }} aria-hidden="true"><path className="f-rule" d={d.rule} /><path className="f-out" d={d.out} /><path className="f-in" d={d.inner} /><path className="f-ring" d={d.ring} pathLength={1} /></svg>;
}
