import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, useSticky, warmUp } from '../../ui/kit';
import { toDesign } from './Design';
import { usePickedTry, type TryId } from './pick';
import { SPOTS, type Box, type Spots } from './tries.spots';
import './tries.css';

/* THE TRIES. "I tried them all on the same order." One stage, order 40017, five ways to answer a press on a
   button that can't work yet: hide it, an error, a hint, a list, and say who can do it.

   The picture is the screen of the Figma file (tries.shots.mjs makes it from the same HTML), and its button can
   be pressed: the picture changes to what follows. So every try is really tried, here, without waiting for Figma.
   Under the picture lies ONE line with the five tries on it. After the press the golden part of it runs as far as
   this try brings the clerk, and the hatched rest is what she still has to ask. From try to try the rest gets
   shorter, and at the last one nothing is left. That is the whole argument, and no sentence says it.

   Whoever only scrolls sees all five in order: the page presses the button by itself. The try the reader picked
   in the window before ("How would you fix this button?") is where they arrive, and it says "Your idea".
   A hand that does something wins over the scrolling: the page is moved to where scrolling would have brought it,
   and because the stage stands still nobody sees that.
   With less motion the same stage cuts instead of moving. A window too low for a stage gets the five below each other. */

type Id = TryId | 'all';
/** one picture of a try */
interface Moment {
  /** the picture: pane-<pic>.webp on a desk, phone-<pic>.webp on a phone */ pic: string;
  /** what it shows, for whoever can't see it */ alt: string;
  /** the page asks for a press here, with these words. Without them the picture is an answer */ ask?: string;
  /** the way here from the moment before is a press on the button */ press?: boolean;
  /** what the clerk knows at this moment, where it is not what the try says in general */ knows?: string;
}
interface Way { id: Id; name: string; /** after the press the clerk knows … */ knows: string; /** … and still has to ask this, in her words */ asks: string | null; moments: readonly Moment[] }

const HEAD = 'I tried five ways on the same bill.', HONEST = 'I thought these through on my own. Nobody who writes bills has tried them yet.';
const KNOWS = 'Now you know', ASKS = 'You still ask', MINE = 'Your idea', PRESS = 'Press it.';
const GREY = 'Order 40017 on the screen. The button Send bill is grey.', TWO = 'Order 40017 on the screen. The grey button Send bill carries two more words: 2 open.';
const WAYS: readonly Way[] = [
  { id: 'hide', name: 'Hide it', knows: 'nothing', asks: 'Where is the button?', moments: [
    { pic: '1-items', ask: 'The button is gone.', alt: 'Order 40017 on the screen. Where the button Send bill stood, there is an empty place.' },
    { pic: '1-items', press: true, alt: 'Order 40017 on the screen. Where the button Send bill stood, there is an empty place.' },
  ] },
  { id: 'error', name: 'Error', knows: 'something is missing', asks: 'What is missing?', moments: [
    { pic: '2-items', ask: PRESS, alt: 'Order 40017 on the screen. The button Send bill is blue, as if the bill could go out.' },
    { pic: '2-error', press: true, alt: 'A window lies over the order. It says: Order 40017 can\u2019t be billed. Complete all steps first. Its only button is OK.' },
  ] },
  { id: 'tip', name: 'Hint', knows: 'one reason', asks: 'Is that all?', moments: [
    { pic: '3-items', ask: PRESS, alt: GREY },
    { pic: '3-tip', press: true, alt: 'One line at the grey button: Work report 5002 is not completed.' },
  ] },
  { id: 'list', name: 'List', knows: 'both reasons', asks: 'Who can do it?', moments: [
    { pic: '4-items', ask: PRESS, alt: TWO },
    { pic: '4-list', press: true, alt: 'Two lines under the button: Work report 5002 is not completed. Purchase request 3107 is still open.' },
  ] },
  { id: 'all', name: 'Say who can do it', knows: 'everything', asks: null, moments: [
    { pic: '5-items', ask: PRESS, alt: TWO },
    { pic: '5-open', press: true, alt: 'The button has opened. Not yet, 2 steps are open. Work report 5002 is not completed: item 20, the technician can do it. Purchase request 3107 is still open: item 30, purchasing can do it. Each line has two buttons, View and Ask.' },
  ] },
];
const N = WAYS.length;
/** everything the page says to ask for a press, each once */
const POINTS = [...new Set(WAYS.flatMap((w) => w.moments.flatMap((m) => (m.ask ? [m.ask] : []))))];

