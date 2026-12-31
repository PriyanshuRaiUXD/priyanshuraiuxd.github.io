// @ts-nocheck
/* POURING. Cup, table, bottle, drop and thread: everything that moves in the first
   window, as plain functions, the same as in draw/milli/move.mjs (its numbers belong to
   the plates). `L` is a `Loose` of ui/lines.ts, a "look" is what `Lines.draw` takes.
   Lengths in mm where a thing is meant, in px where the window is meant. */
/* ───────── colours and small helpers ───────── */
export const NIGHT = '#111a2e', HOME = '#1b2744', INK = '#f3efe6', GOLD = '#f4b81c', SHINE = '#fff3cf';
export const LINE = 5;                                       // the golden line is 5 px thick, wide and phone
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const soft = (t) => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };             // starts and ends at rest
export const out = (t) => 1 - (1 - clamp(t)) ** 3;
const table = (P) => (v) => { let i = 1; while (i < P.length - 1 && P[i][0] < v) i++; const [a, r] = P[i - 1], [b, s] = P[i]; return v <= P[0][0] ? P[0][1] : v >= P[P.length - 1][0] ? P[P.length - 1][1] : r + (s - r) * (v - a) / (b - a); };
/** the parts of a plate as files of their own, so that each one can go from 0 to 1 by itself: prepare(file) then pieces(strokes, give) */
export const parts = (f) => Object.fromEntries(f.g.map((name, i) => [name, { w: f.w, h: f.h, g: [name], s: f.s.filter((k) => k[1] === i).map((k) => [k[0], 0, ...k.slice(2)]) }]));

/* ───────── the cup ───────── */
export const FLOOR = 1.6, FULL = 17, DIST = 232, EYE = 58.5;
const OUTER = [[0, 12.4], [.5, 12.9], [6, 13.6], [22.6, 15.9], [23.2, 16.5], [28.6, 17], [29, 17.6], [30, 17.6]], INNER = [[0, 11.6], [.4, 12], [6, 12.7], [22.6, 15], [23.2, 15.6], [28.4, 16.2]];
export const rOut = table(OUTER), rIn = (z) => inner(z - FLOOR); const inner = table(INNER);
const V = [[0, 0]]; for (let i = 1, v = 0; i <= 1420; i++) { const a = inner((i - 1) * .02), b = inner(i * .02); v += Math.PI * (a * a + b * b) / 2 * .02 / 1000; V.push([v, i * .02]); }
/** how high the syrup stands in the cup, mm above the table. ONE place for this number */
export const height = (() => { const N = Array.from({ length: 171 }, (_, i) => { const ml = i / 10; let j = 1; while (j < V.length - 1 && V[j][0] < ml) j++; const [a, x] = V[j - 1], [b, y] = V[j]; return FLOOR + x + (y - x) * (ml - a) / (b - a); }); return (ml) => { const v = clamp(ml, 0, FULL) * 10, i = Math.min(169, Math.floor(v)); return mix(N[i], N[i + 1], v - i); }; })();

