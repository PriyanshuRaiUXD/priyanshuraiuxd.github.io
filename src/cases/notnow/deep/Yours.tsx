import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { usePhone } from '../../../phone/when';
import { useDrag, useLoop, useVisible } from '../../../ui/kit';
import { clamp, doll, gold, got, INK, lerp, ME, mix, part, pose, push, put, rolled, stand, steps, still, W, type Pen, type Sheet, type Who } from '../doll';
import { Draw, type DrawHandle } from '../Draw';
import './deep.css';

/* "Which part is yours?" Four payments start at the same place. Two stand at a
   gate and wait for it. One has arrived, and a gate falls when somebody waves.
   One has arrived, too, and hangs on the golden string from the first moment. */
const FOUR = [
  ['bunq, a bank in Amsterdam', 'Holds unusual payments for 24 hours, then sends them.', 'https://help.bunq.com/articles/security-measures-delayed-payments'],
  ['PayPal', 'Can hold the money of new sellers for up to 21 days.', 'https://www.paypal.com/us/cshelp/article/HELP848'],
  ['Brazil', 'After a report, banks block what is left, since February 2026 in later accounts, too.', 'https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=493'],
  ['Not now', 'The money is there at once, and both people see the string.', ''],
] as const;
/** places on the axis, 0 to 1: a day, a report, 21 days, 48 days */
const DAY = 0.24, REPORT = 0.4, WEEKS = 0.62, OFF = 0.93, THERE = 0.8, STAY = 0.87, MARKS = [[0, 'now'], [DAY, '1 day'], [WEEKS, '21 days'], [OFF, '48 days']] as const, SPAN = 7.5;
const walk = (t: number, a: number, b: number, from: number, to: number) => lerp(from, to, part(a, b, t));
/** where the payment is at this moment */
const WHERE: readonly ((t: number) => number)[] = [
  (t) => (t < DAY ? walk(t, 0, 0.13, 0, DAY - 0.05) : walk(t, DAY, 0.62, DAY - 0.05, 1)), (t) => (t < WEEKS ? walk(t, 0, 0.3, 0, WEEKS - 0.05) : walk(t, WEEKS, 0.86, WEEKS - 0.05, 1)), (t) => walk(t, 0, 0.36, 0, THERE - 0.06), (t) => (t < OFF ? walk(t, 0, 0.36, 0, THERE) : walk(t, OFF + 0.03, 1, THERE, 0.97))];
const gate = (g: Pen, F: Sheet, x: number, y: number, open: number) => { const k = ((52 / 172) * 1.3) / F.k, j = y - ((100 * 52) / 172) * 1.3, r = (-72 * open * Math.PI) / 180, [px, py] = F.at['gate.arm']!, c = Math.cos(r) * k, s = Math.sin(r) * k; put(g, F, 'gate.post', { m: stand(F, 'gate.post', x, y, k) }); put(g, F, 'gate.arm', { m: [c, s, -s, c, x - px * c + py * s, j - px * s - py * c] }); };

