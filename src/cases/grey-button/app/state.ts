/* The whole state of the program in one place: one object, and one function
   that makes the next object from the last one and what happened. No React
   here. `node state.test.mjs` walks through all of it. */

import { clockTime } from './clock';
import { answerOf, isFree, linesOf, nextBillNumber, netOf, orderById, stockOf, waitsForBill } from './data';
import type { Answer, Bill, Order, Region, Role, Step, Who, World } from './data';
import { startWorld, ORDERS, TRIES_UNTIL_ANSWER } from './orders';
import { canAsk, noteFor } from './words';

/** a note the clerk has sent */
export interface Note {
  step: string;
  order: string;
  to: Who;
  toName: string;
  text: string;
  /** the answer, when the papers lie with somebody else and the note was passed on */
  passedOn?: string;
  at: number;
  /** the one who was asked has seen it */
  seen: boolean;
}

export interface State {
  world: World;
  /** the time in the program, in minutes since midnight. It is made up and only moves when something happens */
  clock: number;
  /** who the visitor is right now */
  role: Role;
  /** the order the clerk looks at */
  order: string;
  /** what the clerk's screen shows. On the phone, list and order take turns. On the desk the list is always there */
  place: 'list' | 'order' | 'customer';
  /** the answer under the button is showing */
  answerOpen: boolean;
  /** "Check again" is running */
  checking: boolean;
  /** when the answer was last checked */
  checkedAt: number;
  /** the step whose note is ready and not sent */
  draft: string | null;
  notes: Note[];
  /** the chosen row of the item table */
  item: number | null;
  /** the kind of step "View" has led to. The chosen row marks the paper it is about. Null when the row was chosen by hand */
  viewed: Step['kind'] | null;
  /** the table shows the items, or every open step of an order that has too many */
  table: 'items' | 'steps';
  /** what "Check stock" said last */
  stockSaid: string | null;
  /** nothing has happened yet. "Start again" shows once this is false */
  fresh: boolean;
}

export type Action =
  | { type: 'choose order'; id: string; withAnswer?: boolean }
  | { type: 'go'; place: 'list' | 'order' }
  | { type: 'press' }
  | { type: 'close' }
  | { type: 'check again' }
  | { type: 'checked' }
  | { type: 'view'; step: string }
  | { type: 'ask'; step: string }
  | { type: 'send' }
  | { type: 'close note' }
  | { type: 'choose item'; no: number }
  | { type: 'check stock'; item?: number }
  | { type: 'show steps' }
  | { type: 'show items' }
  | { type: 'save address'; customer: number; address: string }
  | { type: 'be'; role: Role }
  | { type: 'complete report'; report: number }
  | { type: 'cancel request'; request: number }
  | { type: 'keep request'; request: number }
  | { type: 'switch on'; region: Region }
  | { type: 'sent elsewhere'; id: string; at: number }
  | { type: 'start again' };

const START_ORDER = '40017';
const START_TIME = clockTime(9, 42);
/** the others are not at their desks at once: the first of them answers at this time */
const FIRST_ANSWER = clockTime(10, 15);

export function start(): State {
  return {
    world: startWorld(),
    clock: START_TIME,
    role: 'clerk',
    order: START_ORDER,
    place: 'order',
    answerOpen: false,
    checking: false,
    checkedAt: START_TIME,
    draft: null,
    notes: [],
    item: null,
    viewed: null,
    table: 'items',
    stockSaid: null,
    fresh: true,
  };
}

/** time passes: a few minutes, and never before a given moment */
function later(clock: number, minutes: number, notBefore = 0): number {
  return Math.max(clock + minutes, notBefore);
}

/** the facts after a step was done: what has changed, and the time, noted under the id of the step */
function stepDone(world: World, stepId: string, at: number, changed: Partial<World>): World {
  return { ...world, ...changed, doneAt: { ...world.doneAt, [stepId]: at } };
}

/* ── questions about a state ─────────────────────────────────────────────── */

export function chosenOrder(state: State): Order {
  return orderById(state.order)!;
}

