import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useApp } from '../../state/app';
import { CHAPTERS, PLACES } from '../../data/story';
import { PROFILE } from '../../data/profile';
import { detectTier } from '../../lib/capability';
import { ScrollTrigger, scrollToTarget } from '../../lib/scroll';
import { Contact } from '../sections/Profile';
import { Reveal, useSeen } from '../ui/Reveal';
import { Earth } from './Earth';
import { FlatMap } from './FlatMap';

/* About, as a short story in six chapters. The page is the Route: a flat
   dotted map in a plate, the years as steps under it, one chapter of text.
   Stepping through the years draws the two moves on the map.

   Three other tellings stay behind ?ab= until he has picked:
     a      Ledger  no map, six ruled rows
     c      Window  the Route with the 3D earth in the plate
     globe  the first version: one pinned screen, the earth rising under the text
   To change the default, change DEFAULT below. */

type Telling = 'a' | 'b' | 'c' | 'globe';
const DEFAULT: Telling = 'b';

const N = CHAPTERS.length;

function Story({ lite }: { lite: boolean }) {
  const { t, ui } = useApp();
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress * (N - 1);
        rail.current?.style.setProperty('--p', self.progress.toFixed(4));
        const a = Math.round(progress.current);
        setActive((prev) => (prev === a ? prev : a));
      },
    });
    return () => st.kill();
  }, []);

  /* the rail is a ruler: the marks nearest the pointer reach out to it */
  const reach = (e: React.PointerEvent<HTMLOListElement>) => {
    for (const li of Array.from(e.currentTarget.children) as HTMLElement[]) {
      const r = li.getBoundingClientRect();
      const d = Math.abs(e.clientY - (r.top + r.height / 2)) / r.height;
      li.style.setProperty('--near', Math.max(0, 1 - d / 2.2).toFixed(3));
    }
  };
  const rest = (e: React.PointerEvent<HTMLOListElement>) => {
    for (const li of Array.from(e.currentTarget.children) as HTMLElement[]) li.style.setProperty('--near', '0');
  };

  const go = (i: number) => {
    const el = track.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (i / (N - 1)) * (el.offsetHeight - window.innerHeight));
  };

  return (
    <div ref={track} className="ab-track" style={{ '--n': N } as CSSProperties}>
      <div className="ab-stage">
        <Earth progress={progress} lite={lite} />
        <div className="wrap ab-copy">
          <ol ref={rail} className="ab-rail" aria-label={ui('years')} onPointerMove={reach} onPointerLeave={rest}>
            {CHAPTERS.map((c, i) => (
              <li key={c.year}><button type="button" aria-current={i === active ? 'step' : undefined} onClick={() => go(i)}>{c.year}</button></li>
            ))}
            <li className="ab-rail-mark" aria-hidden="true" />
          </ol>
          <div className="ab-chapters">
            {CHAPTERS.map((c, i) => (
              <section key={c.year} className="ab-ch" data-on={i === active}>
                <h2 className="sr-only">{c.year}</h2>
                <p><Reveal text={t(c.text)} on={i === active} /></p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Plain() {
  const { t } = useApp();
  return (
    <div className="wrap ab-plain">
      <FlatMap />
      <ol className="ab-list">
        {CHAPTERS.map((c) => (
          <li key={c.year}>
            <h2>{c.year}</h2>
            <p>{t(c.text)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── a · Ledger   no map: six ruled rows, the year large
      b · Route    a flat dotted map in a plate, the years as steps under it
      c · Window   the same, with the 3D earth in the plate; no pinned scroll */
const placeOf = (id: string) => PLACES.find((p) => p.id === id)!;

function Ledger() {
  const { t, ui } = useApp();
  const [ref, on] = useSeen<HTMLOListElement>(true);
  return (
    <div className="wrap ab-led">
      <p className="meta">{ui('profileTitle')}</p>
      <h1 className="display">{PROFILE.name}</h1>
      <ol ref={ref} className="ab-rows ruled" data-on={on}>
        {CHAPTERS.map((c) => (
          <li key={c.year}>
            <b>{c.year}</b>
            <span className="meta">{t(placeOf(c.at).name)}</span>
            <p>{t(c.text)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Steps({ globe, lite }: { globe: boolean; lite: boolean }) {
  const { t, ui } = useApp();
  const first = Math.max(0, Math.min(N - 1, Number(new URLSearchParams(location.search).get('i') ?? 0)));
  const [i, setI] = useState(first);
  const progress = useRef(first);
  useEffect(() => { progress.current = i; }, [i]);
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
    <div className="wrap ab-st">
      <p className="meta">{ui('profileTitle')} · {PROFILE.name}</p>
      <figure className="ab-win" data-globe={globe}>
        {globe ? <Earth progress={progress} lite={lite} /> : <FlatMap here={c.at} upto={i} />}
      </figure>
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
  );
}

export function About() {
  const { ui } = useApp();
  const tier = useMemo(detectTier, []);
  const ab = useMemo<Telling>(() => {
    const v = new URLSearchParams(location.search).get('ab');
    return v === 'a' || v === 'b' || v === 'c' || v === 'globe' ? v : DEFAULT;
  }, []);
  return (
    <article className="ab">
      <h1 className="sr-only">{ui('profileTitle')}: {PROFILE.name}</h1>
      {ab === 'a' && <Ledger />}
      {ab === 'b' && <Steps globe={false} lite />}
      {ab === 'c' && <Steps globe lite={tier === 'lite'} />}
      {ab === 'globe' && (tier === 'static' ? <Plain /> : <Story lite={tier === 'lite'} />)}
      <Contact />
    </article>
  );
}
