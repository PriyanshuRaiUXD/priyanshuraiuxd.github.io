import { Try } from '../figma/Try';
import { Case, Next } from '../kit';
import { Loop } from '../loop';
import { Dentist } from './Dentist';
import { Same } from './Same';
import { Stands } from './Stands';
import { Table } from './Table';
import { Tries } from './Tries';
import './notnow.css';

/* The short way: press the button, and a queue lies down. A test with a hundred
   people. What the cure breaks. The same app four times, and how each of them
   falls. The desk with the line at 40. Where it stands. The dentist, who never
   noticed. */
const proof = () => import('./deep/Proof'), yours = () => import('./deep/Yours'), pair = () => import('./deep/Two'), crook = () => import('./deep/Crook');

export default function NotNow() {
  return (
    <Case slug="notnow" to="#F5DDCE">
      <Table />
      <Loop id="proof" ask="Can play money prove that?" time="70 seconds" load={proof} parts={['proof']} />
      <Tries />
      <Same />
      <Loop id="yours" ask="Which part is yours?" time="1 minute" load={yours} parts={['yours']} />
      <Loop id="pair" ask="When does the big button change?" time="1 minute, every state" load={pair} parts={['pair']} />
      <Stands />
      <Loop id="crook" ask="What would you say as the crook?" time="1 minute" load={crook} parts={['crook']} />
      <Dentist />
      <Try slug="notnow" title="All four tries, to click through." alt="The bank app of try 1: a new payment, and the big button says Not now." />
      <Next after="notnow" />
    </Case>
  );
}
