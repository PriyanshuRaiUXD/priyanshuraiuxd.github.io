import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, Seg } from '../../ui/kit';
import { CELLS, hand, ways } from './machine';
import { clamp, curve, line, look, mix, smooth, to, type Cam, type Hand, type P } from './pen';
import { camOf, goTo, Runner, Say, spot, useStage, type Now } from './stage';

/* OTHER HANDS. A ride along the golden line, which is the floor here: a key and
   a line of braille. Then the drawing makes room for words: the same field as
   two screen readers say it, in two orders. Words, not sound. */
const STEP = [0, 0.27, 0.53], REST = [0.12, 0.42, 0.6, 0.84];
type Part = 'label' | 'state' | 'hint' | 'error' | 'value';
type Bit = [Part, string];
const NAME: Record<Part, string> = { label: 'name', state: 'kind and state', hint: 'hint', error: 'error', value: 'what you typed' };
const HINT = 'With area code. We only call if we have a question.', IB = 'A German IBAN has 22 characters. Spaces are fine.', ERR = 'Error: IBAN is 2 characters too short. Compare it with your bank card.', NUM = 'DE89 3704 0044 0532 0130';
const SAID: Record<'phone' | 'iban', { nv: Bit[]; vo: Bit[]; marks: [string, string] }> = {
  phone: { nv: [['label', 'Phone number (optional),'], ['state', 'edit,'], ['hint', HINT], ['value', 'blank']], vo: [['label', 'Phone number (optional),'], ['hint', HINT], ['state', 'edit text']], marks: ['from a published test', 'from a published test'] },
  iban: { nv: [['label', 'IBAN,'], ['state', 'edit, required, invalid entry,'], ['hint', IB], ['error', ERR], ['value', `selected ${NUM}`]], vo: [['value', `${NUM}, contents selected,`], ['label', 'IBAN,'], ['hint', IB], ['error', ERR], ['state', 'required, invalid data, edit text']], marks: ['put together from published tests', 'my reading, not checked'] },
};
type Which = 'phone' | 'iban';
const Z = 2.05, FLOOR = 742;
/* the ride: where key and braille display stand, and how deep their feet are on the plate */
const ride = (n: Now, t: number): Cam & { floor: number } => {
  const ph = n.phone, H = n.H / n.S, z = ph ? 1.5 : Z, floor = ph ? H - 200 : FLOOR, [p, q]: [P, number][] = ph ? [[[236, 526], 196], [[1010, 432], 236]] : [[[236, 526], 560], [[1130, 432], 690]], f = smooth(0.23, 0.33, t), foot: P = [mix(p![0][0], q![0][0], f), mix(p![0][1], q![0][1], f)];
  return { ...look(foot, [mix(p![1], q![1], f) - smooth(0.52, 0.575, t) * (ph ? 420 : 1500), floor], z), floor };
};

/* 65 shops as keys seen from above: 20 answer, the others are only a place where a key should be */
const SHOPS = 'In a 2025 test, only 20 of 65 big German online shops worked with the keyboard.', WHO = 'Android phones with Chrome, March and April 2025, before the law started. Aktion Mensch, Google and partners.';
const Shops = () => <svg viewBox="-1 -1 443 170" aria-hidden="true" fill="none" stroke="currentColor">{Array.from({ length: 65 }, (_, i) => { const x = (i % 13) * 34, y = Math.floor(i / 13) * 34, ok = i < 20; return ok ? <g key={i} strokeWidth="1.4"><rect x={x} y={y} width="28" height="28" rx="5" /><rect x={x + 4.5} y={y + 3} width="19" height="18" rx="3.5" strokeWidth="1" /><path d={`M${x + 8} ${y + 7.500}h12M${x + 8} ${y + 10.500}h9M${x + 8} ${y + 13.500}h6`} strokeWidth=".8" /></g> : <rect key={i} x={x} y={y} width="28" height="28" rx="5" strokeWidth="1" strokeDasharray="2.500 3.500" opacity=".6" />; })}</svg>;

