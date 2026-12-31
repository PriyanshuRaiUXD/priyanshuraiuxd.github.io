import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { OpenCtx } from '../board/core/parts';
import type { Band, World } from '../board/core/types';
import { EVERY, worldOf, WORLDS } from '../board/core/worlds';
import { THESIS } from '../data/profile';
import { Link, navigate } from '../lib/router';
import { calm, calmMotion } from '../ui/kit';
import { rehearse } from '../ui/warm';
import { Fold, type Page } from './Fold';
import { Hello } from './Hello';
import { Row } from './Inside';
import { PaperCtx, StripCtx } from './parts';
import Plain from './Plain';
import { smooth, Strip } from './strip';
import { foldUp, unfold } from './unfold';
import { opening, useLow } from './when';
import '../ui/kit.css';
import './phone.css';

/* THE SITE ON THE PHONE: one long strip of paper. `/` is the strip, a project
   is a page that lies folded in it. The strip stays where it is while a
   project is open, so folding up leads back to exactly the same line. */
const PAPER = '#f6f6f4', INK = '#17181b', FOOT = 50, EDGE = 6;
const pieceOf = (w: World) => w.phone?.() ?? Promise.resolve({ default: Plain as ComponentType, band: undefined as Band | undefined });
const PIECE = new Map(WORLDS.map((w) => [w.slug, w.phone ? lazy(() => pieceOf(w)) : Plain])), INSIDE = new Map(EVERY.map((w) => [w.slug, lazy(w.inside)]));
/** pages that have arrived: they stand in the same moment, so that their first screen can be printed on the paper that unfolds */
const READY = new Map<string, ComponentType>();
const rest = () => import('./Rest'), Me = lazy(() => rest().then((m) => ({ default: m.Me }))), Note = lazy(() => rest().then((m) => ({ default: m.Note })));
const all = () => Promise.all([...WORLDS.map((w) => pieceOf(w)), rest()]);
const HELLO: Band = { plate: '/board/plates/ear.json', c: [250, 405], at: [230, 98], z: 0.9, r: 90, only: ['pinna'] }, HAND: Band = { plate: '/board/plates/phone-hand.json', c: [60, 100], at: [262, 38], z: 0.42 };
const PAGES: Page[] = [
  { id: 'hello', name: 'Hi', label: 'Start', ground: PAPER, ink: INK, tone: 'light', size: 104, band: () => Promise.resolve(HELLO) },
  ...WORLDS.map((w, i): Page => ({ id: w.slug, name: w.name, label: `${w.name}, ${w.field}. ${w.question}`, ground: w.ground, ink: w.ink, tone: w.tone, size: i ? 170 : 180, w, band: w.phone ? () => pieceOf(w).then((m) => m.band) : undefined })),
  { id: 'me', name: 'Me, my CV, my address', label: `Me, my CV, my address. ${THESIS}`, ground: PAPER, ink: INK, tone: 'light', size: 154, says: THESIS, band: () => Promise.resolve(HAND) },
];
interface Mem { y?: number; board?: boolean; fold?: boolean }
const mem = (): Mem => (history.state as Mem | null) ?? {}, note = (m: Mem) => { try { history.replaceState({ ...mem(), ...m }, ''); } catch { /* too many changes: the next one counts */ } };
const HASH: string = typeof location === 'undefined' ? '' : location.hash.slice(1);

/** one sheet of the strip */
function Sheet({ id, w = null, ground, tone, label, children }: { id: string; w?: World | null; ground: string; tone: 'light' | 'dark'; label: string; children: ReactNode }) {
  const el = useRef<HTMLElement>(null), ctx = useMemo(() => ({ el, w }), [w]);
  return <section ref={el} data-stop={id} data-id={id} data-tone={tone} className="p-sec" aria-label={label} style={{ background: ground, color: w?.ink }}><PaperCtx.Provider value={ctx}>{children}</PaperCtx.Provider></section>;
}
/** the pen starts once the first project is there. Everything further down is fetched after that */
function Go({ strip, then }: { strip: Strip; then: () => void }) { useEffect(() => { strip.start(); const t = window.setTimeout(() => { void calm().then(then); }, 500); return () => window.clearTimeout(t); }, [strip, then]); return null; }

