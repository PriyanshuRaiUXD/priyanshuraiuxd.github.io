import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Lockup } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { usePhone } from '../../phone/when';
import { calmMotion, useSticky } from '../../ui/kit';
import { Desks, type Cam } from './Desks';
import { DESKS_TALL, DESKS_WIDE, type DesksGeo } from './geo.desks';
import { Screen, STUCK, TABS, type Tab } from './Screen';
import './stuck.css';

/* THE OPENING: THE READER IS THE ONE WHO IS STUCK. One stage, four windows, and the screen never leaves its place.

   1  You sit there.   "The door is fixed. Send the bill."  The program, order 40017, and a grey button. Two words point at it.
   2  You press.       It gives a hair, nothing comes. One second later the headline asks: "Why is this button grey?"
                       Everything in the program opens. A quiet line counts the places that were opened.
   3  You think.       "What would you do now?"  Four things to tap, one dry sentence each.
   4  The answer.      The picture pulls back from the screen BY ITSELF, in a good two seconds: the office, the
                       technician's van, purchasing, in one drawing. The golden line runs from the button to the two papers
                       the bill waited for. Nobody can stop halfway and stand in front of half a drawing.

   Whoever only scrolls sees the same story: the page presses the button, opens two tabs and says the four
   sentences by itself. A hand that does something wins over the scrolling, and the page is moved to where
   scrolling would have brought it, so that no move of the wheel is ever empty.
   With less motion it is the same stage, cut instead of moved: nothing fades, nothing flies, the drawing is there at once.
   Only a window too low for a stage gets the windows below each other.
   Words that are not said yet are only clear as glass, never hidden: a screen reader gets all of them, in order. */

const W0 = worldOf('grey-button')!;
const SEND = 'The door is fixed. Send the bill.', OWES = 'You work in the office. The customer owes 1,840 euros.';
const WHY = 'Why is this button grey?', LOOK = 'Look around. Everything here opens.';
const NOW = 'What would you do now?';
const DO: readonly (readonly [string, string])[] = [['Press it again', 'Still grey.'], ['Call IT', 'They ask for the error message. There is none.'], ['Ask a colleague', 'Which one? The screen doesn\u2019t tell.'], ['Leave it for tomorrow', 'Then 1,840 euros wait until tomorrow.']];
const LAY = 'The reason lay on two other desks.', KNEW = 'The program knew both and said neither.';
/** the three places, in the order of the golden line */
const PLACES: readonly (readonly [string, string])[] = [['The office', 'Your screen. The button is grey.'], ['The technician\u2019s van', 'Work report 5002, not signed off.'], ['Purchasing', 'Request 3107, still open on the pile.']];
const ALT = 'An engraving of three places. An office desk with a screen and an empty chair. A technician\u2019s van, with a box and a clipboard behind it: work report 5002, the field for the signature is empty. A table in purchasing with letter trays and a purchase request, number 3107, stamped OPEN. A golden line runs from the button on the screen to both papers.';
/** on a desk the words of a place stand in one line: the longest is about this wide (px) */
const LONGEST = 296;
const counted = (n: number) => `${n} ${n === 1 ? 'place' : 'places'} opened. The button is still grey.`;

/* ── the stage in numbers: how far the page has been scrolled, in hundredths of a window ── */
/** the stage is this long */
const LEN = 262;
const AT = {
  /** the page presses the button for a reader who has not */
  press: 20,
  /** the headline becomes the question */
  ask: 32,
  /** the page opens the two tabs a clerk would look at first, one after the other */
  tabs: [54, 74],
  /** "What would you do now?" */
  think: 98,
  /** the four sentences */
  say: [110, 124, 138, 152],
  /** the picture pulls back from the screen. From here on it runs by itself */
  far: 172,
} as const;
/** after a press nothing happens for this long (ms). Then the question comes */
const BEAT = 900;
/** the way back from the screen takes this long (ms), and the way to it again when the reader scrolls back up */
const PULL = 2200, BACK = 650;
/** between the words about the two desks and the drawing (px), and the room of the sentence below the drawing */
const GAP = 30, KNEW_H = 46;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const line = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
const smooth = (a: number, b: number, v: number) => { const t = line(a, b, v); return t * t * (3 - 2 * t); };

