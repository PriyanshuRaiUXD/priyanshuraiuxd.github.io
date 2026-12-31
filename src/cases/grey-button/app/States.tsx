import { Answer } from './Answer';
import { clockTime } from './clock';
import { useNarrow } from './narrow';
import { answerNow, reduce, start, type Action, type State } from './state';
import { billWord, titleOf } from './words';
import './program.css';

/* Every state of the button on one sheet, for people who build design
   systems. Nothing here is drawn by hand: each state is reached by sending
   the real program the things that happen, and then shown with the same
   component. The sheet itself can't be pressed. */

/** several things happen, one after the other */
function after(...actions: Action[]): State {
  return actions.reduce(reduce, start());
}

const press: Action = { type: 'press' };
const choose = (id: string): Action => ({ type: 'choose order', id });
/* the visitor becomes the other person, does the step, and comes back as the clerk */
const technicianDoesIt: Action[] = [{ type: 'be', role: 'technician' }, { type: 'complete report', report: 5002 }, { type: 'be', role: 'clerk' }];
const purchasingDoesIt: Action[] = [{ type: 'be', role: 'purchasing' }, { type: 'cancel request', request: 3107 }, { type: 'be', role: 'clerk' }];

const STATES: [name: string, state: State][] = [
  ['At rest', after()],
  ['Open', after(press)],
  ['Checking', after(press, { type: 'check again' })],
  ['One open', after(press, ...technicianDoesIt)],
  ['You can do it', after(choose('40014'), press)],
  ['An administrator can', after(choose('40016'), press)],
  ['Nobody can', after(choose('40012'), press)],
  ['Broken', after(choose('40023'), press)],
  ['Reason not shown', after(choose('40021'), press)],
  ['Too many', after(choose('40028'), press)],
  ['Already sent', after({ type: 'sent elsewhere', id: '40017', at: clockTime(10, 21) }, press)],
  ['Live', after(...technicianDoesIt, ...purchasingDoesIt)],
  ['Sent', after(...technicianDoesIt, ...purchasingDoesIt, press)],
];

const nothing = () => {};

/** a piece that can't be pressed is not read aloud either. So its words are written once more, for screen readers */
function inWords(state: State): string {
  const answer = answerNow(state);
  const button = `The button says: ${state.checking ? 'Checking' : billWord(answer)}.`;
  return state.answerOpen ? `${button} The answer says: ${titleOf(answer)}` : button;
}

export function States() {
  /* on a phone the sheet shows the button as it is on a phone: the answer above it */
  const narrow = useNarrow();
  return (
    <div className="gb-states" data-narrow={narrow || undefined}>
      {STATES.map(([name, state]) => (
        <figure key={name} data-open={state.answerOpen || undefined}>
          <figcaption>{name}</figcaption>
          <p className="gb-hide">{inWords(state)}</p>
          <div className="gb-state" inert>
            <Answer state={state} dispatch={nothing} up={narrow} />
          </div>
        </figure>
      ))}
    </div>
  );
}
