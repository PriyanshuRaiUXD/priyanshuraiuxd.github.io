import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Scale } from '../../phone/Scale';
import { usePhone } from '../../phone/when';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { Chapter, part } from '../kit';
import { useTries, Way, type Stop } from '../tries';
import { nano, TONES } from './ear';
import { PaperBar, Sketch } from './Paper';
import { Own } from './Own';
import { earOf, frac, SHORT, type Side, type View } from './panes';
import { PHONE, phoneSheet, SLIM, WIDE, type Box, type Sheet } from './sheets';
import { Behind, Ears, Screen, useFrame } from './Six';
import { setTone, toneNow, turn, useToneWhile } from './tone';
import './versions.css';

/* THE SIX VERSIONS OF 2024. One screen that stands still and rearranges itself:
   the same four views slide and grow from version to version, and every version
   can be used. A moment after each one stands there, a golden ring lies around
   the thing that was wrong with it, and the line gets its knot. After the third
   one the visitor decides, and both answers are versions that really existed. */
export const NAMES = ['boxes on paper', 'charts first', 'picture first', 'tabs', 'one long page', 'four panes', 'both ears in one chart'] as const;
/* first what I changed, then what was still wrong, the way everybody can see it. Nobody's words: there is no record of who said what */
const SAY: readonly (readonly [string, string])[] = [
  ['Version 1: four boxes on paper.', 'All look the same. Where do you look first?'],
  ['Version 2: I made the charts big.', 'Now the picture is too small.'],
  ['Version 3: I made the picture big.', 'Now the charts are too small to read. What would you do?'],
  ['Version 4: I put the charts behind tabs.', 'Now you see only one chart at a time.'],
  ['Version 5: I put all four on one long page.', 'Now two of them are hidden below.'],
  ['Version 6: all four stay in view.', 'Press a small one and it grows. But you see only one ear at a time.'],
];
const N = SAY.length, STOPS: readonly Stop[] = SAY.map((_, i) => ({ u: i / N, n: i + 1 }));
const TABS = ['move', 'hear', 'photo'] as const, SMALL = ['move', 'hear', 'photo'] as const, ALL: View[] = ['scan', 'move', 'photo', 'hear'];
/** height of the scale and of the two switches below the picture, on the phone */
const RULE = 98, SWITCH = 68;

/** the row further down (version 7) opens an older one here */
let open: ((n: number) => void) | null = null;
export const openVersion = (n: number) => open?.(n);

/** what was wrong, as a place on the sheet */
function fault(S: Sheet, v: number, main: View, tab: View, k: number): Box | null {
  const L = S.lay[v]!(main, tab), T = S.tabs as { left: number; top: number; width: number };
  if (v === 1) return L[ALL[k % 4]!]; if (v === 2) return L.scan; if (v === 4) { const i = (TABS.indexOf(tab as 'move') === 1 ? 0 : 1); return [T.left + (i * T.width) / 3, T.top, T.width / 3, 40]; } if (v === 5) return [S.lay[5]!(main, tab).scan[0], S.top + S.h - 62, S.lay[5]!(main, tab).scan[2], 56];
  if (v === 3) { const b = SMALL.map((x) => L[x]), x = Math.min(...b.map((q) => q[0])), y = Math.min(...b.map((q) => q[1])); return [x, y, Math.max(...b.map((q) => q[0] + q[2])) - x, Math.max(...b.map((q) => q[1] + q[3])) - y]; }
  return null;
}

