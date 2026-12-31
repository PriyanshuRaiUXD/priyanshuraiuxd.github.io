import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { usePhone } from '../../phone/when';
import { Btn, calmMotion, keep, useLoop, useVisible } from '../../ui/kit';
import { Here } from '../figma/Here';
import { Way } from '../tries';
import { Drum, level, moves, nano, type DrumHandle, type Ear } from './ear';
import { EarLine, frac, GOLD, HUE, GreyWords, MoveGrid, pads, useBox, useToneDrag } from './panes';
import { Own } from './Own';
import { turn, useToneWhile } from './tone';
import { NAMES, openVersion } from './Versions';

/* What version 6 can't show, and the answer to it: version 7 (2026, made for this
   page, never at ZEISS) is one chart with both ears in it. The large chart stands here for the first time on the
   page, and with it a new patient whose answer nobody has given yet. One good
   answer is the whole game. The drawing of an ear answers like the button below
   it, and with a mouse the line itself does, too. A finger on the chart moves
   the sound and never answers. What one is told stands where the question stood. */
const SIDES = ['Right ear', 'Left ear'] as const, SIGN = ['O', 'X'] as const, INK = [HUE.R, HUE.L] as const, ENLARGED = 'movement strongly enlarged';
/** this patient has it on the other side than the ear further up */
const ILL = 0, EARS: [Ear, Ear] = [{ off: -0.4, hill: [0.34, 0.17, 1.3], dip: [0.58, 0.07, 2.2], fluid: 23 }, { off: 0.9, hill: [0.27, 0.1, 2.6], dip: [0.7, 0.06, 2.4], fluid: 0 }];
const SAID = [['A new patient.', 'Which ear has the problem?'], ['Yes, the right ear.', 'Nothing to open, nothing to switch.'], ['The left ear is fine.', 'Its line lies in the grey.']] as const;

