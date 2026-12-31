import { keep, useKept } from '../../ui/kit';

/* THE READER'S OWN IDEA. In the fifth window the reader picks how they would fix the button. The tries that follow
   begin with the one that was picked. This file is the one place both sides know:

     import { usePickedTry } from './pick';
     const first = usePickedTry();          'hide' | 'error' | 'tip' | 'list' | undefined, and it follows the reader's pick

   The pick is kept for the visit (sessionStorage), so that it is still there after a way out and back. */

export type TryId = 'hide' | 'error' | 'tip' | 'list';
/** the four answers, in the order of the tries. "A hint", not "a tip": beside a bill a tip is money */
export const TRIES: readonly (readonly [TryId, string])[] = [['hide', 'Hide it until it works'], ['error', 'Show an error after the press'], ['tip', 'Add a hint'], ['list', 'List what is missing']];
const KEY = 'grey.try';
/** where the tries stand on the page: the pick moves the reader there */
export const TRIES_AT = 'tries';

export function pickTry(id: TryId) {
  keep(KEY, id);
  window.dispatchEvent(new CustomEvent('grey:try', { detail: id }));
}
export const usePickedTry = () => useKept<TryId>(KEY);
