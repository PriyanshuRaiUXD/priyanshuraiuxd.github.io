import { answerOf, netOf, reportsOf, requestsOf, type Order, type World } from './data';
import { PAYMENT } from './orders';
import { customerLine, money } from './words';

/* The quiet parts of an order: its fields, and the paper trail under the
   table. Every word in them is read from the facts. */

/** "Order value, not billed" and the sum, then the fields */
export function OrderFields({ world, order }: { world: World; order: Order }) {
  const answer = answerOf(world, order);
  let valueLabel = 'Order value, not billed';
  if (answer.kind === 'sent') valueLabel = 'Order value, billed';
  if (answer.kind === 'never') valueLabel = 'Order value, no charge';

  const fields: [string, string][] = [
    ['Customer', customerLine(order)],
    /* "Automatic door, serial EX-20931" reads better on two lines */
    ['Equipment', order.equipment.replace(', ', ',\n')],
    ['Kind', order.kind],
    ['Ordered', order.ordered],
    ['Work done', order.workDone],
    ['Customer\u2019s order', order.customersOrder],
    ['Payment', PAYMENT],
  ];

  return (
    <div className="gb-head">
      <dl className="gb-net">
        <dt>{valueLabel}</dt>
        <dd>{money(netOf(order))} <small>EUR</small></dd>
      </dl>
      <dl className="gb-fields">
        {fields.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value.split('\n').map((line) => <span key={line}>{line}</span>)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** from the quotation to the bill in one line: where the order stands */
export function Trail({ world, order }: { world: World; order: Order }) {
  const reports = reportsOf(order);
  const completed = reports.filter((report) => !world.openReports.includes(report)).length;
  const requests = requestsOf(order);
  const stillOpen = requests.filter((request) => world.openRequests.includes(request)).length;
  const answer = answerOf(world, order);

  let requestName = 'Purchase requests';
  let requestState = 'None';
  if (requests.length === 1) {
    requestName = `Purchase request ${requests[0]}`;
    requestState = stillOpen === 1 ? 'Still open' : 'Cancelled';
  } else if (requests.length > 1) {
    requestState = stillOpen > 0 ? `${stillOpen} still open` : 'None open';
  }

  let billState = 'Not sent';
  if (answer.kind === 'sent') billState = `${answer.bill.billingRequest} sent`;
  if (answer.kind === 'never') billState = 'No charge';

  const stations: [string, string][] = [
    [`Quotation ${order.quotation}`, 'Accepted'],
    [`Order ${order.id}`, 'Work finished'],
    ['Work reports', `${completed} of ${reports.length} completed`],
    [requestName, requestState],
    ['Bill', billState],
  ];

  return (
    <ol className="gb-trail" aria-label="Where the order stands">
      {stations.map(([name, state]) => (
        <li key={name}>
          <span>{name}</span>
          <b>{state}</b>
        </li>
      ))}
    </ol>
  );
}
