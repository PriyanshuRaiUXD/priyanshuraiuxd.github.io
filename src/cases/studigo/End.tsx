import { useEffect, type CSSProperties } from 'react';
import { enter, gone, Shots } from './Asked';
import { corner, even, hows, inSight, lay, paint, part, SET, shots, warm, world, type P2, type Place, type Scene } from './acts';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { STORY } from './story';
import { you } from './Top';
import { triesScenes, triesWays } from './Tries';

/* ONE LINE, AND WHAT CAME OUT. This part takes over the question and the card that follows a "no". The thread runs on,
   straight into the picture: three doors stand one behind the other and open one after the other, front to back. Then
   one walks through: the first door passes by, the wall at the end opens to daylight, and the card comes near. At the
   end the card flies into the finished app, where it is the drawing on the last screen, and the button of the page
   stands in the picture. */
const LIST = STORY.slice(14, 18), MINE = ['qc', 'nc', 'r1', 'r2', 'r3'] as const;
interface Both { scenes: Scene[]; from: (Pose | null)[]; ways: P2[][]; p: Pose[] }
function make(ph: boolean): Both {
  const L = lay(ph), w = !ph, was = triesScenes(ph)[6]!, away = gone(ph), yo = you(ph);
  /* line and end: the point everything runs to, half the width and the height of the nearest opening, where the floor ends, how far away the four walls are */
  const A = w ? { vx: 720, vy: 576, hw: 250, up: 172, hb: 800, w0: 0.94, w1: 0.6, w2: 0.37, w3: 0.2 } : { vx: 195, vy: 600, hw: 150, up: 226, hb: 834, w0: 0.92, w1: 0.6, w2: 0.38, w3: 0.21 }, ya = (q: number) => A.vy + (A.hb - A.vy) * q;
  const E = w ? { vx: 720, vy: 420, hw: 300, up: 196, hb: 740, w0: 6, w1: 0.86, w2: 0.56, w3: 0.35 } : { vx: 195, vy: 430, hw: 150, up: 250, hb: 760, w0: 6, w1: 0.8, w2: 0.53, w3: 0.34 }, ye = (q: number) => E.vy + (E.hb - E.vy) * q;
  const ck = (w ? 60 : 42) / 280, far: Place = [A.vx, ya(0.235) - (w ? 40 : 28) + 80 * ck, ck, 0, { w: 1.7 }], cw = w ? 280 : 190, cy = w ? 606 : 668, cx = E.vx + (w ? 30 : 46), near: Place = [cx, cy + (80 * cw) / 280, cw / 280, -5];
  /* the finished app: three phones wide, one on the phone. The card ends where the drawing of the card stands on the last screen */
  const k = w ? 0.92 : 0.9, py = w ? 318 : 292, px = w ? [119.8, 540.6, 961.4] : [19.5], into: Place = w ? [px[2]! + 113 * k + 140 * 0.539, py + 119 * k + 80 * 0.539, 0.539, 0, { p: 0, w: 1.3 }] : [195, py + 40, 0.3, 0, { p: 0 }];
  const phones = (dy = 0): Scene => Object.fromEntries(px.flatMap((x, i) => [[`ph${i + 1}`, [x, py + dy]], [`r${i + 1}`, [x, py + dy, k]]]));
  const hall: Scene = { hv: 1, hs: 1, ...A, d0: 1, d1: 1, d2: 1, d3: 0, ws0: 1, ws1: 1, ws2: 1, stp: 1, fs: 1, std: 1 }, off = w ? 2600 : 900, qc = was.qc as Place, nc = was.nc as Place, press = was.press as Place;
  const scenes: Scene[] = [
    { ...was, ...hall, hs: 0, d0: 0, d1: 0, d2: 0, ws0: 0, ws1: 0, ws2: 0, stp: 0 },
    { ...hall, ...(w ? { ...yo, cor: 1 } : { ...away, suit: [60, 846, 0.64], /* the hallway fills the window: thread and floor lie where the button of the page would be */ cor: 1 }), pv: 0, card: far, qc: [qc[0] - off, qc[1], qc[2]], nc: [nc[0] + off, nc[1], nc[2]], press: [press[0] - (w ? 900 : 420), press[1] + 760, press[2]], way: 1, wp: 1, wz: 1, wth: w ? 5 : 4, ...(ph ? { p0: 300, p1: 800 } : null) },
    { ...hall, ...E, d3: 1, ws0: 0, ws1: 0, ws2: 0, stp: 0, ...away, cor: 0, pv: 0, suit: w ? [250, 806, 160 / 150, 0, { p: 0 }] : [62, 846, 0.64, 0, { p: 0 }], suitin: w ? [250, 806, 160 / 150] : [62, 846, 0.64], card: near, way: 2, wp: 1, wz: 1, wth: w ? 5 : 4, ...(ph ? { p0: 180, p1: 800 } : null) },
    { ...hall, ...E, w1: 7, w2: 7, w3: 7, d3: 1, hv: 0, std: 0, ws0: 0, ws1: 0, ws2: 0, stp: 0, fs: 0, ...away, cor: 0, pv: 0, suitin: w ? [250, 806 + 1100, 160 / 150] : [62, 846 + 800, 0.64], card: into, ...phones(), use: 1, way: 2, wp: 0, wz: 1, ...(ph ? { p0: 196, p1: 640 } : null) },
  ];
  const ways: P2[][] = [triesWays(ph)[9]!, even([[A.vx, L.H + 6], [A.vx, ya(0.6)], [A.vx, ya(0.245)]], 160, 0), even([[E.vx, ye(0.2)], [E.vx, (ye(0.2) + cy) / 2 - 12], [cx - cw * 0.06, cy + cw * 0.1]], 160, 0.6)];
  const from: (Pose | null)[] = [null, null, null, /* the phones wait below the window */ enter(phones(w ? 1150 : 900))];
  return { scenes, from, ways, p: part(scenes) };
}
const memo = new Map<string, Both>();
const all = (ph: boolean) => { const key = `${ph}${world.order.join('')}`; let m = memo.get(key); if (!m) memo.set(key, (m = make(ph))); return m; };
const io = (u: number) => { const v = u < 0 ? 0 : u > 1 ? 1 : u; return v * v * (3 - 2 * v); };
const HOWS: How[] = [{},
  /* the two cards and the finger go · the picture opens from its middle · the thread becomes one straight line · door after door opens before it, front to back · the card at the end · you */
  { qc: [0, 400, 'i'], nc: [0, 400, 'i'], press: [0, 350, 'i'], hs: [350, 600], stp: [700, 300, 'l'], ws0: [700, 400, 'l'], ws1: [800, 400, 'l'], ws2: [900, 400, 'l'], way: [300, 650], wth: [300, 650], d0: [1100, 500], d1: [1550, 500], d2: [2000, 500], card: [2450, 350, 'l'], suit: [900, 600, 'o'], pass: [900, 600, 'o'], hand: [900, 600, 'o'], 'bpass.p': [1400, 250, 'l'], cor: [900, 1] },
  /* one walks through: the first door passes by, the others come nearer, the wall at the end opens to daylight · the card comes near · the thread runs from the street to the card */
  { w0: [0, 1150, 'i'], w1: [0, 1200], w2: [0, 1200], w3: [0, 1200], vx: [0, 1200], vy: [0, 1200], hw: [0, 1200], up: [0, 1200], hb: [0, 1200], d3: [450, 650], ws0: [0, 250, 'l'], ws1: [0, 300, 'l'], ws2: [0, 300, 'l'], stp: [0, 200, 'l'], card: [100, 1150], way: [100, 1100], suit: [0, 900], 'suit.p': [900, 1], suitin: [900, 1], pass: [0, 500, 'i'], hand: [0, 500, 'i'], 'bpass.p': [0, 150, 'l'], cor: [0, 1] },
  /* out into the daylight: the doors pass by · the finished app comes up, the last screen first, and the card flies into it · the two others · the button comes last */
  { w1: [0, 750, 'i'], w2: [60, 750, 'i'], w3: [120, 750, 'i'], std: [350, 350, 'l'], hv: [820, 1], fs: [0, 1], wp: [0, 300, 'l'], suitin: [0, 650, 'i'], ph3: [700, 800, 'o'], r3: [700, 800, 'o'], card: [800, 750], 'card.p': [1550, 1], ph2: [1150, 750, 'o'], r2: [1150, 750, 'o'], ph1: [1350, 750, 'o'], r1: [1350, 750, 'o'], use: [2150, 1] },
];
const SAY = [0, 1250, 1000, 1500], LEN = 148, STOPS = [0, 12, 70, 128].map((v) => v / LEN), STANDS = [0, 1400, 1200, 1200];
/** the button of the page takes its place in the picture: where the mark .sg-use stands */
function seat(on: boolean) {
  const page = document.querySelector<HTMLElement>('.p-studigo'), b = page?.querySelector<HTMLElement>('.f-always > .f-go'), m = page?.querySelector<HTMLElement>('.sg-use'); if (!page || !b || !m) return;
  if (!on) { page.removeAttribute('data-use'); return; }
  /* never on the words: in a low window they reach further down than in the drawing */
  const r = m.getBoundingClientRect(), c = getComputedStyle(b), W = document.documentElement.clientWidth, said = m.closest('.n-stage')?.querySelector('.n-w > div[data-on]')?.getBoundingClientRect(), y = Math.max(r.top, said && said.right > r.left ? said.bottom + 10 + b.offsetHeight / 2 : 0); page.style.setProperty('--sg-ux', `${(r.left - (W - parseFloat(c.right) - b.offsetWidth / 2)).toFixed(1)}px`); page.style.setProperty('--sg-uy', `${(y - (innerHeight - parseFloat(c.bottom) - b.offsetHeight / 2)).toFixed(1)}px`); page.setAttribute('data-use', '');
}
const act: Act = {
  veil: true, pose: (i, ph) => all(ph).p[Math.max(0, i)]!, from: (i, ph) => all(ph).from[i] ?? null, how: (i, ph) => hows(all(ph).p[Math.max(0, i - 1)]!, /* on the phone the button of the page goes before the hallway opens into its corner */ ph && i === 1 ? { ...HOWS[1], cor: [250, 1] } : ph && i === 2 ? { ...HOWS[2], cor: [1000, 1] } : HOWS[i] ?? {}, SET, all(ph).from[i]), say: (i) => SAY[i] ?? 0,
  /* the thread is short while it turns into the line, then it runs on as each door opens */
  fx: (i, t, s, ph) => { /* on the phone the card lies in the corner of the button until it flies: the button waits and appears at its seat */ if (ph && i === 3 && t < 2150) s.cor = 1; if (i === 1) s.wp = t < 300 ? 1 : t < 950 ? 1 - 0.84 * io((t - 300) / 650) : t < 1100 ? 0.16 : t < 1550 ? 0.16 + 0.41 * io((t - 1100) / 420) : t < 2000 ? 0.57 + 0.28 * io((t - 1550) / 420) : 0.85 + 0.15 * io((t - 2000) / 420); },
  paint: (g, s, V, ph) => paint(g, s, V, ph, all(ph).ways),
  dom: (s, el) => { shots(s, el, MINE); corner(s, el); if (inSight(el)) seat(s.use! > 0.5); },
  warm: () => warm('a', 'c', 'd'),
};

export function End() {
  const { sec, box, cv, pic, said, phone } = useStage(act, STOPS, STANDS);
  /* the picture goes up with the page at the end, and the button goes with it */
  useEffect(() => { const on = () => { if (document.querySelector('.p-studigo[data-use]')) seat(true); }; window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); seat(false); }; }, []);
  return (
    <section ref={sec} id="end" data-part="One line" className="n-st sg sg-veil" style={{ '--len': LEN } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} key={phone ? 'p' : 'w'} className="n-pic"><i data-k="here" hidden /><Shots names={phone ? MINE.filter((n) => n !== 'r2' && n !== 'r3') : MINE} /><i className="sg-use" aria-hidden="true" /></div>
        <canvas ref={cv} role="img" aria-label="Three open doors one behind the other: the town hall, the immigration office, the bank. The golden thread runs straight through them to a card at the end. Then the card lies in front, in daylight." />
        <Words list={LIST} said={said} mute={0} />
      </div>
    </section>
  );
}
