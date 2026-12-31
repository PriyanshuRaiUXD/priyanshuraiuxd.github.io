import { useEffect, useRef, useState } from 'react';
import { Motion } from '../board/core/chrome';
import { PROFILE } from '../data/profile';
import { Link } from '../lib/router';
import { prepare, loadPlate } from '../ui/ink';
import { keep, useKept } from '../ui/kit';
import { pieces, rgb } from '../ui/lines';
import { useStrip } from './parts';
import { cam, type Pt } from './strip';

const INK = '#17181b';

/* the piece about the person lives with the pages about the person */
export { Me } from '../me/PhoneMe';

/* ── the end of the line ─────────────────────────────────────────────────
   A hand has drawn it all the way down. Here it waits for the visitor. */
export function Note({ onFold }: { onFold: () => void }) {
  const text = useKept<string>('question') ?? '', [sent, setSent] = useState(false), [copied, setCopied] = useState(false), area = useRef<HTMLTextAreaElement>(null), foot = useRef<HTMLParagraphElement>(null), st = useRef({ on: false, n: 0, load: false, push: 0, p: 0 });
  const rest = (b: number, u: number): Pt => { const q = st.current; return [(150 + Math.sin(q.push * 0.9) * 3 * Math.min(1, q.push)) * u, b + (98 + Math.cos(q.push * 1.7) * 2 * Math.min(1, q.push)) * u]; };
  const strip = useStrip({
    line: (r) => { const a = r.box(area.current), b = a.y + a.h, u = r.u, X = (x: number) => x * u, e = rest(b, u); return [[r.rail, 0], [r.rail, b - 210 * u], [r.rail, b - 90 * u], [r.rail - 2, b - 18 * u], [r.rail - 50 * u, b], [X(200), b], [X(100), b], [X(28), b + 1], [X(21), b + 36 * u], [X(44), b + 74 * u], [X(96), b + 93 * u], e]; },
    draw: (s) => {
      const q = st.current, a = s.box(area.current), b = a.y + a.h, u = s.u, end = s.box(foot.current).y;
      if (!q.load && s.bottom > b - 1.5 * s.H) { q.load = true; void loadPlate('/board/plates/phone-hand.json').then((f) => { hand = prepare(f); strip.again(); }).catch(() => {}); }
      if (!hand) return false; if (!s.L.has('hand')) { const k = pieces(hand.s); s.L.set('hand', k.data, k.n); }
      /* the pencil stands where the line is right now */
      const tip = s.tip(), want = s.f > 0.2 ? 1 : 0; q.p += (want - q.p) * (s.calm ? 1 : 1 - Math.exp(-s.dt * 2.6)); if (q.push > 0) q.push = Math.max(0, q.push - s.dt * 26);
      s.cut(b - 60 * u, end, () => { s.L.draw('hand', { m: s.m(cam([48.5, 91], tip, 0.86 * u, 4)), color: rgb(INK), p: s.calm ? 2 : q.p * 1.02, thick: (0.86 * u) ** -0.5, least: 0.42 }); s.veil(end - 110 * u, end - 12, end); });
      return !s.calm && (s.f < 1 || q.p < 0.995 || q.push > 0);
    },
  });
  /* the field grows with the question, and the line moves down with it */
  const fit = () => { const e = area.current; if (!e) return; e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px`; strip.measure(); };
  useEffect(fit, [text]);                                           // eslint-disable-line react-hooks/exhaustive-deps
  const href = `mailto:${PROFILE.email}?subject=${encodeURIComponent('A question for you')}&body=${encodeURIComponent(text)}`;
  return (
    <div className="p-note">
      <h2 className="k-h p-h">Behind every project is one question. What’s yours?</h2>
      <p className="p-p">What do people at your company keep asking? Write it on the line.</p>
      <label className="k-hide" htmlFor="b-q">Your question</label>
      <textarea ref={area} id="b-q" rows={1} value={text} placeholder="Your question" enterKeyHint="done" onChange={(e) => { st.current.push = 9; keep('question', e.target.value.replace(/\n/g, ' ')); }} />
      <div className="p-hand" aria-hidden="true" />
      <p ref={foot} className="p-soft" aria-live="polite">{sent ? 'No mail window? Write to the address below.' : 'It opens your email, so I can write back.'}</p>
      <div className="p-btns"><a className="k-btn" href={href} onClick={() => setSent(true)}>Send it to me</a><Link className="k-btn" data-quiet="" href="/cv">CV</Link><a className="k-btn" data-quiet="" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div>
      <p className="p-links"><a className="k-link" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a><button type="button" className="k-link" onClick={() => { void navigator.clipboard?.writeText(PROFILE.email).then(() => setCopied(true)).catch(() => {}); }}>{copied ? 'Copied' : 'Copy'}</button></p>
      <p className="p-links p-last"><button type="button" className="k-link" onClick={onFold}>All projects</button><Motion /></p>
    </div>
  );
}
let hand: ReturnType<typeof prepare> | null = null;
