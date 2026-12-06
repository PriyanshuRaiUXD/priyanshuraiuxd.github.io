import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from './state/app';
import { Link, useRoute } from './lib/router';
import { ScrollTrigger, scrollToTarget, startScroll } from './lib/scroll';
import { bySlug } from './data/projects';
import { TopHud } from './components/hud/TopHud';
import { Hero } from './components/hero/Hero';
import { ProjectIndex } from './components/index/ProjectIndex';
import { Contact } from './components/sections/Profile';
import { About } from './components/about/About';
import { CaseView } from './components/case/CaseView';
import { FullView } from './components/case/Full';
import { FULL } from './data/full';
import { Cv } from './components/cv/Cv';
import { ContactSheet } from './components/sections/ContactSheet';
import { ClickSpark, Drift } from './components/ui/Fx';
import { CAPABILITIES } from './data/profile';

function XrayLayer() {
  const { lang } = useApp();
  return (
    <>
      <div id="xr-sweep" aria-hidden="true" />
      <div className="xr-grid" aria-hidden="true">
        <div className="wrap"><div className="grid12">{Array.from({ length: 12 }, (_, i) => <i key={i}>{String(i + 1).padStart(2, '0')}</i>)}</div></div>
      </div>
      <p className="xr-legend" aria-hidden="true">
        <span>X-RAY</span><span>12 COL · GUTTER --gutter · MARGIN --margin</span><span>{lang === 'de' ? 'RASTER 8 PT' : 'GRID 8 PT'}</span>
      </p>
    </>
  );
}

function Home() {
  const { t } = useApp();
  useEffect(() => {
    if (location.hash) requestAnimationFrame(() => scrollToTarget(location.hash, true));
  }, []);
  return (
    <>
      <Hero />
      <ProjectIndex />
      <Drift items={CAPABILITIES.map(t)} />
      <Contact />
    </>
  );
}

function Lost() {
  const { ui } = useApp();
  return (
    <section className="section" style={{ paddingTop: 'var(--space-20)', minHeight: '80svh' }}>
      <div className="wrap">
        <p className="meta">404</p>
        <h1 className="display" style={{ fontSize: 'var(--text-3xl)', marginTop: 'var(--space-3)' }}>{ui('notFound')}</h1>
        <p style={{ marginTop: 'var(--space-4)' }}><Link className="btn" href="/#index">← {ui('back')}</Link></p>
      </div>
    </section>
  );
}

export function App() {
  const { ui } = useApp();
  const route = useRoute();
  const key = route.name === 'case' || route.name === 'full' ? `${route.name}:${route.slug}` : route.name;
  const project = route.name === 'case' || route.name === 'full' ? bySlug(route.slug) : undefined;

  useEffect(() => startScroll(), []);

  /* a new page opens at its top, and every scroll-driven measurement is retaken */
  useEffect(() => {
    if (!location.hash) scrollToTarget(0, true);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(id);
  }, [key]);

  return (
    <>
      <a className="skip" href="#main">{ui('skip')}</a>
      <TopHud route={route.name} />
      <XrayLayer />
      <ClickSpark />
      <ContactSheet />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={key}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}>
          {route.name === 'home' && <Home />}
          {route.name === 'about' && <About />}
          {route.name === 'cv' && <Cv />}
          {route.name === 'case' && (project ? <CaseView project={project} /> : <Lost />)}
          {route.name === 'full' && (project && FULL[project.id] ? <FullView project={project} /> : <Lost />)}
          {route.name === 'lost' && <Lost />}
        </motion.main>
      </AnimatePresence>
    </>
  );
}
