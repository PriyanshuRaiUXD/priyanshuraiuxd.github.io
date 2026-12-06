import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Project } from '../../data/projects';
import { FULL, type Group, type Item } from '../../data/full';
import { useApp } from '../../state/app';
import { Link } from '../../lib/router';
import { lockScroll } from '../../lib/scroll';
import { RevealSeen } from '../ui/Reveal';
import { Rise } from '../ui/Fx';
import { Art, artKind } from './Art';
import { Figure, isWide } from './Figure';

/* The full reconstruction of one project: every prototype and artefact.
   The page is layout a, the Sheet: everything on one sheet, a plate opens
   large. Two other layouts stay behind ?lay=b|c until he has picked:
     b · Stepper  one thing at a time, large, with a step rail
     c · Read     a long page in reading order, with a line index
   To change the default, change the last line of layFromUrl(). */

type Lay = 'a' | 'b' | 'c';
const layFromUrl = (): Lay => {
  const v = new URLSearchParams(location.search).get('lay');
  return v === 'a' || v === 'b' || v === 'c' ? v : 'a';
};

const SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } as const;
const external = (href: string) => /^https?:/.test(href);
const opens = (it: Item, t: (l: { en: string; de: string }) => string) => (it.fig?.k === 'embed'
  ? t({ en: 'Open in its own tab', de: 'In eigenem Tab öffnen' })
  : t({ en: 'Open this version', de: 'Diese Version öffnen' }));

function Frame({ it }: { it: Item }) {
  const { t } = useApp();
  return <span className="fu-art" data-kind={artKind(it.art, it.fig)}><Art id={it.art} fig={it.fig} alt={t(it.title)} /></span>;
}

function Plate({ it, onOpen }: { it: Item; onOpen: (el: HTMLElement) => void }) {
  const { t } = useApp();
  return (
    <button type="button" className="fu-plate" onClick={(e) => onOpen(e.currentTarget)}>
      <Frame it={it} />
      <span className="fu-cap">
        <span className="fu-tag">{t(it.tag)}{it.href && <i className="fu-live">{t({ en: 'runs', de: 'läuft' })}</i>}</span>
        <span className="fu-name">{t(it.title)}</span>
      </span>
    </button>
  );
}

function Detail({ it }: { it: Item }) {
  const { t } = useApp();
  return (
    <div className="fu-detail">
      <p className="meta">{t(it.tag)}</p>
      <h3 className="display">{t(it.title)}</h3>
      <div className="fu-words">
        <p className="fu-note">{t(it.note)}</p>
        {it.cost && <p className="fu-cost"><b>{t({ en: 'What was wrong with it', de: 'Was daran nicht stimmte' })}</b> {t(it.cost)}</p>}
        {it.credit && <p className="fu-credit">{t(it.credit)}</p>}
        {it.href && <p><a className="btn primary" href={it.href} target="_blank" rel="noreferrer noopener">{opens(it, t)} ↗</a></p>}
      </div>
    </div>
  );
}

