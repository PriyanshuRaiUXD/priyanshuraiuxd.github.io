/* The facts of an order, and the rules that decide whether its bill may go
   out. This is where the reasons come from: every sentence the button says
   starts as a rule in stepsOf or answerOf below.

   Nothing in this file knows about React or the screen, so node can run and
   test it. The example orders themselves are in orders.ts. */

import { hhmm } from './clock';
import { CUSTOMERS, IN_STOCK, ORDERS, SECRET_CODE, SILENT_SINCE } from './orders';

export type Role = 'clerk' | 'technician' | 'purchasing' | 'administrator';
/** who can do a step: one of the four, the service desk, or nobody */
export type Who = Role | 'service desk' | 'nobody';
export type Region = 'North' | 'East' | 'South' | 'West';

export interface Item {
  no: number;
  text: string;
  /** a part that belongs to the work of another item */
  partOf?: number;
  type: 'Service' | 'Spare part' | 'Expense' | 'Goodwill';
  quantity: number;
  unit: 'pc' | 'h';
  /** net price of the whole line in cents, so that sums stay exact */
  net: number;
  /** the work report that covers this item */
  report: number;
  /** the purchase request for the part, if one was made */
  request?: number;
  /** the technician took the part from the van instead of waiting for the request */
  fromVan?: true;
}

export interface Order {
  id: string;
  customer: number;
  title: string;
  equipment: string;
  kind: 'Fixed price' | 'Time and material' | 'Goodwill';
  region: Region;
  ordered: string;
  workDone: string;
  customersOrder: string;
  quotation: number;
  items: Item[];
  /** a large order has people of its own: its papers lie with them, and a note is passed on to them */
  papersLieWith?: { technician: string; purchasing: string };
  /** the reason is one the clerk may not see: the answer is the silent one */
  secret?: true;
}

export interface Customer {
  name: string;
  site: string;
}

/** everything that can change while the program runs */
export interface World {
  /** work reports that are not completed yet */
  openReports: number[];
  /** purchase requests that are still open */
  openRequests: number[];
  /** the open requests that purchasing has decided to keep */
  keptRequests: number[];
  /** billing address by customer number. An empty text means it is missing */
  billingAddress: Record<number, string>;
  /** regions where bills may be sent */
  billingOn: Region[];
  /** the warehouse whose stock system does not answer, if any */
  silentWarehouse: Region | null;
  /** how often somebody has asked the silent system again */
  stockTries: number;
  /** the bills that are out, by the number of their order. This name and `billingRequest` below are also read by the
      opening of the page (Screen.tsx) */
  released: Record<string, Bill>;
  /** steps that were done today: step id and the time, in minutes since midnight */
  doneAt: Record<string, number>;
}

/** a bill that is out */
export interface Bill {
  at: number;
  /** the number of the bill */
  billingRequest: number;
  by: 'you' | 'colleague';
}

/** one thing the bill of an order waits for, or waited for until a moment ago */
export interface Step {
  id: string;
  kind: 'report' | 'request' | 'address' | 'region' | 'stock' | 'goodwill' | 'secret';
  /** the number of the work report or the purchase request */
  paper?: number;
  /** what is open. Once the step is done, the same line says what is the case now */
  what: string;
  /** where it lies. A line break in it is kept on the screen */
  where: string;
  who: Who;
  /** the team behind the role, for the quieter line */
  team: string;
  /** the rows of the table this step is about */
  items: number[];
  /** how many single steps this line stands for. More than one only in a grouped line */
  count: number;
  /** set when it was done today */
  doneAt?: number;
  /** purchasing has looked at it and keeps it open */
  isKept?: boolean;
}

/** what the button has to say about one order */
export type Answer =
  | { kind: 'sent'; bill: Bill }
  | { kind: 'never'; steps: Step[] }
  | { kind: 'secret'; steps: Step[] }
  | { kind: 'steps'; steps: Step[] };

/** above this many open steps the answer shows groups in place of single lines */
const TOO_MANY = 5;

/* ── small questions about the facts ─────────────────────────────────────── */

function unique<T>(list: T[]): T[] {
  return [...new Set(list)];
}

