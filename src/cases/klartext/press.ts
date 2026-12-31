import type { M } from '../../ui/lines';
import { aroundGate, button, CUT, EZ, hand, IBAN, LIFT, machine, SLOT, small, TOUCH, W3, type Sort } from './machine';
import { clamp, line, mix, push, smooth, to, type Hand, type P } from './pen';
import { Runner } from './stage';

/* The short story for the board and for the phone: 0 a finger on a button that
   does not move, 1 it was pressed, 2 the machine is open, 3 the blade is out. */
export type Step = 0 | 1 | 2 | 3;
const RAW = [...IBAN], HALF = 0.52;
export interface Places { /** closed, open, and where the blade lies when it is out */ shut: M; open: M; park: M; /** the button in the world of the closed machine */ button: P; /** size of the hand, px per unit */ z: number }
export class Press {
  private q = { p: new Runner(), press: new Runner(1), k: new Runner(), out: new Runner(), row: new Runner(1), bare: new Runner(), away: new Runner(), five: new Runner(1), send: new Runner() };
  /** the finger presses once more */
  again() { this.q.press.v = 0; this.q.send.v = 0; }
  get open() { return smooth(0, 1, this.q.k.v); }
  /** one step in time. true while something moves */
  tick(s: Step, dt: number, calm: boolean) {
    const q = this.q; let live = false; const go = (n: keyof typeof q, goal: number, up: number, down = up) => { q[n].to(goal, dt, up, down, calm); if (q[n].v !== goal) live = true; };
    go('p', 1, 2.4); go('press', 1, 0.5); go('away', s === 2 || (s === 3 && q.bare.v < 1) ? 1 : 0, 0.45, 0.5); go('out', s === 3 ? 1 : 0, 0.5, 0.01); if (s !== 3 || q.out.v >= 1) go('k', s === 2 ? 1 : 0, 1.1, 0.8); go('five', s === 2 ? 0 : 1, 0.12, 0.2);
    if (s === 3) { live ||= q.send.v < 1; if (q.k.v <= 0) { go('row', 1, 0.7); if (q.row.v >= 1) go('bare', 1, 0.45); } else q.row.v = 0; if (q.bare.v >= 1 && q.away.v <= 0) go('send', 1, 0.35); } else { q.row.v = 1; q.bare.v = 0; go('send', 0, 0.1); } return live;
  }
  /** draws, and says where the golden line has to lie: from the left end of the row to the right one */
  draw(h: Hand, s: Step, at: Places, line_ = 1): [P, P] {
    const q = this.q, p = q.p.v, k = this.open, open = k * HALF, m = at.shut.map((v, i) => mix(v, at.open[i]!, k)) as M, g = (f: number, t: number) => line(f, t, p), way = smooth(0, 1, q.row.v), bare = q.bare.v; let j = 0;
    const row: Sort[] = RAW.map((c, i) => { const low = c === ' ', x = mix(SLOT(i), low ? SLOT(i) : SLOT(j), smooth(0.35, 1, bare)) + (1 - way) * 930, a = clamp((890 - x) / 24) * (low ? 1 - clamp(bare * 2.4) : 1) * (i >= CUT && s !== 3 ? q.five.v : 1) * (s === 3 && q.k.v > 0 ? (i < CUT ? q.k.v : 0) : 1) * g(0.55 + i * 0.006, 0.6 + i * 0.006); if (!low) j++; return { c, x, down: low ? 17 * clamp(bare * 2.4) : 0, a }; });
    const G0 = push(m, 0, LIFT.rail * (1 - open)), G = G0.map((v, i) => mix(v, at.park[i]!, smooth(0, 1, q.out.v))) as M; G[5] -= Math.sin(Math.PI * q.out.v) * 60 * m[0]; if (q.out.v > 0 && open <= 0.03) small(h, G);
    machine(h, m, { k: open, errText: 'Invalid IBAN.', row, gate: q.out.v <= 0 && open > 0.02 ? clamp(open * 6) : 0, lost: open > 0.02 ? 1 : 0, ring: smooth(0, 0.2, q.k.v), grow: (n) => (n === 'case' ? g(0.05, 0.3) : n === 'rail' ? g(0.2, 0.36) : n === 'lid' || n === 'heads' || n === 'glass' || n === 'shanks' ? g(0.22, 0.5) : n.startsWith('ring') || n === 'shadow' ? g(0.28, 0.55) : n === 'row' ? 1 : g(0.4, 0.62)) });
    if (q.out.v > 0 && open > 0.03) small(h, G); if (s === 2 && q.k.v > 0.85) h.gold(aroundGate().map((v) => to(G0, v)), 3 * line_, { alpha: line(0.85, 1, q.k.v) });
    /* the button goes with the hand when the machine opens, and comes back with it */
    const away = smooth(0, 1, q.away.v), mb = push(at.shut, at.button[0], at.button[1] + away * 330), deep = s < 2 ? 2 * Math.sin(Math.PI * q.press.v) : s === 3 ? 9 * (smooth(0, 0.4, q.send.v) - 0.3 * smooth(0.6, 1, q.send.v)) : 0, tip = to(mb, TOUCH), come = 1 - smooth(0.78, 1, p);
    if (away < 1) { button(h, mb, { press: deep, u: g(0.6, 0.82) }); if (p > 0.76) hand(h, [tip[0] + (come * 80 + away * 760) * line_, tip[1] + (come * 60 + away * 160) * line_ - EZ * deep * mb[0]], at.z, { u: g(0.76, 0.96) }); }
    const end = (x: number, X: number): P => { const a = to(m, W3(x, 40, 85, open)), b = to(m, W3(X, 58, 34, open, 'rail')); return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }; return [end(24, 28), end(890, 890)];
  }
}
export const WORDS: [string, string][] = [['Why won’t it let me send?', 'Press the button.'], ['Nothing. And it doesn’t say why.', 'The number is right. Press again, or look inside.'], ['There is a blade in it.', 'It cuts your number after 22 characters. With spaces it has 27.'], ['Now it lets you send.', 'The form was wrong, not you.']];
