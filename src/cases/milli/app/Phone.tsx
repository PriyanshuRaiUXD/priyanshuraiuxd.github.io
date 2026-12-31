import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { calmMotion } from '../../../ui/kit';
import { dayOf, familyOf, first, homeOf, KIDS, n1, RULES, STORY } from './data';
import { Clock } from './Desk';
import { Act, clamp, Device, F, geo, Line, Marks, Scale, Step, swing, Syringe, useBox, useGlide, useLag, Waits, walk, Weigh } from './parts';
import { look, room, useAt, useRoom, type Face, type Room } from './state';

/* THE PHONE AT HOME, by night, dark. It asks for the one thing only home knows,
   the weight tonight, and then two people compare two lines. It can take the
   line away, it can never show another amount. The left half of the line comes
   from the pharmacy, the right half from the syringe in the hand. */

/** height of the golden line on the phone, px from its top */
export const phoneLine = (w: number, h: number) => { const u = w / 390; return 170 * u + 0.375 * (h - 303 * u); };
const SCALE: Face[] = ['weigh', 'help', 'far'], PAIR: Face[] = ['hold', 'again', 'see', 'given'], CALL = 'Call the pharmacy';

export function Phone({ at, onAt, ask, own = room, line, strip }: { at?: string; onAt?: (name: string) => void; ask?: boolean | string; own?: Room; line?: number; /** only this device can be seen: a stop shows the row of the desk above it */ strip?: boolean }) {
  const s = useRoom(own), [box, W, H] = useBox<HTMLDivElement>(), l = look(s), c = l.c, d = own.home, u = W / 390, y = line ?? phoneLine(W, H), k = 5.5 * u, name = first(s.who), her = l.k.he ? 'him' : 'her'; useAt(own, s, at, onAt);
  /* the needle swings first, then the scale makes room */
  const face = useLag(l.face, (a, b) => (SCALE.includes(a) && (PAIR.includes(b) || b === 'ended') ? 950 : 0)), kin = homeOf(s.who), size = l.size ?? 10, g = geo(size);
  const pair = PAIR.includes(face), lines = pair && l.line, lost = face === 'ended' || face === 'stop', mid = 223 * u;
  const hang = useGlide(Math.min(l.ml, 10)), full = useGlide(face === 'given' || lost ? 0 : hang, 600), held = c.own, mine = useGlide(face === 'given' || lost ? 0 : held, face === 'given' || lost ? 600 : 90);
  /* the real one is laid on the glass a moment after the place for it is there */
  const [laid, lay] = useState(false); useEffect(() => { if (lost) return; if (!pair) { lay(false); return; } const t = setTimeout(() => lay(true), calmMotion() ? 0 : 650); return () => clearTimeout(t); }, [pair, lost, s.who]); /* emptied, it goes into the drawer. The line stays */
  const [put, setPut] = useState(false); useEffect(() => { if (face !== 'given' || s.wrong) { setPut(false); return; } const t = setTimeout(() => setPut(true), 1500); return () => clearTimeout(t); }, [face, s.wrong]); const slide = useGlide(laid && !put ? 0 : 1, laid ? 520 : 1);
  /* two halves of one line. Closer than a quarter of a millilitre they close, before that nothing pulls them */
  const off = held - l.ml, near = Math.abs(off) < RULES.eye, fall = useGlide(near ? 0 : off, 160), left = useGlide(lines ? 1 : SCALE.includes(face) ? 0.5 : 0, lost ? 500 : 600, lost ? swing : undefined), right = useGlide(lines && laid && !s.broke ? 1 : 0, lost ? 500 : 600, lost ? swing : undefined), split = useGlide(near ? 0 : 5 * u, 160), broke = useGlide(s.broke ? 1 : 0, 500, swing);
  const xl = left <= 0.5 ? left * 2 * 108 * u : 108 * u + (left - 0.5) * 2 * (mid - split - 108 * u), x0 = (xl) * (1 - broke), yr = -fall * g.mm * k;
  const back = c.open && !['nobody', 'again', 'far'].includes(c.open), tab = typeof ask === 'string' ? ask : ask;
  const q = (t: ReactNode, long?: boolean) => <h2 key={face} tabIndex={-1} className="k-h" data-long={long ? '' : undefined}>{t}</h2>, note = (t: ReactNode) => <p key={`n${face}`} className="mi-say">{t}</p>, call = <Act kind="answer" onClick={d.call}>{CALL}</Act>;
  const said: Record<Face, ReactNode> = {
    sleep: null, none: <>{q('No line yet')}{note('The pharmacy sets it.')}</>, bin: <>{q('Throw the old syringe away', true)}{note('A new line is coming.')}</>,
    already: <>{q(`${n1(c.before?.ml ?? 0)} ml were given at ${c.before?.at}.`, true)}{note('Call the pharmacy before you give more.')}</>,
    weigh: q(`What does ${name} weigh tonight?`, true), far: q('That is far from last time. Type it again.', true), help: q(`Step on the scale with ${her}, then without ${her}.`, true), cant: q('Then there is no line tonight.', true),
    hold: q('Hold yours against it'), again: q('Empty it back and fill it up to your golden mark.', true), see: q('What do you see?'), given: <>{q(`Given, ${c.given?.at}`)}{note(<><b>{n1(c.given?.ml ?? 0)} ml</b><br />Every phone at home shows it.</>)}</>,
    ended: <>{q(`No line for ${n1(c.home ?? 0)} kg`)}{note(l.stop === 'grown' && l.grown ? <>{name} has grown.<br />Don’t give anything yet.</> : 'Don’t give anything yet.')}</>, stop: <>{q('Don’t give it.')}{note('The lines don’t meet.')}</>,
    call: <>{q('Calling the pharmacy on duty', true)}{note('They see what you see.')}</>, nobody: <>{q('Nobody answers.')}{note('Call 116 117, day and night.')}</>,
  };
  const foot: Partial<Record<Face, ReactNode>> = {
    weigh: <button type="button" className="mi-link" onClick={() => d.open('help')}>How do I weigh {her}?</button>, far: <button type="button" className="mi-link" onClick={() => d.open('help')}>How do I weigh {her}?</button>, help: <button type="button" className="mi-link" onClick={() => d.open('cant')}>I can’t weigh {her} now</button>,
    cant: call, already: call, ended: call, stop: call, call: <Act kind="answer" onClick={() => d.open(null)}>Hang up</Act>, nobody: <Act kind="answer" onClick={() => d.open(null)}>Back</Act>,
    ...Object.fromEntries((['hold', 'again'] as const).map((f) => [f, <><Act kind="answer" ask={!!ask && f === 'hold'} data-next="" onClick={d.meet}>The lines meet</Act><Act kind="answer" onClick={d.dont}>They don’t</Act></>])),
    see: <div className="mi-see" role="group" aria-label="What do you see?">{([['Mine is lower', -1], ['Mine is higher', 1], ['Another syringe', 0]] as const).map(([t, v]) => <button key={t} type="button" onClick={v ? d.see : d.end}><See v={v} />{t}</button>)}</div>,
  };
  /* where the thumb plate of the real one is */
  const seen = Math.max(4, Math.min((y - 170 * u) / k - (g.len - 11 - l.ml * g.mm) - 5, 13)), out = clamp(seen - 2.5 + (held - l.ml) * g.mm, 1.5, seen), plate = y - k * (g.len - 11 - l.ml * g.mm + 2.1 + out + 1), most = Math.min(size * 1.1, 10.8);
  const pull = useRef<[number, number] | null>(null), set = (v: number) => d.own(clamp(Math.round(v * 10) / 10, 0, most)), step = (v: number) => { const n = clamp(Math.round(((c.home ?? 0) + v) * 10) / 10, RULES.least, RULES.most), was = l.fits(c.home ?? 0); d.weigh(n, true); return was !== l.fits(n); };
  return (
    <Device {...{ box, w: W }} name="home" say={s.said} next="h2" data-face={face} label="Milli, the phone at home" style={{ '--u': `${u}px`, '--line': `${y}px` } as CSSProperties} onKeyDown={(e) => { if (e.key === 'Escape' && back) { e.preventDefault(); d.open(null); } }}>
      {W > 0 && <svg width={W} height={H} aria-hidden="true"><g transform={`translate(0 ${F(y)})`}>
        {SCALE.includes(face) && <g className="mi-weighs" data-gone={!SCALE.includes(l.face) ? '' : undefined}><Scale cx={195 * u} cy={0} z={u} kg={c.far ?? c.home ?? 0} /></g>}
        {(pair || ['none', 'bin', 'cant', 'already', 'call', 'nobody', 'ended', 'stop'].includes(face)) && !(pair && !l.ml) && <g key={`${s.who}${size}`} className="mi-in-x">
          {pair || lost ? <g className="mi-fades" data-off={lost ? '' : undefined}><Syringe size={size} k={k} hang={hang} fill={full} out={seen - 2.5} x={148 * u} /></g> : null}{!pair && <Syringe ghost size={size} k={k} hang={hang} fill={0} out={8} x={148 * u} />}
          {pair && <Syringe ghost size={size} k={k} hang={hang} fill={0} out={seen - 2.5} x={298 * u} />}{(pair || lost) && slide < 0.99 && <g className="mi-fades" data-off={lost ? '' : undefined}><g transform={`translate(${F(slide * 170 * u)} 0)`}><Syringe real size={size} k={k} hang={hang} fill={mine} out={out} x={298 * u} /></g></g>}</g>}
        <Line x0={0} x1={x0 + (near && left > 0.99 ? 1 : 0)} />{right > 0.01 && <Line x0={W - right * (W - mid - split)} x1={W} y={yr} />}
        {face === 'call' && <path className="mi-calls" d={`M0 0H${F(108 * u)}`} />}
        {pair && <><g key={`m${s.who}${size}`} className="mi-in-x"><Marks size={size} k={k} hang={hang} x={148 * u} /></g>{slide < 0.99 && <Marks size={size} k={k} hang={hang} x={298 * u + slide * 170 * u} />}</>}
      </g></svg>}
      <header className="mi-who">{back ? <><Step sign="back" aria-label="Back" onClick={() => d.open(null)} /></> : null}{kin.length > 1 && !back ? <span className="mi-kin" role="radiogroup" aria-label="Which child" onKeyDown={walk}>{kin.map((id) => <button key={id} type="button" role="radio" data-w="" aria-checked={id === s.who} tabIndex={id === s.who ? 0 : -1} onClick={() => own.desk.choose(id)}>{first(id)}</button>)}</span> : <b>{name}</b>}{!s.net && l.set && !back && <span className="mi-late">{kin.length > 1 ? '' : 'Line from '}{l.today === STORY.night[0] ? 'yesterday' : dayOf(STORY.desk[0])}, {c.setAt}</span>}<Clock t={l.clock} /></header>
      {strip && (l.stop === 'grown' || l.stop === 'light' || l.stop === 'meet') && <div className="mi-strip" data-tone="light"><Waits name={kin.length > 1 ? familyOf(kin) : `${KIDS[s.who].name}, ${KIDS[s.who].age}`} why={l.stop === 'meet' ? 'The lines don’t meet' : 'The line has ended'} tabIndex={-1} /></div>}
      <div className="mi-said" aria-live="off">{said[face]}</div>
      
      {(face === 'weigh' || face === 'far') && <div className="mi-ask"><Step sign="less" aria-label="0.1 kilograms less" disabled /><Weigh label={`Weight of ${name} tonight, in kilograms`} value={l.face === face ? null : c.home} onValue={d.weigh} write={face === 'far' ? undefined : l.k.tonight} ask={face === 'weigh' && l.face === face && tab} /><Step sign="more" aria-label="0.1 kilograms more" disabled /></div>}
      {face === 'help' && <Twice her={her} onDone={d.weigh} mia={s.who === 'mia'} kg={l.k.tonight} />}
      {(face === 'hold' || face === 'ended') && c.home !== null && <div className="mi-kg"><Weigh small label={`Weight of ${name} tonight, in kilograms`} value={c.home} onValue={d.weigh} /><Step sign="less" aria-label="0.1 kilograms less" go={() => step(-RULES.step)} /><Step sign="more" aria-label="0.1 kilograms more" go={() => step(RULES.step)} /></div>}
      {pair && face !== 'given' && <p className="mi-ml">{n1(l.ml)} ml</p>}{pair && face !== 'given' && <p className="mi-yours" data-off={laid ? '' : undefined}>Yours here</p>}
      {(face === 'hold' || face === 'again') && laid && <div className="mi-pull" role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Your syringe" aria-valuemin={0} aria-valuemax={most} aria-valuenow={held} aria-valuetext={`${n1(held)} millilitres`} style={{ left: 298 * u, top: Math.max(plate, 205 * u), '--w': `${F(g.ri * 1.45 * k)}px` } as CSSProperties}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); pull.current = [e.clientY, held]; }} onPointerMove={(e) => { if (pull.current) set(pull.current[1] - (e.clientY - pull.current[0]) / (g.mm * k)); }} onPointerUp={() => { pull.current = null; }} onPointerCancel={() => { pull.current = null; }}
        onKeyDown={(e) => { const v = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 0.5, PageDown: -0.5, Home: -99, End: 99 }[e.key]; if (v) { e.preventDefault(); set(held + v); } }}><svg viewBox="0 0 16 26"><path d="M2 8 8 1l6 7zM2 18l6 7 6-7z" /></svg></div>}
      <div className="mi-foot" key={`f${foot[face] ? face : ''}`}>{foot[face]}</div>
    </Device>
  );
}
/** the parent steps on with the child and without: the difference is worked out */
function Twice({ her, onDone, mia, kg }: { her: string; onDone: (kg: number) => void; mia: boolean; kg: number }) {
  const alone = STORY.withoutHer, [a, setA] = useState<number | null>(null), [b, setB] = useState<number | null>(null), v = a !== null && b !== null ? Math.round((a - b) * 10) / 10 : null;
  useEffect(() => { if (v === null || v < RULES.least) return; const t = setTimeout(() => onDone(v), 700); return () => clearTimeout(t); }, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="mi-twice"><div><Weigh label={`With ${her}, in kilograms`} value={a} onValue={setA} write={mia ? STORY.withHer : alone + kg} /><small>With {her}</small></div><div><Weigh label={`Without ${her}, in kilograms`} value={b} onValue={setB} write={alone} /><small>Without {her}</small></div><output>{v === null ? '' : v < RULES.least ? 'With has to be more than without.' : `makes ${n1(v)} kg`}</output></div>;
}
/** what one can see, as a small drawing */
const See = ({ v }: { v: -1 | 0 | 1 }) => <svg viewBox="0 0 72 64" aria-hidden="true"><path d={`M9 8h22M12 8v44h16V8M${v ? '41 8h22M44 8v44h16V8' : '38 8h30M42 8v44h22V8'}`} /><path className="mi-g" d={`M2 30h30M${v ? 40 : 38} ${30 - v * 13}h32`} /></svg>;
