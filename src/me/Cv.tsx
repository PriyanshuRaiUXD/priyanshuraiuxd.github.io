import { useEffect, useState } from 'react';
import { EVERY } from '../board/core/worlds';
import { CV_EDUCATION, CV_JOBS, CV_PDF, CV_PROFILE, CV_SKILLS, type CvJob } from '../data/cv';
import { LANGUAGES, PROFILE } from '../data/profile';
import type { L } from '../data/lang';
import { Link } from '../lib/router';
import { Seg } from '../ui/kit';
import { Shell } from './shell';
import { CV_PROJECTS, DEGREE, LOOKING } from './words';
import './cv.css';

/* The CV as a page, and the same page as the PDF: the download is this page
   printed to A4 (tools/cv-pdf.mjs), so the two cannot drift apart. Facts come
   only from data/cv.ts and data/profile.ts. A project appears when worlds.ts has
   it and its switch in words.ts is on.

   In the text a job begins with its name, then its dates: a machine that reads
   the PDF column by column would else lose which dates belong to which job. On
   the screen the dates stand in a column of their own, by the style sheet. */
type Lang = 'en' | 'de';
const W = { looking: { en: 'Looking for', de: 'Ich suche' }, work: { en: 'Experience', de: 'Erfahrung' }, edu: { en: 'Education', de: 'Ausbildung' }, projects: { en: 'Projects', de: 'Projekte' }, skills: { en: 'Skills', de: 'Kompetenzen' }, langs: { en: 'Languages', de: 'Sprachen' }, pdf: { en: 'Download as PDF', de: 'Als PDF laden' }, print: { en: 'Print', de: 'Drucken' }, place: { en: 'Siegen, Germany', de: 'Siegen, Deutschland' }, today: { en: 'today', de: 'heute' }, title: { en: 'CV of Priyanshu Rai, UX designer', de: 'Lebenslauf von Priyanshu Rai, UX Designer' }, choose: { en: 'Language of the CV', de: 'Sprache des Lebenslaufs' } } satisfies Record<string, L>;
interface Mini { w: number; h: number; thin: string; line: string; crown: [number, number] }
const first = (): Lang => (new URLSearchParams(location.search).get('lang') === 'de' ? 'de' : 'en');

export default function Cv({ from }: { from: string | null }) {
  const [lang, setLang] = useState<Lang>(first), [mini, setMini] = useState<Mini | null>(null), t = (l: L) => l[lang];
  useEffect(() => { void fetch('/board/plates/me-mini.json').then((r) => r.json() as Promise<Mini>).then(setMini).catch(() => {}); }, []);
  const choose = (l: Lang) => { setLang(l); const u = new URL(location.href); if (l === 'de') u.searchParams.set('lang', 'de'); else u.searchParams.delete('lang'); history.replaceState(history.state, '', u); };
  const span = (p: string) => (/–\s*$/.test(p) ? `${p} ${W.today[lang]}` : p);
  const job = (j: CvJob) => <li key={j.period + j.role.en}><h3>{t(DEGREE[j.role.en] ?? j.role)}</h3><p className="cv-d">{span(j.period)}</p><p className="cv-o">{t(j.org)}</p>{j.points.length > 0 && <ul>{j.points.map((p) => <li key={p.en}>{t(p)}</li>)}</ul>}</li>;
  const work = EVERY.filter((w) => w.ready && CV_PROJECTS[w.slug]?.cv).map((w) => [w, CV_PROJECTS[w.slug]!] as const), speak = [...LANGUAGES].sort((a, b) => Number(/German/.test(a.en)) - Number(/German/.test(b.en)));
  return (
    <Shell page="cv" title={W.title[lang]} from={from} lang={lang}>
      <article id="start" className="cv">
        <header className="cv-h">
          <div><h1 tabIndex={-1} className="k-h">{PROFILE.name}</h1><p className="cv-role">UX Designer</p></div>
          <svg className="cv-mini" viewBox={mini ? `0 0 ${Math.min(336, mini.w)} ${mini.h}` : '0 0 336 74'} aria-hidden="true">{mini && <><path d={mini.thin} strokeWidth={0.3} /><path d={mini.line} strokeWidth={0.55} /></>}</svg>
        </header>
        <address className="cv-c"><span>{W.place[lang]}</span><a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a><a href={PROFILE.linkedin} target="_blank" rel="noreferrer">{PROFILE.linkedin.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}</a><a href="https://www.priyanshuux.com/">priyanshuux.com</a></address>
        <div className="cv-act"><a className="k-btn" href={CV_PDF[lang]} download>{W.pdf[lang]}</a><button type="button" className="k-btn" data-quiet="" onClick={() => window.print()}>{W.print[lang]}</button><Seg value={lang} label={W.choose[lang]} options={[['en', 'English'], ['de', 'Deutsch']] as const} onChange={choose} /></div>
        <p className="cv-p">{t(CV_PROFILE)}</p>
        <section className="cv-s"><h2>{W.looking[lang]}</h2><p>{t(LOOKING)}</p></section>
        <section className="cv-s cv-l"><h2>{W.langs[lang]}</h2><p>{speak.map(t).join(' · ')}</p></section>
        <section className="cv-s"><h2>{W.work[lang]}</h2><ol>{CV_JOBS.map(job)}</ol></section>
        <section className="cv-s"><h2>{W.edu[lang]}</h2><ol>{CV_EDUCATION.map(job)}</ol></section>
        <section className="cv-s cv-w"><h2>{W.projects[lang]}</h2><ol>{work.map(([w, c]) => <li key={w.id}><i aria-hidden="true"><w.Logo /></i><div><h3>{w.hidden ? t(c.name!) : <Link href={`/case/${w.slug}`}>{c.name ? t(c.name) : w.name}</Link>}</h3><p className="cv-o">{t(c.kind)}</p><p>{t(c.text)}</p></div></li>)}</ol></section>
        <section className="cv-s"><h2>{W.skills[lang]}</h2><dl>{CV_SKILLS.map((s) => <div key={s.k.en}><dt>{t(s.k)}</dt><dd>{t(s.v)}</dd></div>)}</dl></section>
      </article>
    </Shell>
  );
}
