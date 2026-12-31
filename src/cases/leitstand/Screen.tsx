import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Btn, calmMotion, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { usePhone } from '../../phone/when';
import { CLEAN, clock, DARK, devAt, GI, HOT, lens, loadNight, night, press, ringing, ROWS, said, SINCE, strong, SWAP, value, type Night, type Tag } from './data';
import { alarm, clamp, INK, mix, smooth, WARN } from './pen';
import { Ring } from './List';
import { Src, tag, usePaint } from './use';

/* THE SCREEN. What the person at night would have in front of them: 23 rows,
   the moon as the clock, one row that is followed, and a suggestion that comes
   last and says itself what speaks against it. The five states of a row are
   not a chart beside it, they are five moments of this screen. */
const NAME: Record<Tag, string> = { 'TI-101': 'Water from the tower', 'AI-110': 'Salt in the tower water', 'LI-101': 'Level in the tower basin', 'VI-103A': 'Pump A, vibration', 'II-103A': 'Pump A, motor current', 'VI-103B': 'Pump B, vibration', 'II-103B': 'Pump B, motor current', 'PI-104': 'Pressure in the main pipe', 'FI-105': 'Cooling water, all of it', 'PI-102': 'Pressure before the pumps', 'PDI-101': 'Sieve, pressure drop', 'FI-203': 'Feed into the reactor', 'ZI-204': 'Cooling valve, opening', 'FI-204': 'Water around the reactor', 'TI-205': 'That water, coming back', 'TI-204': 'Reactor, temperature', 'PI-206': 'Reactor, pressure', 'ZI-206': 'Vent valve, opening', 'FI-208': 'Water to the condenser', 'TI-207': 'Gas after the condenser', 'TI-210': 'Stirrer seal, temperature', 'FI-301': 'Water to the product cooler', 'TI-301': 'Product, temperature' };
/** the same on a phone: the names stand in what is still to come, so they are short */
const SHORT: Record<Tag, string> = { 'TI-101': 'tower water', 'AI-110': 'salt', 'LI-101': 'tower basin', 'VI-103A': 'A, vibration', 'II-103A': 'pump A', 'VI-103B': 'B, vibration', 'II-103B': 'pump B', 'PI-104': 'main pipe', 'FI-105': 'all water', 'PI-102': 'before pumps', 'PDI-101': 'sieve', 'FI-203': 'feed', 'ZI-204': 'cooling valve', 'FI-204': 'reactor water', 'TI-205': 'coming back', 'TI-204': 'reactor', 'PI-206': 'reactor', 'ZI-206': 'vent valve', 'FI-208': 'condenser', 'TI-207': 'gas', 'TI-210': 'stirrer seal', 'FI-301': 'cooler', 'TI-301': 'product' };
/** the five states: where the moon stands for each of them */
const S: [name: string, value: string, time: string, says: string, s: number][] = [
  ['In its row', '0.08 bar', '02:00', 'In its row. You don’t have to read it.', 60], ['Leaves its row', '0.35 bar', '03:13', 'It has left its row. No alarm, just a line that isn’t straight.', CLEAN + 12],
  ['Over its limit', '0.90 bar', '03:40', 'Now it rings. Orange means alarm, and nothing else.', 6040], ['Can’t be trusted', '[0.00 bar]', '03:42', 'No flow, so this zero says nothing. The line is broken on purpose.', 6190], ['Back', '0.08 bar', '03:18', 'Somebody went. Back in its row, and the dent stays visible.', SWAP + 100],
];
const stateOf = (s: number, second: boolean) => (second && s >= SWAP ? 4 : s >= DARK && !second ? 3 : s >= 6025 && !second ? 2 : s >= CLEAN ? 1 : 0);
/** the last minutes are drawn wider, or nobody could read them */
const WIDE = 0.42, le = lens(WIDE), LONG = le.at(HOT), TICKS = [0, 1800, 3600, 5400, 6120, 6360, 6600];
/** since when a row has been on its way out */
const since = (n: Night, g: Tag, s: number, second: boolean) => { if (g === 'PDI-101' && !second) return SINCE; let i = n.s.length - 1; while (i > 0 && (n.s[i]! > s || Math.abs(devAt(n, g, n.s[i]!, second)) >= 0.1)) i--; return n.s[i]!; };
const minus = (t: string) => t.replace('-', '−');

