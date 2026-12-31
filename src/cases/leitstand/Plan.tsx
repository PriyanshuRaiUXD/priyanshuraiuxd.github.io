import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { Loose, paint, rgb, type Lines, type M } from '../../ui/lines';
import { usePhone } from '../../phone/when';
import file from './first-plan.svg?raw';
import { Four } from './Four';
import { clamp, smooth } from './pen';

/* THE FIRST PLAN. A piece of the old drawing lies on the page as it was, and the visitor does on it
   what the story ends with. The full sieve has no valves: the plan goes under water until two are put in.
   Black and blue lines = the file. Gold, the water and the open valves = added now. */
const OLD = file.replace(/<\/?svg[^>]*>|<style>[^]*?<\/style>/g, ''), WIDE = [23, 312, 540, 320] as const, SLIM = [124, 312, 204, 296] as const;
/** seconds: how long after the press the water comes, when it stands highest, how long it runs, and how fast it is gone */
const AFTER = 0.2, RISE = 2.3, RUN = 3.8, GONE = 0.45;
const SAY = ['The basket in the upper sieve, S-101 A, is full.', 'The water keeps coming. This sieve has no valve to shut.', 'The lower sieve has two valves. Put two in here, too.', 'One is still missing.', 'Shut. The water takes the lower way, and the basket can be cleaned.'];
/** left of the first and right of the last place everything is quiet */
const QUIET = [[146, 1], [168, 0], [310, 0], [334, 1]] as const;
const PLACE = [[203, 'Valve before the sieve'], [267, 'Valve after the sieve']] as const;

