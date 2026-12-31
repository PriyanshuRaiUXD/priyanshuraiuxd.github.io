import { memo, type CSSProperties, type ReactNode } from 'react';
import { answer, learned, RING, type State, type Store } from './state';
import { B, CHOICE, say, say4, SPAN } from './tries';
import { is, Press } from './parts';

/* THE STRIP BELOW THE PLAN: what becomes of the date in the world outside. A dial, a telephone, a crane, on one ground line.
   It has the same scale of days as the rows above it, so the telephone rings exactly below its day and the crane stops exactly below the line. Everything follows from the state, nothing here has a clock. */

/* ── the engravings, cut by rule ───────────────────────────────────────── */
const each = (n: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => f(i)).join(''), r1 = (v: number) => Math.round(v * 10) / 10;
/** a little uneven, like cut by hand: 0..1 */ const hand = (i: number) => 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1);
/** parallel strokes in a box, lying or upright */ const rule = (x: number, y: number, w: number, h: number, step: number, up = false, k = 0.12) => each((up ? w : h) / step, (i) => (up ? `M${r1(x + (i + 0.5) * step)} ${y}v${r1(h * (1 - k * hand(i)))}` : `M${x} ${r1(y + (i + 0.5) * step)}h${r1(w * (1 - k * hand(i)))}`));
const Art = ({ box, k, children, ...p }: { /** units */ box: [x: number, y: number, w: number, h: number]; k: number; children: ReactNode; className?: string; style?: CSSProperties }) => <svg width={box[2] * k} height={box[3] * k} viewBox={box.join(' ')} aria-hidden="true" {...p}>{children}</svg>;

