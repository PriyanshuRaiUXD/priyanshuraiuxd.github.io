/* The program without a browser. Run it from this folder:

     node state.test.mjs

   It walks the whole way of order 40017, opens every other order, and checks
   the sums, the counts and the sentences. Needs node 22.18 or newer, which
   reads TypeScript files by itself. */

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

/* the source files import each other without ".ts", as the bundler wants it. Node needs the ending */
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (specifier.startsWith('.')) return nextResolve(`${specifier}.ts`, context);
      throw error;
    }
  },
});

const { hhmm } = await import('./clock.ts');
const { answerOf, isFree, linesOf, netOf, openCount, orderById, ordersWaitingFor } = await import('./data.ts');
const { ORDERS } = await import('./orders.ts');
const { answerNow, isAsked, linesNow, reduce, start, totals } = await import('./state.ts');
const { billWord, leadOf, money, noteFor, titleOf, whereNow } = await import('./words.ts');

/** a frozen state cannot be changed by accident: the reducer has to build a new one */
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
}

/** several things happen, one after the other */
function after(state, ...actions) {
  return actions.reduce((now, action) => reduce(freeze(now), action), state);
}

/* the sentences use a space that does not break between a number and "steps". Here a plain space is easier to read */
const titleNow = (state) => titleOf(answerNow(state)).replace(/\u00a0/g, ' ');
const wordFor = (state, id) => billWord(answerOf(state.world, orderById(id)));
const head = (state) => {
  const { orders, waiting, waitingNet } = totals(state.world);
  return `${orders} orders, ${waiting} wait, ${money(waitingNet)} EUR`;
};

test('the list: twelve orders, and every order value is the sum of its items', () => {
  const expected = {
    40009: ['240.00', 'Sent'], 40011: ['1,310.00', 'Sent'], 40012: ['0.00', 'No charge'], 40014: ['2,480.00', '1 open'],
    40016: ['1,275.00', '1 open'], 40017: ['1,840.00', '2 open'], 40018: ['415.00', 'Sent'], 40021: ['620.00', 'Reason not shown'],
    40023: ['3,075.00', '1 open'], 40024: ['510.00', 'Sent'], 40026: ['1,150.00', 'Reason not shown'], 40028: ['41,700.00', '19 open'],
  };
  const state = start();
  assert.equal(ORDERS.length, 12);
  for (const order of ORDERS) {
    assert.deepEqual([money(netOf(order)), wordFor(state, order.id)], expected[order.id], `order ${order.id}`);
  }
  assert.equal(head(state), '12 orders, 7 wait, 52,140.00 EUR');
});

