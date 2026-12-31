import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { usePhone } from '../../phone/when';
import { Seg } from '../../ui/kit';
import { checkIban, type Lang } from './check';
import { Field } from './Kit';
import { IBAN, machine, SLOT, W3 } from './machine';
import { clamp, look, to, type Hand } from './pen';
import { camOf, goTo, Runner, useStage, type Now } from './stage';

/* EVERY POSITION. One machine, a real field and the line of code that makes the
   difference. The scroll stops at five positions that say something, the
   slider has all ten, and whoever types into the field moves it, too. */
const HINT = 'A German IBAN has 22 characters. Spaces are fine.', SHORT = IBAN.slice(0, 24);
const ALL: { k: string; p: string; code: (v: string) => string[]; is: string }[] = [
  { k: 'empty', p: 'No red, and no star without an explanation.', code: () => ['aria-required="true"'], is: 'A screen reader adds one word: required.' },
  { k: 'hover', p: 'Only a help for the mouse. It says nothing new.', code: () => ['input:hover { border-color: #1a1d21 }'], is: 'The line around the box gets darker, nothing else.' },
  { k: 'focus', p: 'The ring is 3 pixels thick and 2 pixels away. It must never be covered.', code: () => ['input:focus-visible {', '  outline: 3px solid;', '  outline-offset: 2px }'], is: 'The browser draws the ring where your typing goes.' },
  { k: 'filled', p: 'What you typed stays, also after an error.', code: (v) => [`value="${v}"`], is: 'Your spaces, too. The form takes them out for itself, not in front of you.' },
  { k: 'checking', p: 'Only when a server has to look something up.', code: () => ['<p role="status">Checking the IBAN</p>'], is: 'A line that is read out while you stay where you are.' },
  { k: 'error', p: 'Words, a symbol and a thicker line. Never only colour.', code: () => ['aria-invalid="true"', 'aria-describedby="iban-hint iban-error"'], is: 'The first says that it is wrong. The second ties hint and message to the box, so that both are read with it.' },
  { k: 'corrected', p: 'It says so, and a screen reader is told as well.', code: () => ['<p role="status">IBAN: Corrected</p>'], is: 'Read out at once. Nobody has to go and look for it.' },
  { k: 'optional', p: 'In words, not with a star.', code: () => ['<label>Phone number (optional)</label>'], is: 'The word is part of the name, so it is seen and heard.' },
  { k: 'read only', p: 'You can read it, reach it and copy it.', code: () => ['readonly'], is: 'The Tab key still stops here.' },
  { k: 'disabled', p: 'There is no such position. The Tab key jumps over it, and nobody hears why.', code: () => ['disabled'], is: 'Not used. If a field is not needed yet, it is not on the page yet.' },
], N = ALL.length;
const STOPS = [0, 2, 5, 6, 9], at = (i: number) => 0.04 + (i / (STOPS.length - 1)) * 0.92;
const VAL = ['', '', '', IBAN, IBAN, SHORT, IBAN, '', IBAN, ''];

