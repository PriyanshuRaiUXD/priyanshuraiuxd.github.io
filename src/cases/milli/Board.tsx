import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { at, Into, Lockup, useAt, useBoard, useLine, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { Btn, keep, useLoop } from '../../ui/kit';
import { onto } from '../../ui/lines';
import { bring, Pen } from './pen';
import { Pourer, POURED } from './pourer';
import { fit, paintStage, px, type Scene } from './stage';
import './board.css';

/* THE BEDSIDE TABLE ON THE BOARD. The golden line of the board is the syrup in
   the bottle, and goes on into the phone at the same height. The visitor pours,
   lets go, and isn't told how much it is: that one sees inside, from the side. */
/* everything stands a little higher than in the page: the bar of the board lies over the lower edge */
const W = 1440, H = 810, UP = 36, G0 = 468.5 - UP, LIFT = 700, place = () => ({ ...fit(W, H, false, 0), y: -UP });
const REST: Omit<Scene, keyof ReturnType<Pourer['scene']>> = { open: 0, leave: 0, sink: 0, lens: 0, half: 0, pull: 5, swell: 0, keep: true };

export default function MilliBoard() {
  const e = useBoard(), here = useAt(), near = useNear(), w = worldOf('milli')!, bend = useLine(), cv = useRef<HTMLCanvasElement>(null), hand = useRef(new Pourer()).current, st = useRef({ born: 0, key: '' }), [ready, setReady] = useState(false), [done, setDone] = useState(false), geo = useRef(place());
  const draw = useCallback((now: number) => {
    const c = cv.current; if (!c || !st.current.born) return; const d = Math.min(2, (devicePixelRatio || 1) * Math.max(1, e.S || 1)), a = Math.round(W * d), b = Math.round(H * d); if (c.width !== a) { c.width = a; c.height = b; st.current.key = ''; }
    const open = e.reduced ? 1e6 : now - st.current.born, breath = open - 1500, s: Scene = { ...REST, ...hand.scene(now, e.reduced), open, swell: breath > 0 && breath < 700 && !e.reduced ? Math.sin((Math.PI * breath) / 700) : 0 }, key = [Math.min(open, 900), s.ml, s.tip, s.press, s.pours, s.flow, s.cut, s.drop, s.swell].join(); if (key === st.current.key) return; st.current.key = key;
    onto(c.getContext('2d')!, (L, w2) => paintStage(new Pen(L), { ...geo.current, k: w2 / W, y: (-UP * w2) / W }, s), 'copy');
  }, [e, hand]);
  /* the plates come when the screen comes into view. The line is lifted to the height of the syrup, if it doesn't run there anyway */
  useEffect(() => { if (!near) return; let on = true; void bring(['cup', 'bottle', 'bits', 'syringe', 'phone', 'table']).then(() => { if (!on) return; geo.current = place(); st.current.born = performance.now(); setReady(true); }).catch(() => {}); return () => { on = false; }; }, [near]);
  useEffect(() => { const up = H / 2 + (w.line ?? 0) - G0; bend(Math.abs(up) < 0.6 ? null : (x) => up * Math.min(1, Math.max(0, (720 - Math.abs(x)) / (720 - LIFT)))); }, [bend, w]);
  useLoop(ready && near && (here || performance.now() - st.current.born < 2600), (_, dt) => { const now = performance.now(); hand.tick(dt * 1000, now, e.reduced); draw(now); if (hand.done !== done) { setDone(hand.done); if (hand.done) keep(POURED, hand.ml); } });
  useEffect(() => e.onSize(() => { st.current.key = ''; draw(performance.now()); }), [e, draw]);

  const press = (v: PointerEvent) => { if (v.button) return; v.stopPropagation(); if (v.type === 'pointerdown') { v.currentTarget.setPointerCapture(v.pointerId); hand.press(performance.now()); } else hand.let(); };
  const key = (v: KeyboardEvent) => { if (v.key !== ' ' && v.key !== 'Enter') return; v.preventDefault(); v.stopPropagation(); if (v.repeat) return; if (v.key === 'Enter' && hand.hold) hand.let(); else hand.press(performance.now()); };
  const g = geo.current, [x, y] = px(g, g.G.hold[0]!, g.G.hold[1]!);
  return (
    <>
      <canvas ref={cv} role="img" aria-label="A bedside table at night, drawn as an engraving: a tipped bottle of syrup with a drop at its lip, a small plastic cup below it, and a phone that shows a filled syringe." data-portal="milli" {...at(0, 0, W, H)} />
      <Lockup w={w} line={w.field} {...at(88, 88)} />
      <div className="mb-top" {...at(320, 100, 800)}><h2 className="k-h b-q">{done ? 'Is that 5 ml?' : w.question.replace('5 ml', '5\u00a0ml')}</h2><p className="b-p" aria-live="polite">{done ? 'From up here it is hard to say.' : 'Hold the drop. Let go when it looks right.'}</p></div>
      <button type="button" className="mb-hold" aria-label="Hold to pour, let go at 5 millilitres" {...at(x, y, g.G.hold[2], g.G.hold[3])} onPointerDown={press} onPointerUp={press} onPointerCancel={press} onLostPointerCapture={() => hand.let()} onKeyDown={key} onKeyUp={(v) => { if (v.key === ' ') hand.let(); }} onBlur={() => hand.let()} onContextMenu={(v) => v.preventDefault()}><i /></button>
      <Into slug="milli" {...at(88, 700)}>{done ? 'Look from the side' : undefined}</Into>
      {done && <Btn quiet size="s" className="mb-again" {...at(1216, 706)} onClick={() => { hand.empty(); setDone(false); }}>Pour again</Btn>}
    </>
  );
}
