import { useState } from 'react';
import { Seg } from '../../../ui/kit';
import { useArt } from '../art';
import { syr, syrup } from '../move';
import { plate } from '../pen';
import { Links } from './Pen';
import './deep.css';

/* IS A SYRINGE REALLY BETTER? The loop in which the own answer loses once.
   Three rulers with a mark for every hundredth try, golden = more than a fifth off. */
const TOOLS = [['cup', 'cup'], ['small syringe', 't5'], ['large syringe', 't10']] as const;
const DOSE = { two: { n: [71, 11, 27], say: 'For small amounts the cup is much worse.' }, seven: { n: [18, 28, 10], say: 'Here the small syringe has to be filled twice, and even the cup does better.' } } as const;
const TICKS = Array.from({ length: 100 }, (_, i) => `M${(i * 10 + 5).toFixed(1)} ${i % 10 === 9 ? 0 : 9}V34`).join('');

/** the three tools, as high as a finger */
function Tool({ which, ml }: { which: 'cup' | 't5' | 't10'; ml: number }) {
  const [cv] = useArt(['small'], (p, W, H) => { const X = plate('small').x, k = H / 118; p.view(k); if (which === 'cup') { p.ink('small', 'c.cup', { m: [1.5, 0, 0, 1.5, W / 2 / k - X.cup[0] * 1.5, 104 - X.cup[1] * 1.5], thick: 0.8 }); return; } const t = X[which], S = syr(t, { x: W / 2 / k, y: which === 't5' ? 40 : 26, k: t.k * 0.86 }), z = 0.86; p.free((l) => syrup(l, S, ml, { gap: 2.6, w: 1, tip: false })); for (const g of ['line', 'seal', 'rod', 'thumb']) p.ink('small', `${which}.${g}`, { m: [z, 0, 0, z, S.x - t.axis * z, S.y - S.line * z], thick: 1 / z }); });
  return <canvas ref={cv} aria-hidden="true" />;
}
export default function BetterLoop() {
  const [k, setK] = useState<'two' | 'seven'>('two'), d = DOSE[k];
  return (
    <section id="better" data-part="A syringe" className="c-sec m-deep">
      <p className="m-large">Not always. 491 US parents measured three amounts, and here are two of them. Pick one.</p>
      <Seg label="Amount" value={k} onChange={setK} options={[['two', '2 ml'], ['seven', '7.5 ml']]} className="m-pick" />
      <div className="m-rulers" role="group" aria-label="Tries that were more than a fifth off"><h3>Tries that were more than a fifth off</h3>
        {TOOLS.map(([name, w], i) => <div key={name} role="img" aria-label={`${name}: ${d.n[i]} of 100`}><Tool which={w} ml={w === 't5' ? 5 : 7.5} /><b>{name}</b><div><svg viewBox="0 0 1000 34" preserveAspectRatio="none" aria-hidden="true"><path d={TICKS} /></svg><svg viewBox="0 0 1000 34" preserveAspectRatio="none" aria-hidden="true" className="m-off" style={{ clipPath: `inset(0 ${100 - d.n[i]!}% 0 0)` }}><path d={TICKS} /></svg></div><em className="k-num">{d.n[i]}{i ? '' : ' of 100'}</em></div>)}
        <p className="k-h" key={k} aria-live="polite">{d.say}</p></div>
      <div className="m-text"><p>So the desk always picks the smallest syringe that holds the dose in one go.</p>
        <p>In Paris 56% of doses were wrong with a spoon and 10% with a pipette marked in the child’s kilos, Milli’s closest relative. But those were two different medicines.</p>
        <p>Going by the weight seems to help. In a New York emergency department about half of 200 children had been given a wrong dose at home, fewer where parents went by the weight.</p>
        <p>I found no German comparison of cup, spoon and syringe, and no study that counts doses a child has outgrown.</p>
        <Links of={[['Yin, 2017', 'https://doi.org/10.1542/peds.2016-3237'], ['Berthe-Aucejo, 2016', 'https://doi.org/10.1136/archdischild-2015-309426'], ['Li, 2000', 'https://doi.org/10.1097/00006565-200012000-00003']]} /></div>
    </section>
  );
}
