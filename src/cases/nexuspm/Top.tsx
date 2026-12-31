import { useEffect, useState, type CSSProperties } from 'react';
import { worldOf } from '../../board/core/worlds';
import { forget, kept } from '../../ui/kit';
import { BASE, desk, outline, river, warm } from './acts';
import * as A from './pen.js';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { ORDER, STORY } from './story';

/* THE FIRST WINDOW AND WHAT FOLLOWS FROM IT. A bridge with a hole. The visitor orders the crane for a day (or scrolls
   on, then it is Friday in two weeks). The crane comes and nothing hangs on its hook. The camera follows the outline
   of the missing piece down to a desk, where it lies under a carousel. Then that desk becomes the first row of the
   tool: the man its head, the carousel and the piece the signs on its bars, the edge of the table the row.
   On the phone the same four moments are pictures of their own: the hole fills the width, the crane comes in over
   the upper right corner, the colleague is cut off by both edges, and all nine rows of the tool are 40 high. */
const LIST = STORY.slice(0, 4), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], WEEKS = ['this week', 'in two weeks', 'in three weeks'];
/** where day n of five weeks lies: on the wide page in a row, on the phone in a small calendar, a week below a week */
export const dayAt = (n: number, phone = false): [number, number] => (phone ? [171 + ((n - 1) % 5) * 45, 633 + Math.floor((n - 1) / 5) * 31] : [220 + (n - 0.5) * 36 + Math.floor((n - 1) / 5) * 15, 752]);
/** the day of the crane in a tool with the measures G: a golden line down through its rows, with the crane in a circle on it */
export const markOf = (G: A.Measures, day = 15): Pose => ({ mka: 1, mkx: G.gx + day * G.dw, mky: G.top - 28, mkw: 34, mkh: 34, mkr: 17, mks: G.low - G.top + 20, mkk: 0.62 });
export const MARK = markOf(A.TOOL);
const OFF: Pose = { ...BASE, ta: 0, fr: 0, r0: 0, rows: 1, ...MARK, mka: 0, mks: 0, s15: 0, jib: 27, rope: 0, ky: -160, dy: 900 };
const POSES: Pose[] = [
  { ra: 1, s15: 1 },
  { ra: 1, cx: 0, jib: 0, rope: 1, mp: 1, look: 1 },
  { ry: -900, cx: 0, jib: 0, rope: 1, mp: 1, look: 1, da: 1, dy: 0, he: 1, pp: 1, car: 1, ky: 586.5, gp: 1, ga: 0, gx: 650, gy: 586.5, gk: 1.25 },
  { dy: 0, mo: 1, he: 1, pp: 1, car: 1, ky: 586.5, ga: 0, ta: 1, fr: 1, r0: 1, rows: 9, ...MARK },
];
const HOWS: How[] = [
  {},
  { s15: [350, 400], cx: [350, 1200, 'o'], jib: [1600, 700], rope: [2350, 800], _: [3100, 950], mp: [4050, 450, 'l'], look: [4500, 260] },
  { gp: [0, 500, 'l'], da: [600, 1], ry: [600, 1500], dy: [600, 1500], gx: [600, 1500], gy: [600, 1500], gk: [600, 1500], ra: [2100, 1], pp: [2100, 600, 'l'], ga: [2500, 300], car: [2700, 1], ky: [2700, 900, 'o'], he: [3700, 900, 'l'] },
  { ta: [0, 1], mo: [0, 1400], da: [1400, 1], r0: [1000, 400], fr: [1500, 500], rows: [2000, 1300, 'l'], mka: [3400, 150], mks: [3400, 550, 'o'] },
];
/* ── the phone, in px of a window of 390 x 844 ── */
/** under the crane the camera stands so near that the hole is 157 px wide and the man 94 high, in the first window a little further away · the deck of the bridge in the first window and under the crane · the desk, with its edge at 706 */
export const PK = 1.4, PRX = 195 - 720 * PK, K0 = 1.25, DECK0 = 365, DECK1 = 620, PD = { dk: 1.05, dx: 195 - 720 * 1.05, dy: 706 - 690 * 1.05 };
/** a place on that desk, as a place of the window */
export const onDesk = (x: number, y: number, k: number): Pose => ({ px: PD.dx + x * PD.dk, py: PD.dy + y * PD.dk, pk: k * PD.dk });
const LAY = onDesk(650, 586.5, 1.25), POFF: Pose = { rk: K0, rx: 195 - 720 * K0, ry: DECK0 - A.DECK * K0, clip: 1, c0: 0, c1: 562, ...PD, dy: PD.dy + 1000, ...markOf(A.TOOL9), mka: 0, mks: 0, gx: 195 - (A.W / 2) * PK, gy: DECK1, gk: PK, p0: 318 };
const PHONE: Pose[] = [
  {},
  { rk: PK, rx: PRX, ry: DECK1 - A.DECK * PK, c1: 772, p0: 252 },
  { rk: PK, rx: PRX, ry: DECK1 - A.DECK * PK - 1000, c1: 772, dy: PD.dy, ...LAY, gx: LAY.px!, gy: LAY.py!, gk: LAY.pk!, p0: 240 },
  { rk: PK, rx: PRX, dy: PD.dy, ...LAY, ...markOf(A.TOOL9), p0: 276 },
];
/* the crane does not drive in on the phone, its machine stands outside the window: the picture goes down to make room, then the jib swings in over the corner */
const PHOWS: How[] = [
  {},
  { s15: [300, 250], rk: [520, 750], rx: [520, 750], ry: [520, 750], c1: [520, 750], cx: [1150, 400, 'o'], jib: [1400, 850], rope: [2300, 800], _: [3100, 950], mp: [4050, 450, 'l'], look: [4500, 260] },
  HOWS[2]!, HOWS[3]!,
];
const SAY = [0, 3150, 3650, 1600], STOPS = [0, 2 / 7, 4 / 7, 6 / 7], STANDS = [1200, 1400, 1400, 1200];
const act: Act = {
  pose: (i, phone) => ({ ...OFF, ...POSES[Math.max(0, i)], ...(phone ? { ...POFF, ...PHONE[Math.max(0, i)] } : null) }), how: (i, phone) => (phone ? PHOWS : HOWS)[i] ?? {}, say: (i) => SAY[i] ?? 0,
  /* the empty hook swings once and hangs still */
  fx: (i, t, s) => { if (i === 1) { const u = (t - 3100) / 950; s.swing = u > 0 && u < 1 ? 5.5 * Math.sin(u * 6.283) * (1 - u) : 0; } },
  paint: (g, s, V, phone) => { river(g, s, V); desk(g, s, V, phone ? A.TOOL9 : A.TOOL); outline(g, s, V); },
  dom: (s, el) => { const d = el('days'), t = el('tool'); if (d) { d.style.opacity = String(s.s15); d.style.visibility = s.s15! > 0.01 ? 'visible' : 'hidden'; } if (t) showTool(t, s); showMark(el('mk'), s); },
  warm: () => warm(['jib', 'body', 'hook', 'man0', 'head', 'ghost', 'desk', 'piece', 'car', 'he', 'edge']),
};
const rows = new WeakMap<Element, Element[]>();
/** the tool in the page: its ground and its words, the first row, then the others one after the other from the left */
export function showTool(t: HTMLElement, s: Pose) {
  t.style.display = s.ta! > 0.5 ? '' : 'none'; if (s.ta! <= 0.5) return; let r = rows.get(t); if (!r) rows.set(t, (r = [t.querySelector('[data-f]')!, ...t.querySelectorAll('[data-r]')]));
  r.forEach((e, k) => { const st = (e as SVGElement).style, p = k === 0 ? s.fr! : k === 1 ? s.r0! : Math.max(0, Math.min(1, s.rows! - (k - 1))); if (k < 2) st.opacity = String(p); else st.clipPath = p >= 1 ? '' : `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`; });
}
/** the day of the crane: a golden line with the crane in a circle on it. In a row of days the same thing is a golden square */
export function showMark(m: HTMLElement | null, s: Pose) {
  if (!m) return; m.style.opacity = String(s.mka); m.style.visibility = s.mka! > 0.01 ? 'visible' : 'hidden'; m.style.transform = `translate(${(s.mkx! - s.mkw! / 2).toFixed(2)}px,${(s.mky! - s.mkh! / 2).toFixed(2)}px)`; m.style.width = `${s.mkw}px`; m.style.height = `${s.mkh}px`; m.style.borderRadius = `${s.mkr}px`;
  (m.firstElementChild as HTMLElement).style.height = `${Math.max(0, s.mks!)}px`; (m.lastElementChild as HTMLElement).style.transform = `translate(-2px,1px) scale(${s.mkk})`;
}
const order = { day: 10 }, CRANE = A.signCrane(1);
export const Mark = () => <div data-k="mk" className="n-mk" aria-hidden="true"><i /><svg viewBox="-22 -18 44 36" dangerouslySetInnerHTML={{ __html: CRANE }} /></div>;
/** the picture of a stage in ordinary svg: 1440 x 810 on the wide page, 390 x 844 on the phone */
export const VIEW = (phone: boolean) => (phone ? '0 0 390 844' : '0 0 1440 810');

