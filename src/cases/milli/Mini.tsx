import { Ink } from '../../ui/ink';
import './mini.css';
/** the small drawing on the first screen and on the map, 240 x 240, standing on the line: the bottle, the drop that waits, the cup.
    The golden line comes in as the syrup in the bottle and ends as the drop (plate: draw/milli/things3.py mini) */
export function Mini({ done = true }: { done?: boolean }) {
  return (
    <div className="mi-mini" data-on={done || undefined}>
      <Ink src="/board/plates/milli-mini.json" alt="" on={done} ms={1200} />
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <path className="mi-rows" pathLength={1} d="M3 73.0H65.5M12.9 77.6H56.5" />
        <path className="mi-line" pathLength={1} d="M0 68H138C146 68 149.5 70.5 149.5 77.5" />
        <path className="mi-drop" d="M147 74h5C152.6 82.5 160 87.500 160 97.200a10.500 10.500 0 0 1-21 0C139 87.500 146.400 82.500 147 74z" />
      </svg>
    </div>
  );
}
