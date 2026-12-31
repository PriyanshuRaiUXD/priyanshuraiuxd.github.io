import { calm } from '../../ui/kit';
import { GOLD, INK, move, mul, thing, turn, type Glass, type M, type Thing } from './glass';
import * as A from './pen.js';
import type { Pose } from './stage';

/* WHAT STANDS ON THE GLASS. Every thing of the story is made once, the first time it is needed (`T`), and the two
   places of the story are painted from the numbers of a moment: the river with its bridge and its crane, and a desk
   with what lies on it. A desk can become the first row of the tool (`mo`): the person its head, the carousel and
   the piece their signs, the edge of the table the row. */
const { DECK, HOLE, W } = A, CP = A.craneParts(), POSES = ['stand', 'watch', 'rain', 'snow', 'wave'];
const EDGE: [number, number][] = [[210, 690], [1230, 690], [1230, 716], [210, 716]];
const plates: Record<string, unknown> = {};
const MAKE: Record<string, () => string> = {
  land: () => A.land(), trees: () => A.tree(1330, DECK, 58, 3) + A.tree(1256, DECK, 38, 7), bl: () => A.half(0), br: () => A.half(1), mid: () => A.at(A.BX + 3 * W, DECK, A.frame()),
  jib: () => CP.jib, body: () => CP.body, hook: () => CP.hook, slung: () => A.slung(74.5), head: () => A.manParts().head, ghost: () => A.ghost(), piece: () => A.piece(),
  desk: () => A.desk(690), edge: () => A.box(EDGE, 'g c') + A.hatch(EDGE, 0, 3.2, { cut: 0.25, k: 'f' }), desk2: () => A.desk(600, { x0: 560, x1: 1290 }) + A.path('M150 786H1330', 'l'), car: () => A.carousel(), tel: () => A.telephone(), chair: () => A.chair(),
  list: () => { const x = 570, y = 356; return A.path(`M${x} ${y}h300v356h-300Z`, 'g c') + A.hatch([[x + 300, y + 8], [x + 309, y + 14], [x + 309, y + 366], [x + 10, y + 366], [x + 6, y + 356], [x + 300, y + 356]], 45, 3.2) + A.each(10, (i) => A.path(`M${x + 28} ${y + 44 + i * 31}H${x + 226}`, 'f') + A.path(`M${x + 248} ${y + 26 + i * 31}h20v20h-20Z`, 'l')) + A.at(905, 640, A.box([[0, 0], [150, 0], [172, 7], [150, 14], [0, 14]], 'g c') + A.hatch([[14, 0], [150, 0], [150, 14], [14, 14]], 0, 3) + A.path('M150 0V14M14 0V14', 'l') + '<path class="full" d="M164 4.500L172 7L164 9.500Z"/>'); },
  listp: () => { const x = 570, y = 356; return A.path(`M${x} ${y}h300v356h-300Z`, 'g c') + A.hatch([[x + 300, y + 8], [x + 309, y + 14], [x + 309, y + 366], [x + 10, y + 366], [x + 6, y + 356], [x + 300, y + 356]], 45, 3.2) + A.each(10, (i) => A.path(`M${x + 28} ${y + 44 + i * 31}H${x + 226}`, 'f') + A.path(`M${x + 248} ${y + 26 + i * 31}h20v20h-20Z`, 'l')) + A.at(x + 112, y + 388, A.box([[0, 0], [150, 0], [172, 7], [150, 14], [0, 14]], 'g c') + A.hatch([[14, 0], [150, 0], [150, 14], [14, 14]], 0, 3) + A.path('M150 0V14M14 0V14', 'l') + '<path class="full" d="M164 4.500L172 7L164 9.500Z"/>'); },
  sun: () => A.sun(0, 0, 30), rain: () => A.rain(-10, 1450, 215, 700), snow: () => A.snow(300, 1200, 300, 640), rainp: () => A.rain(540, 900, 180, 590, 170), snowp: () => A.at(0, 0, A.snow(900, 1500, 320, 960, 250), '', 0.6), he: () => A.person(plates.he, 2.15), she: () => A.person(plates.she, 1.93),
};
POSES.forEach((p, i) => { MAKE[`man${i}`] = () => A.manParts(p).body; });
const made = new Map<string, Thing>();
export const T = (k: string): Thing => { let t = made.get(k); if (!t) made.set(k, (t = thing(`nx-${k}`, MAKE[k]!()))); return t; };
export const has = (k: string) => made.has(k) || (k !== 'he' && k !== 'she') || !!plates[k];
/** the two people come as plates, everything else is cut here: in quiet moments, before it is needed */
export async function warm(names: string[]) {
  for (const k of names) { if ((k === 'he' || k === 'she') && !plates[k]) { try { plates[k] = await (await fetch(`/board/plates/nexuspm-sits-${k === 'he' ? 'david' : 'samantha'}.json`)).json(); } catch { continue; } } await calm(); T(k); }
}
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), io = (u: number) => u * u * (3 - 2 * u), P2 = (p: number) => (p >= 1 ? 2 : p);
const lerp = (a: M, b: M, t: number): M => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t, a[5] + (b[5] - a[5]) * t];
/** the camera of the stills that stand nearer: `near` times as large, the hook stays in the middle */
export const near = (n: number) => ({ rk: n, rx: 760 - 762 * n, ry: 462 - 452 * n });

