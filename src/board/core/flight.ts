import { calmMotion } from '../../ui/kit';

/* The jump: ONE drawing flies above everything while the page below is changed.
   The visitor never sees an empty screen, a late part simply lets the drawing
   wait a little longer. The same function runs in both directions. */
const box = (el: Element | null | undefined) => { const b = el?.getBoundingClientRect(); return b && b.width > 4 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth ? b : null; };
/** a copy of what the visitor sees right now: a canvas or a picture */
function copy(el: Element): HTMLElement | null {
  const src = el instanceof HTMLCanvasElement || el instanceof HTMLImageElement ? el : el.querySelector('canvas, img'); if (!src) return null;
  const c = document.createElement('canvas'), im = src as HTMLCanvasElement & HTMLImageElement; c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  try { c.getContext('2d')!.drawImage(src as CanvasImageSource, 0, 0); } catch { return null; } return c;
}

export async function fly(o: { from?: Element | null; ground: string; stage?: HTMLElement | null; load: Promise<unknown>; swap: () => void; target: () => Element | null }) {
  const wrap = document.createElement('div'); wrap.className = 'b-flight'; wrap.setAttribute('aria-hidden', 'true');
  const plane = document.createElement('div'); plane.className = 'b-flight-p'; plane.style.background = o.ground;
  wrap.append(plane); document.body.append(wrap);
  const go = (el: Element, k: Keyframe[], ms: number, easing: string, delay = 0) => el.animate(k, { duration: ms, easing, delay, fill: 'both' }).finished.catch(() => {});
  const a = calmMotion() ? null : box(o.from), pic = a ? copy(o.from!) : null;
  const put = (b: { left: number; top: number; width: number; height: number }) => `translate(${b.left}px,${b.top}px) scale(${b.width / 1000},${b.height / 1000})`;
  try {
    if (!a || !pic) { await go(plane, [{ opacity: 0 }, { opacity: 1 }], 150, 'ease-out'); await o.load; o.swap(); await frame(); await go(plane, [{ opacity: 1 }, { opacity: 0 }], 200, 'ease-in'); return; }
    wrap.append(pic); const from = o.from as HTMLElement, was = from.style.visibility; from.style.visibility = 'hidden';
    /* a guess of where it lands, so that the first half already goes the right way */
    const w = Math.min(innerWidth * 0.5, innerHeight * 0.8), h = (w * a.height) / a.width, mid = { left: a.left + ((innerWidth - w) / 2 - a.left) * 0.45, top: a.top + ((innerHeight - h * 0.6) / 2 - a.top) * 0.45, width: a.width + (w - a.width) * 0.45, height: a.height + (h - a.height) * 0.45 };
    const out = go(pic, [{ transform: put(a) }, { transform: put(mid) }], 290, 'cubic-bezier(0.5, 0, 0.8, 0.6)');
    const cover = go(plane, [{ opacity: 0 }, { opacity: 1 }], 220, 'ease-in', 30);
    if (o.stage) void o.stage.animate([{ transform: 'none' }, { transform: 'scale(1.06)' }], { duration: 280, easing: 'ease-in' });
    await Promise.all([out, cover, o.load]);
    from.style.visibility = was; o.swap(); await frame();
    let t: Element | null = null; for (let i = 0; i < 40 && !(t = o.target()); i++) await frame();      /* the new page may still be mounting */
    const b = box(t); if (t && b) (t as HTMLElement).style.visibility = 'hidden';
    const land = b ? go(pic, [{ transform: put(mid) }, { transform: put(b) }], 460, 'cubic-bezier(0.2, 0.7, 0.2, 1)') : go(pic, [{ opacity: 1 }, { opacity: 0 }], 200, 'ease-in');
    const open = go(plane, [{ opacity: 1 }, { opacity: 0 }], 260, 'ease-out', 60);
    await Promise.all([land, open]); if (t) (t as HTMLElement).style.visibility = '';
  } finally { wrap.remove(); }
}
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
