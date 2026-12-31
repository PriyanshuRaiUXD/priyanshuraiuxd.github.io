import { useEffect } from 'react';
import { FIGMA, type FigmaProto } from '../../data/figma';
import { Link, navigate } from '../../lib/router';
import { usePhone } from '../../phone/when';
import { calmMotion } from '../../ui/kit';
import { Try } from '../figma/Try';
import { onOpenOrder, openOrder } from './app/api';
import { Runs, showOrder } from './Runs';
import './tries.css';

/* THE DESIGN. "So the button says it." The last try, whole and large.

   As soon as the project has a Figma file in the list (data/figma.ts), this window is its prototype: the drawn
   device with the first screen in it, "Use the prototype", and above it the row of the tries with the same numbers
   as on the stage before (cases/figma/Try.tsx, as on the other pages). The file holds a desk and a phone: a phone
   gets the phone screens. As long as there is no link, the program that really runs stands here (Runs.tsx).
   In both cases one quiet link leads to the program alone in the window.

   THE ENTRY FOR data/figma.ts, when the file exists. Everything but `link`, `whole` and the ids is fixed:

     'grey-button': { link: '<the link Figma gives>', size: [1440, 900], kind: 'screen', pad: [53, 60], final: 'w-5-items',
       whole: '<the closed project file>', ids: { 'w-0-items': '…', … 'w-5-items': '…', 'p-0-items': '…', … 'p-5-items': '…' } },

   `ids` come from the plugin, all of them, as it gives them. Only the twelve first screens below are needed here.
   The pictures that wait in the device are made by tries.shots.mjs (use-w.webp, use-p.webp and -0 to -4). */

const SLUG = 'grey-button';
/** the six versions of the file in their order, each with its first screen on the desk and on the phone. The first one is the
    button of today, the reader has used it at the top of the page. The four after it are the tries, the last one is the design */
export const VERSIONS = [
  { name: 'Today, a silent button', wide: 'w-0-items', phone: 'p-0-items' },
  { name: 'Hide it', wide: 'w-1-items', phone: 'p-1-items' },
  { name: 'An error after the press', wide: 'w-2-items', phone: 'p-2-items' },
  { name: 'A hint', wide: 'w-3-items', phone: 'p-3-items' },
  { name: 'A list', wide: 'w-4-items', phone: 'p-4-items' },
  { name: 'Say who can do it', wide: 'w-5-items', phone: 'p-5-items' },
] as const;
/** the row above the prototype begins with the first try: so "3" is the hint here as it was on the stage */
const FROM = 1;
/** the phone screens of the file, in px of the design */
const PHONE = [390, 844] as const;

/** the same file for this device: where each version of the row begins, and on a phone the size of the phone screens */
export function protoFor(p: FigmaProto, phone: boolean): FigmaProto {
  const row = VERSIONS.slice(FROM), first = row.flatMap((v) => { const frame = p.ids?.[phone ? v.phone : v.wide]; return frame ? [{ name: v.name as string, frame }] : []; });
  /* without the ids of all first screens there is no row: the prototype begins where the link leads */
  const tries = first.length === row.length ? first : undefined;
  return { ...p, tries: tries ?? p.tries, ...(phone ? { size: [PHONE[0], PHONE[1]], kind: 'phone' as const, final: VERSIONS[VERSIONS.length - 1]!.phone } : null) };
}

/** from the last try to the design: the program opens order 40017 with its answer, the prototype comes into sight */
export function toDesign() {
  if (!FIGMA[SLUG]) { showOrder('40017'); return; }
  const el = document.getElementById('use'); if (!el) return;
  el.scrollIntoView({ behavior: calmMotion() ? 'instant' : 'smooth' });
  el.querySelector<HTMLElement>('.f-press button')?.focus({ preventScroll: true });
}

export function Design() { const p = FIGMA[SLUG]; return p ? <Proto p={p} /> : <Runs />; }

function Proto({ p }: { p: FigmaProto }) {
  const phone = usePhone();
  /* further down the page can ask the program for an order ("View this order in the program"). The program is not
     in this page then: it opens alone in the window, and the order waits for it there */
  useEffect(() => { const stop = onOpenOrder((id, withAnswer) => { stop(); openOrder(id, withAnswer); navigate('/run/grey-button'); }); return stop; }, []);
  return (
    <>
      <Try slug={SLUG} demo={protoFor(p, phone)} still={`/cases/grey-button/use-${phone ? 'p' : 'w'}.webp`} title="Now the button says why."
        lead="Order 40017 as a prototype in Figma. The numbers open the four tries before it."
        alt="Order 40017 on the screen. The grey button Send bill carries two more words: 2 open."
        tasks={['Press Send bill.', 'Ask the technician. Then be the technician and complete the report.', 'Do the same with purchasing, and send the bill.']} />
      <p className="gt-also"><Link className="k-link" href="/run/grey-button">It also runs in the browser</Link></p>
    </>
  );
}