/** what the button says about the chosen order */
export function answerNow(state: State): Answer {
  return answerOf(state.world, chosenOrder(state));
}

/** the lines of an answer. An order whose bill is out has none */
export function linesNow(state: State): Step[] {
  const answer = answerNow(state);
  return answer.kind === 'sent' ? [] : linesOf(answer.steps);
}

/** the head of the list: how many orders, how many wait, and how much money waits with them */
export function totals(world: World): { orders: number; waiting: number; waitingNet: number } {
  const waiting = ORDERS.filter((order) => waitsForBill(answerOf(world, order)));
  return { orders: ORDERS.length, waiting: waiting.length, waitingNet: waiting.reduce((sum, order) => sum + netOf(order), 0) };
}

/** the notes somebody has got, newest last */
export function notesFor(state: State, role: Role): Note[] {
  return state.notes.filter((note) => note.to === role);
}

/** the dot on the switch: true while somebody has been asked and has not done it yet. A note that was passed on
    needs nothing more from them, so there the dot goes as soon as they have seen it */
export function isAsked(state: State, role: Role): boolean {
  return notesFor(state, role).some((note) => {
    const isDone = state.world.doneAt[note.step] !== undefined;
    return note.passedOn ? !note.seen : !isDone;
  });
}

/** the note that was sent for a step of an order, if any */
export function noteOf(state: State, order: string, step: string): Note | undefined {
  return state.notes.find((note) => note.order === order && note.step === step);
}

/* ── what happens ────────────────────────────────────────────────────────── */

export function reduce(state: State, action: Action): State {
  if (action.type === 'start again') return start();
  const next = change(state, action);
  return next === state ? state : { ...next, fresh: false };
}

