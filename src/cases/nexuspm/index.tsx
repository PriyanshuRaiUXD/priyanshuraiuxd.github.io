import { Case, Next } from '../kit';
import { End, Test } from './Last';
import { Result } from './Result';
import { Run } from './Run';
import { Top } from './Top';
import './nx.css';

/* The story of Nexus PM: when will the bridge be ready? A bridge has a hole, a crane is ordered for a day, and the
   last piece lies on somebody's desk. Four tools name a day, the crane comes, and one sees whether the day was right. */
export default function NexusPm() {
  return (
    <Case slug="nexuspm" to="#dfe4ea">
      <Top />
      <Run />
      <Result />
      <Test />
      <End />
      <Next after="nexuspm" />
    </Case>
  );
}
