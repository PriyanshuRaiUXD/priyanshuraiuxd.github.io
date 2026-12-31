import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Lockup } from '../board/core/parts';
import type { Band, World } from '../board/core/types';
import { loadPlate, prepare, type Plate } from '../ui/ink';
import { calmMotion } from '../ui/kit';
import { nameOf, onto, pieces, rgb } from '../ui/lines';
import { cam } from './strip';

/* The whole strip, folded up: one hand's breadth of every project. The page
   that one was on stays where it is and gets folded together from above and
   from below, until only its own band is left. */
export interface Page { id: string; name: ReactNode; label: string; ground: string; ink: string; tone: 'light' | 'dark'; size: number; w?: World; /** a quiet line at its upper edge */ says?: string; band?: () => Promise<Band | undefined> }
const PLATES = new Map<string, Promise<{ P: Plate; part: Map<string, [number, number]> }>>();
const plate = (src: string) => { let p = PLATES.get(src); if (!p) PLATES.set(src, (p = loadPlate(src).then((f) => ({ P: prepare(f), part: new Map() })))); return p; };

function Cut({ band, ink, h, late, w }: { band: () => Promise<Band | undefined>; ink: string; h: number; late: number; /** a project without a plate for the band shows its small drawing */ w?: World }) {
  const cv = useRef<HTMLCanvasElement>(null), [none, setNone] = useState(false);
  useLayoutEffect(() => { let go = true; void band().then(async (b) => {
    if (!b) { if (go) setNone(true); return; } const s = await plate(b.plate); for (let i = 0; i < late; i++) await new Promise(requestAnimationFrame); const c = cv.current; if (!go || !c) return; const W = c.clientWidth, d = Math.min(2, devicePixelRatio || 1), u = W / 390; c.width = Math.round(W * d); c.height = Math.round(h * d);
    onto(c.getContext('2d')!, (L) => { const id = `fold-${nameOf(s.P)}`; if (!L.has(id) || !s.part.size) { const q = pieces(s.P.s); L.set(id, q.data, q.n); q.part.forEach((r, i) => s.part.set(s.P.g[i]!, r)); }
      const z = b.z * u, m = cam(b.c, [b.at[0] * u, (b.at[1] / 170) * h], z, b.r); for (const [n, [from, to]] of s.part) { const f = b.fade?.[n] ?? 1; if (!f || (b.only && !b.only.includes(n))) continue; L.draw(id, { m, color: rgb(ink), p: 2, alpha: f, thick: z ** -0.5, least: 0.42, from, to }); } }, 'copy');
  }).catch(() => {}); return () => { go = false; }; }, [band, ink, h]);
  return none && w ? <i className="p-fold-m"><w.Mini done /></i> : <canvas ref={cv} style={{ height: h }} />;
}

export function Fold({ pages, here, leave, foot, onPick, onGone }: { pages: Page[]; here: number; /** set = unfold again, at this page */ leave: number | null; /** height of what already lies at the lower edge */ foot: number; onPick: (i: number) => void; onGone: () => void }) {
  const root = useRef<HTMLDivElement>(null), refs = useRef<(HTMLButtonElement | null)[]>([]), dot = useRef<HTMLElement>(null), H = innerHeight, all = pages.reduce((s, p) => s + p.size, 0), /* every band has room for its words; what is left of the window goes to the larger ones */ least = pages.map((p) => (p.says ? 142 : 92)), free = Math.max(0, H - least.reduce((a, b) => a + b, 0)), hs = pages.map((p, i) => least[i]! + Math.floor((free * p.size) / all) + (i === pages.length - 1 ? pages.length : 0)), sum = hs.reduce((a, b) => a + b, 0) - pages.length, ys = hs.map((_, i) => hs.slice(0, i).reduce((a, b) => a + b, 0));
  const fly = (to: number, out: boolean) => {
    const e = 'cubic-bezier(0.32, 0.72, 0.2, 1)', y = root.current!.scrollTop, ms = calmMotion() ? 1 : 460, end = Promise.all(refs.current.slice(0, pages.length).map((b, i) => {
      if (!b) return null; const shut = 'none', open = i === to ? 'none' : i < to ? `translateY(${y - ys[to]!}px)` : `translateY(${y + H - foot + (i === to + 1 ? 0 : 44 + (i - to - 1) * 6) - ys[i]!}px)`, k = i === to ? [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }] : [{ transform: open }, { transform: shut }];
      return b.animate(k, { duration: ms, easing: i === to ? 'linear' : e, fill: 'both', direction: out ? 'reverse' : 'normal' }).finished.catch(() => {});
    })); void dot.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, fill: 'both', direction: out ? 'reverse' : 'normal' }); return end;
  };
  useLayoutEffect(() => { const b = refs.current[here]!; if (ys[here]! + hs[here]! > H) root.current!.scrollTop = ys[here]! - H / 3; void fly(here, false).then(() => b.focus({ preventScroll: true })); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (leave === null) return; void fly(leave, true).then(onGone); }, [leave]);                                                                                                        // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = root.current!, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onPick(here); } if (e.key !== 'Tab') return; const l = refs.current.slice(0, pages.length) as HTMLElement[], i = l.indexOf(document.activeElement as HTMLElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]!.focus(); } }; el.addEventListener('keydown', key); return () => el.removeEventListener('keydown', key); });
  return (
    <div ref={root} className="p-fold" role="dialog" aria-modal="true" aria-label="All projects" data-long={sum > H + 1 ? '' : undefined}>
      {pages.map((p, i) => (
        <button key={p.id} type="button" ref={(e) => { refs.current[i] = e; }} data-tone={p.tone} aria-label={p.label} aria-current={i === here ? 'location' : undefined} onClick={() => onPick(i)} style={{ top: ys[i], height: hs[i]! + 1, background: p.ground, color: p.ink, zIndex: i < here ? 1 : i + 1 }}>
          {p.band ? <Cut band={p.band} ink={p.ink} h={hs[i]!} late={Math.abs(i - here)} w={p.w} /> : p.w && <i className="p-fold-m"><p.w.Mini done /></i>}
          <i className="p-fold-v" style={{ background: `linear-gradient(transparent, ${p.ground} 66%)` }} />{i > 0 && <i className="p-fold-s" />}{p.says && <small aria-hidden="true" style={{ background: p.ground, boxShadow: `0 0 8px 7px ${p.ground}` }}>{p.says}</small>}
          {p.w ? <Lockup w={p.w} line={p.w.field} size="s" /> : <b>{p.name}</b>}
        </button>
      ))}
      <i ref={dot} className="p-fold-l" style={{ height: Math.max(H, sum), '--dot': `${ys[here]! + hs[here]! / 2}px` } as React.CSSProperties} aria-hidden="true" />
    </div>
  );
}
