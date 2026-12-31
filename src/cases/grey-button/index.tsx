import { Case, Next } from '../kit';
import { Loop } from '../loop';
import { Design } from './Design';
import { End } from './End';
import { Stuck } from './Stuck';
import { Tries } from './Tries';
import { Turn } from './Turn';
import { Who } from './Who';
import './page.css';

/* The reader is the one who is stuck. First the problem: a program, a grey button, a press that brings nothing,
   and the two other desks where the answer lay. Then the reader's own idea, and with it the way into the tries:
   five ways to answer the press, all tried on the same order. Then the design, whole: the Figma prototype as soon
   as there is one, until then the program that really runs. After it who can open such a button, and what nobody
   has tested yet. What goes deeper hangs on the golden line as three loops and is fetched when it is near. */
const never = () => import('./deep/Never'), change = () => import('./deep/Change'), every = () => import('./deep/Every');

export default function Grey() {
  return (
    <Case slug="grey-button" to="#FFFFFF">
      <Stuck />
      <Turn />
      <Tries />
      <Design />
      <Who />
      <Loop id="never" ask="When must the button stay silent?" time="40 seconds" load={never} parts={['never']} />
      <Loop id="change" ask="What does a developer have to change?" time="1 minute" load={change} parts={['change']} />
      <Loop id="states" ask="Every state of the button" time="to look up" load={every} parts={['states']} />
      <End />
      <Next after="grey-button" />
    </Case>
  );
}
