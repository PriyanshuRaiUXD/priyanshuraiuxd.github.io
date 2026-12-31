import type { KeyboardEvent, MouseEvent } from 'react';
import { itemIsCompleted, netOf, type Item, type Order, type Step, type World } from './data';
import { moveFocus, walkWithArrows } from './focus';
import { answerNow, chosenOrder, linesNow, type Action, type State } from './state';
import { money, whoName } from './words';

/* The items of an order: a table on the desk, a list on the phone. While the
   answer of the button is showing, the rows it talks about carry a blue line.
   In these rows, and in the chosen one, the word of an open paper is blue.
   "View" goes one step further: it leads to one row and frames the paper. */

interface Props {
  state: State;
  dispatch: (action: Action) => void;
}

/** the numbers of the rows that an open step points to */
function markedRows(state: State): Set<number> {
  if (!state.answerOpen) return new Set();
  const open = linesNow(state).filter((line) => line.doneAt === undefined);
  return new Set(open.flatMap((line) => line.items));
}

/** where "View" has led: is it this row, and which of its papers is meant? The row keeps its blue line, also when the
    answer has closed. A paper that is no longer open loses its frame */
function viewedIn(state: State, item: Item) {
  const isViewed = state.viewed !== null && state.item === item.no;
  return { isViewed, viewedReport: isViewed && state.viewed === 'report', viewedRequest: isViewed && state.viewed === 'request' };
}

/** the papers of one item in words: "5002" and "Not completed" */
function papersOf(world: World, item: Item) {
  const reportOpen = world.openReports.includes(item.report);
  const requestOpen = item.request !== undefined && world.openRequests.includes(item.request);
  return {
    reportOpen,
    reportWord: reportOpen ? 'Not completed' : 'Completed',
    requestOpen,
    requestWord: requestOpen ? 'Still open' : 'Cancelled',
    stateWord: itemIsCompleted(world, item) ? 'Completed' : 'In progress',
  };
}

function ItemsHead({ order, state, dispatch }: Props & { order: Order }) {
  /* the button goes away with the press, so the focus moves to the head of the table that comes */
  function backToItems(event: MouseEvent<HTMLElement>) {
    const screen = event.currentTarget.closest('.gb-pane, .gb-phone');
    dispatch({ type: 'show items' });
    requestAnimationFrame(() => moveFocus(screen?.querySelector<HTMLElement>('.gb-items h3')));
  }

  if (state.table === 'steps') {
    const open = answerNow(state);
    const count = open.kind === 'steps' ? open.steps.filter((step) => step.doneAt === undefined).length : 0;
    return (
      <h3 tabIndex={-1}>
        Open steps<span>{count}</span>
        <button type="button" className="gb-link" onClick={backToItems}>Back to the {order.items.length} items</button>
      </h3>
    );
  }
  return <h3 tabIndex={-1}>Items<span>{order.items.length}</span></h3>;
}

