import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion } from '../../ui/kit';
import { Glass, type M } from './glass';
import type { Moment } from './story';
import { useWay } from '../nexuspm/way';

/* A STAGE OF THE STORY, the one of cases/nexuspm/stage.tsx on the glass of StudiGo (./glass: other inks, paper, plates). Added here: a stage that lies over the one before lets its first way happen for a hand that walks into it, a moment can
   say where things come from that were not in the picture before (`from`), and the picture can be made again without a new moment (`poke`: a door under the finger).
   A STAGE OF THE STORY. One picture that stands still while the page moves, and a row of moments. A moment is a
   list of numbers (`Pose`): where the crane stands, how much of the man is drawn, how far the desk has become a
   row. The way into a moment is the same list with a time for every number (`How`): so one thing becomes the next
   one, and only what is told to move moves. Whoever arrives in any other way than by scrolling on gets the numbers
   of the moment at once. The drawing on the glass (`paint`) and the ordinary elements of the page (`dom`) are made
   from the same numbers in every picture. */
export type Pose = Record<string, number>;
/** for a number: after how many ms it starts, how long it takes, how: io = slow at both ends, o = slow at the end, l = even */
export type How = Record<string, [number, number, ('io' | 'o' | 'l' | 'i')?]>;
export interface Act {
  /** the numbers of moment i, complete. -1 = before the stage has arrived */ pose: (i: number, phone: boolean) => Pose;
  /** the way into moment i */ how: (i: number, phone: boolean) => How;
  /** what is no way from one number to another: a hook that swings, a telephone that rings. t = ms since the moment began, 1e9 = it is over */ fx?: (i: number, t: number, s: Pose, phone: boolean) => void;
  paint: (g: Glass, s: Pose, V: M, phone: boolean) => void;
  dom?: (s: Pose, el: (k: string) => HTMLElement | null, phone: boolean) => void;
  /** after how many ms the words of moment i appear: first seen, then said */ say: (i: number, phone: boolean) => number;
  /** the first moment happens when the stage arrives */ enter?: boolean;
  /** make the drawings of the later moments in quiet moments */ warm?: () => Promise<unknown>;
  /** where things stand at the beginning of the way into moment i, if not where moment i - 1 left them */ from?: (i: number, phone: boolean) => Pose | null;
  /** this stage lies over the end of the one before and shows the same picture: it stays unseen until it stands still */ veil?: boolean;
}
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const EASE = { io: (u: number) => u * u * (3 - 2 * u), o: (u: number) => 1 - (1 - u) ** 3, l: (u: number) => u, i: (u: number) => u * u };
const W0 = 1440, H0 = 810, PW = 390, /* the phone: so much stays free below the picture for the button of the page, so much air below the words */ FOOT = 74, AIR = 10,
  /* a phone held sideways: the words stand on the left, this much of the window is for the picture on the right. Of the wide picture only the part without words counts: from x 120 to 1320, from y 226 down */ FLAT = 0.62, FX = 96, FW = 1272, FY = 226;

