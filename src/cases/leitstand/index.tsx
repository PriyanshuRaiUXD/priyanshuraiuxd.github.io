import { lazy, Suspense } from 'react';
import { Try } from '../figma/Try';
import { Case, Cover, Made, Next } from '../kit';
import { CoverArt } from './CoverArt';
import { Do } from './Do';
import { Limit } from './Limit';
import { List } from './List';
import { Night } from './Night';
import { Plan } from './Plan';
import { Screen } from './Screen';
import { Ten } from './Ten';
import { Test } from './Test';
import './leitstand.css';

const End = lazy(() => import('./End'));

export default function Leitstand() {
  return (
    <Case slug="leitstand" to="#17333a">
      <Cover slug="leitstand" question={<>Forty alarms. Which one matters?</>} line="A concept for a control room, not tested. It shows the quiet hour before the alarms." object={<CoverArt />}
        facts={[
          ['What it is', 'A screen for the person on night duty in a chemical plant.'],
          ['My part', 'Self-initiated, December 2026. It stands on published studies and accident reports.'],
          ['Tested', 'No. It is built from published studies. No operator has used it.'],
          ['What you see', 'A simulated plant, built from known parts, not copied from a real accident.'],
        ]} />
      <Night />
      <List />
      <Ten />
      <Do />
      <Screen />
      <Limit />
      <Plan />
      <Test />
      <Try slug="leitstand" title="Take the night shift yourself." lead="The screen as a prototype. My concept with simulated readings, not tested." alt="The screen at night: 23 readings as 23 thin rows, and the golden one is the sieve."
        tasks={['Open the golden line. Read what it shows in the 98 minutes before the first alarm of the event.', 'The screen suggests restarting the pumps. That is wrong, so say no. What speaks against it stands right beside it.', 'Run the same night again with the alarm at 0.35 bar, not 0.90. One alarm of the event comes, and the pumps never stop.']} />
      <Suspense fallback={<div style={{ height: '352svh' }} />}><End /></Suspense>
      <Made><p>This is a concept from December 2026. It stands on published studies. A second pass tried to break it and changed the story: the first version blamed the list, this one looks at the hour before.</p><p>The plant, the slime and the night are made up. All values come out of one small simulation. Every line in the sky is one of its readings: 23 of 25, two tank levels are left out. The person is nobody’s portrait.</p></Made>
      <Next after="leitstand" />
    </Case>
  );
}
