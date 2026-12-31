import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { navigate } from '../lib/router';
import { PartName } from '../cases/chapter';
import { followGround } from '../cases/ground';
import { goTo, letGo, loopHere } from '../cases/loop';
import { calm, calmMotion } from '../ui/kit';
import { rehearse } from '../ui/warm';
import { Board, type Host as Eng } from './Board';
import { Map, Motion, Top } from './core/chrome';
import { Engine } from './core/engine';
import { fly } from './core/flight';
import { OpenCtx } from './core/parts';
import type { Place, World } from './core/types';
import { EVERY, worldOf, WORLDS } from './core/worlds';
import { HOME } from './home/scene';
import '../ui/kit.css';
import '../ui/ink.css';
import './core/core.css';
import './core/small.css';

/* One page for `/` and for every project. The board sleeps while a project is
   open, so the way back leads to exactly the same place. Phones: ../phone/. */
const make = (w: World) => lazy(w.inside) as ComponentType;
const INSIDE = new globalThis.Map(EVERY.map((w) => [w.slug, make(w)]));
/* read once, before anything can change the address */
const HASH: string = typeof location === 'undefined' ? '' : location.hash.slice(1);
interface Mem { place?: Place; y?: number; board?: boolean }
const mem = (): Mem => (history.state as Mem | null) ?? {};
const note = (m: Mem) => { try { history.replaceState({ ...mem(), ...m }, ''); } catch { /* too many changes: the next one counts */ } };