export function useStage(act: Act, stops: readonly number[], stands: readonly number[]): {
  sec: RefObject<HTMLElement | null>; box: RefObject<HTMLDivElement | null>; cv: RefObject<HTMLCanvasElement | null>; pic: RefObject<HTMLDivElement | null>; /** the moment */ i: number; /** the moment whose words stand there, -1 = none right now */ said: number; go: (k: number, play?: boolean) => void; phone: boolean; again: () => void; /** make the picture again, as it is */ poke: () => void; /** the numbers of this instant */ now: () => Pose;
} {
  const phone = usePhone(), box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), pic = useRef<HTMLDivElement>(null), /* a stage whose first moment happens on arrival says its first words then, not while it is still coming up */ [said, setSaid] = useState(act.enter ? -1 : 0);
  const st = useRef({ g: null as Glass | null, cur: {} as Pose, from: {} as Pose, to: {} as Pose, how: {} as How, t0: -1, i: 0, long: 0, V: [1, 0, 0, 1, 0, 0] as M, raf: 0, timer: 0, here: false, els: new Map<string, HTMLElement | null>(), set: false, wb: [] as number[], /* how fast the page moves (px a ms), where it was and when */ v: 0, y: 0, at: 0 }).current;
  /* the numbers of a moment. On the phone they also say where its words end (pt): the picture begins below them */
  const pose = useCallback((i: number): Pose => { const p = { ...act.pose(i, phone) }; if (phone) p.pt = (st.wb[Math.max(0, i)] ?? 240) + AIR; return p; }, [act, phone, st]);
  if (!st.set) { st.set = true; st.cur = pose(act.enter && !calmMotion() ? -1 : 0); }
  const el = useCallback((k: string) => { let e = st.els.get(k); if (e === undefined || (e && !e.isConnected)) st.els.set(k, (e = pic.current?.querySelector<HTMLElement>(`[data-k="${k}"]`) ?? null)); return e; }, [st]);
  const show = useCallback(() => {
    /* on the phone every moment is a picture of its own, drawn for a window of 390 x 844: it lies between p0 and p1 there. In any other window it keeps its width if it can and is made smaller only when the room between the words and the button of the page is too low for what counts in it (p0 to p1) */
    if (phone && box.current) { const W = box.current.clientWidth, H = box.current.clientHeight, c = st.cur, top = c.pt ?? 250, room = Math.max(140, H - FOOT - top), high = c.p1! - c.p0!, k = Math.min(W / PW, room / high), m: M = [k, 0, 0, k, (W - PW * k) / 2, /* as in the still (its lower edge on the lower edge of the window), but never under the words, and what counts (down to p1) never under the button of the page */ Math.max(top - c.p0! * k, Math.min(H - (c.pb ?? 844) * k, H - FOOT - c.p1! * k))]; if (m[0] !== st.V[0] || m[4] !== st.V[4] || m[5] !== st.V[5]) { st.V = m; if (pic.current) pic.current.style.transform = `matrix(${k},0,0,${k},${m[4]},${m[5]})`; } }
    const g = st.g; if (g) { g.begin(); act.paint(g, st.cur, st.V, phone); } if (pic.current) act.dom?.(st.cur, el, phone);
  }, [act, el, phone, st]);
  const frame = useCallback((now: number) => {
    st.raf = 0; const t = now - st.t0; for (const k in st.to) { const a = st.from[k] ?? 0, b = st.to[k]!; if (a === b) { st.cur[k] = b; continue; } const h = st.how[k], u = h ? clamp((t - h[0]) / Math.max(1, h[1])) : clamp(t / 400); st.cur[k] = a + (b - a) * EASE[h?.[2] ?? 'io'](u); }
    const on = t < st.long; act.fx?.(st.i, on ? t : 1e9, st.cur, phone); show(); if (on) st.raf = requestAnimationFrame(frame); else st.t0 = -1;
  }, [act, phone, show, st]);
  const cut = useCallback((i: number) => { cancelAnimationFrame(st.raf); st.raf = 0; window.clearTimeout(st.timer); st.i = i; st.cur = pose(i); st.to = st.cur; st.t0 = -1; act.fx?.(i, 1e9, st.cur, phone); show(); setSaid(i); }, [act, phone, pose, show, st]);
  const play = useCallback((i: number, from: Pose) => {
    cancelAnimationFrame(st.raf); window.clearTimeout(st.timer); st.i = i; st.from = { ...from, ...act.from?.(i, phone) }; st.to = pose(i); st.cur = { ...st.from }; st.how = act.how(i, phone); st.long = 400; for (const k in st.how) st.long = Math.max(st.long, st.how[k]![0] + st.how[k]![1]); st.t0 = performance.now();
    const say = act.say(i, phone); if (say > 0) { setSaid(-1); st.timer = window.setTimeout(() => setSaid(i), say); } else setSaid(i); st.raf = requestAnimationFrame(frame);
  }, [act, frame, phone, pose, st]);
  const { sec, i, played, go } = useWay(stops, stands, (t, into) => { const n = performance.now(), dy = Math.abs(scrollY - st.y); /* a jump is a long way in one picture, however long the page stood still before it */ st.v = dy > innerHeight * 0.6 ? 99 : (n - st.at > 250 ? 0 : 0.5 * st.v) + (0.5 * dy) / Math.min(34, Math.max(8, n - st.at)); st.y = scrollY; st.at = n; if (act.veil && box.current) { box.current.style.opacity = into > 0.9995 ? '' : '0'; box.current.style.pointerEvents = into > 0.9995 ? '' : 'none'; } if (st.here || into < 0.86) return; st.here = true; if (act.enter && st.i === 0 && t < 0.02 && !calmMotion()) play(0, pose(-1)); else if (st.t0 < 0) cut(st.i); });
  /* a stage that takes over the picture of the one before shows that picture for a moment only, and the hook counts whoever passes it quickly as somebody in a hurry. But a hand that walks (and does not fling or jump) has come to see the next moment happen: it happens */
  useEffect(() => { if (i === st.i) return; const walked = !!act.veil && i === 1 && st.i === 0 && st.v < 2.2 && !calmMotion(); st.here = true; if (played.current || walked) play(i, pose(i - 1)); else cut(i); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the glass: made when the stage comes near, measured whenever its box changes */
  useLayoutEffect(() => {
    /* held the other way round: the same moment in the other picture */
    if (st.t0 < 0) st.cur = pose(st.here || !act.enter || calmMotion() ? st.i : -1);
    const b = box.current!, fit = () => { const W = b.clientWidth, H = b.clientHeight, flat = !phone && H < 500 && W >= 600, k = phone ? W / PW : flat ? Math.min((W * FLAT) / FW, (H - 62) / (H0 - FY)) : Math.min(W / W0, H / H0); if (!phone) st.V = flat ? [k, 0, 0, k, W - (FX + FW) * k - 8, H - H0 * k - 4] : [k, 0, 0, k, (W - W0 * k) / 2, (H - H0 * k) / 2];
      /* where the words of every moment end */
      if (phone) { const y = b.getBoundingClientRect().top; st.wb = [...b.querySelectorAll('.n-w > div')].map((d) => d.getBoundingClientRect().bottom - y); if (st.t0 < 0) { st.cur.pt = (st.wb[Math.max(0, st.i)] ?? 240) + AIR; } } b.style.setProperty('--k', String(k)); b.style.setProperty('--f', String(Math.min(1, k))); b.style.setProperty('--ox', `${phone ? 0 : st.V[4]}px`); b.style.setProperty('--oy', `${phone ? 0 : st.V[5]}px`); if (pic.current && !phone) pic.current.style.transform = `matrix(${k},0,0,${k},${st.V[4]},${st.V[5]})`; st.g?.size(W, H, Math.min(2, devicePixelRatio || 1)); if (st.t0 < 0) show(); };
    /* a plate of drawings has arrived late: the picture is made again */ const late = () => { if (st.t0 < 0) show(); }; window.addEventListener('sg:plate', late);
    fit(); const ro = new ResizeObserver(fit); ro.observe(b); void document.fonts?.ready.then(() => { if (b.isConnected) fit(); });
    const io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; io.disconnect(); st.g = Glass.on(cv.current!); if (st.g) st.g.soft = phone; fit(); void act.warm?.().then(() => { if (st.t0 < 0) show(); }); }, { rootMargin: '150% 0px' }); io.observe(b);
    return () => { window.removeEventListener('sg:plate', late); ro.disconnect(); io.disconnect(); cancelAnimationFrame(st.raf); window.clearTimeout(st.timer); st.g?.end(); st.g = null; st.els.clear(); };
  }, [phone]);                                                         // eslint-disable-line react-hooks/exhaustive-deps
  /* when the page has come to rest, the ordinary elements are put once more: whoever jumps back to a moment this stage was left in arrives without a new moment, and what the stage says to the page (where its button stands) would be the word of another stage */
  useEffect(() => { let t = 0; const on = () => { window.clearTimeout(t); t = window.setTimeout(() => { if (st.t0 < 0 && pic.current) act.dom?.(st.cur, el, phone); }, 160); }; window.addEventListener('scroll', on, { passive: true }); return () => { window.clearTimeout(t); window.removeEventListener('scroll', on); }; }, [act, el, phone, st]);
  const again = useCallback(() => { if (!calmMotion()) play(st.i, pose(st.i - 1)); }, [play, pose, st]);
  const poke = useCallback(() => { const b = box.current; if (phone && b) { const y = b.getBoundingClientRect().top; st.wb = [...b.querySelectorAll('.n-w > div')].map((d) => d.getBoundingClientRect().bottom - y); } if (st.t0 < 0) { st.cur = pose(st.i); act.fx?.(st.i, 1e9, st.cur, phone); show(); } }, [act, phone, pose, show, st]), now = useCallback(() => st.cur, [st]);
  return { sec, box, cv, pic, i, said, go, phone, again, poke, now };
}

/** the words of the moments, one above the picture at a time. The first one of the page is its headline */
export function Words({ list, said, first, mute }: { list: readonly Moment[]; said: number; first?: boolean; /** these words stand in the part before already: nobody hears them twice */ mute?: number }) {
  return <div className="n-w">{list.map((m, k) => { const H = first && !k ? 'h1' : 'h2'; return <div key={m.id} data-on={said === k ? '' : undefined} aria-hidden={said !== k || mute === k}><H className="k-h" tabIndex={first && !k ? -1 : undefined}>{m.h}</H>{m.t && <p>{m.t}</p>}</div>; })}</div>;
}
