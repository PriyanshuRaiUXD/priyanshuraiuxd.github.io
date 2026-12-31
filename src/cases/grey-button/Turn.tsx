import type { ReactNode } from 'react';
import { calmMotion } from '../../ui/kit';
import { Chapter, part } from '../kit';
import { pickTry, TRIES, TRIES_AT, usePickedTry, type TryId } from './pick';
import './stuck.css';

/* YOUR TURN. Before the reader sees any try of mine, they pick their own: four ways to fix the button. The one
   that is picked is where the tries begin (see pick.ts). Each answer has a small picture of itself, made of the
   same greys as the program: an empty place, a blue button with a window, a button with one line, with two.
   The question has a window of its own: nothing of what follows can be read while the reader still thinks.
   A pick is the way on. It says nothing about good or bad: the tries do that. */

const MINI: Record<TryId, ReactNode> = {
  hide: <i data-k="gone" />,
  error: <><i data-k="blue">Send bill</i><u data-k="err"><s /><s /></u></>,
  tip: <><i data-k="grey">Send bill</i><u data-k="one"><s /></u></>,
  list: <><i data-k="grey">Send bill</i><u><s /><s /></u></>,
};

export function Turn() {
  const picked = usePickedTry();
  const pick = (id: TryId, from: HTMLElement) => {
    pickTry(id);
    /* on to the tries. Until they stand on the page, on to what follows this window */
    requestAnimationFrame(() => {
      const here = from.closest('section'), to = document.getElementById(TRIES_AT) ?? here?.nextElementSibling; if (!here || !to) return;
      /* on the phone the row of the site lies over the top of the window: the next part begins below it.
         Its height is what this window leaves free above its own headline, less the 22 px of air (stuck.css) */
      const row = here.closest('[data-phone]') ? Math.max(0, parseFloat(getComputedStyle(here).paddingTop) - 22) : 0;
      window.scrollTo({ top: to.getBoundingClientRect().top + scrollY - row, behavior: calmMotion() ? 'instant' : 'smooth' });
    });
  };
  return (
    <section id="turn" data-part={part(4)} className="s-turn">
      <div><Chapter n={4} /><h2 className="k-h">How would you fix this button?</h2></div>
      <ul className="s-picks">
        {TRIES.map(([id, name]) => <li key={id}><button type="button" aria-pressed={picked === id} onClick={(e) => pick(id, e.currentTarget)}><span className="s-mini" aria-hidden="true">{MINI[id]}</span><b>{name}</b></button></li>)}
      </ul>
    </section>
  );
}