export default function Desk({ slug }: { slug: string | null }) {
  const [shown, setShown] = useState(slug), [map, setMap] = useState(false), [born, setBorn] = useState(!slug);
  const e = useMemo<Eng>(() => new Engine(HOME), []);
  const stage = useRef<HTMLDivElement>(null), from = useRef<Element | null>(null), busy = useRef(false), first = useRef(true);
  const [tone, setTone] = useState<'light' | 'dark'>('light'), [moving, setMoving] = useState(false), [hello, setHello] = useState(true);

  /* ── the board ── */
  useLayoutEffect(() => { history.scrollRestoration = 'manual'; }, []);
  /* back on a project from the CV or About, or a reload: the same place, once the page stands */
  useEffect(() => { const y = mem().y; if (!slug || !y || location.hash) return; let on = true; void worldOf(slug)?.inside().then(() => new Promise((r) => setTimeout(r, 120))).then(() => { if (on) window.scrollTo(0, y); }); return () => { on = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!slug) rehearse(3400); }, []);              // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!born) return;
    const calmNow = () => { (e as { reduced: boolean }).reduced = calmMotion(); };
    calmNow(); window.addEventListener('pr:motion', calmNow);
    const look = () => { const v = e.view; setTone(e.scene.stops[v.stop]?.tone ?? 'light'); setMoving(e.mode === 'camera' && v.opened && !v.arrived); setHello(v.stop === 0 && v.arrived); };
    const off = e.subscribe(look); look();
    e.onRest = (place) => { if (!e.asleep) note({ place, board: true }); };
    if (first.current && !slug) { const m = mem(), id = HASH === 'index' || HASH === 'work' ? WORLDS[0]!.slug : HASH === 'contact' ? 'note' : HASH; if (m.place) e.put(m.place); else if (id) { e.put({ stop: id, t: 0 }); history.replaceState(history.state, '', location.pathname + location.search); } }
    first.current = false; if (shown) e.sleep();
    if (import.meta.env.DEV) (window as unknown as { board: Eng }).board = e;
    return () => { off(); window.removeEventListener('pr:motion', calmNow); e.onRest = null; };
  }, [e, born]);                                                    // eslint-disable-line react-hooks/exhaustive-deps
  /* a project opened by its own address: the board is built once the visitor stands still and reads */
  useEffect(() => { if (born) return; let t = 0; const later = () => { window.clearTimeout(t); t = window.setTimeout(() => { void calm().then(() => setBorn(true)); }, 2600); }; later(); window.addEventListener('scroll', later, { passive: true }); return () => { window.clearTimeout(t); window.removeEventListener('scroll', later); }; }, [born]);

  /* ── a project ── */
  const w = worldOf(shown);
  useEffect(() => { document.title = w ? `${w.name}, UX case study · Priyanshu Rai` : 'Priyanshu Rai · UX designer for complex software'; }, [w]);
  useEffect(() => { if (!shown) return; let t = 0; const f = () => { window.clearTimeout(t); t = window.setTimeout(() => { if (!busy.current) note({ y: scrollY }); }, 200); }; window.addEventListener('scroll', f, { passive: true }); return () => { window.clearTimeout(t); window.removeEventListener('scroll', f); }; }, [shown]);

  const open = useCallback((to: string, el?: Element | null) => {
    if (busy.current) return; const t = worldOf(to); from.current = el ?? null;
    if (!t?.ready) { navigate(`/case/${to}`); return; }
    if (to === slug) { setMap(false); window.scrollTo({ top: 0 }); return; }
    note({ y: scrollY }); navigate(`/case/${to}`);
  }, [slug]);
  /** out of a project: the same way back, or the board itself when somebody came straight here */
  const home = useCallback((stop?: string) => {
    setMap(false); if (!slug) { const i = e.index(stop ?? 'hello'); e.go(i); return; }
    from.current = null; if (!stop && mem().board) history.back(); else { target.current = stop ?? slug; navigate('/'); }
  }, [slug, e]);
  const target = useRef<string | null>(null);

  useEffect(() => {
    if (slug === shown || busy.current) return; busy.current = true;
    const to = worldOf(slug), was = worldOf(shown), v = to ?? was!, back = mem().y ?? 0, stop = target.current ?? (was && !to ? was.slug : null); target.current = null;
    e.lock(true); const portal = (root: ParentNode | null | undefined, s: string) => root?.querySelector(`[data-portal="${s}"]`) ?? null;
    const start = from.current ?? (to ? portal(stage.current, to.slug) : portal(document.querySelector('.c-case'), was!.slug)); from.current = null;
    void fly({
      from: start, ground: v.ground, stage: shown ? null : stage.current, load: to ? to.inside() : Promise.resolve(),
      swap: () => {
        flushSync(() => { setShown(slug); setMap(false); setBorn(true); });
        if (to) { e.sleep(); window.scrollTo(0, back); note({ board: !shown }); } else e.rise(stop ? { stop, t: 0 } : undefined);
      },
      target: () => (to ? portal(document.querySelector('.c-case'), to.slug) : portal(stage.current, was!.slug)),
    }).finally(() => {
      busy.current = false; e.lock(false);
      const h = to ? document.querySelector<HTMLElement>('.c-case h1') : stage.current?.querySelector<HTMLElement>(`[data-id="${was!.slug}"] .b-into`);
      h?.focus({ preventScroll: true });
    });
  }, [slug, shown, e]);

  /* the parts of the projects near the visitor are fetched in quiet moments */
  useEffect(() => { if (shown || !born) return; const f = () => { const id = e.scene.stops[e.view.stop]?.id, t = worldOf(id); if (t?.ready && e.view.arrived) void t.inside().catch(() => {}); }; return e.subscribe(f); }, [e, shown, born]);

  const contact = () => { if (slug) { target.current = 'note'; navigate('/'); } else e.go(e.scene.stops.length + (e.mode === 'camera' ? 1 : 0)); };
  /* the page and the board are not built again when only the row at the top changes: that was felt on the first scroll of every project */
  const page = useMemo(() => { const Inside = shown ? INSIDE.get(shown) : null; return Inside && <Suspense fallback={<div className="c-wait" style={{ background: worldOf(shown)!.ground }} />}><Inside key={shown} /></Suspense>; }, [shown]);
  const toMap = useCallback(() => { e.lock(true); setMap(true); }, [e]);
  return (
    <OpenCtx.Provider value={open}>
      <main id="main" lang="en" className="board" data-mode={e.mode} data-in={shown ? '' : undefined} style={w ? ({ '--g': w.ground } as CSSProperties) : undefined}>
        <Top tone={shown ? w!.tone : tone} solid={moving} inside={!!shown} first={!shown && hello} onName={() => home('hello')} onWork={toMap} onContact={contact} />
        {born && <div className="b-host" hidden={!!shown}><Board engine={e} stage={stage} onMap={toMap} /></div>}
        {page}
        {shown && <InsideBar w={w!} onBack={() => home()} />}
        {map && <Map here={shown ?? e.scene.stops[e.view.stop]?.id ?? null} onClose={() => { setMap(false); e.lock(false); }} onStop={(id) => { setMap(false); e.lock(false); home(id); }} />}
        {!shown && <div className="b-corner" data-tone={tone}><Motion /></div>}
      </main>
    </OpenCtx.Provider>
  );
}

