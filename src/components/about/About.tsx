import { useState } from 'react';
import { useApp } from '../../state/app';
import { CHAPTERS } from '../../data/story';
import { PROFILE } from '../../data/profile';
import { Contact } from '../sections/Profile';
import { Reveal } from '../ui/Reveal';
import { FlatMap } from './FlatMap';

/* About, as a short story in six chapters: a flat dotted map in a plate, the
   years as steps under it, one chapter of text. Stepping through the years
   draws the two moves on the map. (A ledger, a 3D-earth window and a pinned
   globe were built as options on 2026-12-06 and removed after the pick; they
   are in the git history at 3c5fb12.) */

const N = CHAPTERS.length;

export function About() {
  const { t, ui } = useApp();
  const first = Math.max(0, Math.min(N - 1, Number(new URLSearchParams(location.search).get('i') ?? 0)));
  const [i, setI] = useState(first);
  const c = CHAPTERS[i]!;
  /* the arrow keys step through the years while the year row has the focus */
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const k = Math.max(0, Math.min(N - 1, i + d));
    setI(k);
    (e.currentTarget.querySelectorAll('button')[k] as HTMLElement | undefined)?.focus();
  };
  return (
    <article className="ab">
      <h1 className="sr-only">{ui('profileTitle')}: {PROFILE.name}</h1>
      <div className="wrap ab-st">
        <p className="meta">{ui('profileTitle')} · {PROFILE.name}</p>
        <div className="ab-win"><FlatMap here={c.at} upto={i} /></div>
        <ol className="ab-years" aria-label={ui('years')} onKeyDown={keys}>
          {CHAPTERS.map((ch, k) => (
            <li key={ch.year}><button type="button" aria-current={k === i ? 'step' : undefined} data-done={k < i} onClick={() => setI(k)}>{ch.year}</button></li>
          ))}
        </ol>
        <div className="grid12 ab-now">
          <p className="ab-say" key={i} aria-live="polite"><Reveal text={t(c.text)} on /></p>
          <p className="ab-go">
            <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)} aria-label={t({ en: 'Previous year', de: 'Vorheriges Jahr' })}>←</button>
            <button type="button" className="btn primary" disabled={i === N - 1} onClick={() => setI(i + 1)}>{ui('next')} →</button>
          </p>
        </div>
      </div>
      <Contact />
    </article>
  );
}
