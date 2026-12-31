import { Drum } from './ear';
/** the small drawing on the first screen and on the map */
export const EarMini = ({ done = true }: { done?: boolean }) => <Drum className="z-mini" alt="" on={done} unit={0.355} q={0.55} ms={1300} />;
