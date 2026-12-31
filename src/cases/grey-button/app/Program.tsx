import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { Link } from '../../../lib/router';
import { onOpenOrder } from './api';
import { Clerk } from './Clerk';
import type { Role } from './data';
import { moveFocus } from './focus';
import { useNarrow } from './narrow';
import { Administrator, Purchasing, Technician } from './Others';
import { answerNow, isAsked, reduce, start, type Action, type State } from './state';
import { billWord } from './words';
import './program.css';

/* The program that really runs: work software of a service firm. A repair is
   finished, the bill can't go out, and the button says why.

   The frame holds the program. Outside the frame stands the one thing that is
   not part of it: the switch that lets the visitor be one of four people. */

const ROLES: [Role, string][] = [
  ['clerk', 'Office'],
  ['technician', 'Technician'],
  ['purchasing', 'Purchasing'],
  ['administrator', 'Administrator'],
];
/** how a change of the person is read aloud: "You are the technician." */
const ROLE_SPOKEN: Record<Role, string> = {
  clerk: 'in the office',
  technician: 'the technician',
  purchasing: 'purchasing',
  administrator: 'the administrator',
};
/** "Check again" takes this long, so that "Checking" can be read */
const CHECK_TAKES = 700;

export default function Program({ full = false }: { full?: boolean }) {
  const [state, dispatch] = useReducer(reduce, undefined, start);
  const narrow = useNarrow();
  const frame = useRef<HTMLDivElement>(null);

  /* the page around the program can ask for an order */
  useEffect(() => onOpenOrder((id, withAnswer) => dispatch({ type: 'choose order', id, withAnswer })), []);

  /* "Check again" takes a moment */
  useEffect(() => {
    if (!state.checking) return;
    const timer = setTimeout(() => dispatch({ type: 'checked' }), CHECK_TAKES);
    return () => clearTimeout(timer);
  }, [state.checking]);

  /* where the visitor lands when a button outside or a back line was pressed: on the big button. If the clerk
     was in the middle of an address, in its field. If the phone shows the list, on the chosen order */
  function focusTheButton() {
    requestAnimationFrame(() => {
      const spots = ['.ab-button', '.gb-customer input', '.gb-list [aria-selected="true"]'];
      const found = spots.map((spot) => frame.current?.querySelector<HTMLElement>(spot));
      moveFocus(found.find((element) => element));
    });
  }
  function backToClerk() {
    dispatch({ type: 'be', role: 'clerk' });
    focusTheButton();
  }
  function startAgain() {
    dispatch({ type: 'start again' });
    focusTheButton();
  }

  const others = { state, dispatch, back: backToClerk };
  return (
    <div className="gb" data-full={full || undefined} data-narrow={narrow || undefined}>
      <div className="gb-outside">
        <RoleSwitch state={state} dispatch={dispatch} />
        <p className="gb-outside-end">
          {!state.fresh && <button type="button" className="gb-again" onClick={startAgain}>Start again</button>}
          {full && <Link href="/case/grey-button" className="gb-part">{!narrow && 'Part of the project '}<u>Why is this button grey?</u></Link>}
        </p>
      </div>
      <div ref={frame} className="gb-frame">
        {state.role === 'clerk' && <Clerk state={state} dispatch={dispatch} narrow={narrow} />}
        {state.role === 'technician' && <Technician {...others} />}
        {state.role === 'purchasing' && <Purchasing {...others} />}
        {state.role === 'administrator' && <Administrator {...others} />}
      </div>
      <RoleNews state={state} />
    </div>
  );
}

/** "You are: Office, Technician, Purchasing, Administrator". A dot shows who has been asked */
function RoleSwitch({ state, dispatch }: { state: State; dispatch: (action: Action) => void }) {
  const labelId = useId();
  const name = useId();
  return (
    <div className="gb-switch" role="radiogroup" aria-labelledby={labelId}>
      <span id={labelId} className="gb-switch-label">You are:</span>
      <span className="gb-switch-row">
        {ROLES.map(([role, label]) => (
          <label key={role}>
            <input type="radio" name={name} checked={state.role === role} onChange={() => dispatch({ type: 'be', role })} />
            <span>
              {label}
              {isAsked(state, role) && <i><span className="gb-hide">, has been asked</span></i>}
            </span>
          </label>
        ))}
      </span>
    </div>
  );
}

/** a change of the person is said once, politely, for those who don't see the screen change. The component remembers
    who it was before. Only when that is somebody else now, it writes a new sentence */
function RoleNews({ state }: { state: State }) {
  const [roleBefore, setRoleBefore] = useState(state.role);
  const [news, setNews] = useState('');
  if (state.role !== roleBefore) {
    const youAre = `You are ${ROLE_SPOKEN[state.role]}.`;
    const order = `Order ${state.order}, ${billWord(answerNow(state)).toLowerCase()}.`;
    setRoleBefore(state.role);
    setNews(state.role === 'clerk' ? `${youAre} ${order}` : youAre);
  }
  return <p className="gb-hide" role="status">{news}</p>;
}