/* ── the stage in numbers ─────────────────────────────────────────────── */
/** how long the page stays with a moment, in hundredths of a window: one that waits for a press, an answer, and the last answer */
const REST = 20, ANSWER = 34, LAST = 78;
interface Stop { way: number; m: number; /** where on the way through the section it begins, 0 to 1 */ u: number }
const { STOPS, LEN } = (() => {
  const list: (Stop & { len: number })[] = []; let sum = 0;
  WAYS.forEach((w, way) => w.moments.forEach((mo, m) => { const len = way === N - 1 && m === w.moments.length - 1 ? LAST : mo.ask ? REST : ANSWER; list.push({ way, m, u: sum, len }); sum += len; }));
  return { STOPS: list.map(({ way, m, u }): Stop => ({ way, m, u: u / sum })), LEN: sum };
})();
/** the line of the pointer comes down this far from the left edge of the button (px of the picture): there the bar of the program is empty */
const POINT_AT = 30;
/** the first moment of each try */
const FIRST = WAYS.map((_, k) => STOPS.findIndex((s) => s.way === k));
/** whoever scrolls fast over several moments sees one after the other, each for this long (ms) */
const STAND = 520;
/** further than this in one step is no scrolling any more, it is a leap (a share of the way through the section) */
const LEAP = 0.16;

const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
/* THE PLACE THAT CHANGES, LARGE. Only the part of the picture around the button is shown, so that it can be read: about twice as
   large as the whole screen would be. In px of the picture (tries.spots.ts). On a desk all of them have the same proportions, so the card
   never changes its size. Where nothing of the picture is left the paper goes on: it is white, too. */
const CUTS: { pane: Record<string, Box>; phone: Record<string, Box> } = {
  pane: { '': [640, 50, 480, 205], '1-items': [440, 50, 680, 290.4], '2-error': [290, 50, 830, 354.4], '5-open': [278, 60, 925, 395] },
  phone: { '': [0, 262, 390, 258], '2-error': [0, 130, 390, 390], '4-list': [0, 214, 390, 306], '5-open': [0, 22, 390, 498] },
};
const cutOf = (phone: boolean, pic: string): Box => { const c = CUTS[phone ? 'phone' : 'pane']; return c[pic] ?? c['']!; };
const src = (phone: boolean, pic: string) => `/cases/grey-button/${phone ? 'phone' : 'pane'}-${pic}.webp`;
const said = (w: Way, knows = w.knows) => `${w.name}. ${KNOWS}: ${knows}. ${ASKS}: ${w.asks ?? 'nothing.'}`;

/** how the tries are shown: `flat` = a window too low for a stage, `calm` = less motion (the stage cuts instead of moving) */
function useHow(phone: boolean) {
  const ask = useCallback(() => `${innerHeight < (phone ? 520 : 620) ? 'flat' : ''} ${calmMotion() ? 'calm' : ''}`, [phone]), [how, set] = useState(ask);
  useEffect(() => { const f = () => set(ask()); f(); window.addEventListener('resize', f); window.addEventListener('pr:motion', f); return () => { window.removeEventListener('resize', f); window.removeEventListener('pr:motion', f); }; }, [ask]);
  return { flat: how.includes('flat'), calm: how.includes('calm') };
}

