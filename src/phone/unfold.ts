import { calmMotion } from '../ui/kit';
import { isPhone } from './when';

/* Into a project and out again. The strip has a crease exactly where the thumb
   pressed. The page lies folded in it: the upper half swings up, the lower half
   swings down, and both are printed with the page that then stands there. */
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const go = (el: Element, k: Keyframe[], ms: number, easing: string, delay = 0) => el.animate(k, { duration: ms, easing, delay, fill: 'both' }).finished.then(() => {}, () => {});
const P = 'perspective(1300px)';
/** two halves of one sheet. `print` is what stands on the paper */
function sheet(y: number, ground: string, print: Node | null, dark: boolean) {
  const wrap = document.createElement('div'); wrap.className = 'p-fold2'; wrap.setAttribute('aria-hidden', 'true'); wrap.inert = true; wrap.dataset.tone = dark ? 'dark' : 'light'; const H = innerHeight;
  const half = (top: number, h: number, origin: string) => { const d = document.createElement('div'), s = document.createElement('div'); s.className = 'p-shade'; d.className = 'p-half'; d.style.cssText = `top:${top}px;height:${h}px;background:${ground};transform-origin:${origin}`; if (print) { const c = document.createElement('div'); c.className = 'board p-print'; if (isPhone()) c.dataset.phone = ''; c.style.cssText = `top:${-top}px;height:${H}px`; c.append(print.cloneNode(true)); d.append(c); } d.append(s); wrap.append(d); return [d, s] as const; };
  const a = half(0, Math.ceil(y), '50% 100%'), b = half(Math.ceil(y) - 1, H - Math.ceil(y) + 1, '50% 0'); return { wrap, a, b };
}
/** `print` is asked for after `build` has put the new page under the strip */
export async function unfold(o: { y: number; ground: string; dark: boolean; build: () => void; print: () => Node | null; swap: () => void }) {
  o.build(); await frame(); const y = Math.max(140, Math.min(innerHeight - 90, o.y)), s = sheet(y, o.ground, o.print(), o.dark); document.body.append(s.wrap);
  try {
    if (calmMotion()) { await go(s.wrap, [{ opacity: 0 }, { opacity: 1 }], 140, 'linear'); o.swap(); await frame(); return; }
    /* both halves are printed once while they lie flat and nobody can see them, so the first moving frame has nothing left to paint */
    s.wrap.style.opacity = '0.002'; await frame(); s.wrap.style.opacity = '';
    const ease = 'cubic-bezier(0.5, 0.06, 0.16, 1)';
    void go(s.a[1], [{ opacity: 1 }, { opacity: 0 }], 600, 'ease-in-out'); void go(s.b[1], [{ opacity: 1 }, { opacity: 0 }], 600, 'ease-in-out', 90);
    await Promise.all([go(s.a[0], [{ transform: `${P} rotateX(-90deg)` }, { transform: `${P} rotateX(0deg)` }], 600, ease), go(s.b[0], [{ transform: `${P} rotateX(90deg)` }, { transform: `${P} rotateX(0deg)` }], 600, ease, 90)]);
    o.swap(); await frame();
  } finally { s.wrap.remove(); }
}
export async function foldUp(o: { y: () => number; ground: string; dark: boolean; print: () => Node | null; swap: () => Promise<void> | void }) {
  const y0 = Math.max(140, Math.min(innerHeight - 90, o.y())), s = sheet(y0, o.ground, o.print(), o.dark); s.wrap.style.opacity = '0'; document.body.append(s.wrap);
  try {
    await go(s.wrap, [{ opacity: 0 }, { opacity: 1 }], 130, 'ease-out'); await o.swap(); await frame();
    if (calmMotion()) { await go(s.wrap, [{ opacity: 1 }, { opacity: 0 }], 140, 'linear'); return; }
    const ease = 'cubic-bezier(0.6, 0, 0.7, 0.35)'; void go(s.a[1], [{ opacity: 0 }, { opacity: 1 }], 400, 'ease-in', 50); void go(s.b[1], [{ opacity: 0 }, { opacity: 1 }], 400, 'ease-in');
    await Promise.all([go(s.a[0], [{ transform: `${P} rotateX(0deg)` }, { transform: `${P} rotateX(-90deg)` }], 400, ease, 50), go(s.b[0], [{ transform: `${P} rotateX(0deg)` }, { transform: `${P} rotateX(90deg)` }], 400, ease)]);
  } finally { s.wrap.remove(); }
}
