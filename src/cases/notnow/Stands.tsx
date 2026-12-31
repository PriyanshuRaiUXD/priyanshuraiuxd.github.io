import { usePhone } from '../../phone/when';
import { doll, gold, got, ME, push, put, stand, still, W, type Pen, type Who } from './doll';
import { Draw } from './Draw';
import { LAW, TRIED } from './words';

/* WHERE IT STANDS. Five people push a coin, and every coin hangs on a tight
   golden thread. Two of the five are only a guess. */
export function Stands() {
  const phone = usePhone(), { people, stuck, when } = TRIED, tried = people !== null && stuck !== null;
  const paint = (g: Pen, now: number, x1: number) => {
    const P = got(phone ? 'folk' : 'one'), G = got('dentist'); if (!P || !G || !W) return true; const y = phone ? 100 : 212, h = phone ? 66 : 150, r = (50 * h) / 172, x0 = phone ? 50 : 146, step = phone ? 66 : 186, top = phone ? 9 : 16;
    const five: (Who | 'push1' | 'push2')[] = [ME, W.who[3]!, 'push1', W.who[17]!, 'push2']; gold(g, [-20, top, x1 / 2, top, x1 + 20, top], phone ? 4 : 4.8);
    five.forEach((who, i) => {
      /* they lean in and nothing gives way: the thread is tight, the coin turns by a hair */
      const x = x0 + step * i, ghost = typeof who === 'string', a = still() || ghost ? 0 : Math.sin(now / 520 + i * 1.7), dx = a * h * 0.008;
      gold(g, [x - r * 0.95, top, x - r * 0.5, (top + y - 2 * r) / 2, x - r * 0.06 + dx, y - 2 * r + 1], phone ? 1.8 : 2.4);
      if (ghost) put(g, G, who, { m: stand(G, who, x, y, h / 150), cover: false, thick: phone ? 2 : undefined }); else { const p = push(0.12 + i * 0.09 + a * 0.012); p.back -= 5 + a * 1.4; p.spin = 14 * i + a * 1.6; p.plain = phone; doll(g, P, who, p, x + dx, y, h); }
    }); return !still();
  };
  return (
    <section id="stands" data-part="Where it stands" className="nns-sec">
      <Draw className="nns-cv" plates={[phone ? 'folk' : 'one', 'dentist']} from={0.2} place={(w) => [phone ? w / 390 : w / 1440, 0, 0]} paint={(g, s) => paint(g, s.now, s.x1)} alt="Five people push a coin. Every coin hangs on a tight golden thread and does not move. Two of the five are only dashed." />
      <div className="nns-w"><div><h2 className="k-h">{tried ? `${stuck} of ${people} people got stuck.` : 'I can’t say yet who gets stuck.'}</h2><p>{tried ? `Five people, play money, ${when}.` : 'Nobody has tried it yet.'} Two of five stuck would be too many.</p></div>
        <p className="nns-law">The EU <a className="k-link" href={LAW.eu} target="_blank" rel="noreferrer">doesn’t allow</a> this yet. Brazil already does <a className="k-link" href={LAW.brazil} target="_blank" rel="noreferrer">half of it</a>.</p></div>
    </section>
  );
}
