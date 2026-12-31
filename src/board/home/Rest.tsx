import { useState } from 'react';
import { PROFILE } from '../../data/profile';
import { Link } from '../../lib/router';
import { keep, useKept } from '../../ui/kit';
import { useBoard, useView } from '../core/parts';
import type { Engine } from '../core/engine';

/* the screen about the person lives with the pages about the person */
export { Me } from '../../me/Board';

/** the dot of the question mark. What somebody typed stays, also when they look at the CV in between. */
export function Note() {
  const e = useBoard(), v = useView(), text = useKept<string>('question') ?? '', [sent, setSent] = useState(false), [copied, setCopied] = useState(false);
  const cam = e.mode === 'camera', i = cam ? (e as Engine).NOTE : e.scene.stops.length, dot = e.scene.finale!.dot, live = !cam || (v.live & (1 << i)) !== 0;
  const href = `mailto:${PROFILE.email}?subject=${encodeURIComponent('A question for you')}&body=${encodeURIComponent(text)}`;
  const copy = () => { void navigator.clipboard?.writeText(PROFILE.email).then(() => setCopied(true)).catch(() => {}); };
  return (
    <section ref={(n) => { if (!cam) e.roots[i] = n; }} data-stop={i} data-tone="light" className="b-stop b-dot" data-live={live ? '' : undefined} aria-label="Your question" style={cam ? { left: dot.x - 280, top: dot.y - 280, width: 560, height: 560 } : undefined}>
      <label htmlFor="b-q">What’s yours?</label>
      <textarea id="b-q" value={text} onChange={(x) => keep('question', x.target.value)} placeholder="What do people at your company keep asking?" rows={4} />
      <div className="b-two"><a className="k-btn" href={href} onClick={() => setSent(true)}>Send it to Priyanshu</a><small aria-live="polite">{sent ? 'No mail window? Write to the address below.' : 'Opens your email, so I can write back.'}</small></div>
      <p className="b-dot-l" data-grab=""><a className="k-link" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a><button type="button" className="k-link" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button><a className="k-link" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><Link className="k-link" href="/cv">CV</Link></p>
    </section>
  );
}
