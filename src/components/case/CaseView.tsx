import { PROJECTS, STANDING_LABEL, type Project } from '../../data/projects';
import { useApp } from '../../state/app';
import { Link } from '../../lib/router';
import { THUMBS } from '../thumbs/Thumbs';
import { useRef, type CSSProperties } from 'react';
import { Count, RevealSeen, useSeen } from '../ui/Reveal';
import { Decrypt, Magnet, Peek, ReadBar, Rise, ScrubWords, Typed } from '../ui/Fx';

/* A case page: the claim, the user's question, the answer, then the live
   sample, then three short sections whose headings carry the argument.
   The full interactive sandboxes replace the sample in the next step. */
export function CaseView({ project }: { project: Project }) {
  const { t, ui, xray } = useApp();
  const Thumb = THUMBS[project.id];
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length]!;
  const [card, cardOn] = useSeen<HTMLDListElement>(true);
  const [stage, stageOn] = useSeen<HTMLElement>();
  const nextLink = useRef<HTMLDivElement>(null);
  const NextThumb = THUMBS[next.id];
  const [list1, list1On] = useSeen<HTMLOListElement>();
  const [list2, list2On] = useSeen<HTMLDListElement>();

  return (
    <article className="case">
      <ReadBar stage={stage} />
      <div className="wrap">
        <p className="case-back"><Link href="/#index">← {ui('back')}</Link></p>

        <header className="grid12 case-head">
          <p className="meta"><strong>{project.short}</strong>, {t(project.client)}, {project.year}</p>
          <h1 className="display"><RevealSeen text={t(project.title)} immediate by="letter" /></h1>
          <p className="case-q"><Typed text={t(project.question)} delay={1500} /></p>
        </header>

        <div className="grid12 case-top">
          <p className="case-answer">{t(project.answer)}</p>
          <dl ref={card} className="case-card ruled" data-on={cardOn}>
            <div><dt>{ui('role')}</dt><dd>{t(project.role)}</dd></div>
            <div><dt>{ui('period')}</dt><dd>{t(project.period)}</dd></div>
            <div><dt>{ui('method')}</dt><dd>{t(project.methods)}</dd></div>
            <div><dt>{ui('myPart')}</dt><dd>{t(project.share)}</dd></div>
          </dl>
        </div>

        <figure ref={stage} className="case-stage" data-seen={stageOn} data-shape={project.span === 8 ? 'wide' : 'square'} style={{ '--d': '500ms' } as CSSProperties}>
          <div className="thumb"><Thumb active xray={xray} /></div>
          <figcaption>
            <span><strong>{t(project.sandbox.heading)}</strong> {t(project.sandbox.brief)}</span>
            <span>{t(project.sandbox.note)}</span>
          </figcaption>
        </figure>

        <section className="grid12 case-sec">
          <p className="meta"><Decrypt text={`01 ${ui('s1')}`} /></p>
          <div>
            <h2 className="display"><RevealSeen text={t(project.problem.heading)} /></h2>
            <Rise delay={220}><p className="body">{t(project.problem.body)}</p></Rise>
            <ol ref={list1} className="case-list ruled" data-on={list1On}>
              {project.problem.frictions.map((f) => <li key={f.en}><span>{t(f)}</span></li>)}
            </ol>
          </div>
        </section>

        <section className="grid12 case-sec">
          <p className="meta"><Decrypt text={`02 ${ui('s2')}`} /></p>
          <div>
            <h2 className="display"><RevealSeen text={t(project.system.heading)} /></h2>
            <Rise delay={220}><p className="body">{t(project.system.body)}</p></Rise>
            <dl ref={list2} className="case-list ruled" data-on={list2On}>
              {project.system.constraints.map((c) => <div key={c.k.en + c.v.en}><dt>{t(c.k)}</dt><dd>{t(c.v)}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="grid12 case-sec">
          <p className="meta"><Decrypt text={`03 ${ui('s4')}`} /></p>
          <div>
            <h2 className="display"><RevealSeen text={t(project.impact.heading)} /></h2>
            <div className="metrics">
              {project.impact.metrics.map((m) => (
                <p className="metric" key={m.value + m.label.en} data-kind={m.kind}><b><Count value={m.value} /></b><span>{t(m.label)}</span></p>
              ))}
            </div>
            <p className="case-open">{t(STANDING_LABEL[project.standing])}. {t(project.impact.open)}</p>
            <p className="case-links">
              <Magnet><Link className="btn btn-star" href={`/case/${project.slug}/full`}>{ui('openFull')} →</Link></Magnet>
            </p>
          </div>
        </section>

        <div ref={nextLink}><Link className="case-next" href={`/case/${next.slug}`}>
          <span className="meta">{ui('next')}: {next.short}</span>
          <strong><ScrubWords text={t(next.title)} /></strong>
        </Link></div>
        <Peek host={nextLink}><div className="thumb"><NextThumb active xray={xray} /></div></Peek>
      </div>
    </article>
  );
}