/** a window with a mouse that is too narrow for the desk screen to be read: it gets the phone screens and their layout */
const NARROW = '(max-width: 859.98px)';
const narrow = () => typeof matchMedia === 'function' && matchMedia(NARROW).matches;
const onNarrow = (f: () => void) => { const m = matchMedia(NARROW); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };

export function Tries() {
  const slim = useSyncExternalStore(onNarrow, narrow) || usePhone(), { flat, calm } = useHow(slim);
  return flat ? <Flat key={`flat ${slim}`} phone={slim} /> : <Stage key={`${slim} ${calm}`} phone={slim} calm={calm} />;
}

/* ── the scrolling and the hand ────────────────────────────────────────── */
/** Which moment is shown follows from the place on the page. `go` moves the page to the place of a moment at once,
    `arrive` leads it there in sight, and until it is there the stage already shows that moment. */
function useStops() {
  const [i, setI] = useState(0), now = useRef(0), to = useRef(0), since = useRef(0), wait = useRef(0), held = useRef(0), last = useRef(0);
  const set = useCallback((k: number) => { if (k === now.current) return; now.current = k; since.current = performance.now(); setI(k); }, []);
  /* nobody misses a try: whoever scrolls over several moments sees them one after the other until the stage has caught up */
  const walk = useCallback(() => {
    window.clearTimeout(wait.current); if (to.current <= now.current) { set(to.current); return; }
    const left = calmMotion() ? 0 : STAND - (performance.now() - since.current); if (left > 0) { wait.current = window.setTimeout(walk, left); return; }
    set(now.current + 1); if (to.current > now.current) walk();
  }, [set]);
  const read = useCallback((t: number) => {
    const was = last.current; last.current = t; if (held.current) return;
    let k = 0; STOPS.forEach((s, j) => { if (t >= s.u) k = j; });
    /* a finger that trembles on the edge of two moments doesn't make them flicker */
    if (k < now.current && t > STOPS[now.current]!.u - 0.012) return;
    if (k === to.current && k === now.current) return;
    /* a leap in one step (the bar of the site, a page that opens in the middle) doesn't walk through every try on its way:
       the stage shows the moment before, so that a press is still seen as a press */
    if (t - was > LEAP && k > now.current + 1) set(STOPS[k]!.m > 0 ? k - 1 : k);
    to.current = k; walk();
  }, [walk, set]);
  const sec = useSticky<HTMLElement>(read);
  const place = useCallback((k: number) => { const s = sec.current!, u = STOPS[k]!.u; return s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * u + (u ? 2 : 0); }, [sec]);
  const go = useCallback((k: number) => { if (!sec.current || !STOPS[k]) return; window.clearTimeout(wait.current); held.current = 0; to.current = k; set(k); window.scrollTo({ top: place(k), behavior: 'instant' }); }, [sec, set, place]);
  const arrive = useCallback((k: number) => {
    if (!sec.current || !STOPS[k]) return; window.clearTimeout(wait.current); to.current = k; set(k);
    const mine = ++held.current, t0 = performance.now(); let near = 0;
    /* the window before starts a move of its own, to the top of this part, one frame from now. This one begins a frame later and takes it over */
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (held.current !== mine || !sec.current) return; window.scrollTo({ top: place(k), behavior: calmMotion() ? 'instant' : 'smooth' });
      const watch = () => {
        if (held.current !== mine || !sec.current) return;
        near = Math.abs(scrollY - place(k)) < 3 ? near + 1 : 0;
        if (near > 2 || performance.now() - t0 > 2600) { held.current = 0; read(last.current); return; }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    }));
  }, [sec, set, place, read]);
  useEffect(() => () => { window.clearTimeout(wait.current); held.current = 0; }, []);
  return { sec, i, go, arrive };
}

