import type { KeyboardEvent } from 'react';

/* Where the focus goes, and what scrolls with it. After a press the program
   scrolls only itself, and the page around it stays where it is. The
   browser's own focus() and scrollIntoView() would move both. */

/** the nearest part of the program around this element that can scroll */
function scrollerOf(element: HTMLElement): HTMLElement | null {
  let parent = element.parentElement;
  while (parent && getComputedStyle(parent).overflowY !== 'auto') parent = parent.parentElement;
  return parent;
}

/** scrolls just far enough to show the whole element, and some room beside it. Does nothing when all of it is in sight */
export function showInside(element: HTMLElement, room = 0): void {
  const scroller = scrollerOf(element);
  if (!scroller) return;
  const view = scroller.getBoundingClientRect();
  const { top, bottom } = element.getBoundingClientRect();
  if (top < view.top) scroller.scrollTop += top - view.top - room;
  else if (bottom > view.bottom) scroller.scrollTop += bottom - view.bottom + room;
}

/** scrolls until the element stands at the upper edge */
export function showAtTop(element: HTMLElement): void {
  const scroller = scrollerOf(element);
  if (scroller) scroller.scrollTop += element.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
}

/** the row that "View" leads to answers with one blue flash. The mark that stays behind is in program.css.
    Whoever has asked for less motion gets only the mark */
export function flash(row: HTMLElement): void {
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  if (lessMotion) return;
  const blue = 'rgb(31 79 216 / 0.45)';
  row.animate([{ backgroundColor: blue }, { backgroundColor: blue, offset: 0.25 }, {}], { duration: 700, easing: 'ease-out' });
}

/** gives the focus to an element, and shows it */
export function moveFocus(element: HTMLElement | null | undefined): void {
  if (!element) return;
  element.focus({ preventScroll: true });
  showInside(element);
}

/* A press can take away the very thing that was pressed. Then nothing has the
   focus, and somebody with a keyboard or a screen reader would start again at
   the top of the page. This gives the focus to what came in its place, and
   does nothing when the focus stands somewhere already. */
export function catchFocus(element: HTMLElement | null | undefined): void {
  if (document.activeElement === document.body) moveFocus(element);
}

/* A list is one stop for the Tab key, and the arrow keys walk through it.
   Call this in onKeyDown of the list. It moves the focus to the next stop and
   returns it, or returns null when the key was not an arrow key. */
export function walkWithArrows(event: KeyboardEvent<HTMLElement>, stopSelector: string): HTMLElement | null {
  const stops = [...event.currentTarget.querySelectorAll<HTMLElement>(stopSelector)];
  const here = stops.findIndex((stop) => stop === document.activeElement);
  let next: number;
  if (event.key === 'ArrowDown') next = here + 1;
  else if (event.key === 'ArrowUp') next = here - 1;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = stops.length - 1;
  else return null;
  /* the arrow keys must not scroll the page while they walk the list */
  event.preventDefault();
  const target = stops[next];
  if (!target) return null;
  /* here the browser may scroll the page as well: who walks with the keys has to see where they are */
  target.focus();
  return target;
}
