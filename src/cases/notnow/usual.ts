import { BLUE, clamp, doll, ease, fill, Go, gold, got, GROUND, out, push, put, shape, spot, steps, still, W, way, type Pen } from './doll';

/* THE USUAL BUTTON, for the board and for the strip on the phone. A row of people
   with coins, a big blue arrow, an open hand. One press, and one more coin is in
   the sleeve. What the project does about it is not told here. */
/** the scene stands so much higher than its plate, to leave room for the bar of the board */
export const UP = 30;
export const wideLine = (rise: (x: number) => number) => { const r = shape('wide', 'reach'), p: number[] = []; for (let x = -60; x < 588; x += 12) p.push(x, 655 + UP - rise(x - 720)); for (let i = 0; i < r.length; i += 2) if (r[i]! < 1392) p.push(r[i]!, r[i + 1]!); return new Float32Array(p); };
/** how high the line of the board lies above its place: up onto the button, over the finger into the cuff, and below the sleeve back to where it was */
export const rise = () => { const r = shape('wide', 'reach'), n = r.length / 2; return (at: number) => { const x = at + 720; if (x < 430) return 0; if (x < 592) return (63 + UP) * ease((x - 430) / 162); if (x > 1372) return (102 + UP) * (1 - ease(clamp((x - 1372) / 62))); let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r[m * 2]! <= x) a = m; else b = m; } const u = (x - r[a * 2]!) / (r[b * 2]! - r[a * 2]! || 1); return 655 + UP - (r[a * 2 + 1]! + (r[b * 2 + 1]! - r[a * 2 + 1]!) * u); }; };

export class Usual {
  private k = new Go(0); private down = new Go(0); private n = 0; private born = 0; busy = 0; private len: number;
  /** q = the way, from where it comes in to the sleeve · at = so far along it the first one stands · gap between two */
  constructor(private tall: boolean, readonly q: Float32Array, private at: number, private gap: number, private count: number) { this.len = way(q); }
  press(now: number) { const ms = (v: number) => (still() ? 0 : v); this.n++; this.k.to(this.n, ms(1500), now, ms(80)); this.down.set(6); this.down.to(0, ms(240), now, ms(110)); this.busy = now + 1900; }
  draw(g: Pen, now: number, { upto: f = 1, hand = 1, line }: { /** 0..1 of the way that is there already */ upto?: number; hand?: number; /** how thick the golden line is */ line?: number } = {}) {
    const t = this.tall, P = got(t ? 'tall' : 'phone'), H = t ? P : got('hand'), F = got('folk'); if (!P) return true; this.born ||= now; const age = still() ? 9e9 : now - this.born, K = this.k.at(now), D = t ? W!.tall : W!.wide, hx = (1 - out(clamp(hand))) * (t ? 160 : 420);
    if (H && hand > 0) { g.save(); g.translate(hx, 0); put(g, H, t ? 'hand.shade' : 'shade'); put(g, H, 'hand'); g.restore(); }
    put(g, P, 'shade'); put(g, P, 'phone'); put(g, P, 'medal'); const dn = this.down.at(now); fill(g, P, 'button.side', BLUE); put(g, P, 'button.side', { cover: false }); g.save(); g.translate(0, dn); fill(g, P, 'button.top', BLUE); put(g, P, 'button', { cover: false }); fill(g, P, 'word.arrow', GROUND); g.restore();
    if (f < 1) { g.save(); g.setLineDash([this.len * f, 9999]); gold(g, this.q, line ?? D.line); g.restore(); } else gold(g, this.q, line ?? D.line);
    if (F) { const list: [number, number, number, number, number, number][] = []; for (let i = Math.max(0, Math.floor(K) - 1); i < K + this.count; i++) { const j = i - K, s = j >= 0 ? this.at - j * this.gap : this.at + ease(clamp(-j)) * (this.len + 60 - this.at); if (j <= -1 || s > this.len * f + 2 || age < (i - Math.floor(K)) * 24) continue; const [x, y, d] = spot(this.q, s, 1), h = ((t ? 48 : 64) * (y - D.horizon)) / (D.mid - D.horizon), go = still() ? i * 0.23 : steps(s, h) + i * 0.37; list.push([i, x, y + (Math.abs(y - (t ? 517 : 592)) < 8 ? dn : 0), h, d >= 0 ? 1 : -1, go]); }
      list.sort((a, b) => a[2] - b[2]); for (const [i, x, y, h, face, go] of list) { const p = push(go); p.spin = go * 119; p.plain = true; doll(g, F, W!.who[(i * 7 + 2) % 100]![0] === 'curl' ? W!.who[1]! : W!.who[(i * 7 + 2) % 100]!, p, x, y, h, face); } }
    if (H && hand > 0) { g.save(); g.translate(hx, 0); put(g, H, 'cuff'); if (!t) put(g, H, 'sleeve', { cover: false }); g.restore(); }
    return now < this.busy || age < 900;
  }
}
