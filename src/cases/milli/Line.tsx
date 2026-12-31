import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { FIGMA } from '../../data/figma';
import { usePhone } from '../../phone/when';
import { calmMotion, useSticky } from '../../ui/kit';
import { Here } from '../figma/Here';
import { byKey } from './art';

/* THE LINE. The desk of the pharmacy and the phone at home, both real, and one
   golden line through them (app/, Both.tsx). One sentence stands above. Whoever
   only scrolls sees the same five moments: the golden ring lies round the next
   thing, then it is pressed. The hand wins at any time, what it has done the
   page neither repeats nor takes back. */
const bring = () => import('./Both'), Both = lazy(bring);
export const WAY = ['milli-1-set', 'milli-2-weigh', 'milli-3-hold', 'milli-4-given', 'milli-5-ended', 'milli-5-free'] as const;
const SAY: Record<string, string> = {
  'milli-1-set': 'You are the pharmacist. Set the line for Mia.', 'milli-2-weigh': 'At home the phone asks for her weight. It hides the old one, so nobody says yes half asleep.', 'milli-3-hold': 'Her weight fits, so hold the real syringe against the line.',
  'milli-4-given': 'The syringe goes into the drawer.', 'milli-5-ended': 'Mia has grown, so the line is gone and both of you are stopped.', 'milli-5-free': 'You can press everything now, and Nora needs help.',
};
/** in windows of scrolling: when the page presses by itself, and how long the stage is */
const WHEN = [0, 0.24, 0.52, 0.8, 1.08, 1.36], END = { wide: 1.68, phone: 1.86 };

export interface Room5 { W: number; H: number; phone: boolean; flat: boolean; /** size of both devices, and their upper edge */ z: number; top: number; high: number; /** the desk: x, width. The body of the phone: x, width */ desk: [number, number]; body: [number, number]; /** the glass of the phone, from the body */ rim: number }
function fit(W: number, H: number, phone: boolean, flat: boolean, more: number): Room5 {
  if (phone) return { W, H, phone, flat, z: 1, top: 0, high: H - 152 - more, desk: [24, W - 48], body: [24, W - 48], rim: 0 };
  const z = Math.max(1, Math.min(1.7, W / 1440, (H - 134) / 676)), bar = W <= 1080 ? 50 : 0, high = flat ? 640 : Math.min(676 * z, H - 134 - more - bar), t = Math.max(0, Math.min(1, (W - 1180) / 260)), part = (a: number, b: number) => (a + (b - a) * t) * z;
  /* in a low window the phone gets narrower with its height, and the desk has more room. Beside the phone comes down the line of the parents */
  const body = 345.65 * z * (flat ? 1 : Math.max(0.84, Math.min(1, high / z / 676))), m = part(24, 40), gap = part(36, 56), side = part(58, 82);
  return { W, H, phone, flat, z, top: flat ? 64 : Math.max(116, (H - high) / 2 + 40), high, desk: [m, W - m - side - body - gap], body: [W - side - body, body], rim: 10 * z };
}

export function TheLine() { const phone = usePhone(); return <Stage key={String(phone)} phone={phone} />; }
function Stage({ phone }: { phone: boolean }) {
  const stage = useRef<HTMLDivElement>(null), [g, setG] = useState<Room5 | null>(null), [near, setNear] = useState(false), [at, setAt] = useState<string>(WAY[0]), [slid, setSlid] = useState(false), [flat, setFlat] = useState(false);
  const q = useRef({ at: WAY[0] as string, auto: 0, mine: 0, by: 'page' as 'page' | 'hand', t: 0 }).current, end = phone ? END.phone : END.wide, k = end / END.wide;
  useLayoutEffect(() => { const more = FIGMA.milli?.at ? (phone ? 48 : 40) : 0, f = () => { const e = stage.current!, low = !phone && innerHeight < 500; setFlat(low); setG(fit(e.clientWidth, e.clientHeight, phone, low, more)); }; f(); const ro = new ResizeObserver(f); ro.observe(stage.current!); return () => ro.disconnect(); }, [phone]);
  /* both devices are fetched while the visitor is still at the table */
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { io.disconnect(); setNear(true); } }, { rootMargin: '180% 0px' }); io.observe(stage.current!); return () => io.disconnect(); }, []);
  const put = useCallback((name: string, by: 'page' | 'hand') => { q.at = name; q.by = by; setAt(name); }, [q]);
  /** a hand has done something in one of the devices, or has pressed the button of the page */
  const onAt = useCallback((name: string) => { const i = WAY.indexOf(name as never); if (i < 0) return; window.clearTimeout(q.t); q.mine = i; put(name, 'hand'); }, [put, q]);
  const sec = useSticky<HTMLElement>((t) => {
    const T = (t * end) / k; let a = 0; WHEN.forEach((w, i) => { if (T >= w) a = i; }); if (a === q.auto || flat) return; const down = a > q.auto; q.auto = a; if ((q.at === 'milli-5-free' && q.by === 'hand') || byKey(stage.current)) return;
    const now = WAY.indexOf(q.at as never), to = Math.max(a, q.mine); /* whoever jumps to the end sees what has happened before everything can be pressed */ if (down && to === 5 && now < 4) { window.clearTimeout(q.t); put(WAY[4], 'page'); q.t = window.setTimeout(() => put(WAY[5], 'page'), 900); return; } if (down ? to <= now : q.by === 'hand' || to >= now) return; window.clearTimeout(q.t);
    /* the page presses: one sees the thing go down */
    const thing = down && to === now + 1 && !calmMotion() ? stage.current!.querySelector<HTMLElement>('[data-ask], .m-later') : null; if (!thing) { put(WAY[to]!, 'page'); return; }
    thing.animate([{ scale: 1 }, { scale: 0.93 }, { scale: 1 }], { duration: 300, easing: 'ease-in-out' }); q.t = window.setTimeout(() => put(WAY[to]!, 'page'), 170);
  });
  useEffect(() => () => window.clearTimeout(q.t), [q]);
  return (
    <section ref={sec} id="line" data-part="The line" className="m-line" data-flat={flat ? '' : undefined} style={flat ? undefined : { height: `${(1 + end) * 100}svh` }}>
      <div ref={stage} className="m-line-s" style={g && !phone ? ({ '--z': g.z, '--m': `${g.desk[0]}px`, '--top': `${g.top}px`, height: flat ? g.top + g.high + 40 : undefined } as CSSProperties) : undefined}>
        <h2 key={at} className="k-h m-say" data-free={at === 'milli-5-free' ? '' : undefined}>{SAY[at]}</h2>
        {g && <Here slug="milli" at={phone ? `${at}-phone` : at} className="m-devs" style={phone ? undefined : { top: g.top }}><div className="m-devs-in" style={{ height: g.high }}>{near && <Suspense fallback={null}><Both {...{ g, at, onAt, slid, onSlide: setSlid }} byPage={() => q.by === 'page'} later={() => { const key = byKey(stage.current); onAt('milli-5-ended'); if (key) window.setTimeout(() => stage.current?.querySelector<HTMLElement>('.mi-home h2')?.focus({ preventScroll: true }), 120); }} /></Suspense>}</div></Here>}
      </div>
    </section>
  );
}
