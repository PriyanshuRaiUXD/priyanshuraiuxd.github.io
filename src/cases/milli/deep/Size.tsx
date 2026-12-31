import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { usePhone } from '../../../phone/when';
import { Btn, Grip, Seg } from '../../../ui/kit';
import { Act, geo, Line, Step, Tab, Weigh } from '../app/parts';
import { SyringeState } from '../app/Sheet';
import type { Size } from '../app/data';
import { useArt } from '../art';
import { GOLD } from '../fluid';
import { plate } from '../pen';
import { syr } from '../move';
import { drawSyringe, level } from '../syringe';
import './deep.css';

/* HOW DOES THE PHONE KNOW THE REAL SIZE? It is shown once, with a bank card, and
   here it is really true on the visitor's own screen. Then the one part of which
   both screens are made, in every size and every state. */
const CARD = { long: 85.6, short: 53.98 }, LEAST = 2.6, MOST = 7.4;
function Card() {
  const phone = usePhone(), side = phone ? CARD.short : CARD.long, [k, setK] = useState(phone ? 4.7 : 3.4), [fits, setFits] = useState(false), at = useRef(k), box = useRef<HTMLDivElement>(null), from = useRef<[number, number] | null>(null); at.current = k;
  const [cv, draw] = useArt(['card'], (p) => { const x = plate('card').x, z = at.current / x.k; p.view(1); /* on the phone it stands upright: only its short side fits */ const m = phone ? [0, z, -z, 0, 1 + (x.box[1] + x.box[3]) * z, 1 - x.box[0] * z] : [z, 0, 0, z, 1 - x.box[0] * z, 1 - x.box[1] * z]; for (const g of plate('card').g) p.ink('card', g, { m, thick: 1 / z ** 0.6 }); });
  const [sv, drawS] = useArt(['syringe'], (p, W, H) => { const n = plate('syringe').x, q = at.current, S = syr(n, { x: W / 2, y: H - q * (13 + 5 * n.mm), k: q }); p.view(1); const f = drawSyringe(p, S, 5, { thick: 0.9 }); p.free(level(W / 2 - 70, W / 2 + 70, S.y), GOLD, true); f(); });
  useEffect(() => { draw(); drawS(); }, [k, draw, drawS]);
  const set = useCallback((v: number) => { setK(Math.max(LEAST, Math.min(MOST, Math.min(v, phone ? (box.current!.clientWidth - 24) / side : MOST)))); setFits(false); }, [phone, side]);
  const hand = (e: PointerEvent) => { if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, k * side]; } else if (e.type === 'pointermove') { if (from.current) set((from.current[1] + e.clientX - from.current[0]) / side); } else from.current = null; };
  const key = (e: KeyboardEvent) => { const v = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (v) { e.preventDefault(); set((k * side + v) / side); } }, w = k * side;
  return (
    <div className="m-real">
      <div ref={box} className="m-card" style={{ height: phone ? 236 : Math.max(k, 3.4) * CARD.short + 4 }}><canvas ref={cv} aria-hidden="true" style={{ width: w + 4, height: (phone ? CARD.long : CARD.short) * k + 4 }} />
        <div className="m-edge-k" role="slider" tabIndex={0} aria-label="Width of the card on your screen" aria-valuemin={Math.round(LEAST * side)} aria-valuemax={Math.round(MOST * side)} aria-valuenow={Math.round(w)} aria-valuetext={`${Math.round(w)} pixels wide`} style={{ left: w + 1 }} onPointerDown={hand} onPointerMove={hand} onPointerUp={hand} onPointerCancel={hand} onKeyDown={key}><i><Grip /></i></div></div>
      <div className="m-fits"><Btn onClick={() => setFits(true)}>It fits</Btn><p role="status" data-on={fits ? '' : undefined}>{fits ? 'Now this syringe is as large as a real one from a common brand, on your screen, too.' : ''}</p></div>
      <canvas ref={sv} className="m-real-s" role="img" aria-label="A syringe with 5 millilitres, as large as the card says" style={{ height: k * 86 }} />
    </div>
  );
}
const STATES = ['empty', 'line set', 'filled', 'too little', 'too much', 'wrong syringe', 'line ended'] as const;
export default function SizeLoop() {
  const phone = usePhone(), [size, setSize] = useState<Size>(5), [state, setState] = useState<(typeof STATES)[number]>('filled'), [kg, setKg] = useState(15.8), there = kg < 16, dose = size === 10 ? 6 : size * 0.8, big = phone ? 3.6 : 4,
    /* how deep the golden line lies in the drawing of this state (app/Sheet.tsx) */ other = state === 'wrong syringe', held = geo(!other ? size : size === 10 ? 5 : 10), line = big * (held.len + 3 - (other && size === 10 ? 5 : dose) * held.mm);
  const step = (v: number) => setKg((n) => Math.round((n + v) * 10) / 10);
  return (
    <section id="size" data-part="Sizes and states" className="c-sec m-deep">
      <p className="m-large">It doesn’t, until you show it once. Hold a bank card against your screen and pull the golden edge until both are the same width.</p>
      <Card />
      <p className="m-large">The syringe is one part in four sizes. Small in the list, large on the desk, real at home.</p>
      <div className="m-states mi mi-desk" data-tone="light" data-screen="parts">
        <div><Seg label="Size" value={String(size) as '5'} onChange={(v) => setSize(+v as Size)} options={[['1', '1 ml'], ['3', '3 ml'], ['5', '5 ml'], ['10', '10 ml']] as never} /><div className="m-kinds" role="group" aria-label="State">{STATES.map((s) => <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)}>{s}</button>)}</div></div>
        <div className="m-one"><div>{state !== 'empty' && state !== 'line ended' && <Tab ml={dose} tabIndex={-1} style={{ top: line }} />}<SyringeState size={size} state={state} k={big} /></div></div>
        <p>The number always stands beside the line, so nobody has to see gold.</p></div>
      <div className="m-rules"><div className="mi mi-home" data-tone="dark" data-screen="parts"><Act kind="answer">The lines meet</Act><Act kind="answer">They don’t</Act></div><p>Both answers look the same, so nothing pushes you towards yes.</p>
        <div className="mi mi-home m-kg" data-tone="dark" data-screen="parts"><Step sign="less" aria-label="0.1 kilograms less" go={() => { step(-0.1); }} /><Weigh small label="Weight in kilograms" value={kg} onValue={setKg} /><Step sign="more" aria-label="0.1 kilograms more" go={() => { step(0.1); }} /><span><svg width="150" height="10" aria-hidden="true"><g transform="translate(0 5)">{there ? <Line x0={0} x1={150} /> : <><Line x0={0} x1={26} /><Line x0={124} x1={150} /></>}</g></svg></span></div><p>The phone can take a line away. It can never set another one.</p></div>
    </section>
  );
}
