/* The ground of a project gets lighter towards the end of its page. What lies
   fixed above the page has to have the same colour at every height: the row,
   the bar, the foot, and everything marked `data-g`. The colour is set on these
   few elements only. On <main> it would be inherited by the whole page, and the
   browser would look at every element again: 35 ms on a phone, every half second.
   A loop that has been pulled open doesn't count: it lies in the one colour of
   the place where it hangs, so nothing changes its colour while it opens. */
const WHO = '.p-row, .p-end, .b-top, .b-bar-in, [data-g]', START = 0.4;
interface Way { /** height of the short way */ H: number; /** the open loops: place on the page and height */ deep: { y: number; h: number }[] }
const plans = new WeakMap<HTMLElement, Way>();
/** where a height of the page lies on the short way, 0..1 */
const share = (c: HTMLElement, y: number) => { const p = plans.get(c); if (!p) return y / c.offsetHeight; let v = y; for (const d of p.deep) v -= Math.max(0, Math.min(d.h, y - d.y)); return v / p.H; };
const colour = (u: number) => `color-mix(in srgb, var(--from), var(--to) ${(Math.max(0, Math.min(1, (u - START) / (1 - START))) * 100).toFixed(1)}%)`;
export function layGround(c: HTMLElement) {
  const lay = () => {
    const top = c.getBoundingClientRect().top, deep = [...c.querySelectorAll<HTMLElement>('.c-loop-deep')].map((e) => ({ y: e.getBoundingClientRect().top - top, h: e.offsetHeight })), H = c.offsetHeight - deep.reduce((n, d) => n + d.h, 0); plans.set(c, { H, deep });
    if (!deep.length) { c.style.removeProperty('background'); return; }
    let past = 0, begun = false; const stops = ['var(--from) 0'], begin = () => { if (!begun) { begun = true; stops.push(`var(--from) ${(START * H + past).toFixed(0)}px`); } };
    for (const d of deep) { const s = d.y - past; if (s > START * H) { begin(); const k = colour(s / H); stops.push(`${k} ${d.y.toFixed(0)}px`, `${k} ${(d.y + d.h).toFixed(0)}px`); } past += d.h; }
    begin(); c.style.background = `linear-gradient(${stops.join(', ')}, var(--to) 100%)`;
  };
  const ro = new ResizeObserver(lay); ro.observe(c); return () => ro.disconnect();
}
export function followGround(steps = 40, ahead = 0) {
  let was = -1; const set = (v: string | null) => document.querySelectorAll<HTMLElement>(WHO).forEach((e) => { if (v) e.style.setProperty('--g', v); else e.style.removeProperty('--g'); });
  return {
    look() { const c = document.querySelector<HTMLElement>('.c-case'); if (!c) return; const u = Math.max(0, Math.min(steps, Math.round(((share(c, scrollY + ahead) - START) / (1 - START)) * steps))); if (u !== was) { was = u; set(`color-mix(in srgb, ${c.style.getPropertyValue('--from')}, ${c.style.getPropertyValue('--to')} ${((u * 100) / steps).toFixed(1)}%)`); } },
    end() { set(null); },
  };
}