export function orderById(id: string): Order | undefined {
  return ORDERS.find((order) => order.id === id);
}

/** what an order is worth: always the sum of its items, never a typed number */
export function netOf(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.net, 0);
}

export function reportsOf(order: Order): number[] {
  return unique(order.items.map((item) => item.report));
}

export function requestsOf(order: Order): number[] {
  return order.items.flatMap((item) => (item.request === undefined ? [] : [item.request]));
}

/** an address counts as given when it is known and not empty. Customers not listed have one */
function hasBillingAddress(world: World, customer: number): boolean {
  const address = world.billingAddress[customer];
  return address === undefined || address.trim() !== '';
}

export function itemIsCompleted(world: World, item: Item): boolean {
  const reportOpen = world.openReports.includes(item.report);
  const requestOpen = item.request !== undefined && world.openRequests.includes(item.request);
  return !reportOpen && !requestOpen;
}

export function nextBillNumber(world: World): number {
  const numbers = Object.values(world.released).map((bill) => bill.billingRequest);
  return Math.max(70000, ...numbers) + 1;
}

/* ── the rules: why may the bill of this order not go out? ────────────────── */

/** what one rule has found: a step, and whether it is still open */
interface Finding extends Omit<Step, 'count' | 'doneAt'> {
  isOpen: boolean;
  /** what the line says once the step is done */
  whatDone: string;
}

/** every single step that is open for this order, and those that were done today */
function stepsOf(world: World, order: Order): Step[] {
  const findings: Finding[] = [];

  /* 1. every work report has to be completed */
  for (const report of reportsOf(order)) {
    const items = order.items.filter((item) => item.report === report);
    const work = items[0]!;
    findings.push({
      isOpen: world.openReports.includes(report),
      id: `report ${report}`,
      kind: 'report',
      paper: report,
      what: `Work report ${report} is not completed`,
      whatDone: `Work report ${report} is completed`,
      where: `Item ${work.no}. ${work.text}.`,
      who: 'technician',
      team: `Field service ${order.region}`,
      items: items.map((item) => item.no),
    });
  }

  /* 2. no purchase request may still be open */
  for (const item of order.items) {
    if (item.request === undefined) continue;
    findings.push({
      isOpen: world.openRequests.includes(item.request),
      id: `request ${item.request}`,
      kind: 'request',
      paper: item.request,
      what: `Purchase request ${item.request} is still open`,
      whatDone: `Purchase request ${item.request} is cancelled`,
      where: `Item ${item.no}. ${item.fromVan ? 'The part came from van stock' : item.text}.`,
      who: 'purchasing',
      team: 'Spare parts',
      items: [item.no],
      isKept: world.keptRequests.includes(item.request),
    });
  }

  /* 3. the bill needs an address */
  findings.push({
    isOpen: !hasBillingAddress(world, order.customer),
    id: `address ${order.customer}`,
    kind: 'address',
    what: 'The billing address is missing',
    whatDone: 'The billing address is filled in',
    where: `Customer ${order.customer}, ${CUSTOMERS[order.customer]!.name}.`,
    who: 'clerk',
    team: '',
    items: [],
  });

  /* 4. the region has to be allowed to send bills. Only an administrator can switch that on */
  findings.push({
    isOpen: !world.billingOn.includes(order.region),
    id: `region ${order.region}`,
    kind: 'region',
    what: `Sending bills is not switched on for Region ${order.region}`,
    whatDone: `Sending bills is switched on for Region ${order.region}`,
    where: 'Settings, regions.\nYou can\u2019t change this, an administrator can.',
    who: 'administrator',
    team: '',
    items: [],
  });

  /* 5. parts are booked out of the warehouse of the region. If its system is silent, nobody here can help */
  const hasParts = order.items.some((item) => item.type === 'Spare part');
  findings.push({
    isOpen: hasParts && world.silentWarehouse === order.region,
    id: `stock ${order.region}`,
    kind: 'stock',
    what: `The stock system has not answered since ${hhmm(SILENT_SINCE)}`,
    whatDone: 'The stock system answers again',
    where: 'Nothing is wrong with your order.',
    who: 'service desk',
    team: '',
    items: [],
  });

  /* a step is listed while it is open. Once it was done today it stays listed, with its time, and says what is the case now */
  const steps: Step[] = [];
  for (const { isOpen, whatDone, ...step } of findings) {
    const doneAt = world.doneAt[step.id];
    if (isOpen) steps.push({ ...step, count: 1 });
    else if (doneAt !== undefined) steps.push({ ...step, what: whatDone, count: 1, doneAt });
  }
  return steps;
}

