/* The OCT section: a cut through the ear made of light. The machine sends one
   thin beam after the other into the ear, and every beam draws one upright
   line: bright where tissue throws the light back. So this picture really is a
   line drawing. The ear is simulated and its movement strongly enlarged. */
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** the eardrum in the cut: it hangs between the walls and is held by the hammer in the middle */
const SKIN: [number, number][] = [[0.085, 0.80], [0.15, 0.735], [0.25, 0.665], [0.36, 0.635], [0.44, 0.615], [0.50, 0.545], [0.56, 0.42], [0.62, 0.315], [0.70, 0.215], [0.78, 0.145], [0.84, 0.115]];
export const X0 = SKIN[0]![0], X1 = SKIN[SKIN.length - 1]![0], HAMMER = 0.44;
export function skin(x: number) {
  let i = 0; while (i < SKIN.length - 2 && x > SKIN[i + 1]![0]) i++;
  const p = (k: number) => SKIN[clamp(k, 0, SKIN.length - 1)]!, a = p(i), b = p(i + 1), u = clamp((x - a[0]) / (b[0] - a[0])), m0 = (b[1] - p(i - 1)[1]) / (b[0] - p(i - 1)[0]) * (b[0] - a[0]), m1 = (p(i + 2)[1] - a[1]) / (p(i + 2)[0] - a[0]) * (b[0] - a[0]), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * m1;
}
/** how much of the swing reaches this place, about 8 : 5 : 2 for the back half, the front half and the umbo
    (Golabbakhsh 2023, three donated ears, 500 Hz). The rim stands still. */
export const sway = (x: number) => (x < X0 || x > X1 ? 0 : (0.95 * Math.exp(-(((x - 0.255) / 0.085) ** 2)) + 0.60 * Math.exp(-(((x - 0.60) / 0.075) ** 2)) + 0.24 * Math.exp(-(((x - HAMMER) / 0.07) ** 2))) * smooth(0, 0.05, x - X0) * smooth(0, 0.05, X1 - x));

const R = new Float32Array(8192); { let s = 77123; for (let i = 0; i < R.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; R[i] = s / 0x7fffffff; } }
const rnd = (i: number) => R[(i * 2654435761) >>> 19]!;

export interface Scan { /** -1..1, already multiplied with how far the skin moves at this tone */ swing: number; fluid: number; mirror: boolean; ink: string; gold?: string | null; /** 0..1: the machine takes one beam after the other, from left to right */ upto?: number; /** how far the skin swings at this tone, and how clearly that is drawn */ wide?: [number, number] }
export function drawScan(g: CanvasRenderingContext2D, w: number, h: number, o: Scan) {
  const n = Math.round(clamp(w / 3.1, 70, 300)), step = w / n, dot = h / 150, faint = new Path2D(), mid = new Path2D(), bright = new Path2D();
  const X = (x: number) => (o.mirror ? w - x * w : x * w), up = (p: Path2D, x: number, a: number, b: number) => { p.moveTo(x, a); p.lineTo(x, b); };
  const upto = o.upto ?? 1; for (let i = 0; i < n * upto; i++) {
    const f = (i + 0.5) / n, x = X(f), k = i * 97, wallL = 0.075, wallR = 0.845;
    /* walls of the ear canal: bright skin on bone, then the light is used up */
    if (f < wallL + 0.012 || f > wallR - 0.02) {
      const top = f < 0.5 ? 0.10 + 3.6 * (f - 0.02) + 0.02 * rnd(k) : 0.115 + 1.95 * (f - wallR) + 0.018 * rnd(k), y = clamp(top, 0.03, 0.86) * h; up(bright, x, y, y + h * (0.022 + 0.012 * rnd(k + 1)));
      for (let j = 0; j < 9; j++) { const q = y + h * (0.05 + j * 0.034 + 0.02 * rnd(k + j + 2)); if (rnd(k + j * 7) > 0.18 + j * 0.095 && q < h) up(j < 3 ? mid : faint, x, q, q + dot * (2.4 - j * 0.16)); } continue;
    }
    /* thin noise of the machine */
    for (let j = 0; j < 3; j++) { const q = rnd(k + 40 + j) * h; if (rnd(k + 50 + j) > 0.62) up(faint, x, q, q + dot * 0.7); }
    const y = skin(f) * h + o.swing * sway(f) * h * 0.105, thick = (0.0125 + 0.004 * Math.sin(f * 21) + (o.fluid * 0.007)) * h;
    if (f > X0 && f < X1) up(bright, x, y - thick, y + thick);
    const ham = Math.exp(-(((f - HAMMER) / 0.026) ** 2));
    if (ham > 0.12) { up(bright, x, y + thick * 1.4, y + thick * 1.4 + ham * 0.075 * h); for (let j = 0; j < 5; j++) if (rnd(k + j + 9) > 0.3) up(mid, x, y + thick * 2 + ham * 0.08 * h + j * dot * 3, y + thick * 2 + ham * 0.08 * h + j * dot * 3 + dot * 1.4); continue; }
    /* behind the skin: a few echoes in air, a cloud in fluid */
    for (let j = 0; j < 4; j++) { const q = y + thick + h * (0.018 + 0.017 * j + 0.008 * rnd(k + j + 60)); if (rnd(k + j + 70) > 0.34 + 0.14 * j) up(j < 2 ? mid : faint, x, q, q + dot * (1.7 - 0.3 * j)); }
    if (o.fluid > 0.02) for (let j = 0; j < 26; j++) { const u = rnd(k + j * 3 + 100), q = y + thick + h * 0.03 + u ** 1.3 * (h * 0.93 - y), v = rnd(k + j * 5 + 300); if (v < o.fluid * (0.86 - 0.62 * u) && q < h * 0.965) up(v < 0.22 * o.fluid ? mid : faint, x, q, q + dot * (1.1 + rnd(k + j + 500))); }
    /* the inner wall of the middle ear, far down */
    const inner = (0.925 - 0.05 * Math.sin((f - 0.1) * 3.4)) * h; if (inner > y + h * 0.12 && rnd(k + 800) > 0.22 + 0.4 * o.fluid) { up(mid, x, inner, inner + dot * 2); if (rnd(k + 810) > 0.5) up(faint, x, inner + dot * 3.4, inner + dot * 4.6); }
  }
  g.lineCap = 'butt'; g.strokeStyle = o.ink; g.lineWidth = Math.max(0.7, step * 0.42);
  g.globalAlpha = 0.34; g.stroke(faint); g.globalAlpha = 0.62; g.stroke(mid); g.globalAlpha = 1; g.lineWidth = Math.max(0.9, step * 0.62); g.stroke(bright);
  if (o.gold && upto > X0) {
    const run = (s: number) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const f = X0 + ((Math.min(X1, upto) - X0) * i) / 90; g.lineTo(X(f), skin(f) * h + s * sway(f) * h * 0.105); } g.stroke(); }; g.strokeStyle = o.gold; g.lineJoin = 'round';
    /* the answer to a hand that turns the tone: as far as this up, as far as this down */
    if (o.wide && o.wide[1] > 0.02) { g.globalAlpha = 0.72 * o.wide[1]; g.lineWidth = 1; run(o.wide[0]); run(-o.wide[0]); g.globalAlpha = 1; } g.lineWidth = 1.6; run(o.swing);
  }
}
