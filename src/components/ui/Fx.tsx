import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../state/app';
import { useSeen } from './Reveal';

/* Small effects, each rebuilt in our own code after watching the React Bits
   preview of the same name. Every one has a still state for reduced motion
   and does nothing on a touch screen where it would need a pointer. */

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── Text Type ──────────────────────────────────────────────────────────────
   A line is typed once, letter by letter, behind a caret. The whole line is
   in the layout from the start, so nothing below it moves. */
export function Typed({ text, delay = 0 }: { text: string; delay?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const chars = Array.from(text);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (still()) { setN(chars.length); return; }
    let id = 0, i = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => { i += 1; setN(i); if (i >= chars.length) window.clearInterval(id); }, 30);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(id); };
  }, [seen, text]);   // eslint-disable-line react-hooks/exhaustive-deps
  const done = n >= chars.length;
  return (
    <span ref={ref} className="ty" data-done={done} aria-label={text}>
      <span aria-hidden="true">{chars.slice(0, n).join('')}</span>
      <i className="ty-caret" aria-hidden="true" />
      <span className="ty-rest" aria-hidden="true">{chars.slice(n).join('')}</span>
    </span>
  );
}

/* ── Decrypted Text ─────────────────────────────────────────────────────────
   A short label runs through random letters and settles from the left. */
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
export function Decrypt({ text }: { text: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!seen || still()) { setShown(text); return; }
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      const fixed = Math.floor(tick / 2);
      setShown(Array.from(text, (c, i) => (i < fixed || !/[A-Za-z0-9]/.test(c) ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!)).join(''));
      if (fixed >= text.length) { window.clearInterval(id); setShown(text); }
    }, 38);
    return () => window.clearInterval(id);
  }, [seen, text]);
  return <span ref={ref} className="dc" aria-label={text}><span aria-hidden="true">{shown}</span></span>;
}

/* ── Scroll Reveal ──────────────────────────────────────────────────────────
   Scroll is the clock: the words of a line sharpen from the first to the
   last as the line rises through the lower part of the screen. */
