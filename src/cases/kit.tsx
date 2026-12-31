import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Lockup, useOpen } from '../board/core/parts';
import { worldOf, WORLDS } from '../board/core/worlds';
import { calm, calmMotion, useSticky } from '../ui/kit';
import { isPhone, opening } from '../phone/when';
import { Lines } from '../ui/lines';
import { takeSvg, type Ply } from '../ui/svg';
import { rehearse } from '../ui/warm';
import { Always } from './figma/Always';
import { layGround } from './ground';
import { useAsked } from './loop';
import './case.css';

/* The inside of a project: a page of its own that simply runs DOWN, in the
   colour of its world. The board flies in, then nothing flies any more. */

export function Case({ slug, children, to }: { slug: string; children: ReactNode; /** the light rises: colour of the ground at the end of the page */ to: string }) {
  const w = worldOf(slug)!, parts = Children.toArray(children), n = parts.length, [seen, setSeen] = useState(() => (opening.now ? 1 : n));
  /* the page has just been unfolded on a phone: one part after the other, in quiet moments */
  useEffect(() => { if (seen >= n) return; let on = true; const next = () => { void new Promise((r) => setTimeout(r, 60)).then(calm).then(() => { if (on) setSeen((k) => k + 1); }); }; if (opening.now) window.addEventListener('pr:flat', next, { once: true }); else next(); return () => { on = false; window.removeEventListener('pr:flat', next); }; }, [seen, n]);
  useEffect(() => { if (!opening.now) { rehearse(); return; } const f = () => rehearse(700); window.addEventListener('pr:flat', f, { once: true }); return () => window.removeEventListener('pr:flat', f); }, []);
  const page = useRef<HTMLElement>(null); useEffect(() => layGround(page.current!), []); useAsked(seen >= n);
  return <article ref={page} className={`c-case p-${slug}`} data-tone={w.tone} style={{ '--from': w.ground, '--to': to } as CSSProperties}>{parts.slice(0, seen)}{seen >= n && <Always slug={slug} />}</article>;
}

