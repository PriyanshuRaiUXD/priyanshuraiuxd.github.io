import { useEffect } from 'react';
import { Link } from '../lib/router';
import { Shell } from './shell';
import './lost.css';

/* An address that does not exist: the golden line starts well and then does not know any further. */
const WAY = 'M-40 214H420C560 214 566 92 470 92S356 214 500 226S700 128 640 74S520 116 596 196S812 268 830 168S742 88 760 158C772 204 846 224 902 206';
export default function Lost({ from }: { from: string | null }) {
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); return () => m.remove(); }, []);
  return (
    <Shell page="lost" title="Not here · Priyanshu Rai" from={from}>
      <section id="start" className="lost">
        <svg viewBox="0 0 1200 320" aria-hidden="true"><path d={WAY} pathLength={1} /><circle cx="902" cy="206" r="7" /></svg>
        <h1 className="k-h">This page is not here.</h1>
        <p>The address may be old, or a letter is missing.</p>
        <p className="lost-to"><Link className="k-btn" data-size="m" href="/">To the projects</Link><Link className="k-link" href="/about">About me</Link><Link className="k-link" href="/cv">CV</Link></p>
      </section>
    </Shell>
  );
}
