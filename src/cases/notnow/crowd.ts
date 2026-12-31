import { bend, blend, BLUE, clamp, doll, ease, even, fill, Go, gold, got, GROUND, lerp, mix, out, pose, push, put, RED, rehearse, rest, rolled, settle, shape, spot, still, W, way, type Pen, type Rest } from './doll';
import type { M } from '../../ui/lines';

/* ONE TABLE, ONE PHONE, ONE LINE, AND A HUNDRED PEOPLE. The first three stations
   of the page are eight states of this one picture. Everything glides from where
   it is to where it has to be, so a state can change at any moment. Nobody ever
   appears out of nothing or vanishes: they come and go along the golden line. */
export type State = 'ask' | 'notnow' | 'first' | 'box' | 'rows' | 'later' | 'honest' | 'fifteen';
export const PAID = { first: 22, box: 23, rows: 18, later: 4 } as const;
export const WORD: Record<State, 'notnow' | 'arrow' | 'later'> = { ask: 'notnow', notnow: 'notnow', first: 'arrow', box: 'arrow', rows: 'arrow', later: 'later', honest: 'arrow', fifteen: 'later' };
const near = (s: State) => s === 'ask' || s === 'notnow', red = (s: State) => s === 'box' || s === 'later' || s === 'honest' || s === 'fifteen', road = (s: State) => s === 'honest' || s === 'fifteen';
/** so long the honest payments stream out before the other button catches fifteen, and how fast they go (units a second) */
export const STREAM = 2600; const SPEED = { wide: 150, tall: 105 }, GAP = { wide: 41, tall: 30 };
/** which line somebody is on: behind the button, over it, or one that has its own shape */
type On = 'back' | 'front' | 'hand' | 'turn' | /** came or leaves in one long train */ 'train';
interface One { on: On; s: Go; /** 0 rolls, 1 rests */ u: Go; pose: Rest; ph: number; coin: number; face: number; want: number; was: number; /** what is left of a jump from one line to another */ dx: number; dy: number; off: Go; poke: number; last: [number, number] }