/** every number a moment can have, and what it is when nothing is said */
export const BASE: Pose = {
  /* the river: how strong, how much of it is drawn, where the camera stands, the trees on the right, the middle piece of the bridge, only between two heights (c0, c1) */ ra: 0, rp: 1, rx: 0, ry: 0, rk: 1, tr: 0, mid: 0, clip: 0, c0: 238, c1: 710,
  /* the crane: how far to the right it still is, how high its jib stands, how much rope is out, the swing of the hook, the piece on it */ cx: 700, jib: 0, rope: 1, swing: 0, load: 0,
  /* the man: which of five, how much of him is drawn, how far he looks up, where he stands */ man: 0, mp: 0, look: 0, mx: 806,
  /* where the walkway ends, sun, rain, snow, more of both where the camera stands near */ gold: HOLE - W / 2 - 1, sun: 0, sunx: 330, suny: 300, sunk: 1, rain: 0, snow: 0, wd: 0,
  /* the desk: how strong, where its camera stands (dy = how far below), which one, how far it has become a row, where the dark bar of that row begins */ da: 0, dy: 0, dx: 0, dk: 1, dv: 0, mo: 0, mb: 10,
  /* on it: he, she, the piece (place, size, how much is drawn), the carousel, the telephone and its shaking, the chair */ he: 0, she: 0, px: 650, py: 586.5, pk: 1.25, pp: 0, car: 0, kx: 720, ky: 586.5, kk: 0.72, tel: 0, tlx: 900, tly: 682, tlk: 1.35, ring: 0, ch: 0, chx: 360, chy: 786, chk: 1.12, tb: 1,
  /* small beside the three gaps: she and the telephone */ m1: 0, m1x: 370, m1y: 436, m1k: 0.56 / 1.93, m2: 0, m2x: 372, m2y: 556, m2k: 0.66,
  /* ten cranes: how many are drawn, how strong, the ground under the first one and where it stands, where the others stand · the list: how much is drawn, how far its golden line has come, its camera */ tn: 0, ta2: 1, gl0: 0, tcx: 0, tns: 0.46, tx0: 60, ty0: 356, tdx: 284, tdy: 250, tcol: 5, lp: 0, lg: 0, lk: 1, lx: 0, ly: 0, lv: 0,
  /* the outline of the missing piece */ gp: 0, ga: 1, gx: HOLE - W / 2, gy: DECK, gk: 1,
  /* the phone: the picture lies between these two heights of a window of 390 x 844, and how it is held when there is more room than it needs (1 = at the lower edge) */ p0: 250, p1: 770, pa: 1,
};