export function ItemTable({ state, dispatch }: Props) {
  const order = chosenOrder(state);
  const marked = markedRows(state);
  /* one stop for Tab: the chosen row, or the first one */
  const tabStop = state.item ?? order.items[0]!.no;

  function onKeyDown(event: KeyboardEvent<HTMLTableSectionElement>) {
    walkWithArrows(event, 'tr[data-item]');
    const row = (event.target as HTMLElement).closest<HTMLElement>('tr[data-item]');
    if (row && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      dispatch({ type: 'choose item', no: Number(row.dataset.item) });
    }
  }

  if (state.table === 'steps') return <StepTable state={state} dispatch={dispatch} />;

  return (
    <section className="gb-items">
      <ItemsHead order={order} state={state} dispatch={dispatch} />
      <table role="grid" aria-label={`Items of order ${order.id}`}>
        <thead>
          <tr>
            <th>Item</th>
            <th>Description</th>
            <th>Type</th>
            <th className="gb-num">Qty</th>
            <th className="gb-col-unit">Unit</th>
            <th className="gb-num">EUR</th>
            <th>Work report</th>
            <th>Purchase request</th>
            <th className="gb-col-state">State</th>
          </tr>
        </thead>
        <tbody onKeyDown={onKeyDown}>
          {order.items.map((item) => {
            const papers = papersOf(state.world, item);
            const { isViewed, viewedReport, viewedRequest } = viewedIn(state, item);
            const isMarked = isViewed || marked.has(item.no);
            const isChosen = state.item === item.no;
            const isBlue = isMarked || isChosen;
            return (
              <tr
                key={item.no}
                data-item={item.no}
                data-marked={isMarked || undefined}
                aria-selected={isChosen}
                tabIndex={item.no === tabStop ? 0 : -1}
                onClick={() => dispatch({ type: 'choose item', no: item.no })}
              >
                <td>{item.no}</td>
                <td className="gb-col-text">{item.text}{item.partOf && <span> (part of {item.partOf})</span>}</td>
                <td>{item.type}</td>
                <td className="gb-num">{item.quantity}<span className="gb-when-tight"> {item.unit}</span></td>
                <td className="gb-col-unit">{item.unit}</td>
                <td className="gb-num">{money(item.net)}</td>
                <td>
                  <Paper no={item.report} word={papers.reportWord} isBlue={isBlue && papers.reportOpen} isViewed={viewedReport && papers.reportOpen} />
                </td>
                <td>
                  {item.request === undefined && <span>none</span>}
                  {item.request !== undefined && (
                    <Paper no={item.request} word={papers.requestWord} isBlue={isBlue && papers.requestOpen} isViewed={viewedRequest && papers.requestOpen} />
                  )}
                </td>
                <td className="gb-col-state">{papers.stateWord}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td />
            <td />
            <td />
            <td className="gb-num"><span className="gb-when-tight">Total</span></td>
            <td className="gb-col-unit">Total</td>
            <td className="gb-num">{money(netOf(order))}</td>
            <td />
            <td />
            <td className="gb-col-state" />
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

interface PaperProps {
  /** what kind of paper it is. In the table the head of the column says that already */
  label?: string;
  no: number;
  word: string;
  isBlue: boolean;
  isViewed: boolean;
}

/** a paper of an item: its number, and how it stands. The frame around it says: this is the one "View" was about */
function Paper({ label, no, word, isBlue, isViewed }: PaperProps) {
  return (
    <span className="gb-paper-no" data-viewed={isViewed || undefined}>
      {label} {no} <i data-open={isBlue || undefined}>{word}</i>
    </span>
  );
}

/** on the phone a table with nine columns can't be read. Each item gets three short lines */
export function ItemCards({ state, dispatch }: Props) {
  const order = chosenOrder(state);
  const marked = markedRows(state);

  if (state.table === 'steps') return <StepTable state={state} dispatch={dispatch} />;

  return (
    <section className="gb-items">
      <ItemsHead order={order} state={state} dispatch={dispatch} />
      <ul className="gb-cards">
        {order.items.map((item) => {
          const papers = papersOf(state.world, item);
          const { isViewed, viewedReport, viewedRequest } = viewedIn(state, item);
          const isMarked = isViewed || marked.has(item.no);
          const isChosen = state.item === item.no;
          const isBlue = isMarked || isChosen;
          return (
            <li key={item.no} data-item={item.no} data-marked={isMarked || undefined}>
              <button type="button" aria-pressed={isChosen} onClick={() => dispatch({ type: 'choose item', no: item.no })}>
                <span className="gb-card-top"><b>{item.no}</b><b>{item.text}</b><b className="gb-num">{money(item.net)}</b></span>
                <span>{item.type}, {item.quantity} {item.unit}{item.partOf && `, part of ${item.partOf}`}</span>
                <span>
                  <Paper label="Work report" no={item.report} word={papers.reportWord} isBlue={isBlue && papers.reportOpen} isViewed={viewedReport && papers.reportOpen} />
                </span>
                {item.request !== undefined && (
                  <span>
                    <Paper label="Purchase request" no={item.request} word={papers.requestWord} isBlue={isBlue && papers.requestOpen} isViewed={viewedRequest && papers.requestOpen} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="gb-cards-total"><span>Total</span><b className="gb-num">{money(netOf(order))} EUR</b></p>
    </section>
  );
}

/** "Show all 19 in the table": every single open step of an order that has too many for the answer */
function StepTable({ state, dispatch }: Props) {
  const order = chosenOrder(state);
  const answer = answerNow(state);
  const open: Step[] = answer.kind === 'steps' ? answer.steps.filter((step) => step.doneAt === undefined) : [];
  return (
    <section className="gb-items">
      <ItemsHead order={order} state={state} dispatch={dispatch} />
      <table className="gb-steps" aria-label={`Open steps of order ${order.id}`}>
        <thead>
          <tr>
            <th>What is open</th>
            <th>Where</th>
            <th>Who can do it</th>
          </tr>
        </thead>
        <tbody>
          {open.map((step) => (
            <tr key={step.id}>
              <td>{step.what}</td>
              <td>{step.where}</td>
              <td>{whoName(step.who)}{step.team && <span>, {step.team}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