export class Crowd {
  now: State; private t0 = 0; private side: 'wide' | 'tall'; private back: [Float32Array, Float32Array]; private front: [Float32Array, Float32Array]; private bend = new Go(1); private fall = new Go(1);
  private all: One[]; private lift: Go; private gone: Go; private down = new Go(0); private warn: Go; private ink: Go; private pale: Go; private flow = new Go(0); private flap: [string, string, number]; private busy = 0; born = 0; private hand = 0; private beg = 0; private touched = false;
  constructor(readonly tall: boolean, now: State, private quick = false) {
    this.now = now; this.side = tall ? 'tall' : 'wide'; const [b, f] = W!.lines[now]!; this.back = [this.shape(b), this.shape(b)]; this.front = [this.shape(f), this.shape(f)]; this.lift = new Go(near(now) ? 0 : 1); this.gone = new Go(road(now) ? 1 : 0); this.warn = new Go(red(now) ? 1 : 0); this.ink = new Go(now === 'rows' ? 1 : 0); this.pale = new Go(now === 'fifteen' ? 1 : 0); this.flap = [WORD[now], WORD[now], 0];
    this.all = W!.who.map((_, i) => { const g = this.goal(now, i); return { on: g.on, s: new Go(g.s), u: new Go(g.pose ? 1 : 0), pose: g.pose ?? W!.rest[i]!, ph: W!.ph[i]!, coin: W!.ph[i]! * 360, face: 1, want: 1, was: g.s, dx: 0, dy: 0, off: new Go(0), poke: -1e9, last: [0, 0] }; });
    this.all.forEach((p) => { p.face = p.want = this.dir(p, p.s.b); });
  }
  private get D() { return W![this.side]; }
  private shape(n: string) { return shape(this.side, n); }
  private map = new Map<string, Map<number, { on: On; s: number; pose: Rest | null }>>();
  /** the places of the file */
  private places(s: State) { let m = this.map.get(s); if (m) return m; this.map.set(s, (m = new Map())); const f = W!.lines[s]![1]; for (const [i, sh, x, p] of this.D.state[s]!) m.set(i, { on: sh === 'S' || sh === 'M' ? 'back' : sh === f ? 'front' : sh === 'hand' ? 'hand' : 'turn', s: sh === 'S' || sh === 'M' ? -x : x, pose: p === 'go' ? null : p ?? W!.rest[i]! }); return m; }
  /** the queue of the honest payments: first the ones that stood on the button. Whoever was already on the hand leaves with it */
  private q0 = 0;
  private goal(s: State, i: number): { on: On; s: number; pose: Rest | null } {
    if (near(s)) { const g = this.places('notnow').get(i), n = this.places('notnow').size; if (!g) return { on: 'train', s: -(way(this.shape('M')) + 30 + (i - n) * (this.tall ? 19 : 27)), pose: null }; return { on: g.on === 'back' ? 'back' : 'front', s: g.s, pose: s === 'ask' ? null : g.pose }; }
    if (!road(s)) return this.places(s).get(i)!;
    if (i < 4) return { on: 'hand', s: this.places('later').get(i)!.s, pose: null };
    const gap = GAP[this.side], run = (SPEED[this.side] * STREAM) / 1000, from = this.tall ? 292 : 862, q = i - 4, end = from + run - gap * q, q0 = (this.q0 = Math.ceil((from + run - 30) / gap));
    if (s === 'honest') return { on: end > 0 ? 'front' : 'back', s: end, pose: null };
    if (q < q0) return { on: 'front', s: end + (this.tall ? 420 : 960), pose: null }; const g = this.places('fifteen').get(q - q0 + 50); return g ?? { on: 'back', s: -(1900 + (q - q0 - 50) * 40) * (this.tall ? 0.6 : 1), pose: null };
  }
  /** how many units somebody on this line is moved by what everybody does together */
  private line(p: One, s: number): [number, number, number] { if (p.on === 'train') { const [a, b, c] = spot(this.shape('M'), -s, -1); return [a, b, -c]; } const f = p.on === 'hand' ? this.shape('hand') : p.on === 'turn' ? this.shape('back') : this.frontNow, [x, y, d] = s < 0 && (p.on === 'back' || p.on === 'front') ? spot(this.backNow, -s, -1) : spot(f, Math.max(0, s), 1); return [x, y, s < 0 ? -d : d]; }
  private dir(p: One, s: number) { this.backNow ??= this.back[1]; this.frontNow ??= this.front[1]; return this.line(p, s)[2] >= 0 ? 1 : -1; }
  private backNow!: Float32Array; private frontNow!: Float32Array;

