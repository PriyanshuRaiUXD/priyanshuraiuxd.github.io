/* NEXUS PM, THE STORY: the pictures (draw/nexuspm/story/art.mjs, with the parts of the page added at the end). A bridge with a hole in it, a crane, the last piece, a carousel, a desk.
   Everything is cut by rule, as SVG, one unit = one css pixel at 1440 x 810. Shapes are filled with the ground
   (class g), so what stands in front hides what is behind. Pens: h hair .5, f fine .8, l line 1.2, c contour 1.8. */
export const r1 = (v) => Math.round(v * 10) / 10;
export const hand = (i) => 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1);
export const each = (n, f) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => f(i)).join('');
const P = (pts, close) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}${close ? 'Z' : ''}`;
export const path = (d, k = 'l', more = '') => `<path class="${k}" d="${d}" ${more}/>`;
export const box = (pts, k = 'g l') => path(P(pts, true), k);
export const at = (x, y, s, inner, k = 1, more = '') => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})" ${more}>${s}${inner ?? ''}</g>`;
/** parallel strokes inside a polygon. deg = their direction, gap between them, cut = how much shorter some of them are */
export function hatch(poly, deg, gap, { cut = 0, k = 'f', from = 0, to = 1, seed = 0 } = {}) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), q = poly.map(([x, y]) => [x * c + y * s, -x * s + y * c]), ys = q.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys); let d = '';
  for (let y = lo + gap * 0.5 + (hi - lo) * from, i = seed; y < lo + (hi - lo) * to; y += gap, i++) {
    const xs = []; q.forEach(([x0, y0], j) => { const [x1, y1] = q[(j + 1) % q.length]; if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)); }); xs.sort((m, n) => m - n);
    for (let j = 0; j + 1 < xs.length; j += 2) { const L = xs[j + 1] - xs[j], u = xs[j], v = xs[j + 1] - L * cut * hand(i); if (v - u < 0.6) continue; d += `M${r1(u * c - y * s)} ${r1(u * s + y * c)}L${r1(v * c - y * s)} ${r1(v * s + y * c)}`; }
  }
  return path(d, k);
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** a straight bar with a dark lower side */
const bar = (x0, y0, x1, y1, w) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / L) * w / 2, ny = ((x1 - x0) / L) * w / 2, p = [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], deg = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI; return box(p) + hatch(p, deg, 1.9, { from: 0.45, k: 'h' }); };

/* ── the bridge: a walkway on a row of equal steel frames ── */
export const W = 112, H = 78;
/** one frame. Its walkway is at y 0, its left edge at x 0 */
export function frame({ rail = true, key = false } = {}) {
  const t = 10, b = H; let s = '';
  s += bar(5, t + 8, W - 5, b - 8, 7) + bar(5, b - 8, W - 5, t + 8, 7);
  s += box(rect(0, t, 9, b - t)) + hatch(rect(4, t, 5, b - t), 90, 1.8, { k: 'h' }) + box(rect(W - 9, t, 9, b - t)) + hatch(rect(W - 5, t, 5, b - t), 90, 1.8, { k: 'h' });
  s += box(rect(0, b - 9, W, 9)) + hatch(rect(0, b - 5, W, 5), 0, 1.7, { k: 'h' });
  s += box([[W / 2 - 13, 44], [W / 2, 31], [W / 2 + 13, 44], [W / 2, 57]]) + each(4, (i) => { const a = i * 1.571 + 0.785; return `<circle class="full" cx="${r1(W / 2 + 6 * Math.cos(a))}" cy="${r1(44 + 6 * Math.sin(a))}" r="1.1"/>`; });
  s += box(rect(0, 0, W, 11)) + hatch(rect(0, 4, W, 7), 0, 1.8, { k: 'h' });
  for (const x of [4.5, W - 4.5]) for (const y of [18, 28, b - 16]) s += `<circle class="full" cx="${x}" cy="${y}" r="1"/>`;
  if (rail) s += path(`M0 -26H${W}M0 -14H${W}`, 'f') + path(each(8, (i) => `M${7 + i * 14} -26V0`), 'f') + path(`M0 -27H${W}`, 'l');
  if (key) s = box(rect(-0.5, -28, W + 1, H + 28), 'g') + s;
  return s;
}
/** the last piece */
export const piece = () => frame({ key: true });
/** the bridge from bank to bank, seven frames, the middle one missing or there */
export function bridge(x, y, full = false) { let s = ''; for (let i = 0; i < 7; i++) if (i !== 3 || full) s += at(x + i * W, y, frame()); if (!full) { /* where it is missing one sees the two cut ends */ for (const u of [3 * W, 4 * W]) s += path(`M${x + u} ${y - 27}V${y + H}`, 'c'); } return s; }

