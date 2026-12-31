import { useEffect, useRef, useState } from 'react';
import { usePhone } from '../../../phone/when';
import { useArt } from '../art';
import { GOLD } from '../fluid';
import { syr } from '../move';
import { plate } from '../pen';
import { drawSyringe, level } from '../syringe';
import { Links } from './Pen';
import './deep.css';

/* WHAT CAN STILL GO WRONG? The sheet every maker of a medical product has to
   write. The golden line beside a row is broken where something stops the
   mistake, dashed where something should stop it and nobody has tried, whole
   where nothing stops it: one sees the holes before one reads. Rows that can be
   pressed show their mistake on the two syringes beside it, which stay in sight (on the phone they stand above). */
type Pic = 'right' | 'child' | 'edge' | 'brand' | 'bubble';
const SHEET: [string, string, 'broken' | 'dashed' | 'whole', Pic?][] = [
  ['The weight is old', 'The phone asks for a new one.', 'broken'],
  ['The bottle has a new strength', 'The desk ends the old line first.', 'broken'],
  ['Two children', 'One syringe, one name and one weight each.', 'broken', 'child'],
  ['Both parents give it', 'Every phone at home shows the last dose.', 'broken'],
  ['Last year’s syringe', 'The lines don’t meet.', 'broken', 'child'],
  ['Read at the wrong edge of the plunger', 'The lines shouldn’t meet. Not tried yet.', 'dashed', 'edge'],
  ['A syringe of another brand', 'The right dose misses the line, and a wrong one can meet it. The desk doesn’t ask for the brand yet.', 'whole', 'brand'],
  ['An air bubble', 'Nothing stops this yet.', 'whole', 'bubble'],
  ['Powder mixed with the wrong amount of water', 'Nothing stops this at home yet. In Paris about half mixed it wrongly.', 'whole'],
  ['Pressing “The lines meet” without looking', 'Nothing stops this yet. The test has to show how often.', 'whole'],
];
const LINE = { broken: 'M0 9H46M74 9H120', dashed: 'M0 9H12M18 9H30M36 9H48M54 9H66M72 9H84M90 9H102M108 9H120', whole: 'M0 9H120' }, SAID = { broken: 'Something stops it', dashed: 'Not tried yet', whole: 'Nothing stops it' };
const SHOWS: Record<Pic, string> = { right: 'Both lines meet at 5 millilitres.', child: 'The line of the other syringe stands at 4, one step lower.', edge: 'The upper edge of the plunger lies on the line, so too little is in the syringe.', brand: 'The other syringe is wider. The right 5 millilitres stand below the line.', bubble: 'A bubble sits in the syrup, right under the line. Both lines meet.' };

function Pair({ show }: { show: Pic }) {
  const phone = usePhone(), now = useRef(show), [cv, draw] = useArt(['syringe', 'syringes', 'bits'], (p, W, H) => {
    const k = phone ? H / 330 : Math.min(H / 380, 1.3), w = W / k, y = phone ? 122.5 : 150.5, q = 3.7, n = plate('syringe').x, B = plate('syringes').x.b, gap = Math.min(phone ? 74 : 92, w * 0.23), x1 = w / 2 - gap, x2 = w / 2 + gap, s = now.current, mm = n.mm * q; p.view(k);
    const a = syr(n, { x: x1, y, k: q }), hole = [x2 - 9, y + 17, 12], o = s === 'brand' ? syr(B, { x: x2, y: y + 6.1 * q, k: q, on: 5 }) : s === 'edge' ? syr(n, { x: x2, y: y + n.seal * q * 0.94, k: q }) : s === 'child' ? syr(n, { x: x2, y: y + mm, k: q, on: 4 }) : syr(n, { x: x2, y, k: q });
    const f = drawSyringe(p, a, 5), g = drawSyringe(p, o, s === 'child' ? 4 : 5, { ...(s === 'brand' ? { plate: 'syringes', pre: 'b.' } : {}), holes: s === 'bubble' ? [hole] : undefined }); p.free((l) => { if (s === 'child') { level(-5, w / 2, y)(l); level(w / 2, w + 5, y + mm)(l); } else level(-5, w + 5, y)(l); }, GOLD, true); f(); g(); if (s === 'bubble') p.ink('bits', 'bubble', { m: [0.75, 0, 0, 0.75, hole[0]! - 130 * 0.75, hole[1]! - 40 * 0.75] }, { thick: 1.4 });
  });
  useEffect(() => { now.current = show; draw(); }, [show, draw]); return <canvas ref={cv} className="m-pair" role="img" aria-label={SHOWS[show]} />;
}
export default function WrongLoop() {
  const [row, setRow] = useState<number | null>(null), show = row === null ? 'right' : SHEET[row]![3]!;
  return (
    <section id="wrong" data-part="What can go wrong" className="c-sec m-deep">
      <div className="m-both"><Pair show={show} />
      <p className="k-hide" role="status">{row === null ? '' : SHOWS[show]}</p>
      <div className="m-sheet" data-tone="light" role="table" aria-label="What can go wrong, and what stops it"><div role="row"><b role="columnheader">What happens</b><b role="columnheader">What stops it</b><b role="columnheader"><span className="k-hide">Line</span></b></div>
        {SHEET.map(([what, stops, kind, pic], i) => <div key={what} role="row" data-kind={kind} data-on={row === i ? '' : undefined}>
          <span role="cell">{pic ? <button type="button" className="k-link" aria-pressed={row === i} onClick={() => setRow(row === i ? null : i)}>{what}</button> : what}</span><span role="cell">{stops}</span><span role="cell"><svg viewBox="0 0 120 18" role="img" aria-label={SAID[kind]}><path className="m-edge" d={LINE[kind]} /><path d={LINE[kind]} /></svg></span></div>)}</div></div>
      <div className="m-text"><p>Software that checks a dose against one patient’s data is a medical device, the EU’s highest court ruled in 2017. So this stays a study. A real one would need a CE mark.</p><Links of={[['Case C-329/16', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62016CJ0329']]} /></div>
    </section>
  );
}
