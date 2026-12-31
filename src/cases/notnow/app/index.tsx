import './app.css';
import { Gold } from './parts';
import { useApp, useStore } from './state';

/* The working prototype, all four tries of it. `version` = which try, `at` and
   `onAt` = the moment, from outside in and from inside out.
   <Phone /> your bank app, <Hand /> what lies to the right of it, <Letter /> the
   reminder of try 1, over the box of the phone, <Desk /> the desk of the bank
   (try 2 and try 4), <More /> its lower part on a phone, <Night /> the golden
   button on the line that lets the night pass. Words, numbers, stops: tries.ts. */
export { Desk, More, plan } from './Desk';
export { Hand, Letter, spots, string, type Art } from './Hand';
export { Phone, lineUp } from './Phone';
export { Pair, Eyes, type PairState, type Lang } from './parts';
export { app, ends, makeApp, OneApp, sentence, sleepy, stop, useApp, useStore, type Moment, type State } from './state';
export const Night = () => { const a = useStore(), s = useApp(); return s.at === 'asleep' ? <Gold onClick={a.wake}>Sleep until 8:00</Gold> : null; };