export function Seven() {
  /* the sixth gets its knot here, where the visitor reads what was wrong with it */
  const [row, , come] = useVisible<HTMLDivElement>(0.9), [six, setSix] = useState(false); useEffect(() => { if (!come) return; const id = window.setTimeout(() => setSix(true), 500); return () => window.clearTimeout(id); }, [come]);
  const phone = usePhone(), /** the ear that was looked at last */ [seen, setSeen] = useState<0 | 1 | null>(null), /** it has been found */ [found, setFound] = useState(false), /** the line under the mouse */ [near, setNear] = useState<0 | 1 | null>(null);
  const [see, on] = useVisible<HTMLDivElement>(0.3), tone = useToneWhile(on), ph = useRef(0), clock = useRef({ sum: 0, from: 0 }), drums = [useRef<DrumHandle>(null), useRef<DrumHandle>(null)] as const, ask = useRef<HTMLParagraphElement>(null), mouse = useRef(false);
  const [box, w, h] = useBox<HTMLDivElement>(), q = pads(w, h), f = frac(tone), W = w - q.l - q.r, H = h - q.t - q.b, X = (a: number) => q.l + a * W, Y = (v: number) => q.t + H - v * H, x = X(f), drag = useToneDrag(turn, q.l, q.r);
  useLoop(on && !calmMotion(), (_, dt) => { ph.current += dt * (4.5 + 9 * f); EARS.forEach((e, i) => drums[i]!.current?.show(Math.sin(ph.current) * moves(f, e) * 1.2)); });
  /* how long somebody looks until the right answer, also after a wrong one: only while they see it. It is the dot in the chart further down */
  useEffect(() => { if (!on || found) return; const c = clock.current; c.from = performance.now(); return () => { c.sum += (performance.now() - c.from) / 1000; c.from = 0; }; }, [on, found]);
  const pick = (i: 0 | 1) => {
    if (i === ILL && !found) { const c = clock.current; keep('zeiss.mine', c.sum + (c.from ? (performance.now() - c.from) / 1000 : 0)); setFound(true); } if (i !== ILL && !found) keep('zeiss.second', true); setSeen(i);
    /* whoever has scrolled past the question still sees the answer */
    const up = ask.current!.getBoundingClientRect().top - (phone ? 66 : 88); if (up < 0) window.scrollBy({ top: up, behavior: calmMotion() ? 'instant' : 'smooth' });
  };
  /** the line that is nearer to this point */
  const at = (e: MouseEvent | PointerEvent): 0 | 1 => { const b = box.current!.getBoundingClientRect(), a = Math.max(0, Math.min(1, (e.clientX - b.left - q.l) / (W || 1))), y = e.clientY - b.top, d = EARS.map((v) => Math.abs(Y(level(nano(a, v))) - y)); return d[0]! <= d[1]! ? 0 : 1; };
  const down = (e: PointerEvent<HTMLElement>) => { mouse.current = !phone && e.pointerType === 'mouse'; if (!mouse.current) drag.onPointerDown(e); };
  const move = (e: PointerEvent<HTMLElement>) => { if (phone || e.pointerType !== 'mouse') { drag.onPointerMove(e); return; } const n = at(e); if (n !== near) setNear(n); };
  return (
    <section id="seven" data-part="Version 7" className="c-sec z-seven">
      <div ref={row}><Way names={NAMES} at={7} tied={six ? 6 : 5} onAt={(n) => { if (n < 7) openVersion(n); }} label="All seven versions" /></div>
      <h2 className="k-h c-h">Version 6 shows one ear at a time.</h2>
      <p className="c-lead">And it opens on the picture, though I remember doctors saying they mostly read the charts. Version 7 is one chart with both ears in it. It is my own later step, from 2026, and was never at ZEISS.</p>
      <div ref={see}><div className="s-app">
        <p ref={ask} className="s-say k-h" aria-live="polite" data-told={seen === null ? undefined : ''}>{SAID[seen === null ? 0 : seen === ILL ? 1 : 2]!.map((s) => <span key={s}>{s} </span>)}</p>
        <Here slug="zeiss" at="seven" className="s-here"><div className="s-in">
          {SIDES.map((s, i) => <div key={s} className="s-ear" data-i={i} data-ill={seen === i && i === ILL ? '' : undefined} onClick={() => pick(i as 0 | 1)}><Drum ref={drums[i]} mirror={i === 1} on={on} ms={1100} unit={0.33} q={0.8} alt={`Eardrum of the ${s.toLowerCase()}, drawn`} />
            {!phone && <p className="s-note">{ENLARGED}</p>}<Btn size="s" aria-pressed={seen === i}><b style={{ color: i ? '#1d6aa5' : '#c0392b' }}>{SIGN[i]}</b>{s}</Btn></div>)}
          <div ref={box} className="s-chart" role="img" aria-label="A chart with both ears: how far each eardrum moves, from low to high sounds. The line of the right ear lies far below the grey of normal ears." onPointerDown={down} onPointerMove={move} onPointerLeave={() => setNear(null)} onClick={(e) => { if (mouse.current) pick(at(e)); }}>{w > 0 && <svg width={w} height={h} aria-hidden="true"><MoveGrid w={w} h={h} plain />
            {EARS.map((e, i) => <g key={i} className="s-line"><EarLine e={e} X={X} Y={Y} hue={INK[i]!} wide={seen === i ? 4 : near === i ? 3.4 : 2.2} /></g>)}
            <path d={`M${x} ${q.t}V${h - q.b}`} stroke={GOLD} strokeWidth="1.5" />{EARS.map((e, i) => { const y = Y(level(nano(f, e))); return i ? <g key={i}><circle cx={x} cy={y} r="8" fill="#0b0a09" /><path d={`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`} stroke={INK[1]} strokeWidth="2.2" /></g> : <circle key={i} cx={x} cy={y} r="5.5" fill="#0b0a09" stroke={INK[0]} strokeWidth="2.2" />; })}<GreyWords w={w} h={h} plain />
          </svg>}</div>
          {phone && <p className="s-note">{ENLARGED}</p>}
        </div></Here>
        <Own seven className="s-own" />
      </div></div>
    </section>
  );
}
