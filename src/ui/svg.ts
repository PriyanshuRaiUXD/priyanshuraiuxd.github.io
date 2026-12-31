import { calm } from './kit';
import { rgb, type Lines } from './lines';

/* Takes the lines out of an ordinary svg and gives them to the line engine.
   So a drawing can be written as svg (easy to read, prints, works without a
   graphics chip) and still be zoomed and drawn piece by piece without a
   single long frame. Only strokes are taken: text and filled shapes stay. */
type P = [number, number];
const NUM = /[+-]?(?:\d*\.\d+|\d+\.?)(?:e[+-]?\d+)?/gi, NEED: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
/** path data as lines of points. Curves are cut into pieces of about `fine` units. */
export function flatten(d: string, fine = 3): P[][] {
  const out: P[][] = []; let cur: P[] = [], x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, was = '';
  const to = (a: number, b: number) => { cur.push([a, b]); x = a; y = b; }, end = () => { if (cur.length > 1) out.push(cur); cur = []; };
  const bend = (f: (t: number) => P, l: number) => { const n = Math.max(2, Math.min(60, Math.ceil(l / fine))); for (let i = 1; i <= n; i++) cur.push(f(i / n)); const e = cur[cur.length - 1]!; x = e[0]; y = e[1]; };
  for (const m of d.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
    const raw = m[1]!, k = raw.toLowerCase(), rel = raw === k, v = k === 'a' ? arcs(m[2]!) : (m[2]!.match(NUM) ?? []).map(Number), need = NEED[k]!; if (k === 'z') { if (cur.length) { to(sx, sy); end(); cur = [[sx, sy]]; } was = k; continue; }
    for (let i = 0; i + need <= v.length; i += need) {
      const a = v.slice(i, i + need), X = rel ? x : 0, Y = rel ? y : 0, op = k === 'm' && i ? 'l' : k; if (!cur.length && op !== 'm') cur = [[x, y]];
      if (op === 'm') { end(); x = sx = a[0]! + X; y = sy = a[1]! + Y; cur = [[x, y]]; } else if (op === 'l') to(a[0]! + X, a[1]! + Y); else if (op === 'h') to(a[0]! + X, y); else if (op === 'v') to(x, a[0]! + Y);
      else if (op === 'a') arc(x, y, a[0]!, a[1]!, a[2]!, a[3]!, a[4]!, a[5]! + X, a[6]! + Y, bend);
      else {
        const x0 = x, y0 = y, q = op === 'q' || op === 't', smooth = op === 's' || op === 't', kin = q ? 'qt' : 'cs', rx = kin.includes(was) && was ? 2 * x - cx : x, ry = kin.includes(was) && was ? 2 * y - cy : y, p = smooth ? [rx, ry, ...a.map((n, j) => n + (j % 2 ? Y : X))] : a.map((n, j) => n + (j % 2 ? Y : X)); let l = 0, px = x0, py = y0; for (let j = 0; j < p.length; j += 2) { l += Math.hypot(p[j]! - px, p[j + 1]! - py); px = p[j]!; py = p[j + 1]!; }
        cx = p[p.length - 4]!; cy = p[p.length - 3]!; bend(q ? (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * p[0]! + t * t * p[2]!, u * u * y0 + 2 * u * t * p[1]! + t * t * p[3]!]; } : (t) => { const u = 1 - t; return [u ** 3 * x0 + 3 * u * u * t * p[0]! + 3 * u * t * t * p[2]! + t ** 3 * p[4]!, u ** 3 * y0 + 3 * u * u * t * p[1]! + 3 * u * t * t * p[3]! + t ** 3 * p[5]!]; }, l);
      }
      was = op;
    }
  }
  end(); return out;
}
/** the two flags of an arc may stand without a space */
const arcs = (s: string) => [...s.matchAll(/([\d.e+-]+)[\s,]+([\d.e+-]+)[\s,]+([\d.e+-]+)[\s,]+([01])[\s,]*([01])[\s,]*([+-]?[\d.]+(?:e[+-]?\d+)?)[\s,]*([+-]?[\d.]+(?:e[+-]?\d+)?)/gi)].flatMap((m) => m.slice(1).map(Number));
function arc(x0: number, y0: number, rx: number, ry: number, turn: number, big: number, way: number, x1: number, y1: number, bend: (f: (t: number) => P, l: number) => void) {
  rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) { bend((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], 1); return; } const r = (turn * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), dx = (x0 - x1) / 2, dy = (y0 - y1) / 2, a = c * dx + s * dy, b = -s * dx + c * dy, big2 = (a / rx) ** 2 + (b / ry) ** 2; if (big2 > 1) { rx *= Math.sqrt(big2); ry *= Math.sqrt(big2); }
  const k = (big === way ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a))), p = (k * rx * b) / ry, q = (-k * ry * a) / rx, mx = c * p - s * q + (x0 + x1) / 2, my = s * p + c * q + (y0 + y1) / 2, t0 = Math.atan2((b - q) / ry, (a - p) / rx); let dt = Math.atan2((-b - q) / ry, (-a - p) / rx) - t0; if (way && dt < 0) dt += 2 * Math.PI; if (!way && dt > 0) dt -= 2 * Math.PI;
  bend((t) => { const u = t0 + dt * t, e = Math.cos(u) * rx, f = Math.sin(u) * ry; return [mx + c * e - s * f, my + s * e + c * f]; }, Math.abs(dt) * Math.max(rx, ry));
}
const dashed = (l: P[], dash: number[]): P[][] => {
  const out: P[][] = []; let k = 0, left = dash[0]!, cur: P[] = [l[0]!];
  for (let i = 1; i < l.length; i++) { let a = l[i - 1]!; const b = l[i]!; let d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d > left) { const t = left / d, m: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (k % 2 === 0) { cur.push(m); out.push(cur); } a = m; d -= left; k++; left = Math.max(0.05, dash[k % dash.length]!); cur = [m]; } left -= d; if (k % 2 === 0) cur.push(b); }
  if (k % 2 === 0 && cur.length > 1) out.push(cur); return out;
};

