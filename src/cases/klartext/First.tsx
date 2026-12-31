import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useLow, usePhone } from '../../phone/when';
import { calmMotion, useVisible } from '../../ui/kit';
import { bigSwitch, need, SWITCH, switchShape } from './machine';
import { clamp, smooth, upTo, type P } from './pen';
import { Runner, useSheet } from './stage';

/* WHAT WENT OUT. A finished engraving that stood on this page is the switch of
   this part. Every press sends one pulse along the golden line, up beside an old
   idea and through its title. The fourth idea is the switch itself. */
interface Idea { out: string; was: string; why: string; now: string; small?: string; /** the same in one line, for a low phone */ brief?: string }
const IDEAS: readonly Idea[] = [
  { out: 'Play blind for a minute', was: 'One field, no mouse, or only the voice of a screen reader. So that you feel it yourself.', why: 'In two experiments students felt warmer towards disabled people, but also more helpless, and their attitude to contact did not improve.', now: 'Now the form is on trial, not you.', small: '60 and 50 students, published 2017. They tried other disabilities, no forms. Source: the summary, not the whole paper.', brief: '60 and 50 students, 2017. Summary only.' },
  { out: 'A number pad for the month', was: 'The field for the month opens the number pad.', why: 'The field asked for a word and offered digits. On a phone nobody could have typed March.', now: 'Now the keyboard has letters.' },
  { out: 'One blue ring for every page', was: 'A ring around the field shows where you are. It is always the same blue.', why: 'On a dark page it nearly disappeared. Its contrast, the difference in brightness, was 1.78\u00a0to\u00a01, and the rules ask for 3\u00a0to\u00a01.', now: 'Now the plan has a second ring for dark pages, with 12.99\u00a0to\u00a01.' },
  { out: 'Some press one big switch', was: 'The computer walks through the page, the switch says: here.', why: 'This stood here as a fact, and no source was on file. So the sentence went, and its finished drawing with it.', now: 'The price: people who press one switch are missing on this page until there is a source.' },
];
const LAST = IDEAS.length - 1, DRAW = 1.4, PULSE = 150, R = 13, /** ms: so long the first idea can still be read after the switch has struck it by itself */ READ = 4000, /** px: the row at the top */ ROW = 80;
/** the way of one pulse: out of the switch, along the line, up beside the column, through the title */
interface Way { q: P[]; all: number; /** where it leaves the line, and where the title begins */ up: number; hit: number; side: number }
const corner = (a: P, c: P, b: P): P[] => Array.from({ length: 7 }, (_, i): P => { const u = i / 6, v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; });
const wayTo = (box: HTMLElement, i: number, fold: boolean): Way | null => {
  const o = box.getBoundingClientRect(), f = box.querySelector('.kt-floor')?.getBoundingClientRect(), li = box.querySelectorAll('.kt-ideas > li')[i], t = li?.querySelector('s')?.getClientRects()[0]; if (!f || !li || !t) return null; const c = li.getBoundingClientRect(), side = fold || c.left + c.width / 2 < o.left + o.width / 2 ? -1 : 1, gut = fold ? 12 : 22;
  const X = f.left + f.width / 2 - o.left, Y = f.bottom - o.top, x = (side < 0 ? c.left - gut : c.right + gut) - o.left, y = t.top + t.height * 0.56 - o.top, a = (side < 0 ? t.left : t.right) - o.left, b = (side < 0 ? t.right : t.left) - o.left, q: P[] = [[X, Y], ...corner([x - side * R, Y], [x, Y], [x, Y - R]), ...corner([x, y + R], [x, y], [x - side * R, y]), [b, y]];
  const len = (n: number) => { let s = 0; for (let k = 1; k < n; k++) s += Math.hypot(q[k]![0] - q[k - 1]![0], q[k]![1] - q[k - 1]![1]); return s; }; return { q, all: len(q.length), up: len(2), hit: len(q.length - 1) + Math.abs(a - (x - side * R)), side };
};
/* time of a pulse in ms, and where it is after t */
const time = (w: Way) => 620 + (w.all + PULSE) * 0.26, place = (w: Way, t: number) => (w.all + PULSE) * smooth(0, time(w), t), when = (w: Way, s: number) => time(w) * (0.5 - Math.sin(Math.asin(1 - 2 * clamp(s / (w.all + PULSE))) / 3));
const path = (q: readonly P[]) => `M${q.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;

export function First() {
  const phone = usePhone(), low = useLow(), fold = phone || low, box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), btn = useRef<HTMLButtonElement>(null), back = useRef<HTMLButtonElement>(null), tall = useRef<HTMLElement>(null);
  /* n = how often the switch was pressed, out = what the pulses have reached */
  const [n, setN] = useState(() => (calmMotion() ? 1 : 0)), [out, setOut] = useState<readonly number[]>(() => (calmMotion() ? [0] : [])), [gone, setGone] = useState(false), [open, setOpen] = useState(0), [read, setRead] = useState(false), [tight, setTight] = useState(false), [said, setSaid] = useState(''), [shape, setShape] = useState<[string, string]>(['', '']);
  const [sight, here] = useVisible<HTMLDivElement>(0.35), [near, on] = useVisible<HTMLDivElement>(0.01), r = useRef({ on: false, there: new Runner(), line: new Runner(), cap: new Runner(), held: false, over: false, tap: 0, /** since when it goes back into nothing */ leave: 0, touched: calmMotion(), from: [] as { i: number; t0: number }[], clocks: [] as number[], swap: false });
  const later = (f: () => void, ms: number) => { r.current.clocks.push(window.setTimeout(f, ms)); };
  const wake = useSheet(cv, ['ways'], on, (h, W, _, dt) => {
    const s = r.current, calm = calmMotion(), stay = s.on && !s.leave ? 1 : 0, el = box.current, f = el?.querySelector('.kt-floor'); if (!el || !f) return false; const t = performance.now(), o = el.getBoundingClientRect(), b = f.getBoundingClientRect(), k = b.width / SWITCH.wide, X = b.left + b.width / 2 - o.left, Y = b.bottom - o.top;
    /* the canvas runs from edge to edge, the box of this part does not */
    const pad = o.left - cv.current!.getBoundingClientRect().left, there = s.leave ? (s.there.v = calm ? 0 : Math.max(0, Math.min(s.there.v, 1 - (t - s.leave) / (DRAW * 1000)))) : s.there.to(stay, dt, DRAW, DRAW, calm), run = s.line.to(s.on ? 1 : 0, dt, 0.7, 1, calm), goal = s.held || t < s.tap ? 1 : s.over ? 0.2 : 0, cap = s.cap.to(goal, dt, 0.11, 0.18, calm);
    s.from = s.from.filter((q) => t - q.t0 < 2600); const ways = s.from.map((q) => ({ w: wayTo(el, q.i, fold), t: t - q.t0 })).filter((q): q is { w: Way; t: number } => !!q.w && q.t < time(q.w)), wide = 15, high = 26, floor: P[] = [[-pad - 8, Y]];
    const bumps = ways.map(({ w, t: a }) => { const at = place(w, a); return { x: X + w.side * Math.min(at, w.up), up: 1 - smooth(w.up - 28, w.up - 2, at) }; }).filter((v) => v.up > 0.01).sort((i, j) => i.x - j.x);
    for (const v of bumps) { const y = Y - high * v.up; floor.push([v.x - wide - 4, Y], [v.x - wide, y], [v.x + wide, y], [v.x + wide + 4, Y]); } floor.push([W - pad + 8, Y]);
    const put = (l: readonly P[]): P[] => l.map((p) => [p[0] + pad, p[1]]);
    h.gold(upTo(put(floor), smooth(0, 1, run))); /* under the switch it is always flat */ if (bumps.length) h.gold(put([[X - b.width / 2 + 2, Y], [X + b.width / 2 - 2, Y]]));
    bigSwitch(h, [k, 0, 0, k, X + pad, Y], there, smooth(0, 1, cap));
    for (const { w, t: a } of ways) { const at = place(w, a), tail = Math.max(w.up, at - PULSE) / w.all, head = Math.min(1, at / w.all); if (head > tail) h.gold(upTo(put(w.q), head, tail)); }
    return there !== stay || (s.on && run < 1) || cap !== goal || t < s.tap || ways.length > 0;
  });

  useEffect(() => { void need('ways').then(() => { setShape([path(switchShape(0)), path(switchShape(5))]); }).catch(() => {}); const s = r.current; return () => { s.clocks.forEach((c) => window.clearTimeout(c)); }; }, []);
  /* throws out the next idea. `self` = the switch shows once how it works: nobody asked for it, so nothing is read aloud */
  const press = (self = false) => {
    const s = r.current, i = n; if (i > LAST) return; s.touched = true; s.tap = performance.now() + 110; setN(i + 1); setRead(self); if (!self) setSaid(`Out: ${IDEAS[i]!.out}. ${IDEAS[i]!.why} ${IDEAS[i]!.now}`);
    const hit = () => { setOut((o) => [...o, i]); setOpen(i); }, w = box.current && !calmMotion() ? wayTo(box.current, i, fold) : null, leave = () => { s.swap = document.activeElement === btn.current; /* a button that is gone never says that it was let go */ s.held = s.over = false; setGone(true); };
    if (!w) { hit(); if (i === LAST) { s.leave = performance.now(); leave(); } wake(); return; }
    s.from.push({ i, t0: performance.now() }); later(hit, when(w, w.hit)); if (self) later(() => setRead(false), when(w, w.hit) + READ); if (i === LAST) { later(() => { s.leave = performance.now(); wake(); }, time(w)); later(leave, time(w) + DRAW * 1000 * 0.86); } wake();
  };
  const restore = () => { const s = r.current; s.clocks.forEach((c) => window.clearTimeout(c)); s.clocks = []; s.leave = 0; s.from = []; s.swap = true; setN(0); setOut([]); setOpen(0); setGone(false); setRead(false); setSaid('All four are back.'); wake(); };
  /* the focus never stands on something that is gone */
  useLayoutEffect(() => { if (!r.current.swap) return; r.current.swap = false; (gone ? back : btn).current?.focus({ preventScroll: true }); }, [gone]);
  /* with the Tab key the browser moves the switch to the middle of the window, and headline and titles go behind the row at the top. Then the part comes to where everybody else sees it */
  const come = (e: FocusEvent<HTMLElement>) => { if (!e.target.matches(':focus-visible')) return; requestAnimationFrame(() => {
    const el = box.current; if (!el) return; const y = (q: string, end = false) => { const b = el.querySelector(q)!.getBoundingClientRect(); return end ? b.bottom : b.top; }, bar = document.querySelector('.b-bar-in')?.getBoundingClientRect(), low = (bar && bar.height && bar.top > innerHeight / 2 ? bar.top : innerHeight) - 8, title = y('h3'), foot = y('.kt-hint', true);
    const top = el.parentElement!.getBoundingClientRect().top; if (el.parentElement!.querySelector('h2')!.getBoundingClientRect().top >= ROW - 16 && foot <= low) return; window.scrollTo({ top: scrollY + Math.max(top, Math.min(foot - low, title - ROW)), behavior: 'instant' });
  }); };
  /* the height of the window with the bars of a phone showing: it stays the same when they go away */
  useLayoutEffect(() => { const el = tall.current!, f = () => setTight(el.offsetHeight < 740); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  /* it draws itself, and shortly after that it goes down once by itself */
  useEffect(() => { if (!here) return; r.current.on = true; wake(); if (r.current.touched) return; const id = window.setTimeout(() => { if (!r.current.touched) press(true); }, DRAW * 1000 + 600); return () => window.clearTimeout(id); }, [here]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* folded, the list keeps its height, so that the switch stays under the thumb. From the second idea on the old sentence stands above its reason */
  useLayoutEffect(() => { const el = box.current!.querySelector<HTMLElement>('.kt-ideas')!, fit = () => el.style.setProperty('--most', `${Math.max(...[...el.querySelectorAll('.kt-why')].map((w, i) => { const a = w.querySelector('p')!.scrollHeight, b = (w.lastElementChild!.firstElementChild as HTMLElement).offsetHeight; return i ? a + b : Math.max(a, b); }))}px`); fit(); const ro = new ResizeObserver(fit); el.querySelectorAll('.kt-why > p, .kt-why > div > div').forEach((w) => ro.observe(w)); return () => ro.disconnect(); }, []);

  const set = (d: Partial<(typeof r)['current']>) => { Object.assign(r.current, d); wake(); }, done = n > LAST, brief = low || (phone && tight);
  return (
    <section id="first" data-part="First plan" className="c-sec kt-first" data-fold={fold ? '' : undefined} data-tight={brief && phone ? '' : undefined}>
      <i ref={tall} className="kt-tall" aria-hidden="true" />
      <h2 className="k-h c-h">Four things had to go. The last one already worked.</h2>
      <p className="c-lead">{!brief && 'Three stood in the first plan, the fourth already on this page. '}Press the switch, and each one goes with its reason.</p>
      <div ref={(e) => { box.current = e; near.current = e; }} className="kt-out">
        <ol className="kt-ideas">{IDEAS.map((e, i) => { const is = out.includes(i), title = <>{is && <span className="k-hide">Out: </span>}<s>{e.out}</s></>; return (
          <li key={e.out} data-out={is ? '' : undefined} data-told={is && !(read && !i) ? '' : undefined} data-open={!fold || open === i ? '' : undefined}>
            <h3>{fold ? <button type="button" aria-expanded={open === i} onClick={() => setOpen(i)}>{title}</button> : title}</h3>
            <div className="kt-fold"><div className="kt-why"><p>{fold && is && <span className="k-hide">Before: </span>}<span>{e.was}</span></p><div><div><p>{e.why} <b>{e.now}</b></p>{e.small && <small>{brief ? e.brief : e.small}</small>}</div></div></div></div>
          </li>); })}</ol>
        <div className="kt-floor-w">
          <div ref={sight} className="kt-floor">{!gone && <button ref={btn} type="button" className="kt-cap" aria-disabled={done || undefined} aria-label={done ? 'The switch goes, too' : `Throw out the next one: ${IDEAS[n]!.out}`} onClick={() => press()} onFocus={come}
                onPointerDown={(e) => { if (!e.button && !done) set({ held: true }); }} onPointerUp={() => set({ held: false })} onPointerCancel={() => set({ held: false })} onPointerEnter={(e) => { if (e.pointerType === 'mouse') set({ over: !done }); }} onPointerLeave={() => set({ over: false, held: false })}
                onKeyDown={(e: KeyboardEvent) => { if (e.key !== 'Enter' && e.key !== ' ') return; /* a key that is held down is one press */ if (e.repeat) e.preventDefault(); else if (!done) set({ held: true }); }} onKeyUp={() => set({ held: false })} onBlur={() => set({ held: false })}>
                <svg viewBox={`${-SWITCH.wide / 2} ${-SWITCH.high} ${SWITCH.wide} ${SWITCH.high}`} aria-hidden="true"><path d={shape[0]} /><path d={shape[1]} /></svg></button>}</div>
          <div className="kt-hint"><p data-off={done ? '' : undefined}>Press the switch</p>{gone && <button ref={back} type="button" className="k-link kt-back" onClick={restore} onFocus={come}>Put everything back</button>}</div>
        </div>
        <canvas ref={cv} aria-hidden="true" />
        <p className="k-hide" aria-live="polite">{said}</p>
      </div>
    </section>
  );
}
