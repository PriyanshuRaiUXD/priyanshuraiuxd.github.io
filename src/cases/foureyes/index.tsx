import { lazy, Suspense } from 'react';
import { Try } from '../figma/Try';
import { Case, Cover, Made, Next } from '../kit';
import { Checks } from './Checks';
import { Eyes } from './Eyes';
import { Ideas } from './Ideas';
import { Screen } from './Screen';
import { Stage } from './Stage';
import { Test } from './Test';
import './foureyes.css';

const End = lazy(() => import('./End'));

/* who did what: on the cover and at the end */
const PART = 'Self-initiated, December 2026. It stands on published research, not on a client’s brief.';

export default function FourEyes() {
  return (
    <Case slug="foureyes" to="#cfdccb">
      <Cover slug="foureyes" question={<>Who really looked?</>} line={<>An AI prepares a payment and a person signs. What can they still check?<small className="fe-cover-small">A concept from published studies, December 2026. Not tested yet.</small></>}
        object={<Eyes who="a" large className="fe-cover" alt="A pair of eyes, engraved like the portrait on a banknote. They follow your pointer." portal="foureyes" rest={[0, 3]} follow={[14, 10]} ms={2600} />}
        facts={[
          ['What it is', 'A screen for the moment when a person has to release a payment that an AI prepared.'],
          ['Who it is for', 'Accounts payable, the people in a company who pay its bills.'],
          ['What exists', 'A prototype you can use on this page, and a plan for two tests. No accountant has checked it yet.'],
          ['My part', PART],
        ]} />
      <Stage />
      <Checks />
      <Screen />
      <Ideas />
      <Test />
      <Try slug="foureyes" title="Call about one bill. Release three with one press." lead="The approval screen as a prototype. My concept with made-up bills, not tested." alt="The approval screen with one bill: Muster Papier GmbH, 17,564.40 EUR. Its account is new, and a golden line leads from it to a telephone."
        tasks={['Muster Papier has a new account. Call the number on file since 2019 and write down who you spoke to. Then somebody else has to release it: change to “Her colleague”.', 'Press “Start again”. Three bills have the same accounts as always. One press releases all three, because there is nothing to find out.', 'Open Muster Papier, call again and press “No, it isn’t”. Payment and new account are blocked, and the screen says who to tell.']} />
      <Suspense fallback={<div style={{ height: '352svh' }} />}><End /></Suspense>
      <Made><p>{PART}</p><p>The faces, the company, the bill and the account numbers are made up.</p></Made>
      <Next after="foureyes" />
    </Case>
  );
}