/* ── what runs: white dashes in the blue pipes, never across a sign of the plan ── */
type Pipe = number[][];
const UP: Pipe[] = [[[162, 425], [213, 425]], [[257, 425], [335, 425]]], LOW: Pipe[] = [[[162, 425], [190, 425], [190, 472]], [[190, 504], [190, 545], [213, 545]], [[257, 545], [280, 545], [280, 504]], [[280, 472], [280, 425], [335, 425]]];
const BOTH: Pipe[] = [[[300, 425], [300, 540], [335, 540]], [[395, 425], [410, 425]], [[395, 540], [410, 540]], [[450, 540], [480, 540], [480, 425]], [[450, 425], [540, 425], [540, 300]], [[540, 425], [540, 590], [580, 590]], [[20, 345], [63, 345]]];
function dashes(l: Loose, pipes: Pipe[], ph: number) {
  for (const q of pipes) { let c = 0; for (let i = 1; i < q.length; i++) { const [x, y] = q[i - 1] as [number, number], [X, Y] = q[i] as [number, number], n = Math.hypot(X - x, Y - y), a = (X - x) / n, b = (Y - y) / n; for (let s = (ph % 18) + Math.floor((c - 26) / 18) * 18; s < c + n; s += 18) { const from = Math.max(c, s) - c, to = Math.min(c + n, s + 8) - c; if (to > from) l.move(x + a * from, y + b * from, 1.6).line(x + a * to, y + b * to); } c += n; } }
  return l;
}
/* ── the water: fourteen streams, and a surface that comes up over the sheet. It leaves the words of the plan free ── */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, G = 420, FOOT = 632;
/** a round sign (x, y, radius) or the box around a word (left, top, right, bottom) */
type Dry = number[]; const hits = (b: Dry, x: number, y: number) => (b.length === 3 ? (x - b[0]!) ** 2 + (y - b[1]!) ** 2 < b[2]! ** 2 : x > b[0]! && x < b[2]! && y > b[1]! && y < b[3]!), level = (b: Dry, y: number) => (b.length === 3 ? Math.abs(y - b[1]!) < b[2]! + 5 : y > b[1]! - 5 && y < b[3]! + 5);
/** t = seconds since the sieve is open, x0 to x1 = the sheet from edge to edge. deep = what lies below the surface */
function flood(l: Loose, t: number, x0: number, x1: number, dry: Dry[], deep: boolean) {
  const top = FOOT - 166 * smooth(0.6, RISE, t) + 190 * smooth(RUN, RUN + GONE, t);
  const wave = (y0: number, k: number, from: number, to: number, fine: number, by: Dry[] = dry.filter((b) => level(b, y0))) => { const am = fine / (1 + k * 0.3); let last = false; for (let x = from; x <= to; x += 4) { const y = y0 + am * (Math.sin(x * 0.055 + t * 4.2 + k) + 0.6 * Math.sin(x * 0.123 - t * 5.1 + k * 2.3)), gap = (k > 0 && Math.sin(x * 0.037 + k * 2.4 + t * 0.9) + 0.7 * Math.sin(x * 0.019 - k * 1.7) > 1.02 - k * 0.012) || by.some((b) => hits(b, x, y)); if (last && !gap) l.line(x, y); else l.move(x, y, k ? 1.05 : 1.8); last = !gap; } };
  if (deep) { for (let k = 1, y0 = top + 5; y0 < FOOT + 3; k++, y0 += 5 + k * 0.4) wave(y0, k, x0, x1, 2.2); return l; }
  /* the open sieve is full to the brim */
  for (let k = 0; k < 13; k++) if (t < RUN) wave(390 + k * 6, k + 0.4, 217.5, 252.5, 1.6, []);
  for (let i = 0; i < 14; i++) {
    const side = (i - 6.5) / 6.5, a = 0.05 + 0.1 * rnd(i), wide = 1.8 - 0.5 * rnd(i + 40); let last = false;
    for (let s = 0; s < 1.6; s += 0.03) {
      const e = t - s - a; if (e < 0) break; if (e > RUN - 0.12) { last = false; continue; }
      const h = (19 + 11 * rnd(i + 20)) * (0.88 + 0.12 * Math.sin(e * 7 + i)) * smooth(0, 0.16, e + 0.05), v = Math.sqrt(2 * G * h), x = 235 + side * 16 + (side * 70 + 7 * Math.sin(e * 5 + i * 2)) * s, y = 386 - v * s + (G * s * s) / 2; if (y > top) break;
      const gap = (s > 0.55 && (e * 3.1 + i * 0.37) % 1 < 0.05 + 0.2 * smooth(0.6, 1.4, s)) || dry.some((b) => hits(b, x, y)); if (last && !gap) l.line(x, y); else l.move(x, y, wide * (1 - 0.3 * smooth(0.3, 1.1, s))); last = !gap;
    }
  }
  if (top < FOOT + 3) wave(top, 0, x0, x1, 2.2);
  return l;
}
/* ── the basket: a golden frame, its weave, and three quarters of slime ── */
const WEAVE = Array.from({ length: 5 }, (_, i) => `M${224 + i * 5.5} 389V461`).join('') + Array.from({ length: 12 }, (_, i) => `M220 ${395 + i * 6}H250`).join('');
/* in three layers: the lowest one slides out first */
const SLIME = [0, 1, 2].map((g) => Array.from({ length: 7 }, (_, j) => { const i = g * 7 + j, loose = i > 14 ? 1 : 0.15, y = 459.4 - i * 2.5, from = 221.6 + 9 * rnd(i) * loose, to = 248.4 - 9 * rnd(i + 9) * loose; let x = from, d = `M${from.toFixed(1)} ${y.toFixed(1)}`; for (let k = 0; x < to - 2; k++) { const w = Math.min(to - x, 3 + 5 * rnd(i * 13 + k)); d += `q${(w / 2).toFixed(1)} ${(3.6 * (rnd(i * 7 + k * 3) - 0.5)).toFixed(1)} ${w.toFixed(1)} ${(1.6 * (rnd(i + k * 5) - 0.5) - (k % 2 ? 0.3 : -0.3)).toFixed(1)}`; x += w; } return d; }).join(''));
const put = (L: Lines, id: string, l: Loose, m: M, color: [number, number, number], alpha = 1) => { if (!l.n || alpha <= 0) return; L.set(id, l.data, l.n, true); L.draw(id, { m, color, alpha, over: true }); }, BLUE = rgb('#1f5f8b'), WHITE = rgb('#ffffff');

