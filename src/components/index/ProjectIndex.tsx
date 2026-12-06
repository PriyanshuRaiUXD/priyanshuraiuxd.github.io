import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { spec, useApp } from '../../state/app';
import { Link } from '../../lib/router';
import { PROJECTS, STANDING_LABEL, type Project } from '../../data/projects';
import { THUMBS } from '../thumbs/Thumbs';

/* The work. Each project is its name set large, a live sample on a plate,
   one claim and one line of evidence. Hover or focus runs the sample.
   A plate comes in once, when it is first seen: the name settles, the
   sample opens from its upper edge downwards, the claim follows. */

const coarse = () => typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;

function Plate({ project, index }: { project: Project; index: number }) {
  const { t, ui, xray } = useApp();
  const [hot, setHot] = useState(false);
  const [centred, setCentred] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const Thumb = THUMBS[project.id];

  /* no hover on touch: the sample nearest the middle of the screen runs */
  useEffect(() => {
    if (!coarse()) return;
    const io = new IntersectionObserver(([e]) => setCentred(e!.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '0px 0px -6% 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  /* the sample leans a little toward the pointer and catches a light there */
  const lean = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current!, th = el.querySelector<HTMLElement>('.thumb');
    if (!th) return;
    const r = th.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--ry', `${((x - 0.5) * 3.2).toFixed(2)}deg`); el.style.setProperty('--rx', `${((0.5 - y) * 3.2).toFixed(2)}deg`);
  };
  const level = () => { const el = ref.current!; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };

  const active = hot || centred;
  return (
    <article ref={ref} className="plate" data-size={project.span === 8 ? 'l' : 'm'} data-active={active} data-seen={seen} data-standing={project.standing}
      style={{ '--d': index === 0 ? '900ms' : '0ms' } as CSSProperties}
      onPointerEnter={() => setHot(true)} onPointerLeave={() => { setHot(false); level(); }} onPointerMove={lean}
      onFocus={() => setHot(true)} onBlur={() => setHot(false)}
      {...spec(`col span ${project.span === 8 ? 12 : 6}/12, radius --radius-md`, t(project.rationale))}>
      <Link href={`/case/${project.slug}`} className="plate-link" aria-label={`${project.short}: ${t(project.title)}`}>
        <header className="plate-head">
          <h3 className="display"><i>{String(index + 1).padStart(2, '0')}</i><span>{project.short}</span></h3>
          <p className="plate-ctx">{t(project.client)}, {project.year}</p>
        </header>
        <div className="thumb" aria-hidden="true">
          <Thumb active={active} xray={xray} />
          <div className="arch">
            <p className="arch-h">{ui('architecture')}</p>
            <ol>
              {project.layers.map((l, i) => (
                <li key={l.tag + i}><span className="arch-tag">{l.tag}</span><span className="arch-label">{t(l.label)}</span></li>
              ))}
            </ol>
          </div>
        </div>
        <div className="plate-meta">
          <p className="plate-claim">{t(project.title)}</p>
          <p className="plate-ev"><span className="badge">{t(STANDING_LABEL[project.standing])}</span><span>{t(project.evidence)}</span></p>
        </div>
      </Link>
    </article>
  );
}

export function ProjectIndex() {
  const { ui } = useApp();
  return (
    <section id="index" className="section" style={{ paddingTop: 'var(--space-4)' }}>
      <div className="wrap">
        <h2 className="sr-only">{ui('indexTitle')}</h2>
        <div className="plates">
          {PROJECTS.map((p, i) => <Plate key={p.id} project={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}
