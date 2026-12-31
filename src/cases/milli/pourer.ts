import { clamp, FALL, FULL, soft, step } from './fluid';
import type { Scene } from './stage';

/* THE HAND THAT POURS, for the board and the strip: hold, let go, and what is in
   the air still falls. No number is shown there: how much it is one sees inside,
   from the side. The page itself has more to do (Pour.tsx), its measures are these. */
/** ml in a second. A GUESS until somebody has poured a real bottle onto a kitchen scale five times and filmed it. Only here */
export const POUR = 1.5;
/** what still falls after letting go, ml, and how long it takes */
export const AFTER = 0.4, RUNS = 420;
/** what was poured before the project was opened */
export const POURED = 'milli.poured';

export class Pourer {
  ml = 0; hold = false; private from = 0; private end = 0; private t0 = 0; private off = 1e9; private tip = 0; private drop = 1;
  press(now: number) { if (this.hold) return; this.t0 = now - (this.drop > 0.5 ? 0 : FALL * 0.4); this.hold = true; this.drop = 0; this.off = 1e9; }
  let() { if (!this.hold) return; this.hold = false; this.off = 0; this.from = this.ml; this.end = Math.min(FULL, Math.round((this.ml + AFTER) * 10) / 10); }
  /** the drop hangs there again, the cup is empty */
  empty() { Object.assign(this, { ml: 0, hold: false, off: 1e9, drop: 0, tip: this.tip }); }
  /** something was poured, and nothing falls any more */
  get done() { return !this.hold && this.off > RUNS && this.off < 1e8 && this.end >= 1; }
  /** one frame on. True while something moves */
  tick(ms: number, now: number, still: boolean) {
    const waits = this.off > 1e8 && !this.hold; this.tip = still ? +!waits : clamp(this.tip + (this.hold || waits ? -ms / 260 : ms / RUNS)); if (waits) { this.drop = Math.min(1, this.drop + ms / 300); return this.drop < 1 || this.tip > 0; }
    if (this.hold) { if (now - this.t0 > FALL) this.ml += (ms / 1000) * POUR; if (this.ml >= FULL - AFTER) this.let(); return true; }
    this.off += ms; if (this.off <= RUNS + ms) this.ml = still || this.off > 380 ? this.end : this.from + (this.end - this.from) * step(0, 380, this.off); /* a slip of the finger */ if (this.end < 1 && this.off > 620) { this.ml = Math.max(0, this.ml - (ms / 1000) * 3); if (this.ml <= 0) this.empty(); return true; } return this.off < RUNS + 100 || this.tip < 1;
  }
  scene(now: number, still: boolean): Pick<Scene, 'ml' | 'tip' | 'press' | 'pours' | 'flow' | 'cut' | 'drop'> {
    const since = this.hold ? now - this.t0 : 0, off = this.off; return { ml: this.ml, tip: 9 * soft(this.tip), press: this.hold && this.ml <= 0 && !still ? Math.min(since, FALL) : 0, pours: !still && ((this.hold && since > FALL) || off < RUNS), flow: this.hold ? 1 : 1 - 0.8 * step(0, 300, off), cut: !this.hold && off > 260 && off < 1e8 ? 0.5 * 9810 * ((off - 260) / 1000) ** 2 * 4.8 : 0, drop: this.drop };
  }
}