/** inside a project: the way back, and how far along the story is */
function InsideBar({ w, onBack }: { w: World; onBack: () => void }) {
  const [parts, setParts] = useState<{ id: string; name: string; /** lies in a loop */ deep: boolean; /** stands between two chapters: it has a name, but no mark of its own */ mid: boolean }[]>([]), [now, setNow] = useState(0), [loop, setLoop] = useState<string | null>(null);
  useEffect(() => {
    let els: HTMLElement[] = [], id = 0; const g = followGround(20);
    const find = () => { els = [...document.querySelectorAll<HTMLElement>('.c-case [data-part]')]; setParts(els.map((x) => ({ id: x.id, name: x.dataset.part!, deep: !!x.closest('.c-loop-deep'), mid: x.dataset.between !== undefined }))); look(); };
    const look = () => { id = 0; let k = 0; els.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * 0.5) k = i; }); setNow(k); setLoop(loopHere()); g.look(); };
    const on = () => { if (!id) id = requestAnimationFrame(look); };
    const t = window.setTimeout(find, 60), mo = new MutationObserver(() => { if (document.querySelectorAll('.c-case [data-part]').length !== els.length) find(); });
    mo.observe(document.getElementById('main')!, { childList: true, subtree: true }); window.addEventListener('scroll', on, { passive: true });
    return () => { window.clearTimeout(t); cancelAnimationFrame(id); mo.disconnect(); window.removeEventListener('scroll', on); g.end(); };
  }, [w]);
  const tick = parts[now]?.mid ? now - 1 : now;
  return (
    <div className="b-bar b-bar-in" data-tone={w.tone} role="toolbar" aria-label={`Inside ${w.name}`}>
      <button type="button" className="b-back" onClick={onBack}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.500 4 3 9.500 8.500 15M3.500 9.500H13a4 4 0 0 1 0 8h-1" /></svg>Back to the start page</button>
      {parts.some((p) => p.mid) && <button type="button" className="b-bar-s" aria-current={parts[now]?.mid ? 'step' : undefined} onClick={() => goTo('short', calmMotion() ? 'auto' : 'smooth')}>In short</button>}
      <div className="b-ticks">{parts.map((p, i) => !p.mid && <button type="button" key={p.id} data-here={i === tick ? '' : undefined} data-done={i < tick ? '' : undefined} data-deep={p.deep ? '' : undefined} aria-label={p.name} aria-current={i === tick ? 'step' : undefined} title={p.name} onClick={() => goTo(p.id, calmMotion() ? 'auto' : 'smooth')} />)}</div>
      {loop ? <button type="button" className="b-bar-t b-short" onClick={() => letGo(loop)}>Back to the short way</button> : <span className="b-bar-t" aria-live="polite"><PartName name={parts[now]?.name} /></span>}
    </div>
  );
}
