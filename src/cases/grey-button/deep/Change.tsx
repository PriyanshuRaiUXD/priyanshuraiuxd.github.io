import '../page.css';

/* WHAT DOES A DEVELOPER HAVE TO CHANGE? The message of the rule, as it travels from the rule to the button:
   the text, the place, and one line more. The new line hangs on the same wire, in gold. */
const MESSAGE = [['message', 'Work report 5002 is not completed'], ['target', 'Items(20)/WorkReport'], ['who', 'Technician, Field service North']] as const;

export default function Change() {
  return (
    <section id="change" className="c-sec g-deep g-change">
      <div className="g-change-pic" role="img" aria-label="The message of the rule as code, on a wire from the rule to the button. It has three lines: message, target, and a new line, who.">
        <span className="g-change-end">The rule</span>
        <pre aria-hidden="true"><code>
          <span>{'{'}</span>
          {MESSAGE.map(([name, value], i) => { const last = i === MESSAGE.length - 1, line = <><i>"{name}"</i>: "{value}"{last ? '' : ','}</>; return last ? <mark key={name}>{line}</mark> : <span key={name} data-in="">{line}</span>; })}
          <span>{'}'}</span>
        </code></pre>
        <span className="g-change-end">The button</span>
      </div>
      <div className="g-change-w">
        <p>The rule that blocks the button already knows what is missing and where. OData, an open standard for business data, has a field for both. It has none for who can do it. That is the one thing I add.</p>
        <p>In a long list only the state is shown. The reasons are worked out when somebody opens the order.</p>
        <p>If the server can’t send reasons yet, the button would name the two or three usual ones and whom to ask.</p>
      </div>
    </section>
  );
}