/* ── land and water ── */
const tuft = (x, y, k = 1) => path(`M${x} ${y}q${-2 * k} ${-7 * k} ${-6 * k} ${-9 * k}M${x + 2} ${y}q0 ${-8 * k} 0 ${-12 * k}M${x + 4} ${y}q${2 * k} ${-6 * k} ${7 * k} ${-8 * k}`, 'f');
export function tree(x, y, r, seed = 1) {
  const n = Math.round(r / 2.6), pt = (a, k = 1) => [x + r * 0.92 * k * Math.cos(a) * (1 + 0.07 * Math.sin(3 * a + seed)), y - r * 1.15 + r * k * Math.sin(a) * (1 + 0.06 * Math.cos(2 * a + seed))]; let d = '';
  for (let i = 0; i <= n; i++) { const a = (i / n) * 6.2832 + seed, [u, v] = pt(a); d += i ? `A${r1(r * 0.13)} ${r1(r * 0.13)} 0 0 1 ${r1(u)} ${r1(v)}` : `M${r1(u)} ${r1(v)}`; }
  let m = ''; for (let i = 0; i < r * 2.1; i++) { const a = -0.7 + 2.5 * hand(i * 3.3 + seed), k = Math.sqrt(hand(i * 7.7 + seed * 2)) * 0.88, [u, v] = pt(a, k), w = 3 + r * 0.05; m += `M${r1(u - w)} ${r1(v)}q${r1(w / 2)} ${r1(-w)} ${r1(w)} 0q${r1(w / 2)} ${r1(-w)} ${r1(w)} 0`; }
  return box([[x - 4, y - r * 0.5], [x + 4, y - r * 0.5], [x + 6, y], [x - 6, y]]) + path(`M${x + 1} ${y - r * 0.5}V${y}M${x + 3} ${y - r * 0.5}V${y}`, 'f') + path(`${d}Z`, 'g l') + path(m, 'f');
}
/** the bank on the left; mirrored it is the one on the right */
export function bank(edge, top, low, side = 1, far = 20) {
  const X = (x) => (side > 0 ? x : 1440 - x), e = edge, pts = [[-far, top], [e, top], [e + 6, top + 30], [e + 14, top + 92], [e + 40, top + 120], [e + 56, low], [-far, low]].map(([x, y]) => [X(x), y]); let s = box(pts, 'g');
  s += path(P(pts.slice(0, 6)), 'c'); let d = '';
  for (let i = 0; i < 74; i++) { const u = e + 50 - i * 5.6, y0 = u > e + 40 ? top + 122 : u > e + 14 ? top + 92 + ((u - e - 14) / 26) * 28 : u > e ? top + 20 + (u - e) * 5 : top + 5; const L = (low - y0) * (0.25 + 0.75 * (1 - i / 74) ** 1.6) * (0.72 + 0.28 * hand(i)); if (L > 3) d += `M${r1(X(u))} ${r1(y0 + 3)}L${r1(X(u + 5))} ${r1(y0 + 3 + L)}`; }
  s += path(d, 'f'); for (let i = 0; i < 9; i++) s += tuft(X(e - 24 - i * 47 - 20 * hand(i)), top, 0.7 + 0.4 * hand(i + 3)); return s;
}
export const water = (y, x0 = 330, x1 = 1110) => { let d = ''; for (let i = 0; i < 40; i++) { const v = y + 8 + 74 * hand(i * 5.1), u = x0 + (x1 - x0) * hand(i * 2.7 + 9), L = 26 + 60 * hand(i + 2); d += `M${r1(u)} ${r1(v)}q${r1(L / 6)} -3 ${r1(L / 3)} 0t${r1(L / 3)} 0t${r1(L / 3)} 0`; } return path(d, 'f'); };
export const hills = (y) => { const c = (x) => y - 52 - 34 * Math.sin(x / 210 + 0.8) - 18 * Math.sin(x / 97), pts = []; for (let x = 250; x <= 1190; x += 10) pts.push([x, c(x)]); const poly = [...pts, [1190, y + 30], [250, y + 30]]; return path(P(pts), 'f') + hatch(poly, 38, 8.5, { cut: 0.75, k: 'h' }); };

