import { useEffect, useReducer } from 'react';
import { Answer } from './app/Answer';
import { useNarrow } from './app/narrow';
import { reduce, start, type State } from './app/state';
import './app/program.css';

/* WHAT THE BUTTON SAYS THEN. The real button of the program with one order chosen and its answer open, under
   the row of the count that was pressed. It is alive: "Ask" writes the note, "Check again" checks, and a second
   press closes the answer. Only "View" has no place to lead to here, so it leads up to the program.
   It wears two classes of the program: `gb` for its small buttons and the note, `gb-states` for an answer that
   stands in the page under its button and does not float over it. */

/** the program as the clerk, this order chosen, the button pressed */
const pressed = (order: string): State => reduce(start(), { type: 'choose order', id: order, withAnswer: true });
/** "Check again" takes this long, as in the program */
const CHECK_TAKES = 700;

export function WhoSays({ order, onView }: { order: string; /** "View" was pressed: the place lies in the program */ onView: () => void }) {
  const [state, dispatch] = useReducer(reduce, order, pressed), narrow = useNarrow();
  useEffect(() => {
    if (!state.checking) return;
    const timer = setTimeout(() => dispatch({ type: 'checked' }), CHECK_TAKES);
    return () => clearTimeout(timer);
  }, [state.checking]);
  return (
    <div className="gb gb-states g-says" data-narrow={narrow || undefined} data-screen="answer">
      <figure data-open={state.answerOpen || undefined}>
        <div className="gb-state"><Answer state={state} dispatch={dispatch} up={narrow} onView={onView} /></div>
      </figure>
    </div>
  );
}