export function States() {
  const phone = usePhone(), [{ i, v }, set] = useState({ i: 0, v: '' }), now = useRef({ i, v }), stop = useRef(0), shown = useRef(IBAN), bar = useRef<HTMLDivElement>(null), low = useRef<HTMLDivElement>(null), r = useRef(Object.fromEntries(['ring', 'err', 'row', 'cut', 'stat', 'tick', 'long', 'lock', 'edge', 'gone'].map((k) => [k, new Runner()])) as Record<string, Runner>), last = useRef('Checking the IBAN');
  now.current = { i, v }; if (v) shown.current = v; if (i === 4) last.current = 'Checking the IBAN'; if (i === 6) last.current = 'Corrected';
  const { sec, see, canvas } = useStage({
    plates: ['field'], rest: STOPS.map((_, k) => at(k)), onStep: (t) => { const k = Math.max(0, Math.min(STOPS.length - 1, Math.round(((t - 0.04) / 0.92) * (STOPS.length - 1)))); if (k !== stop.current) { stop.current = k; set({ i: STOPS[k]!, v: VAL[STOPS[k]!]! }); } },
    alive: (n) => { const q = r.current, { i: k, v: w } = now.current, g = (name: string, on: boolean, up = 0.32, down = 0.24) => q[name]!.to(on ? 1 : 0, n.dt, up, down, n.calm).toFixed(3); return [g('ring', k === 2, 0.26), g('err', k === 5, 0.4), g('row', w !== '', 0.5, 0.2), g('cut', k === 5, 0.16, 0.2), g('stat', k === 4 || k === 6), g('tick', k === 6, 0.4, 0.05), g('long', k === 7, 0.01, 0.01), g('lock', k === 8), g('edge', k === 1), g('gone', k === 9, 0.7, 0.5), k, w, n.blink && (k === 2 || k === 3) ? 'b' : ''].join(); },
    draw: (h: Hand, n: Now) => {
      const q = r.current, S = n.S, { i: k } = now.current, x = (name: string) => q[name]!.v, floor = ((low.current?.offsetTop || n.H - 66) - (n.phone ? (n.H < 700 ? 6 : 26) : 10) - n.oy) / S, top = (n.phone ? (n.H < 700 ? 132 : 200) : ((n.H < 500 ? 118 : 86) - n.oy) / S), z = n.phone ? (n.H < 700 ? 0.27 : 0.36) : Math.min(1.04, (floor - top) / 388), m = camOf(n, n.phone ? look([584, 1030], [195, n.H < 700 ? floor - 46 : (top + floor) / 2], z) : look([1078, 1026], [n.H < 500 ? 1180 : 1392, (top + floor) / 2], z)), gone = x('gone');
      const word = shown.current === SHORT ? IBAN : shown.current, chars = [...word].slice(0, 27).map((c, j) => ({ c, x: SLOT(j), a: clamp(x('row') * 32 - j) * (j >= 24 && word === IBAN ? 1 - x('cut') : 1) }));
      machine(h, m, { ring: x('ring'), err: x('err'), row: chars, status: x('stat'), statusText: last.current, tick: x('stat') > 0 && last.current === 'Corrected' ? x('tick') : 0, name: x('long') > 0.5 ? 'Phone number (optional)' : undefined, hintText: x('long') > 0.5 ? 'With area code. We only call if we have a question.' : undefined, locked: x('lock'), edge: 1 + 0.45 * x('edge'), grow: gone > 0 ? () => 1 - gone : undefined, none: gone > 0.02 ? ['shadow'] : [] });
      /* where you write: only when you can */
      if (k === 2 || k === 3 || k === 5) { const px = Math.max(1.6, Math.min(3.6, 3.6 * S * z)), len = now.current.v.length, c = len ? Math.min(888, SLOT(len - 1) + 33) : 26; h.gold([to(m, W3(24, 40, 85)), to(m, W3(890, 40, 85))], px); if (n.blink) h.gold([to(m, W3(c, 41, 85)), to(m, W3(c, 90, 85))], px * 0.9); }
    },
  });
  /** the slider: a position where the scroll stops takes the page along, the others stand between two stops */
  const go = (j: number) => { const k = Math.max(0, Math.min(N - 1, j)), s = STOPS.indexOf(k); set({ i: k, v: VAL[k]! }); if (s >= 0) { stop.current = s; goTo(sec.current, at(s), true); } };
  const type = (w: string) => set({ v: w, i: i === 5 ? (checkIban(w) ? 5 : 6) : w ? 3 : 2 });
  const drag = (e: PointerEvent<HTMLDivElement>) => { if (e.type === 'pointerdown') { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const b = bar.current!.getBoundingClientRect(), k = Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - b.left) / b.width) * N))); if (k !== now.current.i) go(k); };
  const key = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -N, End: N }[e.key]; if (d) { e.preventDefault(); go(i + d); } };
  const S = ALL[i]!, tel = i === 7, wrong = i === 5 ? checkIban(v) : null;
  return (
    <section ref={sec} id="states" data-part="Every position" className="kt-states">
      <div ref={see} className="kt-stage">
        <canvas ref={canvas} role="img" aria-label={`The text field as a machine, in the state: ${S.k}`} />
        <div className="kt-words"><div data-on="" data-side="" style={{ '--x': -632 } as CSSProperties}><h2 className="k-h c-h" data-size="m">Every state is a position of the machine.</h2><p>Move the slider, or type into the field.</p></div></div>
        <div ref={low} className="kt-both">
          <div>{i === 9 ? null : <Field key={tel ? 't' : 'i'} id={tel ? 'kt-tel' : 'kt-state'} label={tel ? 'Phone number' : 'IBAN'} optional={tel} hint={tel ? 'With area code. We only call if we have a question.' : HINT} value={v} onChange={tel ? (w) => set({ i, v: w }) : type} onFocus={() => { if (i < 2) set({ i: 2, v }); }} readOnly={i === 8} look={i === 1 ? 'hover' : i === 2 ? 'focus' : undefined} error={wrong ?? undefined} good={i === 6 ? <span><span className="k-hide">IBAN: </span>Corrected</span> : undefined} busy={i === 4 ? 'Checking the IBAN' : undefined} autoComplete="off" spellCheck={false} />}</div>
          <div className="kt-code"><p aria-live="polite"><b>{S.k[0]!.toUpperCase() + S.k.slice(1)}.</b> {S.p}</p><pre data-no={i === 9 ? '' : undefined}>{S.code(v).join('\n')}</pre><p>{S.is}</p></div>
        </div>
        <div ref={bar} className="kt-scale" style={{ '--v': i } as CSSProperties} onPointerDown={drag} onPointerMove={drag}><i /><ol aria-hidden="true">{ALL.map((s, k) => <li key={s.k} data-now={k === i ? '' : undefined} data-no={k === 9 ? '' : undefined}>{s.k}</li>)}</ol><div className="kt-knob" role="slider" tabIndex={0} aria-label="State of the field" aria-valuemin={1} aria-valuemax={N} aria-valuenow={i + 1} aria-valuetext={`${S.k}. ${S.p}`} onKeyDown={key} /></div>
      </div>
    </section>
  );
}