export default function Phone({ slug }: { slug: string | null }) {
  const low = useLow(), list = useRef<HTMLUListElement>(null), strip = useMemo(() => new Strip(), []), [shown, setShown] = useState(slug), [wait, setWait] = useState<string | null>(null), [born, setBorn] = useState(!slug), [fold, setFold] = useState(false), [leave, setLeave] = useState<number | null>(null), [gen, setGen] = useState(0), /* the first screen needs the first project only: its drawing begins under the words. Whoever comes back needs all heights at once */ [more, setMore] = useState(() => !!slug || !!mem().y || !!HASH);
  const whole = useRef(more), further = useCallback(() => { whole.current = true; setMore(true); }, []);
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLElement>(null), busy = useRef(false), kept = useRef<number | null>(null), from = useRef<HTMLElement | null>(null), target = useRef<string | null>(null), pick = useRef<number | null>(null), at = useRef(0), nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => { history.scrollRestoration = 'manual'; }, []);
  /* back on a project from the CV or About, or a reload: the same place, once the page stands */
  useEffect(() => { const y = mem().y; if (!slug || !y || location.hash) return; let on = true; void worldOf(slug)?.inside().then(() => new Promise((r) => setTimeout(r, 120))).then(() => { if (on) window.scrollTo(0, y); }); return () => { on = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!slug) rehearse(3400); }, []);              // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the strip ── */
  useEffect(() => { if (!born) return; return strip.mount(host.current!, canvas.current!, () => window.setTimeout(() => setGen((g) => g + 1), 400)); }, [strip, born, gen]);
  const top = useCallback((id: string) => { const e = host.current?.querySelector<HTMLElement>(`[data-id="${id}"]`); return e ? e.getBoundingClientRect().top + scrollY : 0; }, []);
  const go = useCallback((id: string, instant = false) => { if (!whole.current) { /* somebody is faster than the pieces further down: first their heights, then the way */ further(); void all().then(() => window.setTimeout(() => go(id, instant), 90)); return; } const y = id === 'hello' ? 0 : id === 'note' ? document.documentElement.scrollHeight - innerHeight : top(id) + (id === WORLDS[0]!.slug ? (host.current?.clientWidth ?? innerWidth) / 390 * 40 : 0), far = Math.abs(y - scrollY) > 4 * innerHeight; if (instant) strip.still(); window.scrollTo({ top: y, behavior: instant || far || calmMotion() ? 'instant' : 'smooth' }); }, [strip, top, further]);
  /* what lies ahead is folded at the lower edge. The next sheet is pulled off by the page itself (css), here only the rest moves up by one */
  useEffect(() => {
    if (!born) return; const sheets = [...host.current!.querySelectorAll<HTMLElement>('.p-sheet')], secs = PAGES.map((p) => host.current!.querySelector<HTMLElement>(`[data-id="${p.id}"]`)!), n = PAGES.length; let was = -1;
    return strip.onMove(() => {
      if (!root.current || !nav.current) return; const vh = root.current!.querySelector<HTMLElement>('.p-base')!.getBoundingClientRect().bottom, tops = secs.map((s) => s.getBoundingClientRect().top); let i = 0;
      tops.forEach((t, k) => { if (k && t <= vh - FOOT - Math.min(3, n - 1 - k) * EDGE - safe()) i = k; }); const now = Math.max(0, tops.filter((t) => t <= vh * 0.45).length - 1); if (now !== at.current || !root.current!.dataset.at) { at.current = now; root.current!.dataset.at = String(now); list.current?.querySelectorAll('button').forEach((b, k) => { if (k === now) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); }); }
      const d = i ? vh - FOOT - Math.min(3, n - 1 - i) * EDGE - safe() - tops[i]! : 0; if (i) sheets[i - 1]!.style.opacity = String(1 - smooth(0, 40, d));
      if (i === was) return; was = i; sheets.forEach((s, k) => { const p = k + 1, e = Math.max(0, Math.min(3, n - 1 - i - 1) - Math.max(0, p - i - 1)); if (p > i) { s.style.opacity = '1'; s.style.setProperty('--e', String(e)); } else if (p < i) s.style.opacity = '0'; });
      const last = i >= n - 1; root.current!.style.setProperty('--edges', String(Math.max(0, Math.min(3, n - 2 - i)))); root.current!.dataset.last = last ? '1' : ''; nav.current!.inert = last;
    });
  }, [strip, born]);
  /* back on this address, or a reload: the same place, once every piece has its height */
  useEffect(() => {
    if (slug) return; const m = mem(), id = HASH === 'index' || HASH === 'work' ? WORLDS[0]!.slug : HASH === 'contact' ? 'note' : HASH; if (HASH) history.replaceState(history.state, '', location.pathname + location.search); if (m.fold) note({ fold: false });
    if (!m.y && !id) return; let on = true; void all().then(() => new Promise((r) => setTimeout(r, 60))).then(() => { if (!on) return; if (m.y) { strip.still(); window.scrollTo(0, m.y); } else go(id, true); }); return () => { on = false; };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let t = 0; const f = () => { window.clearTimeout(t); t = window.setTimeout(() => { if (!busy.current) note({ y: scrollY }); }, 200); }; window.addEventListener('scroll', f, { passive: true }); return () => { window.clearTimeout(t); window.removeEventListener('scroll', f); }; }, []);
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { board: unknown }).board = { put: (p: { stop: string; t?: number }) => { go(p.stop, true); if (p.t) window.scrollBy(0, p.t); }, strip }; }, [go, strip]);

  /* ── a project ── */
  const w = worldOf(shown);
  useEffect(() => { document.title = w ? `${w.name}, UX case study · Priyanshu Rai` : 'Priyanshu Rai · UX designer for complex software'; }, [w]);
  const open = useCallback((to: string, el?: Element | null) => { if (busy.current) return; from.current = (el as HTMLElement | null) ?? null; if (to === slug) { window.scrollTo({ top: 0 }); return; } note({ y: scrollY }); navigate(`/case/${to}`); }, [slug]);
  const home = useCallback((stop?: string) => { if (busy.current) return; target.current = stop ?? null; if (mem().board) history.back(); else navigate('/'); }, []);
  useEffect(() => {
    if (slug === shown || busy.current) return; busy.current = true; const to = worldOf(slug), was = worldOf(shown), y = () => { const b = from.current?.isConnected ? from.current.getBoundingClientRect() : null; return b && b.height ? b.top + b.height / 2 : innerHeight * 0.6; }, cover = () => { const c = document.querySelector('.p-wait .c-case, .p-in .c-case'), v = c?.querySelector('.c-cover'); if (!c || !v) return null; const x = c.cloneNode(false) as HTMLElement; x.style.background = 'none'; x.append(v.cloneNode(true)); return x; };
    const done = () => { busy.current = false; };
    if (to) {
      const back = mem().y ?? 0; if (!shown) kept.current = scrollY; const hinge = y();
      void to.inside().then((m) => { READY.set(to.slug, m.default); }, () => {}).then(() => unfold({ y: hinge, ground: to.ground, dark: to.tone === 'dark', build: () => { opening.now = back < 5; flushSync(() => setWait(to.slug)); }, print: () => (back > 4 ? null : cover()),
        swap: () => { strip.sleep(); flushSync(() => { setShown(to.slug); setWait(null); }); window.scrollTo(0, back); note({ board: !was, y: back }); },
      })).finally(() => { opening.now = false; window.dispatchEvent(new Event('pr:flat')); done(); document.querySelector<HTMLElement>('.c-case h1')?.focus({ preventScroll: true }); });
      return;
    }
    const stop = target.current; target.current = null; let button: HTMLElement | null | undefined = null;
    void foldUp({ ground: getComputedStyle(root.current!.querySelector('.p-row') ?? root.current!).getPropertyValue('--g') || was!.ground, dark: was!.tone === 'dark', y: () => innerHeight * 0.6, print: () => document.querySelector('.p-row'),
      swap: async () => {
        const fresh = !host.current; if (fresh) { await all(); strip.start(); } flushSync(() => { setBorn(true); setShown(null); }); strip.rise(); if (fresh) for (let i = 0; i < 24 && host.current!.querySelector('.p-wait-p'); i++) await new Promise((r) => setTimeout(r, 40)); strip.still(); button = host.current!.querySelector<HTMLElement>(`[data-id="${was!.slug}"] .p-unfold`);
        if (stop && stop !== 'fold') go(stop, true); else if (kept.current !== null) window.scrollTo(0, kept.current); else if (button) window.scrollTo(0, button.getBoundingClientRect().top + scrollY - innerHeight * 0.62); else go(was!.slug, true);
      },
    }).finally(() => { done(); if (stop === 'fold') openFold(); else button?.focus({ preventScroll: true }); });
  }, [slug, shown]);                                                // eslint-disable-line react-hooks/exhaustive-deps
  /* the project under the thumb is fetched while somebody reads */
  useEffect(() => { if (shown || !born) return; let t = 0; const f = () => { window.clearTimeout(t); t = window.setTimeout(() => { const p = PAGES[at.current]?.w; if (p?.ready) void calm().then(() => p.inside()).catch(() => {}); }, 700); }; f(); return strip.onMove(f); }, [strip, shown, born]);

  /* ── all projects ── */
  const openFold = useCallback(() => { history.pushState({ ...mem(), fold: true }, ''); pick.current = null; setLeave(null); setFold(true); }, []);
  const choose = useCallback((i: number) => { pick.current = i; if (mem().fold) history.back(); else setLeave(i); }, []);
  useEffect(() => { const f = () => { if (mem().fold && !shown) { setLeave(null); setFold(true); } else setLeave(pick.current ?? at.current); }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, [shown]);
  /* another page was chosen: the strip goes there while it is covered */
  useLayoutEffect(() => { if (leave !== null && fold && leave !== at.current) go(PAGES[leave]!.id, true); }, [leave, fold, go]);
  const gone = useCallback(() => { setFold(false); setLeave(null); pick.current = null; nav.current?.querySelector('button')?.focus({ preventScroll: true }); }, []);

  const Page = (id: string | null, cls: string) => { const I = id ? READY.get(id) ?? INSIDE.get(id) : null; return I && <div className={cls}><Suspense fallback={null}><I /></Suspense></div>; };
  return (
    <OpenCtx.Provider value={open}>
      <main ref={root} id="main" lang="en" className="board" data-phone={low && shown ? undefined : ''} data-low={low ? '' : undefined} data-in={shown ? '' : undefined} style={w ? ({ '--g': w.ground } as CSSProperties) : undefined}>
        {shown && <Row w={w!} onBack={() => home()} />}
        {born && <div ref={host} className="p-strip" hidden={!!shown}>
          <i className="p-lvh" aria-hidden="true" />
          <canvas key={gen} ref={canvas} className="p-canvas" aria-hidden="true" />
          <StripCtx.Provider value={strip}>
            <Sheet id="hello" ground={PAPER} tone="light" label="Priyanshu Rai, UX designer"><Hello /></Sheet>
            {WORLDS.map((x, i) => { const P = PIECE.get(x.slug)!; return [<Ahead key={`${x.slug}-a`} p={PAGES[i + 1]!} i={i + 1} />, <Sheet key={x.slug} id={x.slug} w={x} ground={x.ground} tone={x.tone} label={`${x.name}. ${x.question}`}>{!i || more ? <Suspense fallback={<div className="p-wait-p" />}><P />{!i && <Go strip={strip} then={further} />}</Suspense> : <div className="p-wait-p" />}</Sheet>]; })}
            <Ahead p={PAGES[PAGES.length - 1]!} i={PAGES.length - 1} />
            <Sheet id="me" ground={PAPER} tone="light" label="About me">{more ? <Suspense fallback={<div className="p-wait-p" />}><Me /></Suspense> : <div className="p-wait-p" />}</Sheet>
            <Sheet id="note" ground={PAPER} tone="light" label="Your question">{more && <Suspense fallback={null}><Note onFold={openFold} /></Suspense>}</Sheet>
          </StripCtx.Provider>
        </div>}
        {born && !shown && <nav ref={nav} className="p-foot" hidden={low} aria-label="Main"><button type="button" className="b-bar-o" onClick={openFold}>All projects</button><Link href="/cv">CV</Link><button type="button" onClick={() => go('note')}>Write to me</button></nav>}
        {/* held sideways: no folded sheets at the lower edge, they would take a third of the window. All parts stand beside the strip */}
        {low && born && !shown && <nav className="p-side" aria-label="Main"><p>Priyanshu Rai</p>
          <ul ref={list} style={{ '--rows': Math.min(PAGES.length + 2, 7) } as CSSProperties}>{PAGES.map((p, i) => <li key={p.id}><button type="button" aria-current={i === at.current ? 'location' : undefined} onClick={() => go(p.id)}><i aria-hidden="true">{p.w && <p.w.Logo />}</i>{i ? p.w?.name ?? 'About me' : 'Start'}</button></li>)}<li><Link href="/cv"><i aria-hidden="true" />CV</Link></li><li><button type="button" onClick={() => go('note')}><i aria-hidden="true" />Write to me</button></li></ul></nav>}
        <i className="p-base" aria-hidden="true" style={{ background: shown ? 'none' : undefined }} />
        {Page(shown ?? wait, shown ? 'p-in' : 'p-wait')}
        {shown && <footer className="p-end" data-tone={w!.tone}><button type="button" onClick={() => home('fold')}>All projects</button><Link href="/cv">CV</Link><button type="button" onClick={() => home('note')}>Write to me</button></footer>}
        {fold && !shown && <Fold pages={PAGES} here={at.current} leave={leave} foot={FOOT + Math.min(3, Math.max(0, PAGES.length - 2 - at.current)) * EDGE + safe()} onPick={choose} onGone={gone} />}
      </main>
    </OpenCtx.Provider>
  );
}
/** a sheet that lies ahead. Css holds it at the lower edge until its page arrives and takes it along */
const Ahead = ({ p, i }: { p: Page; i: number }) => <div className="p-sheet" aria-hidden="true" style={{ background: p.ground, color: p.ink, zIndex: 30 - i, '--e': 0 } as CSSProperties}><span>All projects</span><span>CV</span><span>Write to me</span></div>;
let inset = -1;
/** what the phone keeps for itself at the lower edge */
const safe = () => { if (inset < 0) { const e = document.createElement('i'); e.style.cssText = 'position:fixed;height:env(safe-area-inset-bottom)'; document.body.append(e); inset = e.offsetHeight; e.remove(); } return inset; };
