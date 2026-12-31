import { useEffect, useRef, useState } from 'react';
import { calmMotion, useLoop, useSticky, useVisible } from '../../../ui/kit';
import { Lines, Loose, rgb } from '../../../ui/lines';
import { isPhone, usePhone } from '../../../phone/when';
import { HEALTHY, moves, TONES } from '../ear';
import { Own } from '../Own';

/* One exam, 320 pictures. Every small picture is a cut through the eardrum
   while it swings at one sound: the wider the lens, the further the skin moves.
   They leave the wall, rise as far as their skin moved, and are the chart. */
const N = TONES, K = 118;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const STEP = [0, 0.27, 0.58], INK = rgb('#f3efe6'), GOLD = rgb('#f4b81c'), PX = [1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number];
/** the swing goes on when one part hands the golden line to the next */
export const beat = { ph: 0 };
/** where the first large picture lies in the window: the flight into the ear lands exactly on it */
const PADT = 74, WORDS = 158, PADB = 78, AXIS = 21, PHONE = { PADT: 70, WORDS: 186, PADB: 88, AXIS: 24 }, /* a phone held sideways, as in zeiss.css */ LOW = { PADT: 62, WORDS: 84, PADB: 14, AXIS: 21 };
const sizes = (H: number) => (isPhone() ? PHONE : H < 500 ? LOW : { PADT, WORDS, PADB, AXIS });
export const first = (W: number, H: number) => { const p = sizes(H), h = H - p.PADT - p.WORDS - p.PADB - p.AXIS, area = h - (!isPhone() && W > h * 1.05 ? 34 : 40) - 14; return { half: Math.min(W * 0.36, area * 0.72), y: p.PADT + p.WORDS + 14 + area * 0.52, swing: 0.62 * moves(K / (N - 1), HEALTHY) }; };