  set(to: State, now: number) {
    if (to === this.now) return; const from = this.now, calm = still() || this.quick, ms = (n: number) => (calm ? 0 : n), [b, f] = W!.lines[to]!, camera = near(from) !== near(to) || road(from) !== road(to); this.now = to; this.t0 = now; this.busy = now + (to === 'honest' ? STREAM + 1500 : 4200);
    this.lines(now); this.back = [this.backNow, this.shape(b)]; this.front = [this.frontNow, this.shape(f)]; this.bend = new Go(0).to(1, ms(700), now); this.fall = new Go(0).to(1, ms(to === 'notnow' ? 500 : to === 'ask' ? 620 : 700), now, 0, to === 'notnow' ? (t) => t * t : ease);
    this.lift.to(near(to) ? 0 : 1, ms(700), now); this.gone.to(road(to) ? 1 : 0, ms(700), now); this.warn.to(red(to) ? 1 : 0, ms(240), now, ms(near(from) && to !== 'first' ? 500 : 60), even); this.ink.to(to === 'rows' ? 1 : 0, ms(400), now, 0, even); this.pale.to(to === 'fifteen' ? 1 : 0, ms(420), now, ms(to === 'fifteen' ? 500 : 0));
    if (to === 'notnow') this.down.to(6, ms(90), now); else this.down.to(0, ms(180), now); if (WORD[to] !== WORD[from]) this.flap = [WORD[from], WORD[to], calm ? -1e9 : now];
    const old = this.flow.at(now); this.flow = to === 'honest' && !calm ? new Go(-(SPEED[this.side] * STREAM) / 1000).to(0, STREAM, now, 420, even) : new Go(0); const jump = old - this.flow.at(now);
    this.all.forEach((p, i) => {
      const g = this.goal(to, i), s0 = p.s.at(now) + (p.on === 'hand' ? 0 : jump), here = this.line(p, p.s.at(now) + (p.on === 'hand' ? 0 : old)), asleep = p.u.at(now) > 0.4, go = !g.pose, d = Math.abs(g.s - s0), wait = asleep && go ? 240 : 0, move = to === 'fifteen' ? (go && g.s > 0 ? 5200 : 1100) : camera ? 1000 : clamp(420 + d * 0.9, 420, 900);
      if (p.on !== g.on) { p.on = g.on; const h = this.line(p, s0 + this.stream(p, now)); p.dx = here[0] - h[0]; p.dy = here[1] - h[1]; p.off = new Go(1).to(0, ms(Math.hypot(p.dx, p.dy) > 2 ? 480 : 0), now, 0, out); }
      p.s = new Go(s0).to(g.s, ms(move), now, ms(wait), to === 'fifteen' && go ? even : ease);
      if (go) p.u.to(0, ms(420), now, ms(to === 'ask' ? i * 20 : 0), even);
      else { p.pose = g.pose!; const at = to === 'notnow' ? i * 40 : to === 'fifteen' ? (p.on === 'back' ? 300 + ((i * 53) % 500) : 420 + (this.q0 + 18 - i) * 60) : asleep ? 0 : d > 30 ? move * 0.72 + ((i * 37) % 260) : (i * 37) % 200; p.u.to(1, ms(520), now, ms(Math.max(0, at)), even); }
    });
  }
  private stream(p: One, now: number) { return p.on === 'hand' ? 0 : this.flow.at(now); }
  private lines(now: number) { this.backNow = blend(this.back[0], this.back[1], this.bend.at(now)); this.frontNow = blend(this.front[0], this.front[1], this.fall.at(now)); }
  /** 0..1 while the number changes */
  share(now: number) { return this.quick || still() ? 1 : ease(clamp((now - this.t0 - 120) / 900)); }
  /** the open hand asks: it bends its fingers. Twice, then it only waits */
  ask(now: number) { this.beg = now; this.busy = Math.max(this.busy, now + 1000); }
  /** the first stroke has been seen, now the people come */
  begin(now: number) { if (this.born) return; this.born = now; this.busy = now + 3600; if (still() || this.now !== 'ask') return; this.all.forEach((p) => { const s = p.s.b; p.s = new Go(s - (this.tall ? 46 : 74)).to(s, 1300, now, 0, out); p.was = p.s.at(now); }); }
  bring(now: number) { if (!this.hand) { this.hand = now; this.busy = Math.max(this.busy, now + 600); } }
  /** somebody who sleeps is touched: the head comes up, and they sleep on */
  poke(x: number, y: number, now: number) { let best: One | null = null, d = 26; for (const p of this.all) { const e = Math.hypot(p.last[0] - x, p.last[1] - 12 - y); if (e < d && p.u.at(now) >= 1) { d = e; best = p; } } if (best) { best.poke = now; this.busy = Math.max(this.busy, now + 1100); } return !!best; }
  get alive() { return performance.now() < this.busy; }
  /** the button before anybody has pressed it: it nods once */
  nod(now: number) { if (this.touched || still()) return; this.touched = true; this.down.to(4, 130, now); this.busy = Math.max(this.busy, now + 500); window.setTimeout(() => { if (this.now === 'ask') this.down.to(0, 260, performance.now()); }, 150); }

