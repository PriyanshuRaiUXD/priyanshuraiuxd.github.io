import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { Coins } from './Coins';
import { euro, LINDNER } from './data';
import { FREE, ring, useBox } from './parts';
import { Other } from './Phone';
import { ends, useApp, useMoment, useStore, type Device } from './state';
import { coins, OUT, PARTS, REIMANN, SCREENS, type List } from './tries';

/* What lies to the right of your phone, the end of the golden line: an empty
   hand, the coins of a day, a hand with sleeping coins, a hand that has the money
   on a string. Coins come along the line and leave along it, and every one of
   them is moved by the browser alone (offset-path), nothing runs on every frame.
   The page may lay its engraving in here (`art`), without it everything works. */
export interface Art { /** behind the coins, as large as the box */ hand?: ReactNode; /** in front of them: they slide under it */ cuff?: ReactNode; /** the frame around a glass of 289 x 625 times k */ phone?: (glass: ReactNode, k: number) => ReactNode; /** the head of S. Reimann, on the card and in the oval */ face?: ReactNode }

/** Where everything stands. Wide: the box begins at the right edge of your glass and is as high as the stage, 810 units, the golden line lies at 603. On a phone it lies above the app, 390 units wide, and the hand stands on its lower edge. */
export function spots(w: number, h: number) {
  const tall = h < 480 && w < 700, k = tall ? w / 390 : h / 810, all = { tall, k, w, h };
  return tall ? { ...all, r: 22, seats: [322, 270, 218, 166], home: 640, step: 4.8, base: 133, m: 36, dx: 8, gap: 18, dot: 2.7, mine: 204 * k, five: [38, 78, 58] as const } : { ...all, r: 28 * k, seats: [402, 338, 274, 210], home: 620, step: 9.6 * k, base: 603 * k, m: 87.5 * k, dx: 11 * k, gap: 18 * k, dot: 4.2 * k, mine: 280 * k, five: [84, 100, 310] as const };
}
type Spot = ReturnType<typeof spots>; type P = readonly [number, number];
/* the golden line in units, from the cuff through the palm to the fingertip. Then the two bends down to the phone: as it was drawn, and as it hangs */
const WIDE = { palm: [[640, 567], [585, 566], [494, 563], [431, 561], [369, 554], [306, 546], [244, 540], [181, 536], [150, 532], [119, 524], [88, 520], [66, 530]], own: [[44, 560], [40, 603]], low: [[70, 596], [44, 660]], end: [22, 603], far: [-90, 603] }, TALL = { palm: [[520, -92], [450, -92], [393, -93], [351, -93], [285, -105], [240, -112], [167, -120], [142, -127], [117, -132], [104, -127]], own: [[40, -122], [8, -70]], low: [[110, -64], [66, -10]], end: [8, 0], far: [8, 60] };
const mix = (a: number, b: number, u: number) => a + (b - a) * u, both = (f: (c: 0 | 1) => number): P => [f(0), f(1)], far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** the string as a path, and where one lies on it. `pull`: -1 it hangs, 0 as it was drawn, 1 tight. All ways are measured from the cuff, so in the palm nothing changes when it gets tight */
export function string(g: Spot, pull: number) {
  const L = g.tall ? TALL : WIDE, at = (p: readonly number[]) => both((c) => p[c]! * g.k + (c && g.tall ? g.h : 0)), q = L.palm.map(at), B = q[q.length - 1]!, A = at(L.end), F = at(L.far), n = q.length - 1;
  const [C, D] = [0, 1].map((i) => { const own = at(L.own[i]!), low = at(L.low[i]!); return both((c) => mix(mix(own[c], low[c], Math.max(0, -pull)), mix(B[c], A[c], (i + 1) / 3), Math.max(0, pull))); }) as [P, P];
  const p: P[] = [q[0]!], way = [0]; for (let i = 0; i < n; i++) for (let j = 1; j <= 5; j++) { const u = j / 5; p.push(both((c) => { const [a, b, d, e] = [q[Math.max(0, i - 1)]![c], q[i]![c], q[i + 1]![c], (q[i + 2] ?? q[i + 1])![c]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); })); way.push(way[way.length - 1]! + far(p[p.length - 1]!, p[p.length - 2]!)); }
  const palm = way[way.length - 1]!, out = (...l: P[]) => l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return { d: `M${out(...p)}C${out(C, D, A)}L${out(F)}`, long: palm + (far(B, C) + far(C, D) + far(D, A) + far(B, A)) / 2 + far(A, F), /** x in units: the way to it, and the place */ to: (x: number) => { const i = p.findIndex((o) => o[0] <= x * g.k); return { way: way[i]!, x: p[i]![0], y: p[i]![1] }; } };
}

