import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { at, Into, Lockup, useBoard, useLine, useNear, useOpen } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { keep } from '../../ui/kit';
import { BASE, river, warm } from './acts';
import { Glass } from './glass';
import * as A from './pen.js';
import { ORDER, STORY } from './story';
import './out.css';

/* THE BRIDGE ON THE BOARD. The first window of the page, as it stands there: a bridge with a hole. The golden line
   of the board is its walkway and ends at the hole. Whoever presses a day orders the crane, and the picture flies
   into the page, where the crane comes. */
/* everything hangs a little higher than in the page: the bar of the board lies over the lower edge */
const W = 1440, H = 810, UP = 64, LIFT = 700, WALK = A.DECK - 1 - UP, ASK = STORY[0]!, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], WEEKS = ['this week', 'in two weeks', 'in three weeks'];

export default function BridgeBoard() {
  const e = useBoard(), near = useNear(), w = worldOf('nexuspm')!, bend = useLine(), open = useOpen(), cv = useRef<HTMLCanvasElement>(null), [ready, setReady] = useState(false);
  /* the line is lowered to the walkway, if it doesn't run there anyway */
  useEffect(() => { const up = H / 2 + (w.line ?? 0) - WALK; bend(Math.abs(up) < 0.6 ? null : (x) => up * Math.min(1, Math.max(0, (720 - Math.abs(x)) / (720 - LIFT)))); }, [bend, w]);
  /* the picture is drawn on a glass of its own and copied, so that it can fly */
  useEffect(() => {
    if (!near) return; let on = true, raf = 0, p = 0; const c = cv.current!, off = document.createElement('canvas'), g = Glass.on(off);
    const paint = () => { const d = Math.min(2, (devicePixelRatio || 1) * Math.max(1, e.S || 1)), a = Math.round(W * d), b = Math.round(H * d); if (c.width !== a) { c.width = a; c.height = b; } if (!g) return; g.size(W, H, d); g.begin(); river(g, { ...BASE, ra: 1, rp: p }, [1, 0, 0, 1, 0, 0]); const x = c.getContext('2d')!; x.clearRect(0, 0, a, b); x.drawImage(off, 0, 0, a, b); };
    void warm(['land', 'bl', 'br']).then(() => { if (!on) return; setReady(true); const t0 = performance.now(), run = (now: number) => { p = e.reduced ? 1 : Math.min(1, (now - t0) / 1300); paint(); if (p < 1) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run); });
    const size = e.onSize(() => paint());
    return () => { on = false; cancelAnimationFrame(raf); size(); g?.end(); };
  }, [near, e]);
  const order = (d: number) => { keep(ORDER, d); open('nexuspm', cv.current); };
  return (
    <>
      {/* where the line of the board comes in and after the hole it lies under the ground: the walkway ends there */}
      <i className="nxo-under" aria-hidden="true" {...at(0, WALK - 70, 62, 140)} /><i className="nxo-under" aria-hidden="true" {...at(A.HOLE - A.W / 2, WALK - 70, W - A.HOLE + A.W / 2, 140)} />
      <canvas ref={cv} role="img" aria-label="A river with a bridge, drawn as an engraving. The piece in the middle of the bridge is missing, and the golden walkway ends at the hole." data-portal="nexuspm" {...at(0, -UP, W, H)} />
      <Lockup w={w} line={ASK.own} {...at(88, 88)} />
      <div className="nxo-top" {...at(320, 96, 800)}><h2 className="k-h b-q">{ASK.h}</h2><p className="b-p">{ASK.t}</p></div>
      <div className="nxo nxo-days" role="group" aria-label={ASK.s![0]} data-on={ready ? '' : undefined} {...at(0, 644, W, 84)}>
        <b>{ASK.s![0]}: {ASK.s![1]}</b>
        {Array.from({ length: 15 }, (_, k) => <button key={k} type="button" className="nxo-day" style={{ '--d': k, '--w': Math.floor(k / 5) } as CSSProperties} aria-label={`${ASK.s![0]} for ${DAYS[k % 5]}, ${WEEKS[Math.floor(k / 5)]}`} onClick={() => order(k + 1)}>{'MTWTF'[k % 5]}</button>)}
      </div>
      <Into slug="nexuspm" {...at(88, 700)} />
    </>
  );
}
