import { TRIES } from '../bench';
import type { Lang, PairState } from './parts';
import { date, REIMANN, until } from './tries';

/* The pair in all states that have a name, for the loop "When does the big button
   change?". Every part in every state and every whole screen stand on the sheet
   in lab/notnow-app.html (?parts=1, ?parts=screens): nobody has to load it. */
export const PAIRS: readonly (readonly [PairState | 'print', string])[] = [['wait', 'A new name, strange'], ['pay', 'A name you know'], ['call', 'You are on a call'], ['morning', 'The next morning'], ['offline', 'No connection'], ['print', 'Fingerprint'], ['string', 'Sent, on a string'], ['hold', 'The other end']];
/** the date in the big one, on both ends of the string of S. Reimann: <Pair when={WHEN[lang][state]} /> */
export const WHEN: Record<Lang, Partial<Record<PairState | 'print', string>>> = (() => { const d = date(until(TRIES[3]!, REIMANN.s)), de = d.replace(' ', '. ').replace('February', 'Februar'); return { en: { string: `until ${d}`, hold: `from ${d}` }, de: { string: `bis ${de}`, hold: `ab ${de}` } }; })();
/** the payee of the crook, in the tries and in the loop about the crook */
export { REIMANN };