  /** x0, x1 = what can be seen, in units */
  draw(g: Pen, now: number, dt: number, x0: number, x1: number) {
    const { tall } = this, D = this.D, P = got(tall ? 'tall' : 'phone'), H = tall ? P : got('hand'), F = got('folk'); this.lines(now); const lift = this.lift.at(now), gone = this.gone.at(now), down = this.down.at(now), warn = this.warn.at(now), ink = this.ink.at(now), pale = this.pale.at(now), back = this.backNow, front = this.frontNow, come = still() || this.quick ? 1 : out(clamp((now - this.hand) / 500)), hx = gone * (tall ? 320 : 700) + (H && this.hand ? (1 - come) * (tall ? 200 : 560) : 0), begs = this.now === 'ask' && this.beg && !still() ? clamp(Math.sin(clamp((now - this.beg) / 900) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) : 0, handy = !!H && (this.hand > 0 || tall) && gone < 1;
    if (handy) { g.save(); g.translate(hx, 0); put(g, H, tall ? 'hand.shade' : 'shade'); if (begs > 0 && hx === 0) bend(g, H!, 'hand', (x, y) => weight(x, y, tall), tall ? [5 * begs, -7 * begs] : [9 * begs, -13 * begs]); else put(g, H, 'hand'); g.restore(); }
    if (P) {
      put(g, P, 'shade'); put(g, P, 'phone'); if (lift < 1) { const m = P.m.medal!; put(g, P, 'medal', lift ? { m: [1, 0, 0, 1, 0, 0].map((v, i) => lerp(v, m[i]!, lift)) as M } : {}); } else put(g, P, 'medal.small');
      if (lift > 0) { g.globalAlpha = lift; put(g, P, 'rows'); if (ink > 0) { const b = P.box[P.g.indexOf('rows.ink')]!, r = (b[3] - b[1]) / 3, i = Math.min(2, Math.floor(ink * 3)); g.save(); g.beginPath(); g.rect(b[0], b[1], b[2] - b[0], r * i); g.rect(b[0], b[1] + r * i, (b[2] - b[0]) * (ink * 3 - i), r); g.clip(); put(g, P, 'rows.ink', { cover: false }); g.restore(); } fill(g, P, 'box', GROUND); if (warn < 1) put(g, P, 'box.sign', { cover: false }); if (warn > 0) { const b = P.box[P.g.indexOf('box')]!; g.save(); g.beginPath(); g.rect(b[0], b[1], (b[2] - b[0]) * warn, b[3] - b[1]); g.clip(); fill(g, P, 'box', RED); fill(g, P, 'sign', GROUND); g.restore(); } put(g, P, 'box', { cover: false }); g.globalAlpha = 1; }
      fill(g, P, 'button.side', BLUE); put(g, P, 'button.side', { cover: false }); g.save(); g.translate(0, down); fill(g, P, 'button.top', BLUE); put(g, P, 'button', { cover: false });
      /* one word turns into the other like a small flap */
      const [a, b, t0] = this.flap, f = clamp((now - t0) / 240), mid = tall ? 578 : 675, up = f < 0.5 ? 1 - f * 2 : f * 2 - 1; fill(g, P, `word.${f < 0.5 ? a : b}`, GROUND, up < 1 ? [1, 0, 0, Math.max(0.02, up), 0, mid * (1 - Math.max(0.02, up))] : undefined); g.restore();
    }
    /* the line: from the left edge of the window over the button and on */
    const n = back.length / 2, m = front.length / 2, q = new Float32Array((n + m + 1) * 2); q[0] = Math.min(x0 - 20, back[n * 2 - 2]!); q[1] = back[n * 2 - 1]!; for (let i = 0; i < n; i++) { q[2 + i * 2] = back[(n - 1 - i) * 2]!; q[3 + i * 2] = back[(n - 1 - i) * 2 + 1]!; } q.set(front.subarray(2), 2 + n * 2); const e = q.length - 2; q[e] = road(this.now) ? Math.max(x1 + 20, front[m * 2 - 2]!) : front[m * 2 - 2]!; q[e + 1] = front[m * 2 - 1]!;
    if (begs > 0 && hx === 0) for (let i = 2; i < q.length; i += 2) { const w = (q[i]! > (tall ? -1 : 880) && q[i + 1]! > (tall ? 690 : 480) ? weight(q[i]!, q[i + 1]!, tall) : 0) * begs; q[i]! += (tall ? 5 : 9) * w; q[i + 1]! -= (tall ? 7 : 13) * w; }
    gold(g, q, D.line);
    /* the people, the farther ones first */
    const list: { p: One; i: number; x: number; y: number; h: number; pale: boolean }[] = [], size = lerp(D.size.S, D.size.M, lift), age = now - this.born;
    if (F && this.born) this.all.forEach((p, i) => {
      if (age < i * 12 && !still() && this.now === 'ask') return; if (p.on === 'hand' && road(this.now) && gone >= 1) return;
      const s = p.s.at(now) + this.stream(p, now); let [x, y, d] = this.line(p, s); const o = p.off.at(now); x += p.dx * o; y += p.dy * o; if (p.on === 'hand' && road(this.now)) x += gone * (tall ? 320 : 700); if (s > 0 && s < (tall ? 170 : 250)) y += down;
      p.last = [x, y]; if (x < x0 - 50 || x > x1 + 50) { p.was = s; p.face = d >= 0 ? 1 : -1; return; } const h = (size * (y - D.horizon)) / (D.mid - D.horizon) * (W!.who[i]![0] === 'kid' ? 0.78 : 1), by = s - p.was, most = (4.4 * dt * 1.04 * h) / 1.72; p.was = s;
      /* whoever goes back turns round first; whoever is asleep is carried by the line */
      const on = d >= 0 ? 1 : -1, u = p.u.at(now); if (u < 0.5 && Math.abs(by) > 0.4 && this.lift.done(now) && this.gone.done(now)) p.want = by < 0 ? -on : on; else if (Math.abs(by) <= 0.4 || u >= 0.5) p.want = on; if (u >= 0.5) p.face = on; p.face += clamp(p.want - p.face, -dt * 16.7, dt * 16.7); if (!dt) p.face = p.want;
      if (u < 1) { p.ph += Math.min(most, Math.abs(by)) / ((1.04 * h) / 1.72); p.coin += rolled(by, h) * on; } list.push({ p, i, x, y, h, pale: pale > 0 && !(p.on === 'turn') });
    });
    list.sort((a, b) => a.y - b.y); for (const { p, i, x, y, h, pale: dim } of list) {
      if (dim) g.globalAlpha = lerp(1, 0.34, pale); const who = W!.who[i]!, u = p.u.at(now), k = (now - p.poke) / 1000, face = p.face > 0 ? 1 : -1;
      if (u >= 1 && k > 1 && Math.abs(p.face) === 1) rest(g, F, who, p.pose, x, y, h, face, { plain: true });
      else { const base = u >= 1 ? pose(p.pose) : settle(push(p.ph), p.pose, u), q = k <= 1 && u >= 1 ? mix(base, { ...pose('wake') }, k < 0.18 ? ease(k / 0.18) : k < 0.68 ? 1 : 1 - ease((k - 0.68) / 0.32)) : base; q.plain = true; q.spin = p.coin; doll(g, F, who, q, x, y, h, Math.abs(p.face) < 0.12 ? 0.12 * Math.sign(p.face || 1) : p.face); } g.globalAlpha = 1;
    }
    /* they walk under the cuff and are gone */
    if (handy) { g.save(); g.translate(hx, 0); put(g, H, 'cuff'); if (!tall) put(g, H, 'sleeve', { cover: false }); g.restore(); }
    return now < this.busy || (this.hand > 0 && now - this.hand < 520);
  }
  /** everything that will be seen later on, made ready one small thing at a time. K = how large the table is in each of the three stations */
  static ahead(tall: boolean, K: readonly number[], x0: number, x1: number): (() => void)[] {
    return (['notnow', 'rows', 'later', 'box', 'first', 'fifteen'] as State[]).flatMap((s) => rehearse(K[s === 'fifteen' ? 2 : 0]!, (g) => { const c = new Crowd(tall, s, true); c.born = c.hand = 1; c.draw(g, performance.now(), 0, x0, x1); }));
  }
  /** what a screen reader hears */
  told(): string { const n = this.now; return n === 'ask' ? 'A queue of people roll coins over a big blue button, Not now, to an open hand.' : n === 'notnow' ? 'Everybody in the queue has sat down on their coin and sleeps. The hand stays empty.' : n === 'honest' ? 'A hundred honest payments. 65 roll over the phone and out.' : n === 'fifteen' ? 'The button says Later now. Fifteen people sit down on it.' : `A hundred people roll coins to a big blue button. ${PAID[n]} go on to the crook.`; }
}
/** the fingers give way, 0 at the knuckles and 1 at the tips. The thumb stays */
const weight = (x: number, y: number, tall: boolean) => (tall ? clamp((205 - x) / 110) ** 1.4 * clamp((y - 700) / 8) : clamp((1035 - x) / 130) ** 1.4);
