import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Lockup } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { usePhone } from '../../phone/when';
import { calmMotion, useLoop, useSticky } from '../../ui/kit';
import { Circuit, spot, type View } from './Circuit';
import type { Geo } from './geo';
import { TALL } from './geo.tall';
import { WIDE } from './geo.wide';
import { useCircuit } from './use';

/* THE OPENING. One drawing, one camera, one movement. It begins close at the button, cut open. Press it: it
   sinks, nothing comes, and after a second the camera pulls back along the wire by itself until both switches
   and the button stand in one window. The current comes in and stops in front of the first lever that is up.
   Scrolling does the same without a press. The stage is one window of scrolling long, then the program follows.
   On a phone the wire runs down the tall plate. With less motion there is no camera: the whole drawing, at once.
   Words that are not on stage yet are only clear as glass, never hidden: a screen reader gets all of them, in order. */

const W0 = worldOf('grey-button')!;
const QUESTION = 'Why is this button grey?';
const WHY = 'The repair is done and 1,840 euros wait. The program knows why, so the button itself should say it. No new app needed.';
const NOTHING = 'Nothing happens. It doesn’t say why.';
const KNEW = 'Two steps are open. The program knew it all along.';
/** the two labels, in the order of the switches: first the technician's, then the one in purchasing */
const OPEN = [['Work report 5002 is not completed.', 'The technician.'], ['Purchase request 3107 is still open.', 'Purchasing.']] as const;
const ALT = 'An engraving. A push button, cut open: cap, spring and two contacts. Its wire runs back through two knife switches. Both levers stand up, so the current stops in front of the first one.';

type Box = [x0: number, y0: number, x1: number, y1: number];
type Thing = 'sw1' | 'van' | 'sw2' | 'desk';
interface Lay {
  geo: Geo;
  /** where the camera begins: the button, cut open */
  near: Box;
  /** where it ends: both switches and the button */
  far: Box;
  /** where the things stand on the plate. Each is drawn when the camera comes to it */
  things: Record<Thing, Box>;
  /** on the phone the labels stand on free paper beside the handles: left, lower edge and width in units of the plate */
  say?: readonly (readonly [number, number, number])[];
}
/** the same plate, but the current starts further back: it waits outside the window until the camera has arrived, and then runs in */
const fromAfar = (g: Geo, dx: number, dy: number): Geo => ({ ...g, gold: [[g.gold[0]![0]! + dx, g.gold[0]![1]! + dy, ...g.gold[0]!], ...g.gold.slice(1)] });
const DESK: Lay = { geo: fromAfar(WIDE, -320, 0), near: [1104, 52, 1426, 272], far: [0, -44, 1440, 312], things: { van: [106, 201, 366, 292], sw1: [399, 53, 621, 292], desk: [676, 211, 822, 291], sw2: [849, 53, 1070, 292] } };
const HAND: Lay = { geo: fromAfar(TALL, 0, -460), near: [36, 496, 324, 716], far: [0, 0, 390, 780], things: { van: [10, 176, 113, 236], sw1: [149, 18, 352, 236], desk: [248, 362, 347, 424], sw2: [36, 260, 239, 478] }, say: [[22, 166, 178], [204, 352, 178]] };

/* ── time ─────────────────────────────────────────────────────────────── */
/** after the press nothing happens for this long (s). Then the camera goes, and takes this long */
const WAIT = 1, TAKES = 1.6;
/** the camera on its own: gently off the mark, fast through the middle, a long glide into the stop */
const glide = (u: number) => 1 - (1 - u ** 1.5) ** 2.2;
/** with the press the camera leans in a little, as somebody does who looks why nothing happens. Far away it only nods */
const LEAN = 0.03, NOD = 0.012;
/** the current runs in when the camera has come this far */
const CURRENT_AT = 0.78;
/** the wide plate is never shown smaller than this: below it the words on the button would not fit on its cap */
const SMALLEST = 0.62;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** how far the camera has come for a place in the stage (0..1 of its one window of scrolling): nearly even, a little softer at both ends */
const byScroll = (T: number) => { const u = clamp((T - 0.01) / 0.93); return u + (u * u * (3 - 2 * u) - u) * 0.5; };

