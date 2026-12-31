import { useEffect, useRef, useState, type RefObject } from 'react';
import { hhmm } from './clock';
import { orderById, ordersWaitingFor, type Region } from './data';
import { moveFocus } from './focus';
import { CUSTOMERS } from './orders';
import { notesFor, type Action, type Note, type State } from './state';

/* The three other people. Each has a small screen of their own that is
   complete: what they were asked, the paper it is about, and what they can do.
   What they do changes the same facts the clerk's button reads. */

interface Props {
  state: State;
  dispatch: (action: Action) => void;
  /** "Back to the clerk" */
  back: () => void;
}

/* In all three, the line that says how things stand is a role="status": a
   screen reader reads it when it changes. */

/** the papers of this story */
const MY_REPORT = 5002;
const VAN_REQUEST = 3107;
const REGIONS: Region[] = ['North', 'East', 'South', 'West'];

/** the notes somebody has got from the clerk. If the papers lie with somebody else, the answer stands under the note */
function Notes({ notes }: { notes: Note[] }) {
  return (
    <>
      {notes.map((note) => (
        <aside key={note.step + note.order} className="gb-got">
          <p>From Customer service North, {hhmm(note.at)}</p>
          <p>{note.text}</p>
          {note.passedOn && <p className="gb-got-answer">{note.passedOn}</p>}
        </aside>
      ))}
    </>
  );
}

/** after the step is done, one line leads back */
function BackLine({ back, button }: { back: () => void; button: RefObject<HTMLButtonElement | null> }) {
  return (
    <p className="gb-back-line">
      <button ref={button} type="button" className="gb-link" onClick={back}>Back to the clerk</button>
    </p>
  );
}

/** the button that was pressed goes away with the press. The focus moves on to "Back to the clerk". The deeds are
    counted, because there can be two: purchasing may keep the request first and cancel it later */
function useFocusOnBack() {
  const backButton = useRef<HTMLButtonElement>(null);
  const [deeds, setDeeds] = useState(0);
  useEffect(() => {
    if (deeds > 0) moveFocus(backButton.current);
  }, [deeds]);
  return { backButton, didIt: () => setDeeds((count) => count + 1) };
}

/** the technician works on a phone: one work report, one button */
export function Technician({ state, dispatch, back }: Props) {
  const { backButton, didIt } = useFocusOnBack();
  const order = orderById('40017')!;
  const work = order.items.find((item) => item.report === MY_REPORT)!;
  const isOpen = state.world.openReports.includes(MY_REPORT);
  const doneAt = state.world.doneAt[`report ${MY_REPORT}`];

  return (
    <div className="gb-other gb-technician">
      <div className="gb-device">
        <header className="gb-bar">
          <strong>My work reports</strong>
          <p><span>Example data</span></p>
        </header>
        <div className="gb-scroll">
          <Notes notes={notesFor(state, 'technician')} />
          <article className="gb-paper">
            <h2>Work report {MY_REPORT}</h2>
            <p className="gb-paper-state" role="status" data-open={isOpen || undefined}>{isOpen ? 'Not completed' : `Completed at ${hhmm(doneAt!)}`}</p>
            <dl className="gb-fields">
              <div><dt>Order</dt><dd>{order.id}, {CUSTOMERS[order.customer]!.name}</dd></div>
              <div><dt>Work</dt><dd>{work.text}</dd></div>
              <div><dt>Time</dt><dd>{work.quantity} {work.unit}</dd></div>
              <div><dt>Team</dt><dd>Field service {order.region}</dd></div>
              <div><dt>Work done</dt><dd>{order.workDone}</dd></div>
            </dl>
            {isOpen ? (
              <button
                type="button"
                className="gb-solid gb-wide"
                onClick={() => {
                  dispatch({ type: 'complete report', report: MY_REPORT });
                  didIt();
                }}
              >
                Complete the report
              </button>
            ) : (
              <BackLine back={back} button={backButton} />
            )}
          </article>
        </div>
      </div>
    </div>
  );
}