/** half a turn of marks. `at` 0..1 is where the needle points */
export const Dial = memo(function Dial({ r, at }: { r: number; at: number }) {
  const P = (a: number, k: number) => `${r1(-Math.cos(a * Math.PI) * k)} ${r1(-Math.sin(a * Math.PI) * k)}`, arc = (k: number) => `M${P(0, k)}A${k} ${k} 0 0 1 ${P(1, k)}`, big = r > 60;
  return <Art k={1} box={[-r - 10, -r - 10, 2 * r + 24, r + 16]}>
    <path d={`${arc(r)}V4H${-r}V0`} /><path className="np-fine" d={`${arc(r - (big ? 22 : 12))}${arc(r - (big ? 25 : 14))}${rule(-r + 3, 0, 2 * r - 6, 5, 2)}` + each(big ? 46 : 26, (i) => { const a = 0.4 + (i / (big ? 46 : 26)) * 0.6; return `M${P(a, r + 1.5)}L${P(a, r + 2 + (big ? 7 : 4) * Math.min(1, (a - 0.4) * 5) * (0.6 + 0.4 * hand(i)))}`; })} />
    <path d={each(big ? 21 : 11, (i) => { const n = big ? 20 : 10; return `M${P(i / n, r)}L${P(i / n, r - (i % (n / 4) ? (big ? 9 : 5) : big ? 16 : 9))}`; })} />
    <g className="np-needle" style={{ rotate: `${at * 180 - 90}deg` }}><path className="np-full" d={`M${big ? -3.4 : -2.4} 0L-.5 ${-r + (big ? 27 : 15)}h1L${big ? 3.4 : 2.4} 0Z`} /></g><circle className="np-full" r={big ? 8 : 5} /><circle className="np-dot" r={big ? 2.6 : 1.6} />
  </Art>;
});
const BODY = 'M22 108C24 84 38 64 56 50H108C126 64 140 84 142 108Z', EAR = 'M12 34C8 20 14 8 30 7H134C150 8 156 20 152 34L150 41H122L120 33C118 25 112 22 104 22H60C52 22 46 25 44 33L42 41H14Z';
/** a desk telephone. It rings on the day somebody calls */
export const Ring = memo(function Ring({ k }: { k: number }) {
  const step = 0.028 / k, side = (t: number) => `M${r1(56 + 52 * t)} 50C${r1(38 + 88 * t)} 64 ${r1(24 + 116 * t)} 84 ${r1(22 + 120 * t)} 107`;
  return <Art k={k} box={[-20, -8, 204, 122]}>
    <path className="np-calls" d="M6 6l-11-8M0 18l-15-4M0 31l-15 2M158 6l11-8M164 18l15-4M164 31l15 2" />
    <g className="np-shake"><path className="np-line-only" d="M18 41q-8 4 0 8t0 8 0 8 0 8 0 8 0 8 6 8" />
      <path d={BODY} /><path className="np-fine" d={each(0.4 / step, (i) => side(1 - i * step * (1 + i * step * 0.9))) + each(0.12 / step, (i) => side((i + 1) * step))} />
      <path d="M52 52L49 35H59L64 45H100L105 35H115L112 52Z" /><path className="np-fine" d={rule(64, 45, 38, 7, 2 / k)} />
      <circle cx="82" cy="81" r="25" /><path className="np-fine" d={each(26, (i) => { const a = -1 + i * 0.1; return `M${r1(82 + 25 * Math.cos(a))} ${r1(81 + 25 * Math.sin(a))}l${r1(3.6 * Math.cos(a))} ${r1(3.6 * Math.sin(a))}`; })} />
      {Array.from({ length: 10 }, (_, i) => { const a = 1.75 + i * 0.52; return <circle key={i} cx={r1(82 + 17.5 * Math.cos(a))} cy={r1(81 + 17.5 * Math.sin(a))} r="3.5" />; })}<circle cx="82" cy="81" r="9" /><circle className="np-full" cx="82" cy="81" r="2" /><path d="M99 93l7 5" />
      <path className="np-full" d="M18 108H146V112H18Z" />
      <g className="np-ear"><path d={EAR} /><path className="np-fine" d={each(7 * k, (i) => `M${40 - i * 2} ${r1(20.500 - (i * 1.9) / k)}h${r1(84 + i * 4 - 26 * hand(i))}`) + rule(134, 12, 16, 27, 2.4 / k, true) + rule(30, 24, 12, 16, 2.4 / k, true)} /><path d="M12.500 34H43M121 34H151.500" /></g></g>
  </Art>;
});
/** the jib between its foot and its tip, t = 0 at the tip */
const jib = (t: number, s: number): string => { const hw = 6.5 * Math.min(1, t * 6 + 0.2, (1 - t) * 7 + 0.3) * s; return `${r1(6 + 160 * t + 0.531 * hw)} ${r1(2 + 102 * t - 0.847 * hw)}`; };
/** a mobile crane, 300 x 170 units. Its tip is the point 0, 0, there the golden line runs over the pulley */
export const Crane = memo(function Crane({ k }: { k: number }) {
  const lace = Math.round(9 + 9 * k), chord = (s: number) => `M${[0, 0.13, 0.87, 1].map((t) => jib(t, s)).join('L')}`, q = 2 / k;
  return <Art k={k} box={[-10, -10, 312, 176]} style={{ left: -10 * k, top: -10 * k }}>
    <path className="np-fine" d="M196 60L12-1M196 60L16 4M196 60L240 97" /><path className="np-line-only" d="M196 60L172 100M196 60L220 100M190 70H203" />
    <path className="np-line-only" d={`${chord(1)}${chord(-1)}`} /><path className="np-fine" d={`M${Array.from({ length: lace + 1 }, (_, i) => jib(0.06 + (0.88 * i) / lace, i % 2 ? 1 : -1)).join('L')}`} />
    <path d="M160 123V108L168 98H238L244 104V123Z" /><path className="np-fine" d={rule(182, 100, 44, 21, q * 1.3, true)} /><path className="np-full" d="M228 96H252V123H228Z" /><path className="np-lit" d={rule(230, 99, 20, 22, q * 2.4)} />
    <path d="M148 123V101L155 92H178V123Z" /><path d="M152.500 112V102L157.500 95.500H173V112Z" /><path className="np-fine" d="M156 111l12-15M162 111l10-13M150 116H176" />
    <circle cx="166" cy="106" r="4.500" className="np-full" />
    <path d="M124 128H288V141H124Z" /><path className="np-fine" d={rule(125, 128, 162, 12, q, false, 0.03)} /><path d="M182 123H222V128H182Z" />
    <path d="M254 141V106Q254 100 260 100H277Q282 100 284 105L290 122V141Z" /><path d="M264 119V105H276L281.500 119Z" /><path className="np-fine" d={`M267 118l9-12M272 118l6-8M258 104V139M284 126h5${rule(260, 124, 22, 15, q * 1.2)}`} />
    <path className="np-line-only" d="M130 141V160M206 141V160" /><path className="np-full" d="M122 160H138V163H122ZM198 160H214V163H198Z" />
    {[150, 178, 234, 268].map((x) => <g key={x} className="np-wheel" style={{ transformOrigin: `${x}px 150px` }}><circle className="np-full" cx={x} cy="150" r="12.500" /><circle cx={x} cy="150" r="7" /><path className="np-fine" d={each(3, (i) => { const a = i * 1.047, c = 6.500 * Math.cos(a), s = 6.500 * Math.sin(a); return `M${r1(x - c)} ${r1(150 - s)}L${r1(x + c)} ${r1(150 + s)}`; })} /><circle className="np-full" cx={x} cy="150" r="2.500" /></g>)}
    <path className="np-full" d="M12.500 1A6.500 6.500 0 1 1 -.5 1 6.500 6.500 0 1 1 12.500 1Z" /><circle className="np-dot" cx="6" cy="1" r="2" />
  </Art>;
});

