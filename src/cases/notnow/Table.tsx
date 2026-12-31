import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Lockup } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { usePhone } from '../../phone/when';
import { useSticky } from '../../ui/kit';
import { Go, need, still } from './doll';
import { Draw, makeReady, rested, type DrawHandle } from './Draw';
import { Crowd, PAID, STREAM, type State } from './crowd';
import { CROOK, PAPER_URL } from './words';

/* THE BUTTON, THE TEST, AND WHAT THE CURE BREAKS. One table that stays where it
   is, and three things that happen on it. The visitor presses the button and a
   whole queue lies down to sleep. Then the camera goes back, and it is a hundred
   people from a real test. Then the same button catches fifteen honest payments.
   Whoever only scrolls sees all of it. A press by hand wins, and scrolling never
   undoes it. The picture itself: crowd.ts. */
const W0 = worldOf('notnow')!, WHO = 'Own project, 2026', LONG = 1.2;
/** in windows from the top of the page */
const AT = { sleep: 0.2, test: 0.4, warn: 0.58, button: 0.74, honest: 0.93, fifteen: 1.09 };
type Hand = { one: State | null; two: State | null };
const station = (s: State) => (s === 'ask' || s === 'notnow' ? 1 : s === 'honest' || s === 'fifteen' ? 3 : 2);
/** the parts of the phone that can be changed, in units: x, y, width, height, and where the name stands */
const PARTS = { wide: { press: [574, 560, 292, 192], box: [597, 461, 245, 69], rows: [601, 533, 238, 34], later: [573, 570, 294, 184] }, tall: { press: [96, 497, 198, 130], box: [105, 429, 180, 46], rows: [108, 477, 173, 26], later: [96, 505, 198, 122] } } as const;
const CHANGE = [['box', 'warning'], ['rows', 'sentences'], ['later', 'button']] as const;
const Num = ({ children }: { children: number }) => <span className="nnt-n">{children}</span>;
const SAY: Record<Exclude<State, 'fifteen'>, [ReactNode, ReactNode]> = {
  ask: [`How do you stop somebody paying a ${CROOK}?`, 'I designed a bank app that waits.'],
  notnow: [`Tonight the ${CROOK} gets nothing.`, 'Neither does your dentist.'],
  first: [<>With the usual button, <Num>{PAID.first}</Num> of 100 paid the {CROOK}.</>, 'Change one thing.'],
  box: [<>With a red warning, <Num>{PAID.box}</Num> of 100 paid.</>, ''],
  rows: [<>With sentences about the loss, <Num>{PAID.rows}</Num> of 100 paid.</>, 'The difference is small.'],
  later: [<>Same red warning, another main button: <br /><Num>{PAID.later}</Num> of 100 paid instead of 23.</>, 'The button did more than any warning.'],
  honest: ['The same button stopped honest payments, too.', 'With the red warning, 65 of 100 went out before, 50 with this button. The study describes no way back, so I started there.'],
};
const KEYS = Object.keys(SAY) as (keyof typeof SAY)[];

export function Table() { const phone = usePhone(); return <Stage key={String(phone)} phone={phone} />; }

