/* Every sentence the program says about an order stands here, in one place,
   so that the words can be read, changed and tested without the screen. */

import { hhmm } from './clock';
import { openCount, type Answer, type Order, type Step, type Who } from './data';
import { CUSTOMERS } from './orders';

/** 184000 cents become 1,840.00 */
export function money(cents: number): string {
  const euros = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  const rest = String(cents % 100).padStart(2, '0');
  return `${euros}.${rest}`;
}

/** "1 step" or "2 steps". The space is one that does not break, so the number never stands alone at the end of a line */
function stepsWord(count: number): string {
  return count === 1 ? '1\u00a0step' : `${count}\u00a0steps`;
}

/** the first line of the answer. For open steps AnswerButton writes the same sentence by itself, because it has to
    work in a program without this file */
export function titleOf(answer: Answer): string {
  if (answer.kind === 'sent') {
    const { at, billingRequest, by } = answer.bill;
    return by === 'you' ? `Sent. Bill ${billingRequest} created.` : `Already sent at ${hhmm(at)}.`;
  }
  if (answer.kind === 'never') return 'Nobody can send a bill for this.';
  if (answer.kind === 'secret') return 'I can\u2019t show you the reason here.';
  const open = openCount(answer.steps);
  if (open === 0) return 'Nothing is open.';
  return `Not yet. ${stepsWord(open)} ${open === 1 ? 'is' : 'are'} open.`;
}

/** the sentence under the first line. Only the silent answer needs one: it says that the silence is no fault */
export function leadOf(answer: Answer): string | undefined {
  return answer.kind === 'secret' ? 'This is on purpose. The service desk knows what you may be told.' : undefined;
}

/** where a step lies. After the service desk was asked about a code, the line says what happens next */
export function whereNow(step: Step, wasAsked: boolean): string {
  return step.kind === 'secret' && wasAsked ? 'The service desk calls you back.' : step.where;
}

/** the word for the bill column of the list. The button carries the same word */
export function billWord(answer: Answer): string {
  if (answer.kind === 'sent') return 'Sent';
  if (answer.kind === 'never') return 'No charge';
  if (answer.kind === 'secret') return 'Reason not shown';
  const open = openCount(answer.steps);
  return open === 0 ? 'Ready' : `${open} open`;
}

/** the role as the clerk reads it. The clerk's own steps say "You" */
export function whoName(who: Who): string {
  if (who === 'clerk') return 'You';
  if (who === 'service desk') return 'Service desk';
  return who[0]!.toUpperCase() + who.slice(1);
}

/** what the line says once the step is done */
export function doneWord(step: Step): string {
  return step.doneAt === undefined ? '' : `Done, ${hhmm(step.doneAt)}`;
}

/** steps the clerk can ask somebody about. The clerk's own steps, and a rule that nobody can change, have no "Ask" */
export function canAsk(step: Step): boolean {
  return step.who !== 'clerk' && step.who !== 'nobody' && step.doneAt === undefined;
}

/** the note that is ready when the clerk presses "Ask": who gets it, what it says, and the answer if it is passed on */
export function noteFor(step: Step, order: Order): { toName: string; text: string; passedOn?: string } {
  const toName = step.who === 'technician' ? step.team : whoName(step.who);
  return { toName, text: noteText(step, order.id), passedOn: passedOnText(step, order) };
}

/** a large order has people of its own. Whoever is asked about its papers says so, and passes the note on */
function passedOnText(step: Step, order: Order): string | undefined {
  if (!order.papersLieWith) return undefined;
  if (step.kind === 'report') return `These ${step.count} reports lie with ${order.papersLieWith.technician}. They have your note.`;
  if (step.kind === 'request') return `These ${step.count} requests lie with ${order.papersLieWith.purchasing}. They have your note.`;
  return undefined;
}

function noteText(step: Step, order: string): string {
  const isGroup = step.count > 1;
  switch (step.kind) {
    case 'report':
      if (isGroup) return `${step.count} work reports for order ${order} are still open. The bill waits for them.`;
      return `Work report ${step.paper} for order ${order} is still open. The bill waits for it.`;
    case 'request':
      if (isGroup) return `${step.count} purchase requests for order ${order} are still open. The bill waits for them.`;
      return `Purchase request ${step.paper} for order ${order} is still open. The bill waits for it.`;
    case 'region':
    case 'stock':
      return `${step.what}. Order ${order} waits for it.`;
    case 'secret':
      return `The bill for order ${order} can\u2019t be sent. ${step.what}.`;
    default:
      return '';
  }
}

/** "Clinic North, 10482" */
export function customerLine(order: Order): string {
  return `${CUSTOMERS[order.customer]!.name}, ${order.customer}`;
}