/** first screen: who (logo and name), the question, one sentence, and the drawing that rises out of the lower edge. Below it who did what. */
export function Cover({ slug, question, line, object, facts, className = '' }: { slug: string; question: ReactNode; line: ReactNode; object: ReactNode; facts?: [string, ReactNode][]; className?: string }) {
  const w = worldOf(slug)!;
  return (
    <header className={`c-cover ${className}`} id="top" data-part={w.name}>
      <div className="c-cover-w"><Lockup w={w} /><h1 tabIndex={-1} className="k-h">{question}</h1><p>{line}</p></div>
      <div className="c-cover-o">{object}</div>
      {facts && <dl className="c-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </header>
  );
}

export { Chapter, part } from './chapter';
/** right after the opening: the whole project in four lines. The last one is honest */
export function Short({ rows }: { rows: { problem: string; who: string; made: string; helps: string } }) {
  return (
    <section id="short" data-part="In short" data-between="" className="c-sec c-short">
      <h2 className="k-h c-h" data-size="m">In short</h2>
      <dl>{([['The problem', rows.problem], ['For whom', rows.who], ['What I made', rows.made], ['Does it help?', rows.helps]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );
}

/** one part of the story. `part` is its short name in the bar. */
export function Sec({ id, part, title, lead, children, className = '', size }: { id: string; part?: string; title?: ReactNode; lead?: ReactNode; children?: ReactNode; className?: string; size?: 'l' | 'm' }) {
  return (
    <section id={id} data-part={part} className={`c-sec ${className}`}>
      {title && <h2 className="k-h c-h" data-size={size}>{title}</h2>}
      {lead && <div className="c-lead">{lead}</div>}
      {children}
    </section>
  );
}

/* ── the end: designers zoom in, leads zoom out ───────────────────────────
   Four drawings, each one lies small inside the next one. Scrolling pulls the
   camera up, and the next, larger world draws itself around the last one. A
   drawing is an svg of 1200 x 660; its strokes go to the line engine, text
   stays. `hole` = where the one before lies in it: x, y, width (height follows). */
export interface Height { hole?: [number, number, number]; far: string; line: ReactNode; draw: ReactNode }
const BW = 1200, BH = 660;
export function Heights({ steps, title }: { steps: Height[]; title: ReactNode }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]), words = useRef<(HTMLLIElement | null)[]>([]), keys = useRef<(HTMLButtonElement | null)[]>([]), row = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), n = steps.length, gl = useRef<{ L: Lines; ply: Ply[][] } | null>(null), last = useRef({ t: 0, W: 0, H: 0, k: 1, room: 0 });
  const inside = steps.map((_, k) => { const h = steps[k + 1]?.hole; const s = h ? h[2] / BW : 1; return h ? { s, x: h[0] + h[2] / 2 - BW / 2, y: h[1] + (h[2] * BH) / BW / 2 - BH / 2 } : { s: 1, x: 0, y: 0 }; });
  /* on the phone a drawing is wider than the window: while nobody zooms, the camera walks along it, from the place of the last one to the other side */
  const side = steps.map((s) => (s.hole && s.hole[0] + s.hole[2] / 2 > BW / 2 ? 1 : -1));
  const show = (t: number) => {
    last.current.t = t; const still = calmMotion(), u = Math.max(0, Math.min(n - 1, ((t - 0.04) / 0.86) * (n - 1))), base = Math.min(n - 2, Math.floor(u)), f0 = Math.max(0, Math.min(1, (u - base - 0.24) / 0.6)), f = still ? Math.round(f0) : f0, e = f * f * (3 - 2 * f);
    const cam = inside[base]!, z = Math.exp(Math.log(1 / cam.s) * (1 - e)), k = Math.abs(cam.s - 1) < 1e-4 ? 0 : (1 / z - 1) / (cam.s - 1), g = gl.current, { W, H, k: K, room } = last.current;
    const walk = (i: number) => { const v = Math.max(0, Math.min(1, (u - i + (i ? 0.16 : 0)) / (i ? (i < n - 1 ? 0.4 : 0.16) : 0.24))); return -room * side[i]! * (1 - 2 * v * v * (3 - 2 * v)); }, pan = room ? walk(base) + (walk(base + 1) - walk(base)) * e : 0;
    let S = z, X = -cam.x * k * z + pan, Y = -cam.y * k * z; g?.L.clear();
    for (let i = n - 1; i >= 0; i--) {
      const el = refs.current[i]; if (!el) continue;
      if (i > base + 1) { el.style.visibility = 'hidden'; continue; }
      if (i <= base) { const c = inside[i]!; X += c.x * S; Y += c.y * S; S *= c.s; }
      el.style.visibility = S < 0.01 ? 'hidden' : 'visible'; el.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) scale(${S.toFixed(4)})`; el.style.opacity = i === base + 1 ? String(Math.min(1, e * 2.4)) : '1';
      if (g && S >= 0.004) for (const p of g.ply[i]!) g.L.draw(`h${i}`, { m: [K * S, 0, 0, K * S, W / 2 + K * (X - S * (BW / 2)), H / 2 + K * (Y - S * (BH / 2))], color: p.color, alpha: p.alpha * (i === base + 1 ? Math.min(1, e * 6) : 1), p: i === base + 1 ? Math.min(1, 0.12 + e * 1.25) : 1, from: p.from, to: p.to, over: p.gold, thick: S > 1 ? S ** -0.6 : 1, least: p.gold ? 1.4 : 0.34 });
    }
    row.current?.style.setProperty('--now', (base + e).toFixed(3)); const now = Math.round(base + e); words.current.forEach((w, i) => { if (w) { if (i === now) w.dataset.on = ''; else delete w.dataset.on; } }); keys.current.forEach((b, i) => { if (b) { if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); } });
  };
  const sec = useSticky<HTMLElement>(show);
  useEffect(() => {
    const el = box.current!, fit = () => { const W = el.clientWidth, H = el.clientHeight, slim = isPhone(), k = !slim ? Math.min(W / BW, H / BH) : calmMotion() ? Math.min((1.17 * W) / BW, H / BH) : Math.min(H / 700, (2.3 * W) / BW); last.current = { ...last.current, W, H, k, room: slim ? Math.max(0, (BW * 0.96 - W / k) / 2) : 0 }; el.style.setProperty('--k', String(k)); gl.current?.L.size(W, H, Math.min(2, devicePixelRatio || 1)); show(last.current.t); }; fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    /* the strokes move to the graphics chip shortly before anybody can see them */
    const io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; io.disconnect(); const L = Lines.on(cv.current!); if (!L) return; void (async () => { const ply: Ply[][] = steps.map(() => []), hide: (() => void)[] = []; for (let i = 0; i < n; i++) { await calm(); const s = refs.current[i]?.querySelector('svg'); /* its lines may still be on the way from the worker */ for (let k = 0; s && k < 80 && !s.querySelector('path'); k++) await new Promise((r) => setTimeout(r, 50)); if (s) ply[i] = await takeSvg(L, `h${i}`, s, hide); } if (!el.isConnected) return; gl.current = { L, ply }; fit(); hide.forEach((f) => f()); })(); }, { rootMargin: '200% 0px' }); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); gl.current?.L.end(); };
  }, []);                                                           // eslint-disable-line react-hooks/exhaustive-deps
  const go = (i: number) => { const s = sec.current!, h = s.offsetHeight - innerHeight; window.scrollTo({ top: s.getBoundingClientRect().top + scrollY + h * (0.05 + 0.88 * (i / (n - 1))), behavior: calmMotion() ? 'instant' : 'smooth' }); };
  return (
    <section ref={sec} id="so-what" data-part="Zooming out" className="c-heights" style={{ '--n': n } as CSSProperties}>
      <div className="c-heights-s">
        <h2 className="k-h c-h" data-size="m">{title}</h2>
        <div ref={box} className="c-heights-v" aria-hidden="true"><canvas ref={cv} />{[...steps].reverse().map((s, r) => { const i = n - 1 - r; return <div key={i} ref={(el) => { refs.current[i] = el; }} className="c-height">{s.draw}</div>; })}</div>
        <div className="c-heights-b">
          <div ref={row} className="c-heights-n" role="group" aria-label="From how far away">{steps.map((s, i) => <button key={i} ref={(el) => { keys.current[i] = el; }} type="button" aria-current={i === 0 ? 'step' : undefined} onClick={() => go(i)}>{s.far}</button>)}<i aria-hidden="true" /></div>
          <ol>{steps.map((s, i) => <li key={i} ref={(el) => { words.current[i] = el; }} data-on={i === 0 ? '' : undefined}><span className="k-hide">{s.far}: </span>{s.line}</li>)}</ol>
        </div>
      </div>
    </section>
  );
}

/** how it was made, said openly */
export const Made = ({ children }: { children: ReactNode }) => <aside className="c-made"><h2>How this page was made</h2><div>{children}</div></aside>;

/** the way out: the next project as a large door, and the board */
export function Next({ after }: { after: string }) {
  const open = useOpen(), list = WORLDS.filter((w) => w.ready), i = list.findIndex((w) => w.slug === after), w = list[(i + 1) % list.length] ?? WORLDS[0]!;
  /* its drawing is made when the visitor comes near, not while the page opens */
  const ref = useRef<HTMLElement>(null), [near, setNear] = useState(false); useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '60% 0px' }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return (
    <nav ref={ref} className="c-next" aria-label="Next project">
      {w.slug !== after && <button type="button" className="c-door" data-tone={w.tone} style={{ background: w.ground }} onClick={(v) => open(w.slug, v.currentTarget.querySelector('canvas'))}>
        <small>Next project</small><Lockup w={w} /><span className="k-h">{w.question}</span><i style={{ color: w.ink }}>{near && <w.Mini />}</i>
      </button>}
    </nav>
  );
}