test('order 40017, the whole way', () => {
  /* 1. rest: 40017 is chosen, nothing is opened */
  let state = start();
  assert.equal(state.order, '40017');
  assert.equal(state.answerOpen, false);

  /* 2. the press opens the answer */
  state = after(state, { type: 'press' });
  assert.equal(state.answerOpen, true);
  assert.equal(titleNow(state), 'Not yet. 2 steps are open.');
  const [report, request] = linesNow(state);
  assert.deepEqual([report.what, report.where, report.who, report.team], ['Work report 5002 is not completed', 'Item 20. Replace door drive.', 'technician', 'Field service North']);
  assert.deepEqual([request.what, request.where, request.who], ['Purchase request 3107 is still open', 'Item 30. The part came from van stock.', 'purchasing']);
  assert.equal(hhmm(state.checkedAt), '09:42');

  /* 3. "View" marks the row, "Ask" makes a note that is ready and not sent */
  state = after(state, { type: 'view', step: report.id });
  assert.deepEqual([state.item, state.viewed], [20, 'report']);
  /* a row chosen by hand is only chosen: no paper is meant */
  assert.deepEqual([after(state, { type: 'choose item', no: 30 }).item, after(state, { type: 'choose item', no: 30 }).viewed], [30, null]);
  state = after(state, { type: 'ask', step: report.id });
  assert.equal(state.draft, report.id);
  assert.equal(state.notes.length, 0);
  state = after(state, { type: 'send' });
  const note = state.notes[0];
  assert.equal(note.text, 'Work report 5002 for order 40017 is still open. The bill waits for it.');
  assert.equal(note.toName, 'Field service North');
  assert.equal(hhmm(note.at), '09:44');
  assert.equal(isAsked(state, 'technician'), true);
  assert.equal(isAsked(state, 'purchasing'), false);

  /* 4. the technician completes the report */
  state = after(state, { type: 'be', role: 'technician' }, { type: 'complete report', report: 5002 }, { type: 'be', role: 'clerk' });
  assert.equal(isAsked(state, 'technician'), false);

  /* 5. the clerk sees it: done at 10:15, one step is left, in the button and in the list */
  assert.equal(state.answerOpen, true);
  assert.equal(hhmm(linesNow(state)[0].doneAt), '10:15');
  assert.equal(titleNow(state), 'Not yet. 1 step is open.');
  assert.equal(wordFor(state, '40017'), '1 open');

  /* purchasing may keep the request. Then it stays open, and nothing is promised */
  state = after(state, { type: 'be', role: 'purchasing' }, { type: 'keep request', request: 3107 });
  assert.equal(wordFor(state, '40017'), '1 open');
  assert.equal(linesNow(state)[1].isKept, true);

  /* purchasing cancels it after all */
  state = after(state, { type: 'cancel request', request: 3107 }, { type: 'be', role: 'clerk' });
  assert.equal(titleNow(state), 'Nothing is open.');
  assert.equal(isFree(answerNow(state)), true);
  assert.equal(wordFor(state, '40017'), 'Ready');
  assert.equal(head(state), '12 orders, 7 wait, 52,140.00 EUR');

  /* 6. the press sends the bill. The sum of what waits goes down by 1,840.00 */
  state = after(state, { type: 'press' });
  assert.equal(titleNow(state), 'Sent. Bill 70031 created.');
  assert.equal(wordFor(state, '40017'), 'Sent');
  assert.equal(head(state), '12 orders, 6 wait, 50,300.00 EUR');

  /* a second press sends nothing again */
  const again = after(state, { type: 'press' }, { type: 'press' });
  assert.deepEqual(again.world, state.world);

  /* "Start again" brings back the morning */
  assert.deepEqual(after(state, { type: 'start again' }), start());
});

test('the times of the short way: 09:42, 10:15, 10:21', () => {
  const pressed = after(start(), { type: 'press' });
  const first = after(pressed, { type: 'complete report', report: 5002 });
  const both = after(first, { type: 'cancel request', request: 3107 });
  const sent = after(both, { type: 'press' });
  assert.equal(hhmm(pressed.checkedAt), '09:42');
  assert.equal(hhmm(first.world.doneAt['report 5002']), '10:15');
  assert.equal(hhmm(sent.world.released['40017'].at), '10:21');
});

test('40014, you: the billing address is missing, one line fills it', () => {
  let state = after(start(), { type: 'choose order', id: '40014' }, { type: 'press' });
  const [line] = linesNow(state);
  assert.deepEqual([line.what, line.where, line.who], ['The billing address is missing', 'Customer 10455, Office Tower.', 'clerk']);
  state = after(state, { type: 'view', step: line.id });
  assert.equal(state.place, 'customer');
  /* an empty line saves nothing */
  assert.equal(after(state, { type: 'save address', customer: 10455, address: '   ' }).place, 'customer');
  state = after(state, { type: 'save address', customer: 10455, address: '1 Tower Square, Northport' });
  assert.equal(state.place, 'order');
  assert.equal(titleNow(state), 'Nothing is open.');
  state = after(state, { type: 'press' });
  assert.equal(titleNow(state), 'Sent. Bill 70031 created.');
});

