import { States } from '../app/States';
import '../page.css';

/* EVERY STATE OF THE BUTTON, on one sheet. The sheet belongs to the program: here it only gets a frame. */
export default function Every() {
  return (
    <section id="states" className="c-sec g-deep g-every">
      <h2 className="k-h c-h" data-size="m">One component, every state it has.</h2>
      <States />
    </section>
  );
}
