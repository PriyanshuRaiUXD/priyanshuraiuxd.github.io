import { useApp } from '../../state/app';
import { PROFILE, LANGUAGES } from '../../data/profile';
import { PROJECTS, STANDING_LABEL } from '../../data/projects';
import { CV_EDUCATION, CV_JOBS, CV_LOOKING, CV_PDF, CV_PROFILE, CV_SKILLS, type CvJob } from '../../data/cv';
import { Link } from '../../lib/router';
import { openContact } from '../../lib/sheet';
import { RevealSeen, useSeen } from '../ui/Reveal';
import { Magnet, Rise } from '../ui/Fx';

/* The CV as a page of the site, and the same page as the PDF: the download
   is this page printed to A4 (tools/cv-pdf.mjs), so the two cannot drift. */

function Jobs({ items }: { items: CvJob[] }) {
  const { t } = useApp();
  const [ref, on] = useSeen<HTMLOListElement>();
  return (
    <ol ref={ref} className="cv-jobs ruled" data-on={on}>
      {items.map((j) => (
        <li key={j.period + j.role.en}>
          <p className="cv-when">{j.period}</p>
          <div>
            <h3>{t(j.role)}</h3>
            <p className="cv-org">{t(j.org)}</p>
            {j.points.length > 0 && <ul>{j.points.map((p) => <li key={p.en}>{t(p)}</li>)}</ul>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Cv() {
  const { t, ui, lang } = useApp();
  const [work, workOn] = useSeen<HTMLOListElement>();
  const [skills, skillsOn] = useSeen<HTMLDListElement>();
  return (
    <article className="cv">
      <div className="wrap">
        <header className="cv-head">
          <p className="meta cv-kicker">{ui('cv')}</p>
          <h1 className="display"><RevealSeen text={PROFILE.name} immediate by="letter" /></h1>
          <p className="cv-role">UX Designer &amp; Design Technologist</p>
          <p className="cv-reach">
            <span>Siegen, {lang === 'de' ? 'Deutschland' : 'Germany'}</span>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">{PROFILE.linkedin.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>
            <a href="https://www.priyanshuux.com">priyanshuux.com</a>
          </p>
          <p className="cv-actions">
            <Magnet><a className="btn primary" href={CV_PDF[lang]} download>{ui('cvPdf')} ↓</a></Magnet>
            <Magnet><button type="button" className="btn" onClick={openContact}>{ui('navContact')}</button></Magnet>
          </p>
        </header>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvProfile')}</h2>
          <Rise><p className="cv-lede">{t(CV_PROFILE)}</p></Rise>
        </section>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvExperience')}</h2>
          <Jobs items={CV_JOBS} />
        </section>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvEducation')}</h2>
          <Jobs items={CV_EDUCATION} />
        </section>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvWork')}</h2>
          <ol ref={work} className="cv-work ruled" data-on={workOn}>
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <Link href={`/case/${p.slug}`}>
                  <span className="cv-when">{p.year}</span>
                  <strong>{p.short}</strong>
                  <span className="cv-org">{t(STANDING_LABEL[p.standing])}, {t(p.client)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvSkills')}</h2>
          <dl ref={skills} className="cv-skills ruled" data-on={skillsOn}>
            {CV_SKILLS.map((s) => <div key={s.k.en}><dt>{t(s.k)}</dt><dd>{t(s.v)}</dd></div>)}
            <div><dt>{ui('languages')}</dt><dd>{LANGUAGES.map(t).join(' · ')}</dd></div>
          </dl>
        </section>

        <section className="cv-sec">
          <h2 className="meta">{ui('cvLooking')}</h2>
          <Rise><p className="cv-lede">{t(CV_LOOKING)}</p></Rise>
        </section>
      </div>
    </article>
  );
}