export function Hands() {
  const phone = usePhone(), [step, setStep] = useState(0), [auto, setAuto] = useState<[Which, number]>(['phone', 2]), [tag, setTag] = useState(-1), [voice, setVoice] = useState(false), [own, setOwn] = useState<{ w: Which; p: Part } | null>(null), box = useRef<HTMLDivElement>(null), place = useRef(0), r = useRef({ glow: new Runner(1), was: '' });
  const which = own?.w ?? auto[0], order = SAID[which].nv, now: Part = own?.p ?? order[Math.min(order.length - 1, auto[1])]![0], st = useRef({ which, now, voice }); st.current = { which, now, voice };
  const { sec, see, canvas } = useStage({
    plates: ['ways', 'hand'], rest: REST, onStep: (t) => { place.current = t; let k = 0; STEP.forEach((s, i) => { if (t >= s) k = i; }); setStep(k); const w: Which = t < 0.7 ? 'phone' : 'iban', i = w === 'phone' ? 2 : Math.floor(line(0.73, 0.98, t) * 0.999 * 5); setAuto((a) => (a[0] === w && a[1] === i ? a : [w, i])); if (t < 0.5) setOwn(null); setTag(t > 0.03 && t < 0.2 ? 0 : t > 0.335 && t < 0.52 ? 1 : -1); setVoice(t > 0.565); },
    alive: (n) => { const q = r.current, s = st.current, k = s.which + s.now; if (k !== q.was) { q.was = k; q.glow.v = 0; } return `${k}${s.voice}${q.glow.to(1, n.dt, 0.26, 1, n.calm).toFixed(2)}${box.current?.offsetTop}`; },
    draw: (h: Hand, n: Now) => {
      const { t, S, W, phone: ph } = n, px = Math.max(0.85, Math.min(1.1, S)), c = ride(n, t), m = camOf(n, c), y = n.oy + c.floor * S;
      if (t < 0.58) {
        const key = smooth(0.07, 0.1, t) - smooth(0.15, 0.18, t), up = line(0.35, 0.47, t) * 4;
        /* the floor: every press sends one short pulse along it */
        const from = -20 + (W + 40) * smooth(0.525, 0.57, t), run = (a: number, b: number, x0: number) => { const u = line(a, b, t); return u > 0 && u < 1 ? mix(x0, W + 80, u) : NaN; }, foot = (p: P) => to(m, p)[0], bumps = [run(0.09, 0.23, foot([236, 500])), ...[0, 1, 2, 3].map((i) => run(0.35 + i * 0.03, 0.51, foot(CELLS[i]!)))], q: P[] = [[from, y]];
        const wide = 15 * px, high = 26 * px, L = bumps.filter((x) => x === x && x > from).sort((a, b) => a - b); for (const x of L) q.push([x - wide - 4, y], [x - wide, y - high], [x + wide, y - high], [x + wide + 4, y]); q.push([W + 20, y]); h.gold(q, 3.6 * px);
        ways(h, m, { key, up, grow: (w) => (w === 'key' ? clamp(n.into * 1.5 - 0.45) : line(0.14, 0.33, t)) });
        const at = smooth(0.32, 0.355, t); if (at > 0) { const i = Math.max(0, up - 0.45), a = CELLS[Math.min(3, Math.floor(i))]!, b = CELLS[Math.min(4, Math.floor(i) + 1)]!, f = smooth(0.4, 1, i % 1), p = to(m, [mix(a[0], b[0], f) + 24, mix(a[1], b[1], f) + 2]); hand(h, [p[0] + (1 - at) * 300 * S, p[1] + (1 - at) * 260 * S], (ph ? 0.6 : 0.95) * S); }
      }
      /* the lines join the same words above and below: this is how far they move */
      const s = st.current, b = box.current; if (!s.voice || !b) return; const g = r.current.glow.v, come = smooth(0.565, 0.6, t), o = canvas.current!.getBoundingClientRect(), find = (k: string, p: string) => b.querySelector(`[data-s='${k}'][data-p='${p}']`)?.getBoundingClientRect(), bits = SAID[s.which].nv, edge = (k: string) => b.querySelector(`[data-s='${k}']`)?.parentElement?.getBoundingClientRect(), up = edge('nv')?.bottom ?? 0, dn = edge('vo')?.top ?? 0;
      for (const [p] of [...bits].sort((i, j) => (i[0] === s.now ? 1 : 0) - (j[0] === s.now ? 1 : 0))) {
        const A = find('nv', p), B = find('vo', p); if (!A) continue; if (!B) { const x = A.left + 14 - o.left, y0 = up - o.top; if (!ph) h.run([[x, y0], [x, y0 + 22]], 1, { alpha: come }); continue; }
        const l = ph ? curve([[A.right - o.left, A.top + A.height / 2 - o.top], [A.right - o.left + 12, A.top + A.height / 2 - o.top], [B.left - o.left - 12, B.top + B.height / 2 - o.top], [B.left - o.left, B.top + B.height / 2 - o.top]]) : (() => { const x0 = A.left + 14 - o.left, x1 = B.left + 14 - o.left, y0 = up - o.top, y1 = dn - o.top, d = y1 - y0; return curve([[x0, y0], [x0, y0 + d * 0.38], [x1, y1 - d * 0.38], [x1, y1]]); })();
        h.run(l, 1.2, { alpha: 0.75 * come }); if (p === s.now) { const n_ = Math.max(2, Math.round(l.length * g)); h.gold(l.slice(0, n_), 3.6 * px, { alpha: come }); }
      }
    },
  });
  const strip = (k: 'nv' | 'vo') => { const list = SAID[which][k]; return <div role="group" aria-label={`${k === 'nv' ? 'NVDA with Chrome' : 'VoiceOver with Safari on a Mac'} says`} onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const all = [...e.currentTarget.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement); all[Math.max(0, Math.min(all.length - 1, i + d))]?.focus(); }}>{list.map(([p, t], i) => <button key={p} type="button" data-s={k} data-p={p} aria-pressed={p === now} tabIndex={p === now || (i === 0 && !list.some((q) => q[0] === now)) ? 0 : -1} onClick={() => setOwn({ w: which, p })} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setOwn({ w: which, p }); }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOwn({ w: which, p }); }}><small>{i + 1} <span>{NAME[p]}</span></small><b>{t}</b></button>)}</div>; };
  const pick = <Seg label="Which field" value={which} onChange={(w) => setOwn({ w, p: w === 'phone' ? 'hint' : 'error' })} options={phone ? ([['phone', 'Phone, empty'], ['iban', 'IBAN, with error']] as const) : ([['phone', 'A phone field, empty'], ['iban', 'The IBAN, with an error']] as const)} />;
  return (
    <section ref={sec} id="hands" data-part="Other hands" className="kt-hands">
      <div ref={see} className="kt-stage" data-step={step}>
        <canvas ref={canvas} role="img" aria-label="Engravings, cut open: a mechanical key with its spring, and a braille display whose pins spell i, b, a, n under a fingertip." />
        <Say step={step} list={[
          { h: 'Not everybody has a mouse.', p: 'The Tab key goes from field to field. The ring shows where you are.', small: phone ? <>{SHOPS} {WHO}</> : undefined },
          { h: 'Some read with a fingertip.', p: <>A braille display turns words into pins that rise. Here they say i,&nbsp;b,&nbsp;a,&nbsp;n. A colour has no pins, so my form says everything in words.</> },
          { h: 'One field, read in two orders.', p: 'Screen readers are programs that read a page aloud. These two use different orders, so every part has to make sense alone.' },
        ]} />
        {([['mechanical key', 'cut open', 830, 640], ['braille display', 'pins that rise and sink', 200, 380]] as const).map(([a, b, x, y], i) => <p key={a} className="kt-way" data-on={i === tag ? '' : undefined} style={phone ? { left: 24, bottom: 124 } : spot(x, y)}><b>{a}</b><span>{b}</span></p>)}
        {!phone && <figure className="kt-shops" data-on={tag === 0 ? '' : undefined} style={spot(870, 236)}><Shops /><figcaption>{SHOPS}<small>{WHO}</small></figcaption></figure>}
        <div ref={box} className="kt-voice" data-which={which} data-on={voice ? '' : undefined} style={{ '--c': SAID[which].nv.length } as CSSProperties} onFocus={() => { if (place.current < 0.565) goTo(sec.current, 0.84, calmMotion()); }}>
          {phone && <div className="kt-pick">{pick}</div>}
          <div className="kt-strip"><header><b>NVDA with Chrome</b>{phone ? <i /> : pick}<small>{SAID[which].marks[0]}</small></header>{strip('nv')}</div>
          <div className="kt-strip">{strip('vo')}<footer><b>VoiceOver with Safari on a Mac</b><i /><small>{SAID[which].marks[1]}</small></footer></div>
          <p>{which === 'iban' ? 'That is why my message begins with “Error: IBAN”. It is clear wherever it comes.' : 'The hint comes third in one and second in the other.'}</p>
        </div>
      </div>
    </section>
  );
}
