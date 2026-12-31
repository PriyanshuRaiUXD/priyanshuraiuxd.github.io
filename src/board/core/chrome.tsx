import { THESIS } from '../../data/profile';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '../../lib/router';
import { Rai } from '../../brand/logos';
import { Lockup, useBoard, useOpen, useView } from './parts';
import { GROUPS, plain, WORLDS } from './worlds';

/* What stays while everything else moves: the name, the menu, one bar, the map. */
const Chev = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;

export function Top({ tone, solid, inside, first, onName, onWork, onContact }: { tone: 'light' | 'dark'; solid?: boolean; inside?: boolean; /** the first screen says the name itself, large */ first?: boolean; onName: () => void; onWork: () => void; onContact: () => void }) {
  /* inside a project the row gets a ground once the page runs below it */
  const [deep, setDeep] = useState(false);
  useEffect(() => { if (!inside) return; const f = () => setDeep(scrollY > 60); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, [inside]);
  return (
    <header className="b-top" data-tone={tone} data-solid={solid || (inside && deep) ? '' : undefined}>
      <button type="button" className="b-top-n" style={first ? { visibility: 'hidden' } : undefined} onClick={onName}>Priyanshu Rai, UX designer</button>
      <nav aria-label="Main"><button type="button" onClick={onWork}>Work</button><Link href="/about">About</Link><Link href="/cv">CV</Link><button type="button" onClick={onContact}>Contact</button></nav>
    </header>
  );
}

/** the bar on the board: where am I, what else is there */
export function Bar({ onMap }: { onMap: () => void }) {
  const e = useBoard(), v = useView(), n = e.scene.stops.length, end = n + (e.mode === 'camera' ? 1 : 0), now = Math.min(v.stop, n);
  return (
    <div className="b-bar" role="toolbar" aria-label="Move along the board">
      <button type="button" aria-label="Back" disabled={v.stop === 0 && v.beat === 0} onClick={() => e.step(-1)}><Chev d="M12 4.500 6.500 10 12 15.500" /></button>
      <div className="b-tiles">
        {e.scene.stops.map((s, i) => {
          const w = WORLDS.find((k) => k.slug === s.id), here = i === now;
          return <button type="button" key={s.id} className="b-tile" data-here={here ? '' : undefined} aria-current={here ? 'step' : undefined} aria-label={s.name} title={here ? undefined : s.name} onClick={() => e.go(i)}><i aria-hidden="true">{w ? <w.Logo /> : i ? <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="8.2" r="3.7" /><path d="M4.800 20c.7-4 3.500-6 7.200-6s6.500 2 7.200 6" /></svg> : <Rai />}</i><span>{s.name}</span></button>;
        })}
      </div>
      <button type="button" aria-label="Next" disabled={v.stop >= end} onClick={() => e.step(1)}><Chev d="M8 4.500 13.500 10 8 15.500" /></button>
      <button type="button" className="b-bar-o" data-bar-end="" onClick={onMap}>All projects</button>
    </div>
  );
}

/** all projects at once, in the two groups of the first screen, two rows high: one drawing, one name, one question and what it is */
export function Map({ here, onClose, onStop }: { here: string | null; onClose: () => void; onStop: (id: string) => void }) {
  const open = useOpen(), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, was = document.activeElement as HTMLElement | null, all = () => [...el.querySelectorAll<HTMLElement>('a,button')];
    (el.querySelector<HTMLElement>('[data-here]') ?? all()[0])?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key !== 'Tab') return; const l = all(), i = l.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]!.focus(); }
    };
    window.addEventListener('keydown', key); return () => { window.removeEventListener('keydown', key); was?.focus?.({ preventScroll: true }); };
  }, [onClose]);
  return (
    <div ref={ref} className="b-map" role="dialog" aria-modal="true" aria-label="All projects" data-scroll="">
      <header><h2 className="k-h">Behind every project is one question.</h2><button type="button" className="k-btn" onClick={onClose}>Close</button></header>
      <div className="b-map-g">
        {GROUPS.map((g) => { const list = g.list(); return list.length > 0 && (
          <section key={g.kind} aria-label={g.words} style={{ '--c': Math.ceil(list.length / 2) } as CSSProperties}>
            <h3>{g.words}</h3>
            <div>{list.map((w) => (
              <button type="button" key={w.id} className="b-card" data-tone={w.tone} data-here={here === w.slug ? '' : undefined} style={{ background: w.ground }} onClick={(v) => open(w.slug, v.currentTarget.querySelector('canvas'))}>
                <Lockup w={w} line={w.field} size="s" /><i className="b-card-p" style={{ color: w.ink }}><b><w.Mini /></b></i>
                <span className="k-h">{w.question}</span><small>{plain(w)}</small>
              </button>
            ))}</div>
          </section>
        ); })}
      </div>
      <p className="b-map-t">{THESIS}</p>
      <footer><button type="button" className="k-link" onClick={() => onStop('hello')}>Start</button><button type="button" className="k-link" onClick={() => onStop('me')}>About me</button><Link className="k-link" href="/cv">CV</Link><button type="button" className="k-link" onClick={() => onStop('note')}>Your question</button><Motion /></footer>
    </div>
  );
}

/** everybody can switch the flights off, not only the operating system */
export function Motion() {
  const [off, set] = useState(() => document.documentElement.dataset.motion === 'off');
  return <button type="button" className="b-motion" aria-pressed={off} onClick={() => { const v = !off; set(v); if (v) document.documentElement.dataset.motion = 'off'; else delete document.documentElement.dataset.motion; try { localStorage.setItem('pr.motion', v ? 'off' : 'on'); } catch { /* private window */ } window.dispatchEvent(new Event('pr:motion')); }}>{off ? 'Motion is off' : 'Less motion'}</button>;
}
