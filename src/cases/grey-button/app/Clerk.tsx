import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Answer } from './Answer';
import { CustomerCard } from './Customer';
import type { Step } from './data';
import { ItemCards, ItemTable } from './Items';
import { catchFocus, flash, moveFocus, showAtTop, showInside } from './focus';
import { OrderList } from './OrderList';
import { OrderFields, Trail } from './OrderParts';
import { Says, StockCheck } from './Says';
import { answerNow, chosenOrder, type Action, type State } from './state';

/* What the clerk sees. On the desk: the list on the left, one order on the
   right, the button at the upper right. On the phone: the list, then the
   order, and the button fixed at the lower edge. Same parts, laid out twice. */

interface Props {
  state: State;
  dispatch: (action: Action) => void;
}

export function Clerk({ state, dispatch, narrow }: Props & { narrow: boolean }) {
  return narrow ? <ClerkPhone state={state} dispatch={dispatch} /> : <ClerkDesk state={state} dispatch={dispatch} />;
}

/** the room that "View" leaves between a row and the edge of the screen */
const ROOM = 48;

/** "Show all 19 in the table": the table comes to the top, and its head gets the focus */
function showTable(root: { current: HTMLElement | null }) {
  requestAnimationFrame(() => {
    const table = root.current?.querySelector<HTMLElement>('.gb-items');
    if (!table) return;
    showAtTop(table);
    moveFocus(table.querySelector<HTMLElement>('h3'));
  });
}

/** list, order and customer take turns, and what was pressed goes away with its screen. This is where the focus
    lands: in the list on the chosen order, in an order on its title, and coming back from the customer on the
    button, where the clerk left. The customer has a field that takes the focus by itself */
function useFocusAfterPlace(place: State['place'], root: { current: HTMLElement | null }) {
  const placeBefore = useRef(place);
  useEffect(() => {
    const before = placeBefore.current;
    placeBefore.current = place;
    if (before === place || place === 'customer') return;
    let spot = '.gb-title h2';
    if (place === 'list') spot = '.gb-list [aria-selected="true"]';
    if (before === 'customer') spot = '.ab-button';
    catchFocus(root.current?.querySelector<HTMLElement>(spot));
  }, [place, root]);
}

function Title({ state }: { state: State }) {
  const order = chosenOrder(state);
  const isSent = answerNow(state).kind === 'sent';
  return (
    <div className="gb-title">
      <h2 tabIndex={-1}>Order {order.id} <span>{isSent ? 'Bill sent' : 'Work finished'}</span></h2>
      <p>{order.title}</p>
    </div>
  );
}

function Acts({ state, dispatch }: Props) {
  return (
    <div className="gb-acts">
      <Says label="Edit"><p>Editing is not part of this example.</p></Says>
      <Says label="Add work report"><p>Adding a work report is not part of this example.</p></Says>
      <StockCheck state={state} dispatch={dispatch} />
    </div>
  );
}

function ClerkDesk({ state, dispatch }: Props) {
  const order = chosenOrder(state);
  const pane = useRef<HTMLElement>(null);
  useFocusAfterPlace(state.place, pane);

  /* "View" moves to the row: bring it into sight, let it flash and put the focus on it. In a low window the answer may lie over
     the row. Then the answer closes and makes room */
  function showRow(line: Step) {
    if (line.items.length === 0) return;
    requestAnimationFrame(() => {
      const row = pane.current?.querySelector<HTMLElement>(`[data-item="${line.items[0]}"]`);
      const answer = pane.current?.querySelector('.ab-answer');
      if (!row) return;
      if (answer && answer.getBoundingClientRect().bottom > row.getBoundingClientRect().top) dispatch({ type: 'close' });
      showInside(row, ROOM);
      moveFocus(row);
      flash(row);
    });
  }

  /* after "View" the focus stands in the table while the answer is still open. Escape closes it from there as well */
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !state.answerOpen || state.place !== 'order') return;
    dispatch({ type: 'close' });
    moveFocus(pane.current?.querySelector<HTMLElement>('.ab-button'));
  }

  /* the pane has a key of its own for every order and place, so that it starts at its top and not where the last one
     was scrolled to */
  return (
    <div className="gb-desk">
      <header className="gb-bar">
        <strong>Service orders</strong>
        <p><span>Example data</span><span>Customer service North</span></p>
      </header>
      <OrderList state={state} dispatch={dispatch} beside />
      <section key={`${order.id} ${state.place}`} ref={pane} className="gb-pane" aria-label={`Order ${order.id}`} onKeyDown={onKeyDown}>
        {state.place === 'customer' ? (
          <CustomerCard state={state} dispatch={dispatch} />
        ) : (
          <>
            <div className="gb-top">
              <Title state={state} />
              <Acts state={state} dispatch={dispatch} />
              <Answer state={state} dispatch={dispatch} onView={showRow} onShowAll={() => showTable(pane)} />
            </div>
            <OrderFields world={state.world} order={order} />
            <ItemTable state={state} dispatch={dispatch} />
            <Trail world={state.world} order={order} />
          </>
        )}
      </section>
    </div>
  );
}

function ClerkPhone({ state, dispatch }: Props) {
  const order = chosenOrder(state);
  const screen = useRef<HTMLDivElement>(null);
  useFocusAfterPlace(state.place, screen);

  /* on the phone the answer covers the items, so "View" closes it first and then shows the item */
  function showRow(line: Step) {
    if (line.items.length === 0) return;
    dispatch({ type: 'close' });
    requestAnimationFrame(() => {
      const row = screen.current?.querySelector<HTMLElement>(`[data-item="${line.items[0]}"] button`);
      if (!row) return;
      showInside(row, ROOM);
      moveFocus(row);
      flash(row);
    });
  }

  /* each screen has a key of its own, so that it starts at its top and not where the last one was scrolled to */
  if (state.place === 'list') {
    return (
      <div key="list" ref={screen} className="gb-phone">
        <header className="gb-bar">
          <strong>Service orders</strong>
          <p><span>Example data</span></p>
        </header>
        <div className="gb-scroll">
          <OrderList state={state} dispatch={dispatch} beside={false} />
        </div>
      </div>
    );
  }

  if (state.place === 'customer') {
    return (
      <div key="customer" ref={screen} className="gb-phone">
        <header className="gb-bar">
          <button type="button" className="gb-back" onClick={() => dispatch({ type: 'go', place: 'order' })}>Order {order.id}</button>
          <p><span>Example data</span></p>
        </header>
        <div className="gb-scroll">
          <CustomerCard state={state} dispatch={dispatch} />
        </div>
      </div>
    );
  }

  /* while the answer lies over the order, nothing under it can be pressed or reached: inert */
  return (
    <div key={order.id} ref={screen} className="gb-phone">
      <header className="gb-bar" inert={state.answerOpen}>
        <button type="button" className="gb-back" onClick={() => dispatch({ type: 'go', place: 'list' })}>Orders</button>
        <p><span>Example data</span></p>
      </header>
      <div className="gb-scroll" inert={state.answerOpen}>
        <Title state={state} />
        <OrderFields world={state.world} order={order} />
        <Acts state={state} dispatch={dispatch} />
        <ItemCards state={state} dispatch={dispatch} />
        <Trail world={state.world} order={order} />
      </div>
      {/* a press beside the answer closes it */}
      {state.answerOpen && <div className="gb-scrim" onClick={() => dispatch({ type: 'close' })} />}
      <footer className="gb-foot">
        <Answer state={state} dispatch={dispatch} up onView={showRow} onShowAll={() => showTable(screen)} />
      </footer>
    </div>
  );
}
