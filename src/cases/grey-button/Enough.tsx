import { useState, type ReactNode } from 'react';

/* IS ONE SENTENCE ENOUGH? Four buttons that work, each a way software answers a press on a blocked button.
   The visitor presses them, and under each stands what the clerk knows then. The golden line is the way: it gets
   as far as the visitor gets, and only at the last button it goes on. Under the four stand three short lines:
   what the button names, what a developer adds, and when it stays silent. */
interface Kind { key: string; name: string; /** what the clerk knows after the press */ knows: string; live?: boolean; short?: string }
const KINDS: Kind[] = [
  { key: 'silent', name: 'Silent', knows: 'nothing' },
  { key: 'tip', name: 'A tip', knows: 'that something is missing' },
  { key: 'error', name: 'An error after the press', knows: 'that it didn’t work', live: true },
  { key: 'all', name: 'What, where, who', knows: 'all three', short: '2 open' },
];
/** the two lines of the button of this project, as the program says them for order 40017 */
const LINES = [
  { what: 'Work report 5002 is not completed', where: 'Item 20. Replace door drive.', who: 'Technician' },
  { what: 'Purchase request 3107 is still open', where: 'Item 30. The part came from van stock.', who: 'Purchasing' },
];

const RULES = ['It names a role, no person, and never says who is late.', 'For the developer one field is new: who can do it.', 'Some reasons must stay secret, and then it says so.'];

function Says({ kind }: { kind: string }): ReactNode {
  if (kind === 'silent') return <p className="g-en-none">Nothing.</p>;
  if (kind === 'tip') return <p className="g-en-tip">Complete all steps first.</p>;
  if (kind === 'error') return <p className="g-en-error"><i aria-hidden="true">!</i>Order 40017 can’t be released.</p>;
  return (
    <div className="g-en-answer">
      <p><b>Not yet. 2 steps are open.</b></p>
      <ul>{LINES.map((l) => <li key={l.what}><b>{l.what}</b><span>{l.where}</span><em>{l.who}</em></li>)}</ul>
    </div>
  );
}

export function Enough() {
  const [tried, setTried] = useState<boolean[]>(() => KINDS.map(() => false));
  /* the line has come as far as the last button she has pressed */
  const far = tried.lastIndexOf(true), through = far === KINDS.length - 1;
  return (
    <section id="enough" data-part="One sentence" className="c-sec g-en">
      <h2 className="k-h c-h">Is one sentence enough?</h2>
      <p className="c-lead">Four buttons, four ways to answer. Press each one.</p>
      <ol className="g-en-row">
        {KINDS.map((k, i) => (
          <li key={k.key} data-kind={k.key} data-tried={tried[i] ? '' : undefined} data-reached={i <= Math.max(0, far) ? '' : undefined} data-passed={i < far || through ? '' : undefined}>
            <h3>{k.name}</h3>
            <button type="button" className="g-en-b" data-live={k.live ? '' : undefined} aria-label={`Release for billing${k.short ? `, ${k.short}` : ''}. ${k.name}.`} aria-describedby={`en-${k.key}`} onClick={() => setTried((t) => t.map((v, j) => v || j === i))}>
              <span>Release for billing</span>{k.short && <small>{k.short}</small>}
            </button>
            <div id={`en-${k.key}`} className="g-en-says" aria-live="polite">{tried[i] && <Says kind={k.key} />}</div>
            {/* the longest answer keeps its room from the start, unseen: so nothing below moves when it is pressed */}
            {k.key === 'all' && <div className="g-en-says g-en-ghost" aria-hidden="true"><Says kind="all" /></div>}
            <p className="g-en-knows" aria-live="polite"><small>Now the clerk knows</small><span>{tried[i] ? k.knows : ''}</span></p>
          </li>
        ))}
        <i className="g-en-wire" aria-hidden="true"><i /></i>
      </ol>
      {/* the thinking behind it, in three lines. Each one is a loop further down */}
      <ul className="g-en-rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  );
}