/* ── what can be pressed in a picture ─────────────────────────────────── */
interface Spot { key: string; box: Box; name: string; act: () => void }
/** the places of a moment. `to(m)` shows another moment of the same try */
function spotsOf(way: Way, m: number, sp: Spots, to: (m: number) => void, ring: () => void): Spot[] {
  const at = sp.at[way.moments[m]!.pic] ?? {}, mo = way.moments[m]!, out: Spot[] = [], end = way.moments.length - 1;
  /* a picture that waits for a press: the button leads on */
  if (mo.ask && at.send) out.push({ key: 'send', box: at.send, name: way.id === 'hide' ? 'The place where the button Send bill stood' : 'Send bill', act: () => to(m + 1) });
  else if (way.id === 'hide' && at.send) out.push({ key: 'send', box: at.send, name: 'The place where the button Send bill stood', act: ring });
  /* the window of the error lies over everything: only its own button answers */
  else if (way.id === 'error' && at.ok) out.push({ key: 'ok', box: at.ok, name: 'OK', act: () => to(0) });
  /* an answer is open: the same button closes it again. The hint leads on to what comes later */
  else if (at.send) out.push({ key: 'send', box: at.send, name: 'Send bill', act: () => to(way.id === 'tip' && m < end ? m + 1 : m - 1) });
  if (!mo.ask && at.close) out.push({ key: 'close', box: at.close, name: 'Close', act: () => to(0) });
  /* View and Ask really work in the design below: a press there leads to it */
  if (!mo.ask && at.answer) out.push({ key: 'answer', box: at.answer, name: 'Use this answer in the design below', act: toDesign });
  return out;
}
const boxStyle = ([x, y, w, h]: Box, [cx, cy, cw, ch]: Box): CSSProperties => ({ left: pct((x - cx) / cw), top: pct((y - cy) / ch), width: pct(w / cw), height: pct(h / ch) });

/** the picture of this moment, and for a blink the one before it below, so that nothing flashes */
function Pictures({ pic, alt, phone, sp }: { pic: string; alt: string; phone: boolean; sp: Spots }) {
  const now = pic, [old, setOld] = useState<string | null>(null), was = useRef(now), show = (p: string) => ({ src: src(phone, p), width: sp.w, height: sp.h, style: boxStyle([0, 0, sp.w, sp.h], cutOf(phone, p)) });
  useEffect(() => { if (was.current === now) return; setOld(was.current); was.current = now; const id = window.setTimeout(() => setOld(null), 300); return () => window.clearTimeout(id); }, [now]);
  return <>{old && <img {...show(old)} alt="" />}<img key={now} {...show(now)} className="gt-new" alt={alt} decoding="async" /></>;
}

/** the screen with everything that can be pressed in it. `ring` = a counter: each new number draws one ring around the button */
function Card({ way, m, phone, to, ring, onRing, point }: { way: Way; m: number; phone: boolean; to: (m: number) => void; ring: number; onRing: () => void; point?: boolean }) {
  const sp = phone ? SPOTS.phone : SPOTS.pane, mo = way.moments[m]!, spots = spotsOf(way, m, sp, to, onRing), send = sp.at[mo.pic]?.send, cut = cutOf(phone, mo.pic);
  /* the place that was pressed may not be in the next picture (the window of the error has only OK). Then the focus goes to what can be pressed now, never back to the top of the page */
  const card = useRef<HTMLDivElement>(null), held = useRef(false);
  useEffect(() => { if (!held.current) return; held.current = false; if (!card.current!.contains(document.activeElement)) card.current!.querySelector<HTMLElement>('.gt-spot')?.focus({ preventScroll: true }); }, [way.id, m]);
  return (
    <div ref={card} className="gt-card" style={{ '--pw': cut[2], '--ph': cut[3], '--most': phone ? 430 : 1120 } as CSSProperties}>
      <div className="gt-glass"><Pictures pic={mo.pic} alt={mo.alt} phone={phone} sp={sp} /></div>
      {spots.map((s) => <button key={s.key} type="button" className="gt-spot" data-k={s.key} aria-label={s.name} style={boxStyle(s.box, cut)} onClick={(e) => { held.current = document.activeElement === e.currentTarget; s.act(); }} />)}
      {send && ring > 0 && <i key={ring} className="gt-ring" aria-hidden="true" style={{ left: pct((send[0] + send[2] / 2 - cut[0]) / cut[2]), top: pct((send[1] + send[3] / 2 - cut[1]) / cut[3]) }} />}
      {/* the phone has no line that points: while the page asks for a press, the place to press shows itself twice */}
      {send && mo.ask && !point && <i key={`${way.id} ${m}`} className="gt-here-it" aria-hidden="true" style={boxStyle(send, cut)} />}
      {/* on a desk a few words point at the button, with a thin line down to it. On the phone they stand above the picture */}
      {point && send && <p className="gt-point" aria-hidden="true" data-off={mo.ask ? undefined : ''} style={{ left: pct((send[0] + POINT_AT - cut[0]) / cut[2]), '--to': (send[1] - cut[1]) / cut[3] } as CSSProperties}>{POINTS.map((t) => <span key={t} data-on={t === mo.ask ? '' : undefined}>{t}</span>)}<i /></p>}
    </div>
  );
}