export default function Yours() {
  const phone = usePhone(), [see, on] = useVisible<HTMLDivElement>(0.4), [v, setV] = useState(0), at = useRef(0), own = useRef(false), cvs = useRef<(DrawHandle | null)[]>([]);
  const set = (n: number) => { at.current = clamp(n); setV(Math.round(at.current * 100)); cvs.current.forEach((c) => c?.again()); };
  /* it runs by itself until the first two have gone on, and rests while the string is still tight */
  useLoop(on && !own.current && v < STAY * 100, (_, dt) => { if (!own.current) set(still() ? STAY : Math.min(STAY, at.current + dt / SPAN)); });
  useEffect(() => { cvs.current.forEach((c) => c?.again()); }, [phone]);
  const drag = useDrag<HTMLDivElement>((x) => { own.current = true; set(x); }), keys = (e: KeyboardEvent) => { const n = ({ ArrowRight: v + 4, ArrowUp: v + 4, ArrowLeft: v - 4, ArrowDown: v - 4, Home: 0, End: 100 } as Record<string, number>)[e.key]; if (n === undefined) return; e.preventDefault(); own.current = true; set(n / 100); };
  const lane = (g: Pen, i: number, x1: number) => {
    const F = got('folk'); if (!F || !W) return true; const t = at.current, y = 64, h = 44, a = 30, b = x1 - 34, X = (u: number) => lerp(a, b, u), mine = i === 3, who: Who = mine ? ME : W.who[[2, 9, 14][i]!]!, u = WHERE[i]!(t), x = X(u) + 12, r = (50 * h) / 172;
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); g.lineTo(x1, y); g.stroke();
    if (i < 2) gate(g, F, X(i ? WEEKS : DAY), y, part((i ? WEEKS : DAY) - 0.035, i ? WEEKS : DAY, t)); if (i === 2) gate(g, F, X(THERE), y, 1 - part(REPORT, REPORT + 0.03, t));
    /* the string: tied at the start, slack at first and tight when the coin has arrived. After its days it lies on the ground */
    if (mine) { const fall = part(OFF, OFF + 0.03, t), sag = 26 * (1 - part(0.1, 0.36, t)), p: number[] = []; for (let k = 0; k <= 12; k++) { const m = k / 12; p.push(lerp(4, x - r * 0.5, m), Math.min(y, lerp(lerp(y - 26, y - r * 1.4, m) + sag * 4 * m * (1 - m), y, fall ** 2))); } if (fall < 1) gold(g, p, 3.4); else gold(g, [4, y, X(0.4), y, X(THERE), y], 3.4); }
    const w = u * (b - a), next = WHERE[i]!(Math.min(1, t + 0.004)), moving = !still() && next > u, p = moving ? push(steps(w, h)) : mix(push(steps(w, h)), pose('stand'), 1); p.plain = true; p.spin = rolled(w, h); doll(g, F, who, p, x, y - 1, h);
  };
  return (
    <section id="yours" data-part="My part" className="nnd nnd-yours">
      <div className="nnd-t nnd-2"><p>The string, and the question in the morning. The other main button is the study’s. It was never tested big, that is my step.</p><p>My first button hung up the phone. <a className="k-link" href="https://www.bca.co.id/en/informasi/edukatips/2026/11/13/14/08/waspadai-penipuan-melalui-telepon-agar-transaksi-tetap-nyaman-dan-aman" target="_blank" rel="noreferrer">A bank in Indonesia</a> asks you to, and <a className="k-link" href="https://blog.google/security/android-expands-pilot-in-call-scam-protection-financial-apps/" target="_blank" rel="noreferrer">Google</a> offers it on Android. But an app can’t hear a landline.</p></div>
      <div ref={see} className="nnd-lanes">
        <ul>{FOUR.map(([name, what, url], i) => <li key={name}><p><b>{url ? <a className="k-link" href={url} target="_blank" rel="noreferrer">{name}</a> : name}</b> <span>{what}</span></p><div><Draw ref={(e) => { cvs.current[i] = e; }} className="nnd-lane" plates={['folk']} from={0} place={() => [1, 0, 0]} paint={(g, s) => lane(g, i, s.x1)} /></div></li>)}</ul>
        <div className="nnd-time"><div role="slider" tabIndex={0} aria-label="Time" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-valuetext={v < 24 ? 'the first day: the first two wait, the other two are on their way' : v < 40 ? 'after a day, bunq has sent it' : v < 62 ? 'after a report, Brazil has blocked it' : v < 93 ? 'after 21 days PayPal lets it go. Not now is still on a string' : 'after 48 days the string is off'} {...drag} onKeyDown={keys}><i style={{ left: `${v}%` }}><svg viewBox="0 0 24 16" aria-hidden="true"><path d="M7 3 2 8l5 5M17 3l5 5-5 5" /></svg></i></div>{MARKS.map(([u, n]) => <span key={n} style={{ left: `${u * 100}%` }}>{n}</span>)}</div>
      </div>
      <div className="nnd-t nnd-2"><p>A coin on a string is an old trick with slot machines. Here the crook has the coin.</p><p>As I read the rules, money that has arrived in the EU <a className="k-link" href="https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02015L2366-20250117" target="_blank" rel="noreferrer">must be free</a> to use at once. <a className="k-link" href="https://eur-lex.europa.eu/eli/C/2026/6165/oj/eng" target="_blank" rel="noreferrer">New rules</a>, probably from late 2028, let a bank send it straight back if it suspects fraud. Nothing in between. And every bank would have to take part.</p></div>
    </section>
  );
}