export function Plan() {
  const phone = usePhone(), box = phone ? SLIM : WIDE, [see, on, ever] = useVisible<HTMLDivElement>(0.3), row = useRef<HTMLDivElement>(null), old = useRef<SVGGElement>(null), cv = useRef<HTMLCanvasElement>(null), sec = useRef<HTMLElement>(null), rings = useRef<(HTMLButtonElement | null)[]>([]), main = useRef<HTMLButtonElement>(null);
  const [inked, setInked] = useState(false), [wet, setWet] = useState(false), [tried, setTried] = useState(false), [has, setHas] = useState<[boolean, boolean]>([false, false]);
  const n = +has[0] + +has[1], step = wet ? 1 : !tried ? 0 : n === 2 ? 4 : n ? 3 : 2, st = useRef({ ph: 0, t0: -1e6, low: 0, step: 0, busy: false, dry: [] as Dry[], l: new Loose() }); st.current.step = step;

  /* the old plan draws itself once, in the order in which its lines stand in the file */
  useEffect(() => {
    if (!ever) return; const g = old.current!, [x, y, w, h] = box, all = [...g.children] as SVGGraphicsElement[], seen = all.filter((e) => { const b = e.getBBox(); return b.x <= x + w && b.x + b.width >= x && b.y <= y + h && b.y + b.height >= y; }), pen = seen.filter((e) => e.tagName !== 'text' && e.getAttribute('fill') !== '#222');
    st.current.dry = seen.flatMap((e): Dry[] => { const b = e.getBBox(); return e.matches('text.t') ? [[b.x - 3, b.y - 2, b.x + b.width + 3, b.y + b.height + 1]] : e.getAttribute('r') === '17' ? [[b.x + 17, b.y + 17, 18]] : []; });
    if (inked || calmMotion()) { setInked(true); return; }
    const runs = seen.map((e) => { const i = pen.indexOf(e); if (i < 0) return e.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 1600, duration: 300, fill: 'backwards' }); const delay = (i / pen.length) * 1200, dashed = getComputedStyle(e).strokeDasharray !== 'none'; if (dashed) return e.animate([{ opacity: 0 }, { opacity: 1 }], { delay, duration: 400, fill: 'backwards' }); e.setAttribute('pathLength', '1'); return e.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1, fillOpacity: 0 }, { fillOpacity: 1, offset: 0.3 }, { strokeDasharray: '1 1', strokeDashoffset: 0, fillOpacity: 1 }], { delay, duration: 400, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' }); });
    const id = window.setTimeout(() => setInked(true), 1700); return () => { window.clearTimeout(id); runs.forEach((r) => r.cancel()); };
  }, [ever]);                                                       // eslint-disable-line react-hooks/exhaustive-deps

  useLoop(on, (_, dt) => {
    const c = cv.current, s = st.current; if (!c) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d), calm = calmMotion(); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (!calm) s.ph += dt * 40; const t = calm ? (s.step === 1 ? 3 : 99) : (performance.now() - s.t0) / 1000; s.low = calm ? +(s.step === 4) : clamp(s.low + (s.step === 4 ? dt : -dt) / 0.3);
    paint(c, (L, w) => { const k = w / box[2], m: M = [k, 0, 0, k, -box[0] * k, -box[1] * k]; if (inked) { put(L, 'plan~a', dashes(s.l.clear(), BOTH, s.ph), m, WHITE); put(L, 'plan~u', dashes(s.l.clear(), UP, s.ph), m, WHITE, 1 - s.low); put(L, 'plan~l', dashes(s.l.clear(), LOW, s.ph), m, WHITE, s.low); } if (t > 0 && t < RUN + GONE) for (const deep of [true, false]) put(L, deep ? 'plan~d' : 'plan~w', flood(s.l.clear(), t, box[0], box[0] + box[2], s.dry, deep), m, BLUE, (deep ? 0.55 : 0.94) * (1 - smooth(RUN, RUN + GONE, t))); });
  });

  /* ── hands ── */
  /* what had the focus may be gone in the next state: it moves on in the same moment as the new state stands */
  const aim = useRef<(() => HTMLElement | null | undefined) | null>(null), follow = (f: () => HTMLElement | null | undefined) => { if (sec.current?.contains(document.activeElement)) aim.current = f; };
  useLayoutEffect(() => { const f = aim.current; aim.current = null; f?.()?.focus({ preventScroll: true }); });
  useEffect(() => { if (!wet || calmMotion()) return; st.current.t0 = performance.now() + AFTER * 1000; const id = window.setTimeout(back, (AFTER + RUN) * 1000); return () => window.clearTimeout(id); }, [wet]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => { setWet(false); setTried(true); follow(() => rings.current[0]); };
  /* first the whole sheet comes into the window, then something happens on it */
  const bring = (then?: () => void) => {
    const line = phone ? 64 : 74, /* on a narrow window the bar of the project lies at the bottom */ foot = !phone && innerWidth <= 1080 ? 66 : 6, way = () => { const t = see.current?.getBoundingClientRect().top ?? line, low = (row.current?.getBoundingClientRect().bottom ?? 0) + foot - innerHeight; return t < line ? t - line : Math.max(0, Math.min(low, t - line)); }, d = way(); if (Math.abs(d) < 2) { then?.(); return; }
    window.scrollTo({ top: scrollY + d, behavior: calmMotion() ? 'instant' : 'smooth' }); if (calmMotion()) { then?.(); return; } const t0 = performance.now(); let last = NaN, still = 0; const look = () => { still = scrollY === last ? still + 1 : 0; last = scrollY; if (Math.abs(way()) < 2 || still > 14 || performance.now() - t0 > 1500) then?.(); else requestAnimationFrame(look); }; requestAnimationFrame(look);
  };
  const press = () => { const s = st.current; if (step === 1) { if (calmMotion()) back(); return; } if (s.busy) return; old.current!.getAnimations({ subtree: true }).forEach((a) => a.finish()); setInked(true); if (step === 4) { setHas([false, false]); setTried(false); return; } s.busy = true; bring(() => { s.busy = false; setWet(true); }); };
  const valve = (i: 0 | 1) => { const q: [boolean, boolean] = [has[0], has[1]]; q[i] = !q[i]; setHas(q); if (q[i]) follow(() => (q[0] && q[1] ? main.current : rings.current[1 - i])); };
  return (
    <section ref={sec} id="plan" data-part="First plan" className="c-sec ls-first" data-step={step} data-inked={inked ? '' : undefined}>
      <h2 className="k-h c-h">On the first plan, nobody could clean this sieve.</h2>
      <p className="c-lead">This is a piece of that plan, as it was. The full basket could not come out while the water runs, because this sieve has no valves. A check found that, and the plant on this page was drawn with them.</p>
      <div ref={see} className="ls-f-sheet">
        <svg className="ls-f-old" viewBox={box.join(' ')} role="img" aria-label="A piece of the first plan of the plant: the tower, two sieves one above the other, two pumps and the pipes between them. The lower sieve, the spare, has a valve before and after it. The upper one has none."><g ref={old} data-wait={ever ? undefined : ''} dangerouslySetInnerHTML={{ __html: OLD }} /><rect className="ls-f-in" x="216" y="386" width="38" height="78" /></svg>
        {/* what is not a sieve steps back */}
        <svg className="ls-f-quiet" viewBox={box.join(' ')} aria-hidden="true"><defs><linearGradient id="ls-f-g" gradientUnits="userSpaceOnUse" x1="0" x2="600" y1="0" y2="0">{QUIET.map(([x, a]) => <stop key={x} offset={x / 600} stopColor="#fff" stopOpacity={a} />)}</linearGradient></defs><path fill="url(#ls-f-g)" d="M0 300H600V650H0Z" /><path stroke="#fff" strokeWidth="3" d="M176 380L180 422M300 373V422" /><circle cx="174" cy="362" r="18" fill="#fff" /><circle cx="300" cy="355" r="18" fill="#fff" /></svg>
        <canvas ref={cv} aria-hidden="true" />
        <svg className="ls-f-new" viewBox={box.join(' ')} aria-hidden="true">
          <path className="ls-f-veil" d="M191 425H215M255 425H279M205 423V345L220 338M265 423V345L250 338" />
          <path className="ls-f-legs" pathLength="1" d="M218.500 331H197V404L185 416V425" /><path className="ls-f-legs" pathLength="1" d="M251.500 331H275V404L287 416V425" />
          <path className="ls-f-spare" d="M182 474h16L182 502h16ZM272 474h16L272 502h16Z" />
          <path className="ls-f-look" d="M182 474h16L182 502h16ZM272 474h16L272 502h16Z" />
          <g className="ls-f-basket"><path d="M226 389V386A9 3.500 0 0 1 244 386V389" /><rect x="220" y="389" width="30" height="72" /><path className="ls-f-fine" d={WEAVE} />{SLIME.map((d, i) => <path key={i} className="ls-f-slime" d={d} />)}</g>
          {PLACE.map(([x], i) => <g key={x} className="ls-f-valve" data-in={has[i] ? '' : undefined}><circle className="ls-f-edge" cx={x} cy="425" r="13.500" /><circle cx={x} cy="425" r="13.500" /><path className="ls-f-ghost" d={`M${x - 9} 418.500V431.500L${x + 9} 418.500V431.500Z`} /><path d={`M${x - 9} 418.500V431.500L${x + 9} 418.500V431.500Z`} /></g>)}
        </svg>
        {step === 0 && <button type="button" className="ls-f-pull" tabIndex={-1} aria-hidden="true" style={{ left: `${((235 - box[0]) / box[2]) * 100}%`, top: `${((425 - box[1]) / box[3]) * 100}%` }} onClick={() => { main.current?.focus({ preventScroll: true }); press(); }} />}
        {step > 1 && PLACE.map(([x, name], i) => <button key={x} ref={(e) => { rings.current[i] = e; }} type="button" className="ls-f-ring" aria-label={name} aria-pressed={has[i]} data-i={i} style={{ width: `max(44px, ${3100 / box[2]}%)`, left: `${((x - box[0]) / box[2]) * 100}%`, top: `${((425 - box[1]) / box[3]) * 100}%` }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) bring(); }} onClick={() => valve(i as 0 | 1)} />)}
      </div>
      <div ref={row} className="ls-f-row"><p className="k-h" aria-live="polite">{SAY[step]}</p>{(step < 2 || step === 4) && <button ref={main} type="button" className="k-btn" aria-disabled={step === 1 && !calmMotion()} onClick={press}>{step === 4 ? 'Once more' : step === 1 && calmMotion() ? 'Put it back' : 'Take the basket out'}</button>}</div>
      <Four show={step === 4} on={on} ready={inked} paper={see} />
      <p className="c-small ls-f-note" aria-live="polite">{step === 4 ? <span>The same check found two more mistakes. The gauge PDI 101 watched only the upper sieve, so it gets new legs. And the safety stop used the same thermometer as the control: if that one fails, both are wrong.</span> : 'Black and blue lines: the first plan. Gold, the water and the open valves: added now.'}</p>
    </section>
  );
}
