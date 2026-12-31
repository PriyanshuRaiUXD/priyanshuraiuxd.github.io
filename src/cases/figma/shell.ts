/* The device around a prototype, made of pen strokes, for any size. */
type Kind = 'phone' | 'tablet' | 'screen';
const n = (v: number) => v.toFixed(1);
export const RIM = { phone: 11, tablet: 15, screen: 9 } as const;
export const ROUND = { phone: 0.105, tablet: 0.028, screen: 0.012 } as const;

/** a rounded box, clockwise from the middle of its lower edge (there the line comes in) */
const round = (x: number, y: number, w: number, h: number, r: number) => `M${n(x + w / 2)} ${n(y + h)}H${n(x + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + h - r)}V${n(y + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(y)}H${n(x + w - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w - r)} ${n(y + h)}Z`;

export function shell(w: number, h: number, kind: Kind) {
  const b = RIM[kind], r = Math.max(6, w * ROUND[kind]), R = r + b, dx = 8, dy = 9, x = b + 6, y = b + 6, X = x - b, Y = y - b, W = w + 2 * b, H = h + 2 * b;
  /* the side of the body: short parallel strokes from the outline to its shadow, a little uneven like cut by hand */
  let rule = ''; const step = 3.1, uneven = (i: number) => 0.86 + 0.14 * Math.sin(i * 12.9898) * Math.sin(i * 4.1);
  const at = (d: number): [number, number] | null => { /* from the upper right corner clockwise to the lower left one */
    const a = (Math.PI / 2) * R, v = H - 2 * R, u = W - 2 * R; if (d < a) { const t = -Math.PI / 2 + d / R; return [X + W - R + R * Math.cos(t), Y + R + R * Math.sin(t)]; } d -= a;
    if (d < v) return [X + W, Y + R + d]; d -= v; if (d < a) { const t = d / R; return [X + W - R + R * Math.cos(t), Y + H - R + R * Math.sin(t)]; } d -= a;
    if (d < u) return [X + W - R - d, Y + H]; d -= u; if (d < a) { const t = Math.PI / 2 + d / R; return [X + R + R * Math.cos(t), Y + H - R + R * Math.sin(t)]; } return null; };
  const long = Math.PI * 1.5 * R + H + W - 4 * R, first = R * 0.78, last = long - R * 0.78;
  for (let d = first, i = 0; d < last; d += step, i++) { const p = at(d); if (!p) break; const near = Math.min(1, (d - first) / (R * 1.2), (last - d) / (R * 1.2)), k = uneven(i) * near; if (k > 0.06) rule += `M${n(p[0])} ${n(p[1])}l${n(dx * k)} ${n(dy * k)}`; }
  /* buttons at the side, the slot above the glass */
  let out = round(X, Y, W, H, R);
  if (kind === 'phone') { for (const [f, l] of [[0.17, 0.035], [0.235, 0.07], [0.32, 0.07]] as const) out += `M${n(X)} ${n(Y + H * f)}h-3v${n(H * l)}h3`; }
  if (kind === 'tablet') out += `M${n(X + W / 2 - 3)} ${n(Y + b / 2)}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`;
  return { x, y, W: W + 24, H: H + 26, rule, out, inner: round(x - 1.5, y - 1.5, w + 3, h + 3, r + 1.5), ring: round(X, Y, W, H, R) };
}

/** the golden line: from the left edge of the page into the foot of the device */
export function cable({ w, h, x, y }: { w: number; h: number; x: number; y: number }) {
  const cx = x + w / 2, foot = y + h + 13, low = foot + 34, r = 26;
  return `M-4 ${n(low)}H${n(cx - r)}Q${n(cx)} ${n(low)} ${n(cx)} ${n(low - r)}V${n(foot)}`;
}