/** what the clerk knows now, and what she still has to ask */
const Says = ({ way, knows = way.knows }: { way: Way; knows?: string }) => (
  <>
    <p className="gt-knows"><small>{KNOWS}</small><b>{knows}</b></p>
    <p className="gt-asks" data-none={way.asks ? undefined : ''}><small>{ASKS}</small><b>{way.asks ?? 'nothing'}</b></p>
  </>
);
/** the line: golden as far as the clerk knows, hatched where she still has to ask */
const Bar = ({ far, now }: { far: number; /** the try that is shown */ now: number }) => <div className="gt-bar" aria-hidden="true" style={{ '--far': far } as CSSProperties}><i />{WAYS.map((w, k) => <u key={w.id} data-now={k === now ? '' : undefined} style={{ left: pct(k / (N - 1)) }} />)}</div>;

function Stage({ phone, calm }: { phone: boolean; calm: boolean }) {
  const { sec, i, go, arrive } = useStops(), stop = STOPS[i]!, way = WAYS[stop.way]!, mo = way.moments[stop.m]!, mine = usePickedTry();
  const stage = useRef<HTMLDivElement>(null), [ring, setRing] = useState(0), before = useRef(i);
  /* a press, by a hand or by the page: one ring around the button */
  useEffect(() => { const was = before.current; before.current = i; if (i === was + 1 && mo.press) setRing((n) => n + 1); }, [i, mo.press]);
  /* the reader has just picked an idea in the window before: they arrive at it */
  useEffect(() => {
    const f = (e: Event) => { const k = WAYS.findIndex((w) => w.id === (e as CustomEvent<TryId>).detail); if (k >= 0) arrive(FIRST[k]!); };
    window.addEventListener('grey:try', f); return () => window.removeEventListener('grey:try', f);
  }, [arrive]);
  /* the rail is as wide as the picture, and the line of the pointer knows how high the picture is */
  useLayoutEffect(() => {
    const el = stage.current!, card = el.querySelector<HTMLElement>('.gt-card')!, f = () => { el.style.setProperty('--gt-w', `${card.offsetWidth}px`); el.style.setProperty('--gt-h', `${card.offsetHeight}px`); };
    f(); const ro = new ResizeObserver(f); ro.observe(card); return () => ro.disconnect();
  }, []);
  /* the pictures of all moments come in quiet moments, once the stage is near: no press ever waits for one */
  const [near, setNear] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '120% 0px' }); io.observe(sec.current!); return () => io.disconnect(); }, [sec]);
  useEffect(() => { if (near) void warmUp([...new Set(STOPS.map((s) => src(phone, WAYS[s.way]!.moments[s.m]!.pic)))]); }, [near, phone]);

  const answered = stop.m > 0, base = FIRST[stop.way]!;
  return (
    <>
    <section ref={sec} id="tries" className="gt-sec" data-slim={phone ? '' : undefined} data-calm={calm ? '' : undefined} style={{ '--len': LEN } as CSSProperties}>
      <div ref={stage} className="gt-stage" data-way={way.id} data-answered={answered ? '' : undefined} data-asks={mo.ask ? '' : undefined}>
        <h2 className="k-h">{HEAD}</h2>
        <div className="gt-view"><Card way={way} m={stop.m} phone={phone} to={(m) => go(base + m)} ring={ring} onRing={() => setRing((n) => n + 1)} point={!phone} /></div>
        <div className="gt-rail">
          {/* the phone has no room for five names: it shows the one of this try */}
          <p className="gt-here" aria-hidden="true"><b>{way.name}</b>{mine === way.id && <span>{MINE}</span>}<i>{stop.way + 1} of {N}</i></p>
          <ol className="gt-names">
            {WAYS.map((w, k) => (
              <li key={w.id} style={{ '--at': k / (N - 1) } as CSSProperties}>
                <button type="button" aria-current={k === stop.way ? 'step' : undefined} aria-label={`Try ${k + 1} of ${N}: ${w.name}${mine === w.id ? `. ${MINE}` : ''}`} onClick={() => go(FIRST[k]!)}>
                  <small>{mine === w.id ? MINE : ''}</small><b>{w.name}</b>
                </button>
              </li>
            ))}
          </ol>
          <Bar far={answered ? stop.way / (N - 1) : 0} now={stop.way} />
          <div className="gt-slot">
            <div className="gt-says" aria-hidden={!answered}><Says way={way} knows={mo.knows} /></div>
            {/* the phone asks for the press here, where the answer will stand */}
            <p className="gt-ask" aria-hidden="true">{mo.ask}</p>
          </div>
        </div>
        <p className="gt-honest c-small">{HONEST}</p>
      </div>
      <p className="k-hide" role="status">{answered ? said(way, mo.knows) : ''}</p>
      {/* the five in words, for whoever does not see the stage */}
      <ol className="k-hide">{WAYS.map((w) => <li key={w.id}>{said(w)}</li>)}</ol>
    </section>
    {/* the phone has no room for this line on the stage: there it stands right after it */}
    <p className="gt-honest gt-after c-small">{HONEST}</p>
    </>
  );
}

