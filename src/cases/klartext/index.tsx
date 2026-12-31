import { lazy, Suspense } from 'react';
import { Try } from '../figma/Try';
import { Case, Cover, Made, Next } from '../kit';
import { Finger } from './Cover';
import { First } from './First';
import { Hands } from './Hands';
import { Month } from './Month';
import { One } from './One';
import { Send } from './Send';
import { Measures, States } from './States';
import { Test } from './Test';
import './klartext.css';

const End = lazy(() => import('./End'));

export default function Klartext() {
  return (
    <Case slug="klartext" to="#fbf7ec">
      <Cover slug="klartext" className="kt-top" question={<>Why won’t it let me send?</>} line="My own concept, not tested yet. When a form says no, it says why, in plain words." object={<Finger />}
        facts={[
          ['What it is', 'A kit of form fields, and the reasons behind every part.'],
          ['My part', 'Self-initiated, December 2026. It stands on published studies, rules and tests.'],
          ['Tested', 'No. It is built from published studies, law and tests. Nobody has used it yet.'],
          ['What you see', 'A drawing of one text field as a machine, and the same field for real.'],
        ]} />
      <One />
      <Month />
      <Send />
      <Hands />
      <First />
      <States />
      <Measures />
      <Test />
      <Try slug="klartext" title="Send the same form twice." lead="Once it says what is wrong, once it only says no. The refund form as a prototype: my concept, not tested." alt="The form Ask for your money back on a phone, still empty: a field for the IBAN, three ways to get an answer, and the button Send request."
        tasks={['Press Send on the empty form. A list says what is missing, and every line leads to its field.', 'Put the IBAN right. The message at the field says what to do.', 'Do the same in the form that only says no. It never says why.']} />
      <Suspense fallback={<div style={{ height: '352svh' }} />}><End /></Suspense>
      <Made>
        <p>This is a concept from December 2026. It stands on published studies and rules, and on small tests in Chrome. A second pass tried to break it and turned the idea around: the first plan let you play blind for a minute, this page puts the form on trial. Much of the kit follows GOV.UK, the design rules of the British government. New are the German words, the IBAN and the month that may be a word.</p>
        <p>The refund form is invented. The IBAN is an example. The hand is nobody’s.</p>
      </Made>
      <Next after="klartext" />
    </Case>
  );
}
