import { useState, type CSSProperties } from 'react';
import { usePhone } from '../../../phone/when';
import { got, put, stand } from '../doll';
import { Draw } from '../Draw';
import { CROOK, PAPER_URL } from '../words';
import './deep.css';

/* "Can play money prove that?" Eight versions of the app as eight coins on one
   plane. The corner everybody wants to get to is empty. */
const EIGHT: [name: string, honest: number, paid: number, side: 'l' | 'r' | 't' | 'b', known?: boolean][] = [
  ['usual app', 57, 22, 'l', true], ['red warning', 65, 23, 't', true], ['same warning, another main button', 50, 4, 'b', true], ['usual app with sentences', 51, 18, 'l'], ['usual app, another main button', 43, 10, 'l'], ['usual app with both', 37, 8, 'r'], ['red warning with sentences', 67, 22, 'b'], ['red warning with both', 49, 6, 'l']];
const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

export default function Proof() {
  const phone = usePhone(), [at, setAt] = useState<number | null>(null), BW = phone ? 348 : 640, BH = phone ? 420 : 440, L = phone ? 40 : 62, D = BH - 56, X = (v: number) => L + ((v - 34) / 38) * (BW - L - 18), Y = (v: number) => D - (v / 26) * (D - 14);
  return (
    <section id="proof" data-part="The study" className="nnd nnd-proof">
      <div className="nnd-t"><p>Not fully: 1,000 pounds in the test were worth one real pound. But it was a large test. 8,958 adults in the United Kingdom had three payments to make, one of the three was fake, and they knew that this can happen.</p></div>
      <div className="nnd-plane" role="group" aria-label={`Eight versions of the app. To the right: honest payments sent. Upwards: paid the ${CROOK}.`}>
        <svg viewBox={`0 0 ${BW} ${BH}`} aria-hidden="true"><path d={`M${L} 14V${D}H${BW - 6}`} />{[0, 10, 20].map((v) => <path key={v} d={`M${L - 6} ${Y(v)}H${L}`} />)}{[40, 50, 60, 70].map((v) => <path key={v} d={`M${X(v)} ${D}v6`} />)}<circle cx={X(68.5)} cy={Y(3)} r="19" /></svg>
        {[0, 10, 20].map((v) => <i key={v} style={{ left: pc(L - 12, BW), top: pc(Y(v), BH), translate: '-100% -50%' }}>{v}</i>)}{[40, 50, 60, 70].map((v) => <i key={v} style={{ left: pc(X(v), BW), top: pc(D + 10, BH), translate: '-50% 0' }}>{v}</i>)}
        <b className="nnd-ax" style={{ right: 0, top: pc(D + 34, BH) }}>honest payments sent</b><b className="nnd-ax" style={{ left: pc(L + 12, BW), top: 0 }}>paid the {CROOK}</b>
        <Draw className="nnd-coins" plates={['folk']} from={0} place={(w) => [w / BW, 0, 0]} paint={(g) => { const F = got('folk'); if (!F) return true; EIGHT.forEach(([, h, p, , known], i) => { const k = known || at === i ? 1 : 0.66; for (const n of ['side', 'coin', 'tone', 'sign']) put(g, F, n, { m: stand(F, n, X(h), Y(p), k) }); }); }} />
        {EIGHT.map(([name, h, p, side, known], i) => <button key={name} type="button" className="nnd-coin" data-side={side} data-on={known || at === i ? '' : undefined} aria-pressed={at === i} aria-label={`${name}: ${h} of 100 honest payments sent, ${p} of 100 paid the ${CROOK}`} style={{ left: pc(X(h), BW), top: pc(Y(p), BH) } as CSSProperties} onClick={() => setAt(at === i ? null : i)} onFocus={() => setAt(i)}><span>{name}</span></button>)}
        <b className="nnd-goal" style={{ left: pc(X(68.5), BW), top: pc(Y(3) - 26, BH) }}>I want to get here.</b>
      </div>
      <div className="nnd-t"><p>Each version of the app had its own people, so the fifteen are a difference between two groups.</p>
        <p>The buttons changed on several screens, and the red version asked more questions. Nobody was on the phone, and no AI is mentioned.</p>
        <p>Some people got warnings about honest payments by mistake. Then 56 of 100 honest payments went out, 59 without such mistakes.</p></div>
      <div className="nnd-t nnd-2"><p>The authors say that in real life fewer honest payments may be lost, because here everybody had been told about the fakes. It is a discussion paper, paid for by the British open banking body.</p>
        <p>In 2024 customers in Europe carried about 85% of the losses from fake transfers.<br /><a className="k-link" href={PAPER_URL} target="_blank" rel="noreferrer">The paper, 2023</a> <a className="k-link" href="https://www.ecb.europa.eu/press/intro/publications/pdf/ecb.ebaecb202512.en.pdf" target="_blank" rel="noreferrer">EBA and ECB, 2025</a></p></div>
    </section>
  );
}