test('40016, administrator: the clerk cannot change it, an administrator can', () => {
  let state = after(start(), { type: 'choose order', id: '40016' }, { type: 'press' });
  const [line] = linesNow(state);
  assert.equal(line.what, 'Sending bills is not switched on for Region West');
  assert.equal(line.where, 'Settings, regions.\nYou can\u2019t change this, an administrator can.');
  assert.equal(line.who, 'administrator');
  /* the administrator sees which order waits, also when nobody has asked */
  assert.deepEqual(ordersWaitingFor(state.world, 'West').map((order) => order.id), ['40016']);
  assert.deepEqual(ordersWaitingFor(state.world, 'North'), []);
  state = after(state, { type: 'ask', step: line.id }, { type: 'send' });
  assert.equal(state.notes[0].text, 'Sending bills is not switched on for Region West. Order 40016 waits for it.');
  assert.equal(isAsked(state, 'administrator'), true);
  state = after(state, { type: 'be', role: 'administrator' }, { type: 'switch on', region: 'West' }, { type: 'be', role: 'clerk' });
  assert.equal(isFree(answerNow(state)), true);
  assert.equal(isAsked(state, 'administrator'), false);
  assert.deepEqual(ordersWaitingFor(state.world, 'West'), []);
});

test('40012, nobody: goodwill work is never billed', () => {
  const state = after(start(), { type: 'choose order', id: '40012' }, { type: 'press' });
  assert.equal(titleNow(state), 'Nobody can send a bill for this.');
  assert.deepEqual([linesNow(state)[0].what, linesNow(state)[0].who], ['Goodwill work is never billed', 'nobody']);
  /* nobody can be asked, and the press never sends a bill */
  assert.equal(after(state, { type: 'ask', step: linesNow(state)[0].id }).draft, null);
  assert.equal(after(state, { type: 'press' }, { type: 'press' }).world.released['40012'], undefined);
});

test('40023, broken: the stock system answers at the second try', () => {
  let state = after(start(), { type: 'choose order', id: '40023' }, { type: 'press' });
  assert.deepEqual([linesNow(state)[0].what, linesNow(state)[0].where, linesNow(state)[0].who], ['The stock system has not answered since 08:10', 'Nothing is wrong with your order.', 'service desk']);
  state = after(state, { type: 'check again' });
  assert.equal(state.checking, true);
  state = after(state, { type: 'checked' });
  assert.equal(titleNow(state), 'Not yet. 1 step is open.');
  state = after(state, { type: 'check again' }, { type: 'checked' });
  assert.equal(titleNow(state), 'Nothing is open.');
  assert.equal(isFree(answerNow(state)), true);
});

test('40021 and 40026, reason not shown: word for word the same', () => {
  const library = after(start(), { type: 'choose order', id: '40021' }, { type: 'press' });
  const museum = after(start(), { type: 'choose order', id: '40026' }, { type: 'press' });
  assert.equal(titleNow(library), 'I can\u2019t show you the reason here.');
  assert.equal(titleNow(library), titleNow(museum));
  assert.deepEqual(linesNow(library), linesNow(museum));
  assert.deepEqual([linesNow(library)[0].what, linesNow(library)[0].who], ['Code 7F2', 'service desk']);
  assert.equal(leadOf(answerNow(library)), 'This is on purpose. The service desk knows what you may be told.');
  assert.equal(leadOf(answerNow(library)), leadOf(answerNow(museum)));
  /* asking does not give it away either: the same words at the same time, and it says what happens next */
  const ask = (state) => after(state, { type: 'ask', step: 'secret' }, { type: 'send' });
  const said = (state) => [linesNow(state)[0].what, whereNow(linesNow(state)[0], true), hhmm(state.notes[0].at)];
  assert.deepEqual(said(ask(library)), ['Code 7F2', 'The service desk calls you back.', '09:44']);
  assert.deepEqual(said(ask(library)), said(ask(museum)));
});

test('40028, too many: 34 items, 19 open, three grouped lines', () => {
  const airport = orderById('40028');
  const state = after(start(), { type: 'choose order', id: '40028' }, { type: 'press' });
  const answer = answerNow(state);
  assert.equal(airport.items.length, 34);
  assert.equal(answer.steps.length, 19);
  assert.equal(titleNow(state), 'Not yet. 19 steps are open.');
  assert.deepEqual(linesNow(state).map((line) => [line.what, line.who, line.count]), [
    ['16 work reports are not completed', 'technician', 16],
    ['2 purchase requests are still open', 'purchasing', 2],
    ['The billing address is missing', 'clerk', 1],
  ]);
  assert.equal(linesNow(state)[0].team, 'Field service North');
  assert.equal(openCount(linesOf(answer.steps)), 19);
  /* her own step can be done. Then 18 are left */
  const saved = after(state, { type: 'save address', customer: 10502, address: 'Terminal B, 1 Airport Road, Northport' });
  assert.equal(wordFor(saved, '40028'), '18 open');
});

