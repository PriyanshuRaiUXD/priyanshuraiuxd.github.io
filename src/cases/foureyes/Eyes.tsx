import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from 'react';
import { calmMotion, useLoop } from '../../ui/kit';
import { Lines, paint } from '../../ui/lines';
import { drawFace, face, Gaze, Posed, sheet, type Sheet } from './pen';
import type { Face } from './pose';

/* One engraved pair of eyes that draws itself, blinks and looks at things.
   The two faces belong to nobody: they are built from measurements. */
let count = 0;
/** where the pointer is, for everything that looks at it */
export const mouse = { x: 0, y: 0, at: -1e9 };
if (typeof window !== 'undefined') for (const n of ['pointermove', 'pointerdown'] as const) window.addEventListener(n, (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); }, { passive: true });
/** degrees from the middle of a box to the pointer */
export const toward = (b: { left: number; top: number; width: number; height: number }, mx: number, my: number): [number, number] => [Math.max(-mx, Math.min(mx, ((mouse.x - b.left - b.width / 2) / (innerWidth * 0.42)) * mx)), Math.max(-my, Math.min(my, ((mouse.y - b.top - b.height * 0.52) / (innerHeight * 0.45)) * my))];

export interface EyesHandle { /** a target in degrees; null = back to what they did before */ look: (to: [number, number] | null, how?: 'jump' | 'follow') => void; blink: () => void }
export interface EyesProps {
  who: 'a' | 'b'; /** wider lines, for 500 to 800 px */ far?: boolean; /** another drawing around the same eyes */ plate?: string; alt: string; className?: string; style?: CSSProperties; portal?: string;
  /** starts to draw when this turns true */ on?: boolean; ms?: number; thick?: number;
  /** where they look when nothing happens */ rest?: [number, number];
  /** follow the pointer, at most so many degrees */ follow?: [number, number];
  /** very large: draws straight to the screen instead of being copied there. The jump gets a still copy */ large?: boolean;
}
export const Eyes = forwardRef<EyesHandle, EyesProps>(function Eyes({ who, far, plate, alt, className = '', style, portal, on = true, ms = 2600, thick, rest = [0, 2], follow, large }, ref) {
  const cv = useRef<HTMLCanvasElement>(null), still = useRef<HTMLCanvasElement>(null), gl = useRef<Lines | null>(null), name = `${who}${far || plate ? '-far' : ''}`, [kit, setKit] = useState<{ s: Sheet; f: Face } | null>(null), [near, setNear] = useState(false);
  const st = useRef({ p: 0, t: 0, was: '', gaze: new Gaze(...rest), posed: new Posed(), id: `fe-face${count++}`, own: null as null | [number, number], how: 'jump' as 'jump' | 'follow', blinked: false });
  useImperativeHandle(ref, () => ({ look: (to, how = 'jump') => { st.current.own = to; st.current.how = how; }, blink: () => st.current.gaze.blink() }), []);
  useEffect(() => { let go = true; void Promise.all([sheet(plate ?? `eyes-${name}`), face(name)]).then(([s, f]) => { if (go) setKit({ s, f }); }).catch(() => {}); return () => { go = false; }; }, [name, plate]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { rootMargin: '4% 0px' }); io.observe(cv.current!); return () => io.disconnect(); }, []);
  useEffect(() => { if (!large) return; gl.current = Lines.on(cv.current!); /* the renderer that all smaller drawings share starts now, not in the middle of a scroll */ const q = document.createElement('canvas'); q.width = q.height = 8; paint(q, (L) => { L.set('fe-warm', new Float32Array(9), 1, true); L.draw('fe-warm', { m: [1, 0, 0, 1, 0, 0], color: [0, 0, 0] }); }); return () => { gl.current?.end(); gl.current = null; }; }, [large]);
  useLoop(near && on && !!kit, (_, dt) => {
    const s = st.current, c = cv.current; if (!c || !kit) return; const calm = calmMotion(); s.t += dt * 1000; const u = calm ? 1 : Math.min(1, s.t / ms); s.p = u < 1 ? 1 - (1 - u) ** 1.6 : 1;
    const done = u >= 1; if (done && !s.blinked) { s.blinked = true; if (!calm) s.gaze.blink(); }
    let to = s.own ?? rest, how = s.how; if (!s.own && follow && done && !calm && performance.now() - mouse.at < 5000) { const b = c.getBoundingClientRect(), v = toward(b, ...follow); to = [v[0] + rest[0], v[1] + rest[1]]; how = 'follow'; } else if (!s.own) how = 'jump';
    s.gaze.step(dt, to[0], to[1], how, calm, done);
    const w = c.clientWidth, z = (c as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1, d = Math.min(2, (devicePixelRatio || 1) * z, large ? 2 : Math.max(1, 1100 / Math.max(1, w))), W = Math.round(w * d), H = Math.round((W * 508) / 1200); if (!w) return; let size = false; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; size = true; }
    const fresh = s.posed.set(kit.f, s.gaze.look, s.gaze.shut), key = s.p.toFixed(4); if (!fresh && !size && key === s.was) return; s.was = key;
    const all = (L: Lines, k: number) => drawFace(L, s.id, kit.s, s.posed, [k, 0, 0, k, 0, 0], { p: s.p, thick });
    if (large && gl.current) { const L = gl.current; L.size(w, H / d, d); L.clear(); all(L, w / 1200); if (done && still.current && still.current.width !== 1000) { const q = still.current; q.width = 1000; q.height = 423; paint(q, (P, cw) => all(P, cw / 1200)); } }
    else paint(c, (L) => all(L, W / Math.min(2, devicePixelRatio || 1) / 1200));
  });
  return <div className={`fe-eyes ${className}`} style={style} data-portal={portal}>{large && <canvas ref={still} className="fe-still" aria-hidden="true" />}<canvas ref={cv} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} /></div>;
});
