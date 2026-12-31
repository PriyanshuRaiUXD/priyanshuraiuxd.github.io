import { Case, Next, Short } from '../kit';
import { Loop } from '../loop';
import { Design } from './Design';
import { End } from './End';
import { Stuck } from './Stuck';
import { Tries } from './Tries';
import { Turn } from './Turn';
import { Who } from './Who';
import './page.css';

/* The reader is the one who is stuck. First the problem: a program, a grey button, a press that brings nothing,
   and the two other desks where the answer lay. Then the whole in four lines, and who can open such a button elsewhere.
   Then the reader's own idea, and with it the way into the tries: five ways to answer the press, all tried on the same
   order. Then the design, whole: the Figma prototype as soon as there is one, until then the program that really runs.
   At the end what nobody has tested yet. What goes deeper hangs on the golden line as three loops and is fetched when it is near. */
const never = () => import('./deep/Never'), change = () => import('./deep/Change'), every = () => import('./deep/Every');

export default function Grey() {
  return (
    <Case slug="grey-button" to="#FFFFFF">
      <Stuck />
      <Short rows={{
        problem: 'A button is grey. You can’t press it, and nobody says why.',
        who: 'People in an office who send bills. It is my own project, no firm asked for it.',
        made: 'A button that says what is missing, where, and who can do it.',
        helps: 'Nobody knows yet. It runs, but nobody who writes bills has used it.',
      }} />
      <Who />
      <Turn />
      <Tries />
      <Design />
      <Loop id="never" ask="When should the button not say why?" time="40 seconds" load={never} parts={['never']} />
      <Loop id="change" ask="What does a developer have to change?" time="1 minute" load={change} parts={['change']} />
      <Loop id="states" ask="Every state of the button" time="a list" load={every} parts={['states']} />
      <End />
      <Next after="grey-button" />
    </Case>
  );
}
