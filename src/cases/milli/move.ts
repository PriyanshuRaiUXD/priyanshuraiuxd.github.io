// @ts-nocheck
import { clamp, DIST, height, LINE, mix, out, rIn, step } from './fluid';

/* THE SYRINGE, THE LENS AND THE LINE. The other half of draw/milli/move.mjs. */
/* ───────── the lens ───────── */
/** n = the numbers of milli-lens. mid = its middle on the window, s = size (1 wide, 84 / 128 phone). Golden lines, the solid band, the surface that climbs the wall a little */
export const lensAt = (c, n) => [c.x + c.k * n.x, c.y - c.k * n.z];
export function lensGold(L, n, ml, mid, s = 1) {
  const K = n.k * s, R = n.r * s - 2, X = (x) => mid[0] + (x - n.x) * K, Y = (z) => mid[1] - (z - n.z) * K, a = height(5), b = height(5.5), H = height(ml), T = (z) => rIn(z) - .015, wet = (x) => H + .30 * Math.exp((x - T(H)) / .26);
  const row = (z, w) => { const y = Y(z), h = Math.sqrt(Math.max(0, R * R - (y - mid[1]) ** 2)); let x0 = mid[0] - h, x1 = Math.min(mid[0] + h, X(T(z))); if (z > H) { const q = T(H) + .26 * Math.log((z - H) / .30); x0 = Math.max(x0, X(q)); } if (x1 - x0 > 3) L.move(x0, y, w).line(x1, y); };
  const at = (y) => n.z - (y - mid[1]) / K; for (let y = Math.round(mid[1] - R) + .5; y < mid[1] + R; y += 4) { const z = at(y); if (z < H + .28 && (z < a - .02 || z > b + .02)) row(z, 1.2); }   /* on whole pixels, so that all lines are equal */
  for (let y = mid[1] - (Math.min(b, H) - n.z) * K + .5; y < mid[1] - (a - n.z) * K; y++) row(at(y), 1.6);
  let on = false; for (let i = 0; i <= 60; i++) { const x = mix(n.x - 1.8, T(H + .2), i / 60), p = [X(x), Y(wet(x))]; if (Math.hypot(p[0] - mid[0], p[1] - mid[1]) > R - 2) { on = false; continue; } on ? L.line(...p) : L.move(...p, 7 * s ** .5); on = true; }
}
/** the empty place of the half millilitre, for whoever poured less: a dashed outline */
export function lensGap(L, n, mid, s = 1) { const K = n.k * s, R = n.r * s - 2; for (const z of [height(5), height(5.5)]) { const y = mid[1] - (z - n.z) * K, x1 = mid[0] + (rIn(z) - .02 - n.x) * K; for (let x = mid[0] - Math.sqrt(R * R - (y - mid[1]) ** 2) + 3; x < x1 - 3; x += 11) L.move(x, y, 1.5).line(Math.min(x + 6, x1), y); } }