/** purchasing decides about the request. The program only offers */
export function Purchasing({ state, dispatch, back }: Props) {
  const { backButton, didIt } = useFocusOnBack();
  const order = orderById('40017')!;
  const part = order.items.find((item) => item.request === VAN_REQUEST)!;
  const isOpen = state.world.openRequests.includes(VAN_REQUEST);
  const isKept = state.world.keptRequests.includes(VAN_REQUEST);
  const doneAt = state.world.doneAt[`request ${VAN_REQUEST}`];
  const airport = orderById('40028')!;
  const alsoOpen = airport.items.filter((item) => item.request !== undefined && state.world.openRequests.includes(item.request));

  let stateWord = 'Still open';
  if (!isOpen) stateWord = `Cancelled at ${hhmm(doneAt!)}`;
  else if (isKept) stateWord = 'Still open, you keep it';

  const cancel = () => {
    dispatch({ type: 'cancel request', request: VAN_REQUEST });
    didIt();
  };
  const keep = () => {
    dispatch({ type: 'keep request', request: VAN_REQUEST });
    didIt();
  };

  return (
    <div className="gb-other">
      <header className="gb-bar">
        <strong>Purchase requests</strong>
        <p><span>Example data</span><span>Purchasing, spare parts</span></p>
      </header>
      <div className="gb-scroll">
        <div className="gb-column">
          <Notes notes={notesFor(state, 'purchasing')} />
          <article className="gb-paper">
            <h2>Purchase request {VAN_REQUEST}</h2>
            <p className="gb-paper-state" role="status" data-open={isOpen || undefined}>{stateWord}</p>
            <dl className="gb-fields">
              <div><dt>Part</dt><dd>{part.text}, {part.quantity} {part.unit}</dd></div>
              <div><dt>For</dt><dd>Order {order.id}, {CUSTOMERS[order.customer]!.name}, item {part.no}</dd></div>
              <div><dt>Requested</dt><dd>8 Dec 2026</dd></div>
            </dl>
            {isOpen && (
              <div className="gb-offer">
                <p>The part came from the van, so this request is no longer needed.</p>
                {isKept && <p>The bill for order {order.id} still waits for it.</p>}
                <p className="gb-offer-do">
                  <button type="button" className="gb-edge" onClick={cancel}>Cancel the request</button>
                  {!isKept && <button type="button" className="gb-edge" onClick={keep}>Keep it</button>}
                </p>
              </div>
            )}
            {(!isOpen || isKept) && <BackLine back={back} button={backButton} />}
          </article>
          <h3>Also open</h3>
          <ul className="gb-also">
            {alsoOpen.map((item) => (
              <li key={item.request}>
                <b>{item.request}</b>
                <span>{item.text}, {item.quantity} {item.unit}</span>
                <span>Order {airport.id}, {CUSTOMERS[airport.customer]!.name}, item {item.no}</span>
                <span>With {airport.papersLieWith!.purchasing}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** the administrator has the switch the clerk can't reach */
export function Administrator({ state, dispatch, back }: Props) {
  const { backButton, didIt } = useFocusOnBack();
  const switchedOnToday = REGIONS.some((region) => state.world.doneAt[`region ${region}`] !== undefined);

  return (
    <div className="gb-other">
      <header className="gb-bar">
        <strong>Settings</strong>
        <p><span>Example data</span><span>Administrator</span></p>
      </header>
      <div className="gb-scroll">
        <div className="gb-column">
          <Notes notes={notesFor(state, 'administrator')} />
          <article className="gb-paper">
            <h2>Regions</h2>
            <p className="gb-paper-state">Sending bills can be switched on for each region.</p>
            <table className="gb-regions">
              <thead>
                <tr>
                  <th>Region</th>
                  <th>Sending bills</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {REGIONS.map((region) => {
                  const isOn = state.world.billingOn.includes(region);
                  const since = state.world.doneAt[`region ${region}`];
                  return (
                    <tr key={region}>
                      <td>
                        {region}
                        {ordersWaitingFor(state.world, region).map((order) => (
                          <small key={order.id}>Order {order.id}, {CUSTOMERS[order.customer]!.name}, waits for this.</small>
                        ))}
                      </td>
                      <td data-open={!isOn || undefined}><span role="status">{isOn ? (since === undefined ? 'On' : `On since ${hhmm(since)}`) : 'Off'}</span></td>
                      <td>
                        {!isOn && (
                          <button
                            type="button"
                            className="gb-edge"
                            aria-label={`Switch on sending bills for Region ${region}`}
                            onClick={() => {
                              dispatch({ type: 'switch on', region });
                              didIt();
                            }}
                          >
                            Switch on
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {switchedOnToday && <BackLine back={back} button={backButton} />}
          </article>
        </div>
      </div>
    </div>
  );
}