/* ── the camera ───────────────────────────────────────────────────────── */
type Box = [x0: number, y0: number, x1: number, y1: number];
/** the camera that shows a box of the plate in a room of the window (px). `up` = how much of the room that is left over lies above the box */
function fit(b: Box, room: Box, up = 0.5): Cam {
  const z = Math.min((room[2] - room[0]) / (b[2] - b[0]), (room[3] - room[1]) / (b[3] - b[1]));
  return { z, x: (room[0] + room[2]) / 2 - ((b[0] + b[2]) / 2) * z, y: room[1] + (room[3] - room[1] - (b[3] - b[1]) * z) * up - b[1] * z };
}
/** from one camera to the other as ONE zoom, around the point of the glass that shows the same place in both: every thing
    in the picture moves on a straight line and gets smaller evenly, as with a real camera that is pulled back on a rail */
function pull(a: Cam, b: Cam, e: number): Cam {
  if (Math.abs(a.z - b.z) < 1e-4) return { z: a.z, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
  const px = (b.x - a.x) / (a.z - b.z), py = (b.y - a.y) / (a.z - b.z), z = a.z * (b.z / a.z) ** e;
  return { z, x: a.x + px * (a.z - z), y: a.y + py * (a.z - z) };
}
/** what the far camera shows of the plate: the paper above the things is for the words, the camera needs only a part of it */
const farBox = (g: DesksGeo, phone: boolean): Box => [0, phone ? -10 : 58, g.w, g.h];

/** how the opening is shown: `flat` = a window too low for a stage, `calm` = less motion (the stage cuts instead of moving) */
function useHow(phone: boolean) {
  const ask = useCallback(() => `${!phone && innerHeight < 540 ? 'flat' : ''} ${calmMotion() ? 'calm' : ''}`, [phone]), [how, set] = useState(ask);
  useEffect(() => { const f = () => set(ask()); f(); window.addEventListener('resize', f); window.addEventListener('pr:motion', f); return () => { window.removeEventListener('resize', f); window.removeEventListener('pr:motion', f); }; }, [ask]);
  return { flat: how.includes('flat'), calm: how.includes('calm') };
}

export function Stuck() {
  const phone = usePhone(), { flat, calm } = useHow(phone);
  return (
    <>
      {flat ? <Flat key="flat" /> : <Stage key={`${phone} ${calm}`} phone={phone} calm={calm} />}
      <section className="s-size" data-part="How often">
        <p><b>90 public cases</b> of a blocked button: in <b>44</b>, somebody else had to act.</p>
        <p className="c-small">Buttons, fields and menu entries from forums and help pages of 12 programs, December 2026. 43 come from one forum, so the direction counts, not the exact number.</p>
      </section>
    </>
  );
}

/** who and what kind of project: on a desk the logo with two lines, on the phone one line (logo and name stand in the row above) */
const Who = () => <><Lockup w={W0} line={W0.field} /><p className="s-own">{W0.field}</p></>;
/** the four things to tap. `on` = the sentences that are said, `now` = the one that was said last */
function Options({ on, now, onPick, inert, onFocus }: { on: readonly boolean[]; now: number | null; onPick: (i: number) => void; inert?: boolean; onFocus?: () => void }) {
  return (
    <>
      <ul className="s-opts" inert={inert} onFocus={onFocus}>
        {DO.map(([what, then], i) => <li key={what}><button type="button" aria-pressed={now === i ? 'true' : 'false'} onClick={() => onPick(i)}>{what}</button><p data-on={on[i] ? '' : undefined}>{then}</p></li>)}
      </ul>
      {/* the phone has room for one sentence. It is not read twice: the list above has said it */}
      <p className="s-said" aria-hidden="true">{DO.map(([what, then], i) => <span key={what} data-on={now === i ? '' : undefined}>{then}</span>)}</p>
    </>
  );
}
/** the words of a place stand above it. While the camera is still on its way they never leave the window at the side */
function say(g: DesksGeo, i: number, cam: Cam, phone: boolean, W: number): CSSProperties {
  /* on the phone they begin at the left edge of the page, as all its words do */
  const edge = phone ? 24 : 16, width = phone ? W - 2 * edge : W < 1000 ? W * (i === 2 ? 0.27 : 0.205) : LONGEST, x = phone ? edge : Math.max(edge, Math.min(W - width - edge, g.say[i]![0]! * cam.z + cam.x));
  return { width: phone ? width : undefined, transform: `translate3d(${x.toFixed(1)}px, ${(g.say[i]![1]! * cam.z + cam.y).toFixed(1)}px, 0) translateY(-100%)` };
}

function Stage({ phone, calm }: { phone: boolean; calm: boolean }) {
  const geo = phone ? DESKS_TALL : DESKS_WIDE;
  const stage = useRef<HTMLDivElement>(null), shell = useRef<HTMLDivElement>(null), farW = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0), at = useRef(0); at.current = pos;
  const sec = useSticky<HTMLElement>((t) => setPos(t * LEN));
  const [size, setSize] = useState({ W: 0, H: 0, low: 0, box: [0, 0, 0, 0], top2: 0, key: [0, 0] });

  /* ── the way back from the screen runs by itself: e0 goes from 0 to 1 in time, not with the wheel ── */
  const far = pos >= AT.far, [e0, setE0] = useState(0), eNow = useRef(0);
  useEffect(() => {
    const to = far ? 1 : 0; if (eNow.current === to) return;
    if (calm) { eNow.current = to; setE0(to); return; }
    let id = 0, last = 0;
    const step = (t: number) => {
      /* real time, also on a slow device. Only a long gap (the tab was in the background) counts as one frame */
      const d = last ? (t - last > 400 ? 16 : t - last) / (far ? PULL : BACK) : 0; last = t;
      const v = clamp(eNow.current + (far ? d : -d)); eNow.current = v; setE0(v); if (v !== to) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [far, calm]);

  const measure = useRef(() => {});
  useLayoutEffect(() => {
    const el = stage.current!;
    measure.current = () => {
      const b = el.getBoundingClientRect(), bar = document.querySelector('.b-bar-in')?.getBoundingClientRect(), s = shell.current!, k = s.querySelector('.sk-key')?.getBoundingClientRect(), r = s.getBoundingClientRect();
      /* below 1080 px the bar of the site lies at the lower edge: the screen ends above it */
      const low = bar && bar.height && bar.top > innerHeight / 2 ? innerHeight - bar.top + 6 : 0;
      /* the screen and its button can only be measured while the screen stands in its place */
      const still = eNow.current === 0;
      setSize((o) => { const n = { W: b.width, H: b.height, low, box: still ? [s.offsetLeft, s.offsetTop, s.offsetWidth, s.offsetHeight] : o.box, top2: farW.current!.offsetTop + farW.current!.offsetHeight, key: still && k ? [k.left + k.width / 2 - r.left + s.offsetLeft, k.top - r.top + s.offsetTop] : o.key }; return JSON.stringify(n) === JSON.stringify(o) ? o : n; });
    };
    const f = () => measure.current(); f(); const ro = new ResizeObserver(f); ro.observe(el); ro.observe(shell.current!); ro.observe(farW.current!); void document.fonts?.ready.then(f);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (e0 === 0) measure.current(); }, [e0]);

  /* ── what a hand has done. It wins over what scrolling would show ── */
  const [beat, setBeat] = useState(false), [hand, setHand] = useState<{ tab: Tab; places: string[] } | null>(null), [ghost, setGhost] = useState(0), [picked, setPicked] = useState<number | null>(null), [tapped, setTapped] = useState<number[]>([]);
  const pressed = useRef(false), wait = useRef(0); useEffect(() => () => window.clearTimeout(wait.current), []);
  /** the page moves on to where scrolling would have brought it. Nothing of this can be seen: the stage stays where it is */
  const jump = useCallback((to: number) => { const el = sec.current; if (!el) return; const y = el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - innerHeight) * to) / LEN; if (y > scrollY + 1) window.scrollTo({ top: y, behavior: 'instant' }); }, [sec]);
  const press = () => {
    pressed.current = true; if (at.current >= AT.ask || beat) return;
    setBeat(true); wait.current = window.setTimeout(() => { setBeat(false); jump(AT.ask + 0.6); }, BEAT);
  };
  /* the reader has not pressed and scrolls on: the page presses */
  const before = useRef(0);
  useEffect(() => { const was = before.current; before.current = pos; if (was < AT.press && pos >= AT.press && pos < AT.think && !pressed.current) setGhost((n) => n + 1); }, [pos]);

  const asked = pos >= AT.ask, think = pos >= AT.think, opened = AT.tabs.filter((a) => pos >= a).length, said = AT.say.filter((a) => pos >= a).length;
  const tab = hand ? hand.tab : TABS[opened]![0], places = hand ? hand.places.length : opened;
  const place = (key: string, next?: Tab) => {
    /* the tabs the page has opened by itself count as opened */
    const had = hand?.places ?? TABS.slice(1, opened + 1).map(([t]) => `${STUCK} tab ${t}`), list = had.includes(key) ? had : [...had, key]; setHand({ tab: next ?? tab, places: list });
    if (at.current >= AT.ask && at.current < AT.think) jump(AT.tabs[Math.min(AT.tabs.length, list.length) - 1]! + 0.6);
  };
  /* scrolling says the next sentence: then it is the one that shows, not the one that was tapped before */
  const saidBefore = useRef(said); if (saidBefore.current !== said) { saidBefore.current = said; if (picked !== null) setPicked(null); }
  const pick = (i: number) => { setPicked(i); setTapped((t) => (t.includes(i) ? t : [...t, i])); if (i === 0) setGhost((n) => n + 1); if (at.current < AT.think) jump(AT.think + 0.6); };
  const on = DO.map((_, i) => i < said || tapped.includes(i)), now = picked ?? (said > 0 ? said - 1 : null);
  /* the screen gets the same three functions for as long as it lives, so that it can stand still while the page scrolls */
  const act = useRef({ press, place }); act.current = { press, place };
  const onPress = useCallback(() => act.current.press(), []), onTab = useCallback((t: Tab) => act.current.place(`${STUCK} tab ${t}`, t), []), onPlace = useCallback((k: string) => act.current.place(k, k.includes(' tab ') ? (k.split(' tab ')[1] as Tab) : undefined), []);

  /* ── the way back from the screen ── */
  const e = e0 * e0 * (3 - 2 * e0), { W, H, low, box, top2, key } = size, ready = W > 0 && box[2]! > 0, gl = geo.glass;
  let cam: Cam = { z: 1, x: 0, y: 0 }, lens: CSSProperties = {}, lift = 0;
  if (ready) {
    /* close: the glass of the drawn monitor lies exactly where the real screen stands. Far: the three places in one window */
    const z0 = box[2]! / gl[2]!, near: Cam = { z: z0, x: box[0]! - gl[0]! * z0, y: box[1]! - gl[1]! * z0 }, b = farBox(geo, phone), foot = H - low - (phone ? 12 : 30);
    /* on a desk the words and the drawing are one block in the middle of the window: what is left over lies above and below it */
    const z1 = Math.min(W / (b[2] - b[0]), (foot - top2 - GAP - (phone ? 0 : KNEW_H)) / (b[3] - b[1])); lift = phone ? 0 : Math.max(0, (foot - top2 - GAP - (b[3] - b[1]) * z1 - KNEW_H) * 0.46);
    const farCam = phone ? fit(b, [0, top2 + 4, W, foot], 0.5) : fit(b, [0, top2 + lift + GAP, W, foot - KNEW_H], 0);
    cam = pull(near, farCam, e);
    /* the real screen follows the drawn glass, and leaves it to the drawing on the way */
    if (e0 > 0) {
      const tall = box[3]! - gl[3]! * z0;
      /* the phone's screen is much taller than the glass of a monitor. Before anything else it becomes as low as the glass,
         as a window that is made smaller: its button stays at its lower edge and is never lost */
      const low2 = phone && tall > 0 ? box[3]! - tall * smooth(0, 0.14, e0) : undefined;
      /* on a desk a screen that is a little taller loses its lower edge, so that it fits into the frame that is drawn around it */
      const over = phone ? 0 : Math.max(0, tall) * smooth(0, 0.14, e0);
      lens = { transform: `translate3d(${(gl[0]! * cam.z + cam.x - box[0]!).toFixed(2)}px, ${(gl[1]! * cam.z + cam.y - box[1]!).toFixed(2)}px, 0) scale(${(cam.z / z0).toFixed(5)})`, opacity: 1 - smooth(phone ? 0.16 : 0.1, 0.34, e0), clipPath: over > 0.5 ? `inset(0 0 ${over.toFixed(1)}px 0)` : undefined, height: low2, alignSelf: low2 === undefined ? undefined : 'start' };
    }
  }
  const grow = { office: smooth(0.02, 0.4, e0), glass: smooth(0.2, 0.46, e0), car: smooth(0.34, 0.64, e0), van: smooth(0.4, 0.7, e0), table: smooth(0.56, 0.82, e0), desk: smooth(0.62, 0.88, e0) };
  const gold = e0 < 0.74 ? line(0.42, 0.7, e0) : 1 + line(0.76, 0.92, e0), rings: [number, number] = [smooth(0.7, 0.78, e0), smooth(0.92, 0.99, e0)];
  const shown = [smooth(0.62, 0.76, e0), smooth(0.76, 0.86, e0), smooth(0.93, 1, e0)], away = e0 > 0.02;
  /* the question comes back when the picture starts to move, and stays: the headline below it is its answer */
  const again = smooth(0.03, 0.14, e0), answer = smooth(0.44, 0.58, e0);

  return (
    <header ref={sec} id="top" data-part="The grey button" className="s-open" data-phone={phone ? '' : undefined} data-calm={calm ? '' : undefined} style={{ '--len': LEN } as CSSProperties}>
      <div ref={stage} className="s-stage" style={{ '--s-low': `${low}px` } as CSSProperties}>
        <div className="s-words" data-off={think || away ? '' : undefined}>
          <Who />
          {/* the task, and then the question, in the same place. Each with its own line below it */}
          <div className="s-swap">
            <div data-on={asked ? undefined : ''}><h1 tabIndex={-1} className="k-h">{SEND}</h1><p className="s-sub">{OWES}</p></div>
            <div data-on={asked ? '' : undefined}>
              <h2 className="k-h">{WHY}</h2>
              <p className="s-sub s-swap"><span data-on={places === 0 ? '' : undefined}>{LOOK}</span><span data-on={places > 0 ? '' : undefined} aria-hidden={places === 0}>{counted(Math.max(1, places))}</span></p>
            </div>
          </div>
          <p className="k-hide" role="status">{asked ? (places > 0 ? counted(places) : `${WHY} ${LOOK}`) : ''}</p>
        </div>
        <div ref={shell} className="s-screen" data-low={lens.height === undefined ? undefined : ''} style={lens}>
          <Screen phone={phone} tab={tab} onTab={onTab} onPlace={onPlace} onPress={onPress} ghost={ghost} inert={away} />
        </div>
        <div className="s-words s-think" data-off={!think || away ? '' : undefined}>
          <h2 className="k-h">{NOW}</h2>
          <Options on={on} now={now} onPick={pick} inert={away} onFocus={() => { if (at.current < AT.think) jump(AT.think + 0.6); }} />
        </div>
        {/* two words that point at the button, until it has been pressed. On a desk they stand above the screen, with a thin line down to it. On the phone they stand right above it, in the room the program leaves there */}
        {ready && key[0]! > 0 && <p className="s-hint" aria-hidden="true" data-off={pos > 4 || beat || pressed.current || hand ? '' : undefined} style={{ left: key[0], top: phone ? key[1]! - 27 : box[1]! - 29 }}>Press it.{!phone && <i style={{ height: Math.max(8, key[1]! - box[1]! - 2) }} />}</p>}
        <div className="s-far" style={{ visibility: e0 > 0 ? 'visible' : 'hidden' }}>
          {ready && <Desks geo={geo} cam={cam} grow={grow} gold={gold} rings={rings} alt={ALT} />}
          <div ref={farW} className="s-far-w" style={{ transform: `translateY(${lift.toFixed(1)}px)` }}>
            {/* it has been asked and read before: here it only shows what the headline answers */}
            <p className="s-again" aria-hidden="true" style={{ opacity: again }}>{WHY}</p>
            <h2 className="k-h" style={{ opacity: answer, transform: `translateY(${((1 - answer) * 10).toFixed(1)}px)` }}>{LAY}</h2>
            {/* the phone has no paper left below the drawing: there the sentence stands with the headline */}
            {phone && <p className="s-sub" style={{ opacity: smooth(0.93, 1, e0) }}><b>{KNEW}</b></p>}
          </div>
          {ready && PLACES.map(([where, what], i) => <p key={where} className="s-say" style={{ ...say(geo, i, cam, phone, W), opacity: shown[i] }}><b>{where}</b><span>{what}</span></p>)}
          {!phone && ready && <p className="s-sub s-knew" style={{ top: geo.h * cam.z + cam.y + 8, opacity: smooth(0.93, 1, e0) }}><b>{KNEW}</b></p>}
        </div>
      </div>
    </header>
  );
}