test('40028: whoever is asked there answers, and the dot goes once the note was seen', () => {
  const asked = after(
    start(),
    { type: 'choose order', id: '40028' }, { type: 'press' },
    { type: 'ask', step: 'reports' }, { type: 'send' },
    { type: 'ask', step: 'requests' }, { type: 'send' },
  );
  assert.deepEqual(asked.notes.map((note) => [note.text, note.passedOn]), [
    ['16 work reports for order 40028 are still open. The bill waits for them.', 'These 16 reports lie with the team at the airport. They have your note.'],
    ['2 purchase requests for order 40028 are still open. The bill waits for them.', 'These 2 requests lie with the buyer for the airport. They have your note.'],
  ]);
  assert.deepEqual([isAsked(asked, 'technician'), isAsked(asked, 'purchasing')], [true, true]);
  const seen = after(asked, { type: 'be', role: 'technician' });
  assert.deepEqual([isAsked(seen, 'technician'), isAsked(seen, 'purchasing')], [false, true]);
  /* a note about the technician's own report is another thing: looking at it does not settle it */
  const own = after(seen, { type: 'choose order', id: '40017' }, { type: 'ask', step: 'report 5002' }, { type: 'send' }, { type: 'be', role: 'technician' });
  assert.equal(own.notes.at(-1).passedOn, undefined);
  assert.equal(isAsked(own, 'technician'), true);
});

test('an order whose bill is out answers too, and a colleague can be faster', () => {
  const school = after(start(), { type: 'choose order', id: '40009' }, { type: 'press' });
  assert.equal(titleNow(school), 'Already sent at 08:05.');
  const late = after(start(), { type: 'sent elsewhere', id: '40017', at: 10 * 60 + 21 }, { type: 'press' });
  assert.equal(titleNow(late), 'Already sent at 10:21.');
  assert.equal(wordFor(late, '40017'), 'Sent');
});

test('check stock is only for spare parts', () => {
  const state = after(start(), { type: 'choose item', no: 20 });
  assert.equal(after(state, { type: 'check stock' }).stockSaid, null);
  const checked = after(state, { type: 'check stock', item: 30 });
  assert.equal(checked.item, 30);
  assert.equal(checked.stockSaid, 'Door drive 450: 2 in stock, Warehouse North.');
  /* the warehouse of the theatre is the silent one */
  const theatre = after(start(), { type: 'choose order', id: '40023' }, { type: 'check stock', item: 20 });
  assert.equal(theatre.stockSaid, 'The stock system has not answered since 08:10.');
});

test('the page around can ask for an order', () => {
  const state = after(start(), { type: 'be', role: 'purchasing' }, { type: 'choose order', id: '40023', withAnswer: true });
  assert.deepEqual([state.role, state.order, state.answerOpen], ['clerk', '40023', true]);
  /* an order that does not exist changes nothing */
  const before = start();
  assert.equal(after(before, { type: 'choose order', id: 'nothing', withAnswer: true }), before);
});

test('one language: a bill is sent or not sent, and no sentence says it in another way', () => {
  const said = [];
  for (const order of ORDERS) {
    const state = after(start(), { type: 'choose order', id: order.id }, { type: 'press' });
    said.push(titleNow(state), wordFor(state, order.id));
    for (const line of linesNow(state)) said.push(line.what, line.where, noteFor(line, order).text);
  }
  assert.ok(said.length > 50);
  /* "the billing address" is a thing with a name of its own. Every other "billing" and every "release" is a trade word */
  for (const sentence of said) assert.doesNotMatch(sentence, /releas|billing(?! address)|invoice|\bnet\b/i);
});
