import '../page.css';

/* WHEN MUST THE BUTTON STAY SILENT? Two orders, two buttons, word for word the same answer. One reason is harmless, one
   is not, and the button must not give away which. */
const ORDERS = [['40021', 'Library'], ['40026', 'Museum']] as const;
const RULES = [
  'It names a role, no person, unless the paper names them anyway.',
  'It never says how long somebody has been waiting for a colleague.',
  'It may count presses for each button, never for each person.',
];

export default function Never() {
  return (
    <section id="never" className="c-sec g-deep g-never">
      <h2 className="k-h c-h" data-size="m">One of them is harmless. Nobody can see which.</h2>
      <div className="g-never-two">
        {ORDERS.map(([id, name]) => (
          <figure key={id}>
            <figcaption>Order {id}, {name}</figcaption>
            <div className="g-en-b g-never-b"><span>Send bill</span><small>Reason not shown</small></div>
            <blockquote><b>I can’t show you the reason here.</b><span>This is on purpose. Service desk, code 7F2.</span></blockquote>
          </figure>
        ))}
      </div>
      <p className="c-lead">A law can forbid the firm to say why, for example after a report about money laundering. If only those buttons were silent, the silence would tell it. So some harmless ones say the same.</p>
      <ul className="g-never-rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  );
}