/** a window too low for a stage (a small window on a desk, a phone held sideways): every window stands below the last one,
    and the drawing is finished. Each sentence of "What would you do now?" is said when its thing is tapped */
function Flat() {
  const geo = DESKS_WIDE, [tab, setTab] = useState<Tab>('items'), [places, setPlaces] = useState<string[]>([]), [tapped, setTapped] = useState<number[]>([]), [ghost, setGhost] = useState(0);
  const pic = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useLayoutEffect(() => { const el = pic.current!, f = () => setW(el.clientWidth); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  const z = w / geo.w, cam: Cam = { z, x: 0, y: 0 };
  return (
    <header id="top" data-part="The grey button" className="s-open s-flat">
      <div className="s-words"><Who /><h1 tabIndex={-1} className="k-h">{SEND}</h1><p className="s-sub">{OWES}</p></div>
      <div className="s-screen"><Screen phone={false} tab={tab} onTab={setTab} onPlace={(k) => setPlaces((p) => (p.includes(k) ? p : [...p, k]))} onPress={() => {}} ghost={ghost} /></div>
      <section>
        <h2 className="k-h">{WHY}</h2>
        <p className="s-sub" role="status">{places.length ? counted(places.length) : LOOK}</p>
      </section>
      <section>
        <h2 className="k-h">{NOW}</h2>
        <Options on={DO.map((_, i) => tapped.includes(i))} now={tapped.length ? tapped[tapped.length - 1]! : null} onPick={(i) => { setTapped((t) => [...t.filter((k) => k !== i), i]); if (i === 0) setGhost((n) => n + 1); }} />
      </section>
      <section>
        <p className="s-again" aria-hidden="true">{WHY}</p>
        <h2 className="k-h">{LAY}</h2>
        <div ref={pic} className="s-desks" style={{ aspectRatio: `${geo.w} / ${geo.h}` }}>
          {w > 0 && <Desks geo={geo} cam={cam} alt={ALT} />}
          {w > 0 && PLACES.map(([where, what], i) => <p key={where} className="s-say" style={say(geo, i, cam, false, w)}><b>{where}</b><span>{what}</span></p>)}
        </div>
        <p className="s-sub"><b>{KNEW}</b></p>
      </section>
    </header>
  );
}
