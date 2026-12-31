import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Link, navigate } from '../../lib/router';
import { calmMotion } from '../../ui/kit';
import { Chapter, part } from '../kit';
import { openOrder } from './app/api';
import Program from './app/Program';

/* THE PROGRAM. The answer to the silent button, running: the visitor presses the real thing. It stops under the
   row of the site and stays there for a short way, so nothing ever lies over it. */
const APP = 'runs-app';

/* Further down, the count of the 90 cases can send the visitor up here. Then one line beside the program leads
   back to the row they came from. `cameFrom` is the id of that row, kept outside React because two parts of the
   page share it. */
let cameFrom: string | null = null;
const listeners = new Set<() => void>();
function setCameFrom(id: string | null) {
  cameFrom = id;
  listeners.forEach((tell) => tell());
}
function listen(tell: () => void) {
  listeners.add(tell);
  return () => { listeners.delete(tell); };
}
const smoothly = (): ScrollBehavior => (calmMotion() ? 'instant' : 'smooth');

/** the page asks the program for an order with its answer open, and goes up to it. `from` = the id of the place to come back to.
    If the program does not stand on this page, the order opens in the program's own window: no press leads nowhere */
export function showOrder(id: string, from: string | null = null) {
  openOrder(id, true);
  const el = document.getElementById(APP); if (!el) { navigate('/run/grey-button'); return; }
  setCameFrom(from);
  const top = parseFloat(getComputedStyle(el.firstElementChild!).top) || 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - top + 2, behavior: smoothly() });
  /* whoever uses the keyboard lands on the button that now carries the answer */
  requestAnimationFrame(() => el.querySelector<HTMLElement>('.ab-button')?.focus({ preventScroll: true }));
}
/** back down to the row of the count, and to its button for whoever uses the keyboard */
function goBack() {
  const row = cameFrom ? document.getElementById(cameFrom) : null;
  setCameFrom(null);
  if (!row) return;
  row.scrollIntoView({ block: 'center', behavior: smoothly() });
  row.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
}

export function Runs() {
  const from = useSyncExternalStore(listen, () => cameFrom), app = useRef<HTMLDivElement>(null);
  /* whoever only reads sees the answer, too: the program opens it once by itself, two seconds after it has come into sight. A hand or a key inside it comes first */
  useEffect(() => {
    const el = app.current!; let id = 0; const end = () => { window.clearTimeout(id); io.disconnect(); el.removeEventListener('pointerdown', end); el.removeEventListener('keydown', end); };
    const io = new IntersectionObserver(([e]) => { window.clearTimeout(id); if (e!.isIntersecting) id = window.setTimeout(() => { end(); openOrder('40017', true); }, 2000); }, { rootMargin: '0px 0px -45% 0px' });
    io.observe(el); el.addEventListener('pointerdown', end); el.addEventListener('keydown', end); return end;
  }, []);
  return (
    <section id="runs" data-part={part(5)} className="g-runs">
      <div className="g-runs-w">
        <Chapter n={5} />
        <h2 className="k-h c-h">Now the button says why. Press it.</h2>
        <p className="c-small">It stays grey, because the bill can’t go out yet. “2 open” means: two things are missing.</p>
      </div>
      <div ref={app} id={APP} className="g-app">
        <div className="g-app-s">
          {/* data-screen: what is read in here belongs to the program, not to the page */}
          <div data-screen="program"><Program /></div>
          <p className="g-app-alone">
            {from && <button type="button" className="k-link g-app-back" onClick={goBack}>Back to the 90 cases</button>}
            <Link className="k-link" href="/run/grey-button">It also runs in the browser</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