/** the crane, its hook at 0, 0 of C when all the rope is out and the jib is down. p = how much of it is drawn */
export function crane(g: Glass, C: M, jib: number, rope: number, swing: number, load: boolean, p = 2, a = 1, pen = 1) {
  const [fx, fy] = CP.foot, r = (jib * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r), at = (x: number, y: number): [number, number] => [fx + (x - fx) * co - (y - fy) * si, fy + (x - fx) * si + (y - fy) * co], [tx, ty] = at(CP.tip[0], CP.tip[1]);
  g.put(T('jib'), mul(C, turn(jib, fx, fy)), p, a, pen); g.put(T('body'), C, p, a, pen); if (p < 1) return;
  /* the two ropes that hold the jib run from its upper end to the mast */
  for (const [u, v] of [[12, -2], [60, 14]] as const) g.line([...at(CP.tip[0] + u, CP.tip[1] + v), CP.top[0], CP.top[1]], 0.8, C, INK, a);
  const len = 44 + 132 * rope, H = mul(C, mul(move(tx - 14, ty + len), turn(swing, 0, -len)));
  g.line([-4, 2 - len, -4, -34], 1.2, H, INK, a); g.line([4, 5 - len, 4, -34], 1.2, H, INK, a); g.put(T('hook'), H, 2, a, pen); if (load) g.put(T('slung'), H, 2, a, pen);
}
export function river(g: Glass, s: Pose, V: M) {
  const a = s.ra!; if (a <= 0.01) return; const R = mul(V, [s.rk!, 0, 0, s.rk!, s.rx!, s.ry!]), p = P2(s.rp!);
  /* a picture that stands nearer is cut off below the words and above what lies under it */
  if (s.clip! > 0.5) g.clip(0, V[5] + s.c0! * V[3], g.W, (s.c1! - s.c0!) * V[3]);
  g.put(T('land'), R, p, a); if (s.tr! > 0) g.put(T('trees'), R, P2(s.tr!), a); if (s.sun! > 0) g.put(T('sun'), mul(R, move(s.sunx!, s.suny!, s.sunk!)), P2(s.sun!), a);
  g.put(T('bl'), R, p, a); g.put(T('br'), R, p, a); if (s.mid! > 0) g.put(T('mid'), R, P2(s.mid!), a);
  if (s.mp! > 0) { const k = Math.round(s.man!), mm = mul(R, k === 4 ? move(640, DECK, 1.15) : move(s.mx!, DECK, -1.15, 1.15)); g.put(T(`man${k}`), mm, P2(s.mp!), a); if (s.mp! > 0.6) g.put(T('head'), mul(mm, turn(-17 * s.look!, 0, -46)), 2, a); }
  if (s.cx! < 640) crane(g, mul(R, move(HOLE + s.cx!, DECK - 74)), s.jib!, s.rope!, s.swing!, s.load! > 0.5, 2, a);
  g.line([-1600, DECK - 1, s.gold!, DECK - 1], 5, R, GOLD, a);
  const near = s.wd! > 0.5; if (s.rain! > 0) g.put(T(near ? 'rainp' : 'rain'), R, 2, a * s.rain!); if (s.snow! > 0) g.put(T(near ? 'snowp' : 'snow'), R, 2, a * s.snow!);
  g.open();
}

