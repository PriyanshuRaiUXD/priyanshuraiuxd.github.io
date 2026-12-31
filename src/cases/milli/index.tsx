import { Try } from '../figma/Try';
import { Case, Next } from '../kit';
import { Loop } from '../loop';
import { End } from './End';
import { Ideas } from './Ideas';
import { TheLine } from './Line';
import { Numbers } from './Numbers';
import { Pour } from './Pour';
import './milli.css';

/* The short way: pour, see how far off it is, see what a syringe can't know, three
   ideas, set the line and hold it, what was wrong with the first version, and the
   one result that would prove this one wrong. What goes deeper hangs on the golden
   line as four loops and is fetched when it is near. */
const pen = () => import('./deep/Pen'), better = () => import('./deep/Better'), wrong = () => import('./deep/Wrong'), size = () => import('./deep/Size');

export default function MilliPage() {
  return (
    <Case slug="milli" to="#111a2e">
      <Pour />
      <Ideas />
      <TheLine />
      <Loop id="pen" ask="Wouldn’t a felt pen do?" time="1 minute" load={pen} parts={['pen']} />
      <Numbers />
      <Loop id="better" ask="Is a syringe really better?" time="1 minute" load={better} parts={['better']} />
      <End />
      <Loop id="wrong" ask="What can still go wrong?" time="1 minute" load={wrong} parts={['wrong']} />
      <Loop id="size" ask="How does the phone know the real size?" time="80 seconds, all sizes and states" load={size} parts={['size']} />
      <Try slug="milli" title="Both screens, to click through." alt="The desk of the pharmacy and the phone at home, with one golden line through both." tasks={[]} />
      <Next after="milli" />
    </Case>
  );
}