/* ───────── the syringe ───────── */
/** n = the numbers of a syringe (`x` of milli-syringe, x['10'] of milli-syringes ...). The mark `on` lies exactly at height y of the window; k = px per mm */
export const T0 = 11, WING = 2.1, REST = 4.5;
export const syr = (n, { x, y, k, on = n.max }) => { const z = k / n.k, line = n.tip - n.k * (T0 + on * n.mm); return { n, x, y, k, z, on, Y: (ml) => y - k * n.mm * (ml - on), m: [z, 0, 0, z, x - n.axis * z, y - line * z], line }; };
/** how far a point of a syringe plate stands towards the viewer (mm): give this to pieces(). Everything else gets 0 */
export const syrGive = (n) => (part) => { const r = { marks: n.ro, figures: n.ro, five: n.ro, rings: n.ro, seal: n.ri * .985 }[part.split('.').pop()] ?? 0; return (px) => { const x = (px - n.axis) / n.k; return r ? Math.sqrt(Math.max(0, r * r - x * x)) : 0; }; };
/** the look of a part. dy = this part has moved down by so many plate units (rubber, thumb plate). The eye stands at the height of the golden line */
export const syrLook = (S, dy = 0) => ({ m: [S.z, 0, 0, S.z, S.m[4], S.m[5] + dy * S.z], shift: [-S.n.axis / DIST, -(S.line - dy) / DIST], spread: 1 / DIST, thick: 1 / S.z });
/** the thumb plate stands so far above the wings: true as long as the syringe is nearly empty, then the rod gets its break */
export const shown = (n, ml, most = n.most ?? 8) => { const a = most - REST; return REST + a * (1 - Math.exp(-Math.max(0, ml) * n.mm / a)); };
export const sealBy = (S, ml) => (S.n.ml - ml) * S.n.mm * S.n.k, thumbBy = (S, ml) => (shown(S.n, S.n.ml) - shown(S.n, ml)) * S.n.k;
/** the syrup up to `ml`: rings that bend a little more the further they are away from the line. from = where it begins (0; larger while it runs out downwards). holes = [[x, y, r]] on the window, for bubbles */
export function syrup(L, S, ml, { gap = 3, w = 1.1, from = -.12, holes = [], y1 = 1e9, tip = true }: any = {}) {
  const { n, k } = S, r = n.ri * k - 1.1, N = 14, top = Math.round(S.Y(ml) + 2) + .5, low = Math.min(S.Y(from), y1); let i = 0;
  for (let y = top; y < low; y += gap, i++) { const sag = (y - S.y) / DIST / k * k, end = y1 < 1e9 ? clamp((low - y) / 60) : 1, cut = end < 1 ? (1 - end) * [.0, .5, .22, .7][i % 4] : 0; let on = false;
    for (let j = 0; j <= N; j++) { const f = -Math.PI / 2 + Math.PI * j / N, x = S.x + r * Math.sin(f), Y = y + sag * n.ri * Math.cos(f); if (j / N < cut || 1 - j / N < cut || holes.some(([a, b, q]) => Math.hypot(x - a, Y - b) < q)) { on = false; continue; } on ? L.line(x, Y) : L.move(x, Y, w); on = true; } }
  if (tip && from < .2) for (const u of [-.5, -.17, .17, .5]) L.move(S.x + u * 1.9 * k, S.Y(0) + 1.6 * k, w).line(S.x + u * 1.5 * k, S.Y(0) + (T0 - 1) * k);
}
const RODX = [[-1, 1.15], [-.9, .5], [-.78, .5], [-.12, .75], [-.055, .5], [.01, .75], [.075, .75], [.19, .5], [.31, .5], [.43, .5], [.56, .5], [.70, .5], [.82, .75], [.91, .5], [1, 1.7]];
const FEW = [[-1, .75], [-.55, .5], [.1, .75], [.4, .5], [.7, .5], [1, 1.15]];
/** the rod for every amount (instead of the part `rod`, `waves`): its lower end goes with the rubber, the discs run out of the break */
export function rod(L, S, ml, most?, few = false) {
  const { n, k } = S, H = (t) => S.y - k * (t - T0 - S.on * n.mm), s1 = T0 + ml * n.mm + n.seal, o = shown(n, ml, most), top = n.len + WING + o, hid = ml * n.mm + REST - o, gap = .72 * clamp(hid / 3), brk = n.len + WING + o / 2, wave = (u) => .55 * clamp(hid / 3) * Math.sin(u * 2.6);
  for (const [u, w] of few ? FEW : RODX) { const x = S.x + u * n.rod * k; if (s1 < n.len) L.move(x, H(s1 + .15), w).line(x, H(n.len)); const a = Math.max(s1, n.len + WING); if (gap > .05) { L.move(x, H(a), w).line(x, H(brk + wave(u) - gap)); L.move(x, H(brk + wave(u) + gap), w).line(x, H(top)); } else L.move(x, H(a), w).line(x, H(top)); }
  if (!few) for (let t = s1 + 6; t < n.len - 1.4; t += 9) for (const [d, w] of [[0, .75], [-.8, .5]]) { const sag = (H(t + d) - S.y) / DIST; for (let j = 0; j <= 10; j++) { const f = -Math.PI / 2 + Math.PI * j / 10, x = S.x + n.rod * k * Math.sin(f), y = H(t + d) + sag * n.rod * Math.cos(f); j ? L.line(x, y) : L.move(x, y, w); } }
  if (gap > .05) for (const g of [-1, 1]) for (let j = 0; j <= 16; j++) { const u = -1 + j / 8, x = S.x + u * n.rod * k, y = H(brk + wave(u) + g * gap); j ? L.line(x, y) : L.move(x, y, .75); }
}
/** the order in which a syringe is drawn: syrup (gold) · BODY and the rod · the golden line (`over: true`) · the figures in the colour of the ground, HALO times as thick (`over: true`) · SCALE. So the line runs through the barrel, and the figures stand in front of it */
export const BODY = ['seal', 'line', 'rings', 'tone', 'wings', 'thumb'], SCALE = ['marks', 'figures', 'five'];

