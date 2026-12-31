import { useEffect, useRef, useState, type PointerEvent as RP } from 'react';
import { at, Into, Lockup, useBoard, useHere, useNear } from '../../board/core/parts';
import { worldOf } from '../../board/core/worlds';
import { Btn, useLoop } from '../../ui/kit';
import { Loose, paint, type M } from '../../ui/lines';
import { Eyes, type EyesHandle } from './Eyes';
import { GOLD, line, put, run, sheet, smooth, type Sheet } from './pen';
import { useSign, write } from './sign';
import { AGENT, splitInvoice, WIDE } from './world';
import './board.css';

/* An approval slip lies on the golden line, and the golden line is the line to
   sign on. Four eyes follow the pen. Whoever has signed sees where the line goes. */
const K = 0.7, X = 450.5, Y = 7.4, BOX = { x: 440, y: 414, w: 640, h: 300 }, PAD = { x: 58, y: 742, w: 654, h: 242 };
const PARTS: [string | string[], number, number][] = [['clip', 0, 0.3], ['slip', 0.05, 0.5], [['bank', 'word'], 0.2, 0.45], [AGENT, 0.3, 0.86], ['ticks', 0.84, 0.98], ['news', 0.9, 1], ['sign', 0.9, 1]];

export default function FourEyesBoard() {
  const e = useBoard(), near = useNear(), place = useHere(), here = place >= 0 && place < 99, w = worldOf('foureyes')!, cv = useRef<HTMLCanvasElement>(null), a = useRef<EyesHandle>(null), b = useRef<EyesHandle>(null), [s, setS] = useState<Sheet | null>(null);
  const st = useRef({ p: 0, run: 0, v: 0, key: '', ink: new Loose() }), sign = useSign(() => { st.current.v++; }, PAD, -8), signed = !!sign.signed, before = useRef(signed), [told, setTold] = useState(signed);
  useEffect(() => { if (!near) return; let go = true; void sheet('invoice', splitInvoice).then((x) => { if (go) setS(x); }).catch(() => {}); return () => { go = false; }; }, [near]);
  /* signed before, on the page or on an earlier visit of this screen: the line has already gone its way */
  useEffect(() => { if (!signed) { setTold(false); st.current.run = 0; before.current = false; return; } if (before.current || e.reduced) { st.current.run = 9; setTold(true); return; } const t = window.setTimeout(() => { if (!sign.down.current) { before.current = true; setTold(true); } }, 1500); return () => window.clearTimeout(t); }, [signed, sign.signed, sign.down, e]);
  useEffect(() => { a.current?.look(null); b.current?.look(null); }, [told]);
  const watch = (v: RP<HTMLElement>) => { if (told) return; const r = v.currentTarget.getBoundingClientRect(), x = PAD.x * K + X + ((v.clientX - r.left) / r.width) * PAD.w * K; a.current?.look([(x - 720) / 9 + 20, 24], 'follow'); b.current?.look([(x - 720) / 9 - 20, 24], 'follow'); }, leave = () => { if (!told) { a.current?.look(null); b.current?.look(null); } };

  useLoop(near && !!s, (_, dt) => {
    const o = st.current, c = cv.current; if (!c || !s) return; o.p = e.reduced ? 1 : Math.min(1, o.p + dt / 1.5); /* the line waits as long as the pen is on the paper */ if (signed && o.p >= 1) { if (!before.current && sign.down.current) o.run = 0; else o.run = Math.min(9, o.run + dt); } if (sign.sample.current < 1) { sign.sample.current = e.reduced ? 1 : Math.min(1, sign.sample.current + dt / 0.9); o.v++; if (sign.sample.current < 1) o.run = Math.min(o.run, 0); }
    const cw = c.clientWidth, d = Math.min(2, devicePixelRatio || 1), W = Math.round(cw * d * e.S), H = Math.round((W * BOX.h) / BOX.w); if (!W) return; const key = `${o.p.toFixed(3)}:${Math.min(2, o.run).toFixed(3)}:${o.v}:${W}`; if (key === o.key) return; o.key = key; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    paint(c, (L, pw) => {
      const q = pw / BOX.w, m: M = [K * q, 0, 0, K * q, (X - BOX.x) * q, (Y - BOX.y) * q], k = (K / 0.26) * q, wm: M = [k, 0, 0, k, (X - BOX.x) * q - 826 * k, (Y - BOX.y) * q - 262 * k], r = o.run - 0.45, hit = smooth(0.9, 1.05, r);
      for (const [n, f, t] of PARTS) put(L, s, n, m, { u: line(f, t, o.p), thick: n === 'ticks' ? 1.6 : 1.12 }); for (let i = 0; i < 22; i++) put(L, s, `d${i}`, m, { u: line(0.4 + i * 0.01, 0.46 + i * 0.01, o.p), thick: 1.1 + 0.6 * hit });
      const gold = { m: wm, color: GOLD, over: true }; run(L, 'feb1', WIDE.ways[1]!.piece(0, line(0, 0.55, r)), 3.6 / k, gold); run(L, 'feb2', WIDE.ways[2]!.piece(0, line(0.55, 0.95, r)), 3.6 / k, gold);
      const l = write(o.ink.clear(), sign.now.current, 3.4 / (K * q) * Math.max(0.8, q), sign.sample.current); if (l.n) { L.set('feb3', l.data, l.n, true); L.draw('feb3', { m, color: GOLD, over: true }); }
    });
  });
  const rest = (x: number): [number, number] => (told ? [0, 1] : [x, 24]);
  return (
    <>
      <Lockup w={w} line="Concept, 2026" {...at(88, 74)} />
      <div className="fe-top" {...at(320, 90, 800)}>
        <h2 className="k-h b-q">{told ? 'You just signed for a thief.' : 'Who really looked?'}</h2>
        <p className="b-p" aria-live="polite">{told ? 'Not your fault: the old account number isn’t on this page.' : 'An AI prepared this payment. It needs your signature.'}</p>
      </div>
      <div {...at(150, 200, 540)}><Eyes ref={a} who="a" far on={near} ms={1500} thick={1.5} rest={rest(20)} follow={told ? [13, 9] : undefined} alt="A pair of eyes, engraved like the portrait on a banknote. They watch the pen." portal="foureyes" /></div>
      <div {...at(750, 200, 540)}><Eyes ref={b} who="b" far on={near} ms={1500} thick={1.5} rest={rest(-20)} follow={told ? [13, 9] : undefined} alt="A second pair of eyes. It watches the same pen." /></div>
      {/* the golden line of the board: it passes under the slip and is the line to sign on. After that it has turned back */}
      <i className="fe-gap" {...at(491, 656, 241, 16)} /><i className="fe-gap" {...at(935, 656, 24, 16)} /><i className="fe-gap fe-back" data-on={signed && here ? '' : undefined} {...at(950, 656, 504, 16)} />
      <canvas ref={cv} className="fe-slipc" role="img" aria-label="An approval slip. Three ticks: supplier known since 2019, amount matches the order, not paid before. Below them, without a tick: bank details updated." {...at(BOX.x, BOX.y, BOX.w, BOX.h)} />
      <div className="fe-bpad" data-grab="" aria-hidden="true" {...at(PAD.x * K + X, PAD.y * K + Y, PAD.w * K, PAD.h * K)} {...sign.on} onPointerMove={(v) => { watch(v); sign.on.onPointerMove(v); }} onPointerDown={(v) => { watch(v); sign.on.onPointerDown(v); }} onPointerLeave={leave} />
      <Into slug="foureyes" {...at(88, 700)} />
      <div className="fe-sg" {...at(980, 690)}>{signed ? <Btn size="s" quiet onClick={sign.undo}>Take it back</Btn> : <Btn size="s" quiet onClick={sign.byButton}>Sign for me</Btn>}</div>
      <p className="fe-own" {...at(1112, 700, 240)}>A made-up invoice. No real company. Your signature stays in this window.</p>
    </>
  );
}
