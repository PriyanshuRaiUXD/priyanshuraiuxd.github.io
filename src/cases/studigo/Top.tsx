import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { worldOf } from '../../board/core/worlds';
import { calmMotion, forget, keep, kept } from '../../ui/kit';
import { load } from './glass';
import { corner, doorAt, front, hows, lay, paint, part, SET, warm, world, type Scene } from './acts';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { answers, DOORS, ORDER, orderOf, STORY, type Door } from './story';

/* THE FIRST WINDOW AND THE THREE ANSWERS. A square with three doors, a ball of golden thread, and you with a suitcase
   and a passport. Whoever presses a door (or scrolls on: then it is the bank) sees the ball roll to it and lay the
   thread, goes through the door and stands at a counter: somebody holds up the outline of the paper that is missing,
   and the thread runs on to the house where one gets it. The two other doors answer at the same counter; only what
   stands behind the glass changes. Then the camera goes back out, and the threads pull tight to a knot.
   On the phone the same five moments are pictures of their own: the doors fill the width, the counter stands below. */
/** the square as it stands in the first window, and you */
export const town = (ph: boolean): Scene => { const L = lay(ph); return { ...(ph ? null : { tree: [1352, 646], lamp1: [525, 646], lamp2: [915, 646] }), cor: 1, hall: front(L.xs[0]!, L.fy, L.k), office: front(L.xs[1]!, L.fy, L.k), bank: front(L.xs[2]!, L.fy, L.k) }; };
export const you = (ph: boolean): Scene => (ph ? { suit: [78, 846, 0.88], pass: [300, 730, 102 / 110, -7], bpass: [0, 0], hand: [300, 730, 0.78] } : { suit: [150, 808], pass: [1300, 742, 1, -7], bpass: [0, 0], hand: [1300, 742, 0.86] });
/** the knot of the fifth moment */
export const knot = (ph: boolean): Scene => { const L = lay(ph); return { house: [L.hx, L.hy, L.hk], tg: 1, tk: 1, kx: L.m[0], ky: L.m[1], kr: L.r }; };
export function topScenes(ph: boolean): Scene[] {
  const L = lay(ph), c = L.c, o = world.order, sq = town(ph), d1 = doorAt(L, o[0]!), ball = ph ? 17 / 22 : 1, atDoor: Scene = { ball: [d1[0], d1[1] - 2 * ball, ball * 0.1, 620] };
  /* what stands in the room at answer k. The knot keeps the room of the last answer, so that nothing in it moves while the camera goes back out */
  const room = (k: number): Scene => { const hall = o[k - 1] === 0; return { belt: k, [`sg${k}`]: 1, mh: hall ? 0 : 1, mo: hall ? 1 : 0, dm: hall ? 0 : 1, dh: hall ? 1 : 0, tm: hall ? 1 : 0, ti: 1, cl: 0 }; };
  const ans = (k: number): Scene => { const hall = o[k - 1] === 0; return { ...sq, ...atDoor, suit: ph ? [-500, 846, 0.88] : [-1100, 808], pass: [c.px, c.py, c.pw / 110, -6], hand: [c.px, c.py, c.pk], cam: 1, di: o[k - 1]!, aj: 1, tr: 1, ...room(k), tg: 1, tk: 0, kx: L.m[0], ky: L.m[1], kr: L.r, house: [L.hx, L.hy, L.hk], ...(ph ? { p0: hall ? 205 : 185, p1: 730 } : null) }; };
  return [
    { ...sq, ...you(ph), ball: ph ? [196, 520, ball] : [720, 742], di: o[0]!, tr: 1, cl: 1, ...(ph ? { p0: 222, p1: 560 } : null) },
    ans(1), ans(2), ans(3),
    { ...sq, ...you(ph), ...knot(ph), ...room(3), di: o[2]!, ...(ph ? { p0: 222, p1: 700 } : null) },
  ];
}
const memo = new Map<string, Pose[]>();
const all = (ph: boolean) => { const key = `${ph}${world.order.join('')}`; let p = memo.get(key); if (!p) memo.set(key, (p = part(topScenes(ph)))); return p; };
/* the ball rolls and lays the thread · the camera goes through the door, the hand comes along · the paper is held up · the small door, then the thread runs to it */
const IN: How = { ball: [0, 850], cam: [800, 1250], suit: [800, 700, 'i'], pass: [800, 1150], hand: [800, 1150], 'bpass.p': [800, 250, 'l'], sg1: [2050, 350, 'l'], cl: [2150, 550, 'o'], mh: [2750, 500, 'l'], mo: [2750, 500, 'l'], ti: [3150, 850], house: [2100, 1], tg: [2100, 1], tk: [2100, 1], kx: [2100, 1], ky: [2100, 1], kr: [2100, 1] };
/** from one answer to the next: the belt behind the glass, the sign above it, the mark on the paper, and the thread lets go and runs on. k = how much faster the second time */
const next = (k: number): How => ({ belt: [0, 900 * k], sg1: [0, 200, 'l'], sg2: k === 1 ? [650, 300, 'l'] : [0, 200, 'l'], sg3: [330, 250, 'l'], dm: [600 * k, 350, 'l'], dh: [600 * k, 350, 'l'], mh: [800 * k, 350, 'l'], mo: [950 * k, 400, 'l'], tm: [900 * k, 800 * k] });
/* the camera goes back out · the threads pull tight */
const OUT: How = { cam: [0, 1050], aj: [850, 300], suit: [250, 800, 'o'], pass: [0, 1050], hand: [0, 1050], 'bpass.p': [900, 300, 'l'], 'ball.p': [0, 1], tr: [0, 1], tk: [1100, 1200] };
const HOWS: How[] = [{}, IN, next(1), next(0.5), OUT];
/** the doors have shown once that they open */
const HINT = 'studigo.hint';
const SAY = [0, 2300, 750, 420, 1250], STOPS = [0, 58 / 278, 116 / 278, 174 / 278, 232 / 278], STANDS = [1200, 1300, 1200, 1100, 1300];
const act: Act = {
  pose: (i, ph) => all(ph)[Math.max(0, i)]!, /* between two answers the small door that goes takes itself back before the one that comes draws itself */
  how: (i, ph) => { const from = all(ph)[Math.max(0, i - 1)]!, h = { ...HOWS[i] }, k = i === 3 ? 0.5 : 1; if (i === 2 || i === 3) { const hall = all(ph)[i]!.mh! > from.mh!; h[hall ? 'mo' : 'mh'] = [800 * k, 280, 'l']; h[hall ? 'mh' : 'mo'] = [800 * k + 300, 420, 'l']; h.tm = [800 * k + 120, 700 * k + 150]; } return hows(from, h, SET); }, say: (i) => SAY[i] ?? 0,
  /* the door opens a little at once, and wide while the ball rolls */
  fx: (i, t, s) => { if (i === 1) s.aj = t < 100 ? 0.5 * (t / 100) : Math.min(1, 0.5 + (0.5 * (t - 100)) / 500); },
  paint, dom: corner, warm: () => warm('a'),
};

