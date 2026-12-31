import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { calmMotion } from '../../ui/kit';
import { showOrder } from './Runs';
import { WhoSays } from './WhoSays';
import './who.css';

/* WHO CAN OPEN IT? The design above names two colleagues, because order 40017 waited for two. How is it elsewhere?
   90 public cases of a blocked button, one small grey button for each. The visitor guesses. The 90 sort themselves
   into five rows, and the ones where somebody else had to act turn golden. A press on a row opens, right under it, the real button with exactly that answer. */
interface Row { key: string; name: string; count: number; /** the order of the program that gives this answer */ order: string; /** somebody else had to act */ other?: boolean }
const ROWS: Row[] = [
  { key: 'administrator', name: 'An administrator', count: 29, order: '40016', other: true },
  { key: 'herself', name: 'The person herself', count: 26, order: '40014' },
  { key: 'nobody', name: 'Nobody, it is meant to be closed', count: 20, order: '40012' },
  { key: 'colleague', name: 'A colleague or a partner', count: 8, order: '40017', other: true },
  { key: 'broken', name: 'It is broken', count: 7, order: '40023', other: true },
];
const GUESSES = [['herself', 'The person herself'], ['colleague', 'A colleague'], ['administrator', 'An administrator'], ['nobody', 'Nobody can']] as const;
const ALL = ROWS.reduce((n, r) => n + r.count, 0), OTHERS = ROWS.reduce((n, r) => n + (r.other ? r.count : 0), 0), NOBODY = ROWS.find((r) => r.key === 'nobody')!.count;

/** which small button belongs to which row: mixed once, always the same way, so that sorting is something to see */
const UNITS = (() => {
  const rows = ROWS.flatMap((r, i) => Array.from({ length: r.count }, () => i)); let seed = 7;
  for (let i = rows.length - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const k = seed % (i + 1); [rows[i], rows[k]] = [rows[k]!, rows[i]!]; }
  const seen = ROWS.map(() => 0); return rows.map((row) => ({ row, nth: seen[row]!++ }));
})();

interface Plan { /** size of a small button */ w: number; h: number; /** the heap before the guess, and the rows after it: left and top of every one */ heap: [number, number][]; rows: [number, number][]; heapH: number; rowsH: number; /** where the number of each row stands */ ends: number[] }

