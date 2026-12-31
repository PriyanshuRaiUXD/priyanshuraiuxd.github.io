import { useEffect, useId, useRef, type MouseEvent } from 'react';
import { AnswerButton, type Reason } from './AnswerButton';
import { hhmm } from './clock';
import { netOf, openCount, type Step } from './data';
import { moveFocus, showInside } from './focus';
import { CUSTOMERS } from './orders';
import { answerNow, chosenOrder, linesNow, noteOf, type Action, type State } from './state';
import { billWord, canAsk, doneWord, leadOf, money, noteFor, titleOf, whereNow, whoName } from './words';

/* The button "Send bill" of the chosen order. This file turns the
   state of the program into what AnswerButton wants to hear: a label, the
   reasons, and what stands under them. */

interface Props {
  state: State;
  dispatch: (action: Action) => void;
  /** on the phone the answer rises above the button */
  up?: boolean;
  /** called after "View", so the screen can bring the place into sight */
  onView?: (line: Step) => void;
  /** called after "Show all 19 in the table" */
  onShowAll?: () => void;
}

export function Answer({ state, dispatch, up = false, onView, onShowAll }: Props) {
  const order = chosenOrder(state);
  const answer = answerNow(state);

  const reasons = linesNow(state).map((line): Reason => {
    const note = noteOf(state, order.id, line.id);
    const hasPlace = line.kind === 'address' || line.items.length > 0;
    const view = () => {
      dispatch({ type: 'view', step: line.id });
      onView?.(line);
    };
    return {
      id: line.id,
      what: line.what,
      where: whereNow(line, note !== undefined),
      who: whoName(line.who),
      team: line.team || undefined,
      count: line.count,
      view: hasPlace ? view : undefined,
      ask: canAsk(line) ? () => dispatch({ type: 'ask', step: line.id }) : undefined,
      asked: note ? `Asked at ${hhmm(note.at)}` : undefined,
      done: doneWord(line) || undefined,
      below: <Below state={state} dispatch={dispatch} line={line} />,
    };
  });

  return (
    <AnswerButton
      key={order.id}
      label="Send bill"
      reasons={reasons}
      onGo={() => dispatch({ type: 'press' })}
      open={state.answerOpen}
      onOpen={(open) => dispatch({ type: open ? 'press' : 'close' })}
      title={answer.kind === 'steps' ? undefined : titleOf(answer)}
      lead={leadOf(answer)}
      short={answer.kind === 'steps' ? undefined : billWord(answer)}
      done={answer.kind === 'sent'}
      checking={state.checking}
      up={up}
    >
      <Foot state={state} dispatch={dispatch} onShowAll={onShowAll} />
    </AnswerButton>
  );
}

/** under a line: the note that is ready and not sent, or what purchasing decided */
function Below({ state, dispatch, line }: { state: State; dispatch: (action: Action) => void; line: Step }) {
  if (state.draft === line.id) return <Draft {...noteFor(line, chosenOrder(state))} dispatch={dispatch} />;
  /* no time here: the program never says when a colleague did something, or how long it is taking */
  if (line.isKept && line.doneAt === undefined) return <p className="gb-kept">Purchasing looked at it and keeps it open.</p>;
  return null;
}

/** the note, ready and not sent. It takes the focus when it opens: a screen reader reads it, and "Send" is the next stop.
    Once it has its full height it moves into sight, so that "Send" is never cut off on a small phone */
function Draft({ toName, text, dispatch }: { toName: string; text: string; dispatch: (action: Action) => void }) {
  const note = useRef<HTMLDivElement>(null);
  const textId = useId();
  useEffect(() => moveFocus(note.current), []);

  /* the note goes away with the press, and the button that was pressed with it. So the focus has to move:
     to the line after "Send", and back to "Ask" after "Close" */
  function send(event: MouseEvent<HTMLElement>) {
    const lineElement = event.currentTarget.closest<HTMLElement>('[data-line]');
    dispatch({ type: 'send' });
    requestAnimationFrame(() => moveFocus(lineElement));
  }
  function close(event: MouseEvent<HTMLElement>) {
    const askButton = event.currentTarget.closest('[data-line]')?.querySelector<HTMLElement>('.ab-do button:last-of-type');
    dispatch({ type: 'close note' });
    requestAnimationFrame(() => moveFocus(askButton));
  }

  return (
    <div
      ref={note}
      className="gb-note"
      role="group"
      tabIndex={-1}
      aria-label={`Note to ${toName}, not sent yet`}
      aria-describedby={textId}
      onAnimationEnd={() => note.current && showInside(note.current)}
    >
      <div>
        <p className="gb-note-to"><span>To</span> {toName}</p>
        <p id={textId} className="gb-note-text">{text}</p>
        <p className="gb-note-do">
          <button type="button" className="gb-solid" onClick={send}>Send</button>
          <button type="button" className="gb-edge" onClick={close}>Close</button>
        </p>
      </div>
    </div>
  );
}

/** the last lines of the answer */
function Foot({ state, dispatch, onShowAll }: Pick<Props, 'state' | 'dispatch' | 'onShowAll'>) {
  const order = chosenOrder(state);
  const showAll = () => {
    dispatch({ type: 'show steps' });
    onShowAll?.();
  };
  const answer = answerNow(state);
  const customer = CUSTOMERS[order.customer]!.name;

  if (answer.kind === 'sent') {
    const { at, billingRequest, by } = answer.bill;
    const value = `${money(netOf(order))} EUR`;
    const said = by === 'you' ? `${value} for ${customer}, at ${hhmm(at)}.` : `Bill ${billingRequest}, ${value}.`;
    return <p className="gb-then"><span>{said}</span></p>;
  }
  if (answer.kind === 'never') {
    return <p className="gb-then"><span>To charge it, change the type of item {answer.steps[0]!.items[0]}.</span></p>;
  }

  const open = openCount(answer.steps);
  const time = hhmm(state.checkedAt);
  const stockIsSilent = answer.steps.some((step) => step.kind === 'stock' && step.doneAt === undefined);
  const isGrouped = linesNow(state).some((line) => line.count > 1);
  let said = `Nothing else was open at ${time}.`;
  /* the silent answer must not say how many things are open */
  if (answer.kind === 'secret' || open === 0) said = `Checked at ${time}.`;
  else if (stockIsSilent && state.world.stockTries > 0) said = `Still no answer at ${time}.`;

  return (
    <>
      {isGrouped && (
        <p className="gb-all">
          <button type="button" className="gb-link" onClick={showAll}>Show all {open} in the table</button>
        </p>
      )}
      <p className="gb-then">
        <span>{said}</span>
        <button type="button" className="gb-link" onClick={() => dispatch({ type: 'check again' })}>Check again</button>
      </p>
    </>
  );
}