/* ── measures on the drawing, as an architect writes them, and the words ── */
const Dim = ({ x, a, b, t, side = 1 }: { x: number; a: number; b: number; t: string; side?: 1 | -1 }) => <g strokeWidth="1"><path d={`M${x} ${a}V${b}M${x - 5} ${a + 3.500}l10 -7M${x - 5} ${b + 3.500}l10 -7`} /><text className="num" x={x + 12 * side} y={(a + b) / 2 + 5.500} fontSize="16" textAnchor={side > 0 ? 'start' : 'end'} stroke="none">{t}</text></g>;
function Plan({ phone }: { phone: boolean }) {
  const k = phone ? 1.3 : 1.7, W = phone ? 342 : 1180, x0 = phone ? 46 : 250, w = phone ? 208 : 560, y = [0, 18 * 1.5, 4, 16 * 1.5, 8, 48].reduce<number[]>((s, v) => [...s, (s[s.length - 1] ?? 16) + v * k], []), [, lb, ht, hb, ft, fb] = y as [number, number, number, number, number, number], next = fb + 32 * k, g = 2 * k + 1.5 * k, xr = x0 + w + (phone ? 26 : 34);
  const L = (px: number, py: number, qx: number, qy: number) => <path d={`M${px} ${py}L${qx} ${qy}`} strokeWidth="1" opacity=".6" />;
  return <svg viewBox={`0 0 ${W} ${next + 22 * k + 12}`} role="img" aria-label="The field with its measures: 48 pixels high, focus ring 3 pixels thick and 2 pixels away, hint 16 pixels, text 18 pixels, label to hint 4, hint to field 8, field to field 32." fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    <text x={x0} y={lb - 8 * k} fontSize={18 * k} fontWeight="620" stroke="none">IBAN</text><text x={x0} y={hb - 7.5 * k} fontSize={16 * k} stroke="none">{phone ? 'Spaces are fine.' : 'A German IBAN has 22 characters.'}</text>
    <rect x={x0} y={ft} width={w} height={fb - ft} rx={6 * k} /><rect x={x0 - g} y={ft - g} width={w + 2 * g} height={fb - ft + 2 * g} rx={6 * k + g} strokeWidth={3 * k} /><path d={`M${x0 + 14 * k} ${fb - 13 * k}H${x0 + w - 14 * k}`} stroke="var(--gold)" strokeWidth="3.6" /><path d={`M${x0 + 16 * k} ${ft + 11 * k}V${fb - 13 * k}`} stroke="var(--gold)" strokeWidth="3.2" />
    <text x={x0} y={next + 15 * k} fontSize={18 * k} fontWeight="620" stroke="none" opacity=".5">{phone ? 'Next question' : 'How should we answer you?'}</text>
    <Dim x={xr} a={ft} b={fb} t={phone ? '48' : '48 px high, big enough for a thumb'} /><Dim x={xr} a={fb} b={next} t={phone ? '32' : '32 to the next question'} /><Dim x={x0 - (phone ? 18 : 34)} a={lb} b={ht} t="4" side={-1} /><Dim x={x0 - (phone ? 18 : 34)} a={hb} b={ft} t="8" side={-1} />
    {!phone && <>{L(x0 + 45 * k, lb - 16 * k, x0 + w - 60, lb - 16 * k)}<text x={x0 + w - 48} y={lb - 13 * k} fontSize="16" stroke="none" className="num">name and answer 18 px</text>{L(x0 + 254 * k, hb - 12 * k, xr - 4, hb - 12 * k)}<text x={xr + 8} y={hb - 9 * k} fontSize="16" stroke="none" className="num">hint 16 px</text>{L(x0 - g - 2, fb - 14, 150, fb + 34)}<text x="142" y={fb + 40} fontSize="16" stroke="none" className="num" textAnchor="end">ring 3 px,</text><text x="142" y={fb + 61} fontSize="16" stroke="none" className="num" textAnchor="end">2 px away</text></>}
  </svg>;
}
const PAIRS: [string, string, string][] = [
  ['Invalid email', 'Email address needs an @ sign, like name@example.org', 'In der E-Mail-Adresse fehlt das @-Zeichen. Beispiel: name@example.org'],
  ['Checksum failed', 'There is a typing mistake in the IBAN. Two digits may be swapped. Compare it with your bank card.', 'In der IBAN ist ein Tippfehler. Vielleicht sind zwei Ziffern vertauscht. Vergleichen Sie die Nummer mit Ihrer Bankkarte.'],
  ['File size exceeds limit', 'The photo is 8 MB. It must be smaller than 5 MB. Choose a smaller photo.', 'Das Foto hat 8 MB. Erlaubt sind Dateien unter 5 MB. Wählen Sie ein kleineres Foto.'],
];
export function Measures() {
  const phone = usePhone(), [l, setL] = useState<Lang>('en'), [open, setOpen] = useState([false, false, false]);
  return (
    <div id="measures" className="c-sec kt-measure">
      <h2 className="k-h c-h" data-size="m">A few measures hold it together.</h2>
      <figure><Plan phone={phone} /></figure>{phone && <p className="c-small">Name and answer 18 px, hint 16 px. The ring is 3 px thick and 2 px away.</p>}
      <p className="c-lead">The width fits the answer. The width is a hint, too.</p>
      <div className="kt-pairs">
        <header><h2 className="k-h c-h" data-size="m">The words are part of the kit. Turn them over.</h2><Seg label="Language of the messages" value={l} onChange={setL} options={[['en', 'English'], ['de', <span key="d" lang="de">Deutsch</span>]] as const} /></header>
        <ul>{PAIRS.map(([a, en, de], i) => <li key={a}><button type="button" className="kt-pair" aria-pressed={open[i]} aria-label={open[i] ? `Klartext: ${l === 'en' ? en : de}` : `The system says: ${a}. Turn over`} onClick={() => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))}><span aria-hidden="true"><b>{a}</b><small>The system says</small></span><span aria-hidden="true"><b lang={l}>{l === 'en' ? en : de}</b><small>Klartext</small></span></button></li>)}</ul>
        <small>In front stand typical words of systems. I wrote them, they are not quoted from one product.</small>
      </div>
    </div>
  );
}
