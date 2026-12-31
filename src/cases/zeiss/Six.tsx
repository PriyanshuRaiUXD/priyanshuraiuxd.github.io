import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject, type UIEvent } from 'react';
import { Seg } from '../../ui/kit';
import { earOf, HearPane, HUE, MARKS, MovePane, PhotoPane, ScanPane, SHORT, TINY, TITLE, VIEWS, type MarkId, type Side, type View } from './panes';
import { Own } from './Own';
import { isWide, type Box, type Sheet } from './sheets';
import { Strip } from './Strip';

/* THE SCREEN. Four views of one ear and one control below them, in any of the
   six layouts. It is the same screen that the eardrum of the first window
   turns into, and the one that rearranges itself in the loop with the tries. */

/** a sheet as wide as the place it stands in */
export function useFrame(): [RefObject<HTMLDivElement | null>, boolean] {
  const wrap = useRef<HTMLDivElement>(null), [slim, setSlim] = useState(false);
  useEffect(() => { const el = wrap.current; if (!el) return; const f = () => { const s = el.clientWidth < 620; setSlim(s); el.style.setProperty('--z', String(el.clientWidth / (s ? 390 : 1240))); }; f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  return [wrap, slim];
}
/** which ear, in the signs and colours of the trade */
export const Ears = ({ side, set, short, className }: { side: Side; set: (s: Side) => void; short?: boolean; className?: string }) => <Seg label="Which ear" value={side} onChange={set} className={className} options={[['R', <><em style={{ color: HUE.R }}>O</em> Right{short ? '' : ' ear'}</>], ['L', <><em style={{ color: HUE.L }}>X</em> Left{short ? '' : ' ear'}</>]] as const} />;
export const Behind = ({ fluid, set }: { fluid: boolean; set: (f: boolean) => void }) => <Seg label="Behind the eardrum" value={fluid ? 'f' : 'a'} onChange={(s) => set(s === 'f')} options={[['a', 'Air'], ['f', 'Fluid']] as const} />;

export interface ScreenProps {
  sheet: Sheet; slim: boolean; phone: boolean; /** which of the six versions */ v?: number; main: View; tab?: View; side: Side; fluid: boolean; tone: number; set: (t: number) => void; run: boolean; onRun: () => void;
  /** the pictures swing */ on: boolean; /** version 1 is only paper */ live?: boolean;
  /** shown small: its words are drawn a size larger */ tight?: boolean;
  /** as quiet as it opens: without the names in the picture, without the marks on the photo, without the second line of the grey */ calm?: boolean;
  /** the picture is still being taken: how much of it, and it doesn't swing */ beams?: RefObject<number>; still?: boolean;
  onMain: (v: View) => void; onSide: (s: Side) => void; onFluid?: (f: boolean) => void; onTouch?: () => void;
  area?: Ref<HTMLDivElement>; long?: boolean; onScroll?: (e: UIEvent<HTMLDivElement>) => void;
  /** more in the area of the views, in each view, and on top of everything */ inArea?: ReactNode; inPane?: (x: View, b: Box) => ReactNode; children?: ReactNode;
}
export function Screen({ sheet: S, slim, phone, v = 6, main, tab = 'move', side, fluid, tone: t, set, run, onRun, on, live = true, calm, tight, beams, still, onMain, onSide, onFluid, onTouch, area, long, onScroll, inArea, inPane, children }: ScreenProps) {
  const [marks, setMarks] = useState<MarkId | null>(null), box = S.lay[v]!(main, tab), ear = earOf(side, fluid);
  return (
    <div className="v-app" data-v={v} data-slim={slim ? '' : undefined} data-paper={live ? undefined : ''} data-calm={calm ? '' : undefined} data-tight={tight ? '' : undefined} style={{ width: S.W, height: S.H, '--top': `${S.top}px` } as CSSProperties}>
      {!phone && <header className="v-head"><b>ENT viewer</b><Own />
        <div className="v-set" inert={!live}><Ears side={side} set={onSide} />{onFluid && <Behind fluid={fluid} set={onFluid} />}</div>
      </header>}
      <div ref={area} className="v-area" data-long={long ? '' : undefined} style={{ height: S.top + S.h }} onScroll={onScroll}>
        {inArea}
        {VIEWS.map((x) => { const b = box[x], wide = isWide(b, slim), sm = v === 6 && x !== main;
          return (
            <div key={x} className="v-pane" tabIndex={-1} data-view={x} data-small={wide ? undefined : ''} style={{ left: b[0], top: b[1], width: b[2], height: b[3], opacity: b[4] ? 0 : 1, visibility: b[4] ? 'hidden' : 'visible' }}>
              <p className="v-t"><b>{TITLE[x][0]}</b>{calm ? <span>{/* a pane as narrow as a stamp cuts the longer one off */ slim || b[2] < 280 ? (wide ? SHORT : TINY)[x] : wide && x !== 'scan' ? TITLE[x][1] : SHORT[x]}</span> : wide && <span>{TITLE[x][1]}</span>}{wide && x === 'photo' && live && !calm && <i className="v-marks">{MARKS.map(([id, n]) => <button type="button" key={id} aria-pressed={marks === id} onClick={() => { onTouch?.(); setMarks((k) => (k === id ? null : id)); }}>{n}</button>)}</i>}</p>
              <div className="v-in" aria-hidden={!live}>
                {x === 'scan' && <ScanPane tone={t} side={side} fluid={fluid} big={wide} on={on && live} gold={v === 6} plain={calm} still={still} beams={beams} />}
                {x === 'move' && <MovePane tone={t} side={side} fluid={fluid} set={set} plain={calm} />}
                {x === 'hear' && <HearPane tone={t} side={side} fluid={fluid} set={set} plain={calm} />}
                {x === 'photo' && <PhotoPane tone={t} side={side} fluid={fluid} big={wide} on={on && live && !still && !b[4]} marks={calm ? null : marks} />}
              </div>
              {inPane?.(x, b)}
              {sm && <button type="button" className="v-open" aria-label={`Enlarge: ${TITLE[x][0]}, ${TITLE[x][1]}`} onClick={(e) => { onMain(x); e.currentTarget.parentElement!.focus({ preventScroll: true }); }}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 4H16v4.500M8.500 16H4v-4.500M16 4l-5 5M4 16l5-5" /></svg></button>}
            </div>
          ); })}
      </div>
      {!phone && <div className="v-foot" inert={!live}><Strip tone={t} ear={ear} set={set} run={run} onRun={onRun} /></div>}
      {children}
    </div>
  );
}
