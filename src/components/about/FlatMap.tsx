import { useEffect, useRef, useState } from 'react';
import LAND from '../../data/land.json';
import { PLACES, ROUTES } from '../../data/story';
import { useApp } from '../../state/app';

/* The story on a flat map: the land dots drawn once, between India and
   Europe, with the two moves as lines. `here` marks the place of the current
   chapter. With `upto` (a chapter index) a move is drawn only once it has
   happened, so stepping through the years draws the route.
   A narrow box (phone) shows a narrower piece of the world, so the map keeps
   its proportions and Siegen and Munich stay apart. */

const LAT0 = 6, LAT1 = 62;
const WIDE = [-24, 108] as const, NARROW = [-14, 90] as const;

export function FlatMap({ here = 'siegen', upto }: { here?: string; upto?: number }) {
  const { t, xray } = useApp();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const narrow = box.w > 0 && box.w / box.h < 1.8;
  const [lon0, lon1] = narrow ? NARROW : WIDE;
  const X = (lon: number) => (lon - lon0) / (lon1 - lon0);
  const Y = (lat: number) => (LAT1 - lat) / (LAT1 - LAT0);

  useEffect(() => {
    const c = canvas.current!;
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      const slim = w / h < 1.8;
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
      const [a, b] = slim ? NARROW : WIDE;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      const g = c.getContext('2d');
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#121212';
      g.globalAlpha = 0.8;
      const r = Math.max(0.8, w / (slim ? 620 : 900));
      for (let i = 0; i < LAND.length; i += 2) {
        const lat = LAND[i]! / 100, lon = LAND[i + 1]! / 100;
        if (lat < LAT0 || lat > LAT1 || lon < a || lon > b) continue;
        g.beginPath();
        g.arc(((lon - a) / (b - a)) * w, ((LAT1 - lat) / (LAT1 - LAT0)) * h, r, 0, Math.PI * 2);
        g.fill();
      }
    };
    const id = requestAnimationFrame(draw);
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [xray]);

  const at = (id: string) => PLACES.find((p) => p.id === id)!;
  return (
    <figure className="ab-flat" aria-hidden="true">
      <canvas ref={canvas} />
      {/* in the box's own pixels, so the line can be drawn along its length */}
      <svg viewBox={`0 0 ${box.w || 100} ${box.h || 100}`}>
        {ROUTES.map((r) => {
          const a = at(r.a), b = at(r.b);
          const x1 = X(a.lon) * box.w, y1 = Y(a.lat) * box.h, x2 = X(b.lon) * box.w, y2 = Y(b.lat) * box.h;
          const bow = Math.hypot(x2 - x1, y2 - y1) * 0.16;
          return <path key={r.a + r.b} pathLength={1} data-on={upto === undefined || upto > r.from}
            d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - bow} ${x2} ${y2}`} />;
        })}
      </svg>
      {PLACES.map((p) => (
        /* Munich's name goes under its dot: beside it, it sat on the line from Pune */
        <p key={p.id} className="ab-pin" data-side={p.id === 'munich' ? 'below' : narrow ? 'left' : p.side} data-show="true" data-here={p.id === here}
          style={{ left: `${X(p.lon) * 100}%`, top: `${Y(p.lat) * 100}%` }}>
          <i /><span>{t(p.name)}</span>
        </p>
      ))}
    </figure>
  );
}