/* ── the crane ── its hook hangs at 0, 0 ── */
export function crane({ rope = 170, ground = 70, load = '', swing = 0 } = {}) {
  /* the tip of the jib stands `rope` above the hook, the machine to the right, its ground `ground` below the hook */
  const tip = [14, -rope], foot = [452, ground - 62], n = 19, dx = foot[0] - tip[0], dy = foot[1] - tip[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = (t) => 13 * Math.min(1, t * 7 + 0.25, (1 - t) * 6 + 0.3), J = (t, s) => [tip[0] + dx * t + nx * w(t) * s, tip[1] + dy * t + ny * w(t) * s]; let s = '';
  const [fx, fy] = foot, g = fy + 62;                                        /* g = the ground */
  /* ropes that hold the jib */
  s += path(`M${tip[0] + 12} ${tip[1] - 2}L${fx + 34} ${fy - 118}L${fx + 128} ${fy - 6}M${tip[0] + 60} ${tip[1] + 14}L${fx + 34} ${fy - 118}`, 'f') + path(`M${fx + 34} ${fy - 118}L${fx - 4} ${fy + 2}M${fx + 34} ${fy - 118}L${fx + 58} ${fy - 4}M${fx + 22} ${fy - 82}H${fx + 42}`, 'l');
  /* the jib, a lattice */
  s += box([J(0, 1), J(0.08, 1), J(0.92, 1), J(1, 1), J(1, -1), J(0.92, -1), J(0.08, -1), J(0, -1)], 'g') + path(P(Array.from({ length: n * 2 + 1 }, (_, i) => J(0.03 + (0.94 * i) / (n * 2), i % 2 ? 1 : -1))), 'f') + path([1, -1].map((q) => P([0, 0.08, 0.92, 1].map((t) => J(t, q)))).join(''), 'l') + path([1, -1].map((q) => P([0.08, 0.92].map((t) => { const [x, y] = J(t, q); return [x - nx * 3 * q, y - ny * 3 * q]; }))).join(''), 'h');
  /* the house with its counterweight and the cab */
  const house = [[fx + 34, fy - 26], [fx + 122, fy - 26], [fx + 134, fy - 14], [fx + 134, fy + 20], [fx + 8, fy + 20], [fx + 8, fy + 4], [fx + 34, fy + 4]]; s += box(house) + hatch(rect(fx + 58, fy - 20, 40, 32), 90, 3.2, { cut: 0.1 }) + path(`M${fx + 54} ${fy - 24}V${fy + 18}M${fx + 102} ${fy - 24}V${fy + 18}`, 'f');
  s += `<rect class="full" x="${fx + 116}" y="${fy - 22}" width="28" height="42" rx="2"/>` + path(each(9, (i) => `M${fx + 119} ${fy - 18 + i * 4.4}h22`), 'lit');
  const cab = [[fx - 12, fy + 20], [fx - 12, fy - 10], [fx, fy - 30], [fx + 30, fy - 30], [fx + 30, fy + 20]]; s += box(cab, 'g c') + box([[fx - 6, fy + 4], [fx - 6, fy - 8], [fx + 3, fy - 24], [fx + 24, fy - 24], [fx + 24, fy + 4]]) + hatch([[fx - 6, fy + 4], [fx - 6, fy - 8], [fx + 3, fy - 24], [fx + 24, fy - 24], [fx + 24, fy + 4]], 122, 5.5, { cut: 0.4, k: 'h' });
  s += `<circle class="full" cx="${fx + 10}" cy="${fy - 9}" r="5"/>` + path(`M${fx + 4} ${fy + 4}q0 -8 6 -8t7 8Z`, 'full');
  /* chassis and tracks */
  s += box(rect(fx + 18, fy + 20, 96, 9)) + hatch(rect(fx + 18, fy + 24, 96, 5), 0, 1.8, { k: 'h' });
  const x0 = fx - 22, x1 = fx + 152, r = 16.5, cy = g - r; s += path(`M${x0 + r} ${cy - r}H${x1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${cy + r}H${x0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${cy - r}Z`, 'g c') + path(`M${x0 + r} ${cy - r + 4.5}H${x1 - r}A${r - 4.5} ${r - 4.5} 0 0 1 ${x1 - r} ${cy + r - 4.5}H${x0 + r}A${r - 4.5} ${r - 4.5} 0 0 1 ${x0 + r} ${cy - r + 4.5}Z`, 'f') + path(each(26, (i) => `M${x0 + r + 2 + i * 5.5} ${cy - r}v4.500M${x0 + r + 2 + i * 5.5} ${cy + r - 4.5}v4.500`), 'l');
  for (const x of [0, 28.3, 56.6, 85, 113.2, 141]) s += `<circle class="g l" cx="${x0 + r + x}" cy="${cy}" r="${x === 0 || x === 141 ? 10 : 7.5}"/><circle class="full" cx="${x0 + r + x}" cy="${cy}" r="2.200"/>`;
  /* pulley, rope, hook */
  s += `<circle class="g c" cx="${tip[0] - 5}" cy="${tip[1] + 2}" r="9"/><circle class="full" cx="${tip[0] - 5}" cy="${tip[1] + 2}" r="2.500"/>`;
  s += at(0, 0, path(`M-4 ${tip[1] + 2}V-34M4 ${tip[1] + 5}V-34`, 'l') + box([[-11, -36], [11, -36], [11, -16], [6, -10], [-6, -10], [-11, -16]], 'full') + path('M-6 -31H6M-6 -26H6M-6 -21H6', 'lit') + path('M0 -10V-3A9.500 9.500 0 1 1 -9.500 6', 'hook') + load, 1, swing ? `style="rotate:${swing}deg"` : '');
  return { svg: s, ground: g, x: x1 };
}
/** the piece as it hangs on the hook: the middle of its walkway is at 0, y */
export const slung = (y) => path(`M0 5L${-W / 2 + 6} ${y}M0 5L${W / 2 - 6} ${y}`, 'l') + at(-W / 2, y, piece());

/* ── the other job: a small carousel, 190 wide, 200 high, stands on y 0 ── */
const horse = (x, y, k, up = 0) => at(x, y - up, path('M-17 -3C-20 -9 -15 -13 -8 -12.500C-2 -12 3 -12 7 -14C9 -20 12 -25 16 -28L17 -31L19.500 -28.500C22 -27 25 -23 26 -20L23 -17.500L18 -20C16 -16 16 -11 14 -6L20 -2L18 5L14.500 4L15.500 -.5L8 -3L-5 -3L-9 1L-4 7L-7 9L-14 2L-13 -2L-19 5L-25 6L-25 3L-21 2Z', 'full') + path('M-17 -8q-8 -2 -10 7M9 -20l-5 -3M11.500 -24l-5 -2', 'l') + path('M-4 -12.500h9l-1 5h-7Z', 'g f'), k);
export function carousel() {
  const top = -146, tip = -192; let s = box(rect(-80, top, 160, 135), 'g');
  s += box([[-88, -9], [88, -9], [94, 0], [-94, 0]]) + hatch(rect(-90, -7, 180, 7), 90, 3.4, { cut: 0.3 }) + box([[-80, -17], [80, -17], [88, -9], [-88, -9]]) + path('M-78 -13H78', 'h');
  s += box(rect(-15, top, 30, -17 - top)) + hatch(rect(-15, top, 30, -17 - top), 90, 3, { from: 0.1 }) + path(each(5, (i) => `M-15 ${top + 22 + i * 22}h30`), 'l');
  for (const x of [-68, -38, 38, 68]) s += path(`M${x - 1.6} ${top}V-17M${x + 1.6} ${top}V-17`, 'l') + path(each(9, (i) => `M${x - 1.6} ${top + 14 + i * 12.5}l3.200 -4`), 'f');
  s += horse(-58, -44, 1.12, 14) + horse(48, -44, 1.12, 0) + horse(-2, -30, 1.28, 8);
  s += path(`M-1.600 ${top}V-66M1.600 ${top}V-66M-1.600 -36V-17M1.600 -36V-17`, 'l');
  const N = 10, X = (i, k = 1) => -96 * k + (192 * k * i) / N, E = (i) => top + 8 * Math.sin((i / N) * Math.PI);
  for (let i = 0; i < N; i++) { const p = [[X(i), E(i)], [X(i + 1), E(i + 1)], [X(i + 1, 0.05), tip], [X(i, 0.05), tip]]; s += box(p) + (i % 2 ? hatch(p, 0, 2.3, { k: 'f' }) : ''); }
  for (let i = 0; i < N; i++) { const a = X(i), b = X(i + 1), y0 = E(i), y1 = E(i + 1); s += path(`M${r1(a)} ${r1(y0)}V${r1(y0 + 8)}A${r1((b - a) / 2)} 9 0 0 0 ${r1(b)} ${r1(y1 + 8)}V${r1(y1)}Z`, i % 2 ? 'full' : 'g l'); }
  s += `<circle class="full" cx="0" cy="${tip - 4}" r="4.500"/>` + path(`M0 ${tip - 8}V${tip - 32}`, 'l') + path(`M0 ${tip - 32}q12 -4 24 2l-6 5l6 6q-12 -5 -24 0Z`, 'full'); return s;
}

/* ── the desk ── */
export function desk(y, { x0 = 210, x1 = 1230, h = 26 } = {}) {
  const top = [[x0 + 60, y - 62], [x1 - 60, y - 62], [x1, y], [x0, y]]; let s = box(top) ;
  let d = ''; for (let i = 0; i < 30; i++) { const v = y - 57 + 54 * hand(i * 3.7), t = (v - (y - 62)) / 62, a = x0 + 60 * (1 - t) + 14, b = x1 - 60 * (1 - t) - 14, u = a + (b - a) * hand(i * 6.1 + 4), L = 60 + 190 * hand(i + 5); d += `M${r1(u)} ${r1(v)}q${r1(Math.min(L, b - u) / 2)} -2 ${r1(Math.min(L, b - u))} 0`; }
  s += path(d, 'h') + box(rect(x0, y, x1 - x0, h), 'g c') + hatch(rect(x0, y, x1 - x0, h), 0, 3.2, { cut: 0.25, k: 'f' });
  for (const x of [x0 + 34, x1 - 62]) s += box(rect(x, y + h, 28, 200)) + hatch(rect(x + 9, y + h, 19, 200), 90, 2.6, { cut: 0.12 }); return s;
}
/** a person out of a plate of the site. The point 0, 0 is the middle of the edge of the table in front of them */
export function person(plate, k) {
  const wipe = plate.o ? Object.values(plate.o).map((o) => { const f = Array.isArray(o[0]) ? o.flat() : o, p = []; for (let i = 0; i + 1 < f.length; i += 2) p.push([f[i], f[i + 1]]); return P(p, true); }).join('') : '', by = ['', '', '', '']; const shade = plate.g.indexOf('shade');
  for (const s of plate.s) { if (s[1] === shade) continue; let x = 0, y = 0; const q = []; for (let i = 2; i < s.length; i += 2) { x += s[i]; y += s[i + 1]; q.push([x / 10, y / 10]); } by[s[0]] += q.length < 3 ? P(q) : `M${r1(q[0][0])} ${r1(q[0][1])}${q.slice(1, -1).map((p, i) => { const n = q[i + 2]; return `Q${r1(p[0])} ${r1(p[1])} ${r1(i + 3 === q.length ? n[0] : (p[0] + n[0]) / 2)} ${r1(i + 3 === q.length ? n[1] : (p[1] + n[1]) / 2)}`; }).join('')}`; }
  return `<g transform="scale(${k}) translate(${-plate.w / 2} ${-plate.h})">${path(wipe, 'g')}${by.map((d, i) => (d ? `<path fill="none" stroke="currentColor" stroke-width="${[0.42, 0.6, 0.85, 1.15][i]}" stroke-linecap="round" d="${d}"/>` : '')).join('')}</g>`;
}
/** a wooden chair with nobody on it, whole, seen from the front and a little from above. It stands on y 0, 200 wide, 400 high */
export const chair = () => {
  let s = ''; const leg = (x0, y0, x1, y1, w) => { const p = [[x0 - w, y0], [x0 + w, y0], [x1 + w * 0.7, y1], [x1 - w * 0.7, y1]]; return box(p) + hatch(p, 90 + (Math.atan2(x0 - x1, y1 - y0) * 180) / Math.PI, 2.2, { from: 0.45 }); };
  s += leg(-62, -176, -72, -26, 6) + leg(62, -176, 72, -26, 6);
  for (const i of [-2, -1, 0, 1, 2]) { const x = i * 24, p = [[x - 4, -186], [x * 1.12 - 3.4, -366 + Math.abs(i) * 4], [x * 1.12 + 3.4, -366 + Math.abs(i) * 4], [x + 4, -186]]; s += box(p) + hatch(p, 90, 2, { from: 0.5 }); }
  s += path('M-86 -184C-92 -290 -90 -390 -48 -392H48C90 -390 92 -290 86 -184H70C76 -290 74 -372 42 -374H-42C-74 -372 -76 -290 -70 -184Z', 'g c') + path(each(24, (i) => `M${r1(-46 + i * 4)} -390v${r1(8 + 4 * hand(i))}`) + each(26, (i) => `M${r1(88 + 1.5 * Math.sin(i / 8))} ${-190 - i * 6.6}h${r1(-8 - 4 * hand(i))}`), 'f');
  const seat = [[-84, -196], [84, -196], [104, -160], [-104, -160]], edge = rect(-104, -160, 208, 13);
  s += leg(-88, -150, -100, 0, 7.5) + leg(88, -150, 100, 0, 7.5) + box(rect(-94, -84, 188, 9)) + hatch(rect(-94, -80, 188, 5), 0, 1.9);
  return s + box(seat, 'g c') + hatch(seat, 0, 4.4, { cut: 0.55, k: 'h' }) + box(edge, 'g c') + hatch(edge, 0, 2.6, { from: 0.3, cut: 0.15 }); };
/** the man who comes with the crane, 58 high, stands on y 0. watch: he looks at his watch, rain: an umbrella, snow: hands in his pockets */
export function man(pose = 'stand') {
  const legs = path('M-6 -24L-7 -2H-1L0 -20L2 -2H8L6 -24Z', 'full') + path('M-9 0H-1M2 0H10', 'c'), coat = [[-8, -46], [8, -46], [11, -20], [-11, -20]];
  let arms = 'M-8 -43C-15 -38 -15 -30 -10 -25M8 -43C15 -38 15 -30 10 -25'; if (pose === 'watch') arms = 'M-8 -43C-17 -38 -16 -31 -4 -34M8 -43C15 -38 15 -30 10 -25'; if (pose === 'rain') arms = 'M-8 -43C-15 -38 -15 -30 -10 -25M8 -43C16 -40 17 -44 13 -50'; if (pose === 'wave') arms = 'M-8 -43C-15 -38 -15 -30 -10 -25M8 -43C15 -46 18 -56 17 -64';
  let s = legs + box(coat, 'g l') + hatch(coat, 90, 2.2, { cut: 0.25 }) + `<circle class="g l" cx="0" cy="-51" r="5.600"/>` + path('M-7 -52.500C-7 -60 7 -60 7 -52.500H10V-51H-8Z', 'full') + path(arms, 'l', 'style="stroke-width:3"');
  if (pose === 'rain') s = path('M13 -50V-84', 'l') + path('M-17 -68C-14 -90 40 -90 43 -68Q38 -73 33 -68Q28 -73 23 -68Q18 -73 13 -68Q8 -73 3 -68Q-2 -73 -7 -68Q-12 -73 -17 -68Z', 'g c') + path('M13 -84C4 -80 3 -74 3 -68M13 -84C22 -80 23 -74 23 -68M13 -84V-88', 'f') + s; return s;
}
export const rain = (x0, x1, y0, y1, n = 230) => path(each(n, (i) => { const x = x0 + (x1 - x0) * ((i * 0.618) % 1), y = y0 + (y1 - y0) * hand(i * 3.1 + 1), L = 12 + 20 * hand(i + 7); return `M${r1(x)} ${r1(y)}l${r1(-L * 0.3)} ${r1(L)}`; }), 'f');
export const snow = (x0, x1, y0, y1, n = 330) => each(n, (i) => { const x = x0 + (x1 - x0) * ((i * 0.618) % 1), y = y0 + (y1 - y0) * hand(i * 3.1 + 1), r = 1.3 + 2.4 * hand(i + 5); return `<circle class="snow" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`; });
export const sun = (x, y, r) => `<circle class="g l" cx="${x}" cy="${y}" r="${r}"/>` + path(each(36, (i) => { const a = (i / 36) * 6.283, L = r + 7 + (i % 2 ? 12 : 24); return `M${r1(x + (r + 6) * Math.cos(a))} ${r1(y + (r + 6) * Math.sin(a))}L${r1(x + L * Math.cos(a))} ${r1(y + L * Math.sin(a))}`; }), 'f');
/** a desk telephone that rings. 165 wide, stands on y 0 */
export function telephone() {
  const step = 0.028, side = (t) => `M${r1(56 + 52 * t)} 50C${r1(38 + 88 * t)} 64 ${r1(24 + 116 * t)} 84 ${r1(22 + 120 * t)} 107`, rule = (x, y, w, h, st, up) => each((up ? w : h) / st, (i) => (up ? `M${r1(x + (i + 0.5) * st)} ${y}v${r1(h * (1 - 0.12 * hand(i)))}` : `M${x} ${r1(y + (i + 0.5) * st)}h${r1(w * (1 - 0.12 * hand(i)))}`));
  return `<g transform="translate(-82 -112)">${path('M-4 -4l-20 -14M-14 14l-26 -7M-14 36l-26 5M168 -4l20 -14M178 14l26 -7M178 36l26 5', 'ring')}${path('M22 108C24 84 38 64 56 50H108C126 64 140 84 142 108Z', 'g c')}${path(each(0.4 / step, (i) => side(1 - i * step * (1 + i * step * 0.9))) + each(0.12 / step, (i) => side((i + 1) * step)), 'f')}${path('M52 52L49 35H59L64 45H100L105 35H115L112 52Z', 'g l')}<circle class="g l" cx="82" cy="81" r="25"/>${path(each(26, (i) => { const a = -1 + i * 0.1; return `M${r1(82 + 25 * Math.cos(a))} ${r1(81 + 25 * Math.sin(a))}l${r1(3.6 * Math.cos(a))} ${r1(3.6 * Math.sin(a))}`; }), 'f')}${each(10, (i) => { const a = 1.75 + i * 0.52; return `<circle class="g l" cx="${r1(82 + 17.5 * Math.cos(a))}" cy="${r1(81 + 17.5 * Math.sin(a))}" r="3.500"/>`; })}<circle class="g l" cx="82" cy="81" r="9"/><circle class="full" cx="82" cy="81" r="2"/><path class="full" d="M18 108H146V112H18Z"/><g transform="rotate(-7 82 20) translate(0 -7)">${path('M12 34C8 20 14 8 30 7H134C150 8 156 20 152 34L150 41H122L120 33C118 25 112 22 104 22H60C52 22 46 25 44 33L42 41H14Z', 'g c')}${path(each(7, (i) => `M${40 - i * 2} ${r1(20.5 - i * 1.9)}h${r1(84 + i * 4 - 26 * hand(i))}`) + rule(134, 12, 16, 27, 2.4, true) + rule(30, 24, 12, 16, 2.4, true), 'f')}${path('M12.500 34H43M121 34H151.500', 'l')}</g></g>`;
}

/* ── the small signs, for the rows of the tool and for the days: the same things, seen from far away ── */
/** 26 x 18 */ export const signPiece = (k = 1) => at(0, 0, '<path class="s" d="M-12 -8H12M-12 8H12M-12 -8V8M12 -8V8M-12 -8L12 8M12 -8L-12 8"/><path class="s2" d="M-12 -8.500H12"/>', '', k);
export const signCarousel = (k = 1) => at(0, 0, '<path class="sf" d="M-13 -2Q-8 -8 0 -12Q8 -8 13 -2Z"/><path class="s" d="M0 -12V-16M-10 -2V9M0 -2V9M10 -2V9M-13 9.500H13"/>', '', k);
export const signCrane = (k = 1, load = 0) => at(0, 0, `<path class="s" d="M12 8L-9 -13M12 8L6 -12L-9 -13M-9 -13V${load ? -4 : -3}M4 10H20"/><path class="sf" d="M7 1H18V9H7Z"/>${load ? '<path class="sf" d="M-15 -4H-3V4H-15Z"/>' : '<path class="s" d="M-9 -3a3 3 0 1 1 -3 3"/>'}`, '', k);

/* ══ FOR THE PAGE ═══════════════════════════════════════════════════════════
   The same things in parts that can move, and what stands in the page as ordinary svg. */
export const DECK = 492, BX = 328, HOLE = 720;
/** the crane in parts: the jib turns about its foot, the hook hangs on a rope of any length. The hook is at 0, 0 as in crane() */
export function craneParts({ rope = 176, ground = 74 } = {}) {
  const tip = [14, -rope], foot = [452, ground - 62], n = 19, dx = foot[0] - tip[0], dy = foot[1] - tip[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = (t) => 13 * Math.min(1, t * 7 + 0.25, (1 - t) * 6 + 0.3), J = (t, s) => [tip[0] + dx * t + nx * w(t) * s, tip[1] + dy * t + ny * w(t) * s];
  const [fx, fy] = foot, g = fy + 62;                                        /* g = the ground */
  let jib = box([J(0, 1), J(0.08, 1), J(0.92, 1), J(1, 1), J(1, -1), J(0.92, -1), J(0.08, -1), J(0, -1)], 'g') + path(P(Array.from({ length: n * 2 + 1 }, (_, i) => J(0.03 + (0.94 * i) / (n * 2), i % 2 ? 1 : -1))), 'f') + path([1, -1].map((q) => P([0, 0.08, 0.92, 1].map((t) => J(t, q)))).join(''), 'l') + path([1, -1].map((q) => P([0.08, 0.92].map((t) => { const [x, y] = J(t, q); return [x - nx * 3 * q, y - ny * 3 * q]; }))).join(''), 'h');
  jib += `<circle class="g c" cx="${tip[0] - 5}" cy="${tip[1] + 2}" r="9"/><circle class="full" cx="${tip[0] - 5}" cy="${tip[1] + 2}" r="2.500"/>`;
  let s = path(`M${fx + 34} ${fy - 118}L${fx + 128} ${fy - 6}`, 'f') + path(`M${fx + 34} ${fy - 118}L${fx - 4} ${fy + 2}M${fx + 34} ${fy - 118}L${fx + 58} ${fy - 4}M${fx + 22} ${fy - 82}H${fx + 42}`, 'l');
  const house = [[fx + 34, fy - 26], [fx + 122, fy - 26], [fx + 134, fy - 14], [fx + 134, fy + 20], [fx + 8, fy + 20], [fx + 8, fy + 4], [fx + 34, fy + 4]]; s += box(house) + hatch(rect(fx + 58, fy - 20, 40, 32), 90, 3.2, { cut: 0.1 }) + path(`M${fx + 54} ${fy - 24}V${fy + 18}M${fx + 102} ${fy - 24}V${fy + 18}`, 'f');
  s += `<rect class="full" x="${fx + 116}" y="${fy - 22}" width="28" height="42" rx="2"/>` + path(each(9, (i) => `M${fx + 119} ${fy - 18 + i * 4.4}h22`), 'lit');
  const cab = [[fx - 12, fy + 20], [fx - 12, fy - 10], [fx, fy - 30], [fx + 30, fy - 30], [fx + 30, fy + 20]]; s += box(cab, 'g c') + box([[fx - 6, fy + 4], [fx - 6, fy - 8], [fx + 3, fy - 24], [fx + 24, fy - 24], [fx + 24, fy + 4]]) + hatch([[fx - 6, fy + 4], [fx - 6, fy - 8], [fx + 3, fy - 24], [fx + 24, fy - 24], [fx + 24, fy + 4]], 122, 5.5, { cut: 0.4, k: 'h' });
  s += `<circle class="full" cx="${fx + 10}" cy="${fy - 9}" r="5"/>` + path(`M${fx + 4} ${fy + 4}q0 -8 6 -8t7 8Z`, 'full');
  /* chassis and tracks */
  s += box(rect(fx + 18, fy + 20, 96, 9)) + hatch(rect(fx + 18, fy + 24, 96, 5), 0, 1.8, { k: 'h' });
  const x0 = fx - 22, x1 = fx + 152, r = 16.5, cy = g - r; s += path(`M${x0 + r} ${cy - r}H${x1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${cy + r}H${x0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${cy - r}Z`, 'g c') + path(`M${x0 + r} ${cy - r + 4.5}H${x1 - r}A${r - 4.5} ${r - 4.5} 0 0 1 ${x1 - r} ${cy + r - 4.5}H${x0 + r}A${r - 4.5} ${r - 4.5} 0 0 1 ${x0 + r} ${cy - r + 4.5}Z`, 'f') + path(each(26, (i) => `M${x0 + r + 2 + i * 5.5} ${cy - r}v4.500M${x0 + r + 2 + i * 5.5} ${cy + r - 4.5}v4.500`), 'l');
  for (const x of [0, 28.3, 56.6, 85, 113.2, 141]) s += `<circle class="g l" cx="${x0 + r + x}" cy="${cy}" r="${x === 0 || x === 141 ? 10 : 7.5}"/><circle class="full" cx="${x0 + r + x}" cy="${cy}" r="2.200"/>`;
  const hook = box([[-11, -36], [11, -36], [11, -16], [6, -10], [-6, -10], [-11, -16]], 'full') + path('M-6 -31H6M-6 -26H6M-6 -21H6', 'lit') + path('M0 -10V-3A9.500 9.500 0 1 1 -9.500 6', 'hook');
  return { jib, body: s, hook, tip, foot, top: [fx + 34, fy - 118] };
}
/** the man in two parts, so that he can look up */
export function manParts(pose = 'stand') { const s = man(pose), i = s.indexOf('<circle class="g l" cx="0" cy="-51"'), j = s.indexOf('<path', s.indexOf('<path', i) + 1); return { body: s.slice(0, i) + s.slice(j), head: s.slice(i, j) }; }
/** where the piece is missing: its outline in dashes. Walkway at y 0, left edge at x 0, as frame() */
export const ghost = () => { const q = [[0, -27], [W, -27], [W, H], [0, H], [0, -27]]; let d = ''; for (let i = 0; i < 4; i++) { const [x0, y0] = q[i], [x1, y1] = q[i + 1], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 11); for (let j = 0; j < n; j++) { const a = (j + 0.2) / n, b = (j + 0.8) / n; d += `M${r1(x0 + (x1 - x0) * a)} ${r1(y0 + (y1 - y0) * a)}L${r1(x0 + (x1 - x0) * b)} ${r1(y0 + (y1 - y0) * b)}`; } } return path(d, 'c'); };
/** the land of the river without its bridge. `right` = the trees on the right bank, where the crane stands otherwise */
export const land = (right = false) => { const low = 688; return hills(DECK + 150) + water(low - 66, 392, 1050) + bank(BX - 6, DECK, low, 1, 1500) + bank(1440 - 1118, DECK, low, -1, 1500) + tree(96, DECK, 62, 2) + tree(168, DECK, 42, 5) + (right ? tree(1330, DECK, 58, 3) + tree(1256, DECK, 38, 7) : ''); };
/** one half of the bridge, three frames and the cut end. side 0 = left */
export const half = (side) => each(3, (i) => at(BX + (i + side * 4) * W, DECK, frame())) + path(`M${BX + (3 + side) * W} ${DECK - 27}V${DECK + H}`, 'c');

/* ── the tool, as ordinary svg: nine desks as rows, five weeks ── */
/** a head for the row of a desk, 22 wide */
export function face(k) {
  const F = '<circle class="g l" cx="0" cy="-1" r="6.500"/>', body = '<path class="g l" d="M-11 13C-11 8 -7 6.500 0 6.500S11 8 11 13"/>', hair = { beard: '<path class="full" d="M-6.700 -1C-8 -10 8 -10 6.700 -1C4.500 -5.500 -4.500 -5.500 -6.700 -1ZM-6 1.500C-4.500 3 4.500 3 6 1.500C5.500 8 -5.500 8 -6 1.500Z"/>', long: '<path class="full" d="M-7 8C-10 -11 10 -11 7 8L5 6V-2C2 -4 -2 -4 -5 -2V6Z"/>', short: '<path class="full" d="M-7 -1C-8 -10 8 -10 7 -1C4 -5 -4 -5 -7 -1Z"/>', curl: '<path class="full" d="M-8 1a3 3 0 0 1 0 -5a3 3 0 0 1 3 -4a3.500 3.500 0 0 1 5 -1a3.500 3.500 0 0 1 5 1a3 3 0 0 1 3 4a3 3 0 0 1 0 5C6 -5 -6 -5 -8 1Z"/>', bun2: '<path class="full" d="M-7 -1C-8 -9 8 -9 7 -1C3 -6 -3 -6 -7 -1Z"/><circle class="full" cx="6" cy="-8" r="3"/>', bob: '<path class="full" d="M-7.500 4C-10 -11 10 -11 7.500 4L5 3C6 -4 -2 -5 -5 -3V3Z"/>', bald: '<path class="full" d="M-7 0C-7.500 -3 -7 -4 -6 -5V0ZM7 0C7.500 -3 7 -4 6 -5V0Z"/>', cap: '<path class="full" d="M-7 -3C-7 -10 7 -10 7 -3H11V-1.500H-7Z"/>', bun: '<path class="full" d="M-7 -1C-8 -9 8 -9 7 -1C3 -6 -3 -6 -7 -1Z"/><circle class="full" cx="0" cy="-10" r="3.200"/>', short2: '<path class="full" d="M-7 0C-9 -8 -3 -10 2 -8.500C7 -8 8 -4 7 0C5 -4 0 -4 -3 -5C-4 -3 -6 -3 -7 0Z"/>', tail: '<path class="full" d="M-7 -1C-8 -9 8 -9 7 -1C3 -6 -3 -6 -7 -1ZM6 -5C11 -4 11 4 9 9C8 4 8 0 6 -2Z"/>', side: '<path class="full" d="M-7 1C-9 -10 9 -10 7 1C6 -3 3 -5 -3 -5C-5 -4 -6 -2 -7 1Z"/>' };
  return body + F + hair[k];
}
/** the four plans of the run, nine desks each: c = the carousel, o = other work, b = the bridge, and how many days */
export const DESKS = [['c5 o5 b5', 'o7 b7', 'o6 b6', 'o6 b4 c4', 'b10', 'b7 o7', 'b5 c5 o4', 'b5 c5', 'o5'], ['c5 o5', 'o7 b7', 'o6 b6', 'o6 b4 c4', 'b10', 'b7 o7', 'b5 c5 o4', 'b5 c5', 'o5 b7'], ['c5 b5 o5', 'b7 o7', 'b6 o6', 'o6 b4 c4', 'b10', 'b7 o7', 'b5 c5 o4', 'b5 c5', 'o5'], ['c5 o5 b5', 'o7 b7', 'o6 b6', 'o6 c4 b4', 'b10', 'o7 b7', 'c5 o4 b5', 'c5 b5', 'o5']];
const KINDS = ['beard', 'long', 'bob', 'short', 'cap', 'curl', 'tail', 'side', 'bun'];
/** the measures of a tool: its frame, where the days begin and how wide one of them is, where each of the nine rows lies. thin = rows that are only a bar, bulge = how far the arrow of the first tool swings out */
const measure = (o) => { let v = o.top; const ys = Array.from({ length: 9 }, (_, i) => { const t = o.thin.includes(i); if (t && !o.thin.includes(i - 1)) v += o.gap; const y = v; v += t ? o.th : o.rh; if (t && !o.thin.includes(i + 1)) v += o.gap; return y; }); return { ...o, ys, low: v }; };
/** the wide page: nine rows in a drawn screen that ends left of the button of the page */
export const TOOL = measure({ x: 277, y: 262, w: 886, h: 500, gx: 369, dw: 31, top: 366, rh: 40, bh: 31, hx: 327, kx: 353, tx: 311, ty: 310, sx: 20, thin: [], th: 0, gap: 0, bulge: 1 });
/** the phone, in px of a window of 390 x 844: all nine rows, and the four that matter with the others as thin bars between them */
export const TOOL9 = measure({ x: 10, y: 286, w: 362, h: 466, gx: 66, dw: 11.9, top: 378, rh: 40, bh: 30, hx: 31, kx: 53, tx: 26, ty: 325, sx: 15, thin: [], th: 0, gap: 0, bulge: 0.6 });
export const TOOL4 = measure({ x: 10, y: 302, w: 362, h: 388, gx: 66, dw: 11.9, top: 394, rh: 40, bh: 30, hx: 31, kx: 53, tx: 26, ty: 341, sx: 15, thin: [3, 4, 5, 6, 7], th: 11, gap: 5, bulge: 0.6 });
const plan = (d) => DESKS[d].map((r) => { let x = 0; return r.split(' ').map((b) => { const o = { k: b[0], len: +b.slice(1), x }; x += o.len; return o; }); });
const wob = (pts, close) => `M${pts.map(([x, y], i) => `${r1(x + 1.6 * (hand(i * 3.1 + x * 0.37) - 0.5))} ${r1(y + 1.6 * (hand(i * 1.7 + y * 0.53) - 0.5))}`).join('L')}${close ? 'Z' : ''}`;
function deskBar(look, a, v, bw, k, loud, G) {
  const b = k === 'b', h = G.bh, m = v + h / 2, sign = !loud ? '' : b ? `<g class="light">${at(a + G.sx + 1, m, signPiece(0.82))}</g>` : k === 'c' ? at(a + G.sx, m + 2.5, signCarousel(0.78)) : '';
  if (look === 1) return path(wob([[a, v], [a + bw * 0.5, v], [a + bw, v], [a + bw, v + h], [a + bw * 0.5, v + h], [a, v + h]], true), 'sk') + (b ? path(each((bw + 24) / 9, (i) => { const u = a + i * 9 - 24, x0 = Math.max(a, u), x1 = Math.min(a + bw, u + h); return x1 > x0 + 2 ? `M${r1(x1)} ${r1(v + (u + h - x1))}L${r1(x0)} ${r1(v + h - (x0 - u))}` : ''; }), 'sk') : '') + (loud && k !== 'o' ? `<rect class="pp" x="${r1(a + G.sx - (b ? 14 : 15))}" y="${v + 4}" width="30" height="${h - 8}" rx="2"/>` + (b ? at(a + G.sx + 1, m, signPiece(0.82)) : sign) : '');
  if (look === 2) return `<rect class="${b ? 'w2' : 'w1'}" x="${a}" y="${v}" width="${bw}" height="${h}"/>` + sign;
  return (b ? `<rect class="full" x="${a}" y="${v}" width="${bw}" height="${h}" rx="3"/>` : `<rect class="${look ? 'ob' : 'wb'}" x="${a}" y="${v}" width="${bw}" height="${h}" rx="3"/>`) + sign;
}
/** a row that is only a bar, 5 high */
const thinBar = (look, a, v, bw, k) => (look === 1 ? path(`M${r1(a)} ${v + 3}h${r1(bw)}`, k === 'b' ? 'sk tb' : 'sk') : `<rect class="${look === 2 ? (k === 'b' ? 'w2' : 'w1') : k === 'b' ? 'full' : look ? 'ob' : 'wb'}" x="${a}" y="${v}" width="${bw}" height="5" rx="1.500"/>`);
const head = (look, cx, cy, k) => (look === 1 ? path(wob(Array.from({ length: 13 }, (_, i) => [cx + 8.5 * Math.cos(i * 0.5236), cy + 8.5 * Math.sin(i * 0.5236)])), 'sk') : look === 2 ? `<circle class="w1" cx="${cx}" cy="${cy}" r="11"/>` : at(cx, cy, face(k), '', 1.25));
const dot = (look, cx, cy) => (look === 2 ? `<circle class="w1" cx="${cx}" cy="${cy}" r="3"/>` : `<circle class="${look === 1 ? 'sk' : 'full'}" cx="${cx}" cy="${cy}" r="2.500"/>`);
/** look: 0 the calm drawing, 1 the first sketch, 2 the grey wireframe, 3 half finished, 4 the finished tool. from, to = the plan before and after what this tool does: every bar knows where it lay before. main = the rows in full ink. G = its measures */
export function tool(look, from, to, main = [0, 1, 2, 3, 4, 5, 6, 7, 8], title = '', G = TOOL) {
  const { x, y, w, h, gx, dw, top, low, ys } = G, X = (d) => gx + d * dw, A = plan(from), B = plan(to); let s = '';
  if (look === 0) s += path(each(w / 3.1, (i) => `M${r1(x + 16 + i * 3.1)} ${y + h + 9}l7 ${r1(8 * (0.86 + 0.14 * hand(i)))}`) + each((h - 10) / 3.1, (i) => `M${x + w + 9} ${r1(y + 16 + i * 3.1)}l${r1(8 * (0.86 + 0.14 * hand(i)))} 7`), 'f') + `<rect class="g c" x="${x - 9}" y="${y - 9}" width="${w + 18}" height="${h + 18}" rx="13"/><rect class="scr" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  if (look === 1) s += `<rect class="pp" x="${x - 9}" y="${y - 9}" width="${w + 18}" height="${h + 18}"/>` + path(wob([[x - 9, y - 9], [x + w * 0.5, y - 9], [x + w + 9, y - 9], [x + w + 9, y + h * 0.5], [x + w + 9, y + h + 9], [x + w * 0.5, y + h + 9], [x - 9, y + h + 9], [x - 9, y + h * 0.5]], true), 'sk');
  if (look === 2) s += `<rect class="wire" x="${x - 8.5}" y="${y - 8.5}" width="${w + 17}" height="${h + 17}"/>`;
  s += `<text class="tt tt${look}" x="${G.tx}" y="${G.ty}">${title}</text>`;
  for (let d = 0; d <= 25; d += 5) s += look === 1 ? path(wob([[X(d), top - 8], [X(d), top + (low - top) / 3], [X(d), top + ((low - top) * 2) / 3], [X(d), low + 4]]), 'sk') : path(`M${r1(X(d))} ${top - 8}V${low + 4}`, look ? 'wk' : 'h');
  s = `<g data-f>${s}</g>`;
  B.forEach((row, i) => { const v = ys[i], thin = G.thin.includes(i), loud = main.includes(i) && !thin, used = []; s += `<g data-r="${i}"${loud ? '' : ' class="pale"'}>${thin ? dot(look, G.hx, v + 2.5) : head(look, G.hx, v + G.bh / 2 + 1.5, KINDS[i])}`;
    row.forEach((b) => { const n = A[i].findIndex((a, m) => a.k === b.k && a.len === b.len && !used.includes(m)); let dx = 0, dy = 0, sx = 1; if (n >= 0) { used.push(n); dx = A[i][n].x - b.x; } else { /* it comes from the first desk */ const a = A[0].find((q) => q.k === b.k); dx = a.x - b.x; dy = ys[0] - v; sx = a.len / b.len; }
      s += `<g data-b${dy ? ' data-mv' : ''} data-dx="${r1(dx * dw)}" data-dy="${dy}" data-sx="${sx}" style="transform-box:fill-box;transform-origin:0 0">${thin ? thinBar(look, r1(X(b.x) + 1.5), v, r1(b.len * dw - 3), b.k) : deskBar(look, r1(X(b.x) + 1.5), v, r1(b.len * dw - 3), b.k, loud, G)}</g>`; });
    s += '</g>'; });
  return s;
}
