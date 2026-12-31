/* What a finished engraving of the eardrum needs to be shown. The part that
   computes its lines (engraving.ts) is large and runs beside the page. */
export interface Run { pen: 0 | 1 | 2 | 3; /** x, y, z of the rest position, then how much this point swings */ p: Float32Array; /** drawing order 0..1 */ at: number }
export const PEN = [0.5, 0.75, 1.15, 1.7], EASE = 70, TILT = 0.42, SWING = 0.46;
/** the same drawing for the graphics chip, half the width of the drum = 1: x0 y0 x1 y1 pen begin length give0 give1 per piece */
export function chain(runs: Run[]) {
  const n = runs.reduce((s, r) => s + r.p.length / 4 - 1, 0), d = new Float32Array(n * 9), c = Math.cos(TILT), s = Math.sin(TILT), all = runs.length + EASE; let o = 0;
  runs.forEach(({ p, pen }, i) => { const m = p.length / 4 - 1, dt = EASE / all / m; let X = 0, Y = 0; for (let k = 0; k <= m; k++) { const z = p[k * 4 + 2]!, w = 1 / (1 - 0.16 * z), x = p[k * 4]! * w, y = (p[k * 4 + 1]! * c - z * s) * w; if (k) { d[o] = X; d[o + 1] = Y; d[o + 2] = x; d[o + 3] = y; d[o + 4] = PEN[pen]!; d[o + 5] = i / all + dt * (k - 1); d[o + 6] = dt; d[o + 7] = p[k * 4 - 1]!; d[o + 8] = p[k * 4 + 3]!; o += 9; } X = x; Y = y; } });
  return { d, n };
}
/** the tip of the hammer, the deepest point of the skin */
export const UX = 0.05, UY = 0.07;
/** the skin at rest: a flat cone, pulled inwards by the handle */
export function rest(x: number, y: number) { const d = Math.hypot(x - UX, y - UY); return -0.34 * Math.exp(-((d / 0.5) ** 1.15)) + 0.10 * Math.sin(Math.min(1, d) * Math.PI); }
/** the same lines for the turn onto the side: the depth of a point stands where its swing stood, so one push moves every point by its depth.
    With `lie(TILT)` it is line for line the picture that `chain` gives at rest. */
export function lying(runs: Run[]) {
  const n = runs.reduce((s, r) => s + r.p.length / 4 - 1, 0), d = new Float32Array(n * 9); let o = 0;
  for (const { p, pen } of runs) { const m = p.length / 4 - 1; let X = 0, Y = 0, Z = 0; for (let k = 0; k <= m; k++) { const z = p[k * 4 + 2]!, w = 1 / (1 - 0.16 * z), x = p[k * 4]! * w, y = p[k * 4 + 1]! * w; if (k) { d[o] = X; d[o + 1] = Y; d[o + 2] = x; d[o + 3] = y; d[o + 4] = PEN[pen]!; d[o + 5] = -1; d[o + 6] = 0; d[o + 7] = Z; d[o + 8] = z * w; o += 9; } X = x; Y = y; Z = z * w; } }
  return { d, n };
}
/** how far the drum lies on its side: `tilt` as above, `roll` turns it on the glass, `deep` 0..1 = how deep its cone still is. For the set of `lying` */
export function lie(S: number, x: number, y: number, tilt: number, roll = 0, deep = 1) {
  const c = Math.cos(tilt), a = Math.cos(roll), b = Math.sin(roll);
  return { m: [S * a, S * b, -S * c * b, S * c * a, x, y] as [number, number, number, number, number, number], shift: [0, -Math.tan(tilt) * deep] as [number, number] };
}
/** one point of the skin on the glass, for the golden line that runs with it */
export function onSkin(S: number, x: number, y: number, tilt: number, roll: number, deep: number, px: number, py: number): [number, number] {
  const z = rest(px, py), w = 1 / (1 - 0.16 * z), X = px * w * S, Y = (py * Math.cos(tilt) - z * Math.sin(tilt) * deep) * w * S, a = Math.cos(roll), b = Math.sin(roll);
  return [x + X * a - Y * b, y + X * b + Y * a];
}
/** how the swing -1..1 becomes a push of every point */
export const push = (swing: number) => ({ shift: [0, -Math.sin(TILT) * SWING * swing] as [number, number], spread: 0.16 * SWING * swing });