/** a window too low for a stage: the five tries below each other, each with its answer. The button in each picture still works */
function Flat({ phone }: { phone: boolean }) {
  const mine = usePickedTry();
  return (
    <section id="tries" className="gt-sec gt-flat" data-slim={phone ? '' : undefined}>
      <h2 className="k-h">{HEAD}</h2>
      <ol className="gt-list">{WAYS.map((w, k) => <FlatTry key={w.id} way={w} k={k} phone={phone} mine={mine === w.id} />)}</ol>
      <p className="gt-honest c-small">{HONEST}</p>
    </section>
  );
}
function FlatTry({ way, k, phone, mine }: { way: Way; k: number; phone: boolean; mine: boolean }) {
  const [m, setM] = useState(way.moments.length - 1), [ring, setRing] = useState(0), answered = m > 0;
  return (
    <li data-way={way.id} data-answered={answered ? '' : undefined}>
      <h3><b>{way.name}</b>{mine && <span>{MINE}</span>}</h3>
      <Card way={way} m={m} phone={phone} to={(n) => { setM(Math.max(0, Math.min(way.moments.length - 1, n))); if (way.moments[n]?.press) setRing((r) => r + 1); }} ring={ring} onRing={() => setRing((r) => r + 1)} />
      <Bar far={answered ? k / (N - 1) : 0} now={k} />
      <div className="gt-says" aria-live="polite"><Says way={way} knows={way.moments[m]!.knows} /></div>
    </li>
  );
}
