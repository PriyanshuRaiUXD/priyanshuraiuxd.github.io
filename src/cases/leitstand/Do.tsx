import { useEffect, useRef, useState } from 'react';
import { Btn, calmMotion, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { usePhone } from '../../phone/when';
import { clock, loadNight, night } from './data';
import { clamp, GOLD, INK, mix, smooth, Way, type P } from './pen';
import { at, type View } from './scene';
import { Src, tag, usePaint } from './use';

/* YOUR TURN. The screen suggests something, and it is wrong. The visitor can
   say no. Whatever they choose runs through the same small model. */
type K = 'wrong_restart_pumps' | 'right' | 'expert_alternative_shed_load' | 'nobody_acts';
const S0 = 6133, S1 = 11533, T0 = 66, T1 = 100, QUICK = 6893;
const ALL: [K, string, string, [string, string], short: string, small?: string][] = [
  ['wrong_restart_pumps', 'Restart the pumps', '96.5 °C', ['Each start gives you about 23 seconds of water. 96.5 °C at the hottest.', 'After each start the blocked sieve stops them again.'], 'restart'],
  ['right', 'Stop the feed, then switch to the clean sieve', '81.3 °C', ['81.3 °C at the hottest.', 'First the heat, then the repair.'], 'feed first', 'Afterwards the reactor is too cold, about 69 °C. The feed may start again when it is back at 80.'],
  ['expert_alternative_shed_load', 'Nobody is near the sieve. Close the product cooler.', '80.7 °C', ['80.7 °C. Your idea beats the suggestion.', 'Half the flow is easier for the sieve. In the model it holds for about 52 minutes.'], 'cooler'],
  ['nobody_acts', 'Wait', '97.0 °C', ['97.0 °C. The safety stop closes the feed at 90.', 'Until then the feed keeps running into the pot, and every drop makes heat.'], 'wait'],
];
/** the answers after a No, the best ones not first */
const ORDER = [3, 2, 1];
/** how each answer is drawn: length and gap in px, 0 = one unbroken line */
const DASH: Record<K, [number, number]> = { wrong_restart_pumps: [0, 0], right: [0, 0], expert_alternative_shed_load: [15, 7], nobody_acts: [0.1, 7] };
/** names at the end of the curves, from top to bottom, 21 px apart at least */
const NAMES = ['nobody_acts', 'wrong_restart_pumps', 'expert_alternative_shed_load', 'right'] as const;
/** the model runs slowly while things happen, then the hour after it */
const run = (t: number) => (t < 4.8 ? mix(S0, QUICK, t / 4.8) : mix(QUICK, S1, smooth(4.8, 7.4, t)));
const temp = (k: K, s: number) => { const q = night!.temp[k]!; let i = 0; while (i < q.length - 2 && q[i + 1]![0] <= s) i++; const [a, x] = q[i]!, [b, y] = q[i + 1]!; return mix(x, y, clamp((s - a) / (b - a))); };
/** what the events of a run mean for pumps, feed and cooler at a second */
function state(k: K, s: number) { let water = 0, feed = 1, half = 0; for (const [t, e] of night!.events[k]!) { if (t > s || t <= S0) continue; if (/START/.test(e)) water = 1; else if (/TRIP/.test(e)) water = 0; else if (/FEED_STOP|INTERLOCK/.test(e)) feed = 0; else if (/SHED/.test(e)) half = 1; } return { water, feed, half }; }

export function Do() {
  const phone = usePhone(), cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), heat = useRef<HTMLParagraphElement>(null), feed = useRef<HTMLParagraphElement>(null), cool = useRef<HTMLParagraphElement>(null), names = useRef<HTMLDivElement>(null), asked = useRef<string>('first'), [see, on] = useVisible<HTMLElement>(0.05), [ask, setAsk] = useState<'first' | 'no' | 'done'>('first'), [now, setNow] = useState<K | null>(null), [seen, setSeen] = useState<K[]>([]);
  const st = useRef({ k: null as K | null, t: 0, T: 0, ph: 0, fp: 0, water: 0, feed: 1, half: 0, seen: [] as K[], r: { x: 0, y: 0, w: 0, h: 0 }, l: new Loose(), pan: 0 });
  useEffect(() => { void loadNight(); }, []);
  asked.current = ask; const head = useRef<HTMLHeadingElement>(null), choose = (k: K) => { const s = st.current; if (ask !== 'done') requestAnimationFrame(() => head.current?.focus({ preventScroll: true })); s.k = k; s.t = calmMotion() ? 99 : 0; setNow(k); setAsk('done'); setSeen((x) => (s.seen = x.includes(k) ? x : [...x, k])); };

  usePaint(cv, on, (_, dt) => {
    const s = st.current, calm = calmMotion(), a = cv.current!.getBoundingClientRect(), b = box.current!.getBoundingClientRect(); s.r = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; if (s.k) s.t = Math.min(99, s.t + dt); const e = s.k ? state(s.k, run(s.t)) : { water: 0, feed: 1, half: 0 }, k = calm ? 1 : 1 - Math.exp(-dt * 14);
    s.water += (e.water - s.water) * k; s.feed += (e.feed - s.feed) * k; s.half += (e.half - s.half) * (calm ? 1 : 1 - Math.exp(-dt * 3)); s.pan += ((s.k === 'expert_alternative_shed_load' || (!s.k && asked.current === 'no') ? 1 : 0) - s.pan) * (calm ? 1 : 1 - Math.exp(-dt * 5)); if (!calm) { s.ph += dt * s.water * mix(1, 0.6, s.half); s.fp += dt * 0.55 * s.feed; s.T += dt; }
    return `${s.T.toFixed(3)}:${s.t.toFixed(2)}:${s.r.x | 0}:${s.r.y | 0}:${s.r.w | 0}:${s.r.h | 0}:${s.water}:${s.pan.toFixed(3)}`;
  }, (sc, W, H) => {
    const s = st.current, { h, n } = sc, S = phone ? 0.62 * (W / 390) : Math.min(1.12, H / 810) * 0.98, edge = phone ? W : W * 0.415, v: View = phone ? { z: S, x: W * 0.5 - (1690 + s.pan * 170) * S, y: 392 - 745 * S } : { z: S, x: edge * 0.5 - (1712 + s.pan * 112) * S, y: H - 20 - 752 * S };
    sc.plant(v, { a: 1, t: s.T * 0.8 }); sc.water(v, ['supply', 'jacket', 'jacket_out', 'condenser', 'back'], s.ph, s.water, 1, 2.8); sc.water(v, ['cooler'], s.ph, s.water * (1 - s.half), 1, 2.8); sc.water(v, ['feed'], s.fp, s.feed, 1, 2.8);
    /* the wheel of the product cooler */
    { const [x, y] = at(v, n.wheel_cooler), r = 15 * S, a = s.half * 7; s.l.clear(); for (let i = 0; i <= 24; i++) { const u = (i / 24) * 6.2832; if (i) s.l.line(x + r * Math.cos(u), y + r * Math.sin(u)); else s.l.move(x + r, y, 2.4); } for (let i = 0; i < 4; i++) { const u = a + i * 1.5708; s.l.move(x, y, 1.6).line(x + r * Math.cos(u), y + r * Math.sin(u)); } h.round(x, y, r + 3); h.free(s.l, { alpha: 1 }); }
    /* what runs into the pot, and the wheel, by name */
    { const [fx, fy] = at(v, [1440, phone ? 256 : 232]), e1 = feed.current!, e2 = cool.current!, wh = at(v, n.wheel_cooler), pa = smooth(0.4, 0.9, s.pan); tag(e1, 1 - pa, Math.max(phone ? 14 : 20, fx), fy); tag(e2, pa, wh[0] - 26 * S, wh[1] + 2, true); }
    if (phone) { h.erase([[0, 0], [W, 0], [W, 26], [0, 26]], undefined, [1, 1, 0, 0]); h.clear(0, 398, W, H); } else { h.clear(edge, -1, W, H + 1); h.erase([[edge - 90, 0], [edge, 0], [edge, H], [edge - 90, H]], undefined, [0, 1, 1, 0]); h.erase([[0, 60], [edge, 60], [edge, 130], [0, 130]], undefined, [1, 1, 0, 0]); h.clear(0, -1, edge, 60); }
    /* the temperature in the pot */
    const sec = s.k ? run(s.t) : S0, T = temp(s.k ?? 'nobody_acts', sec), e = heat.current!; { const [x, y] = at(v, [1600, 530]), tx = phone ? 14 : Math.max(20, x - 150 * S), ty = y + (phone ? 40 : 96) * S; e.style.transform = `translate(${tx}px,${ty}px)`; const w = `${T.toFixed(1)} °C`; if (e.firstChild!.textContent !== w) e.firstChild!.textContent = w; s.l.clear().move(x, y, 1).line(tx + 60, ty).dot(x, y, 4.6); h.free(s.l, { alpha: 0.8 }); }
    /* the hour after it, one line for every answer */
    const { r } = s, X = (q: number) => r.x + ((q - S0) / (S1 - S0)) * r.w, Y = (q: number) => r.y + r.h - ((q - T0) / (T1 - T0)) * r.h; for (const q of [70, 80, 90]) h.run([[r.x, Y(q)], [r.x + r.w, Y(q)]], 1, { alpha: q === 90 ? 0.6 : 0.26 }); for (let i = 0; i <= 3; i++) h.run([[X(S0 + i * 1800), r.y + r.h], [X(S0 + i * 1800), r.y + r.h + 6]], 1, { alpha: 0.5 });
    for (const k of s.seen) { const till = k === s.k ? sec : S1, q: P[] = []; for (let u = S0; u <= till; u += 60) q.push([X(u), Y(temp(k, u))]); if (q.length < 2) continue; const right = k === 'right', [dash, gap] = DASH[k]; if (!dash) h.run(q, right ? 3.4 : 2, { color: right ? GOLD : INK, over: right }); else { const w = new Way(q), l = s.l.clear(); for (let d = 0; d < w.long; d += dash + gap) { const c = w.piece(d / w.long, Math.min(1, (d + dash) / w.long)); c.forEach((p, i) => { if (i) l.line(p[0], p[1]); else l.move(p[0], p[1], dash < 1 ? 3 : 2); }); } h.free(l); } }
    /* and its name at the end, never two on each other */
    { let last = -99; NAMES.forEach((k, i) => { const e = names.current!.children[i] as HTMLElement, on = s.seen.includes(k) && (k !== s.k || sec > S1 - 240); let y = Y(temp(k, S1)) - r.y; if (on) { if (y - last < 21) y = last + 21; last = y; } e.style.opacity = on ? '1' : '0'; e.style.top = `${y}px`; }); }
    if (!s.seen.length) { /* nothing has happened yet */ } if (s.k) { s.l.clear().dot(X(sec), Y(T), 8); h.free(s.l, { color: s.k === 'right' ? GOLD : INK, over: true }); } else { s.l.clear().dot(r.x, Y(80.23), 8); h.free(s.l, { color: GOLD, over: true }); }
  });
  const y = (t: number) => `${(100 * (T1 - t)) / (T1 - T0)}%`, said = ALL.find((a) => a[0] === now);
  return (
    <section ref={see} id="do" data-part="Your turn" className="c-sec ls-do">
      <canvas ref={cv} role="img" aria-label="The reactor, cut open, with its stirrer. Beside it the temperature inside after your answer." />
      <p ref={heat} className="ls-heat k-num" aria-hidden="true" data-g=""><span>80.2 °C</span><small>in the reactor</small></p>
      <p ref={feed} className="ls-tag ls-two" aria-hidden="true" data-g=""><b>feed</b>the liquid that makes the heat</p><p ref={cool} className="ls-tag ls-two" aria-hidden="true" data-g=""><b>product cooler</b>takes half of the water</p>
      <div className="ls-do-r">
        <h2 ref={head} tabIndex={-1} className="k-h c-h">{ask === 'done' ? 'The pump was loud. The feed was urgent.' : 'Both pumps are down. What now?'}</h2>
        <div className="ls-do-m">
          {ask === 'first' && <><dl className="ls-sug"><p><small>03:42, the screen suggests</small>Pump A has failed. Restart the pumps.</p><dt>Fits</dt><dd>Both pumps have stopped.</dd><dt>Doesn’t fit</dt><dd>They stopped 31 seconds apart, and both drink from one sieve. Its value had been rising for 100 minutes.</dd><dt>Says nothing</dt><dd>The sieve reads 0. Without flow it always reads 0, blocked or clean.</dd></dl><p className="ls-do-w">No water cools the pot now, and the liquid that heats it keeps running in.</p><div className="ls-do-b"><Btn onClick={() => choose('wrong_restart_pumps')}>Do it</Btn><Btn quiet onClick={() => setAsk('no')}>No</Btn></div></>}
          {ask === 'no' && <div className="ls-says"><b>You said no. What do you do instead?</b><div className="ls-do-b ls-do-c">{ORDER.map((i) => ALL[i]!).map(([k, t], i) => <Btn key={k} quiet autoFocus={!i} onClick={() => choose(k)}>{t}</Btn>)}</div></div>}
          {ask === 'done' && <><div className="ls-says" aria-live="polite">{said && <><b>{said[3][0]}</b><p>{said[3][1]}{said[5] && <small>{said[5]}</small>}</p></>}</div><div className="ls-four" role="group" aria-label="Lay another answer over it">{ALL.map(([k, t, p]) => <button key={k} type="button" data-k={k} aria-pressed={seen.includes(k)} onClick={() => choose(k)}><i aria-hidden="true" /><span>{t}</span>{seen.includes(k) && <b className="k-num"><small>up to</small> {p}</b>}</button>)}</div></>}
        </div>
        <div ref={box} className="ls-chart" aria-hidden="true">{[70, 80, 90].map((t) => <span key={t} style={{ top: y(t) }}>{t} °C</span>)}<small style={{ top: y(90) }}>{phone ? 'safety stop' : 'the safety stop closes the feed'}</small>{[0, 1, 2, 3].map((i) => <em key={i} style={{ left: `${i * 33.33}%` }}>{clock(S0 + i * 1800)}</em>)}<div ref={names}>{NAMES.map((k) => { const a = ALL.find((q) => q[0] === k)!; return <b key={k} data-k={k}>{a[4]}</b>; })}</div></div>
      </div>
      <div className="ls-do-e">
        <p>With a right AI diagnosis, 20 students answered in about a minute. A wrong one more than doubled that.<small>Students in a simulator, not operators. That is why my screen shows the values first, asks, and suggests last. <Src to="https://publications.polymtl.ca/65821/1/2025_KarineUng.pdf">Ung, doctoral thesis, 2025</Src></small></p>
        <p>The chain behind the suggestion is written down in advance. In a real plant somebody has to build it and keep it right after every change.</p>
      </div>
    </section>
  );
}
