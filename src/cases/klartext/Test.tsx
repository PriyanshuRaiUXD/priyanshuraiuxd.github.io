/* NOT TESTED. The golden line ends in an empty field: this is the answer that is missing. */
export function Test() {
  return (
    <section id="test" data-part="What I’d test" className="c-sec kt-test">
      <header><h2 className="k-h c-h">This field is empty. Nobody has tested it.</h2></header>
      <div className="kt-hole" aria-hidden="true" />
      <dl className="kt-plan">
        <div><dt>Who</dt><dd>Five people who use a screen reader every day, and five who don’t.</dd></div>
        <div><dt>How</dt><dd>The same refund form twice: once with the blade, once with mine. Half start with the other one.</dd></div>
        <div><dt>What counts</dt><dd>Does the request arrive, without help?</dd></div>
        <div><dt>When I am wrong</dt><dd>If as many people get stuck in mine, this is only a nice drawing.</dd></div>
      </dl>
      <small>My own proposal, the numbers and the losing condition, too.</small>
      <div className="kt-open"><h2 className="k-h c-h" data-size="m">What I don’t know</h2><ul>
        <li>Whether more people finish the form. The kit shows that I know the rules, not that it helps.</li>
        <li>How it sounds. Nobody has listened to it with a real screen reader.</li>
        <li>How many real sites cut the IBAN. It was tested in Chrome 159, not in Firefox or Safari.</li>
        <li>Whether the list on top of the form helps. It is practice, not proof: the study with 303 people is about the message at the field.</li>
        <li>Whether the German words are plain enough. No editor has checked them yet.</li>
        <li>Whether the rules are enough. In a 2012 study, the web guidelines of that time covered only half of the problems blind people met. I built for the current ones, WCAG 2.2 AA, and nobody has audited it.</li>
        <li>What the law asks for in one single case. German law names forms and error messages in its accessibility test for services. <small>For services covered by the law, such as online shops and consumer banking. Very small service companies are exempt. This is not legal advice.</small></li>
      </ul></div>
    </section>
  );
}
