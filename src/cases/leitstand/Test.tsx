import { useEffect, useRef } from 'react';
import { calmMotion, useVisible } from '../../ui/kit';
import { Loose } from '../../ui/lines';
import { loadNight } from './data';
import { GOLD, smooth } from './pen';
import { Src, usePaint } from './use';

/** the line of the sky, flat. In the middle it stops being known */
export function Test() {
  const cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.3), st = useRef({ p: 0, l: new Loose() }); useEffect(() => { void loadNight(); }, []);
  usePaint(cv, on, (_, dt) => { const s = st.current; s.p = calmMotion() ? 1 : Math.min(1, s.p + dt / 1.7); return s.p.toFixed(3); }, (sc, W, H) => { const p = smooth(0, 1, st.current.p), y = H / 2; sc.h.gold([[-4, y], [Math.min(1, p / 0.6) * W * 0.5, y]], 3.6); const l = st.current.l.clear(), to = W * 0.78 - 48; for (let x = W * 0.5 + 14; x < Math.min(to, W * p); x += 14) l.dot(x, y, 3.6); sc.h.free(l, { color: GOLD, over: true }); });
  return (
    <section id="test" data-part="What I’d measure" className="c-sec ls-test">
      <h2 className="k-h c-h">I have not shown that this helps.</h2>
      <div ref={see} className="ls-test-l"><canvas ref={cv} aria-hidden="true" /><b aria-hidden="true">?</b></div>
      <dl className="ls-plan">
        <div><dt>Who</dt><dd>Twelve operators or more. Not students, not me.</dd></div><div><dt>How</dt><dd>The same nights for everybody: my rows against a list that can be filtered. In every third run the suggestion is wrong.</dd></div>
        <div><dt>What counts</dt><dd>The time to the first right action, and how many name the right cause.</dd></div><div><dt>When I am wrong</dt><dd>If people are as fast with the filtered list, the list wins.</dd></div>
      </dl>
      <div className="ls-open"><h3>What I don’t know</h3><ul>
        <li>I found no study that compares a drawn line with a good list, with real operators.</li><li>Two hours is fast for slime. A real sieve can take days or weeks.</li><li>In a study with 45 operators, the way they worked mattered most, also with the plain list. A new screen helped mostly together with that habit. <Src to="https://www.chemicalprocessing.com/articles/2014/plant-assesses-alarm-displays/">Report on the study at Sasol</Src></li>
        <li>No process engineer has looked at this plant yet. That comes before anything else.</li>
      </ul></div>
    </section>
  );
}
