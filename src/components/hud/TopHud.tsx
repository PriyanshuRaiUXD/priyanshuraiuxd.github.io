import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../state/app';
import { Link } from '../../lib/router';
import type { Lang } from '../../data/projects';
import type { Route } from '../../lib/router';
import { openContact } from '../../lib/sheet';

/* Header: a name, three places to go, two switches. */

const SPRING = { type: 'spring', stiffness: 700, damping: 32, mass: 0.6 } as const;

function XraySwitch() {
  const { xray, setXray, ui } = useApp();
  return (
    <button type="button" role="switch" aria-checked={xray} title={ui('xrayHint')}
      className="mech" data-on={xray} onClick={() => setXray(!xray)}>
      <span>X-Ray</span>
      <span className="mech-track" aria-hidden="true">
        <motion.span layout transition={SPRING} className="mech-knob" />
      </span>
    </button>
  );
}

function LangSwitch() {
  const { lang, setLang, ui } = useApp();
  const opts: Lang[] = ['en', 'de'];
  return (
    <div className="lang" role="radiogroup" aria-label={ui('langHint')}>
      {opts.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={lang === o} lang={o} onClick={() => setLang(o)}>
          {o.toUpperCase()}
          {lang === o && <motion.span layoutId="lang-mark" className="lang-mark" transition={SPRING} />}
        </button>
      ))}
    </div>
  );
}

/* ── Glass Surface ──────────────────────────────────────────────────────────
   The capsule is a lens: at its rim the page behind is bent, the middle is
   clear. An SVG displacement map, drawn to the capsule's own size, pushes
   the backdrop sideways near the left and right edge and up or down near
   the top and bottom; the three colour channels are pushed by slightly
   different amounts, which gives the rim its fringe. Only Chromium accepts
   an SVG filter as a backdrop-filter; other browsers get frosted glass. */
const LENS_OK = typeof navigator !== 'undefined' && /Chrome\//.test(navigator.userAgent) && !/Firefox\//.test(navigator.userAgent);

function Lens() {
  const box = useRef<HTMLSpanElement>(null);
  const map = useRef<SVGFEImageElement>(null);
  const mid = useRef<SVGFEImageElement>(null);
  useEffect(() => {
    if (!LENS_OK) return;
    const el = box.current!;
    const draw = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const r = h / 2, edge = 5;
      const uri = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`)}`;
      const svg = `<defs>`
        + `<linearGradient id="x" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient>`
        + `<linearGradient id="y" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="blue"/></linearGradient></defs>`
        + `<rect width="${w}" height="${h}" fill="black"/>`
        + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>`
        + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:difference"/>`
        + `<rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${r}" fill="hsl(0 0% 50% / 0.96)" style="filter:blur(5px)"/>`;
      /* the pictures are sized in pixels: a percentage would be read against the (empty) svg that holds the filter */
      for (const im of [map.current, mid.current]) { im?.setAttribute('width', String(w)); im?.setAttribute('height', String(h)); }
      map.current?.setAttribute('href', uri(svg));
      /* where the middle of the capsule is: there the bent picture is also softened, so the labels stay readable */
      mid.current?.setAttribute('href', uri(`<rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="${r - 10}" fill="white" style="filter:blur(5px)"/>`));
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      {LENS_OK && (
        <svg className="lens-defs" aria-hidden="true" width="0" height="0">
          <defs>
            <filter id="pr-lens" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feImage ref={map} x="0" y="0" preserveAspectRatio="none" result="map" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={-180} xChannelSelector="R" yChannelSelector="B" result="dr" />
              <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={-174} xChannelSelector="R" yChannelSelector="B" result="dg" />
              <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={-168} xChannelSelector="R" yChannelSelector="B" result="db" />
              <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
              <feBlend in="r" in2="g" mode="screen" result="rg" />
              <feBlend in="rg" in2="b" mode="screen" result="out" />
              <feImage ref={mid} x="0" y="0" preserveAspectRatio="none" result="mid" />
              <feGaussianBlur in="out" stdDeviation="0.6" result="sharp" />
              <feGaussianBlur in="out" stdDeviation="6" result="soft" />
              <feComposite in="soft" in2="mid" operator="in" result="softmid" />
              <feMerge><feMergeNode in="sharp" /><feMergeNode in="softmid" /></feMerge>
            </filter>
          </defs>
        </svg>
      )}
      <span ref={box} className="hud-lens" data-lens={LENS_OK ? 'svg' : 'frost'} aria-hidden="true" />
    </>
  );
}

/* ?hud=bar shows the plain header the pill replaced, for comparison */
if (typeof document !== 'undefined') {
  document.documentElement.dataset.hud = new URLSearchParams(location.search).get('hud') === 'bar' ? 'bar' : 'pill';
}

export function TopHud({ route }: { route: Route['name'] }) {
  const { ui } = useApp();
  /* a pill slides to whichever link the pointer is on */
  const [over, setOver] = useState(-1);
  const pill = (i: number) => (over === i ? <motion.span layoutId="nav-pill" className="nav-pill" transition={SPRING} /> : null);
  return (
    <header className="hud">
      <div className="hud-glass" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="wrap hud-wrap">
      <div className="hud-in">
        <Lens />
        <Link href="/" className="hud-id">Priyanshu Rai</Link>
        <nav className="hud-nav" aria-label="Primary" onPointerLeave={() => setOver(-1)}>
          <Link href="/#index" onPointerEnter={() => setOver(0)}>{pill(0)}{ui('indexTitle')}</Link>
          <Link href="/about" aria-current={route === 'about' ? 'page' : undefined} onPointerEnter={() => setOver(1)}>{pill(1)}{ui('profileTitle')}</Link>
          <a href="#contact" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); openContact(); }} onPointerEnter={() => setOver(2)}>{pill(2)}{ui('navContact')}</a>
        </nav>
        <div className="hud-right">
          <LangSwitch />
          <XraySwitch />
        </div>
      </div>
      </div>
    </header>
  );
}