/** what the button says about this order. The order of the questions matters */
export function answerOf(world: World, order: Order): Answer {
  const bill = world.released[order.id];
  if (bill) return { kind: 'sent', bill };

  /* goodwill work is never billed. No step is open, and no person can change that */
  const goodwill = order.items.find((item) => item.type === 'Goodwill');
  if (goodwill) {
    const step: Step = {
      id: `goodwill ${goodwill.no}`,
      kind: 'goodwill',
      what: 'Goodwill work is never billed',
      where: `Item ${goodwill.no}. ${goodwill.text}.`,
      who: 'nobody',
      team: '',
      items: [goodwill.no],
      count: 1,
    };
    return { kind: 'never', steps: [step] };
  }

  /* the silent answer. It reads the same for a harmless and for a serious reason, so that it gives nothing away */
  if (order.secret) {
    const step: Step = {
      id: 'secret',
      kind: 'secret',
      what: `Code ${SECRET_CODE}`,
      where: 'Give this code to the service desk.',
      who: 'service desk',
      team: '',
      items: [],
      count: 1,
    };
    return { kind: 'secret', steps: [step] };
  }

  return { kind: 'steps', steps: stepsOf(world, order) };
}

/** how many single steps are still open */
export function openCount(steps: Step[]): number {
  return steps.reduce((sum, step) => sum + (step.doneAt === undefined ? step.count : 0), 0);
}

/** true when the bill may go out now */
export function isFree(answer: Answer): boolean {
  return answer.kind === 'steps' && openCount(answer.steps) === 0;
}

/** true when the order still waits for its bill. Orders whose bill is out, and goodwill work, do not */
export function waitsForBill(answer: Answer): boolean {
  return answer.kind === 'steps' || answer.kind === 'secret';
}

/** the orders that can't be billed because sending bills is switched off for their region */
export function ordersWaitingFor(world: World, region: Region): Order[] {
  return ORDERS.filter((order) => {
    const answer = answerOf(world, order);
    return order.region === region && answer.kind === 'steps' && answer.steps.some((step) => step.kind === 'region' && step.doneAt === undefined);
  });
}

/** what a group of alike steps is called. Kinds that are not named here always stand as single lines */
const GROUP_WORDS: Partial<Record<Step['kind'], string>> = {
  report: 'work reports are not completed',
  request: 'purchase requests are still open',
};

/** the lines the answer shows: single steps, or groups when there are too many to read */
export function linesOf(steps: Step[]): Step[] {
  if (openCount(steps) <= TOO_MANY) return steps;
  const lines: Step[] = [];
  for (const kind of unique(steps.map((step) => step.kind))) {
    const alike = steps.filter((step) => step.kind === kind);
    const open = alike.filter((step) => step.doneAt === undefined);
    const words = GROUP_WORDS[kind];
    if (open.length < 2 || !words) {
      lines.push(...alike);
      continue;
    }
    const first = open[0]!;
    const items = open.flatMap((step) => step.items);
    const where = items.length > 2 ? `Items ${items[0]} to ${items[items.length - 1]}.` : `Items ${items.join(' and ')}.`;
    lines.push({ ...first, id: `${kind}s`, paper: undefined, what: `${open.length} ${words}`, where, items, count: open.length });
  }
  return lines;
}

/** the answer of "Check stock" for one item */
export function stockOf(world: World, order: Order, item: Item): string {
  if (world.silentWarehouse === order.region) return `The stock system has not answered since ${hhmm(SILENT_SINCE)}.`;
  const pieces = IN_STOCK[item.text] ?? 3;
  return `${item.text}: ${pieces} in stock, Warehouse ${order.region}.`;
}
