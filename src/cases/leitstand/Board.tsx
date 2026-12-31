import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { at as put, Into, Lockup, useAt, useBoard, useLine, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { forget, keep, kept } from '../../ui/kit';
import { clock, DARK, devAt, FIRST, GI, GOLDEN, loadNight, night, press } from './data';
import { clamp, smooth } from './pen';
import { air, fit } from './scene';
import { Lamps, usePaint } from './use';
import './board.css';

/* The golden line of the board gets 22 neighbours: the sky over the plant. The
   visitor pulls the moon, and the line does what the reading did that night. */
const F = fit(1440, 810), START = 1200, LINE = 346, UP = 54, TOLD = 4380, OVER = 6620, /** so that the moon stays in the window */ LAST = 6960;
const X = (s: number) => s / 5, R = 30, MY = 206;
export default function LeitstandBoard() {
  const e = useBoard(), here = useAt(), near = useNear(), bend = useLine(), w = worldOf('leitstand')!, cv = useRef<HTMLCanvasElement>(null), knob = useRef<HTMLDivElement>(null), face = useRef<HTMLParagraphElement>(null), rest = useRef<HTMLElement>(null), torn = useRef<HTMLElement>(null), gap = useRef<HTMLElement>(null), lamps = useRef(new Lamps());
  const first = kept<number>('ls.night') ?? START, [zone, setZone] = useState(0), [loose, setLoose] = useState(first > OVER), st = useRef({ s: first, u: 0, held: false, hot: 0, t: 0, ph: 0, still: 0, touched: first !== START, drawn: -1, dim: first > OVER ? 1 : 0 });
  useEffect(() => { void loadNight(); }, []);
  /** the line of the board, up to the moon. After it nothing is known yet */
  const line = useCallback((s: number) => { const n = night; if (!n) return; bend((x) => { const q = (x + 720) * 5; if (q <= s) return press(devAt(n, GOLDEN, q)) * UP; const d = press(devAt(n, GOLDEN, s)) * UP; return d * (1 - smooth(0, 34, x + 720 - X(s))); }); }, [bend]);
  const set = useCallback((v: number) => { const s = st.current; s.s = clamp(v, 0, LAST); s.touched = true; setZone(s.s < TOLD ? 0 : s.s < FIRST ? 1 : 2); if (s.s < OVER) setLoose(false); keep('ls.night', Math.max(kept<number>('ls.night') ?? 0, s.s)); }, []);
  const go = useCallback(() => { const s = st.current; s.held = false; if (s.s >= OVER) setLoose(true); }, []);
  usePaint(cv, near, (n, dt, T) => {
    const s = st.current; s.u = e.reduced ? 1 : Math.min(1, s.u + dt / 1.9); s.hot += ((s.held ? 1 : 0) - s.hot) * (e.reduced ? 1 : 1 - Math.exp(-dt * 16)); s.dim += ((loose ? 1 : 0) - s.dim) * (e.reduced ? 1 : 1 - Math.exp(-dt * 5)); if (!e.reduced && here && s.s < 6133) s.ph += dt * 0.8;
    /* once it swings a little, so that everybody sees what can be taken */
    if (here && !s.touched && !e.reduced) s.still += dt; const nod = s.still > 4 && s.still < 5.4 ? Math.sin(((s.still - 4) / 1.4) * Math.PI * 2) * 8 * (1 - (s.still - 4) / 1.4) : 0, now = clamp(s.s + nod * 5, 0, 7200) * smooth(0.25, 1, s.u); s.t = now;
    lamps.current.step(n, now, T, dt, (x) => x !== 'LI-302'); const x = X(now); if (now !== s.drawn) { s.drawn = now; line(now); const k = knob.current!, left = x > 1200, f = face.current!; k.style.transform = `translate(${x - 42}px,${MY - 42}px)`; f.style.transform = `translate(${left ? x - R - 14 : x + R + 14}px,${MY}px) translate(${left ? '-100%' : '0'},-50%)`; const b = n.event.filter((a) => a[0] <= now).length, t = clock(now); f.firstChild!.textContent = t; f.lastChild!.textContent = b ? `${b} ${b === 1 ? 'alarm' : 'alarms'}` : ''; rest.current!.style.transform = `translate(${x}px,0)`; rest.current!.style.width = `${1440 - x}px`; torn.current!.style.width = `${Math.max(0, x - X(DARK) - 2)}px`; gap.current!.style.transform = `translate(${x - 1}px,0)`; k.setAttribute('aria-valuenow', String(Math.round(now / 60))); k.setAttribute('aria-valuetext', `${t}, ${b ? `${b} alarms` : now >= TOLD ? 'a sieve should be cleaned, no alarm about it' : 'no alarm about it'}`); }
    return `${now.toFixed(1)}:${s.u.toFixed(3)}:${s.hot.toFixed(2)}:${s.dim.toFixed(2)}:${s.ph.toFixed(3)}:${[...lamps.current.lit.values()].reduce((a, b) => a + b, 0).toFixed(2)}`;
  }, (sc, W) => {
    const s = st.current, q = W / 1440, v = { z: F.whole.z * q, x: F.whole.x * q, y: F.whole.y * q }, f = { ...F, W: 1440 * q, H: 810 * q, whole: v, top: (LINE - GI * 10) * q, low: (LINE + 120) * q }, ka = air(f, 1);
    sc.rows(v, ka, { s: s.t, a: 0.62 * (1 - 0.5 * s.dim), px: () => 1 }); sc.mask(v); sc.plant(v, { u: smooth(0, 0.9, s.u), t: s.ph }); sc.water(v, ['supply', 'jacket', 'jacket_out', 'condenser', 'cooler', 'back'], s.ph, s.t < 6133 ? 1 : 0, 0.9 * smooth(0.8, 1, s.u), 2.8 * q); sc.lamps(v, lamps.current.lit, 1 - 0.35 * s.dim, q);
    sc.h.clear(76 * q, 688 * q, 330 * q, 766 * q); sc.moon(X(s.t) * q, MY * q, R * q, smooth(0.1, 0.6, s.u), s.hot);
    /* since when it had been leaving */
    if (s.dim > 0.01) { const x = X(523) * q; sc.h.run([[x, (LINE - 9) * q], [x, (LINE + 9) * q]], 2, { alpha: s.dim }); }
    if (s.t > TOLD) { const x = X(TOLD) * q, y = (LINE - 18) * q; sc.h.run([[x, y - 13 * q], [x, y + 13 * q]], 2, { alpha: smooth(TOLD, TOLD + 90, s.t) }); }
  });
  /* the board may be scaled: the hand is measured on the artboard */
  const pull = (v: PointerEvent<HTMLDivElement>) => { const s = st.current; if (v.type === 'pointerdown') { if (v.button) return; v.stopPropagation(); v.currentTarget.setPointerCapture(v.pointerId); s.held = true; } else if (!v.currentTarget.hasPointerCapture(v.pointerId)) return; const b = cv.current!.getBoundingClientRect(); set(((v.clientX - b.left) / b.width) * 7200); };
  const key = (v: KeyboardEvent) => { const d = { ArrowRight: 60, ArrowUp: 60, ArrowLeft: -60, ArrowDown: -60, PageUp: 600, PageDown: -600, Home: -9999, End: 9999 }[v.key]; if (!d) return; v.preventDefault(); v.stopPropagation(); const n = clamp(st.current.s + (e.reduced && Math.abs(d) === 60 ? d * 10 : d), 0, 7200); set(n); if (n >= OVER) setLoose(true); };
  useEffect(() => () => { if ((kept<number>('ls.night') ?? 0) < 60) forget('ls.night'); }, []);
  const T = loose ? ['This one. It moved first.', 'It had been leaving its row since nine minutes past two.'] : zone === 2 ? ['Forty alarms in ten minutes.', 'And before that, an hour and a half in which nobody was told.'] : ['Forty alarms. Which one matters?', zone === 1 ? 'Now somebody should clean a sieve. Nobody is told.' : 'Pull the moon through the night.'];
  return (
    <>
      <Lockup w={w} line="Concept, 2026, not tested" {...put(88, 64)} />
      {/* right of the moon nothing has happened yet: the line of the board goes on as dots */}
      <i ref={rest} className="ls-dots" aria-hidden="true" {...put(0, LINE - 6, 10, 12)} /><i ref={gap} className="ls-gap" aria-hidden="true" {...put(0, LINE - 130, 36, 260)} />
      {/* the sieve without flow: its zero says nothing, so the line is broken */}
      <i ref={torn} className="ls-torn" aria-hidden="true" {...put(X(DARK) + 1, LINE - 2, 0, 16)} />
      <div className="ls-b" data-portal="leitstand" {...put(0, 0, 1440, 810)}><canvas ref={cv} role="img" aria-label="A chemical plant at night, engraved. The sky above it is made of 23 lines, each one a reading of the plant. The golden one slowly leaves its row." /></div>
      <div className="ls-b-top" aria-live="polite" {...put(320, 78, 800)}><div key={T[0]}><h2 className="k-h b-q">{T[0]}</h2><p className="b-p">{T[1]}</p></div></div>
      <p ref={face} className="ls-b-t k-num" aria-hidden="true" {...put(0, 0)}><span>02:20</span><em /></p>
      <div ref={knob} className="ls-b-moon" data-drag-me="" data-grab="" role="slider" tabIndex={0} aria-label="Moon, the time of the night" aria-valuemin={0} aria-valuemax={116} aria-valuenow={20} onPointerDown={pull} onPointerMove={pull} onPointerUp={go} onPointerCancel={go} onKeyDown={key} {...put(0, 0)} />
      <Into slug="leitstand" {...put(88, 700)} />
      <p className="ls-own" {...put(88, 764, 340)}><span>A simulated plant, not a real accident</span></p>
    </>
  );
}
