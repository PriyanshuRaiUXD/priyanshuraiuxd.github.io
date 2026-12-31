import type { CSSProperties } from 'react';
import { corner, front, hows, lay, paint, part, put, SET, SHOTS, shots, warm, world, type Place, type Scene } from './acts';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { STORY } from './story';
import { topScenes, town, you } from './Top';

/* WHAT FIFTY SAID, AND THE FIRST TRY. This part lies over the end of the one before and takes over the square with
   its knot. The camera goes up and back: the doors become small and the thread is taken in, you are one of fifty, the others draw themselves
   row after row, and 35 of them go dark. Five more come to the front, and each door becomes one of the three screens
   of 2025. The list goes to the left with all five, the word to the right with three. Then the square is back, and
   the three screens fall onto the knot, which doesn't move. */
const LIST = STORY.slice(4, 9), MINE = ['ws', 'ww', 'wt', 'nf'] as const, FIVE = [0, 1, 2, 3, 4];
/** a list of numbers for some things, as a moment has them */
export const enter = (sc: Scene): Pose => { const p: Pose = {}; for (const k in sc) { const v = sc[k]!; if (typeof v === 'number') p[k] = v; else put(p, k, v); } return p; };
interface Both { scenes: Scene[]; from: (Pose | null)[] }
/** you have left the picture downwards: the suitcase, the passport and the hand wait below the window */
export const gone = (ph: boolean): Record<string, Place> => { const yo = you(ph) as Record<string, Place>, down = ph ? 800 : 1100; return { suit: [yo.suit![0], yo.suit![1] + down, yo.suit![2]], pass: [yo.pass![0], yo.pass![1] + down, yo.pass![2], -7], bpass: [0, 0], hand: [yo.hand![0], yo.hand![1] + down, yo.hand![2]] }; };
function make(ph: boolean): Both {
  const L = lay(ph), w = !ph, yo = you(ph) as Record<string, Place>, away = gone(ph);
  /* the far doors · the three screens of 2025 · the five who tried them */
  const fk = w ? 0.3 : 0.27, fy = w ? 358 : 300, fx = w ? [540, 720, 900] : [85, 195, 305], far = { hall: front(fx[0]!, fy, fk, { a: 0.62 }), office: front(fx[1]!, fy, fk, { a: 0.62 }), bank: front(fx[2]!, fy, fk, { a: 0.62 }) };
  const sk = w ? 0.94 : 0.55, sw = 311 * sk, sx = w ? [247.5, 573.8, 900.2] : [14, 205, 109.5], sy = w ? [262, 262, 262] : [204, 204, 400], five = (i: number, dy = 0): Place => (w ? [300 + i * 210, 818 + dy, 1.5] : [43 + i * 76, 786 + dy, 0.92]);
  const behind = (cx: number, cy: number, k = fk): Place => front(cx, cy + 190 * k, k, { a: 0.62 }), mk = w ? 0.4 : 0.3, my = w ? 668 : 700, mx = w ? [507.4, 657.8, 808.2] : [43, 148.3, 253.6];
  const held: Scene = w ? { wt: [236, 268, 0.9], ww: [690, 294, 0.72], nf: [984, 306, 1.06], ar: 1 } : { wt: [114.1, 214, 0.52], ww: [205 + sw / 2, 204 + sw / 2, 0.03, 0, { p: 0 }], nf: [30.4, 506, 0.88] }, r1 = w ? [376, 726, 92, 0.86] : [195, 462, 66, 0.6], r2 = w ? [1030, 726, 92, 0.86] : [195, 756, 66, 0.6];
  const scenes: Scene[] = [
    topScenes(ph)[4]!,
    { ...far, ...away, cor: 0, fl: 1, pv: 0, tg: 0, kx: L.W / 2, ky: fy + (w ? 15 : 11), kr: w ? 13 : 9, ks: 1, kh: 0, tws: 0.42, cy: 1, cn: 49, cd: 35, ...(ph ? { p0: 176, p1: 842 } : null) },
    { hall: behind(sx[0]! + sw / 2, sy[0]! + sw / 2), office: behind(sx[1]! + sw / 2, sy[1]! + sw / 2), bank: behind(sx[2]! + sw / 2, sy[2]! + sw / 2), ws: [sx[0]!, sy[0]!, sk], ww: [sx[1]!, sy[1]!, sk], wt: [sx[2]!, sy[2]!, sk], ...Object.fromEntries(FIVE.map((i) => [`f${i}`, five(i)])), ...away, cor: 0, pv: 0, kx: L.W / 2, ky: fy + 15, kr: 13, ks: 1, kh: 0, tws: 0.42, ...(ph ? { p0: 196, p1: 790 } : null) },
    { ...held, ws: [sx[0]! + sw / 2, sy[0]! + sw / 2, 0.03, 0, { p: 0 }], ...Object.fromEntries(FIVE.map((i) => [`f${i}`, [r1[0]! + (i - 2) * r1[2]!, r1[1]!, r1[3]!]])), ...Object.fromEntries(FIVE.map((i) => [`e${i}`, [r2[0]! + (i - 2) * r2[2]!, r2[1]! - (i < 3 ? 0 : 8), r2[3]! * (i < 3 ? 1 : 0.93), 0, { a: i < 3 ? 1 : 0.3 }]])), ...away, cor: 0, pv: 0, ...(ph ? { p0: 206, p1: 762 } : null) },
    { ...town(ph), cor: w ? 1 : 0, ...(w ? yo : away), house: [L.hx, L.hy, L.hk], tg: 1, kx: L.W / 2, ky: w ? 640 : 590, kr: w ? 84 : 62, ks: 1, wt: [mx[0]!, my, mk], ww: [mx[1]!, my, mk], ws: [mx[2]!, my, mk], nf: [w ? 1182 : 195, w ? 404 : 588, 0.03, 0, { p: 0 }], ...(ph ? { p0: 222, p1: 800 } : null) },
  ];
  const c = (n: string, sc: Scene): [number, number] => { const pl = sc[n] as Place, q = SHOTS[n]!; return [pl[0] + (q.w * pl[2]!) / 2, pl[1] + (q.h * pl[2]!) / 2]; }, small = (n: string, sc: Scene, k = 0.1): Place => { const [x, y] = c(n, sc), q = SHOTS[n]!; return [x - (q.w * k) / 2, y - (q.h * k) / 2, k]; };
  const from: (Pose | null)[] = [null, null,
    /* each screen comes out of its door, the five come up from below */ enter({ ws: small('ws', { ws: [fx[0]! - 155 * fk, fy - 300 * fk, fk] }), ww: small('ww', { ww: [fx[1]! - 155 * fk, fy - 300 * fk, fk] }), wt: small('wt', { wt: [fx[2]! - 155 * fk, fy - 300 * fk, fk] }), ...Object.fromEntries(FIVE.map((i) => [`f${i}`, five(i, w ? 460 : 300)])) }),
    /* the five once more, for the word · the word of today opens beside the arrow */ enter({ ...Object.fromEntries(FIVE.map((i) => [`e${i}`, five(i)])), nf: w ? [966, 395, 0.05, 0, { a: 0 }] : [176, 580, 0.1, 0, { a: 0 }] }),
    /* the doors come back from behind the screens, the third screen comes in from the right, below the words */ enter({ hall: behind(...c('wt', scenes[3]!)), office: w ? behind(...c('ww', scenes[3]!)) : behind(195, 420), bank: behind(...c('nf', scenes[3]!)), ws: [L.W + 40, w ? 330 : 420, mk] }),
  ];
  return { scenes, from };
}
const memo = new Map<string, { p: Pose[]; b: Both }>();
const all = (ph: boolean) => { const key = `${ph}${world.order.join('')}`; let m = memo.get(key); if (!m) { const b = make(ph); memo.set(key, (m = { p: part(b.scenes), b })); } return m; };
export const askedScenes = (ph: boolean) => all(ph).b.scenes;
const each = (n: string, f: (i: number) => How[string]): How => Object.fromEntries(FIVE.map((i) => [`${n}${i}`, f(i)]));
const HOWS: How[] = [{},
  /* the camera goes up and back, the thread is taken in, you leave the picture · you are one of them · the others, row after row · 35 go dark */
  { hall: [0, 1200], office: [0, 1200], bank: [0, 1200], kx: [0, 1200], ky: [0, 1200], kr: [0, 1200], ks: [0, 1200], kh: [0, 500], tws: [0, 1200], pv: [0, 400, 'l'], tree: [0, 350, 'l'], lamp1: [0, 350, 'l'], lamp2: [0, 350, 'l'], house: [0, 350, 'l'], suit: [0, 800, 'i'], pass: [0, 800, 'i'], hand: [0, 800, 'i'], 'bpass.p': [0, 200, 'l'], tg: [250, 800, 'l'], fl: [900, 300, 'l'], cy: [1050, 450, 'l'], cn: [1500, 1250, 'l'], cd: [3100, 900, 'l'] },
  /* the fifty go · door by door a screen, from left to right · five come to the front */
  { cn: [0, 450, 'l'], cy: [250, 200, 'l'], cd: [0, 1], fl: [0, 250, 'l'], hall: [150, 550], ws: [250, 650, 'o'], office: [400, 550], ww: [500, 650, 'o'], bank: [650, 550], wt: [750, 650, 'o'], ...each('f', (i) => [600 + i * 70, 600, 'o']) },
  /* the list goes to the left with all five · the word goes to the right · two step back and turn pale · the arrow · the same word today */
  { 'hall.p': [0, 1], 'office.p': [0, 1], 'bank.p': [0, 1], wt: [0, 950], ...each('f', () => [0, 950]), ws: [0, 450, 'i'], ww: [950, 800], ...each('e', () => [950, 800]), 'e3.a': [1850, 350, 'l'], 'e3.y': [1850, 350], 'e3.k': [1850, 350], 'e4.a': [1850, 350, 'l'], 'e4.y': [1850, 350], 'e4.k': [1850, 350], ar: [2300, 350, 'l'], nf: [2700, 500, 'o'] },
  /* the ten leave · the square is back, the doors come out from behind the screens, the knot lies there · the three screens become small and fall onto it */
  { ...each('f', () => [0, 350, 'l']), ...each('e', () => [0, 350, 'l']), ar: [0, 150, 'l'], nf: [0, 400, 'i'], pv: [300, 500, 'l'], tree: [450, 450, 'l'], lamp1: [450, 450, 'l'], lamp2: [450, 450, 'l'], house: [450, 450, 'l'], hall: [300, 900], office: [300, 900], bank: [300, 900], kx: [0, 1], ky: [0, 1], kr: [0, 1], ks: [0, 1], kh: [0, 1], tws: [0, 1], tg: [1050, 600], wt: [1700, 750, 'i'], ww: [1800, 750, 'i'], ws: [1900, 750, 'i'], suit: [600, 800, 'o'], pass: [600, 800, 'o'], hand: [600, 800, 'o'], 'bpass.p': [1300, 250, 'l'] },
];
const SAY = [0, 2300, 1500, 900, 2000], LEN = 232, STOPS = [0, 12, 70, 128, 186].map((v) => v / LEN), STANDS = [0, 1300, 1300, 1300, 1200];
const act: Act = {
  veil: true, pose: (i, ph) => all(ph).p[Math.max(0, i)]!, from: (i, ph) => all(ph).b.from[i] ?? null, how: (i, ph) => hows(all(ph).p[Math.max(0, i - 1)]!, HOWS[i] ?? {}, SET, all(ph).b.from[i]), say: (i) => SAY[i] ?? 0,
  paint, dom: (s, el) => { shots(s, el, MINE); corner(s, el); }, warm: () => warm('a', 'b'),
};
/** a real screen in the page: the picture, and its words for whoever cannot see it */
export const Shots = ({ names }: { names: readonly string[] }) => <>{names.map((n) => { const q = SHOTS[n]!; return <div key={n} data-k={n} className="sg-sc" data-screen={n} data-white={q.white ? '' : undefined} style={{ width: q.w, height: q.more ? undefined : q.h }}><img src={`/studigo/${q.src}.webp`} alt={q.alt} width={q.crop ? q.crop[2] : q.more ? 344 : q.w} height={q.crop ? q.crop[3] : q.h} decoding="async" style={q.crop ? { marginLeft: -q.crop[0], marginTop: -q.crop[1] } : undefined} />{q.more && <img src={`/studigo/${q.more.src}.webp`} alt="" width={q.more.w} height={q.more.h} decoding="async" />}{q.was && <><img className="sg-was" src={`/studigo/${q.was.src}.webp`} alt="" width={q.was.w} height={q.was.h} decoding="async" style={{ top: q.was.dy }} /><i className="sg-was" style={{ top: q.h * 0.64, width: q.w, height: q.h * 0.36 }} /></>}</div>; })}</>;

export function Asked() {
  const { sec, box, cv, pic, said, phone } = useStage(act, STOPS, STANDS);
  return (
    <section ref={sec} id="asked" data-part="What fifty said" className="n-st sg sg-veil" style={{ '--len': LEN } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} key={phone ? 'p' : 'w'} className="n-pic"><i data-k="here" hidden /><Shots names={MINE} /></div>
        <canvas ref={cv} role="img" aria-label="Fifty students from behind, in rows, before three small doors. Thirty-five of them are drawn darker. Then five more, and the three screens of 2025." />
        <Words list={LIST} said={said} mute={0} />
      </div>
    </section>
  );
}
