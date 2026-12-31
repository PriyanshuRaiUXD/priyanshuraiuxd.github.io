import { MINI } from './out.js';
import './out.css';

/** the small drawing on the first screen and on the map, 240 x 240, standing on the line: two ends of the bridge, the walkway golden up to the hole, and the empty hook above it. It draws itself from the left, the hook comes down last */
export const Mini = ({ done = true }: { done?: boolean }) => <div className="nxo nxo-mini" data-on={done ? '' : undefined}><svg viewBox="0 0 240 240" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MINI }} /></div>;
/** its name in `board/core/worlds.ts` */
export { Mini as LineMini };