/* ── a · Sheet ───────────────────────────────────────────────────────────── */
function Sheet({ groups }: { groups: Group[] }) {
  const { t, ui } = useApp();
  const calm = useReducedMotion();
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const [at, setAt] = useState<number | null>(() => {
    const v = new URLSearchParams(location.search).get('open');
    return v === null || !(Number(v) >= 0 && Number(v) < flat.length) ? null : Number(v);
  });
  const card = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const isOpen = at !== null;
  const step = (d: number) => setAt((i) => (i === null ? i : Math.max(0, Math.min(flat.length - 1, i + d))));

  /* a dialog: the page holds still, Tab stays inside, Escape closes, the
     arrow keys turn to the next plate, and the focus goes back to the plate */
  useEffect(() => {
    if (!isOpen) return;
    lockScroll(true);
    card.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setAt(null); return; }
      if (e.key === 'ArrowRight') { step(1); return; }
      if (e.key === 'ArrowLeft') { step(-1); return; }
      if (e.key !== 'Tab') return;
      const items = Array.from(card.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe') ?? []);
      if (!items.length) return;
      const a = items[0]!, z = items[items.length - 1]!, now = document.activeElement;
      if (e.shiftKey && (now === a || now === card.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && now === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); lockScroll(false); back.current?.focus({ preventScroll: true }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  /* a new plate starts at its top */
  useEffect(() => { card.current?.scrollTo(0, 0); }, [at]);

  const open = at === null ? null : flat[at]!;
  let k = -1;
  return (
    <>
      {groups.map((g, gi) => (
        <section key={g.id} className="grid12 fu-row">
          <div className="fu-side">
            <p className="meta">{String(gi + 1).padStart(2, '0')} {t(g.label)}</p>
            <h2 className="display">{t(g.heading)}</h2>
            {g.body && <p className="fu-say">{t(g.body)}</p>}
          </div>
          <div className="fu-grid" data-n={g.items.length}>
            {g.items.map((it) => { k += 1; const i = k; return <Plate key={it.title.en} it={it} onOpen={(el) => { back.current = el; setAt(i); }} />; })}
          </div>
        </section>
      ))}
      <AnimatePresence>
        {open && at !== null && (
          <motion.div className="fu-over" key="over" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.2 }}>
            <div className="fu-scrim" onClick={() => setAt(null)} />
            <motion.div ref={card} className="fu-card" tabIndex={-1} role="dialog" aria-modal="true" aria-label={t(open.title)} data-wide={isWide(open.fig)} data-lenis-prevent
              initial={calm ? false : { opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }} transition={calm ? { duration: 0 } : SPRING}>
              <div className="fu-fig" key={at}><Figure it={open} /></div>
              <Detail it={open} />
              <p className="fu-turn">
                <button type="button" className="sheet-x" disabled={at === 0} onClick={() => step(-1)} aria-label={t({ en: 'Previous', de: 'Vorheriges' })}><span aria-hidden="true">←</span></button>
                <span>{String(at + 1).padStart(2, '0')} / {String(flat.length).padStart(2, '0')}</span>
                <button type="button" className="sheet-x" disabled={at === flat.length - 1} onClick={() => step(1)} aria-label={t({ en: 'Next', de: 'Nächstes' })}><span aria-hidden="true">→</span></button>
              </p>
              <button type="button" className="sheet-x fu-x" aria-label={ui('close')} onClick={() => setAt(null)}><span aria-hidden="true">×</span></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── b · Stepper (kept behind ?lay=b until he has picked) ────────────────── */
function Stepper({ groups }: { groups: Group[] }) {
  const { t } = useApp();
  const flat = useMemo(() => groups.flatMap((g) => g.items.map((it) => ({ g, it }))), [groups]);
  const start = Math.max(0, Math.min(flat.length - 1, Number(new URLSearchParams(location.search).get('i') ?? 0)));
  const [i, setI] = useState(start);
  const cur = flat[i]!;
  let k = -1;
  return (
    <section className="fu-step">
      <nav className="fu-rail" aria-label={t({ en: 'Steps', de: 'Schritte' })}>
        {groups.map((g) => (
          <div key={g.id} className="fu-seg" data-on={g === cur.g}>
            <span>{t(g.label)}</span>
            <ol>
              {g.items.map((it) => {
                k += 1; const at = k;
                return <li key={it.title.en}><button type="button" aria-current={at === i ? 'step' : undefined} data-done={at < i} onClick={() => setI(at)} aria-label={t(it.title)}>{at + 1}</button></li>;
              })}
            </ol>
          </div>
        ))}
      </nav>
      <div className="fu-stage" key={i} data-fig={Boolean(cur.it.fig)}><Figure it={cur.it} /></div>
      <div className="grid12 fu-under">
        <div className="fu-head">
          <p className="meta">{String(i + 1).padStart(2, '0')} / {flat.length} · {t(cur.it.tag)}</p>
          <h2 className="display">{t(cur.it.title)}</h2>
        </div>
        <div className="fu-text">
          <p className="fu-note">{t(cur.it.note)}</p>
          {cur.it.cost && <p className="fu-cost"><b>{t({ en: 'What was wrong with it', de: 'Was daran nicht stimmte' })}</b> {t(cur.it.cost)}</p>}
          {cur.it.credit && <p className="fu-credit">{t(cur.it.credit)}</p>}
          <p className="fu-acts">
            <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← {t({ en: 'Back', de: 'Zurück' })}</button>
            <button type="button" className="btn primary" disabled={i === flat.length - 1} onClick={() => setI(i + 1)}>{t({ en: 'Continue', de: 'Weiter' })} →</button>
            {cur.it.href && <a className="btn" href={cur.it.href} target="_blank" rel="noreferrer noopener">{opens(cur.it, t)} ↗</a>}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── c · Read (kept behind ?lay=c until he has picked) ───────────────────── */
function Read({ groups }: { groups: Group[] }) {
  const { t } = useApp();
  return (
    <div className="grid12 fu-read">
      <nav className="fu-index" aria-label={t({ en: 'Chapters', de: 'Kapitel' })}>
        <ol>
          {groups.map((g, gi) => <li key={g.id}><a href={`#${g.id}`}><i />{String(gi + 1).padStart(2, '0')} {t(g.label)}</a></li>)}
        </ol>
      </nav>
      <div className="fu-chapters">
        {groups.map((g, gi) => (
          <section key={g.id} id={g.id} className="fu-ch">
            <p className="meta">{String(gi + 1).padStart(2, '0')} {t(g.label)}</p>
            <h2 className="display"><RevealSeen text={t(g.heading)} /></h2>
            {g.body && <Rise delay={160}><p className="fu-body">{t(g.body)}</p></Rise>}
            <ol className="fu-list">
              {g.items.map((it) => (
                <li key={it.title.en}>
                  <Frame it={it} />
                  <Detail it={it} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

export function FullView({ project }: { project: Project }) {
  const { t, ui } = useApp();
  const full = FULL[project.id];
  const [lay] = useState(layFromUrl);
  return (
    <article className="case fu" data-lay={lay}>
      <div className="wrap">
        <p className="case-back"><Link href={`/case/${project.slug}`}>← {project.short}</Link> <span className="dim">· <Link href="/#index">{ui('back')}</Link></span></p>
        <header className="grid12 fu-top">
          <p className="meta"><strong>{project.short}</strong>, {t({ en: 'the full reconstruction', de: 'die vollständige Rekonstruktion' })}</p>
          <h1 className="display"><RevealSeen text={t(full.title)} immediate by="letter" /></h1>
          <div className="fu-intro">
            <p className="fu-lede">{t(full.lede)}</p>
            {project.links.length > 0 && (
              <p className="fu-links">
                {project.links.map((l) => <a key={l.href} className="btn" href={l.href} {...(external(l.href) ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>{t(l.label)} ↗</a>)}
              </p>
            )}
          </div>
        </header>
        {lay === 'a' && <Sheet groups={full.groups} />}
        {lay === 'b' && <Stepper groups={full.groups} />}
        {lay === 'c' && <Read groups={full.groups} />}
        <p className="fu-end"><Link className="btn" href={`/case/${project.slug}`}>← {t({ en: 'Back to the case', de: 'Zurück zur Fallstudie' })}</Link></p>
      </div>
    </article>
  );
}