export function Who() {
  const [guess, setGuess] = useState<string | null>(null), [sorted, setSorted] = useState(false), [lit, setLit] = useState(false), [plan, setPlan] = useState<Plan | null>(null);
  /* the row whose answer is open, one at a time. Once the 90 have landed nothing flies any more: the rows below an answer simply stand lower */
  const [open, setOpen] = useState<string | null>(null), [landed, setLanded] = useState(false);
  const area = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null), ask = useRef<HTMLDivElement>(null), said = useRef<HTMLHeadingElement>(null), measure = useRef(() => {});

  /* the rows are laid out by the page as usual. The small buttons fly to the places the rows keep free for them */
  useLayoutEffect(() => {
    measure.current = () => {
      const A = area.current!, W = A.clientWidth, narrow = W < 720; A.parentElement!.toggleAttribute('data-narrow', narrow); A.parentElement!.toggleAttribute('data-mid', !narrow && W < 1000);
      const slots = [...list.current!.querySelectorAll<HTMLElement>('.g-who-slot')], base = A.getBoundingClientRect();
      const per = narrow ? 15 : 29, pitch = Math.min(26, Math.max(11, slots[0]!.clientWidth / (narrow ? per : per + 2.4))), w = Math.max(8, Math.min(20, pitch - 4)), h = Math.round(w * 0.66), lineH = h + 7;
      const cols = narrow ? 15 : 18, gx = narrow ? pitch : 28, gy = narrow ? lineH + 2 : 24, lines = Math.ceil(ALL / cols), heapH = lines * gy + 28;
      const at = slots.map((s) => { const b = s.getBoundingClientRect(); return [b.left - base.left, b.top - base.top, b.height] as const; });
      /* the heap lies where the rows will begin, so every small button has a short way */
      const x0 = at[0]![0];
      setPlan({
        w, h, heapH, rowsH: list.current!.offsetHeight,
        heap: UNITS.map((_, i) => [x0 + (i % cols) * gx, 14 + Math.floor(i / cols) * gy]),
        rows: UNITS.map((u) => { const [x, y, sh] = at[u.row]!; return narrow ? [x + (u.nth % per) * pitch, y + Math.floor(u.nth / per) * lineH + 2] : [x + u.nth * pitch, y + (sh - h) / 2]; }),
        ends: ROWS.map((r) => (narrow ? 0 : r.count * pitch + 8)),
      });
      list.current!.style.setProperty('--lines', String(lineH)); list.current!.style.setProperty('--slot', `${narrow ? 0 : x0}px`);
    };
    const again = () => measure.current(); again(); const ro = new ResizeObserver(again); ro.observe(area.current!); void document.fonts?.ready.then(again); return () => ro.disconnect();
  }, []);
  /* an answer has opened or closed: every row below it stands somewhere else now, and its small buttons with it, in the same frame.
     The row that was pressed stays where the eye is: if an answer above it has closed, the page moves by as much. Then the new answer comes into sight */
  const held = useRef<{ id: string; top: number } | null>(null);
  useLayoutEffect(() => {
    measure.current(); const h = held.current; held.current = null; if (!h) return;
    const row = document.getElementById(h.id); if (!row) return;
    const moved = row.getBoundingClientRect().top - h.top; if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: 'instant' });
    row.querySelector('.g-who-says:not(:empty)')?.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'instant' : 'smooth' });
  }, [open, landed]);
  const toggle = (key: string, row: HTMLElement) => { held.current = { id: row.id, top: row.getBoundingClientRect().top }; setLanded(true); setOpen(open === key ? null : key); };

  const sort = useCallback((key: string | null) => { setGuess(key); setSorted(true); window.setTimeout(() => setLit(true), calmMotion() ? 0 : 1250); window.setTimeout(() => setLanded(true), calmMotion() ? 0 : 2400); }, []);
  /* the four answers go away with the press, so the focus moves to the sentence that takes their place */
  useEffect(() => { if (guess) said.current?.focus({ preventScroll: true }); }, [guess]);
  /* whoever scrolls on without a guess sees the answer too: the buttons sort themselves when the question leaves at the top */
  useEffect(() => {
    if (sorted) return; const io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting && e!.boundingClientRect.top < 0) sort(null); }, { rootMargin: '-64px 0px 0px 0px' });
    io.observe(ask.current!); return () => io.disconnect();
  }, [sorted, sort]);
  /* a jump from the bar at the top to a part further down passes the question as well. Then the rows stand at once, because they are higher than the heap: otherwise the jump would end above its goal */
  useEffect(() => {
    if (sorted) return;
    const f = (e: Event) => { const to = document.getElementById((e as CustomEvent<string>).detail), el = area.current!; if (!to || !(el.compareDocumentPosition(to) & Node.DOCUMENT_POSITION_FOLLOWING)) return; el.style.transition = 'none'; flushSync(() => { sort(null); setLanded(true); }); void el.offsetHeight; el.style.transition = ''; };
    window.addEventListener('pr:go', f); return () => window.removeEventListener('pr:go', f);
  }, [sorted, sort]);

  return (
    <section id="who" data-part="Who can open it" className="c-sec g-who" data-sorted={sorted ? '' : undefined} data-lit={lit ? '' : undefined} data-landed={landed ? '' : undefined}>
      <div className="g-who-top">
        <p className="g-who-what">Order 40017 waited for two colleagues.</p>
        <h2 ref={said} tabIndex={-1} className="k-h c-h g-swap"><span data-on={sorted ? undefined : ''} aria-hidden={sorted}>Who can open it?</span><span data-on={sorted ? '' : undefined} aria-hidden={!sorted}>Most often an administrator, rarely a colleague.</span></h2>
        <div ref={ask} className="g-who-ask g-swap">
          <div data-on={sorted ? undefined : ''} inert={sorted} role="group" aria-label="Your guess"><p>Your guess, for {ALL} public cases of a blocked button:</p>{GUESSES.map(([key, name]) => <button key={key} type="button" className="k-btn" data-quiet="" data-size="s" onClick={() => sort(key)}>{name}</button>)}</div>
          <p data-on={sorted ? '' : undefined} aria-hidden={!sorted}>In <i className="g-unit" data-other="" aria-hidden="true" />{OTHERS} of {ALL} public cases somebody else had to act. In {NOBODY} nobody can: it is meant to be closed.</p>
        </div>
      </div>
      <div ref={area} className="g-who-area" style={plan && !landed ? { height: sorted ? plan.rowsH : plan.heapH } : undefined}>
        <ol ref={list} className="g-who-rows" inert={!sorted}>
          {ROWS.map((r, i) => (
            <li key={r.key} id={`who-${r.key}`} data-open={open === r.key ? '' : undefined} style={{ '--n': Math.ceil(r.count / 15), '--i': i } as CSSProperties}>
              <button type="button" aria-expanded={open === r.key} aria-controls={`who-says-${r.key}`} onClick={(v) => toggle(r.key, v.currentTarget.parentElement!)}>
                <span className="g-who-name">{r.name}{guess === r.key && <em>Your guess</em>}</span>
                <span className="g-who-slot"><b style={plan && plan.ends[i] ? { left: plan.ends[i] } : undefined}>{r.count}<span className="k-hide"> of {ALL} cases</span></b></span>
                <span className="g-who-go">{open === r.key ? 'Close' : 'See what it says then'}</span>
              </button>
              <div id={`who-says-${r.key}`} className="g-who-says">
                {open === r.key && <>
                  <WhoSays order={r.order} onView={() => showOrder(r.order, `who-${r.key}`)} />
                  <p><button type="button" className="k-link" onClick={() => showOrder(r.order, `who-${r.key}`)}>View this order in the program</button></p>
                </>}
              </div>
            </li>
          ))}
        </ol>
        {/* one small button for every case: a picture of the numbers above, so screen readers pass it by */}
        {plan && <div className="g-units" aria-hidden="true" style={{ '--uw': `${plan.w}px`, '--uh': `${plan.h}px` } as CSSProperties}>{UNITS.map((u, i) => { const [x, y] = (sorted ? plan.rows : plan.heap)[i]!; return <i key={i} className="g-unit" data-other={ROWS[u.row]!.other ? '' : undefined} style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, transitionDelay: sorted && !landed ? `${u.row * 60 + u.nth * 9}ms` : undefined }} />; })}</div>}
      </div>
      <div className="g-who-end">
        <p>The count came after the first drawing. It showed that order 40017 is the rare case. So the button got four more answers.</p>
        <p className="c-small">From forums and help pages of 12 programs, December 2026. 43 cases come from one forum, and many who ask there are administrators themselves. So the direction counts, not the exact number.</p>
      </div>
      <p className="k-hide" role="status">{sorted ? `Most often an administrator, rarely a colleague. In ${OTHERS} of ${ALL} public cases somebody else had to act. ${ROWS.map((r) => `${r.name}: ${r.count}`).join('. ')}.` : ''}</p>
    </section>
  );
}