export function ScrubWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = text.split(' ');
  useEffect(() => {
    const el = ref.current!;
    if (still()) { el.style.setProperty('--p', '1'); return; }
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const inView = (vh * 0.96 - el.getBoundingClientRect().top) / (vh * 0.36);
      /* a line near the end of the page must still finish: the last stretch of scroll completes it */
      const left = document.documentElement.scrollHeight - vh - window.scrollY;
      const p = Math.min(1, Math.max(0, inView, 1 - left / (vh * 0.3)));
      el.style.setProperty('--p', p.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <span ref={ref} className="sw">
      {words.map((w, i) => (
        <span key={i} style={{ '--a': ((i / words.length) * 0.72).toFixed(3) } as CSSProperties}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      ))}
    </span>
  );
}

/* ── Animated Content ───────────────────────────────────────────────────────
   A block rises a little and fades in the first time it is seen. */
export function Rise({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={`rise ${className}`} data-in={seen} style={{ '--rd': `${delay}ms` } as CSSProperties}>{children}</div>;
}

/* ── Magnet ─────────────────────────────────────────────────────────────────
   A button leans toward the pointer while it is near, and lets go softly. */
export function Magnet({ children, pull = 0.28, reach = 46 }: { children: ReactNode; pull?: number; reach?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!fine() || still()) return;
    const el = ref.current!;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientX > r.left - reach && e.clientX < r.right + reach && e.clientY > r.top - reach && e.clientY < r.bottom + reach;
      if (!inside) { if (el.dataset.held) { delete el.dataset.held; el.style.transform = ''; } return; }
      el.dataset.held = '1';
      el.style.transform = `translate(${((e.clientX - (r.left + r.width / 2)) * pull).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * pull).toFixed(1)}px)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [pull, reach]);
  return <span ref={ref} className="mg">{children}</span>;
}

/* ── Click Spark ────────────────────────────────────────────────────────────
   A press on a link or a button throws eight short strokes outwards. */
export function ClickSpark() {
  useEffect(() => {
    if (still()) return;
    const down = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('a, button')) return;
      const host = document.createElement('div');
      host.className = 'spark';
      host.style.left = `${e.clientX}px`; host.style.top = `${e.clientY}px`;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('i');
        const a = (i / 8) * 360;
        host.appendChild(s);
        s.animate(
          [{ transform: `rotate(${a}deg) translateX(5px) scaleX(1)`, opacity: 1 }, { transform: `rotate(${a}deg) translateX(22px) scaleX(0.2)`, opacity: 0 }],
          { duration: 460, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' },
        );
      }
      document.body.appendChild(host);
      window.setTimeout(() => host.remove(), 520);
    };
    window.addEventListener('pointerdown', down, { passive: true });
    return () => window.removeEventListener('pointerdown', down);
  }, []);
  return null;
}

/* ── Scroll Velocity ────────────────────────────────────────────────────────
   One line of words that drifts on its own and runs with the scroll: faster
   when the page moves fast, backwards when it moves back. */
export function Drift({ items }: { items: string[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [calm] = useState(still);
  useEffect(() => {
    if (calm) return;
    const el = row.current!;
    let x = 0, last = window.scrollY, dir = 1, vel = 0, raf = 0, t0 = performance.now(), live = true;
    const io = new IntersectionObserver(([e]) => { live = e!.isIntersecting; });
    io.observe(el);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      const y = window.scrollY, dy = y - last; last = y;
      if (!live) return;
      if (Math.abs(dy) > 0.5) dir = dy > 0 ? 1 : -1;
      vel += (Math.abs(dy) / Math.max(dt, 0.001) - vel) * (1 - Math.exp(-dt * 6));
      x -= dir * (34 + Math.min(900, vel) * 0.42) * dt;
      const w = el.scrollWidth / 4;            /* the line is written four times */
      if (w > 0) x = ((x % w) - w) % w;
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [calm]);
  return (
    <div className="drift" data-calm={calm}>
      <ul className="sr-only">{items.map((s) => <li key={s}>{s}</li>)}</ul>
      <div ref={row} className="drift-row" aria-hidden="true">
        {(calm ? [0] : [0, 1, 2, 3]).map((k) => items.map((s) => <span key={k + s}>{s}</span>))}
      </div>
    </div>
  );
}

/* ── Dot Grid (background) ──────────────────────────────────────────────────
   A quiet field of dots, the same dots the About earth is drawn with. Under
   a mouse pointer they swell and darken; a click sends one ring through. */
export function DotGround() {
  const { xray } = useApp();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const GAP = 22, REACH = 150;
    let w = 0, h = 0, raf = 0, live = false;
    const ptr = { x: -9999, y: -9999, sx: -9999, sy: -9999, on: 0 };
    const ring = { x: 0, y: 0, t: -1 };
    const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#121212';
    let colour = ink();
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = colour;
      const ringR = ring.t < 0 ? -1 : ring.t * 420;
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          let k = 0;
          if (ptr.on > 0.01) { const d = Math.hypot(x - ptr.sx, y - ptr.sy); if (d < REACH) k = (1 - d / REACH) * ptr.on; }
          if (ringR >= 0) { const d = Math.abs(Math.hypot(x - ring.x, y - ring.y) - ringR); if (d < 26) k = Math.max(k, (1 - d / 26) * (1 - ring.t)); }
          ctx.globalAlpha = 0.13 + 0.5 * k;
          ctx.beginPath(); ctx.arc(x, y, 1 + 1.5 * k, 0, 6.2832); ctx.fill();
        }
      }
    };
    let t0 = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      const e = 1 - Math.exp(-dt * 10);
      ptr.sx += (ptr.x - ptr.sx) * e; ptr.sy += (ptr.y - ptr.sy) * e;
      if (ring.t >= 0) { ring.t += dt / 1.1; if (ring.t >= 1) ring.t = -1; }
      draw();
      const moving = Math.abs(ptr.x - ptr.sx) + Math.abs(ptr.y - ptr.sy) > 0.3 || ring.t >= 0;
      if (live && moving) raf = requestAnimationFrame(tick); else raf = 0;
    };
    const wake = () => { if (!raf && live) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      if (ptr.on === 0) { ptr.sx = ptr.x; ptr.sy = ptr.y; }
      ptr.on = 1; wake();
    };
    const down = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      ring.x = e.clientX - r.left; ring.y = e.clientY - r.top; ring.t = 0; wake();
    };
    const io = new IntersectionObserver(([e]) => { live = e!.isIntersecting; if (live) { size(); draw(); } });
    io.observe(cv);
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const calm = still();
    if (!calm) {
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', down, { passive: true });
    }
    const id = requestAnimationFrame(() => { colour = ink(); size(); draw(); });
    return () => {
      cancelAnimationFrame(id); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down);
    };
  }, [xray]);
  return <canvas ref={ref} className="dotground" aria-hidden="true" />;
}

/* ── Story Player bar ───────────────────────────────────────────────────────
   A hairline at the top of a case page that fills as the page is read. It
   also feeds --e (0..1) to the stage figure, which grows to its full width
   as it comes up the screen (Scroll Expand). */
export function ReadBar({ stage }: { stage: React.RefObject<HTMLElement | null> }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const calm = still();
    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty('--p', (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4));
      const st = stage.current;
      if (st) {
        const vh = window.innerHeight;
        const e = calm ? 1 : Math.min(1, Math.max(0, (vh - st.getBoundingClientRect().top) / (vh * 0.55)));
        st.style.setProperty('--e', e.toFixed(3));
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [stage]);
  return createPortal(<div ref={bar} className="readbar" aria-hidden="true" />, document.body);
}

/* ── Hover Preview ──────────────────────────────────────────────────────────
   While the pointer is on a link, a small live sample of where it leads
   floats beside the pointer. */
export function Peek({ host, children }: { host: React.RefObject<HTMLElement | null>; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el || !fine() || still()) return;
    const place = (e: PointerEvent) => {
      const c = card.current; if (!c) return;
      /* above the link, never on its words; it follows the pointer sideways */
      const x = Math.min(window.innerWidth - 340, Math.max(16, e.clientX - 60)), y = Math.max(84, el.getBoundingClientRect().top - 216);
      c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const enter = (e: PointerEvent) => { setOpen(true); requestAnimationFrame(() => place(e)); };
    const leave = () => setOpen(false);
    el.addEventListener('pointerenter', enter); el.addEventListener('pointermove', place); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointerenter', enter); el.removeEventListener('pointermove', place); el.removeEventListener('pointerleave', leave); };
  }, [host]);
  return createPortal(
    <div ref={card} className="peek" data-open={open} aria-hidden="true">{open && <div className="peek-in">{children}</div>}</div>,
    document.body,
  );
}