/** where the eye stands: k = px per mm, (x, y) = middle of the cup on the table, e = height of the eye over the table in mm (58.5 = first window, 0 = level with the table) */
export const PLACES = {
  wide: { pour: { k: 4.8, x: 500, y: 749.3, e: EYE }, side: { k: 13.9, x: 566, y: 752.5, e: 0 }, half: { k: 6.18, x: 424, y: 752.5, e: 0 }, each: 3, dz: .2158, near: [6.5, 11.5] },
  phone: { pour: { k: 4.8, x: 108, y: 783.3, e: EYE }, side: { k: 8.6, x: 165, y: 700.5, e: 0 }, half: { k: 4.3, x: 96, y: 700.5, e: 0 }, each: 2, dz: .3488, near: [5.5, 8.4] },
};
export const eye = (a, b, t) => { const u = soft(t); return { k: a.k * (b.k / a.k) ** u, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), e: mix(a.e, b.e, u) }; };
export const pitch = (c) => Math.atan2(c.e, DIST);
/** a point of the scene (x to the right, d away from the viewer, z up; mm) on the window */
export const at = (c, x, d, z) => { const b = pitch(c); return [c.x + c.k * x, c.y - c.k * (z * Math.cos(b) + d * Math.sin(b))]; };
/** depth of a point of the plate `milli-cup` in mm: give this to pieces(). U = 14 units per mm, axis at 280, table at 440 */
export const cupGive = (part) => (px, py) => {
  const x = (px - 280) / 14, z = (440 - py) / 14, w = (r) => Math.sqrt(Math.max(0, r * r - x * x));
  if (part === 'back') return w(z > 29.95 ? 17.6 : rOut(z)); if (part === 'backin' || part === 'inside') return w(Math.min(rIn(z), 16.35)); if (part === 'rimin') return -w(16.35);
  if (part === 'floorb') return w(11.6); if (part === 'floorf') return -w(11.6); if (part === 'edge' || part === 'wall') return 0; return -w(z > 29.95 ? 17.6 : rOut(z));
};
/** one look for all parts of the cup. Pens keep their thickness, whatever the distance */
export const cupLook = (c) => { const b = pitch(c), s = c.k / 14, h = s * Math.cos(b); return { m: [s, 0, 0, h, c.x - 280 * s, c.y - 440 * h], shift: [0, -14 * Math.tan(b)], thick: 1 / s }; };
/** which parts exist how much, from the height of the eye and the scale alone */
export const cupParts = (c) => { const near = step(9, 12.5, c.k), up = step(16, 50, c.e); return { back: 1, backin: 1, inside: up, floorb: 1, floorf: 1, edge: 1, wall: step(6.4, 8.4, c.k), front: 1, rimin: 1, lip: 1, base: 1, tone: 1, cross: up, fine: near }; };
export const CUP_MARKS = ['marks', 'f5', 'f10', 'f15'];     // drawn last; before them the figures once more in the colour of the ground, 6 times as thick (`HALO`)
export const HALO = 6;

/** everything golden in the cup. what = 'body': rings of syrup and its surface, drawn BEFORE the white lines; 'line': the golden line, drawn AFTER them with `over: true`, and before the marks. `reach` 0..1: how far the line runs out of the cup to x0 and x1 */
export function cupGold(L, c, ml, { reach = 0, x0 = -5, x1 = 1445, each = 3, dz = .2158, near = [6.5, 11.5], bend = null, hit = null, what = 'all' }: any = {}) {
  const b = pitch(c), H = ml > 0 ? height(ml) : 0, fine = step(near[0], near[1], c.k), X = (r, f) => c.x + c.k * r * Math.sin(f), Y = (r, f, z) => c.y - c.k * (z * Math.cos(b) - r * Math.cos(f) * Math.sin(b)), N = 26, w = .92;
  if (ml > 0 && what !== 'line') for (let i = 1; ; i++) {
    const z = FLOOR + i * dz; if (z > H - 1.3 / c.k * (1 + 2 * (b < .01))) break; const main = i % each === 0; if (!main && fine < .02) continue; const r = rIn(z) - .9 / c.k, q = main ? w : Math.max(.12, w * fine);                       /* the lines in between get their thickness while the eye comes near */
    for (let j = 0; j <= N; j++) { const f = -Math.PI / 2 + Math.PI * j / N; j ? L.line(X(r, f), Y(r, f, z)) : L.move(X(r, f), Y(r, f, z), q); }
  }
  if (ml > 0) {
    const r = rIn(H) - .4 / c.k, flat = r * c.k * Math.sin(b), thick = mix(2.6, LINE, step(6, 0, flat)), yc = Y(0, 0, H);
    if (flat > 1.2) {                                         // from above the surface is an ellipse: level lines on it, the far edge finer than the near one
      if (what !== 'line') for (let y = -flat + 2.4; y < flat - 1; y += 3.1) { const h = Math.sqrt(Math.max(0, 1 - (y / flat) ** 2)) * r * c.k; if (h > 6) { const g = c.x + r * c.k * (.24 * y / flat - .42); if (g - c.x + h > 4) L.move(c.x - h + 1, yc + y, .55).line(g, yc + y); L.move(Math.max(g + r * c.k * .09, c.x - h + 1), yc + y, .55).line(c.x + h - 1, yc + y); } }
      for (const back of what === 'all' ? [1, 0] : what === 'line' ? [0] : [1]) for (let j = 0; j <= N; j++) { const f = -Math.PI / 2 + Math.PI * j / N, y = Y(r, f, H), yy = back ? 2 * yc - y : y; j ? L.line(X(r, f), yy) : L.move(X(r, f), yy, back ? 1.6 : thick); }
    } else if (what !== 'body') L.move(c.x - r * c.k, yc, thick).line(c.x + r * c.k, yc);
    if (what === 'body') return yc;
    if (hit !== null && flat > 1.2) for (const [a, q] of [[.16, 1.5], [.30, 1], [.47, .7]]) for (let j = 0; j <= 18; j++) { const f = Math.PI * 2 * j / 18, x = hit + r * c.k * a * Math.cos(f), y = yc + flat * a * Math.sin(f); j ? L.line(x, y) : L.move(x, y, q); }   /* where the thread arrives */
    if (reach > 0) { L.move(c.x - r * c.k, yc, LINE).line(mix(c.x - r * c.k, x0, reach), yc); if (!bend) L.move(c.x + r * c.k, yc, LINE).line(mix(c.x + r * c.k, x1, reach), yc); }
    return yc;
  }
  return Y(0, 0, FLOOR);
}
/* ───────── the table ───────── */
/** x = the numbers `x` of milli-table or milli-table-s. Two looks: the top gets flat with the eye, the front does not */
export function tableLook(x, c) {
  const s = c.k / x.k, v = s * c.e / x.eye, X = c.x - x.cup[0] * s, H = c.y - c.k * c.e, g = (a, b) => step(a, b, v);
  return { top: { m: [s, 0, 0, v, X, H - x.horizon * v], thick: 1 / s }, front: { m: [s, 0, 0, s, X, H + c.k * x.near * c.e - x.front * s], thick: 1 / s },
    /* lines are taken away before they touch each other: the finest first. On the front the finer ones come when the eye is near */
    p: { back: c.e > .4 ? 1 : 0, g1: g(.10, .34), g2: g(.30, .62), g3: g(.55, .86), g4: g(.72, .98), joint: g(.12, .30), lip: 1, face1: 1, face2: step(5.4, 9, c.k) } };
}

