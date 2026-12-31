import { Chapter, part } from '../kit';
import { WIDE } from './sheets';

/* WHAT I FOUND OUT. One thing is remembered from the interviews: doctors mostly read the charts. There is no record of
   the words and no number, and the page says so. The drawing is version 6 as it opens: the picture is the largest thing,
   and what doctors read are the two golden ones. That is where version 7 comes from. */
const L = WIDE.lay[6]!('scan', 'move'), [X, Y] = [L.scan[0], L.scan[1]], K = 0.42, box = (v: 'scan' | 'move' | 'hear' | 'photo') => { const [x, y, w, h] = L[v]; return { x: (x - X) * K + 2, y: (y - Y) * K + 2, w: w * K, h: h * K }; };
const S = box('scan'), M = box('move'), H = box('hear'), P = box('photo'), W = M.x + M.w + 2, HIGH = S.y + S.h + 2;
/** the eardrum from the side, the line of the movement, and the dots of the hearing test, each in its box from 0 to 1 */
const run = (b: typeof S, p: [number, number][]) => p.map(([u, v], i) => `${i ? 'L' : 'M'}${(b.x + b.w * u).toFixed(1)} ${(b.y + b.h * v).toFixed(1)}`).join('');
const SKIN = Array.from({ length: 60 }, (_, i): [number, number] => { const u = i / 59; return [0.08 + u * 0.8, 0.86 - 0.12 * u - 0.5 / (1 + Math.exp(-(u - 0.62) * 13))]; });
const MOVE = Array.from({ length: 40 }, (_, i): [number, number] => { const u = i / 39; return [0.08 + u * 0.84, 0.62 - 0.12 * Math.exp(-((u - 0.3) ** 2) / 0.03) + 0.2 * u * u]; });
const DOTS: [number, number][] = [[0.14, 0.58], [0.3, 0.55], [0.46, 0.5], [0.62, 0.56], [0.78, 0.68], [0.9, 0.78]];
export function Said() {
  return (
    <section id="said" data-part={part(3)} className="c-sec z-said">
      <div>
        <Chapter n={3} />
        <h2 className="k-h c-h" data-size="m">Doctors mostly read the charts.</h2>
        <p>That is what I remember from the interviews. I have no recording and no number. But my screen shows the picture largest. So in 2026 I made a seventh version: one large chart.</p>
      </div>
      <svg viewBox={`0 0 ${W} ${HIGH + 30}`} role="img" aria-label="My screen as four boxes: a large one with the picture, and three small ones. The two with the charts are golden.">
        <g fill="none" stroke="currentColor" strokeWidth="1.4">{[S, P].map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />)}<path d={run(S, SKIN)} strokeWidth="2.2" /><path d={run(S, SKIN.map(([u, v]) => [u, v + 0.035]))} opacity="0.6" /><circle cx={P.x + P.w / 2} cy={P.y + P.h / 2} r={P.h * 0.36} /><path d={`M${P.x + P.w / 2} ${P.y + P.h * 0.6}l9 -22`} /></g>
        <g fill="none" stroke="var(--gold)" strokeWidth="2.4">{[M, H].map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />)}<path d={run(M, MOVE)} /><path d={run(H, DOTS)} strokeWidth="1.4" />{DOTS.map(([u, v]) => <circle key={u} cx={H.x + H.w * u} cy={H.y + H.h * v} r="3.4" fill="#1a1816" strokeWidth="1.8" />)}</g>
        <text x={S.x} y={HIGH + 22}>the picture</text><text x={W - 2} y={HIGH + 22} textAnchor="end" className="z-said-g">what doctors read</text>
      </svg>
    </section>
  );
}