/* ───────── the golden line, when it does something ───────── */
/** from the cup into the syringe (station 3): level on the left, an S between xa and xb, level on the right. y1 follows the syrup */
export function climb(L, x0, y0, xa, xb, y1, x1, w = LINE) { L.move(x0, y0, w).line(xa, y0); for (let i = 1; i <= 64; i++) { const u = i / 64, v = 1 - u; const cx = [xa, xa + (xb - xa) * .56, xa + (xb - xa) * .44, xb], cy = [y0, y0, y1, y1], b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; L.line(b.reduce((s, q, j) => s + q * cx[j], 0), b.reduce((s, q, j) => s + q * cy[j], 0)); } L.line(x1, y1); }
/** a rounded way through corners: P = [[x, y, radius], ...] */
export function way(L, P, w = LINE, p = 1) {
  const Q = [[P[0][0], P[0][1]]]; for (let i = 1; i < P.length - 1; i++) { const [x, y, r = 0] = P[i], a = P[i - 1], b = P[i + 1], da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y), s = [x + (a[0] - x) / da * r, y + (a[1] - y) / da * r], e = [x + (b[0] - x) / db * r, y + (b[1] - y) / db * r]; for (let j = 0; j <= 24; j++) { const u = j / 24, v = 1 - u; Q.push([v * v * s[0] + 2 * v * u * x + u * u * e[0], v * v * s[1] + 2 * v * u * y + u * u * e[1]]); } } Q.push([P[P.length - 1][0], P[P.length - 1][1]]);
  let all = 0; for (let i = 1; i < Q.length; i++) all += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); let left = all * p; L.move(Q[0][0], Q[0][1], w); for (let i = 1; i < Q.length && left > 0; i++) { const d = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]), u = Math.min(1, left / (d || 1)); L.line(mix(Q[i - 1][0], Q[i][0], u), mix(Q[i - 1][1], Q[i][1], u)); left -= d; }
}
/** the line has broken at xm: this half runs from its fixed end x0 to its loose end. ms since the break, back = how many px the loose end goes back for good (as far as the edge of the thing it was in: 184 in the last window, to the edge of the phone at home). It whips once and comes to rest after 500 ms */
export function sprung(L, x0, xm, y, ms, back = 60, w = LINE) { const t = clamp(ms / 500), s = Math.sign(xm - x0), e = xm - s * back * (1 - Math.exp(-7 * t) * Math.cos(9 * t)), amp = 30 * Math.exp(-4.6 * t) * Math.min(1, t * 9) * (1 - step(.82, 1, t)), n = 40; for (let i = 0; i <= n; i++) { const u = i / n, x = mix(x0, e, u), q = clamp(1 - Math.abs(e - x) / 170); const Y = y + amp * q * q * Math.sin(q * 5.5 - 19 * t); i ? L.line(x, Y) : L.move(x, Y, w); } return e; }
/** the needle of the bathroom scale. n = numbers of the scale, m = matrix of its plate, kg = what it shows; w 4 on the phone at home, 5 where it is the beginning of the golden line */
export function needle(L, n, m, kg, w = 4, tail = true) { const a = (n.deg0 + n.per * kg) * Math.PI / 180, P = (r) => { const x = n.hub[0] + n.ux * r * Math.sin(a), y = n.hub[1] + n.uy * r * Math.cos(a); return [m[0] * x + m[4], m[3] * y + m[5]]; }; const t = P(n.needle), h = P(tail ? -10 : 0); L.move(h[0], h[1], w).line(t[0], t[1]); return t; }
/** it swings: 700 ms, once over and back */
export const swing = (from, to, ms, T = 700) => { const t = clamp(ms / T); return t >= 1 ? to : to + (from - to) * Math.exp(-6.2 * t) * Math.cos(8.4 * t) * (1 - t ** 4); };
/** an area in the colour of the ground (or of a screen), made of lines: use it with `over: true` before something that stands in front. r = radius of its corners */
export function sheet(L, x, y, w, h, r = 0, until = 1e9) { for (let v = y + 1.5; v < Math.min(y + h, until); v += 3) { const d = Math.max(0, r - Math.min(v - y, y + h - v)), i = r - Math.sqrt(Math.max(0, r * r - d * d)); L.move(x + i + 2, v, 4.4).line(x + w - i - 2, v); } }
export function disc(L, x, y, r) { L.dot(x, y, 2 * r); }
/** the body of the felt pen in the colour of the ground, before its lines: it lies in front of the syringe. m = matrix of its plate */
export function penCover(L, n, m) { const z = Math.hypot(m[0], m[1]) * n.k, P = (mm) => { const x = n.tip[0] + mm * n.k, y = n.tip[1]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }; L.move(...P(24), 11.4 * z).line(...P(129), 11.4 * z); L.move(...P(8.5), 6 * z).line(...P(20)); L.move(...P(1.5), 2.4 * z).line(...P(6)); }
