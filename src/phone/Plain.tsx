import { useVisible } from '../ui/kit';
import { Unfold, useStrip, useWorld, Who } from './parts';

/* A project that has no piece of its own yet: its paper, its small drawing cut
   off by the edge of the phone, its question, and what is true about it. */
export default function Plain() {
  const w = useWorld(), [see, , ever] = useVisible<HTMLDivElement>(0.2); useStrip({});
  return (
    <div className="p-plain">
      <Who line={w.field} />
      <h2 className="k-h p-h">{w.question}</h2>
      <p className="p-p">{w.proof}</p>
      <div ref={see} className="p-plain-d" data-portal={w.slug} aria-hidden="true" style={{ color: w.ink }}><w.Mini done={ever} /></div>
      <Unfold>{w.ready ? 'See the whole project' : 'Read about it'}</Unfold>
    </div>
  );
}
