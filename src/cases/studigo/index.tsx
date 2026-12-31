import { Case, Next } from '../kit';
import { Asked } from './Asked';
import { End } from './End';
import { Top } from './Top';
import { Tries } from './Tries';
import './sg.css';

/* The story of StudiGo: new in Germany, what do I do first? Three doors, and each one sends you to another. Ten
   students, four tries, and at the end one line: city hall, immigration office, bank. */
export default function StudiGo() {
  return (
    <Case slug="studigo" to="#D9DCD4">
      <Top />
      <Asked />
      <Tries />
      <End />
      <p className="sg-foot">No legal advice. Names, papers and dates in the app are invented.</p>
      <Next after="studigo" />
    </Case>
  );
}
