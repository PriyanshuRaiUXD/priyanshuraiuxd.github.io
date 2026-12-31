import { useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import './answer-button.css';

/* A button that may be blocked, and answers when it is pressed: what is open, where it lies and who can do it. It is
   never aria-disabled, because a press always does something. It knows nothing about orders or bills. */

export interface Reason {
  id: string;
  /** what is open: "Work report 5002 is not completed" */
  what: string;
  /** where it lies: "Item 20. Replace door drive." A line break in it is kept */
  where: string;
  /** who can do it: "Technician" */
  who: string;
  /** their team, in the quieter line: "Field service North" */
  team?: string;
  /** a line that stands for several steps says how many. Left out, it counts as one */
  count?: number;
  /** leads to the place */
  view?: () => void;
  /** makes a note for the one who can do it */
  ask?: () => void;
  /** stands in the place of "Ask" once it was asked: "Asked at 09:44" */
  asked?: string;
  /** set when the step is done. The line stays and says so: "Done, 10:15" */
  done?: string;
  /** shown under the line, for example the note that is ready to send */
  below?: ReactNode;
}

interface Props {
  label: string;
  reasons: Reason[];
  /** what to do when nothing is open */
  onGo: () => void;
  open: boolean;
  onOpen: (open: boolean) => void;
  /** the first line of the answer, in place of "Not yet. 2 steps are open." The heads of the two columns go with it */
  title?: string;
  /** one quiet sentence under the first line */
  lead?: string;
  /** the few words in the button, in place of "2 open" */
  short?: string;
  /** it has been done already. The press shows the title and does nothing again */
  done?: boolean;
  /** the answer is being looked up: the button keeps its width and says so */
  checking?: boolean;
  /** the answer rises above the button, for a button at the lower edge of a phone */
  up?: boolean;
  /** under the lines: when it was checked, "Check again" */
  children?: ReactNode;
}

export function AnswerButton(props: Props) {
  const { label, reasons, onGo, open, onOpen, title, lead, short, done = false, checking = false, up = false, children } = props;
  const answerId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const openCount = reasons.reduce((sum, reason) => sum + (reason.done ? 0 : reason.count ?? 1), 0);
  const live = openCount === 0 && !done && !checking;
  const counted = !title && openCount > 0;
  const stepsOpen = openCount === 1 ? '1 step open' : `${openCount} steps open`;
  const words = checking ? 'Checking' : short ?? (openCount > 0 ? `${openCount} open` : '');
  /* \u00a0 is a space that does not break: the number never stands alone at the end of a line */
  const headline = counted ? `Not yet. ${openCount}\u00a0${openCount === 1 ? 'step is' : 'steps are'} open.` : title ?? 'Nothing is open.';
  /* the name for a screen reader: "Send bill, not yet possible, 2 steps open" */
  let name = `${label}, not yet possible, ${stepsOpen}`;
  if (checking || short) name = `${label}, ${words.toLowerCase()}`;
  if (live) name = label;
  /* a screen reader says this line once, each time it changes. While the answer is closed there is nothing to say */
  const said = counted ? `${stepsOpen}.` : headline;
  const news = checking ? 'Checking.' : open ? said : '';

  /* a double click counts once: its second press must not close what the first one has opened */
  function press(event: MouseEvent) {
    if (event.detail > 1) return;
    if (live) onGo();
    else if (!checking) onOpen(!open);
  }

  /* what had the focus goes away with the answer, so the button gets it. A page around it does not jump */
  function close() {
    onOpen(false);
    button.current?.focus({ preventScroll: true });
    button.current?.scrollIntoView({ block: 'nearest' });
  }

  /* Escape closes. The arrow keys walk from the button through the lines, and the page must not scroll with them */
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [button.current!, ...root.current!.querySelectorAll<HTMLElement>('[data-line]')];
    let here = stops.findIndex((stop) => stop.contains(document.activeElement));
    if (here < 0) here = stops.length; // on "Check again", after the last line
    stops[here + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
  }

  return (
    <div ref={root} className="ab" data-open={open || undefined} data-live={live || undefined} data-up={up || undefined} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        className="ab-button"
        aria-label={name}
        aria-expanded={live ? undefined : open}
        aria-controls={open ? answerId : undefined}
        onClick={press}
      >
        <span className="ab-label">{label}</span>
        {words && <span className="ab-short" data-keep={short}>{words}</span>}
      </button>
      {open && (
        <div id={answerId} className="ab-answer" role="region" aria-label={`${label}, the answer`}>
          <h3 className="ab-title">{headline}</h3>
          {lead && <p className="ab-lead">{lead}</p>}
          {up && <button type="button" className="ab-close" onClick={close}>Close</button>}
          {counted && <p className="ab-caps" aria-hidden="true"><span>What is open</span><span>Who can do it</span></p>}
          {reasons.length > 0 && <ul>{reasons.map((reason) => <Line key={reason.id} reason={reason} />)}</ul>}
          {children}
        </div>
      )}
      <p className="ab-news" role="status">{news}</p>
    </div>
  );
}

/** one line of the answer. It can take the focus, so that the arrow keys have a place to stand */
function Line({ reason }: { reason: Reason }) {
  const { what, where, who, team, view, ask, asked, done, below } = reason;
  return (
    <li className="ab-line" data-line={reason.id} data-done={done ? '' : undefined} tabIndex={-1}>
      <div className="ab-row">
        <p className="ab-what"><b>{what}</b><span>{where}</span></p>
        <p className="ab-who"><b>{who}</b>{team && <span>{team}</span>}</p>
        <p className="ab-do">
          {done && <span className="ab-said">{done}</span>}
          {!done && view && <button type="button" aria-label={`View, ${what}`} onClick={view}>View</button>}
          {!done && asked && <span className="ab-said">{asked}</span>}
          {!done && !asked && ask && <button type="button" aria-label={`Ask, ${what}`} onClick={ask}>Ask</button>}
        </p>
      </div>
      {below}
    </li>
  );
}
