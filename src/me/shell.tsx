import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Link } from '../lib/router';
import { usePhone } from '../phone/when';
import { calmMotion } from '../ui/kit';
import { rehearse } from '../ui/warm';
import '../ui/kit.css';
import '../ui/ink.css';
import '../board/core/core.css';
import '../phone/phone.css';
import './me.css';

/* The frame of the pages about the person: the same quiet row at the top as
   inside a project, on paper. Nothing of the board is loaded for them. */
const PAPER = '#f6f6f4';
interface Mem { y?: number }
const mem = (): Mem => (history.state as Mem | null) ?? {};

/** the way back: to the very same place on the board when somebody came from there */
export function Back({ from, children, className }: { from: string | null; children: ReactNode; className?: string }) {
  return from === 'home' ? <button type="button" className={className} onClick={() => history.back()}>{children}</button> : <Link className={className} href="/">{children}</Link>;
}

export function Shell({ page, title, from, parts, lang = 'en', children }: { page: 'about' | 'cv' | 'lost'; title: string; from: string | null; /** the parts of a long page, for the small row of ticks */ parts?: [string, string][]; lang?: 'en' | 'de'; children: ReactNode }) {
  const phone = usePhone(), [deep, setDeep] = useState(false), [now, setNow] = useState(0), de = lang === 'de';
  useEffect(() => rehearse(), []);
  useEffect(() => { document.title = title; const was = document.documentElement.lang; document.documentElement.lang = lang; return () => { document.documentElement.lang = was; }; }, [title, lang]);
  /* a page opens at its top, or where the visitor left it. After #write it opens at that part */
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'; const id = location.hash.slice(1), go = () => { const e = id && document.getElementById(id); window.scrollTo({ top: e ? e.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(e).scrollMarginTop || '0') : mem().y ?? 0, behavior: 'instant' }); }; go(); if (id) requestAnimationFrame(go);
    let t = 0; const f = () => { window.clearTimeout(t); t = window.setTimeout(() => { try { history.replaceState({ ...mem(), y: scrollY }, ''); } catch { /* too many changes */ } }, 200); }; window.addEventListener('scroll', f, { passive: true }); return () => { window.clearTimeout(t); window.removeEventListener('scroll', f); };
  }, []);
  useEffect(() => {
    let id = 0; const look = () => { id = 0; setDeep(scrollY > 40); if (!parts) return; let k = 0; parts.forEach(([p], i) => { const e = document.getElementById(p); if (e && e.getBoundingClientRect().top < innerHeight * 0.5) k = i; }); setNow(k); }, on = () => { if (!id) id = requestAnimationFrame(look); };
    look(); window.addEventListener('scroll', on, { passive: true }); return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on); };
  }, [parts]);
  const back = de ? 'Zurück zur Übersicht' : 'Back to the start page', write = page === 'about' ? '#write' : '/about#write';
  return (
    <main id="main" lang={lang} className="board me" data-tone="light" data-in="" data-page={page} data-phone={phone ? '' : undefined} data-deep={deep ? '1' : ''} style={{ '--g': PAPER, background: PAPER } as React.CSSProperties}>
      <a className="me-skip" href="#start">{de ? 'Zum Inhalt' : 'Skip to the content'}</a>
      {phone
        ? <header className="p-row me-row" data-tone="light"><Link href="/" className="me-row-n">Priyanshu Rai, UX designer</Link><Back from={from}><span>{de ? 'Zurück' : 'Back'}</span></Back></header>
        : <>
          <header className="b-top" data-tone="light" data-solid={deep ? '' : undefined}>
            <Link className="b-top-n" href="/">Priyanshu Rai, UX designer</Link>
            <nav aria-label={de ? 'Hauptmenü' : 'Main'}><a href="/#work">{de ? 'Projekte' : 'Work'}</a><Link href="/about" aria-current={page === 'about' ? 'page' : undefined}>{de ? 'Über mich' : 'About'}</Link><Link href="/cv" aria-current={page === 'cv' ? 'page' : undefined}>{de ? 'Lebenslauf' : 'CV'}</Link><a href={write}>{de ? 'Kontakt' : 'Contact'}</a></nav>
          </header>
          <div className="b-bar b-bar-in me-bar" data-tone="light" role="toolbar" aria-label={title}>
            <Back from={from} className="b-back"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.500 4 3 9.500 8.500 15M3.500 9.500H13a4 4 0 0 1 0 8h-1" /></svg>{back}</Back>
            <div className="b-ticks">{parts?.map(([id, name], i) => <button type="button" key={id} data-here={i === now ? '' : undefined} data-done={i < now ? '' : undefined} aria-label={name} aria-current={i === now ? 'step' : undefined} title={name} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: calmMotion() ? 'auto' : 'smooth' })} />)}</div>
            <span className="b-bar-t" aria-live="off">{parts && now ? parts[now]![1] : ''}</span>
          </div>
        </>}
      {children}
      {phone && <footer className="p-end" data-tone="light"><a href="/#work">{de ? 'Projekte' : 'All projects'}</a>{page === 'cv' ? <Link href="/about">{de ? 'Über mich' : 'About'}</Link> : <Link href="/cv">CV</Link>}<a href={write}>{de ? 'Schreiben' : 'Write to me'}</a></footer>}
    </main>
  );
}
