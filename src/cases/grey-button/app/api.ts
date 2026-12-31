/* The door for the page around the program. The page says which order it
   wants to see, and the program shows it, as the clerk:

     import { openOrder } from './app/api';
     openOrder('40023');         the order, at rest
     openOrder('40023', true);   the order with its answer opened

   If the program is not on the screen yet, it shows the order as soon as it is. */

type Listener = (id: string, withAnswer: boolean) => void;

let listener: Listener | null = null;
let waiting: [string, boolean] | null = null;

export function openOrder(id: string, withAnswer = false): void {
  if (listener) listener(id, withAnswer);
  else waiting = [id, withAnswer];
}

/** the program listens here. Returns the function that stops listening */
export function onOpenOrder(next: Listener): () => void {
  listener = next;
  if (waiting) {
    next(...waiting);
    waiting = null;
  }
  return () => {
    if (listener === next) listener = null;
  };
}