function Stage({ phone }: { phone: boolean }) {
  const side = phone ? 'tall' : 'wide', [st, setSt] = useState<State>('ask'), [crowd, setCrowd] = useState<Crowd | null>(null), hand = useRef<Hand>({ one: null, two: null }), T = useRef(0), flap = useRef(0), over = useRef(false);
  const stage = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null), src = useRef<HTMLParagraphElement>(null), cv = useRef<DrawHandle>(null), tops = useRef<[number, number, number]>([0, 0, 0]), fit = useRef({ W: 1, H: 1, K: [1, 1, 1] as number[], y: [0, 0, 0] as number[], x: [0, 0, 0] as number[] }), k = useRef(new Go(1)), oy = useRef(new Go(0)), ox = useRef(new Go(0)), [boxes, setBoxes] = useState(0), num = useRef({ from: 0, to: 0, key: '' });
  const now = station(st), look = st === 'fifteen' ? 'honest' : st;

  /* ── what is to be seen ── */
  const show = useCallback((s: State) => { setSt((was) => { if (was === s) return was; const t = performance.now(), i = station(s) - 1; crowd?.set(s, t); const f = fit.current, ms = still() ? 0 : 700; k.current.to(f.K[i]!, ms, t); oy.current.to(f.y[i]!, ms, t); ox.current.to(f.x[i]!, ms, t); cv.current?.again(); if (still()) cv.current?.el()?.animate([{ opacity: 0.2 }, { opacity: 1 }], 120); return s; }); }, [crowd]);
  const decide = useCallback(() => {
    const t = T.current, h = hand.current, s: State = t < AT.test ? h.one ?? (t < AT.sleep ? 'ask' : 'notnow') : t < AT.honest ? h.two ?? (t < AT.warn ? 'first' : t < AT.button ? 'box' : 'later') : over.current || t >= AT.fifteen || still() ? 'fifteen' : 'honest';
    if (t < AT.honest) { over.current = false; window.clearTimeout(flap.current); flap.current = 0; } else if (s === 'honest' && !flap.current) flap.current = window.setTimeout(() => { over.current = true; decide(); }, STREAM + 500);
    show(s);
  }, [show]);
  const sec = useSticky<HTMLElement>((t) => { T.current = t * LONG; decide(); });
  useEffect(() => { decide(); return () => window.clearTimeout(flap.current); }, [decide]);
  const press = () => { const h = hand.current; h.one = st === 'ask' ? 'notnow' : 'ask'; decide(); }, change = (s: State) => { hand.current.two = st === s ? 'first' : s; decide(); };

  const ahead = useRef(false), on = () => { ahead.current = true; window.scrollTo({ top: sec.current!.getBoundingClientRect().top + scrollY + innerHeight * (AT.test + 0.03), behavior: still() ? 'instant' : 'smooth' }); };
  useEffect(() => { if (now !== 2 || !ahead.current) return; ahead.current = false; const id = window.setTimeout(() => stage.current?.querySelector<HTMLElement>('.nnt-change button')?.focus({ preventScroll: true }), 900); return () => window.clearTimeout(id); }, [now]);

  /* ── measures: the drawing stands on the lower edge and begins where the words end ── */
  useLayoutEffect(() => {
    const el = stage.current!, measure = () => {
      const W = el.clientWidth, H = el.clientHeight, top = el.getBoundingClientRect().top, low = (n: number) => Math.max(...[...say.current!.querySelectorAll<HTMLElement>(`[data-part-of='${n}'] > :last-child`)].map((e) => e.getBoundingClientRect().bottom - top)); if (!W) return;
      tops.current = [low(1), src.current!.getBoundingClientRect().bottom - top, low(3)]; const f = fit.current; Object.assign(f, { W, H });
      const heads = phone ? [258, 250, 272] : [380, 382, 382], unit = phone ? 844 : 810, most = phone ? W / 390 : Math.min(H / 810, W / 1300);
      tops.current.forEach((b, i) => { const room = H - b - (phone ? 6 : 10), K = Math.min(most, Math.max(room / ((phone && i < 2 ? 806 : phone ? 660 : 800) - heads[i]!), most * 0.7)); f.K[i] = phone ? K : Math.min(K, f.K[0] && i ? f.K[0] : K); });
      if (phone) f.K[1] = f.K[0] = Math.min(f.K[0]!, f.K[1]!); else f.K.fill(Math.min(...f.K)); if (phone) f.K[2] = Math.min(most, Math.max(f.K[1]!, f.K[2]!));
      f.K.forEach((K, i) => { f.x[i] = phone ? W - 390 * K : (W - 1440 * K) / 2; f.y[i] = phone ? Math.max(i === 2 ? Math.min(64, (H - 700 * K) / 2) : H - unit * K, tops.current[i]! + 6 - heads[i]! * K) : H - unit * K; });
      const i = station(crowd?.now ?? 'ask') - 1; k.current.set(f.K[i]!); oy.current.set(f.y[i]!); ox.current.set(f.x[i]!); setBoxes((n) => n + 1); cv.current?.again();
    }; measure(); const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(say.current!); void document.fonts?.ready.then(measure); return () => ro.disconnect();
  }, [phone, crowd]);

  /* ── the hand comes after everything else, then it asks twice ── */
  const first = useRef(false), begin = (t: number) => {
    if (first.current) return; first.current = true; const c = new Crowd(phone, st); c.begin(t); setCrowd(c);
    void need(phone ? 'tall' : 'hand').then(() => { c.bring(performance.now()); cv.current?.again(); });
  };
  useEffect(() => { if (!crowd) return; const beg = () => { if (crowd.now === 'ask' && scrollY < 40) { crowd.ask(performance.now()); cv.current?.again(); } }, l = [window.setTimeout(() => { crowd.nod(performance.now()); cv.current?.again(); }, 1700), window.setTimeout(beg, 2700), window.setTimeout(beg, 8200)]; return () => l.forEach((x) => window.clearTimeout(x)); }, [crowd]);
  /* while the first window is read, everybody who will sit down later is drawn once */
  useEffect(() => { if (!crowd) return; let on = true; const id = window.setTimeout(() => { void (async () => { let n = 0; const d = Math.min(2, devicePixelRatio || 1), { K, x, W } = fit.current; await need(phone ? 'tall' : 'hand'); for (const make of Crowd.ahead(phone, K.map((v) => v * d), -x[0]! / K[0]!, (W - x[0]!) / K[0]!)) { if (!on) return; if (n++ % 3 === 0) await rested(); make(); } if (on) await makeReady(); })(); }, 1800); return () => { on = false; window.clearTimeout(id); }; }, [crowd, boxes]);
  const nums = useMemo(() => new Map<string, HTMLElement>(), []);
  const count = (c: Crowd, t: number) => { const n = num.current; if (n.key !== c.now) { const to = (PAID as Partial<Record<State, number>>)[c.now]; n.from = n.to; n.to = to ?? 0; n.key = c.now; } const e = nums.get(c.now); if (e) { const v = String(Math.round(n.from + (n.to - n.from) * c.share(t))); if (e.textContent !== v) e.textContent = v; } };

  /* where the test was stands directly below what is being said */
  useLayoutEffect(() => { const a = say.current!.querySelector<HTMLElement>('[data-on] > :last-child'), b = src.current!; if (a && now === 2) b.style.transform = `translateY(${Math.min(0, a.offsetTop + a.offsetHeight - say.current!.offsetTop - say.current!.offsetHeight).toFixed(1)}px)`; }, [st, now, boxes]);

  const f = fit.current, box = (id: 'press' | 'box' | 'rows' | 'later', i: number): CSSProperties => { const [x, y, w, h] = PARTS[side][id], K = f.K[i]!; return { left: f.x[i]! + x * K, top: f.y[i]! + y * K, width: w * K, height: h * K }; };
  void boxes;
  return (
    <header ref={sec} id="top" data-part="The button" className="c-cover nnt-table" style={{ height: `${(1 + LONG) * 100}svh` }}>
      <i id="test" data-part="The test" className="nnt-at" style={{ top: `${(0.5 + AT.test + 0.02) * 100}svh`, scrollMarginTop: '50svh' }} />
      <div ref={stage} className="nnt-stage" data-now={now}>
        <Draw ref={cv} className="nnt-cv" plates={phone ? ['tall', 'folk'] : ['phone', 'folk']} from={0} first portal="notnow" onPoint={(x, y) => { if (crowd?.poke(x, y, performance.now())) cv.current?.again(); }}
          place={() => { const t = performance.now(); return [k.current.at(t), ox.current.at(t), oy.current.at(t), k.current.b]; }}
          paint={(g, s) => { begin(s.now); if (!crowd) return true; const more = crowd.draw(g, s.now, s.dt, s.x0, s.x1); count(crowd, s.now); return more; }} />
        <div className="nnt-words">
          {!phone && <Lockup w={{ name: WHO, Logo: W0.Logo }} size="l" />}
          <div ref={say} className="nnt-say">{KEYS.map((n) => { const [a, b] = SAY[n], on = n === look, first = n === 'ask'; const H = first ? 'h1' : 'p';
            return <div key={n} ref={(e) => { const q = e?.querySelector<HTMLElement>('.nnt-n'); if (q) nums.set(n, q); }} data-part-of={station(n)} data-on={on ? '' : undefined} aria-hidden={on || first ? undefined : true}>{phone && station(n) === 1 && <p className="nnt-who">{WHO}</p>}<H className="k-h" tabIndex={first ? -1 : undefined}>{a}</H>{b && <p className="nnt-sub">{b}</p>}</div>; })}</div>
          <p ref={src} className="nnt-src" data-on={now === 2 ? '' : undefined}><a className="k-link" href={PAPER_URL} target="_blank" rel="noreferrer">A test with play money</a>, UK, 2021.</p>
        </div>
        <button type="button" className="nnt-press" aria-pressed={st === 'notnow'} data-on={now === 1 ? '' : undefined} style={box('press', 0)} onClick={press}><span className="k-hide">Not now</span></button>
        {/* only for the keyboard: what comes next is not there before one has scrolled */}
        {now === 1 && <button type="button" className="nnt-on" onClick={on}>On to the test</button>}
        <div className="nnt-change" role="group" aria-label="Change one thing" data-on={now === 2 ? '' : undefined}>{CHANGE.map(([id, name]) => <button key={id} type="button" data-id={id} aria-pressed={st === id} aria-label={`Change the ${name}`} style={box(id, 1)} onClick={() => change(id)}><b>{name}</b></button>)}</div>
        <p className="k-hide" role="status">{crowd?.told()}</p>
      </div>
    </header>
  );
}
