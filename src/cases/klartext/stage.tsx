import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Lines, onto, type M } from '../../ui/lines';
import { Hand, type Cam } from './pen';
import { have, need, type Name } from './machine';

/* A stage: the canvas stands still while the page runs on, and the scroll moves
   the drawing. It is drawn again only when something in it has changed. */
export interface Now { W: number; H: number; /** px per unit: 1440 x 810 on the desktop, 390 wide on the phone */ S: number; ox: number; oy: number; /** 0..1 on the way through the part, softened */ t: number; into: number; dt: number; time: number; blink: boolean; calm: boolean; phone: boolean }
/** place and size of the drawing: units of the stage to px */
export const camOf = (n: Now, c: Cam): M => [c.z * n.S, 0, 0, c.z * n.S, n.ox + c.x * n.S, n.oy + c.y * n.S];

export function useStage({ plates, draw, alive, rest, onStep, warm }: {
  plates: Name[]; draw: (h: Hand, n: Now) => void;
  /** moves everything that has its own time, and says in a few letters what it looks like now: as long as that is the same, nothing is drawn */ alive?: (n: Now) => string;
  /** with less motion the picture stands at one of these places, and nothing moves in between */ rest?: readonly number[]; onStep?: (t: number) => void; warm?: () => void;
}) {
  const phone = usePhone(), canvas = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.01), hand = useRef<Hand | null>(null), st = useRef({ want: 0, into: 0, key: '', n: { W: 0, H: 0, S: 1, ox: 0, oy: 0, t: 0, into: 0, dt: 0, time: 0, blink: true, calm: false, phone } as Now });
  const sec = useSticky<HTMLElement>((t, into) => { const s = st.current; s.want = t; s.into = into; onStep?.(t); });
  useEffect(() => { const L = Lines.on(canvas.current!); if (L) hand.current = new Hand(L); void need(...plates).then(() => { st.current.key = ''; warm?.(); }).catch(() => {}); return () => { L?.end(); hand.current = null; }; }, []);         // eslint-disable-line react-hooks/exhaustive-deps
  useLoop(on, (time, dt) => {
    const s = st.current, n = s.n, h = hand.current, c = canvas.current; if (!h || !c || !have(...plates)) return; const calm = calmMotion(); n.calm = calm; n.phone = phone; n.dt = dt; n.time = time;
    const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; if (W !== n.W || H !== n.H) { n.W = W; n.H = H; s.key = ''; } n.S = phone ? W / 390 : Math.min(W / 1440, H / 810); n.ox = phone ? 0 : (W - 1440 * n.S) / 2; n.oy = phone ? 0 : (H - 810 * n.S) / 2; if (!s.key) see.current?.style.setProperty('--s', n.S.toFixed(4));
    let want = s.want; if (calm && rest) want = rest.reduce((a, b) => (Math.abs(b - s.want) < Math.abs(a - s.want) ? b : a)); const k = calm ? 1 : 1 - Math.exp(-dt * 10); n.t += (want - n.t) * k; if (Math.abs(want - n.t) < 1e-4) n.t = want; n.into = s.into; n.blink = calm || time % 1.06 < 0.53;
    const key = `${n.t.toFixed(5)}${s.into < 1 ? s.into.toFixed(3) : ''}|${alive?.(n) ?? ''}`; if (key === s.key) return; s.key = key; h.L.size(W, H, d); h.begin(W, H); draw(h, n);
  });
  return { sec, see, canvas, now: st.current.n, again: () => { st.current.key = ''; } };
}
/** a drawing that shares the pens of the page. `draw` returns true while it moves */
export function useSheet(ref: RefObject<HTMLCanvasElement | null>, plates: Name[], on: boolean, draw: (h: Hand, W: number, H: number, dt: number) => boolean, /** on the board a css px is not a px of the window */ grow = 1) {
  const f = useRef(draw), st = useRef({ key: '', wake: 2 }), hands = useRef(new WeakMap<Lines, Hand>()); f.current = draw;
  useEffect(() => { void need(...plates).then(() => { st.current.wake = 2; }).catch(() => {}); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { st.current.wake = 2; });
  useLoop(on, (_, dt) => {
    const c = ref.current, s = st.current; if (!c || !have(...plates)) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d * grow), H = Math.round(c.clientHeight * d * grow); if (!W || !H) return; const size = `${W}x${H}`; if (size === s.key && s.wake <= 0) return; if (size !== s.key) { c.width = W; c.height = H; s.key = size; }
    let moves = false; onto(c.getContext('2d')!, (L, w, h) => { let q = hands.current.get(L); if (!q) hands.current.set(L, (q = new Hand(L))); q.begin(w, h); moves = f.current(q, w, h, dt); }, 'copy'); s.wake = moves ? 2 : s.wake - 1;
  });
  return () => { st.current.wake = 2; };
}
/** something that runs towards its goal in its own time */
export class Runner { v: number; constructor(v = 0) { this.v = v; } to(goal: number, dt: number, up: number, down = up, calm = false) { if (calm) this.v = goal; else if (this.v < goal) this.v = Math.min(goal, this.v + dt / up); else if (this.v > goal) this.v = Math.max(goal, this.v - dt / down); return this.v; } }

/** a place of the stage (1440 x 810, on the phone 390 wide from the top) for words of the page */
export const spot = (x: number, y: number, phone = false): CSSProperties => (phone ? { left: `calc(${x}px * var(--s))`, top: `calc(${y}px * var(--s))` } : { left: `calc(50% + ${x - 720}px * var(--s))`, top: `calc(50% + ${y - 405}px * var(--s))` });
export interface Line { /** c = in the middle, otherwise its left edge on the stage */ at?: number; h: ReactNode; p?: ReactNode; small?: ReactNode; /** something to press, only while the text is there */ act?: ReactNode }
/** one text at a time. The first line says the point. Somebody who listens gets all of them, in their order */
export const Say = ({ list, step }: { list: Line[]; step: number }) => <div className="kt-words">{list.map((l, i) => <div key={i} data-on={i === step ? '' : undefined} data-side={l.at === undefined ? undefined : ''} style={l.at === undefined ? undefined : ({ '--x': l.at - 720 } as CSSProperties)}><h2 className="k-h c-h" data-size={l.at === undefined ? undefined : 'm'}>{l.h}</h2>{l.p && <p>{l.p}</p>}{l.small && <small>{l.small}</small>}{l.act && i === step && <p className="kt-act">{l.act}</p>}</div>)}</div>;
/** scrolls to a share of a tall part */
export const goTo = (s: HTMLElement | null, t: number, calm: boolean) => { if (s) window.scrollTo({ top: s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * t, behavior: calm ? 'instant' : 'smooth' }); };