/* ── where everything stands ───────────────────────────────────────────── */
/** the stage of the tries in the place it has. The plan above and the strip below measure with it, five weeks wide in all tries */
export function room(W: number, H: number) {
  const slim = W < 620, low = H < (slim ? 480 : 500), left = slim ? (W < 380 ? 94 : 98) : 112, top = slim ? (low ? 43 : 60) : low ? 54 : 80, tall = slim ? (low ? 18 : 24) : low ? 20 : 24, yb = top + 24 + 9 * tall, ground = H - (slim ? (low ? 104 : 112) : low ? 34 : 46);
  return { slim, low, left, w: (W - left - (slim ? 20 : 80)) / SPAN, top, tall, yb, ground, /** there the golden line ends and the rope begins */ tip: yb + (slim || low ? 10 : 16) };
}
const months = (l: number[], x: (i: number) => number, y: (v: number) => number) => `M${l.map((v, i) => `${r1(x(i))} ${r1(y(v))}`).join('L')}`;

export function World({ S, way, W, H, onChoose }: { S: State; way: Store; W: number; H: number; onChoose?: (answer: 'a' | 'b') => void }) {
  const M = room(W, H), { slim, low, left, w, yb, ground, tip } = M, v = S.v, x = (d: number) => left + d * w, me = learned(S), drop = ground - tip, hits = me.ticks.filter(Boolean).length;
  const said = v === 4 ? me.said : v === 1 && !S.w ? 0 : S.said, came = S.w && S.t !== 'learns' && S.d >= S.w.came ? S.w.came : 0, line = v === 4 ? me.line : S.said || 10, race = S.t === 'race', asks = v === 3 && (race || (!!S.w && S.d >= (slim ? S.end : S.said)));
  /* the crane, its hook and what hangs on it */
  const k = Math.max(0.1, drop / 163), crane = v === 4 || (v === 3 && !!S.w && S.d >= 4), hit = v === 4 && !!S.w && (S.t === 'learns' ? S.d >= SPAN && !!B.learns[S.runs - 1]![2] : S.d >= S.w.came), lift = 34 * k, floor = drop - 50, lying = hit && S.t !== 'learns' && S.d < S.said, rope = !crane || (v === 3 && !S.w) ? drop : hit ? floor - (lying ? 0 : lift) : v === 3 && S.d >= S.said ? drop * 0.62 : drop * 0.4;
  const R = Math.min(slim ? (v === 4 ? 36 : 50) : 92, drop + tip - yb - 14), cx = slim ? 20 + R : R, ringK = Math.min(slim ? 0.66 : 0.92, (ground - yb - 8) / 122), end = slim ? { textAlign: 'right' as const } : null;
  /* the race: six months, 50 to 85 of 100 */
  const X0 = slim ? 44 : 384, X1 = slim ? W - 62 : W - 160, y5 = H - (slim ? 96 : 118), y8 = slim ? 184 : low ? 46 : 84, px = (i: number) => X0 + ((X1 - X0) * i) / 5, py = (n: number) => y5 - ((y5 - y8) * (n - 50)) / 35, aw = slim ? W - 40 : 326, bh = slim ? (low ? 48 : 50) : low ? 40 : 44, qy = slim ? M.top + (low ? 54 : 62) : yb + (low ? 42 : 66);
  const spot = (i: number) => (race ? (slim ? [20, i * (bh + 8)] : [X0 - 42 - aw - 34, py(i ? 54 : 71) - bh / 2]) : [slim ? 20 : 0, qy + i * (bh + 8)]);
  return (
    <div className="np-world" data-slim={is(slim)} data-off={is(S.t === 'free')} style={{ '--line': `${x(line)}px`, '--W': `${W}px`, '--ms': S.quick ? '900ms' : '3000ms' } as CSSProperties}>
      {!race && <i className="np-ground" style={{ top: ground }} />}
      {S.w && !race && S.t !== 'learns' && S.d > 0 && <i className="np-today" data-end={is(S.d >= S.end)} style={{ left: x(Math.min(S.d, S.w.came)), top: S.d >= S.end ? ground - 9 : M.top + 24, height: S.d >= S.end ? 18 : ground - M.top - 24 }} />}
      {v < 4 && S.w && S.d > S.said && !race && <i className="np-over" style={{ left: x(S.said), top: ground + 1, width: (Math.min(S.d, S.w.came) - S.said) * w }} />}
      {v === 1 && S.w && <svg className="np-svg" aria-hidden="true" width={W} height={H}><path className="np-told" d={`M${x(S.said)} ${M.top + 22}V${ground}`} /></svg>}
      {/* the golden line goes on below the rows: a rope, as soon as the crane is there */}
      {v > 1 && !race && <div className="np-rope" data-asked={is(S.asks.Orion)} data-swings={is(v === 3 && !!S.w && S.d >= S.said)} style={{ top: tip, height: Math.max(0, rope) }}>
        {crane && <svg className="np-hook" width="24" height="26" viewBox="-12 0 24 26" aria-hidden="true"><path className="np-full" d="M-5 0H5V9H-5Z" /><path className="np-line-only" d="M0 9V13A5 5 0 1 1-5 18" /></svg>}
        {crane && <b className="np-load" data-on={is(hit)} style={{ width: slim ? 76 : 124 }}><svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0L8 14M50 0L92 14" /></svg>Orion</b>}
      </div>}
      {/* things rise out of the ground and go back into it. Only the crane comes on wheels */}
      <div className="np-things" hidden={race} style={{ top: yb, height: ground - yb }}><div>
        <div className="np-thing" data-on={is(v === 1 || v === 4)} style={{ left: cx - R - 10, top: ground - yb - R - 14 }}><Dial r={R} at={v === 4 ? hits / 10 : 0.85} />
          <p className="np-score" style={slim && !low && v === 4 ? { left: 8, bottom: R + 18 } : { left: 2 * R + (slim ? 20 : 32) }}>{v === 4 ? say4.dial(me.ticks) : '85/100'}{v < 4 && <small>{say.strong}</small>}</p></div>
        {!slim && <ol className="np-ticks np-thing" data-on={is(v === 4)} aria-hidden="true" style={{ left: 2 * R + 206, top: ground - yb - 38 }}>{Array.from({ length: 10 }, (_, i) => <li key={i} data-hit={is(me.ticks[i])} data-no={is(me.ticks[i] === 0)} />)}</ol>}
        <div className="np-thing" data-on={is(v === 2)} data-rings={is(v === 2 && !!S.w && S.d === RING && S.d < S.end)} data-rang={is(v === 2 && !!S.w && S.d >= RING)} style={{ left: x(RING - 0.5) - 102 * ringK, top: ground - yb - 120 * ringK }}><Ring k={ringK} /></div>
        <div className="np-crane" data-on={is(crane)} data-slim={is(slim)} style={{ top: tip - yb }}><div><Crane k={k} /></div></div>
      </div></div>
      {!race && said > 0 && <span className="np-date" style={{ top: ground + (slim ? 7 : 9), ...(slim ? { right: W - Math.min(W - 16, x(said) + (v === 4 ? 24 : 0)) } : v === 4 ? { left: x(said) - 6 } : { right: W - x(said) }), ...end }}>{say.said(said)}</span>}
      {!race && came > 0 && <span className="np-date" data-came="" style={{ top: ground + (slim ? 27 : 9), ...(slim ? { right: W - Math.min(W - 16, x(came) + 24) } : came < said ? { right: W - x(came) } : { left: x(came) - 6 }), ...end }}>{say.came(came)}</span>}
      {race && <div className="np-race"><svg width={W} height={H} role="img" aria-label={`New dates that came true, of 100, month by month. ${CHOICE.a.button}: ${CHOICE.a.months.join(', ')}. ${CHOICE.b.button}: ${CHOICE.b.months.join(', ')}.`}>
        <path className="np-fine" d={`M${X0} ${H - 62}H${X1}${each(6, (i) => `M${r1(px(i))} ${H - 67}v10`)}`} />
        <g className="np-run"><path pathLength={1} className="np-r-ink" d={months(CHOICE.a.months, px, py)} />{CHOICE.a.months.map((n, i) => <circle key={i} className="np-full" cx={px(i)} cy={py(n)} r="5" style={{ animationDelay: `calc(var(--ms) * ${i / 5})` }} />)}</g>
        <g className="np-run np-line"><path pathLength={1} className="np-l-ink" d={months(CHOICE.b.months, px, py)} /><path pathLength={1} d={months(CHOICE.b.months, px, py)} /></g></svg>
        {[[CHOICE.a.months, 0], [CHOICE.b.months, 1]].map(([m], i) => [0, 5].map((j) => { const n = (m as number[])[j]!; return <b key={`${i}${j}`} data-late={is(j)} style={{ left: j ? X1 + 14 : X0 - 34, top: py(n) - 12 }}>{n}</b>; }))}
        <span data-late="" style={slim ? { right: 20, top: y8 - 34 } : { left: X1 + 14, top: y8 + 14, width: 130 }}>of 100 new dates came true</span><span style={{ right: W - X1, top: H - 50 }}>six months</span>
      </div>}
      {asks && <div className="np-asks" role="group" aria-label={CHOICE.ask}>{!race && <><i style={slim ? { top: M.top - 3, height: yb - M.top + 5 } : { display: 'none' }} /><h3 style={{ left: slim ? 20 : 0, right: slim ? 20 : undefined, top: slim ? M.top + 4 : yb + (low ? 8 : 24) }}>{CHOICE.ask}</h3></>}
        {(['a', 'b'] as const).map((c, i) => { const [bx, by] = spot(i) as [number, number]; return <Press key={c} kind={race && S.choice !== c ? 'line' : 'ink'} aria-pressed={race ? S.choice === c : undefined} data-gold={is(c === 'b')} style={{ width: aw + (race && !slim ? 34 : 0), minHeight: bh, transform: `translate(${r1(bx)}px,${r1(by)}px)` }} onClick={() => { way.press(answer(c)); onChoose?.(c); }}>{race && <i />}{CHOICE[c].button}</Press>; })}</div>}
    </div>
  );
}
