import type { CSSProperties } from 'react';
import type { View } from './panes';

/* The six versions as measures: where each of the four views lies. The
   prototypes are drawn on a fixed sheet and scaled to the page: a wide one,
   a tall one for narrow windows, and one for the phone without any frame. */
export type Box = [number, number, number, number, boolean?];    /* x, y, w, h, hidden */
export type Layout = (main: View, tab: View) => Record<View, Box>;
export interface Sheet { W: number; H: number; top: number; h: number; lay: Record<number, Layout>; tabs: CSSProperties; long: number; /** the strip of the 320 tones: x, middle, w */ strip?: [number, number, number] }
const ORDER: View[] = ['scan', 'move', 'hear', 'photo'];
const behind = (p: Box, scan: Box, tab: View): Record<View, Box> => { const hid = [p[0], p[1], p[2], p[3], true] as Box, f = (v: View) => (tab === v ? p : hid); return { scan, move: f('move'), hear: f('hear'), photo: f('photo') }; };
const give = (m: View, big: Box, small: (k: number) => Box) => { let k = 0; return Object.fromEntries(ORDER.map((v) => [v, v === m ? big : small(k++)])) as Record<View, Box>; };
const pile = (x: number, y: number, w: number, h: number, g: number): Record<View, Box> => ({ scan: [x, y, w, h], move: [x, y + h + g, w, h], hear: [x, y + 2 * (h + g), w, h], photo: [x, y + 3 * (h + g), w, h] });
export const WIDE: Sheet = (() => {
  const x = 14, y = 52, w = 1212, h = 470, g = 10, bw = 806, sw = w - bw - g, sh = (h - 2 * g) / 3, big: Box = [x, y, bw, h], stack = (k: number): Box => [x + bw + g, y + k * (sh + g), sw, sh];
  return { W: 1240, H: 602, top: y, h, long: 4 * 310 - g, tabs: { left: x + bw + g, top: y, width: sw }, strip: [230, 556, 996], lay: {
    1: () => ({ scan: [x, y, 470, 118], move: [x + 484, y, w - 484, 118], photo: [x, y + 132, 470, h - 132], hear: [x + 484, y + 132, w - 484, h - 132] }),
    2: () => ({ scan: [x, y, 230, 230], photo: [x, y + 240, 230, 230], move: [x + 240, y, w - 240, 194], hear: [x + 240, y + 204, w - 240, 266] }),
    3: () => ({ scan: big, move: stack(0), hear: stack(1), photo: stack(2) }),
    4: (_m, tab) => behind([x + bw + g, y + 48, sw, h - 48], big, tab),
    5: () => pile(x, y, w - 22, 300, g),
    6: (m) => give(m, big, stack),
  } };
})();
export const SLIM: Sheet = (() => {
  const x = 10, y = 98, w = 370, h = 456, g = 8, big: Box = [x, y, w, 270], third = (k: number): Box => [x + k * 126, y + 278, 118, h - 278];
  return { W: 390, H: 636, top: y, h, long: 4 * 248 - g, tabs: { left: x, top: y + 206, width: w }, strip: [182, 590, 198], lay: {
    1: () => ({ scan: [x, y, 178, 112], move: [x + 192, y, 178, 112], photo: [x, y + 126, 178, h - 126], hear: [x + 192, y + 126, 178, h - 126] }),
    2: () => ({ scan: [x, y, 181, 104], photo: [x + 189, y, 181, 104], move: [x, y + 112, w, 150], hear: [x, y + 270, w, h - 270] }),
    3: () => ({ scan: big, move: third(0), hear: third(1), photo: third(2) }),
    4: (_m, tab) => behind([x, y + 250, w, h - 250], [x, y, w, 198], tab),
    5: () => pile(x, y, w - 14, 240, g),
    6: (m) => give(m, big, third),
  } };
})();
/** the phone: no frame around it, the screen is as wide as the window, the control lies below under the thumb. A low window takes its height from the small views first */
export const phoneSheet = (h = 420): Sheet => {
  const x = 10, y = 0, w = 370, g = 8, low = h < 400 ? 108 : 132, top = h - low - g, /* version 2: the two charts share what the picture leaves */ mv = Math.round((h - 116) * 0.48), big: Box = [x, y, w, top], third = (k: number): Box => [x + k * 126, y + top + g, 118, low];
  return { W: 390, H: h, top: y, h, long: 4 * 268 - g, tabs: { left: x, top: y + 156, width: w }, lay: {
    1: () => ({ scan: [x, y, 178, 120], move: [x + 192, y, 178, 120], photo: [x, y + 134, 178, h - 134], hear: [x + 192, y + 134, 178, h - 134] }),
    2: () => ({ scan: [x, y, 181, 100], photo: [x + 189, y, 181, 100], move: [x, y + 108, w, mv], hear: [x, y + 116 + mv, w, h - 116 - mv] }),
    3: () => ({ scan: big, move: third(0), hear: third(1), photo: third(2) }),
    4: (_m, tab) => behind([x, y + 208, w, h - 208], [x, y, w, 150], tab),
    5: () => pile(x, y, w - 14, 260, g),
    6: (m) => give(m, big, third),
  } };
};
export const PHONE = phoneSheet();
export const isWide = (b: Box, slim: boolean) => (slim ? b[2] > 300 : b[2] > 420);
/** what is left for a picture or a chart inside its box, below its title (as `.v-in` in viewer.css) */
export const inner = (b: Box, slim: boolean): [number, number, number, number] => { const t = isWide(b, slim) ? 34 : 30; return [b[0], b[1] + t, b[2], b[3] - t]; };
