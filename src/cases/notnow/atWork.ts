import { clamp, ease, lerp, put, type Pen, type Sheet } from './doll';

/* THE DENTIST AT WORK, in two sizes: `s` beside the phone of the tries (one unit
   a centimetre), `l` in the last window (2.7 units). Everything but her near arm
   is one picture. The arm has two joints, and her hand turns round when it is
   raised. Drawn by draw/notnow/dentist.py. */
const CM = { s: 1, l: 2.7 } as const, WORK = [11.9, 126.2], UP = [-74, 190], ARM = 27.5, FORE = 20.6, RAD = Math.PI / 180;
/** her table, in centimetres: how high it is, and where the coin lies on it, counted from the middle of the stool */
export const TABLE = { high: 80, coin: 100 };
export function dentist(g: Pen, P: Sheet | undefined, z: 's' | 'l', X: number, Y: number, k: number, { up = 0, work = 0, thick }: { /** 0 works, 1 the hand is raised */ up?: number; /** the small movement of the hand, in degrees */ work?: number; thick?: number } = {}) {
  if (!P) return; const cm = CM[z] * k, a = P.at[`${z}.body`]!, b = P.at[`${z}.shoulder`]!, n = (part: string, x: number, y: number, angle: number, wide = 1) => { const [px, py] = P.at[`${z}.${part}`]!, t = g.getTransform(); g.translate(x, y); g.rotate(-angle * RAD); g.scale(wide, 1); put(g, P, `${z}.${part}`, { m: [k, 0, 0, k, -px * k, -py * k], thick }); g.setTransform(t); };
  put(g, P, `${z}.body`, { m: [k, 0, 0, k, X - a[0] * k, Y - a[1] * k], thick });
  const u = lerp(WORK[0]!, UP[0]!, up), f = lerp(WORK[1]!, UP[1]!, up) + work * (1 - up), on = (x: number, y: number, long: number, angle: number): [number, number] => [x + Math.sin(angle * RAD) * long * cm, y + Math.cos(angle * RAD) * long * cm], sx = X + (b[0] - a[0]) * k, sy = Y + (b[1] - a[1]) * k, [ex, ey] = on(sx, sy, ARM, u), [wx, wy] = on(ex, ey, FORE, f), turn = 1 - 2 * ease(clamp((up - 0.3) / 0.45));
  n(turn > 0 ? 'work' : 'stop', wx, wy, f, Math.max(0.1, Math.abs(turn))); n('upper', sx, sy, u); n('fore', ex, ey, f);
}
/** she never stops: one small movement of the hand every four seconds. t in seconds */
export const busy = (t: number) => { const u = (t % 4) / 0.7; return u < 1 ? Math.sin(u * Math.PI * 2) * 3.2 : 0; };