/** whoever comes first lies deepest in the hand, and among those of the same day you lie nearest to the fingertip */
const lie = (list: List) => { const o: { e: ReturnType<typeof coins>[number]; i: number }[] = []; for (const e of coins(list).sort((a, b) => a.day - b.day || +(a.who === 'you') - +(b.who === 'you'))) { let i = 0; while (o.some((x) => x.i === i && x.e.when > e.day)) i++; o.push({ e, i }); } return o; };
type Go = 'seat' | 'home' | 'gone' | 'shut' | 'out';

export function Hand({ art = {}, ...device }: Device & { art?: Art }) {
  useMoment(device); const a = useStore(), s = useApp(), q = s.stop ? s.shot : null, [box, w, h] = useBox<HTMLDivElement>(), g = useMemo(() => spots(w || 590, h || 810), [w, h]), hand = q?.right === 'hand', tied = q?.string === 'tied', tug = tied ? ring(s.pull) : 0;
  const line = useMemo(() => string(g, tied ? -1 + 2 * Math.min(1, tug / FREE) : q?.string === 'path' || !hand ? 0 : 1), [g, tied, hand, q?.string, Math.min(FREE, tug)]); // eslint-disable-line react-hooks/exhaustive-deps
  /* others stay as they are while the hand leaves with them. When a scene begins again, its coins are new ones */
  const was = useRef({ n: 0, list: null as List | null, rings: false, upto: 0 }), o = was.current; if (q && hand) { if (q.list !== o.list || q.rings !== o.rings || q.upto < o.upto) o.n++; Object.assign(o, { list: q.list, rings: q.rings, upto: q.upto }); }
  /* his phone keeps what it said while it leaves */
  const him = q?.him, last = useRef<ReactNode>(null), H = SCREENS.hold; if (him || !last.current) last.current = <Other k={him === 'asleep' ? 'held' : him ?? 'hold'} low name={REIMANN.to} sum={H.sum} day={H.a[1].slice(5)} onPress={a.his} face={art.face} />;
  if (!q || !w) return <div ref={box} className="nn n-hand" />;

  const rows = o.list ? lie(o.list) : [], ring5 = (i: number): P => { const [x, d, y] = g.five; return [(x + d * i) * g.k, y * (g.tall ? 1 : g.k)]; }, high = (p: number, r: number) => { const y = g.base - (p - 69.5) * g.step; return p >= 70 ? Math.min(y, g.base - r - 5) : Math.max(y, g.base + r + 5); };
  let nth = 0, back = 0; const put = (go: Go, seat: number, to: P | null, wait = 0, deep = 0): CSSProperties => { const at = line.to(g.seats[seat]!), lift = go === 'home' ? 0 : -g.r * 0.97; return { '--r': `${g.r}px`, offsetPath: `path("${line.d}")`, offsetDistance: go === 'home' || go === 'shut' ? '100%' : go === 'gone' ? 0 : `${at.way + deep}px`, transform: to && go !== 'gone' && go !== 'home' ? `translate(${to[0] - at.x}px,${to[1] - at.y}px)` : `translate(0,${lift}px)`, '--wait': `${wait}ms`, '--turn': go === 'home' ? '-1.8turn' : to ? '-1turn' : '0turn' } as CSSProperties; };
  const all = rows.map(({ e, i }, n) => {
    const here = e.day <= o.upto, done = here && e.when <= o.upto, home = done && e.what === 'back', go: Go = !here ? 'home' : e.what === 'closed' ? 'shut' : done && e.what === 'gone' ? 'gone' : home || (hand && q.string === 'home') ? 'home' : 'seat', first = here && e.day < OUT;
    return { e, i, go, first, here, awake: o.list === 'string' || go === 'gone' || go === 'home', style: put(go, o.rings ? 1 : i, o.rings ? ring5(n) : null, go === 'seat' && !first ? 90 + 150 * nth++ : go === 'home' && here && e.who !== 'you' ? 90 + 80 * back++ : 0, e.who === 'you' ? Math.max(0, tug - FREE) : 0) };
  }), you = all.find((x) => x.e.who === 'you'), sent = q.you === 'sent' && q.mine === null;
  const mine = hand ? you ?? { go: 'home' as Go, awake: true, style: put('home', 2, null) } : { go: (q.mine !== null ? 'seat' : sent ? 'out' : 'home') as Go, awake: q.you !== 'bed', style: put(q.mine === null && !sent ? 'home' : 'seat', 2, [sent ? g.w + 60 : g.mine, high(q.mine ?? 69, g.r)]) };
  const coin = (id: string, go: Go, awake: boolean, style: CSSProperties, first?: boolean, none?: boolean) => <i key={id} className="n-coin" data-none={none ? '' : undefined} data-you={id === 'you' ? '' : undefined} data-go={go} data-lies={first ? '' : undefined} data-open={awake ? '' : undefined} data-ring={hand && o.rings ? '' : undefined} style={{ ...style, ...(id === 'you' && q.parts && { visibility: 'hidden' }) }} aria-hidden="true"><Face /></i>;
  return (
    <div ref={box} className="nn n-hand" data-tall={g.tall ? '' : undefined} data-right={q.right} data-away={!hand || (g.tall && q.string === 'none') ? '' : undefined} data-low={g.tall && h < 300 ? '' : undefined} data-tied={tied || q.string === 'tight' ? '' : undefined} data-held={tug ? '' : undefined} role="group" aria-label="The other end">
      <i className="n-road" data-on={!hand ? '' : q.string === 'home' && !g.tall ? 'late' : undefined} data-ends={g.tall && !hand && ends(s) ? '' : undefined} style={{ top: g.base }} aria-hidden="true" />
      <div className="n-arm" aria-hidden="true">{art.hand}</div>
      <Chart g={g} on={!hand} />
      <svg width={w} height={h} aria-hidden="true"><path className="n-gold-line n-string" data-tight={tug >= FREE ? '' : undefined} data-home={q.string === 'home' ? '' : undefined} d={line.d} style={{ strokeDasharray: `0 ${hand && q.string === 'path' ? 0 : hand && (tied || q.string === 'tight') ? line.to(g.seats[0]!).way : line.long} ${line.long}` }} /></svg>
      {hand && o.rings && <div className="n-five" aria-hidden="true">{rows.map((_, n) => <i key={n} style={{ left: ring5(n)[0], top: ring5(n)[1], width: g.r * 2.6, height: g.r * 2.6 }} />)}</div>}
      <div className="n-arm">{all.filter((x) => x.e.who !== 'you').map((x) => coin(`${o.n} ${x.e.who}`, x.go, x.awake, x.style, x.first))}</div>
      {coin('you', mine.go, mine.awake, mine.style, false, hand && !!you && !you.here)}
      {q.parts && Array.from({ length: PARTS }, (_, i) => { const gone = q.you === 'sent' && i < Math.min(PARTS - 1, q.day), r = g.r / 2; return <i key={i} className="n-coin n-part" data-go={gone ? 'out' : 'seat'} style={{ '--r': `${r}px`, '--from': `translate(${g.mine + (i % 2 ? r : -r)}px,${high(REIMANN.s, g.r) + (i > 1 ? r : -r)}px)`, '--wait': `${gone ? 0 : i * 30}ms`, transform: `translate(${gone ? g.w + 60 : g.mine + (i - 0.5) * (g.tall ? 34 : 52 * g.k)}px,${high(q.mine!, r)}px)` } as CSSProperties} aria-hidden="true"><Face euro /></i>; })}
      <div className="n-arm" aria-hidden="true">{art.cuff}</div>
      <div className="n-him" data-on={him ? '' : undefined} inert={!him} style={g.tall ? { right: 8, top: 24, width: Math.min(274, w - 60), height: 158 } : { left: 195 * g.k, top: -253.5 * g.k, width: 289 * g.k, height: 625.5 * g.k }}>{art.phone && !g.tall ? art.phone(last.current, g.k) : <div className="n-frame">{last.current}</div>}</div>
    </div>
  );
}