export interface Ply { from: number; to: number; color: [number, number, number]; alpha: number; gold: boolean }
/** hands all strokes of `svg` to `L` under the name `id` and hides them in the page. Order in the file = order in which they are drawn.
    It works in small bites and lets the page breathe in between, so nobody feels it while scrolling.
    `hide` = collect what makes the strokes in the page disappear instead of doing it now: whoever draws several svgs calls all of it in the moment its own first picture stands */
export async function takeSvg(L: Lines, id: string, svg: SVGSVGElement, hide?: (() => void)[]): Promise<Ply[]> {
  const plies: Ply[] = [], bag: number[] = [], done: (() => void)[] = []; let n = 0, t = performance.now(); const breathe = async () => { if (performance.now() - t > 5) { await calm(); t = performance.now(); } };
  for (const el of svg.querySelectorAll<SVGGeometryElement>('path, line, polyline, polygon, rect, circle, ellipse')) {
    const cs = getComputedStyle(el); if (cs.stroke === 'none' || el.closest('defs, clipPath, mask, pattern')) continue; const w = parseFloat(cs.strokeWidth) || 1, dash = cs.strokeDasharray === 'none' ? null : cs.strokeDasharray.split(/[\s,]+/).map(parseFloat), color = rgb(cs.stroke); let alpha = +cs.strokeOpacity || 1, M = new DOMMatrix();
    for (let e: Element | null = el; e && e !== svg; e = e.parentElement) { alpha *= +getComputedStyle(e).opacity; const t = (e as SVGGraphicsElement).transform?.baseVal.consolidate()?.matrix; if (t) M = new DOMMatrix([t.a, t.b, t.c, t.d, t.e, t.f]).multiply(M); }
    const g = (k: string) => parseFloat(el.getAttribute(k) ?? '0') || 0, tag = el.tagName.toLowerCase(), round = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}a${a} ${b} 0 1 1 ${2 * a} 0a${a} ${b} 0 1 1 ${-2 * a} 0`;
    const d = tag === 'path' ? el.getAttribute('d') ?? '' : tag === 'line' ? `M${g('x1')} ${g('y1')}L${g('x2')} ${g('y2')}` : tag === 'circle' ? round(g('cx'), g('cy'), g('r'), g('r')) : tag === 'ellipse' ? round(g('cx'), g('cy'), g('rx'), g('ry')) : tag === 'rect' ? box(g('x'), g('y'), g('width'), g('height'), Math.max(g('rx'), g('ry'))) : `M${el.getAttribute('points') ?? ''}${tag === 'polygon' ? 'z' : ''}`;
    let l: P[][] = []; const bites = d.length > 3000 && !d.includes('m') ? d.split(/(?=M)/) : [d]; for (let i = 0; i < bites.length; i += 120) { l.push(...flatten(bites.length > 1 ? bites.slice(i, i + 120).join('') : d)); await breathe(); }
    if (dash) l = l.flatMap((q) => dashed(q, dash)); const from = n, all = l.length, scale = Math.hypot(M.a, M.b), flat = M.isIdentity;
    for (let i = 0; i < all; i++) { const q = l[i]!; if (i % 150 === 149) await breathe(); const c = q.length - 1, t0 = all > 40 ? (i / all) * 0.9 : 0, dt = (all > 40 ? 0.1 : 1) / c; const at = q.map(([x, y]) => (flat ? [x, y] : [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f])); for (let k = 0; k < c; k++) { bag.push(at[k]![0]!, at[k]![1]!, at[k + 1]![0]!, at[k + 1]![1]!, w * scale, t0 + dt * k, dt, 0, 0); n++; } }
    const last = plies[plies.length - 1], gold = Math.abs(color[0] - color[2]) > 0.4; if (n > from) { if (last && last.gold === gold && last.alpha === alpha && last.color.join() === color.join()) last.to = n; else plies.push({ from, to: n, color, alpha, gold }); }
    const open = cs.fill === 'none'; done.push(() => { if (open) el.style.display = 'none'; else el.style.stroke = 'none'; });
  }
  await calm(); L.set(id, new Float32Array(bag), n); if (hide) hide.push(...done); else done.forEach((f) => f()); return plies;
}
const box = (x: number, y: number, w: number, h: number, r: number) => (r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`);
