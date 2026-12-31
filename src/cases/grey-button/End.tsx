import { useEffect, useState } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, useLoop, useVisible } from '../../ui/kit';
import { OFFICE_TALL, OFFICE_WIDE } from './geo.office';
import { Office } from './Office';

/* THE END, said openly: nobody has used it. The last picture is the office of the start page once more, and the chair is still
   empty. But the line has reached the button, the bill is out, and the line goes on: out at the edge, into the next project. */
const SENT_AT = 0.35;                                          /* the button turns, and only then the line goes on */
export function End() {
  const phone = usePhone(), [see, , ever] = useVisible<HTMLDivElement>(0.5), [u, setU] = useState(0);
  useEffect(() => { if (ever && calmMotion()) setU(1); }, [ever]);
  useLoop(ever && u < 1, (_, dt) => setU((v) => Math.min(1, v + dt / 1.7)));
  const sent = u >= SENT_AT * 0.4;
  return (
    <section id="end" data-part="Not used yet" className="g-end" data-phone={phone ? '' : undefined}>
      <div className="g-end-w">
        <h2 className="k-h c-h">Nobody who writes bills has used it yet.</h2>
        <p className="g-end-next">My own project, no firm asked for it. Next I would watch five clerks, and count two things in one firm for one month: the days between finished work and the bill, and the calls to IT about grey buttons. If neither number moves, it was not worth building.</p>
        <div className="g-end-quiet">
          <p>In a form I would not use it. There the button always works, and a press jumps to the field that is missing.</p>
          <p>All orders, names and numbers in the program are invented.</p>
        </div>
      </div>
      <div ref={see} className="g-end-pic">
        <Office geo={phone ? OFFICE_TALL : OFFICE_WIDE} drawn={1} on={Math.max(0, (u - SENT_AT) / (1 - SENT_AT))}
          alt="The office from the start once more, the chair still empty. The button on the screen is golden now and says Sent, and the golden line runs on, out at the edge.">
          <i className="of-face" aria-hidden="true" data-live={sent ? '' : undefined}>{sent ? 'Sent' : 'Send bill'}</i>
        </Office>
      </div>
    </section>
  );
}
