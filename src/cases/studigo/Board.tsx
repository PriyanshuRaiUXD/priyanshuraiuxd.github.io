import { useEffect, useRef } from 'react';
import { at, Into, Lockup, useBoard, useLine, useNear, useOpen } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { keep } from '../../ui/kit';
import { LW, paint, part, warm, world } from './acts';
import { Glass } from './glass';
import { DOORS, ORDER, STORY, type Door } from './story';
import { topScenes } from './Top';
import './out.css';

/* THE SQUARE ON THE BOARD. The first window of the page, as it stands there: three doors, a ball of golden thread,
   and you with a suitcase and a passport. The golden line of the board is the thread: it comes in from the left,
   lies on the ground, and ends in the ball. Whoever presses a door keeps the door, and the picture flies into the
   page, where this door answers first. */
/* everything hangs a little higher than in the page: the bar of the board lies over the lower edge */
const W = 1440, H = 810, UP = 64, LIFT = 700, BALL = 742 - UP + 12, ASK = STORY[0]!;

export default function DoorsBoard() {
  const e = useBoard(), near = useNear(), w = worldOf('studigo')!, bend = useLine(), open = useOpen(), cv = useRef<HTMLCanvasElement>(null), again = useRef<() => void>(() => {});
  /* the line is lowered to the ground before the doors, if it doesn't run there anyway */
  useEffect(() => { const up = H / 2 + (w.line ?? 0) - BALL; bend(Math.abs(up) < 0.6 ? null : (x) => up * Math.min(1, Math.max(0, (720 - Math.abs(x)) / (720 - LIFT)))); }, [bend, w]);
  /* the picture is drawn on a glass of its own and copied, so that it can fly */
  useEffect(() => {
    if (!near) return; let on = true; const c = cv.current!, off = document.createElement('canvas'), g = Glass.on(off), pose = part(topScenes(false))[0]!;
    const draw = () => { const d = Math.min(2, (devicePixelRatio || 1) * Math.max(1, e.S || 1)), a = Math.round(W * d), b = Math.round(H * d); if (c.width !== a) { c.width = a; c.height = b; } if (!g || !on) return; g.size(W, H, d); g.begin(); paint(g, pose, [1, 0, 0, 1, 0, 0], false); const x = c.getContext('2d')!; x.clearRect(0, 0, a, b); x.drawImage(off, 0, 0, a, b); };
    again.current = draw; void warm('a').then(draw); const late = () => draw(); window.addEventListener('sg:plate', late); const size = e.onSize(() => draw());
    return () => { on = false; again.current = () => {}; window.removeEventListener('sg:plate', late); size(); g?.end(); };
  }, [near, e]);
  const hot = (d: number) => { if (world.hot !== d) { world.hot = d; again.current(); } }, press = (d: Door) => { world.hot = -1; keep(ORDER, d); open('studigo', cv.current); };
  return (
    <>
      {/* behind the ball the line of the board lies under the ground: the thread ends in the ball */}
      <i className="sgo-under" aria-hidden="true" {...at(722, BALL - 60, W - 722, 120)} />
      <canvas ref={cv} role="img" aria-label="A square with three doors, drawn as an engraving: a town hall, an immigration office and a bank. A golden thread lies on the ground and ends in a ball. In front stand a suitcase and a hand with a passport." data-portal="studigo" {...at(0, -UP, W, H)} />
      <Lockup w={w} line={ASK.own!.split(' · ')[1]} {...at(88, 88)} />
      <div className="sgo sgo-top" {...at(320, 96, 800)}><h2 className="k-h b-q">{ASK.h}</h2><p className="b-p">{ASK.t}</p></div>
      {DOORS.map(([id, name], d) => <button key={id} type="button" className="sgo-door" aria-label={`Ask at the door of the ${name.toLowerCase()}`} onClick={() => press(d as Door)} onPointerEnter={() => hot(d)} onPointerLeave={() => hot(-1)} onFocus={() => hot(d)} onBlur={() => hot(-1)} {...at(LW.xs[d]! - 152, 222 - UP, 304, 430)} />)}
      <Into slug="studigo" {...at(300, 706)} />
    </>
  );
}