export function Top() {
  const w = worldOf('studigo')!, { sec, box, cv, pic, i, said, go, phone, poke } = useStage(act, STOPS, STANDS), [order, setOrder] = useState<Door[]>(world.order), ask = STORY[0]!;
  const shown = useRef<() => void>(() => {}), press = (d: Door) => { shown.current(); world.order = orderOf(d); world.hot = -1; setOrder(world.order); go(1); }, hot = (d: number) => { if (world.hot !== d) { world.hot = d; poke(); } };
  /* the words of the answers may be longer or shorter in another order: the stage measures them again */
  useEffect(() => { poke(); }, [order, poke]);
  /* once, 1.2 s after the first window stands and nobody has pressed or scrolled: city hall, immigration office, bank open a crack one after the other and close again (350 ms each, 120 ms apart). So one sees that doors can be pressed. Never with less motion, never a second time, and a press ends it at once */
  useEffect(() => {
    if (calmMotion() || kept<number>(HINT) || kept<Door>(ORDER) !== undefined) return; let raf = 0, timer = 0, t0 = 0, over = false;
    const stop = () => { if (over) return; over = true; cancelAnimationFrame(raf); window.clearTimeout(timer); window.removeEventListener('scroll', away); if (world.crack.some((v) => v > 0)) { world.crack = [0, 0, 0]; poke(); } }, away = () => { if (scrollY > 6) stop(); };
    const run = (n: number) => { if (over) return; if (!t0) t0 = n; const t = n - t0; world.crack = [0, 1, 2].map((d) => { const u = (t - d * 470) / 350; return u > 0 && u < 1 ? 0.3 * Math.sin(Math.PI * u) : 0; }); poke(); if (t < 1300) raf = requestAnimationFrame(run); else stop(); };
    void load('a').then(() => { if (!over) timer = window.setTimeout(() => { if (over || scrollY > 6 || world.hot >= 0) return; keep(HINT, 1); raf = requestAnimationFrame(run); }, 1200); });
    shown.current = stop; window.addEventListener('scroll', away, { passive: true }); return stop;
  }, [poke]);
  /* a door was pressed outside, on the board or on the strip: it answers as soon as the page stands */
  useEffect(() => { const d = kept<Door>(ORDER); if (d === undefined) return; forget(ORDER); const t = window.setTimeout(() => { if (scrollY < 40) press(d); }, 950); return () => window.clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <header ref={sec} id="top" data-part={w.name} className="n-st sg" style={{ '--len': 278 } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} className="n-pic" data-portal="studigo">
          <i data-k="here" hidden /><div className="sg-doors" role="group" aria-label="Three doors. Press one to ask there.">
            {DOORS.map(([id, name], d) => <button key={id} type="button" className="sg-door" data-d={d} disabled={i > 0} aria-label={name} onClick={() => press(d as Door)} onPointerEnter={() => hot(d)} onPointerDown={() => hot(d)} onPointerLeave={() => hot(-1)} onFocus={() => hot(d)} onBlur={() => hot(-1)} />)}
          </div>
        </div>
        <canvas ref={cv} role="img" aria-label="A square with three doors, drawn as an engraving: a town hall, an immigration office and a bank. On the ground lies a ball of golden thread. In front stand a suitcase and a hand with a passport." />
        <div className="n-w" data-first=""><div data-on={said === 0 ? '' : undefined} aria-hidden={said !== 0}><small className="n-own"><i aria-hidden="true"><w.Logo /></i>{ask.own}</small><h1 className="k-h" tabIndex={-1}>{ask.h}</h1><p>{ask.t}</p></div></div>
        <Words list={[...answers(order), STORY[4]!]} said={said - 1} />
      </div>
    </header>
  );
}
