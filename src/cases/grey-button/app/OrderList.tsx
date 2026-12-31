import { useEffect, useRef, type KeyboardEvent } from 'react';
import { answerOf, netOf, waitsForBill } from './data';
import { showInside, walkWithArrows } from './focus';
import { CUSTOMERS, ORDERS } from './orders';
import { totals, type Action, type State } from './state';
import { billWord, money } from './words';

/* The list of finished orders with its head. The two numbers in the head are
   counted from the orders, so they move when a bill is sent. */

interface Props {
  state: State;
  dispatch: (action: Action) => void;
  /** on the desk the order stands beside the list, so it follows the arrow keys at once */
  beside: boolean;
}

export function OrderList({ state, dispatch, beside }: Props) {
  const { orders, waiting, waitingNet } = totals(state.world);
  const list = useRef<HTMLOListElement>(null);

  /* the page around the program can ask for an order far down in the list. The list follows */
  useEffect(() => {
    const chosen = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (chosen) showInside(chosen);
  }, [state.order]);

  /* the arrow keys walk through the list. Enter and Space choose the order under the focus */
  function onKeyDown(event: KeyboardEvent<HTMLOListElement>) {
    const target = walkWithArrows(event, '[role="option"]');
    if (target && beside) dispatch({ type: 'choose order', id: target.dataset.order! });
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      dispatch({ type: 'choose order', id: (event.target as HTMLElement).dataset.order ?? state.order });
    }
  }

  return (
    <nav className="gb-list" aria-label="Finished orders">
      <header>
        <h2>{orders} orders, work finished</h2>
        <p>{waiting} not billed yet, {money(waitingNet)} EUR</p>
        <p className="gb-list-caps" aria-hidden="true"><span>Order, customer</span><span>Bill, EUR</span></p>
      </header>
      <ol ref={list} role="listbox" aria-label="Finished orders" onKeyDown={onKeyDown}>
        {ORDERS.map((order) => {
          const answer = answerOf(state.world, order);
          const chosen = order.id === state.order;
          return (
            <li
              key={order.id}
              role="option"
              aria-selected={chosen}
              tabIndex={chosen ? 0 : -1}
              data-order={order.id}
              data-waits={waitsForBill(answer) || undefined}
              onClick={() => dispatch({ type: 'choose order', id: order.id })}
            >
              <span className="gb-list-id">{order.id}</span>
              <span className="gb-list-word">{billWord(answer)}</span>
              <span>{CUSTOMERS[order.customer]!.name}</span>
              <span className="gb-num">{money(netOf(order))}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