export function Versions() { const phone = usePhone(); return <All key={String(phone)} phone={phone} />; }
function All({ phone }: { phone: boolean }) {
  const { sec, at: v, go, pick } = useTries(STOPS), [main, setMain] = useState<View>('scan'), [tab, setTab] = useState<View>('move'), [side, setSide] = useState<Side>('R'), [fluid, setFluid] = useState(false), [run, setRun] = useState(false), [scroll, setScroll] = useState(0), [fit, setFit] = useState({ h: PHONE.h, both: false });
  const [see, on, ever] = useVisible<HTMLDivElement>(0.4), [wrap, slim] = useFrame(), area = useRef<HTMLDivElement>(null), tick = useRef(0), tone = useToneWhile(on), S = useMemo(() => (phone ? phoneSheet(fit.h) : slim ? SLIM : WIDE), [phone, slim, fit.h]), far = S.long - S.h, live = v > 1, ear = useMemo(() => earOf(side, fluid), [side, fluid]);
  useEffect(() => { open = pick; return () => { open = null; }; }, [pick]);

  /* every version begins as it was: at its top, with its first tab, with its picture large. A moment later its fault shows */
  const [broke, setBroke] = useState(false), [box, setBox] = useState(0), [top, setTop] = useState(0);
  useLayoutEffect(() => { setBroke(false); setBox(0); if (area.current) area.current.scrollTop = 0; setScroll(0); if (v === 4) setTab('move'); if (v === 6) setMain('scan'); }, [v]);
  useEffect(() => { if (!on) return; setTop((t) => Math.max(t, v)); if (v === N) return; const id = window.setTimeout(() => setBroke(true), calmMotion() ? 0 : v === 1 ? 1300 : 600); return () => window.clearTimeout(id); }, [v, on]);
  /* on paper nobody could say which one: the ring doesn't know either */
  useEffect(() => { if (v !== 1 || !broke || !on || calmMotion()) return; const id = window.setInterval(() => setBox((b) => b + 1), 720); return () => window.clearInterval(id); }, [v, broke, on]);
  /* what is different from the third one is shown once by itself: a small pane is pressed, and it grows */
  const shown = useRef(false), mine = useRef(false); useEffect(() => { if (v !== N || !on || shown.current || calmMotion()) return; const id = window.setTimeout(() => { shown.current = true; if (!mine.current) setMain('move'); }, 1100); return () => window.clearTimeout(id); }, [v, on]);
  const tied = Math.max(top - 1, broke && v === top ? v : 0), ring = broke ? fault(S, v, main, tab, box) : null;

  /* the phone: what the words and the control leave belongs to the screen */
  const stage = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!phone) return; const f = () => { const s = stage.current!, z = s.clientWidth / 390, room = s.getBoundingClientRect().bottom - words.current!.getBoundingClientRect().bottom - 8 - RULE - 8, both = room - SWITCH >= 400 * z, h = Math.round(Math.max(284, Math.min(440, (room - (both ? SWITCH : 0)) / z))); setFit((o) => (o.h === h && o.both === both ? o : { h, both })); };
    f(); const ro = new ResizeObserver(f); ro.observe(stage.current!); ro.observe(words.current!); return () => ro.disconnect();
  }, [phone]);

  const set = useCallback((t: number) => { turn(t); setRun(false); }, []);
  useLoop(run && on, (_, dt) => { tick.current += dt * 46; if (Math.abs(tick.current - toneNow()) > 4) tick.current = toneNow() + dt * 46; setTone(tick.current > TONES ? 1 : tick.current); });
  const high = useCallback((n: number) => 4 + nano(frac(n), ear) / 11.6, [ear]);
  const tabKey = (e: KeyboardEvent<HTMLDivElement>) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = TABS[(TABS.indexOf(tab as 'move') + d + 3) % 3]!; setTab(n); e.currentTarget.querySelector<HTMLElement>(`[data-tab=${n}]`)?.focus(); };
  const last = (n: number) => { if (n <= N) pick(n); else document.getElementById('seven')?.scrollIntoView({ behavior: calmMotion() ? 'instant' : 'smooth' }); };
  const q = phone ? 1 : 7, ringed = (b: Box): CSSProperties => ({ left: b[0] - q, top: b[1] - q, width: b[2] + 2 * q, height: b[3] + 2 * q }), ask = v === 3 && broke;
  return (
    <section ref={sec} id="tries" data-part={part(4)} className="z-vers" style={{ height: `${100 + 32 * N}svh` }}>
      <div ref={(n) => { stage.current = n; see.current = n; }} className="z-vers-s">
        {!phone && <Chapter n={4} className="z-vers-n" />}
        <Way names={NAMES} at={v} tied={tied} onAt={last} label="All seven versions" />
        <div ref={words}><div className="z-vers-w">{SAY.map(([name, why], i) => <div key={name} data-on={v === i + 1 ? '' : undefined} aria-hidden={v !== i + 1}><h2 className="k-h c-h" data-size="m">{name}</h2><p>{why}</p></div>)}</div>{/* on the phone the screen has no head that could say it */ phone && <Own className="z-vers-own" />}</div>
        <div ref={wrap} className="v-wrap" data-screen={`v${v}`} style={{ aspectRatio: `${S.W} / ${S.H}` }}>
          <Screen sheet={S} slim={slim} phone={phone} v={v} main={main} tab={tab} side={side} fluid={fluid} tone={tone} set={set} run={run} onRun={() => setRun((r) => !r)} on={on} live={live}
            calm onMain={(x) => { mine.current = true; setMain(x); }} onSide={setSide} onFluid={setFluid} area={area} /* on the phone the thumb moves the page, and the button in it moves this one */ long={v === 5 && !phone} onScroll={(e) => setScroll(v === 5 ? e.currentTarget.scrollTop : 0)}
            inArea={v === 4 && <div className="v-tabs" role="tablist" aria-label="Which chart" style={S.tabs} onKeyDown={tabKey}>{TABS.map((x) => <button type="button" role="tab" key={x} data-tab={x} aria-selected={tab === x} tabIndex={tab === x ? 0 : -1} onClick={() => setTab(x)}>{SHORT[x]}</button>)}</div>}
            inPane={(x, b) => <Sketch view={x} w={b[2]} h={b[3]} on={!live && ever} />}>
            {v === 5 && <div className="v-rail" aria-hidden="true" style={{ top: S.top, height: S.h }}><i style={{ top: `${(scroll / S.long) * 100}%`, height: `${(S.h / S.long) * 100}%` }} /></div>}
            {v === 5 && <button type="button" className="v-below" style={{ top: S.top + S.h - 52 }} onClick={() => area.current!.scrollTo({ top: scroll < far / 2 ? far : 0, behavior: calmMotion() ? 'auto' : 'smooth' })}>{scroll < far / 2 ? 'Two more are down here' : 'Back to the top'}</button>}
            {!phone && <PaperBar w={S.W - 28} on={!live && ever} />}
            {ring && <i className="v-ring" data-soft={ask ? '' : undefined} aria-hidden="true" style={ringed(ring)} />}
            {ask && ring && <div className="v-ask" role="group" aria-label="What would you do with the three small ones?" style={ringed(ring)}><button type="button" className="k-btn" data-size="m" onClick={() => go(3)}>Put them behind tabs</button><button type="button" className="k-btn" data-size="m" onClick={() => go(4)}>Put all on one page</button></div>}
          </Screen>
        </div>
        {phone && <div className="z-tp" data-screen="control" inert={!live} data-off={live ? undefined : ''}>
          <Scale value={tone} count={TONES} onChange={set} high={high} label="Sound" text={`sound ${tone} of ${TONES}, picture ${tone}`}><b>sound {tone}</b></Scale>
          {fit.both && <div className="z-tp-s"><Ears short side={side} set={setSide} /><Behind fluid={fluid} set={setFluid} /></div>}
        </div>}
      </div>
    </section>
  );
}
