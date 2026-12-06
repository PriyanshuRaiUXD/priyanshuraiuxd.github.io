import { useEffect, useRef } from 'react';
import { useApp } from '../../state/app';

/* The ground behind the opening sentence. Three drawings were built so one
   could be picked from rendered frames (?bg=lines|dots|contours):

     lines     short hairlines that all turn to the pointer   [Magnet Lines]
     dots      the dots of the About earth, with a slow swell [Dot Field]
     contours  the level lines of a slow surface              [Topography]

   One canvas, ink at low strength, the whole width of the page, fading out
   before the first work sample. With reduced motion it is drawn once. */

export type GroundKind = 'lines' | 'dots' | 'contours';

/* His pick, 2026-12-06: contours. ?bg=lines|dots|none still shows the others. */
export function groundFromUrl(): GroundKind | null {
  const q = new URLSearchParams(location.search).get('bg');
  if (q === 'none') return null;
  return q === 'lines' || q === 'dots' ? q : 'contours';
}

export function HeroGround({ kind }: { kind: GroundKind }) {
  const { xray } = useApp();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const readInk = () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#121212';
    let ink = readInk();
    let w = 0, h = 0, raf = 0, live = false, t0 = performance.now(), time = 0;
    const ptr = { x: -9999, y: -9999, sx: 0, sy: 0, on: 0, want: 0 };
    let angles = new Float32Array(0);

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      angles = new Float32Array(0);
    };

    /* ── lines ── */
    const lines = (dt: number) => {
      const GAP = 30, LEN = 6.5;
      const cols = Math.ceil(w / GAP), rows = Math.ceil(h / GAP);
      if (angles.length !== cols * rows) { angles = new Float32Array(cols * rows).fill(NaN); }
      const e = calm ? 1 : 1 - Math.exp(-dt * 7);
      ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.lineCap = 'round';
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * GAP + GAP / 2, y = j * GAP + GAP / 2;
          const rest = -0.62 + 0.5 * Math.sin(x * 0.0038 + time * 0.22) + 0.42 * Math.cos(y * 0.0058 - time * 0.17);
          const d = Math.hypot(ptr.sx - x, ptr.sy - y);
          let target = rest, near = 0;
          if (ptr.on > 0.01) {
            const to = Math.atan2(ptr.sy - y, ptr.sx - x);
            /* turn the short way round, and only as far as the pointer is felt */
            let diff = to - rest; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
            target = rest + diff * ptr.on;
            near = Math.max(0, 1 - d / 260) * ptr.on;
          }
          const k = j * cols + i;
          let a = angles[k]!;
          if (Number.isNaN(a)) a = target;
          else { let df = target - a; df = Math.atan2(Math.sin(df), Math.cos(df)); a += df * e; }
          angles[k] = a;
          const c = Math.cos(a) * LEN, s = Math.sin(a) * LEN;
          ctx.globalAlpha = 0.15 + 0.42 * near;
          ctx.beginPath(); ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s); ctx.stroke();
        }
      }
    };

    /* ── dots ── */
    const dots = () => {
      const GAP = 22, REACH = 160;
      ctx.fillStyle = ink;
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const swell = 0.5 + 0.5 * Math.sin(x * 0.011 + y * 0.007 - time * 0.55);
          let k = 0;
          if (ptr.on > 0.01) { const d = Math.hypot(x - ptr.sx, y - ptr.sy); if (d < REACH) k = (1 - d / REACH) * ptr.on; }
          ctx.globalAlpha = 0.1 + 0.1 * swell + 0.45 * k;
          ctx.beginPath(); ctx.arc(x, y, 0.85 + 0.45 * swell + 1.5 * k, 0, 6.2832); ctx.fill();
        }
      }
    };

    /* ── contours: marching squares over a slow surface ── */
    const CELL = 14, STEP = 0.2;
    let field = new Float32Array(0);
    const contours = () => {
      const cols = Math.ceil(w / CELL) + 1, rows = Math.ceil(h / CELL) + 1;
      if (field.length !== cols * rows) field = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * CELL, y = j * CELL;
          let v = Math.sin(x * 0.0041 + time * 0.1) * Math.cos(y * 0.0057 - time * 0.075) + 0.62 * Math.sin(x * 0.0021 - y * 0.0033 + time * 0.06) + 0.25 * Math.sin((x + y) * 0.0064 - time * 0.05);
          if (ptr.on > 0.01) { const d2 = (x - ptr.sx) ** 2 + (y - ptr.sy) ** 2; v += 0.85 * ptr.on * Math.exp(-d2 / (2 * 150 * 150)); }
          field[j * cols + i] = v;
        }
      }
      ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.lineJoin = 'round';
      /* two passes: ordinary level lines, then every fifth one a little stronger, as on a map */
      for (const strong of [false, true]) {
        ctx.globalAlpha = strong ? 0.24 : 0.12;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i]!, b = field[j * cols + i + 1]!, c = field[(j + 1) * cols + i + 1]!, d = field[(j + 1) * cols + i]!;
            const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
            for (let n = Math.ceil(lo / STEP); n * STEP <= hi; n++) {
              if ((((n % 5) + 5) % 5 === 0) !== strong) continue;
              const L = n * STEP, x = i * CELL, y = j * CELL;
              const pts: number[] = [];
              if ((a < L) !== (b < L)) pts.push(x + ((L - a) / (b - a)) * CELL, y);
              if ((b < L) !== (c < L)) pts.push(x + CELL, y + ((L - b) / (c - b)) * CELL);
              if ((d < L) !== (c < L)) pts.push(x + ((L - d) / (c - d)) * CELL, y + CELL);
              if ((a < L) !== (d < L)) pts.push(x, y + ((L - a) / (d - a)) * CELL);
              if (pts.length >= 4) { ctx.moveTo(pts[0]!, pts[1]!); ctx.lineTo(pts[2]!, pts[3]!); }
              if (pts.length === 8) { ctx.moveTo(pts[4]!, pts[5]!); ctx.lineTo(pts[6]!, pts[7]!); }
            }
          }
        }
        ctx.stroke();
      }
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      if (kind === 'lines') lines(dt); else if (kind === 'dots') dots(); else contours();
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; time += dt;
      const e = 1 - Math.exp(-dt * 9);
      ptr.sx += (ptr.x - ptr.sx) * e; ptr.sy += (ptr.y - ptr.sy) * e;
      ptr.on += (ptr.want - ptr.on) * (1 - Math.exp(-dt * 5));
      draw(dt);
      if (live) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && live && !calm) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect();
      const inside = e.clientY < r.bottom && e.clientY > r.top;
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      if (ptr.on < 0.01) { ptr.sx = ptr.x; ptr.sy = ptr.y; }
      ptr.want = inside ? 1 : 0;
    };
    const leave = () => { ptr.want = 0; };

    const io = new IntersectionObserver(([e]) => { live = e!.isIntersecting; if (live) { if (calm) { size(); draw(1); } else wake(); } });
    io.observe(cv);
    const ro = new ResizeObserver(() => { size(); if (calm) draw(1); });
    ro.observe(cv);
    if (!calm) {
      window.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
    }
    size(); draw(1);
    /* the X-Ray attribute is written after this effect: read the ink again one frame later */
    const once = requestAnimationFrame(() => { ink = readInk(); draw(1); });
    return () => {
      cancelAnimationFrame(once); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [kind, xray]);

  return <canvas ref={ref} className="hero-ground" data-kind={kind} aria-hidden="true" />;
}
