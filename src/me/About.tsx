import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/profile';
import { Link } from '../lib/router';
import { usePhone } from '../phone/when';
import { keep, useKept } from '../ui/kit';
import { Do } from './Do';
import { Open } from './Open';
import { Shell } from './shell';
import { Stage } from './Stage';
import { Strip } from './Strip';
import { Thread } from './Thread';
import { tickedText, useTicks, Week } from './Week';
import { LOOKING } from './words';
import './board.css';

const PARTS: [string, string][] = [['start', 'Start'], ['way', 'The way here'], ['do', 'For your team'], ['ask', 'The first week'], ['open', 'Not known yet'], ['write', 'Write to me']];

function Write() {
  const text = useKept<string>('question') ?? '', ticks = useTicks(), [sent, setSent] = useState(false), [copied, setCopied] = useState(false), area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const e = area.current; if (e) { e.style.height = 'auto'; e.style.height = `${e.scrollHeight + 1}px`; } }, [text]);
  const href = `mailto:${PROFILE.email}?subject=${encodeURIComponent('A question for you')}&body=${encodeURIComponent(text + tickedText(ticks))}`, with_ = ticks.length ? `${ticks.length === 1 ? 'The question' : `The ${ticks.length} questions`} you ticked ${ticks.length === 1 ? 'goes' : 'go'} with it. ` : '';
  return (
    <section id="write" className="me-sec me-write">
      <h2 className="k-h c-h">What do people at your company keep asking?</h2>
      <label className="k-hide" htmlFor="me-q">Your question</label>
      <textarea ref={area} id="me-q" rows={1} value={text} placeholder="Write it on the line" onChange={(e) => keep('question', e.target.value)} />
      <div className="me-write-b"><a className="k-btn" data-size="l" href={href} onClick={() => setSent(true)}>Send it to Priyanshu</a><p className="me-soft" aria-live="polite">{sent ? 'No mail window? Write to the address below.' : `${with_}It opens your email, so I can write back.`}</p></div>
      <p className="me-links"><a className="k-link" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a><button type="button" className="k-link" onClick={() => { void navigator.clipboard?.writeText(PROFILE.email).then(() => setCopied(true)).catch(() => {}); }}>{copied ? 'Copied' : 'Copy'}</button><a className="k-link" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><Link className="k-link" href="/cv">CV</Link></p>
    </section>
  );
}

export default function About({ from }: { from: string | null }) {
  const phone = usePhone(), low = useRef<HTMLDivElement>(null), go = useRef(false), [full, setFull] = useState(false);
  /* the camera has moved into the laptop: from here on the real part stands where its small picture was */
  const arrive = (v: boolean, over: boolean) => { go.current = v; const d = low.current?.dataset; if (!d) return; if (v || over) { d.on = ''; setFull(true); } else delete d.on; if (over) d.over = ''; else delete d.over; };
  return (
    <Shell page="about" title="About Priyanshu Rai, UX designer in Siegen, Germany" from={from} parts={PARTS}>
      <header id="start" className="me-cover">
        <div><h1 tabIndex={-1} className="k-h">I moved from Pune to Siegen to study how people use software.</h1><p>I’m Priyanshu Rai, a UX designer for complex software. I have been in Germany since 2023.</p><p className="me-cover-l"><a className="k-link" href="#do">What I can do for your team</a><Link className="k-link" href="/cv">CV</Link></p></div>
        <div className="me-cover-s"><Strip wide={phone ? [395, 965] : undefined} />{!phone && <i className="me-cursor" aria-hidden="true" />}</div>
        <dl className="me-facts">
          <div><dt>Looking for</dt><dd>{LOOKING.en}</dd></div>
          <div><dt>Now</dt><dd>Master’s in Human-Computer Interaction, Universität Siegen. Thesis until June 2027.</dd></div>
          <div><dt>Before</dt><dd>UX design intern at ZEISS Medical Technology in Munich, 2024: an ear exam viewer and a livestream platform for microscopes. Computer science in Pune.</dd></div>
          <div><dt>Languages</dt><dd>English C2, Hindi native, German A1 and learning.</dd></div>
        </dl>
      </header>
      <Stage full={full} onFull={() => setFull(true)} onArrive={arrive} />
      <div ref={low} className="me-low">
        <Thread low={low} go={go} />
        <section id="do" className="me-sec me-do" onFocus={(e) => { if (low.current?.dataset.on === undefined) e.currentTarget.scrollIntoView({ behavior: 'instant' }); }}><Do on={full} /></section>
        <section id="ask" className="me-sec"><Week /></section>
        <section id="open" className="me-sec me-open"><Open /></section>
        <Write />
      </div>
    </Shell>
  );
}
