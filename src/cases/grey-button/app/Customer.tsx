import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { catchFocus } from './focus';
import { CUSTOMERS } from './orders';
import { chosenOrder, type Action, type State } from './state';

/* The customer of the chosen order, with the one field that is missing. "View"
   in the answer leads here. One line to fill in, save, and the order is back. */

export function CustomerCard({ state, dispatch }: { state: State; dispatch: (action: Action) => void }) {
  const order = chosenOrder(state);
  const customer = CUSTOMERS[order.customer]!;
  const saved = state.world.billingAddress[order.customer] ?? '';
  const [address, setAddress] = useState(saved);
  const [missing, setMissing] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const messageId = useId();

  /* "View" leads to the field: the cursor stands in it */
  useEffect(() => catchFocus(field.current), []);

  function takeSiteAddress() {
    setAddress(customer.site);
    setMissing(false);
    field.current?.focus();
  }

  /* "Save" is never grey. With an empty line it says what is missing and puts the cursor there */
  function save(event: FormEvent) {
    event.preventDefault();
    if (address.trim() === '') {
      setMissing(true);
      field.current?.focus();
      return;
    }
    dispatch({ type: 'save address', customer: order.customer, address });
  }

  return (
    <form className="gb-customer" onSubmit={save} noValidate>
      <div className="gb-title">
        <h2>Customer {order.customer} <span>{customer.name}</span></h2>
        <p>Order {order.id} waits for the billing address.</p>
      </div>
      <dl className="gb-fields">
        <div>
          <dt>Name</dt>
          <dd>{customer.name}</dd>
        </div>
        <div>
          <dt>Site address</dt>
          <dd>{customer.site}</dd>
        </div>
      </dl>
      <div className="gb-field">
        <label htmlFor={fieldId}>Billing address</label>
        <input
          ref={field}
          id={fieldId}
          type="text"
          autoComplete="off"
          value={address}
          aria-invalid={missing}
          aria-describedby={messageId}
          onChange={(event) => {
            setAddress(event.target.value);
            setMissing(false);
          }}
        />
        <button type="button" className="gb-link" onClick={takeSiteAddress}>Same as the site address</button>
        <p id={messageId} className="gb-miss" role="alert">{missing && 'Write the address first.'}</p>
      </div>
      <p className="gb-customer-do">
        <button type="submit" className="gb-solid">Save</button>
        <button type="button" className="gb-edge" onClick={() => dispatch({ type: 'go', place: 'order' })}>Back to the order</button>
      </p>
    </form>
  );
}