function change(state: State, action: Action): State {
  const world = state.world;
  switch (action.type) {
    /* a press in the list, or the page around the program asks for an order (api.ts) */
    case 'choose order': {
      if (!orderById(action.id)) return state;
      const answerOpen = action.withAnswer ?? false;
      /* a new order starts clean: nothing chosen, nothing half done */
      const clean = { checking: false, draft: null, item: null, viewed: null, table: 'items', stockSaid: null } as const;
      return { ...state, ...clean, role: 'clerk', order: action.id, place: 'order', answerOpen, checkedAt: state.clock };
    }

    case 'go':
      return { ...state, place: action.place, answerOpen: action.place === 'order' && state.answerOpen, draft: null };

    /* the button. Blocked: it opens and closes its answer. Free: it sends the bill */
    case 'press': {
      if (state.checking) return state;
      if (isFree(answerNow(state))) return sendBill(state);
      if (state.answerOpen) return { ...state, answerOpen: false, draft: null };
      return { ...state, answerOpen: true, checkedAt: state.clock };
    }

    case 'close':
      return state.answerOpen ? { ...state, answerOpen: false, draft: null } : state;

    /* looking again takes a moment. The screen sends 'checked' when the moment is over */
    case 'check again':
      return state.checking ? state : { ...state, checking: true, draft: null };

    case 'checked': {
      if (!state.checking) return state;
      const at = later(state.clock, 1);
      const region = chosenOrder(state).region;
      let after = world;
      /* the silent stock system is asked again. At the second try it answers */
      if (world.silentWarehouse === region) {
        const stockTries = world.stockTries + 1;
        after = { ...world, stockTries };
        if (stockTries >= TRIES_UNTIL_ANSWER) after = stepDone(after, `stock ${region}`, at, { silentWarehouse: null });
      }
      return { ...state, world: after, clock: at, checkedAt: at, checking: false };
    }

    /* "View" leads to the place: the customer for an address, a row of the table for everything else */
    case 'view': {
      const line = linesNow(state).find((step) => step.id === action.step);
      if (!line) return state;
      if (line.kind === 'address') return { ...state, place: 'customer', draft: null };
      return { ...state, item: line.items[0] ?? null, viewed: line.kind, table: 'items', stockSaid: null };
    }

    case 'ask': {
      const line = linesNow(state).find((step) => step.id === action.step);
      if (!line || !canAsk(line) || noteOf(state, state.order, line.id)) return state;
      return { ...state, draft: line.id };
    }

    case 'send': {
      const line = linesNow(state).find((step) => step.id === state.draft);
      if (!line) return state;
      const at = later(state.clock, 2);
      const note: Note = { ...noteFor(line, chosenOrder(state)), step: line.id, order: state.order, to: line.who, at, seen: false };
      return { ...state, clock: at, draft: null, notes: [...state.notes, note] };
    }

    case 'close note':
      return state.draft === null ? state : { ...state, draft: null };

    case 'choose item':
      return { ...state, item: state.item === action.no ? null : action.no, viewed: null, stockSaid: null };

    case 'check stock': {
      const order = chosenOrder(state);
      const item = order.items.find((candidate) => candidate.no === (action.item ?? state.item));
      if (!item || item.type !== 'Spare part') return state;
      return { ...state, item: item.no, viewed: null, table: 'items', stockSaid: stockOf(world, order, item) };
    }

    /* "Show all 19 in the table": the answer makes room for the table */
    case 'show steps':
      return { ...state, table: 'steps', answerOpen: false, draft: null };

    case 'show items':
      return { ...state, table: 'items' };

    case 'save address': {
      const address = action.address.trim();
      if (address === '') return state;
      const at = later(state.clock, 1);
      const billingAddress = { ...world.billingAddress, [action.customer]: address };
      return { ...state, world: stepDone(world, `address ${action.customer}`, at, { billingAddress }), clock: at, checkedAt: at, place: 'order' };
    }

    /* the visitor becomes somebody else, and sees the notes that lie there. Coming back as the clerk, the answer is fresh */
    case 'be': {
      if (action.role === state.role) return state;
      const notes = state.notes.map((note) => (note.to === action.role ? { ...note, seen: true } : note));
      const checkedAt = action.role === 'clerk' ? state.clock : state.checkedAt;
      return { ...state, role: action.role, notes, draft: null, checkedAt };
    }

    case 'complete report': {
      if (!world.openReports.includes(action.report)) return state;
      const at = later(state.clock, 3, FIRST_ANSWER);
      const openReports = world.openReports.filter((report) => report !== action.report);
      return { ...state, world: stepDone(world, `report ${action.report}`, at, { openReports }), clock: at };
    }

    case 'cancel request': {
      if (!world.openRequests.includes(action.request)) return state;
      const at = later(state.clock, 3, FIRST_ANSWER);
      const openRequests = world.openRequests.filter((request) => request !== action.request);
      return { ...state, world: stepDone(world, `request ${action.request}`, at, { openRequests }), clock: at };
    }

    /* purchasing decides. If they keep the request, it stays open and the bill goes on waiting */
    case 'keep request': {
      const isOpen = world.openRequests.includes(action.request);
      if (!isOpen || world.keptRequests.includes(action.request)) return state;
      const keptRequests = [...world.keptRequests, action.request];
      return { ...state, world: { ...world, keptRequests }, clock: later(state.clock, 3, FIRST_ANSWER) };
    }

    case 'switch on': {
      if (world.billingOn.includes(action.region)) return state;
      const at = later(state.clock, 3, FIRST_ANSWER);
      const billingOn = [...world.billingOn, action.region];
      return { ...state, world: stepDone(world, `region ${action.region}`, at, { billingOn }), clock: at };
    }

    /* a colleague has sent the bill first. Used by the sheet of all states */
    case 'sent elsewhere': {
      if (world.released[action.id]) return state;
      const bill: Bill = { at: action.at, billingRequest: nextBillNumber(world), by: 'colleague' };
      const released = { ...world.released, [action.id]: bill };
      return { ...state, world: { ...world, released }, clock: Math.max(state.clock, action.at) };
    }

    default:
      return state;
  }
}

/** the bill goes out, under the next free number */
function sendBill(state: State): State {
  const at = later(state.clock, 3);
  const bill: Bill = { at, billingRequest: nextBillNumber(state.world), by: 'you' };
  const world: World = { ...state.world, released: { ...state.world.released, [state.order]: bill } };
  return { ...state, world, clock: at, checkedAt: at, answerOpen: true, draft: null };
}