/* ───────── the bottle, the drop, the thread ───────── */
/** b = the numbers of milli-bottle. The bottle turns round `pivot` (window of the plate); its syrup stays level and keeps its amount */
export const PIVOT = [40, 400];
const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length]; s += a * d - c * b; } return Math.abs(s) / 2; };
const below = (P, y) => { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = p[1] >= y, b = q[1] >= y; if (a) o.push(p); if (a !== b) { const t = (y - p[1]) / (q[1] - p[1]); o.push([p[0] + (q[0] - p[0]) * t, y]); } } return o; };
const across = (P, y) => { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((p[1] > y) !== (q[1] > y)) o.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); } return o.sort((a, b) => a - b); };
export const turned = (P, deg, [dx, dy]: any = [0, 0]) => { const a = -deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [x, y] = PIVOT; return P.map(([u, v]) => [x + (u - x) * c - (v - y) * s + dx, y + (u - x) * s + (v - y) * c + dy]); };
export const bottleLook = (deg, [dx, dy]: any = [0, 0]) => { const a = -deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [x, y] = PIVOT; return { m: [c, s, -s, c, x - x * c + y * s + dx, y - x * s - y * c + dy] }; };
/** where the syrup stands in the bottle when it is tipped back by `deg` (0 = pouring) */
const levels = new Map();
export const levelIn = (b, deg0) => { const deg = Math.round(deg0 * 20) / 20; if (levels.has(deg)) return levels.get(deg); const P = turned(b.inside, deg), want = area(below(b.inside, b.level)); let lo = Math.min(...P.map((p) => p[1])), hi = Math.max(...P.map((p) => p[1])); for (let i = 0; i < 24; i++) { const y = (lo + hi) / 2; if (area(below(P, y)) > want) lo = y; else hi = y; } levels.set(deg, (lo + hi) / 2); return (lo + hi) / 2; };
/** the syrup in the bottle and the golden line as far as the lip. `drop` = also the way over the lip, down to y = lip + 12. Returns the point where thread or drop begin */
export function bottleGold(L, b, deg = 0, by: any = [0, 0], { x0 = -5, over = true, what = 'all' }: any = {}) {
  const P = turned(b.inside, deg, by), Q = turned(b.label, deg, by), y = (deg ? levelIn(b, deg) : b.level) + by[1], low = Math.max(...P.map((p) => p[1]));
  if (what !== 'line') for (let v = y + 4.2; v < low - 1.5; v += 2.9) {
    const a = across(P, v), q = across(Q, v); for (let i = 0; i + 1 < a.length; i += 2) { let [s, e] = [Math.max(x0, a[i] + 2), a[i + 1] - 2]; for (let j = 0; j + 1 < q.length; j += 2) if (q[j] < e && q[j + 1] > s) { if (q[j] - s > 4) L.move(s, v, .92).line(q[j] - 2, v); s = q[j + 1] + 2; } if (e - s > 4) L.move(s, v, .92).line(e, v); }
  }
  const [lx, ly] = [b.lip[0] + by[0], b.lip[1] + by[1]], end = [lx + 3.5, ly + 12]; const a = across(P, y); if (what === 'body') return end;
  if (!over) { L.move(x0, y, LINE).line(a[a.length - 1], y); return [a[a.length - 1], y]; }
  L.move(x0, y, LINE).line(lx - 26, y); const C = [[lx - 26, y], [lx - 9, y + .6], [lx - 1, y + 4.2], [lx + 3.6, ly - 3], [lx + 4.2, ly + 4], end]; curve(L, C, LINE); return end;
}
/** a smooth line through the middle of its points, as the plates do it */
export function curve(L, P, w, first = true) { let a = P[0]; if (first) L.move(a[0], a[1], w); for (let i = 1; i < P.length - 1; i++) { const c = P[i], e = P[i + 1], b = i === P.length - 2 ? e : [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2]; for (let j = 1; j <= 14; j++) { const u = j / 14, v = 1 - u; L.line(v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]); } a = b; } }
/** the drop that waits: hangs from `from`, body with radius r, `long` px from the lip to its lowest point. swell 0..1 = the one breath when the page arrives (4 %) */
export const DROP = { r: 29, long: 80 };
export function drop(L, [x, y], { r = DROP.r, long = DROP.long, swell = 0 }: any = {}) { r *= 1 + .04 * swell; const c = y + long - 12 - r; for (let v = y - 8; v < c; v += 1) L.dot(x, v, 2 * mix(LINE / 2, r, ((v - y + 8) / (c - y + 8)) ** 1.35)); L.dot(x, c, 2 * r); return [x, c, r / 31]; }
/** 0..96 ms after the press: the drop falls with 9.81 m/s2 and draws a thread behind it. k = px per mm. Returns true once it has reached yFloor */
export const FALL = 96;
export function falling(L, [x, y], ms, yFloor, k = 4.8, r = DROP.r) { const s = .5 * 9810 * (ms / 1000) ** 2 * k, u = clamp(ms / FALL), R = mix(r, 3.4, out(u * 1.15)), c = Math.min(yFloor - R, y + DROP.long - 12 - r + s), top = mix(LINE, 4.6, u); for (let v = y; v < c; v += 1.5) { const q = clamp(1 - (c - v) / (R * 2.4)); L.dot(x, v, mix(top, 2 * R, q ** 1.35)); } L.dot(x, c, 2 * R); return y + DROP.long - 12 - r + s + R >= yFloor; }
/** the thread while it pours, and while it runs out: `flow` 1 = full, 0 = nothing. When it is cut, y0 falls (y + 1/2 g t2 k) */
export function thread(L, [x, y0], y1, flow = 1) { if (y1 <= y0 || flow <= .02) return; const n = 14; for (let i = 0; i <= n; i++) { const u = i / n, w = LINE * (.45 + .55 * flow) * mix(1, .72, u), X = x + .5 * Math.sin(u * 5) * (1 - flow); i ? (L.w = w, L.line(X, mix(y0, y1, u))) : L.move(X, y0, w); } }

/** the page opens: how much of every plate exists `ms` after its file is there. After 900 ms the first window is finished */
export const opening = (ms) => ({ line: out(ms / 380), bottle: soft(ms / 640), drop: soft((ms - 300) / 260), cup: soft((ms - 60) / 620), word: soft((ms - 520) / 220), table: soft((ms - 160) / 740), phone: soft((ms - 120) / 560), syringe: soft((ms - 220) / 640) });