/* ── the camera ───────────────────────────────────────────────────────── */
/** a point of the plate lies at  plate * z + (x, y)  on the glass */
interface Cam { z: number; x: number; y: number }
/** the camera that shows a box of the plate in a room of the window (px). `up` = how much of the room that is left over lies above the box */
function fit(b: Box, room: Box, up = 0.5): Cam {
  const z = Math.min((room[2] - room[0]) / (b[2] - b[0]), (room[3] - room[1]) / (b[3] - b[1]));
  return { z, x: (room[0] + room[2]) / 2 - ((b[0] + b[2]) / 2) * z, y: room[1] + (room[3] - room[1] - (b[3] - b[1]) * z) * up - b[1] * z };
}
/** from one camera to the other as ONE zoom, around the point of the glass that shows the same place in both. So every
    thing in the picture moves on a straight line and gets smaller evenly, as with a real camera that is pulled back on a rail */
function pull(a: Cam, b: Cam, e: number): Cam {
  if (Math.abs(a.z - b.z) < 1e-4) return { z: a.z, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
  const px = (b.x - a.x) / (a.z - b.z), py = (b.y - a.y) / (a.z - b.z), z = a.z * (b.z / a.z) ** e;
  return { z, x: a.x + px * (a.z - z), y: a.y + py * (a.z - z) };
}

/** no stage: less motion, or a window too low for it */
function useFlat(phone: boolean) {
  const ask = useCallback(() => calmMotion() || (!phone && innerHeight < 500), [phone]), [flat, set] = useState(ask);
  useEffect(() => { const f = () => set(ask()); f(); window.addEventListener('resize', f); window.addEventListener('pr:motion', f); return () => { window.removeEventListener('resize', f); window.removeEventListener('pr:motion', f); }; }, [ask]);
  return flat;
}

export function Opening() { const phone = usePhone(), flat = useFlat(phone); return flat ? <Flat key={String(phone)} phone={phone} /> : <Stage key={String(phone)} phone={phone} />; }

/* this is the silent button of real software: its name must not say more than its face does */
const Key = ({ onPress, size, tight }: { onPress: () => void; /** of its words, in units of the plate */ size?: number; /** far away the words need the whole cap */ tight?: boolean }) => <button type="button" className="gw-key g-key" style={{ fontSize: size, padding: tight ? 0 : undefined }} onClick={onPress}>Release for billing</button>;
/** who, the question, and what it costs. After the press the last sentence gives its place to what the button says: nothing */
function Words({ pressed }: { pressed: boolean }) {
  return (
    <>
      <Lockup w={W0} line={W0.field} />
      <p className="g-own">{W0.field}</p>
      <h1 tabIndex={-1} className="k-h">{QUESTION}</h1>
      <p className="g-why"><span data-on={pressed ? undefined : ''}>{WHY}</span><span data-on={pressed ? '' : undefined} role="status">{pressed ? NOTHING : ''}</span></p>
    </>
  );
}

function Stage({ phone }: { phone: boolean }) {
  const lay = phone ? HAND : DESK, g = lay.geo, c = useCircuit(), cap = g.cap as [number, number, number, number];
  const stage = useRef<HTMLDivElement>(null), first = useRef<HTMLDivElement>(null), second = useRef<HTMLHeadingElement>(null);
  const [size, setSize] = useState({ W: 0, H: 0, top0: 0, top2: 0, low: 0 }), [T, setT] = useState(0), [pressed, setPressed] = useState(false);
  /* the button is drawn first, when the page opens, then the switch beside it. If the drawing has just flown in from the board it is there already */
  const [born, setBorn] = useState(() => (document.querySelector('.b-flight') ? 2 : 0)), [idle, setIdle] = useState(false);
  useLoop(born < 2, (_, dt) => setBorn((v) => Math.min(2, v + dt / 1.1)));
  useEffect(() => { const t = window.setTimeout(() => setIdle(true), 5000); return () => window.clearTimeout(t); }, []);

  useLayoutEffect(() => {
    const el = stage.current!, measure = () => {
      const b = el.getBoundingClientRect(), bar = document.querySelector('.b-bar-in')?.getBoundingClientRect();
      /* below 1080 px the bar of the site lies at the lower edge: the drawing ends above it */
      const low = bar && bar.height && bar.top > innerHeight / 2 ? innerHeight - bar.top + 8 : 0;
      setSize({ W: b.width, H: b.height, top0: first.current!.offsetTop + first.current!.offsetHeight, top2: second.current!.offsetTop + second.current!.offsetHeight, low });
    };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(first.current!); ro.observe(second.current!); void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);
  const sec = useSticky<HTMLElement>((t) => setT(t));

  /* ── who moves the camera: the hand that scrolls, or the press ── */
  /** what the press adds: how far the camera has gone on its own, and how much it leans in */
  const [own, setOwn] = useState({ e: 0, lean: 0 }), [going, setGoing] = useState(false), [arrived, setArrived] = useState(0);
  const run = useRef({ t: 0, from: 0, takes: TAKES, journey: false, begun: false });
  const scrolled = byScroll(T), e = Math.max(scrolled, own.e), now = useRef({ scrolled, e }); now.current = { scrolled, e };
  useLoop(going, (_, dt) => {
    const r = run.current; r.t += dt; const into = 1 - (1 - clamp(r.t / 0.26)) ** 3;
    if (!r.journey) { setOwn((o) => ({ ...o, lean: NOD * into * (1 - smooth(0.26, 0.8, r.t)) })); if (r.t >= 0.8) setGoing(false); return; }
    if (r.t < WAIT) { setOwn({ e: 0, lean: LEAN * into }); return; }
    /* it starts from where the visitor has scrolled to in the meantime, and a short way takes less time */
    if (!r.begun) { r.begun = true; r.from = now.current.scrolled; r.takes = TAKES * (0.4 + 0.6 * (1 - r.from)); }
    const u = clamp((r.t - WAIT) / r.takes);
    setOwn({ e: r.from + (1 - r.from) * glide(u), lean: LEAN * (1 - smooth(0, 0.42, u)) });
    if (u < 1) return;
    /* arrived. The page now stands where scrolling would have brought it, so the program is one move of the hand away.
       Nothing can be seen of this: the stage stays where it is, and the camera is at its end either way */
    setGoing(false); const el = sec.current; if (!el) return;
    const end = el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight; if (scrollY < end - 1) window.scrollTo({ top: end, behavior: 'instant' });
  });
  /* from here on the scroll position carries the camera again, so that scrolling back up brings it close once more */
  useEffect(() => { if (!going && own.e > 0 && scrolled >= own.e - 0.002) setOwn((o) => ({ ...o, e: 0 })); }, [going, own.e, scrolled]);
  const press = () => {
    c.push(); setPressed(true);
    if (going && run.current.journey) return;
    run.current = { t: 0, from: 0, takes: TAKES, journey: now.current.e < 0.97, begun: false }; setGoing(true);
  };

  /* ── where everything stands in this frame ── */
  const { W, H, top0, top2, low } = size, ready = W > 0, side = phone ? 0 : Math.min(64, W * 0.05), foot = H - low - (phone ? 26 : 34), room = foot - top2 - 10;
  /* a small phone can't show the whole tall plate and keep the labels readable: there the picture ends below the cap of the button.
     A narrow window on a desk can't show the whole wide one: there it begins just before the first switch, where the current comes in */
  const wide: Box = phone ? [0, 0, g.w, Math.max(572, Math.min(g.h, room / 0.82))] : [Math.max(0, Math.min(390, g.w - W / SMALLEST)), lay.far[1], lay.far[2], lay.far[3]];
  let cam: Cam | null = null;
  if (ready) {
    const base = pull(fit(lay.near, [side, top0 + (phone ? 52 : 34), W - side, H - low - (phone ? 30 : 52)], phone ? 0.3 : 0.5), fit(wide, [0, top2 + 10, W, foot], phone ? 0.5 : 0.62), e);
    const cx = cap[0] + cap[2] / 2, cy = cap[1] + cap[3] / 2, k = base.z * own.lean;
    cam = { z: base.z + k, x: base.x - cx * k, y: base.y - cy * k };
  }
  const still = !going && (e === 0 || e === 1), px = (v: number) => (still ? Math.round(v) : +v.toFixed(2));
  /** a point of the plate on the glass */
  const at = (x: number, y: number): [number, number] => [x * cam!.z + cam!.x, y * cam!.z + cam!.y];
  const gone = phone ? smooth(0.02, 0.12, e) : smooth(0.04, 0.2, e), shown = [smooth(0.66, 0.84, e), smooth(0.4, 0.58, e)], knew = phone ? smooth(0.86, 0.99, e) : smooth(0.72, 0.96, e);
  const tip = cam ? at(cap[0] + cap[2] * 0.74, cap[1]) : [0, 0];
  /* on the phone the switch in purchasing stands right above the button, behind the first words: the paper under the words stays empty until they have gone, then the drawing rises into it */
  const head = phone ? (tip[1]! - 2) * (1 - smooth(0.1, 0.3, e)) : 0;
  /* every thing is drawn while it comes into the window, and stays */
  const seen = useRef<Record<Thing, number>>({ sw1: 0, van: 0, sw2: 0, desk: 0 });
  if (cam) for (const k of Object.keys(seen.current) as Thing[]) {
    const b = lay.things[k], [x0, y0] = at(b[0], b[1]), [x1, y1] = at(b[2], b[3]), m = W * 0.06;
    const inside = (Math.max(0, Math.min(x1, W + m) - Math.max(x0, -m)) * Math.max(0, Math.min(y1, H - low + m) - Math.max(y0, phone ? head : -m))) / ((x1 - x0) * (y1 - y0));
    seen.current[k] = Math.max(seen.current[k], clamp(inside * 1.4));
  }
  const s = seen.current, after = phone ? 1 : clamp(born - 1), sw2 = Math.min(s.sw2, after), desk = Math.min(s.desk, after), own1 = Math.min(1, born);
  /* what lies on the papers (the tick on the purchase request) is drawn with the thing it lies on: the circuit sees to that */
  const grow = { cable: 1, house: own1, spring: own1, plunger: own1, desk, sw2, jaw2: sw2, lever2: sw2, van: s.van, sw1: s.sw1, jaw1: s.sw1, lever1: s.sw1 };

  const label = (i: number): CSSProperties => {
    /* a label rises a little into its place while it appears */
    const rise = (1 - shown[i]!) * 8;
    if (lay.say) { const [x, y] = at(lay.say[i]![0], lay.say[i]![1]); return { left: 0, top: 0, width: Math.max(150, lay.say[i]![2] * cam!.z), transform: `translate3d(${px(x)}px, ${px(y + rise)}px, 0) translateY(-100%)` }; }
    const [x, y] = at(g.sw[i]!.tip[0]!, g.sw[i]!.tip[1]!), between = (g.sw[1]!.tip[0]! - g.sw[0]!.tip[0]!) * cam!.z;
    return { left: 0, top: 0, maxWidth: Math.max(160, between - 22), transform: `translate3d(${px(x - 34)}px, ${px(y - 12 + rise)}px, 0) translateY(-100%)` };
  };

  return (
    <header ref={sec} id="top" data-part="The dead button" className="g-open" data-phone={phone ? '' : undefined}>
      <div ref={stage} className="g-stage">
        <div ref={first} className="g-words" style={{ opacity: 1 - gone, transform: `translateY(${(-24 * gone).toFixed(1)}px)` }}><Words pressed={pressed} /></div>
        {/* after the words, although it lies behind them: whoever listens hears the question before the button */}
        {cam && <Circuit geo={g} view={{ x: 0, y: 0, z: cam.z, ox: cam.x / W, oy: cam.y / H } satisfies View} grow={grow} head={head} closed={c.closed} press={c.press} drawn={e > CURRENT_AT ? 1 : 0} ping={c.ping + arrived} onReach={() => setArrived((n) => n + 1)} line={Math.max(3, Math.min(4.5, 2.4 * cam.z))} portal="grey-button" alt={ALT} cap={<Key onPress={press} size={/* never below 16 px on the glass, however far away the camera is */ Math.max(phone ? 16 : 17, 16 / cam.z)} tight={cam.z < 0.7} />} />}
        {cam && <p className="g-press" aria-hidden="true" data-off={pressed || e > 0.02 ? '' : undefined} style={{ left: 0, top: 0, transform: `translate3d(${px(tip[0]!)}px, ${px(tip[1]! - 6)}px, 0) translate(-50%, -100%)` }}>Press it.<i /></p>}
        <h2 ref={second} className="k-h g-knew" style={{ opacity: knew, transform: `translateY(${((1 - knew) * 12).toFixed(1)}px)` }}>{KNEW}</h2>
        {cam && OPEN.map(([what, who], i) => <p key={i} className="g-say" data-free={lay.say ? '' : undefined} style={{ ...label(i), opacity: shown[i] }}><b>{what}</b><span>{who}</span>{!lay.say && <i />}</p>)}
        {/* on a phone the drawing itself runs on below the edge, and says so */}
        {!phone && <p className="g-follow" aria-hidden="true" data-on={(e > 0.985 && !going) || (idle && !pressed && e < 0.02) ? '' : undefined} style={e < 0.5 ? /* close at the button the middle belongs to the drawing: the free paper is at the right, over the wire */ { left: 'auto', right: side, bottom: low + 22, translate: 'none' } : { bottom: low + 14 }}>Scroll on</p>}
      </div>
    </header>
  );
}

/** the same without a camera: the whole drawing and both sentences, nothing to wait for */
function Flat({ phone }: { phone: boolean }) {
  const g = phone ? TALL : WIDE, say = HAND.say!, c = useCircuit(), [pressed, setPressed] = useState(false);
  return (
    <header id="top" data-part="The dead button" className="g-open g-open-flat" data-phone={phone ? '' : undefined}>
      <div className="g-words"><Words pressed={pressed} /></div>
      <div className="g-flat-pic">
        <Circuit geo={g} closed={c.closed} press={c.press} drawn={1} ping={c.ping} alt={ALT} cap={<Key onPress={() => { c.push(); setPressed(true); }} />}>
          {OPEN.map(([what, who], i) => { const sw = g.sw[i]!; return <p key={i} className="g-say" data-free={phone ? '' : undefined} style={phone ? { ...spot(g, say[i]![0], say[i]![1], say[i]![2]), translate: '0 -100%' } : { left: `calc(${(sw.tip[0]! / g.w) * 100}% - 34px)`, bottom: `calc(${(1 - sw.tip[1]! / g.h) * 100}% + 12px)` }}><b>{what}</b><span>{who}</span>{!phone && <i />}</p>; })}
          {/* on the phone the switch stands right above the cap: the two words stand on the free paper over its right end, without a line */}
          {!pressed && (phone
            ? <p className="g-press" aria-hidden="true" style={{ left: `${((g.cap[0]! + g.cap[2]!) / g.w) * 100}%`, top: `${(g.cap[1]! / g.h) * 100}%`, translate: '-100% calc(-100% - 5px)' }}>Press it.</p>
            : <p className="g-press" aria-hidden="true" style={{ left: `${((g.cap[0]! + g.cap[2]! * 0.74) / g.w) * 100}%`, bottom: `calc(${(1 - g.cap[1]! / g.h) * 100}% + 6px)`, translate: '-50% 0' }}>Press it.<i /></p>)}
        </Circuit>
      </div>
      <h2 className="k-h g-knew">{KNEW}</h2>
    </header>
  );
}