/** where the things of a desk go when the desk becomes the first row of a tool with the measures G */
const rows = new Map<A.Measures, { head: M; car: M; edge: M }>();
const rowOf = (G: A.Measures) => { let r = rows.get(G); if (!r) { const w = 15 * G.dw - 3, y = G.ys[0]!; rows.set(G, (r = { head: move(G.hx, y + G.bh / 2 + 16.5, 0.085), car: move(G.gx + 1.5 + G.sx, y + G.bh / 2 + 12.5, 0.115), edge: [w / 1020, 0, 0, G.bh / 26, G.gx + 1.5 - (210 * w) / 1020, y - (690 * G.bh) / 26] })); } return r; };
export function desk(g: Glass, s: Pose, V: M, G: A.Measures = A.TOOL) {
  const a = s.da!; if (a <= 0.01) return; const L: M = [s.dk!, 0, 0, s.dk!, s.dx!, s.dy!], D = mul(V, L), mo = s.mo!, e = io(mo), out = a * (1 - io(clamp((mo - 0.72) / 0.28))), stay = a * (1 - clamp(mo * 3.2)), R = rowOf(G), to = (m: M, r: M) => mul(V, lerp(mul(L, m), r, e));
  for (const k of ['he', 'she'] as const) if (s[k]! > 0 && has(k)) g.put(T(k), to(move(720, 676), R.head), P2(s[k]!), out);
  if (s.ch! > 0) g.put(T('chair'), mul(D, move(s.chx!, s.chy!, s.chk!)), P2(s.ch!), a);
  g.put(T(s.dv! > 0.5 ? 'desk2' : 'desk'), D, 2, stay * s.tb!); if (mo > 0 && s.dv! < 0.5) g.put(T('edge'), to([1, 0, 0, 1, 0, 0], R.edge), 2, out);
  /* the piece has its own place on the glass: it comes to the desk from the hole, or from its square in the row of days */
  if (s.pp! > 0) g.put(T('piece'), mul(V, lerp(move(s.px!, s.py!, s.pk!), move(G.gx + s.mb! * G.dw + G.sx - 8, G.ys[0]! + G.bh / 2 - 10.5, 0.19), e)), P2(s.pp!), out);
  if (s.car! > 0) g.put(T('car'), to(move(s.kx!, s.ky!, s.kk!), R.car), 2, out * s.car!);
  if (s.tel! > 0) g.put(T('tel'), mul(D, mul(move(s.tlx!, s.tly!, s.tlk!), turn(s.ring!, 0, -40))), P2(s.tel!), stay);
}
/** which of the ten days were wrong */
export const WRONG = [2, 6];
/** ten days the last tool named: the crane of the bridge and nine sisters, each over its own hole. Eight carry the piece and the walkway runs on; two came for nothing: an empty hook, the outline of the piece, and the walkway ends */
export function ten(g: Glass, s: Pose, V: M) {
  const n = s.tn!; if (n <= 0) return; const k = s.tns!, a = s.ta2!, col = Math.round(s.tcol!), gw = Math.max(5, 3.4 / k);
  for (let i = 0; i < 10; i++) {
    const p = Math.max(0, Math.min(1, n - i)); if (p <= 0) break; const C = i ? mul(V, move(s.tx0! + (i % col) * s.tdx!, s.ty0! + Math.floor(i / col) * s.tdy!, k)) : mul(V, mul([s.rk!, 0, 0, s.rk!, s.rx!, s.ry!], move(HOLE + s.tcx!, DECK - 74))), ok = !WRONG.includes(i), q = a * (i ? io(clamp(p * 1.6 - 0.6)) : s.gl0!), /* small as they are, their pens stay a little stronger */ pen = g.soft ? 1 : 1 + 0.25 * (i ? 1 : clamp((1 - s.rk!) / (1 - k)));
    /* the river still shows the first one */
    if (i || s.cx! >= 640) { if (!ok && q > 0.01) g.put(T('ghost'), mul(C, move(-W / 2, 74)), 2, q, pen); crane(g, C, i ? 0 : s.jib!, i ? 1 : s.rope!, 0, ok, P2(p), a, pen); }
    if (q <= 0.01) continue; g.line([-150, 74, -W / 2, 74], 1.2, C, INK, q); g.line([W / 2, 74, 610, 74], 1.2, C, INK, q);
    if (!ok) { g.line([-W / 2, 47, -W / 2, 152], 1.8, C, INK, q); g.line([W / 2, 47, W / 2, 152], 1.8, C, INK, q); }
    g.line([-150, 73, ok ? 610 : -W / 2 - 1, 73], gw, C, GOLD, q);
  }
}
/** a sheet of paper with ten lines and ten boxes, and a pencil: what one can do today */
export function list(g: Glass, s: Pose, V: M) { if (s.lp! <= 0) return; const L = mul(V, [s.lk!, 0, 0, s.lk!, s.lx!, s.ly!]); g.line([-400, 690, -400 + 2240 * s.lg!, 690], 5, L, GOLD); g.put(T(s.lv! > 0.5 ? 'listp' : 'list'), L, P2(s.lp!)); }
/** small, beside the three gaps: why each of them happened */
export function minis(g: Glass, s: Pose, V: M) { if (s.m1! > 0 && has('she')) g.put(T('she'), mul(V, move(s.m1x!, s.m1y!, s.m1k!)), P2(s.m1!)); if (s.m2! > 0) g.put(T('tel'), mul(V, move(s.m2x!, s.m2y!, s.m2k!)), P2(s.m2!)); }
/** the outline of the missing piece, which the camera follows from the hole to the desk */
export function outline(g: Glass, s: Pose, V: M) { if (s.gp! > 0 && s.ga! > 0.01) g.put(T('ghost'), mul(V, move(s.gx!, s.gy!, s.gk!)), P2(s.gp!), s.ga!); }