export function Wall() {
  const phone = usePhone(), hand = useRef(phone); hand.current = phone;
  const cv = useRef<HTMLCanvasElement>(null), gl = useRef<Lines | null>(null), pens = useRef({ fine: new Loose(), main: new Loose(), gold: new Loose() }), st = useRef({ t: 0, want: 0, ph: 0, key: '' }), [step, setStep] = useState(0), [see, on] = useVisible<HTMLDivElement>(0.1);
  const sec = useSticky<HTMLElement>((t, into) => { st.current.want = t; see.current!.dataset.cut = into >= 1 ? 'in' : ''; let k = 0; STEP.forEach((s, i) => { if (t >= s - 0.02) k = i; }); setStep(k); });
  useEffect(() => { const L = (gl.current = Lines.on(cv.current!)); return () => L?.end(); }, []);
  useLoop(on, (_, dt) => {
    const s = st.current, c = cv.current, L = gl.current; if (!c || !L) return; const calm = calmMotion(), k = calm ? 1 : 1 - Math.exp(-dt * 9);
    s.t += (s.want - s.t) * k; if (!calm) beat.ph += dt * 5.2; s.ph = beat.ph;
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) s.key = ''; L.size(w, h, d);
    const t = s.t, live = t < 0.34 && !calm, key = live ? '' : t.toFixed(4); if (key && key === s.key) return; s.key = key;
    const wide = !hand.current && w > h * 1.05, cols = wide ? 32 : hand.current && h < 400 ? 20 : 16, rows = N / cols, pad = wide ? Math.max(40, w * 0.09) : 20, top = 14, low = h - (wide ? 34 : 40), area = low - top;
    const cell = Math.min((w - 2 * pad) / cols, area / rows), gx = (w - cell * cols) / 2 + cell / 2, gy = top + (area - cell * rows) / 2 + cell / 2;
    const base = low - 10, high = Math.min(area * 0.9, wide ? 430 : 300), x0 = pad, x1 = w - pad;
    const big = 1 - smooth(0.1, 0.29, t), seen = 1 + (N - 1) * smooth(0.14, 0.46, t);
    const { fine, main, gold } = pens.current, px = new Float32Array(N), py = new Float32Array(N); fine.clear(); main.clear(); gold.clear();
    for (let q = 0; q < N; q++) {
      const f = q / (N - 1), m = moves(f, HEALTHY), r = smooth(0, 1, (t - 0.58 - 0.12 * f) / 0.15);
      const wx = gx + (q % cols) * cell, wy = gy + Math.floor(q / cols) * cell, cx = x0 + f * (x1 - x0), cy = base - m * high;
      let x = mix(wx, cx, r), y = mix(wy, cy, r) - Math.sin(Math.PI * r) * 26, half = mix(cell * 0.40, Math.max(5.5, cell * 0.23), r), pop = 1;
      if (q === K) { const e = big, bx = w / 2, by = top + area * 0.52, H = Math.min(w * 0.36, area * 0.72); x = mix(x, bx, e); y = mix(y, by, e); half = mix(half, H, e); }
      else { const a = q < seen && t > 0.14 ? clamp((seen - q) / 7 + (t > 0.5 ? 1 : 0)) : 0; if (!a) continue; pop = a; }
      px[q] = x; py[q] = y; half *= 0.55 + 0.45 * pop;
      /* the skin at rest is a flat arch; the swing opens it into a lens */
      const swing = half * 0.62 * m * (0.35 + 0.65 * pop), rest = half * 0.17, wideOne = q === K && big > 0.02, seg = wideOne ? 40 : 8, lines = wideOne ? 9 : r > 0.6 ? 2 : 4;
      for (let j = 0; j <= lines; j++) { const v = (j / lines) * 2 - 1, d2 = j === 0 || j === lines ? main : fine, pen = d2 === main ? 0.95 : 0.6; for (let i = 0; i <= seg; i++) { const u = (i / seg) * 2 - 1, e = 1 - u * u, X = x + u * half, Y = y + rest * (0.5 - e) + v * swing * e ** 1.4; if (i) d2.line(X, Y); else d2.move(X, Y, pen); } }
    }
    { const e = c.parentElement!.querySelector<HTMLElement>('.z-nm')!, z = `${w}x${h}`; if (e.dataset.z !== z) { e.dataset.z = z; [...e.children].forEach((x, i) => (x as HTMLElement).style.setProperty('--y', `${c.offsetTop + base - high * (1 - i / 3)}px`)); } }
    L.clear(); L.set('fine', fine.data, fine.n, true); L.set('main', main.data, main.n, true); L.draw('fine', { m: PX, color: INK, alpha: 0.55 }); L.draw('main', { m: PX, color: INK });
    /* the one big picture is alive */
    if (big > 0.02) { const f = K / (N - 1), m = moves(f, HEALTHY), bx = px[K]!, by = py[K]!, H = Math.min(w * 0.36, area * 0.72), half = mix(cell * 0.4, H, big), sw = Math.sin(s.ph) * half * 0.62 * m; for (let i = 0; i <= 60; i++) { const u = (i / 60) * 2 - 1, e = 1 - u * u, X = bx + u * half, Y = by + half * 0.17 * (0.5 - e) + sw * e ** 1.4; if (i) gold.line(X, Y); else gold.move(X, Y, 3 * big + 0.8); } }
    /* and then the line runs through all of them */
    const p = smooth(0.83, 0.94, t); if (p > 0) { const e = p * (N - 1); for (let q = 0; q <= e; q++) { if (q) gold.line(px[q]!, py[q]!); else gold.move(px[q]!, py[q]!, 3); } }
    if (gold.n) { L.set('gold', gold.data, gold.n, true); L.draw('gold', { m: PX, color: GOLD, over: true }); }
  });
  const T = [
    [<>All of this is far too small to see.</>, <>At a very loud sound a healthy eardrum moves about one five-hundredth of a hair. So a machine plays a sound and takes a picture with light.</>],
    [<>320 pictures, for one ear.</>, <>One for every sound, from a low hum to a thin whistle.</>],
    [<>Raise each picture as far as the eardrum moved.</>, <>Now they are a line, the mobility chart. That is why line and picture belong to one control.</>],
  ];
  return (
    <section ref={sec} id="pictures" data-part="320 pictures" className="z-wall">
      <div ref={see} className="z-stage">
        <div className="z-words">{T.map(([h, q], i) => <div key={i} data-on={i === step ? '' : undefined} aria-hidden={i !== step}><h2 className="k-h c-h" data-size="m">{h}</h2><p>{q}</p></div>)}</div>
        <canvas ref={cv} role="img" aria-label="320 small sections through the eardrum. They leave their grid, rise to the height their eardrum moved, and form the mobility chart." />
        <div className="z-nm" data-on={step >= 2 ? '' : undefined} aria-hidden="true"><span>300 nm</span><span>200</span><span>100</span></div>
        <div className="z-axis" data-on={step >= 2 ? '' : undefined} aria-hidden="true"><span>low</span><i>all played at 100 dB SPL{phone ? '' : ', very loud'}</i><span>high</span></div>
        <Own className="z-wall-own" />
      </div>
    </section>
  );
}
