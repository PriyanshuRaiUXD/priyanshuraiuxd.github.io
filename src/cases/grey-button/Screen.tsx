import { memo, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { hhmm } from './app/clock';
import { netOf, reportsOf, type Order } from './app/data';
import { CUSTOMERS, ORDERS, PAYMENT, startWorld } from './app/orders';
import { customerLine, money } from './app/words';
import './stuck.css';

/* THE SCREEN THAT SAYS NOTHING. The same firm and the same twelve orders as the program further down, but as
   such software really is: the button "Send bill" is grey, it gives a hair when it is pressed, and nothing comes.
   Everything else opens: four tabs, every row, every order. The two reasons stand in it, small, among everything
   else ("5002 Not completed", "3107 Still open"), and nothing says that they are reasons, or whose they are.
   No sum is called "net" here: the page says the customer owes 1,840 euros, and the screen does not argue with it.

   It reads the facts of the running program (app/orders.ts, app/data.ts) and changes nothing in them. */

export type Tab = 'items' | 'reports' | 'purchases' | 'documents';
export const TABS: readonly (readonly [Tab, string])[] = [['items', 'Items'], ['reports', 'Work reports'], ['purchases', 'Purchases'], ['documents', 'Documents']];
/** the order the reader sits in front of */
export const STUCK = '40017';

const WORLD = startWorld();
const sentOf = (o: Order) => WORLD.released[o.id];
const billWord = (o: Order) => (sentOf(o) ? 'Sent' : netOf(o) === 0 ? 'No charge' : 'Not sent');
const waiting = ORDERS.filter((o) => !sentOf(o) && netOf(o) > 0);

interface Row { key: string; cells: ReactNode[]; more: string }
/** what one tab of one order shows: the heads of its columns, its rows, and what a row says when it is opened */
function rowsOf(o: Order, tab: Tab): { head: string[]; rows: Row[]; none?: string; foot?: ReactNode[] } {
  if (tab === 'items') return {
    head: ['Item', 'Description', 'Qty', 'EUR'],
    rows: o.items.map((i) => ({ key: `i${i.no}`, cells: [i.no, i.text, `${i.quantity} ${i.unit}`, money(i.net)], more: [i.type, i.partOf !== undefined ? `Belongs to item ${i.partOf}` : '', `Work report ${i.report}`, i.request !== undefined ? `Purchase request ${i.request}` : ''].filter(Boolean).join(' · ') })),
    foot: ['', 'Total', '', money(netOf(o))],
  };
  if (tab === 'reports') return {
    head: ['Report', 'For', 'State'],
    rows: reportsOf(o).map((no) => { const open = WORLD.openReports.includes(no), its = o.items.filter((i) => i.report === no); return { key: `r${no}`, cells: [no, its.length > 2 ? `${its.length} items` : its.map((i) => i.text).join(', '), open ? 'Not completed' : 'Completed'], more: [`Work done ${o.workDone}`, `Signed off: ${open ? 'No' : 'Yes'}`].join(' · ') }; }),
  };
  if (tab === 'purchases') return {
    head: ['Request', 'Part', 'State'],
    rows: o.items.filter((i) => i.request !== undefined).map((i) => ({ key: `p${i.request}`, cells: [i.request, i.text, WORLD.openRequests.includes(i.request!) ? 'Still open' : 'Closed'], more: [`For item ${i.no}`, `Requested ${o.ordered}`, 'Spare parts'].join(' · ') })),
    none: 'No purchase requests for this order.',
  };
  const sent = sentOf(o);
  return {
    head: ['Document', 'Number', 'State'],
    rows: [
      { key: 'dq', cells: ['Quotation', o.quotation, 'Accepted'], more: `${o.kind} · ${money(netOf(o))} EUR` },
      { key: 'dc', cells: ['Customer\u2019s order', o.customersOrder, 'Received'], more: `Received ${o.ordered} · ${CUSTOMERS[o.customer]!.name}` },
      { key: 'db', cells: ['Bill', sent ? sent.billingRequest : 'none', sent ? 'Sent' : netOf(o) === 0 ? 'No charge' : 'Not sent'], more: sent ? `Sent at ${hhmm(sent.at)} · 30 days net` : 'Nothing here yet.' },
    ],
  };
}

export interface ScreenProps {
  /** the one made for the phone: the order fills the screen, the button stands at its lower edge */
  phone: boolean;
  tab: Tab;
  /** a tab was chosen by hand */
  onTab: (t: Tab) => void;
  /** something was opened by hand: a tab, a row, another order. The key names it, so that the page can count places */
  onPlace: (key: string) => void;
  /** the grey button was pressed. Nothing comes of it */
  onPress: () => void;
  /** the page presses the button itself when this number changes (for readers who only scroll): it gives, and a ring shows where */
  ghost?: number;
  /** nothing in it can be reached while the page shows something else */
  inert?: boolean;
}

/* the page around it changes with every move of the wheel. The screen is only built again when something in it changes */
export const Screen = memo(function Screen({ phone, tab, onTab, onPlace, onPress, ghost = 0, inert }: ScreenProps) {
  const [id, setId] = useState(STUCK), [row, setRow] = useState<string | null>(null), [list, setList] = useState(false), [give, setGive] = useState(0), [ring, setRing] = useState(0);
  const order = ORDERS.find((o) => o.id === id)!, sent = sentOf(order), free = netOf(order) === 0, view = rowsOf(order, tab), tabsId = useId(), pane = useRef<HTMLDivElement>(null);
  const fields: [string, string][] = [['Customer', customerLine(order)], ['Equipment', order.equipment], ['Kind', order.kind], ['Ordered', order.ordered], ['Work done', order.workDone], ['Customer\u2019s order', order.customersOrder], ['Payment', PAYMENT]];
  /* the page pressed: the button gives in the same way, and a ring shows that somebody did */
  const first = useRef(ghost); useEffect(() => { if (ghost === first.current) return; first.current = ghost; setGive((n) => n + 1); setRing((n) => n + 1); }, [ghost]);
  /* a tab that the page opened starts closed */
  useEffect(() => setRow(null), [tab, id]);

  const choose = (next: string) => { setId(next); setList(false); if (next !== STUCK) onPlace(`order ${next}`); };
  const open = (key: string) => { setRow((r) => (r === key ? null : key)); onPlace(`${id} ${key}`); };
  const press = (byKey: boolean) => { if (byKey) setGive((n) => n + 1); onPress(); };
  const tabKeys = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault();
    const next = TABS[(TABS.findIndex(([t]) => t === tab) + d + TABS.length) % TABS.length]![0]; onTab(next); onPlace(`${id} tab ${next}`);
    requestAnimationFrame(() => pane.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  };
  const listKeys = (e: KeyboardEvent<HTMLElement>) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('button')], at = all.indexOf(document.activeElement as HTMLElement); all[Math.max(0, Math.min(all.length - 1, at + d))]?.focus();
  };

  const orders = (
    <nav className="sk-list" aria-label="Orders" onKeyDown={listKeys}>
      <p className="sk-sum"><b>{ORDERS.length} orders, work finished</b><span>{waiting.length} bills not sent, {money(waiting.reduce((s, o) => s + netOf(o), 0))} EUR</span></p>
      <p className="sk-cols" aria-hidden="true"><span>Order, customer</span><span>Bill, EUR</span></p>
      <ul>{ORDERS.map((o) => <li key={o.id}><button type="button" aria-current={o.id === id ? 'true' : undefined} onClick={() => choose(o.id)}><span><b>{o.id}</b>{CUSTOMERS[o.customer]!.name}</span><span><i>{billWord(o)}</i>{money(netOf(o))}</span></button></li>)}</ul>
    </nav>
  );
  /* the button of an order whose bill is out says so, and is no button */
  const key = sent
    ? <p className="sk-sent">Bill {sent.billingRequest} sent at {hhmm(sent.at)}</p>
    : free ? <p className="sk-sent">No charge, no bill</p>
      : <button type="button" className="sk-key" onClick={(e) => press(e.detail === 0)}><span key={`face ${give}`} data-give={give ? '' : undefined}>Send bill</span>{ring > 0 && <i key={`ring ${ring}`} aria-hidden="true" />}</button>;

  return (
    <div className="sk" data-phone={phone ? '' : undefined} data-portal="grey-button" inert={inert}>
      <header className="sk-bar">
        {phone ? <button type="button" className="sk-back" aria-expanded={list} onClick={() => { setList((v) => !v); if (!list) onPlace('orders'); }}>{list ? `Order ${id}` : 'Orders'}</button> : <strong>Service orders</strong>}
        <p>{!phone && <span>Customer service North</span>}<span>Example data</span></p>
      </header>
      {!phone && orders}
      {phone && list ? <div className="sk-pane">{orders}</div> : (
        <div ref={pane} className="sk-pane">
          <div className="sk-top">
            <div className="sk-title"><h2>Order {order.id} <span>Work finished</span></h2><p>{order.title}</p></div>
            <dl className="sk-net"><dt>Order value{sent ? ', billed' : free ? '' : ', not billed'}</dt><dd>{money(netOf(order))} <small>EUR</small></dd></dl>
            {!phone && key}
          </div>
          <div className="sk-main">
            {/* the quiet facts of the order, as the running program shows them. The phone has no room for them */}
            {!phone && <dl className="sk-fields">{fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
            <div className="sk-work">
              <div className="sk-tabs" role="tablist" aria-label={`Order ${order.id}`} onKeyDown={tabKeys}>
                {TABS.map(([t, name]) => <button key={t} type="button" role="tab" id={`${tabsId}${t}`} aria-selected={t === tab} aria-controls={`${tabsId}p`} tabIndex={t === tab ? 0 : -1} onClick={() => { onTab(t); if (t !== tab) onPlace(`${id} tab ${t}`); }}>{name}</button>)}
              </div>
              <div className="sk-body" role="tabpanel" id={`${tabsId}p`} aria-labelledby={`${tabsId}${tab}`} data-tab={tab}>
                {view.rows.length === 0 ? <p className="sk-none">{view.none}</p> : (
                  <ul className="sk-rows">
                    <li className="sk-head" aria-hidden="true">{view.head.map((h) => <span key={h}>{h}</span>)}</li>
                    {view.rows.map((r) => (
                      <li key={r.key} data-open={row === r.key ? '' : undefined}>
                        <button type="button" aria-expanded={row === r.key} onClick={() => open(r.key)}>{r.cells.map((c, i) => <span key={i}>{c}</span>)}</button>
                        {row === r.key && <p className="sk-more">{r.more}</p>}
                      </li>
                    ))}
                    {view.foot && <li className="sk-foot">{view.foot.map((c, i) => <span key={i}>{c}</span>)}</li>}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* the list of orders has no button: it belongs to one order */}
      {phone && !list && <footer className="sk-low">{key}</footer>}
    </div>
  );
});
