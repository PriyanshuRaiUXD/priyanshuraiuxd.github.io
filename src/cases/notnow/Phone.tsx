import { useCallback, useEffect, useRef, useState } from 'react';
import type { Band } from '../../board/core/types';
import { Unfold, useStrip, useWorld, Who } from '../../phone/parts';
import type { Pt, Room } from '../../phone/strip';
import { need, shape, still, theWay, W, type Pen } from './doll';
import { Usual } from './usual';
import { CROOK } from './words';
import './phone.css';

/* THE USUAL BUTTON ON THE STRIP. The golden line comes down the rail, turns into
   the way of the coins, over the big button into the open hand, and goes on
   below the sleeve. One press, and one more coin is gone. */
const TOP = 268, TALL = 580, RAIL = 366;
/** the way in units of the plate */
const path = (rail: number): Pt[] => { const S = shape('tall', 'S'), r = shape('tall', 'reach'), p: Pt[] = [[rail, TOP], [rail, 288]]; let k = 0; while (k < S.length / 2 && !(S[k * 2]! > 340 && S[k * 2 + 1]! < 362)) k++; p.push([rail, 330]); for (let i = k - 1; i >= 0; i -= 2) p.push([S[i * 2]!, S[i * 2 + 1]!]); for (let i = 1; i < r.length / 2; i += 2) { if (i > 100 && r[i * 2]! > rail - 14) break; p.push([r[i * 2]!, r[i * 2 + 1]!]); } p.push([rail, 772], [rail, TOP + TALL]); return p; };

export default function NotNowStrip() {
  const w = useWorld(), [done, setDone] = useState(false), cv = useRef<HTMLCanvasElement>(null), row = useRef<Usual | null>(null), st = useRef({ ready: false, f: -1, hand: 0, key: '' });
  const paint = useCallback((now: number, f: number, dt: number) => {
    const c = cv.current, s = st.current; if (!c || !s.ready) return false; const d = Math.min(2, devicePixelRatio || 1), CW = Math.round(c.clientWidth * d), CH = Math.round(c.clientHeight * d); if (!CW) return false; if (f > 0.35) s.hand = still() ? 1 : Math.min(1, s.hand + dt * 2);
    const key = `${CW}:${f.toFixed(4)}:${s.hand.toFixed(2)}`, q = (row.current ??= new Usual(true, new Float32Array(path(RAIL).flat()), 660, 44, 13)); if (key === s.key && now > q.busy + 60) return false; s.key = key; if (c.width !== CW || c.height !== CH) { c.width = CW; c.height = CH; }
    const g = c.getContext('2d') as Pen, k = c.clientWidth / 390; g.dpr = k * d; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(k * d, 0, 0, k * d, 0, Math.round(-TOP * k * d)); g.imageSmoothingQuality = 'high'; return q.draw(g, now, { upto: f, hand: s.hand, line: 3 / k }) || (f > 0.35 && s.hand < 1);
  }, []);
  /** the piece of the line that runs through the drawing */
  const part = (r: Room) => { const b = r.box(cv.current), k = r.W / 390; return W ? path(r.rail / k).map(([x, y]): Pt => [x * k, b.y + (y - TOP) * k]) : []; }, long = (p: Pt[]) => p.reduce((n, q, i) => (i ? n + Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) : 0), 0);
  const strip = useStrip({
    line: (r) => [[r.rail, 0], ...part(r), [r.rail, r.h]],
    draw: (s) => { const p = part(s); if (!p.length) return false; const before = p[0]![1], L = long(p), all = before + L + s.h - p[p.length - 1]![1]; return paint(performance.now(), s.calm ? 1 : Math.max(0, Math.min(1, (s.f * all - before) / L)), s.dt); },
  });
  useEffect(() => { void Promise.all([theWay(), need('tall'), need('folk')]).then(() => { st.current.ready = true; strip.again(); }).catch(() => {}); }, [strip]);
  const press = () => { row.current?.press(performance.now()); setDone(true); strip.again(); };
  return (
    <div className="nnp">
      <div className="nnp-w"><Who line={w.field} /><h2 className="k-h p-h">{w.question}</h2><p className="p-p" aria-live="polite">{done ? `One press, and the ${CROOK} has it.` : 'This is the usual button. Press it.'}</p></div>
      <div className="nnp-d"><canvas ref={cv} role="img" aria-label="A queue of people roll coins over a phone with a big blue button, into an open hand." /><button type="button" className="nnp-press" aria-label="The usual button: pay" onClick={press} /></div>
      <div className="nnp-in"><Unfold quiet={!done} /></div>
    </div>
  );
}
/** its picture when the whole strip is folded up */
export const band: Band = { plate: '/board/plates/notnow-mini.json', c: [360, 420], at: [250, 100], z: 0.2 };