/** the coin of the page with the eyes of the app: closed = the money sleeps, open = it is there */
export const Face = ({ euro }: { euro?: boolean }) => (
  <svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" /><circle className="n-reed" cx="28" cy="28" r="24.600" /><circle cx="28" cy="28" r="22" /><path className="n-shade" d="M46 40.500A22 22 0 0 1 33 49.400M47.500 35.500A21 21 0 0 1 26 48.500M48 31A21 21 0 0 1 43 41" />
    {euro ? <path className="n-euro" d="M37 19.500a11.500 11.500 0 1 0 0 17M17 26h15M17 31h14" /> : <><path className="n-shut" d="M15.500 26.500a5 5 0 0 0 10 0M30.500 26.500a5 5 0 0 0 10 0" /><path className="n-wake" d="M20.500 23.500v7M35.500 23.500v7" /></>}<circle className="n-loop" cx="28" cy="51" r="5" /></svg>
);
/** the payments of the day as coins, and what the line of the bank means */
function Chart({ g, on }: { g: Spot; on: boolean }) {
  const plan = useMemo(() => ({ m: g.m, dx: g.dx, k: g.step, base: g.base, r: g.dot, gap: g.gap }), [g]), x = g.m + g.gap / 2, y = (n: number) => g.base - (n - 70) * g.step, right = g.w - (g.tall ? 16 : 40 * g.k);
  return <svg className="n-plot n-alone" data-on={on ? '' : undefined} width={g.w} height={g.h} aria-hidden="true"><path className="n-axis" d={`M${x} ${y(96)}V${y(g.tall ? 61 : 54.5)}`} />{!g.tall && <text x={x - 4} y={y(96) - 8}>strange</text>}{[90, 70, 60].map((n) => (n > 60 || !g.tall) && <text key={n} data-n="" x={x - 12} y={y(n) + 5 - g.step / 2} textAnchor="end">{n}</text>)}
    {on && <Coins g={plan} late={false} fall />}<text className="n-side" x={right} y={g.base - 13} textAnchor="end">Not now</text><text className="n-side" x={right} y={g.base + 26} textAnchor="end">Send</text></svg>;
}

/** Try 1: thirteen days later the dentist's reminder slides over your phone. It fills the box of the glass and lies over its lower half. A press puts it aside */
export function Letter(device: Device) {
  useMoment(device); const a = useStore(), on = useApp().shot.letter;
  return <div className="nn n-letter" data-on={on ? '' : undefined}><button type="button" inert={!on} onClick={a.aside} aria-label={`A reminder from ${LINDNER.to}, ${euro(LINDNER.eur)}. Put it aside`}><small>{LINDNER.to}</small><b className="k-h">Reminder</b><span>{euro(LINDNER.eur)}</span></button></div>;
}