export function Top() {
  const w = worldOf('nexuspm')!, { sec, box, cv, pic, i, said, go, phone } = useStage(act, STOPS, STANDS), [picked, setPicked] = useState(0);
  useEffect(() => { setPicked(i ? order.day : 0); if (!i) order.day = 10; }, [i]);
  const press = (d: number) => { order.day = d; setPicked(d); go(1); }, ask = LIST[0]!.s!;
  /* the crane was ordered outside, on the board or on the strip: it comes as soon as the page stands */
  useEffect(() => { const d = kept<number>(ORDER); if (!d) return; forget(ORDER); const t = window.setTimeout(() => { if (scrollY < 40) press(d); }, 950); return () => window.clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <header ref={sec} id="top" data-part={w.name} className="n-st" style={{ '--len': 140 } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} className="n-pic" data-portal="nexuspm">
          <svg key={phone ? 'p' : 'w'} data-k="tool" data-screen="tool" viewBox={VIEW(phone)} role="img" aria-label="Nine desks as nine rows over five weeks. The golden line of the crane stands at the end of the last dark bar." dangerouslySetInnerHTML={{ __html: A.tool(0, 0, 0, undefined, LIST[3]!.s![0], phone ? A.TOOL9 : A.TOOL) }} />
          <Mark />
          <div data-k="days" className="n-days" data-screen="ask" role="group" aria-label={ask[0]}>
            <b>{ask[0]}: {ask[1]}</b>
            {/* one stop for the Tab key, the arrows walk along the days and from week to week */}
            <div data-n="" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? 5 : e.key === 'ArrowUp' ? -5 : 0, b = (e.target as HTMLElement).closest('button'), l = b ? [...b.parentElement!.children] : []; if (d && b) { e.preventDefault(); (l[l.indexOf(b) + d] as HTMLElement | undefined)?.focus(); } }}>{Array.from({ length: 15 }, (_, k) => <button key={k} type="button" className="n-day" data-on={picked === k + 1 ? '' : undefined} disabled={i > 0} tabIndex={k === 9 ? 0 : -1} style={{ '--d': k, '--w': Math.floor(k / 5) } as CSSProperties} aria-label={`${ask[0]} for ${DAYS[k % 5]}, ${WEEKS[Math.floor(k / 5)]}`} onClick={() => press(k + 1)}><span>{'MTWTF'[k % 5]}</span><svg viewBox="-22 -18 44 36" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CRANE }} /></button>)}</div>
          </div>
        </div>
        <canvas ref={cv} role="img" aria-label="A river with a bridge, drawn as an engraving. The piece in the middle of the bridge is missing." />
        <div className="n-w" data-first=""><div data-on={said === 0 ? '' : undefined} aria-hidden={said !== 0}><small className="n-own"><i aria-hidden="true"><w.Logo /></i>{LIST[0]!.own}</small><h1 className="k-h" tabIndex={-1}>{LIST[0]!.h}</h1><p>{LIST[0]!.t}</p></div></div>
        <Words list={LIST.slice(1)} said={said - 1} />
      </div>
    </header>
  );
}
