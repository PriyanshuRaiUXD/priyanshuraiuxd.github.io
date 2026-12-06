import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';

/* Text that comes into focus. Two grains of the same motion:
   - by word: each word settles from just above while it sharpens, one
     after another (About chapters, section headings, the closing line);
   - by letter: focus runs through the sentence letter by letter, like a
     lens being pulled (the opening sentence and the case titles).
   The letters stay inline, so kerning and line breaks are those of
   ordinary text. A screen reader gets the plain sentence. See .rv in about.css. */

const clamp = (lo: number, x: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function Reveal({ text, on, by = 'word' }: { text: string; on: boolean; by?: 'word' | 'letter' }) {
  if (by === 'letter') {
    const chars = Array.from(text);
    const n = chars.filter((c) => c !== ' ').length;
    const step = clamp(14, 1450 / n, 46);
    let i = 0;
    return (
      <>
        <span className="sr-only">{text}</span>
        <span className="rv rv-l" data-on={on} aria-hidden="true" style={{ '--step': `${step.toFixed(1)}ms` } as CSSProperties}>
          {chars.map((c, k) => (c === ' ' ? ' ' : <span key={k} style={{ '--i': i++ } as CSSProperties}>{c}</span>))}
        </span>
      </>
    );
  }
  const words = text.split(' ');
  /* a short heading takes its time; a long paragraph must not */
  const step = clamp(20, 760 / words.length, 84);
  return (
    <span className="rv" data-on={on} style={{ '--step': `${step.toFixed(1)}ms` } as CSSProperties}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span style={{ '--i': i } as CSSProperties}>{w}</span>{i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  );
}

/** True once the element has come into view (or at once, when asked). */
export function useSeen<T extends Element>(immediate = false) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (immediate) { const id = requestAnimationFrame(() => setSeen(true)); return () => cancelAnimationFrame(id); }
    const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [immediate]);
  return [ref, seen] as const;
}

/** A heading that reveals itself when it scrolls into view. */
export function RevealSeen({ text, immediate = false, by = 'word' }: { text: string; immediate?: boolean; by?: 'word' | 'letter' }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(immediate);
  return <span ref={ref} className="rv-wrap"><Reveal text={text} on={seen} by={by} /></span>;
}

/** A whole number shown on rolling digits, once, when it is first seen. Each
 *  digit is a strip that runs past a window; the left digit stops first and
 *  the others follow, so the number is read in the order it settles. Anything
 *  that is not a plain whole number ("5/5", "30–50") is shown as it is. */
export function Count({ value }: { value: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  if (!/^\d+$/.test(value)) return <span ref={ref}>{value}</span>;
  const digits = Array.from(value, Number);
  return (
    <span ref={ref} className="od" data-on={seen}>
      <span className="sr-only">{value}</span>
      <span className="od-row" aria-hidden="true">
        {digits.map((d, j) => {
          const steps = (j + 1) * 10 + d;     /* how many digits run past before it stops */
          return (
            <span key={j} className="od-c">
              <span className="od-s" style={{ '--n': steps, '--j': j } as CSSProperties}>
                {Array.from({ length: steps + 1 }, (_, k) => <span key={k}>{k % 10}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
