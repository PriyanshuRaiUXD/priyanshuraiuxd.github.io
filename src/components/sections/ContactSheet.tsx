import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../../state/app';
import { PROFILE } from '../../data/profile';
import { CV_PDF } from '../../data/cv';
import { Link } from '../../lib/router';
import { onContact } from '../../lib/sheet';
import { lockScroll } from '../../lib/scroll';

/* Contact, as a sheet [Card Nav, Staggered Menu]. The header capsule opens
   downward into three cards: write to him, find him on LinkedIn, read the
   CV. The cards arrive one after another. On a phone the same sheet comes up
   from the bottom edge. Escape, a press outside or the close button shut it,
   and the focus goes back to where it came from. */

const SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } as const;

export function ContactSheet() {
  const { ui, t, lang } = useApp();
  const calm = useReducedMotion();
  const [open, setOpen] = useState(() => new URLSearchParams(location.search).get('contact') === '1');
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);

  useEffect(() => onContact(() => { back.current = document.activeElement as HTMLElement | null; setOpen(true); }), []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    /* the sheet itself takes the focus: no ring jumps onto a button before a key is pressed */
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('a, button') ?? []);
      if (!items.length) return;
      const a = items[0]!, z = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); lockScroll(false); back.current?.focus({ preventScroll: true }); };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked: the address is visible and selectable */ }
  };
  const close = () => setOpen(false);
  const card = (i: number) => (calm
    ? {}
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { ...SPRING, delay: 0.08 + i * 0.07 } });

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet" key="sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.2 }}>
          <div className="sheet-scrim" onClick={close} />
          <motion.div ref={panel} className="sheet-panel" tabIndex={-1} role="dialog" aria-modal="true" aria-label={ui('navContact')}
            initial={calm ? false : { opacity: 0, scale: 0.94, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }} transition={calm ? { duration: 0 } : SPRING}>
            <div className="sheet-head">
              <p className="sheet-title">{ui('contactTitle')}</p>
              <p className="sheet-avail"><span className="dot" />{t(PROFILE.availability)}</p>
              <button type="button" className="sheet-x" onClick={close} aria-label={ui('close')}><span aria-hidden="true">×</span></button>
            </div>
            <div className="sheet-cards">
              <motion.section className="sheet-card" {...card(0)}>
                <h3>{ui('sheetEmail')}</h3>
                <a className="sheet-main" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                <p className="sheet-acts">
                  <a className="btn primary" href={`mailto:${PROFILE.email}`}>{ui('email')}</a>
                  <button type="button" className="btn" onClick={copy} aria-live="polite">{copied ? ui('copied') : ui('copy')}</button>
                </p>
              </motion.section>
              <motion.section className="sheet-card" {...card(1)}>
                <h3>LinkedIn</h3>
                <a className="sheet-main sheet-main-s" href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">linkedin.com/in/<wbr />{PROFILE.linkedin.replace(/\/$/, '').split('/').pop()}</a>
                <p className="sheet-acts"><a className="btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">{ui('openProfile')} ↗</a></p>
              </motion.section>
              <motion.section className="sheet-card" {...card(2)}>
                <h3>{ui('cv')}</h3>
                <p className="sheet-main">{ui('cvLine')}</p>
                <p className="sheet-acts">
                  <Link className="btn" href="/cv" onClick={close}>{ui('cvRead')}</Link>
                  <a className="btn" href={CV_PDF[lang]} download>{ui('cvPdf')} ↓</a>
                </p>
              </motion.section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