export function Screen() {
  const phone = usePhone(), cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.3), knob = useRef<HTMLDivElement>(null), face = useRef<HTMLSpanElement>(null), list = useRef<HTMLOListElement>(null), big = useRef<HTMLElement>(null), about = useRef<HTMLParagraphElement>(null), lost = useRef<HTMLSpanElement>(null), lim = useRef<HTMLParagraphElement>(null), lim2 = useRef<HTMLParagraphElement>(null), ticks = useRef<HTMLDivElement>(null);
  const [n, setN] = useState<Night | null>(night), [k, setK] = useState(0), [second, setSecond] = useState(false), [follow, setFollow] = useState(GI), [open, setOpen] = useState(false), [no, setNo] = useState(false), [late, setLate] = useState(false), [pulled, setPulled] = useState(false), keys = useRef<(HTMLButtonElement | null)[]>([]);
  const st = useRef({ s: 0, want: 0, rate: 5, run: 0, held: false, begun: false, second: false, follow: GI, open: 0, wantOpen: 0, hot: 0, hover: -1, x0: 0, w: 1, l: new Loose(), k: 0, late: false });
  useEffect(() => { void loadNight().then(setN).catch(() => {}); }, []);

  usePaint(cv, on, (n, dt) => {
    const s = st.current, calm = calmMotion(); if (!s.begun) { s.begun = true; s.want = S[1]![4]; s.rate = 2.4; } if (s.run) { s.want = Math.min(HOT, s.want + dt * s.run); if (s.want >= HOT) s.run = 0; s.s = calm ? HOT : s.want; if (calm) s.want = HOT; } else { const d = s.want - s.s; s.s = calm || s.held || Math.abs(d) < 1 ? s.want : s.s + d * (1 - Math.exp(-dt * s.rate)); }
    const q = calm ? 1 : 1 - Math.exp(-dt * 10); s.open += (s.wantOpen - s.open) * q; if (Math.abs(s.wantOpen - s.open) < 0.002) s.open = s.wantOpen; s.hot += ((s.held ? 1 : 0) - s.hot) * q; if (s.hot < 0.01) s.hot = 0;
    const now = stateOf(s.s, s.second), lt = s.s > SWAP; if (now !== s.k) { s.k = now; setK(now); } if (lt !== s.late) { s.late = lt; setLate(lt); }
    /* the numbers: written only when they have changed */
    const put = (e: { textContent: string | null } | null | undefined, t: string) => { if (e && e.textContent !== t) e.textContent = t; }, bells = s.second ? new Map<Tag, number>() : ringing(n, s.s), t = clock(s.s);
    n.order.forEach((g, i) => { const e = list.current?.children[i] as HTMLElement | undefined; if (!e) return; const u = strong(n, g, s.s, s.second) > 0.5 || i === s.follow || bells.has(g), rung = bells.get(g), v = minus(said(n, g, s.s, s.second)), a = rung === undefined ? null : [...n.alarms].reverse().find((x) => x[1] === g && x[0] <= s.s), w = a ? (/LOW/.test(a[2]) ? 'low' : /HIGH/.test(a[2]) ? 'high' : '') : ''; const f = `${u ? 's' : ''}${w ? 'r' : ''}`; if (e.dataset.f !== f) e.dataset.f = f; const [, b, m] = e.firstElementChild!.children; put(b, w); put(m, g === 'PDI-101' && !s.second && s.s >= DARK ? `[${v}]` : v); });
    const g = n.order[s.follow]!, d = devAt(n, g, s.s, s.second), L = n.limit[g]!, U = n.unit[g]!, far = Math.abs(d) >= 0.1 && !(g === 'PDI-101' && !s.second && s.s >= DARK); put(big.current, `${g === 'PDI-101' && !s.second && s.s >= DARK ? `[${minus(said(n, g, s.s, s.second))}]` : minus(said(n, g, s.s, s.second))}`);
    const al = [L[1], L[2]].filter((x): x is number => x !== null).map((x) => (U === 'bar' ? x.toFixed(2) : String(x)).replace('-', '−')).join(' and '); put(about.current, `Alarm at ${al} ${U}${far ? `\nLeaving its row since ${clock(Math.round(since(n, g, s.s, s.second) / 60) * 60)}` : ''}`);
    put(lost.current, `The flow has lost only ${Math.max(1, Math.round(100 * (1 - value(n, 'FI-105', s.s) / n.start['FI-105']!)))} %.`); put(face.current, t); const kn = knob.current!, tell = `${t}, sieve ${said(n, 'PDI-101', s.s, s.second)}, ${bells.size ? `${bells.size} alarms ringing` : 'no alarm'}`; if (kn.dataset.v !== tell) { kn.dataset.v = tell; kn.setAttribute('aria-valuenow', String(Math.round(s.s / 60))); kn.setAttribute('aria-valuetext', tell); }
    return `${s.s.toFixed(1)}:${s.open.toFixed(3)}:${s.hot.toFixed(2)}:${s.second}:${s.follow}:${s.hover}`;
  }, (sc, W, H) => {
    const s = st.current, { h, n } = sc, o = s.open, x0 = phone ? 0 : 226, w = W - x0 - (phone ? 92 : 132), top = phone ? 78 : 58, foot = H - 30, pitch = (foot - top) / ROWS, l = s.l; s.x0 = x0; s.w = w;
    const v = { z: 1, x: x0, y: 0 }, ka = { kx: w / LONG, x: 0, ky: 1, y: 0 }, X = (q: number) => x0 + (le.at(q) / LONG) * w, home = (i: number) => top + pitch * (i + 0.5), one = 3 * pitch, now = X(s.s);
    /* a row that is pulled out gets the whole height, from its place to its limit */
    const g = n.order[s.follow]!, [, lo, hi] = n.limit[g]!, up = hi !== null, dn = lo !== null, all = foot - top, base = top + all * (up && dn ? 0.55 : up ? 0.84 : 0.2), long = all * (up && dn ? 0.36 : 0.56), at = (i: number) => (i === s.follow ? { y: mix(home(i), base, o), k: mix(one, long, o) / 90 } : { y: home(i), k: one / 90 });
    for (let i = 0; i < ROWS; i++) h.run([[phone ? 0 : 12, home(i)], [W, home(i)]], 1, { alpha: (i === s.hover ? 0.4 : 0.1) * (1 - 0.6 * o) });
    sc.rows(v, ka, { s: Math.max(20, s.s), wide: WIDE, second: s.second, at, follow: s.follow, a: 0.62 * (1 - 0.86 * o), gold: 1, goldPx: mix(3, 3.8, o) });
    h.clear(0, 0, W, top - 14); h.erase([[0, top - 14], [W, top - 14], [W, top - 2], [0, top - 2]], undefined, [1, 1, 0, 0]); h.clear(0, foot + 2, W, H);
    /* its limits, dashed, and where it rang */
    const Y = (d: number) => at(s.follow).y - press(d) * at(s.follow).k * 90 * (s.follow === 1 ? 0.55 : 1);
    if (o > 0.02) { l.clear(); for (const d of [up ? 1 : 0, dn ? -1 : 0]) if (d) for (let x = x0; x < x0 + w; x += 20) l.move(x, Y(d), 2).line(Math.min(x + 12, x0 + w), Y(d)); h.free(l, { color: WARN, alpha: o, over: true }); l.clear(); if (!s.second) for (const a of n.alarms) if (a[1] === g && a[0] <= s.s) alarm(l, X(a[0]), Y(devAt(n, g, a[0])), o, 1.1); h.free(l, { color: WARN, alpha: o, over: true }); }
    tag(lim.current!, up ? o : 0, x0 + 14, Y(1) - 15); tag(lim2.current!, dn ? o : 0, x0 + 14, Y(-1) + 17);
    /* everything that rings has its ring beside its value */
    if (!s.second) { l.clear(); for (const q of ringing(n, s.s).keys()) { const i = n.order.indexOf(q); if (i >= 0) alarm(l, W - (phone ? 84 : 118), home(i), 1, 0.58); } h.free(l, { color: WARN, alpha: 1 - 0.7 * o, over: true }); }
    /* the moon and the moment */
    const my = phone ? 34 : 27; h.run([[now, my + 24], [now, foot + 6]], 1, { alpha: 0.5 }); for (const q of TICKS) h.run([[X(q), foot + 2], [X(q), foot + 7]], 1, { alpha: 0.5 }); sc.moon(now, my, 17, 1, s.hot); l.clear().dot(now, Y(devAt(n, g, s.s, s.second)), 8); h.free(l, { color: INK, over: true });
    const kn = knob.current!, left = now > W * 0.66; kn.style.transform = `translate(${now.toFixed(1)}px,${my}px)`; kn.dataset.left = left ? '' : 'no'; if (phone) { const side = now < 200 ? 'right' : 'left'; if (list.current!.dataset.side !== side) list.current!.dataset.side = side; } [...ticks.current!.children].forEach((e, i) => { (e as HTMLElement).style.left = `${X(TICKS[i]!).toFixed(1)}px`; });
  });

  /* ── hands ── */
  const go = (s: number, rate = 5) => { const q = st.current; q.run = 0; q.rate = rate; q.want = clamp(s, 0, HOT); }, night2 = (v: boolean) => { st.current.second = v; setSecond(v); setNo(false); }, take = (i: number) => { st.current.follow = i; setFollow(i); }, pullOut = (v: boolean) => { st.current.wantOpen = v ? 1 : 0; setOpen(v); };
  const state = (i: number, focus = false) => { const j = (i + 5) % 5; take(GI); night2(j === 4); go(S[j]![4]); if (focus) keys.current[j]?.focus({ preventScroll: true }); };
  const send = () => { night2(true); const s = st.current; s.s = s.want = Math.min(s.s, CLEAN + 12); s.run = 480; };
  const pull = (e: PointerEvent<HTMLDivElement>) => { const s = st.current; if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); s.held = true; s.run = 0; setPulled(true); } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const b = cv.current!.getBoundingClientRect(); s.want = clamp(le.back(((e.clientX - b.left - s.x0) / s.w) * LONG), 0, HOT); };
  const drop = () => { st.current.held = false; };
  const key = (e: KeyboardEvent) => { const d = { ArrowRight: 60, ArrowUp: 60, ArrowLeft: -60, ArrowDown: -60, PageUp: 600, PageDown: -600, Home: -9999, End: 9999 }[e.key]; if (!d) return; e.preventDefault(); setPulled(true); go(Math.round((st.current.want + d) / 60) * 60, 14); };
  /* one stop for the tab key, then the arrows walk through the rows */
  const walk = (e: KeyboardEvent, i: number) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (e.key === 'Escape') { pullOut(false); return; } if (!d) return; e.preventDefault(); (list.current!.children[(i + d + ROWS) % ROWS]!.firstElementChild as HTMLElement).focus(); };
  const keyS = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); state(k + d, true); } };
  const order = n?.order ?? [], g = order[follow], L = g ? n!.limit[g]! : null, U = g ? n!.unit[g]! : '', mark = (x: number | null) => (x === null ? '' : `alarm at ${minus(U === 'bar' ? x.toFixed(2) : String(x))} ${U}`), kind = second ? 'done' : k === 3 ? 'pump' : k ? 'clean' : 'none';
  return (
    <section id="row" data-part="The screen" className="c-sec ls-row">
      <h2 className="k-h c-h">The whole screen is one row, 23 times.</h2>
      <p className="ls-row-p">What is fine stays thin. What moves gets strong, long before it rings. {phone ? 'Pull the moon.' : 'Pull the moon, or press a row to pull it out.'}</p>
      <div ref={see} className="ls-app" data-g="" data-open={open ? '' : undefined}>
        <div className="ls-app-l">
          <canvas ref={cv} role="img" aria-label="23 readings as 23 thin rows, from two o’clock to ten to four. The golden row of the sieve leaves its place an hour and a half before the first alarm." />
          <p className="ls-app-h">{open ? <button type="button" className="k-btn" data-size="s" data-quiet="" onClick={() => pullOut(false)}>All 23 rows</button> : <b>23 readings</b>}</p>
          <ol ref={list} aria-label="The readings">{order.map((q, i) => <li key={q}><button type="button" tabIndex={phone ? -1 : i === follow ? 0 : -1} disabled={phone} aria-pressed={open && follow === i} onClick={() => { if (open && follow === i) pullOut(false); else { take(i); pullOut(true); } }} onKeyDown={(e) => walk(e, i)} onPointerEnter={() => { st.current.hover = i; }} onPointerLeave={() => { st.current.hover = -1; }}><span>{phone ? SHORT[q] : NAME[q]}</span><em /><b className="k-num" /></button></li>)}</ol>
          <p ref={lim} className="ls-tag" aria-hidden="true">{L && mark(L[2])}</p><p ref={lim2} className="ls-tag" aria-hidden="true">{L && mark(L[1])}</p>
          <div ref={ticks} className="ls-app-t k-num" aria-hidden="true">{TICKS.map((q) => <i key={q}>{clock(q)}</i>)}</div>
          <div ref={knob} className="ls-moon" role="slider" tabIndex={0} aria-label="Moon, the time of the night" aria-valuemin={0} aria-valuemax={Math.round(HOT / 60)} aria-valuenow={0} data-free="" data-bells="no" data-drag-me="" onPointerDown={pull} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} onKeyDown={key}><p><span ref={face} className="k-num">02:00</span>{!pulled && <small>Pull the moon</small>}</p></div>
        </div>
        <div className="ls-app-r">
          <p className="ls-app-o">Prototype. My concept with simulated readings, not tested.</p>
          <div className="ls-app-f"><h3>{g ? NAME[g] : ''}</h3><b ref={big} className="k-h k-num" /><p ref={about} />{phone && <Btn size="s" quiet onClick={() => pullOut(!open)}>{open ? 'All 23 rows' : 'Pull this row out'}</Btn>}</div>
          <div className="ls-app-s" aria-live="polite">
            {kind === 'none' && <><h3>No suggestion</h3><p>The screen shows first. It suggests last.</p></>}
            {kind === 'clean' && (no ? <><h3>You said no</h3><p>That counts. The row stays strong until it is back.</p><div className="ls-do-b"><Btn size="s" quiet onClick={() => setNo(false)}>Show it again</Btn></div></> : <><h3>Suggestion</h3><strong className="k-h">Clean the sieve.</strong><dl><dt>Fits</dt><dd>Its value has risen for over an hour, and the pressure before the pumps falls.</dd><dt>Doesn’t fit</dt><dd ref={(e) => { lost.current = e; }} /></dl><div className="ls-do-b"><Btn size="s" onClick={send}>{late ? 'Send somebody at 03:13' : 'Send somebody'}</Btn><Btn size="s" quiet onClick={() => setNo(true)}>No</Btn></div></>)}
            {kind === 'pump' && <><h3>Suggestion</h3><strong className="k-h">Restart the pumps.</strong><dl><dt>Fits</dt><dd>Both have stopped.</dd><dt>Doesn’t fit</dt><dd>They stopped 31 seconds apart, and both drink from one sieve.</dd><dt>Says nothing</dt><dd>The sieve reads 0, blocked or clean.</dd></dl><p className="ls-app-n">It is wrong. What speaks against it stands right beside it.</p></>}
            {kind === 'done' && <><h3>Somebody went at 03:13</h3><p>At 03:18 the water runs through the clean sieve. No alarm of the event ever comes.</p><div className="ls-do-b"><Btn size="s" quiet onClick={() => { night2(false); go(S[1]![4]); }}>Put the old night back</Btn></div></>}
          </div>
        </div>
      </div>
      <div className="ls-row-b" role="radiogroup" aria-label="Five states of the sieve’s row" onKeyDown={keyS}>{S.map(([a, v, t], i) => <button key={a} ref={(e) => { keys.current[i] = e; }} type="button" role="radio" aria-checked={k === i} tabIndex={k === i ? 0 : -1} onClick={() => state(i)}><b>{a}</b><span className="k-num">{v}, {t}</span></button>)}</div>
      <p className="k-h ls-row-s" aria-live="polite">{S[k]![3]}</p>
      <ul className="ls-key" data-g=""><li>a reading<small>{phone ? 'thin and quiet' : '1 px, ink 62 %'}</small></li><li>a reading that moves<small>{phone ? 'strong, with its name' : 'from a third of its limit: 2.2 px, ink 93 %'}</small></li><li>the one you follow<small>{phone ? 'gold' : '3 px, gold'}</small></li><li><Ring />alarm<small>a shape, a word and a place</small></li></ul>
      <div className="ls-row-e"><p>Never colour alone: an alarm has a shape, a word and a place.</p><p className="c-small">Every row is measured against its own limit, three rows up or down. Far beyond it a row is pressed together. The salt content is drawn at about half its height, and the last ten minutes wider than the rest. 23 of 25 readings: two tank levels are left out.</p><p className="c-small">This is an old wish. In 1999 an engineer at a Swedish refinery asked for a screen that names the event. <Src to="https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/August%203%201999%20-%20The%20Alarm%20System%20from%20the%20Operator%27s%20Perspective.pdf">Mattiasson, Scanraff, 1999</Src></p></div>
    </section>
  );
}
