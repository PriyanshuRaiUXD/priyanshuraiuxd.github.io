import { useEffect, useRef, type CSSProperties } from 'react';
import { Ink } from '../../ui/ink';
import { between, Desk, look, Phone, phoneLine, room, useRoom } from './app';
import type { Room5 } from './Line';

/* DESK AND PHONE as they stand in the page. The screens are app/, here is what
   belongs to neither of them: the pieces of the golden line between and beside
   them, the body of the phone, and the one button of the page. */
const ONE = 48.16;                                                  // px for one ml on a phone that is 390 wide

export default function Both({ g, at, onAt, later, slid, onSlide, byPage }: { g: Room5; at: string; onAt: (name: string) => void; later: () => void; /** on the phone: the one at home can be seen */ slid: boolean; onSlide: (home: boolean) => void; byPage: () => boolean }) {
  return g.phone ? <Slim {...{ g, at, onAt, later, slid, onSlide, byPage }} /> : <Wide {...{ g, at, onAt, later }} />;
}
const asks = (at: string) => (at === 'milli-2-weigh' ? 'Weigh Mia' : at === 'milli-3-hold');
/** a piece of the line that runs in and out. `less` px of its end are missing */
const Piece = ({ d, len, on, less = 0, w = 5, ms = 500 }: { d: string; len: number; on: boolean; less?: number; w?: number; ms?: number }) => <path d={d} strokeWidth={w} strokeDasharray={`${len} ${len + 20}`} style={{ strokeDashoffset: on ? less : len + 2, transitionDuration: `${ms}ms` }} />;

function Wide({ g, at, onAt, later }: { g: Room5; at: string; onAt: (name: string) => void; later: () => void }) {
  const s = useRoom(room), b = between(s), l = look(s), z = g.z, [dx, dw] = g.desk, [bx, bw] = g.body, r = g.rim, q = bw / 345.65, h = g.high / z, glass = [(bw - 2 * r) / z, h - 18] as const, u = glass[0] / 390;
  /* one height for both, on whole pixels */
  const line = Math.round(phoneLine(glass[0], glass[1])) + 0.5, y = (line + 10) * z, back = y - b.off * ONE * u * z, x1 = g.W - 30, c = 26, up = g.top + 40, right = bx + bw, gx = right - r;
  /* the line of the parents comes down from the third idea and waits at the phone until there is a weight */
  const thread = `M${x1} ${-up}V${back - c}Q${x1} ${back} ${x1 - c} ${back}H${gx}`, len = up + back - c + 41 + (x1 - c - gx), gone = l.stop === 'grown' || l.stop === 'light' || l.stop === 'meet';
  return (
    <>
      <div className="m-dev m-desk" style={{ left: dx, width: dw / z, height: h, scale: z }}><Desk at={at} onAt={onAt} ask={at === 'milli-1-set'} line={line + 10} /></div>
      <div className="m-dev m-glass" style={{ left: bx + r, top: r, width: glass[0], height: glass[1], scale: z }}><Phone at={at} onAt={onAt} ask={asks(at)} line={line} /></div>
      {/* the drawn body: its upper half holds to the top, its lower half to the bottom, so it fits every height */}
      {[0, 1].map((i) => <div key={i} className="m-body" aria-hidden="true" style={{ left: bx - 6 * q, width: 366 * q, [i ? 'bottom' : 'top']: -8 * q, height: g.high / 2 + 8 * q } as CSSProperties}><Ink src="/board/plates/milli-phone.json" alt="" ms={900} style={{ position: 'absolute', width: '100%', [i ? 'bottom' : 'top']: 0 }} /></div>)}
      <svg className="m-gold" width={g.W} height={g.high} aria-hidden="true"><Piece d={`M${dx + dw - 1} ${y}H${bx + r + 1}`} len={bx + r - dx - dw + 2} on={b.out} w={5 * z} ms={260} /><Piece d={thread} len={len} on={!gone} less={b.back ? 0 : r + 3} w={5 * z} ms={gone ? 620 : 400} /></svg>
      {at === 'milli-4-given' && <button type="button" className="k-btn m-later" style={{ left: (dx + dw + bx + r) / 2, top: y }} onClick={later}>Half a year later</button>}
    </>
  );
}

function Slim({ g, at, onAt, later, slid, onSlide, byPage }: { g: Room5; at: string; onAt: (name: string) => void; later: () => void; slid: boolean; onSlide: (home: boolean) => void; byPage: () => boolean }) {
  const s = useRoom(room), b = between(s), l = look(s), [x, w] = g.desk, y = Math.round(phoneLine(w, g.high)) + 0.5, back = y - b.off * ONE * (w / 390), free = at === 'milli-5-free', gone = l.stop === 'grown' || l.stop === 'light' || l.stop === 'meet';
  /* the first moment is the desk, the others are at home. Then Nora waits in the pharmacy, and a line that has been set can be seen at home */
  useEffect(() => { if (at !== 'milli-5-free') onSlide(at !== 'milli-1-set'); else if (byPage()) onSlide(false); }, [at]);   // eslint-disable-line react-hooks/exhaustive-deps
  const set = useRef(l.set); useEffect(() => { if (free && l.set && !set.current && !slid) onSlide(true); set.current = l.set; }, [l.set]);   // eslint-disable-line react-hooks/exhaustive-deps
  const x1 = g.W - 12, c = 12, thread = `M${x1} -170V${back - c}Q${x1} ${back} ${x1 - c} ${back}`, len = 170 + back - c + 20;
  return (
    <>
      <div className="m-track" data-home={slid ? '' : undefined}>
        <div className="m-dev" style={{ left: x, width: w, height: g.high }} inert={slid}><Desk at={at} onAt={onAt} ask={at === 'milli-1-set'} line={y} /></div>
        <div className="m-dev" style={{ left: g.W + x, width: w, height: g.high }} inert={!slid}><Phone at={at} onAt={onAt} ask={asks(at)} line={y} strip /></div>
      </div>
      <svg className="m-gold" width={g.W} height={g.high} aria-hidden="true"><Piece d={slid ? `M-3 ${y}H${x + 1}` : `M${x + w - 1} ${y}H${g.W + 3}`} len={x + 5} on={b.out} ms={200} /><Piece d={thread} len={len} on={!gone} less={slid && b.back ? 0 : 20} ms={gone ? 620 : 400} /></svg>
      {at === 'milli-4-given' && <button type="button" className="k-btn m-later" onClick={later}>Half a year later</button>}
      {free && <div className="m-which" role="group" aria-label="Which device">{(['Pharmacy', 'Home'] as const).map((t, i) => <button key={t} type="button" aria-pressed={slid === !!i} onClick={() => onSlide(!!i)}>{t}</button>)}</div>}
    </>
  );
}
